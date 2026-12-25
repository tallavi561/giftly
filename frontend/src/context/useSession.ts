import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase.js';
import { Logger } from '../lib/logger.js';
import { landingFor, readAuthCallback, resolveCallback } from '../lib/authCallback.js';
import { classifyAuthError, type AuthErrorKind } from '../lib/authErrors.js';
import { safeSessionStorage } from '../lib/safeStorage.js';

const logger = new Logger('session');

// Survives a refresh of the new password screen. Holds the user the reset link belongs to.
const RECOVERY_KEY = 'violella.passwordRecovery';

export interface SessionState {
  user: User | null;
  loading: boolean;
  /** The last person signed in since the page loaded, also after their session ended. */
  lastUserId: string | null;
  /** Why the return from Google or from a confirmation email did not end in a session. */
  callbackError: AuthErrorKind | null;
  /** The reset link could not be opened because there was no connection. */
  recoveryOffline: boolean;
  /** The signed-in person came through their own reset link and has not chosen a password yet. */
  recovery: boolean;
  endRecovery: () => void;
}

// Supabase can issue a valid session for an unconfirmed address (e.g. if the
// project's "Confirm email" setting is off) — never treat that as logged in.
function confirmedUser(user: User | null | undefined): User | null {
  if (!user || !user.email_confirmed_at) return null;
  return user;
}

export function useSession(): SessionState {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [callbackError, setCallbackError] = useState<AuthErrorKind | null>(null);
  const [recoveryOffline, setRecoveryOffline] = useState(false);
  const [recoveryUserId, setRecoveryUserId] = useState(() => safeSessionStorage.getItem(RECOVERY_KEY));
  // Read during the first render, before Supabase or the router change the address.
  const [callback] = useState(() => readAuthCallback(window.location.href));
  const lastUserId = useRef<string | null>(null);
  if (user) lastUserId.current = user.id;

  function endRecovery() {
    safeSessionStorage.removeItem(RECOVERY_KEY);
    setRecoveryUserId(null);
  }

  useEffect(() => {
    async function start() {
      const { error: initError } = await supabase.auth.initialize();
      const { data } = await supabase.auth.getSession();
      const current = confirmedUser(data.session?.user);
      if (callback) {
        const outcome = resolveCallback(callback, current?.id ?? null, initError && classifyAuthError(initError));
        if (outcome.error) logger.warn('Return to the site did not sign in', { reason: outcome.error });
        if (current && outcome.recovery) {
          safeSessionStorage.setItem(RECOVERY_KEY, current.id);
          setRecoveryUserId(current.id);
        }
        setRecoveryOffline(callback.isRecovery && outcome.error === 'network');
        if (!current && !callback.isRecovery) setCallbackError(outcome.error);
        navigate(landingFor(callback, outcome, window.location.hash), { replace: true });
      }
      setUser(current);
      setLoading(false);
    }
    start();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      logger.info('Auth state changed', { event, userId: session?.user?.id });
      setUser(confirmedUser(session?.user));
      if (session) setCallbackError(null);
      if (event === 'SIGNED_OUT') endRecovery();
    });
    return () => subscription.unsubscribe();
    // Once per page load: navigate changes identity on every navigation.
  }, []);

  return {
    user, loading, callbackError, recoveryOffline, endRecovery,
    lastUserId: lastUserId.current,
    // Sessions are shared between tabs, so someone else may be signed in by now.
    recovery: user !== null && user.id === recoveryUserId,
  };
}
