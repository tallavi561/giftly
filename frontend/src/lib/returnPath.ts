// Remembers the page a visitor asked for while they sign in, so an invite link
// still opens after Google, an email confirmation or the /setup screen.
// localStorage and not the URL: emailed links open in a new tab, and it keeps
// the redirect URLs allowed in Supabase short and exact.

import { safeLocalStorage, type SafeStorage } from './safeStorage.js';

export const HOME_PATH = '/';
export const LOGIN_PATH = '/login';
export const SETUP_PATH = '/setup';
export const NEW_PASSWORD_PATH = '/new-password';

const STORAGE_KEY = 'violella.returnPath';
const MAX_AGE_MS = 60 * 60 * 1000;
const MAX_LENGTH = 2000;
const BASE_ORIGIN = 'https://internal.invalid';
const NEVER_RETURN_TO = [HOME_PATH, LOGIN_PATH, SETUP_PATH, NEW_PASSWORD_PATH];

interface SavedPath {
  path: unknown;
  savedAt: number;
  /** Whose page it was, or null when nobody was signed in yet. */
  userId: string | null;
}

/** The path if it is a page of this site worth returning to, otherwise null. */
export function toInternalPath(candidate: unknown): string | null {
  if (typeof candidate !== 'string' || candidate.length > MAX_LENGTH) return null;
  if (!candidate.startsWith('/') || /[\\\u0000-\u0020\u007f]/.test(candidate)) return null;

  let url: URL;
  try {
    url = new URL(candidate, BASE_ORIGIN);
  } catch {
    return null; // not a URL at all, so not one of our pages
  }
  // The path is checked again after parsing: "/.//evil.com" becomes "//evil.com".
  if (url.origin !== BASE_ORIGIN || url.pathname.startsWith('//')) return null;

  const page = url.pathname.replace(/\/+$/, '').toLowerCase() || HOME_PATH;
  if (NEVER_RETURN_TO.includes(page)) return null;
  return url.pathname + url.search;
}

export function rememberReturnPath(
  path: string, userId: string | null, storage: SafeStorage = safeLocalStorage, now = Date.now(),
): void {
  const safe = toInternalPath(path);
  if (safe) storage.setItem(STORAGE_KEY, JSON.stringify({ path: safe, savedAt: now, userId } satisfies SavedPath));
}

/** Where to go after signing in. Does not forget it: a new user still has /setup on the way. */
export function readReturnPath(
  userId: string | undefined, storage: SafeStorage = safeLocalStorage, now = Date.now(),
): string {
  const saved = parseSaved(storage.getItem(STORAGE_KEY));
  if (!saved || now - saved.savedAt > MAX_AGE_MS) return HOME_PATH;
  // A page left by one person is not for whoever signs in next on this device.
  if (saved.userId && saved.userId !== userId) return HOME_PATH;
  return toInternalPath(saved.path) ?? HOME_PATH;
}

export function forgetReturnPath(storage: SafeStorage = safeLocalStorage): void {
  storage.removeItem(STORAGE_KEY);
}

function parseSaved(raw: string | null): SavedPath | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return typeof value?.savedAt === 'number' ? value : null;
  } catch {
    return null; // damaged entry: same as none
  }
}
