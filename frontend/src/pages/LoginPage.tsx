import { useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Logger } from '../lib/logger.js';
import { classifyAuthError } from '../lib/authErrors.js';
import { AUTH_ERROR_TEXTS, LOGIN_TEXTS } from '../lib/authTexts.js';
import { readReturnPath } from '../lib/returnPath.js';
import GoogleButton from '../components/GoogleButton.js';
import PasswordField from '../components/PasswordField.js';
import ProductMosaic from '../components/ProductMosaic.js';
import BrandLogo from '../components/BrandLogo.js';

const logger = new Logger('LoginPage');

interface Notice {
  kind: 'error' | 'success';
  text: string;
}

export default function LoginPage() {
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
    if (callbackError) showError(AUTH_ERROR_TEXTS[callbackError]);
  }, [callbackError]);

  // "Back" from Google can restore this page exactly as it was left, still waiting.
  useEffect(() => {
    const stopWaiting = () => setOpeningGoogle(false);
    window.addEventListener('pageshow', stopWaiting);
    return () => window.removeEventListener('pageshow', stopWaiting);
  }, []);

  function showError(text: string) {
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
      showError('הסיסמאות אינן תואמות');
      return;
    }
    setLoading(true);
    const fn = mode === 'login' ? signIn : signUp;
    const { data, error: err } = await fn(email, password);
    setLoading(false);
    if (err) {
      logger.warn('Auth failed', { mode, error: err.message });
      showError(AUTH_ERROR_TEXTS[classifyAuthError(err)]);
      return;
    }
    if (mode === 'signup') {
      setNotice({ kind: 'success', text: 'נשלח מייל אימות — בדוק את תיבת הדואר שלך' });
      return;
    }
    if (data.user && !data.user.email_confirmed_at) {
      logger.warn('Sign-in blocked: email not confirmed', { userId: data.user.id });
      await signOut();
      showError('יש לאשר את כתובת המייל לפני ההתחברות — בדוק את תיבת הדואר שלך');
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
    showError(AUTH_ERROR_TEXTS[failure]);
  }

  async function handleForgotPassword() {
    if (!email) { showError('הזן קודם את כתובת האימייל שלך למעלה'); return; }
    setNotice(null);
    const { error: err } = await resetPassword(email);
    if (err) showError(AUTH_ERROR_TEXTS[classifyAuthError(err)]);
    else setNotice({ kind: 'success', text: 'נשלח אליך מייל לאיפוס הסיסמה' });
  }

  if (checkingSession) return <div className="loading">טוען...</div>;
  // Also the landing page after Google and after confirming an email.
  if (user) return <Navigate to={readReturnPath()} replace />;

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
              התחברות
            </button>
            <button
              type="button"
              className={`login-tab${mode === 'signup' ? ' active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              הרשמה
            </button>
          </div>

          {notice && (
            <div className={notice.kind === 'success' ? 'form-success' : 'form-error'} role={notice.kind === 'success' ? 'status' : 'alert'}>
              {notice.text}
            </div>
          )}

          <GoogleButton waiting={openingGoogle} onClick={handleGoogle} />
          <div className="login-divider">{LOGIN_TEXTS.orWithEmail}</div>

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="email">דואר אלקטרוני</label>
              <input
                id="email"
                type="email"
                placeholder="הכנס אימייל"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <PasswordField id="password" label="סיסמה" placeholder="הכנס סיסמה" value={password} onChange={setPassword}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            {mode === 'signup' && (
              <PasswordField id="confirm" label="אימות סיסמה" placeholder="חזור על הסיסמה" value={confirm} onChange={setConfirm}
                autoComplete="new-password" />
            )}

            {mode === 'login' && (
              <div className="login-forgot">
                <button type="button" onClick={handleForgotPassword}>שכחתי סיסמה?</button>
              </div>
            )}

            <button type="submit" className="login-submit-btn" disabled={loading}>
              <span className="material-symbols-outlined">{mode === 'login' ? 'login' : 'person_add'}</span>
              {loading ? 'טוען...' : mode === 'login' ? 'כניסה' : 'הרשמה'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
