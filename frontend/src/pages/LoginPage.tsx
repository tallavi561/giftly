import { useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Logger } from '../lib/logger.js';
import { classifyAuthError } from '../lib/authErrors.js';
import { useTexts, type Texts } from '../i18n/index.js';
import { readReturnPath } from '../lib/returnPath.js';
import GoogleButton from '../components/GoogleButton.js';
import PasswordField from '../components/PasswordField.js';
import ProductMosaic from '../components/ProductMosaic.js';
import BrandLogo from '../components/BrandLogo.js';
import LanguageSelector from '../components/LanguageSelector.js';

const logger = new Logger('LoginPage');

interface Notice {
  kind: 'error' | 'success';
  /** Chosen at render time, so a notice follows a change of language. */
  text: (t: Texts) => string;
}

export default function LoginPage() {
  const t = useTexts();
  const {
    user, loading: checkingSession, callbackError,
    signIn, signUp, signInWithGoogle, signOut, resetPassword,
  } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(false);
  const [openingGoogle, setOpeningGoogle] = useState(false);

  useEffect(() => {
    if (callbackError) showError(texts => texts.authErrors[callbackError]);
  }, [callbackError]);

  // "Back" from Google can restore this page exactly as it was left, still waiting.
  useEffect(() => {
    const stopWaiting = () => setOpeningGoogle(false);
    window.addEventListener('pageshow', stopWaiting);
    return () => window.removeEventListener('pageshow', stopWaiting);
  }, []);

  function showError(text: Notice['text']) {
    setNotice({ kind: 'error', text });
  }

  function switchMode(next: 'login' | 'signup') {
    setMode(next);
    setNotice(null);
    setPassword('');
    setConfirm('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (mode === 'signup' && password !== confirm) {
      showError(texts => texts.login.mismatch);
      return;
    }
    setLoading(true);
    const fn = mode === 'login' ? signIn : signUp;
    const { data, error: err } = await fn(email, password);
    setLoading(false);
    if (err) {
      logger.warn('Auth failed', { mode, error: err.message });
      showError(texts => texts.authErrors[classifyAuthError(err)]);
      return;
    }
    if (mode === 'signup') {
      setNotice({ kind: 'success', text: texts => texts.login.confirmationSent });
      return;
    }
    if (data.user && !data.user.email_confirmed_at) {
      logger.warn('Sign-in blocked: email not confirmed', { userId: data.user.id });
      await signOut();
      showError(texts => texts.login.emailNotConfirmed);
      return;
    }
    logger.info('Logged in successfully');
  }

  async function handleGoogle() {
    setNotice(null);
    setOpeningGoogle(true);
    const failure = await signInWithGoogle();
    if (!failure) return; // the browser is on its way to Google
    setOpeningGoogle(false);
    showError(texts => texts.authErrors[failure]);
  }

  async function handleForgotPassword() {
    if (!email) { showError(texts => texts.login.emailMissing); return; }
    setNotice(null);
    const { error: err } = await resetPassword(email);
    if (err) showError(texts => texts.authErrors[classifyAuthError(err)]);
    else setNotice({ kind: 'success', text: texts => texts.login.resetSent });
  }

  if (checkingSession) return <div className="loading">{t.common.loading}</div>;
  // Also the landing page after Google and after confirming an email.
  if (user) return <Navigate to={readReturnPath(user.id)} replace />;

  return (
    <div className="login-root">
      <main className="login-card">
        <div className="login-art"><ProductMosaic /></div>
        <div className="login-card-body">
          <div className="login-logo">
            <h1><BrandLogo /></h1>
          </div>

          <div className="login-tabs">
            <button
              type="button"
              className={`login-tab${mode === 'login' ? ' active' : ''}`}
              onClick={() => switchMode('login')}
            >
              {t.login.signInTab}
            </button>
            <button
              type="button"
              className={`login-tab${mode === 'signup' ? ' active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              {t.login.signUpTab}
            </button>
          </div>

          {notice && (
            <div className={notice.kind === 'success' ? 'form-success' : 'form-error'} role={notice.kind === 'success' ? 'status' : 'alert'}>
              {notice.text(t)}
            </div>
          )}

          <GoogleButton waiting={openingGoogle} onClick={handleGoogle} />
          <div className="login-divider">{t.login.orWithEmail}</div>

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="email">{t.login.email}</label>
              <input
                id="email"
                type="email"
                placeholder={t.login.emailPlaceholder}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <PasswordField id="password" label={t.login.password} placeholder={t.login.passwordPlaceholder} value={password} onChange={setPassword}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            {mode === 'signup' && (
              <PasswordField id="confirm" label={t.login.confirmPassword} placeholder={t.login.confirmPasswordPlaceholder} value={confirm} onChange={setConfirm}
                autoComplete="new-password" />
            )}

            {mode === 'login' && (
              <div className="login-forgot">
                <button type="button" onClick={handleForgotPassword}>{t.login.forgotPassword}</button>
              </div>
            )}

            <button type="submit" className="login-submit-btn" disabled={loading}>
              <span className="material-symbols-outlined">{mode === 'login' ? 'login' : 'person_add'}</span>
              {loading ? t.common.loading : mode === 'login' ? t.login.submitSignIn : t.login.submitSignUp}
            </button>
          </form>

          <LanguageSelector />
        </div>
      </main>
    </div>
  );
}
