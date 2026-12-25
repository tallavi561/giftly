import { classifyCallbackError, type AuthErrorKind } from './authErrors.js';
import { HOME_PATH, LOGIN_PATH, NEW_PASSWORD_PATH } from './returnPath.js';

// Reads what Supabase adds to the address when it sends a person back to the
// site: after Google, an email confirmation or a password reset link.

/** Supabase falls back to the home page when a redirect URL is not on its allow list. */
const CALLBACK_PATHS = [HOME_PATH, LOGIN_PATH, NEW_PASSWORD_PATH];

export interface AuthCallback {
  accessToken: string | null;
  isRecovery: boolean;
  error: AuthErrorKind | null;
}

/** Null when the address is an ordinary one. */
export function readAuthCallback(href: string): AuthCallback | null {
  const url = new URL(href);
  // Other pages have an "error" parameter of their own, e.g. /approve-request.
  if (!CALLBACK_PATHS.includes(url.pathname.replace(/\/+$/, '') || HOME_PATH)) return null;

  const hash = new URLSearchParams(url.hash.slice(1));
  const get = (name: string) => url.searchParams.get(name) ?? hash.get(name);
  const accessToken = get('access_token');
  const error = get('error');
  const code = get('error_code');
  if (!accessToken && !error && !code) return null;

  return {
    accessToken,
    isRecovery: get('type') === 'recovery',
    error: error || code ? classifyCallbackError(error, code) : null,
  };
}

export interface CallbackOutcome {
  recovery: boolean;
  error: AuthErrorKind | null;
}

/** Compares the address with the session Supabase ended up with. */
export function resolveCallback(callback: AuthCallback | null, sessionToken: string | null): CallbackOutcome {
  if (!callback) return { recovery: false, error: null };
  if (callback.error) return { recovery: false, error: callback.error };
  // An older session of this browser must not count as the one from the link.
  const signedInByLink = callback.accessToken === sessionToken;
  if (signedInByLink) return { recovery: callback.isRecovery, error: null };
  return { recovery: false, error: callback.isRecovery ? 'linkExpired' : 'unknown' };
}
