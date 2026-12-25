import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase.js';
import { Logger } from '../lib/logger.js';
import { readAuthCallback, resolveCallback } from '../lib/authCallback.js';
import type { AuthErrorKind } from '../lib/authErrors.js';
import { startGoogleSignIn } from '../lib/googleSignIn.js';
import { LOGIN_PATH, NEW_PASSWORD_PATH } from '../lib/returnPath.js';

const logger = new Logger('auth');

// Survives a refresh of the new password screen. Kept per tab, with the user it belongs to.
const RECOVERY_KEY = 'violella.passwordRecovery';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** Someone was signed in since the page loaded, so signing out is what brought them to /login. */
  hadUser: boolean;
  /** Why the return from Google or from an emailed link did not end in a session. */
  callbackError: AuthErrorKind | null;
  /** The person arrived through a valid password reset link and has not chosen a password yet. */
  recovery: boolean;
  signIn: (email: string, password: string) => ReturnType<typeof supabase.auth.signInWithPassword>;
  signUp: (email: string, password: string) => ReturnType<typeof supabase.auth.signUp>;
  /** Leaves the site for Google. Returns the reason when that was not possible. */
  signInWithGoogle: () => Promise<AuthErrorKind | null>;
  signOut: () => ReturnType<typeof supabase.auth.signOut>;
  resetPassword: (email: string) => ReturnType<typeof supabase.auth.resetPasswordForEmail>;
  updatePassword: (password: string) => ReturnType<typeof supabase.auth.updateUser>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Supabase can issue a valid session for an unconfirmed address (e.g. if the
// project's "Confirm email" setting is off) — never treat that as logged in.
function confirmedUser(user: User | null | undefined): User | null {
  if (!user || !user.email_confirmed_at) return null;
  return user;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [callbackError, setCallbackError] = useState<AuthErrorKind | null>(null);
  const [recovery, setRecovery] = useState(false);
  // Read during the first render, before Supabase or the router change the address.
  const [callback] = useState(() => readAuthCallback(window.location.href));
  const hadUser = useRef(false);
  if (user) hadUser.current = true;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const current = confirmedUser(data.session?.user);
      const outcome = resolveCallback(callback, data.session?.access_token ?? null);
      if (outcome.error) logger.warn('Return to the site did not sign in', { reason: outcome.error });
      if (current && outcome.recovery) sessionStorage.setItem(RECOVERY_KEY, current.id);
      setRecovery(current !== null && sessionStorage.getItem(RECOVERY_KEY) === current.id);
      setCallbackError(current ? null : outcome.error);
      setUser(current);
      setLoading(false);
      // A reset link lands on the home page when its redirect URL is not allowed in Supabase.
      if (outcome.recovery) navigate(NEW_PASSWORD_PATH, { replace: true });
      else if (outcome.error) navigate(window.location.pathname, { replace: true });
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      logger.info('Auth state changed', { event: _e, userId: session?.user?.id });
      setUser(confirmedUser(session?.user));
      if (session) setCallbackError(null);
    });
    return () => subscription.unsubscribe();
    // Once per page load: navigate changes identity on every navigation.
  }, []);

  const signIn = (email: string, password: string) => {
    logger.info('Sign in', { email });
    return supabase.auth.signInWithPassword({ email, password });
  };
  const signUp = (email: string, password: string) => {
    logger.info('Sign up', { email });
    return supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin + LOGIN_PATH },
    });
  };
  const signOut = () => {
    logger.info('Sign out');
    return supabase.auth.signOut();
  };
  const resetPassword = (email: string) => {
    logger.info('Reset password requested', { email });
    return supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + NEW_PASSWORD_PATH,
    });
  };
  const signInWithGoogle = async () => {
    logger.info('Sign in with Google');
    const failure = await startGoogleSignIn(window.location.origin + LOGIN_PATH, {
      auth: supabase.auth,
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string,
      anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string,
      fetch: window.fetch.bind(window),
      goTo: url => window.location.assign(url),
    });
    if (failure) logger.warn('Google sign-in did not start', { reason: failure });
    return failure;
  };
  const updatePassword = async (password: string) => {
    const result = await supabase.auth.updateUser({ password });
    if (result.error) {
      logger.warn('Password update failed', { error: result.error.message });
    } else {
      logger.info('Password updated');
      sessionStorage.removeItem(RECOVERY_KEY);
      setRecovery(false);
    }
    return result;
  };

  return (
    <AuthContext.Provider value={{
      user, loading, hadUser: hadUser.current, callbackError, recovery,
      signIn, signUp, signInWithGoogle, signOut, resetPassword, updatePassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
