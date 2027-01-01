// Minimal Cloud Firestore REST client (no SDK). Every request carries the
// signed-in user's ID token, so firestore.rules decide what each person can
// read or write. Docs: https://firebase.google.com/docs/firestore/use-rest-api
import { FIREBASE_CONFIG } from './config';

type Plain = string | number | boolean | null | undefined;
export type DocData = Record<string, Plain>;
export interface Doc<T = DocData> {
  id: string;
  data: T;
  version?: string; // the time of the last write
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
  updateTime?: string;
}

function toDoc<T>(raw: RawDoc): Doc<T> {
  const id = raw.name.split('/').pop() as string;
  const data = Object.fromEntries(
    Object.entries(raw.fields ?? {}).map(([k, v]) => [k, decode(v)]),
  ) as T;
  return { id, data, version: raw.updateTime };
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

export async function getDoc<T = DocData>(path: string, idToken?: string, signal?: AbortSignal): Promise<Doc<T> | null> {
  const raw = await call(`/${path}`, { method: 'GET', signal }, idToken);
  return raw ? toDoc<T>(raw as RawDoc) : null;
}

/**
 * Reads many documents. Those that do not exist are left out.
 * Ten in each request: the rules may look up only 20 other documents for one request, and most rules look up at least one for each.
 */
export async function getDocs<T = DocData>(paths: string[], idToken: string): Promise<(Doc<T> & { path: string })[]> {
  const base = root().split('/v1/')[1];
  const tens = Array.from({ length: Math.ceil(paths.length / 10) }, (_, i) => paths.slice(i * 10, i * 10 + 10));
  const rows = await Promise.all(tens.map((ten) =>
    call(':batchGet', { method: 'POST', body: JSON.stringify({ documents: ten.map((p) => `${base}/${p}`) }) }, idToken) as Promise<{ found?: RawDoc }[]>,
  ));
  return rows.flat().flatMap(({ found }) => (found ? [{ ...toDoc<T>(found), path: found.name.split('/documents/')[1] }] : []));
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

/** The documents with the highest ‘field’ in a collection, the highest first. */
export async function topDocs<T = DocData>(collection: string, field: string, limit: number, idToken: string): Promise<Doc<T>[]> {
  const structuredQuery = { from: [{ collectionId: collection }], orderBy: [{ field: { fieldPath: field }, direction: 'DESCENDING' }], limit };
  const rows = (await call(':runQuery', { method: 'POST', body: JSON.stringify({ structuredQuery }) }, idToken)) as { document?: RawDoc }[];
  return rows.flatMap(({ document }) => (document ? [toDoc<T>(document)] : []));
}

/** How many documents of a collection have more than ‘value’ in ‘field’. */
export async function countAbove(collection: string, field: string, value: number, idToken: string): Promise<number> {
  const structuredQuery = { from: [{ collectionId: collection }], where: { fieldFilter: { field: { fieldPath: field }, op: 'GREATER_THAN', value: encode(value) } } };
  const body = JSON.stringify({ structuredAggregationQuery: { structuredQuery, aggregations: [{ alias: 'n', count: {} }] } });
  const rows = (await call(':runAggregationQuery', { method: 'POST', body }, idToken)) as { result?: { aggregateFields: { n: Record<string, unknown> } } }[];
  return Number(decode(rows.find((r) => r.result)?.result?.aggregateFields.n ?? {}) ?? 0);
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

/**
 * Writes a whole document, but only if it is still the version that was read (none: only if it does not exist yet).
 * Returns the new version. If someone else has written it in the meantime, it fails with 400, 404 or 409.
 */
export async function replaceDoc(path: string, data: DocData, idToken: string, version?: string, init: RequestInit = {}): Promise<string> {
  const write = {
    update: { name: `${root().split('/v1/')[1]}/${path}`, fields: encodeFields(data) },
    currentDocument: version ? { updateTime: version } : { exists: false },
  };
  const saved = (await call(':commit', { ...init, method: 'POST', body: JSON.stringify({ writes: [write] }) }, idToken)) as { writeResults: { updateTime: string }[] } | null;
  if (!saved) throw new FirestoreError(404, 'That record is gone.');
  return saved.writeResults[0].updateTime;
}

/** Writes a whole document, whether it exists already or not. */
export async function putDoc(path: string, data: DocData, idToken: string): Promise<void> {
  await call(`/${path}`, { method: 'PATCH', body: JSON.stringify({ fields: encodeFields(data) }) }, idToken);
}

export async function deleteDoc(path: string, idToken: string): Promise<void> {
  await call(`/${path}`, { method: 'DELETE' }, idToken);
}
