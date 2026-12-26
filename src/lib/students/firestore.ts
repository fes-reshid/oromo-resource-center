// Minimal Cloud Firestore REST client (no SDK). Every request carries the
// signed-in user's ID token, so firestore.rules decide what each person can
// read or write. Docs: https://firebase.google.com/docs/firestore/use-rest-api
import { FIREBASE_CONFIG } from './config';

type Plain = string | number | boolean | null | undefined;
export type DocData = Record<string, Plain>;
export interface Doc<T = DocData> {
  id: string;
  data: T;
}

const root = () =>
  `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`;

function encode(value: Plain): Record<string, unknown> {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number')
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  return { stringValue: value };
}

function decode(v: Record<string, unknown>): Plain {
  if ('stringValue' in v) return v.stringValue as string;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('timestampValue' in v) return v.timestampValue as string;
  return null;
}

const encodeFields = (data: DocData) =>
  Object.fromEntries(
    Object.entries(data)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, encode(v)]),
  );

interface RawDoc {
  name: string;
  fields?: Record<string, Record<string, unknown>>;
}

function toDoc<T>(raw: RawDoc): Doc<T> {
  const id = raw.name.split('/').pop() as string;
  const data = Object.fromEntries(
    Object.entries(raw.fields ?? {}).map(([k, v]) => [k, decode(v)]),
  ) as T;
  return { id, data };
}

export class FirestoreError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function call(path: string, init: RequestInit, idToken?: string) {
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch(`${root()}${path}${sep}key=${FIREBASE_CONFIG.apiKey}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
    },
  });
  if (res.status === 404) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      res.status === 403
        ? 'You do not have access to this.'
        : res.status === 409
          ? 'That record already exists.'
          : body?.error?.message ?? 'Something went wrong. Please try again.';
    throw new FirestoreError(res.status, message);
  }
  return body;
}

export async function getDoc<T = DocData>(path: string, idToken?: string): Promise<Doc<T> | null> {
  const raw = await call(`/${path}`, { method: 'GET' }, idToken);
  return raw ? toDoc<T>(raw as RawDoc) : null;
}

export async function listDocs<T = DocData>(collectionPath: string, idToken?: string): Promise<Doc<T>[]> {
  const out: Doc<T>[] = [];
  let pageToken = '';
  do {
    const q = `/${collectionPath}?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const raw = (await call(q, { method: 'GET' }, idToken)) as { documents?: RawDoc[]; nextPageToken?: string } | null;
    (raw?.documents ?? []).forEach((d) => out.push(toDoc<T>(d)));
    pageToken = raw?.nextPageToken ?? '';
  } while (pageToken);
  return out;
}

// Creates a document. With an id, fails (409) if it already exists.
export async function createDoc(
  collectionPath: string,
  data: DocData,
  idToken?: string,
  id?: string,
): Promise<string> {
  const q = `/${collectionPath}${id ? `?documentId=${encodeURIComponent(id)}` : ''}`;
  const raw = (await call(q, { method: 'POST', body: JSON.stringify({ fields: encodeFields(data) }) }, idToken)) as RawDoc;
  return raw.name.split('/').pop() as string;
}

// Updates only the given fields of an existing document.
export async function updateDoc(path: string, data: DocData, idToken: string): Promise<void> {
  const mask = Object.keys(data)
    .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join('&');
  await call(
    `/${path}?${mask}&currentDocument.exists=true`,
    { method: 'PATCH', body: JSON.stringify({ fields: encodeFields(data) }) },
    idToken,
  );
}

export async function deleteDoc(path: string, idToken: string): Promise<void> {
  await call(`/${path}`, { method: 'DELETE' }, idToken);
}
