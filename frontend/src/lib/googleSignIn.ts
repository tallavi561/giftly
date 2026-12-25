import type { SupabaseClient } from '@supabase/supabase-js';
import { classifyAuthError, type AuthErrorKind } from './authErrors.js';

const CHECK_TIMEOUT_MS = 10_000;

export interface GoogleSignInDeps {
  auth: Pick<SupabaseClient['auth'], 'signInWithOAuth'>;
  supabaseUrl: string;
  anonKey: string;
  fetch: typeof fetch;
  goTo: (url: string) => void;
}

/**
 * Leaves the site for Google's sign-in page. Returns why when it could not.
 * The provider is checked first, because Supabase answers a disabled one with a
 * page of raw JSON, outside our site and with no way back.
 */
export async function startGoogleSignIn(redirectTo: string, deps: GoogleSignInDeps): Promise<AuthErrorKind | null> {
  try {
    if (!(await isGoogleEnabled(deps))) return 'googleUnavailable';
    const { data, error } = await deps.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
    });
    if (error) return classifyAuthError(error);
    deps.goTo(data.url);
    return null;
  } catch (err) {
    return classifyAuthError(err as Error);
  }
}

async function isGoogleEnabled({ supabaseUrl, anonKey, fetch }: GoogleSignInDeps): Promise<boolean> {
  const response = await fetch(`${supabaseUrl}/auth/v1/settings`, {
    headers: { apikey: anonKey },
    signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
  });
  // The check only improves the message, so an unclear answer must not block signing in.
  if (!response.ok) return true;
  const settings = await response.json().catch(() => null);
  return settings?.external?.google !== false;
}
