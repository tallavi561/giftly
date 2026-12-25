import { createContext, useContext, type ReactNode } from 'react';
import { supabase } from '../lib/supabase.js';
import { Logger } from '../lib/logger.js';
import { classifyAuthError, type AuthErrorKind } from '../lib/authErrors.js';
import { startGoogleSignIn } from '../lib/googleSignIn.js';
import { LOGIN_PATH, NEW_PASSWORD_PATH } from '../lib/returnPath.js';
import { useSession, type SessionState } from './useSession.js';

const logger = new Logger('auth');

interface AuthContextValue extends Omit<SessionState, 'endRecovery'> {
  signIn: (email: string, password: string) => ReturnType<typeof supabase.auth.signInWithPassword>;
  signUp: (email: string, password: string) => ReturnType<typeof supabase.auth.signUp>;
  /** Leaves the site for Google. Returns the reason when that was not possible. */
  signInWithGoogle: () => Promise<AuthErrorKind | null>;
  signOut: () => ReturnType<typeof supabase.auth.signOut>;
  resetPassword: (email: string) => ReturnType<typeof supabase.auth.resetPasswordForEmail>;
  /** Only for the person whose reset link was opened. Returns the reason when it was not saved. */
  updatePassword: (password: string) => Promise<AuthErrorKind | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { endRecovery, ...session } = useSession();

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
    // Asked again at the last moment: another tab may have changed who is signed in.
    const { data, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) return classifyAuthError(sessionError); // e.g. offline: the link stays usable
    if (!session.recovery || data.session?.user.id !== session.user?.id) {
      logger.warn('Password not updated: the signed-in user changed');
      endRecovery();
      return 'sessionExpired' as const;
    }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      logger.warn('Password update failed', { error: error.message });
      return classifyAuthError(error);
    }
    logger.info('Password updated');
    endRecovery();
    return null;
  };

  return (
    <AuthContext.Provider value={{
      ...session,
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
