// Firebase Authentication over its REST API (no SDK, so no extra package).
// Docs: https://firebase.google.com/docs/reference/rest/auth
import { FIREBASE_CONFIG, STUDENT_EMAIL_DOMAIN } from './config';

const SESSION_KEY = 'orc-student-session';

export interface Session {
  uid: string;
  email: string;
  idToken: string;
  refreshToken: string;
  expiresAt: number; // ms since epoch
}

const authUrl = (action: string) =>
  `https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${FIREBASE_CONFIG.apiKey}`;

const FRIENDLY_ERRORS: Record<string, string> = {
  INVALID_LOGIN_CREDENTIALS: 'That username or password is not right. Please try again.',
  INVALID_PASSWORD: 'That username or password is not right. Please try again.',
  EMAIL_NOT_FOUND: 'That username or password is not right. Please try again.',
  USER_DISABLED: 'This login has been turned off. Please speak to the centre.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries. Please wait a few minutes and try again.',
  EMAIL_EXISTS: 'A login with this username already exists.',
  WEAK_PASSWORD: 'Please choose a password with at least 8 characters.',
};

export class LoginError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

async function authPost<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    const code: string = data?.error?.message ?? 'UNKNOWN';
    const key = code.split(' ')[0].split(':')[0];
    throw new LoginError(key, FRIENDLY_ERRORS[key] ?? 'Something went wrong. Please try again.');
  }
  return data as T;
}

interface TokenResponse {
  localId: string;
  email: string;
  idToken: string;
  refreshToken: string;
  expiresIn: string;
  displayName?: string;
}

const toSession = (r: TokenResponse): Session => ({
  uid: r.localId,
  email: r.email,
  idToken: r.idToken,
  refreshToken: r.refreshToken,
  expiresAt: Date.now() + (Number(r.expiresIn) - 60) * 1000,
});

export const usernameToEmail = (username: string, authEmail?: string) =>
  authEmail ?? `${username.trim().toLowerCase()}@${STUDENT_EMAIL_DOMAIN}`;

export function saveSession(s: Session | null) {
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else localStorage.removeItem(SESSION_KEY);
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

// Signs in without keeping it on this device, so whoever is signed in here stays signed in.
export async function openLogin(email: string, password: string): Promise<{ session: Session; name: string }> {
  const r = await authPost<TokenResponse>(authUrl('signInWithPassword'), {
    email,
    password,
    returnSecureToken: true,
  });
  return { session: toSession(r), name: r.displayName ?? '' };
}

export async function signInWithEmail(email: string, password: string): Promise<Session> {
  const { session } = await openLogin(email, password);
  saveSession(session);
  return session;
}

// Creates a sign-in for someone else (used by the admin when giving a student
// a login, and for family links). This does not touch the session on this device.
export async function createLogin(email: string, password: string, displayName?: string): Promise<string> {
  const r = await authPost<TokenResponse>(authUrl('signUp'), {
    email,
    password,
    displayName,
    returnSecureToken: true,
  });
  return r.localId;
}

// Takes away the sign-in that this session belongs to.
export async function deleteLogin(session: Session) {
  await authPost(authUrl('delete'), { idToken: session.idToken });
}

export async function changeOwnPassword(session: Session, newPassword: string): Promise<Session> {
  const fresh = await validSession(session);
  const r = await authPost<TokenResponse>(authUrl('update'), {
    idToken: fresh.idToken,
    password: newPassword,
    returnSecureToken: true,
  });
  const s = toSession({ ...r, localId: fresh.uid, email: fresh.email });
  saveSession(s);
  return s;
}

// Returns a session whose ID token is still good, refreshing it if needed.
export async function validSession(session: Session): Promise<Session> {
  if (Date.now() < session.expiresAt) return session;
  const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE_CONFIG.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: session.refreshToken }),
  });
  const data = await res.json();
  if (!res.ok) {
    saveSession(null);
    throw new Error('Your login has ended. Please sign in again.');
  }
  const s: Session = {
    ...session,
    idToken: data.id_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + (Number(data.expires_in) - 60) * 1000,
  };
  saveSession(s);
  return s;
}
