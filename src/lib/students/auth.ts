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
    throw new Error(FRIENDLY_ERRORS[key] ?? 'Something went wrong. Please try again.');
  }
  return data as T;
}

interface TokenResponse {
  localId: string;
  email: string;
  idToken: string;
  refreshToken: string;
  expiresIn: string;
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

export async function signInWithEmail(email: string, password: string): Promise<Session> {
  const r = await authPost<TokenResponse>(authUrl('signInWithPassword'), {
    email,
    password,
    returnSecureToken: true,
  });
  const s = toSession(r);
  saveSession(s);
  return s;
}

// Creates a sign-in for someone else (used by the admin when giving a student
// a login). This does not touch the admin's own session.
export async function createLogin(email: string, password: string): Promise<string> {
  const r = await authPost<TokenResponse>(authUrl('signUp'), {
    email,
    password,
    returnSecureToken: true,
  });
  return r.localId;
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
