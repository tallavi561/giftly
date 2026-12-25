import { classifyCallbackError, type AuthErrorKind } from './authErrors.js';
import { HOME_PATH, LOGIN_PATH, NEW_PASSWORD_PATH } from './returnPath.js';

// Reads what Supabase adds to the address when it sends a person back to the
// site: after Google, an email confirmation or a password reset link.

/** Supabase falls back to the home page when a redirect URL is not on its allow list. */
const CALLBACK_PATHS = [HOME_PATH, LOGIN_PATH, NEW_PASSWORD_PATH];

export interface AuthCallback {
  /** Who the link signs in, read from its token. */
  userId: string | null;
  isRecovery: boolean;
  error: AuthErrorKind | null;
}

/** Null when the address is an ordinary one. */
export function readAuthCallback(href: string): AuthCallback | null {
  const url = new URL(href);
  // Other pages have an "error" parameter of their own, e.g. /approve-request.
  const page = url.pathname.replace(/\/+$/, '') || HOME_PATH;
  if (!CALLBACK_PATHS.includes(page)) return null;

  const hash = new URLSearchParams(url.hash.slice(1));
  const get = (name: string) => url.searchParams.get(name) ?? hash.get(name);
  const accessToken = get('access_token');
  const error = get('error');
  const code = get('error_code');
  if (!accessToken && !error && !code) return null;

  return {
    userId: accessToken ? readTokenSubject(accessToken) : null,
    // An expired reset link says so only by where it leads.
    isRecovery: get('type') === 'recovery' || page === NEW_PASSWORD_PATH,
    error: error || code ? classifyCallbackError(error, code) : null,
  };
}

export interface CallbackOutcome {
  recovery: boolean;
  error: AuthErrorKind | null;
}

/**
 * Compares the address with what Supabase made of it. Goes by user and not by
 * token, because Supabase may already have replaced the token with a newer one.
 */
export function resolveCallback(
  callback: AuthCallback,
  sessionUserId: string | null,
  initError: AuthErrorKind | null,
): CallbackOutcome {
  if (callback.error) return { recovery: false, error: callback.error };
  if (initError === 'network') return { recovery: false, error: 'network' };
  // An older session of this browser must not count as the one from the link.
  const signedInByLink = !initError && callback.userId !== null && callback.userId === sessionUserId;
  if (signedInByLink) return { recovery: callback.isRecovery, error: null };
  return { recovery: false, error: callback.isRecovery ? 'linkExpired' : 'unknown' };
}

/**
 * The screen that continues from here; /login passes signed-in people on to the
 * page they came for. Without a connection the tokens were not used yet, so
 * they stay in the address and a refresh tries them again.
 */
export function landingFor(callback: AuthCallback, outcome: CallbackOutcome, hash: string) {
  return {
    pathname: callback.isRecovery ? NEW_PASSWORD_PATH : LOGIN_PATH,
    hash: outcome.error === 'network' ? hash : '',
  };
}

/** Only to compare with the real session; the token is verified by Supabase. */
function readTokenSubject(token: string): string | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const subject = JSON.parse(atob(payload)).sub;
    return typeof subject === 'string' ? subject : null;
  } catch {
    return null; // not a real token, so it signs nobody in
  }
}
