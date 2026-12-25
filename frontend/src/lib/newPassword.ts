import type { SupabaseClient } from '@supabase/supabase-js';
import { classifyAuthError, type AuthErrorKind } from './authErrors.js';
import { Logger } from './logger.js';

const logger = new Logger('newPassword');
const SIGN_OUT_ATTEMPTS = 2;

type Auth = Pick<SupabaseClient['auth'], 'getSession' | 'updateUser' | 'onAuthStateChange' | 'signOut'>;

/**
 * Saves a new password for this user only. Returns the reason when it was not
 * saved. 'sessionExpired' means that only a new reset link can help.
 */
export async function saveNewPassword(password: string, userId: string, auth: Auth): Promise<AuthErrorKind | null> {
  // Asked again at the last moment: another tab may have changed who is signed in.
  const { data, error: sessionError } = await auth.getSession();
  if (sessionError) return classifyAuthError(sessionError); // e.g. offline: the link stays usable
  if (data.session?.user.id !== userId) return 'sessionExpired';

  const { error, signedOutMeanwhile } = await updateWatchingSignOut(password, auth);
  const failure = error && classifyAuthError(error);
  // Supabase keeps a local session that the server already ended, and brings back
  // one that another tab ended while the answer was on its way.
  if (failure === 'sessionExpired' || signedOutMeanwhile) await endLocalSession(userId, auth);
  return failure;
}

async function updateWatchingSignOut(password: string, auth: Auth) {
  let signedOutMeanwhile = false;
  const { data: { subscription } } = auth.onAuthStateChange(event => {
    if (event === 'SIGNED_OUT') signedOutMeanwhile = true;
  });
  try {
    const { error } = await auth.updateUser({ password });
    return { error, signedOutMeanwhile };
  } finally {
    subscription.unsubscribe();
  }
}

async function endLocalSession(userId: string, auth: Auth): Promise<void> {
  // Supabase keeps the session when its server cannot be reached, and offers no
  // other way to drop it, so a passing failure gets a second chance.
  for (let attempt = 0; attempt < SIGN_OUT_ATTEMPTS; attempt++) {
    const { data } = await auth.getSession();
    if (data.session?.user.id !== userId) return; // already gone, or someone else signed in by now
    const { error } = await auth.signOut({ scope: 'local' });
    if (!error) return;
    logger.warn('Could not end the local session', { attempt, error: error.message });
  }
}
