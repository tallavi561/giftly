import { useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { classifyAuthError } from '../lib/authErrors.js';
import { AUTH_ERROR_TEXTS, NEW_PASSWORD_TEXTS as TEXTS } from '../lib/authTexts.js';
import { LOGIN_PATH, readReturnPath } from '../lib/returnPath.js';
import BrandLogo from '../components/BrandLogo.js';
import PasswordField from '../components/PasswordField.js';

/** Where the "forgot password" email leads. */
export default function NewPasswordPage() {
  const { loading, recovery, recoveryOffline } = useAuth();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  if (loading) return <div className="loading">טוען...</div>;
  if (saved) return <PasswordSaved />;
  // A sign-out in another tab ends the recovery, but the answer still on its way decides what to show.
  if (recovery || saving) return <ChoosePassword saving={saving} setSaving={setSaving} onSaved={() => setSaved(true)} />;
  return recoveryOffline ? <Offline /> : <LinkExpired />;
}

function Screen({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="new-password-root">
      <BrandLogo />
      <main className="new-password-card">
        <h1>{title}</h1>
        <p>{intro}</p>
        {children}
      </main>
    </div>
  );
}

interface ChoosePasswordProps {
  saving: boolean;
  setSaving: (saving: boolean) => void;
  onSaved: () => void;
}

function ChoosePassword({ saving, setSaving, onSaved }: ChoosePasswordProps) {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError(TEXTS.mismatch); return; }
    setSaving(true);
    const failure = await updatePassword(password);
    setSaving(false);
    if (!failure) { onSaved(); return; }
    setError(failure === 'unknown' ? TEXTS.saveFailed : AUTH_ERROR_TEXTS[failure]);
  }

  return (
    <Screen title={TEXTS.title} intro={TEXTS.intro}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <form onSubmit={handleSubmit}>
        <PasswordField id="new-password" label={TEXTS.password} value={password} onChange={setPassword} autoComplete="new-password" />
        <PasswordField id="new-password-confirm" label={TEXTS.confirm} value={confirm} onChange={setConfirm} autoComplete="new-password" />
        <button type="submit" className="login-submit-btn" disabled={saving}>{saving ? TEXTS.saving : TEXTS.save}</button>
      </form>
    </Screen>
  );
}

function PasswordSaved() {
  const navigate = useNavigate();
  const { user } = useAuth();
  // Signed out in another tab while the password was being saved.
  const next = user ? readReturnPath(user.id) : LOGIN_PATH;
  return (
    <Screen title={TEXTS.savedTitle} intro={user ? TEXTS.savedIntro : TEXTS.savedSignedOutIntro}>
      <button type="button" className="login-submit-btn" onClick={() => navigate(next, { replace: true })}>
        {user ? TEXTS.continue : TEXTS.toLogin}
      </button>
    </Screen>
  );
}

function Offline() {
  return (
    <Screen title={TEXTS.offlineTitle} intro={TEXTS.offlineIntro}>
      <button type="button" className="login-submit-btn" onClick={() => window.location.reload()}>{TEXTS.retry}</button>
    </Screen>
  );
}

function LinkExpired() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSent(false);
    setSending(true);
    const { error: err } = await resetPassword(email);
    setSending(false);
    if (err) setError(AUTH_ERROR_TEXTS[classifyAuthError(err)]);
    else setSent(true);
  }

  return (
    <Screen title={TEXTS.expiredTitle} intro={TEXTS.expiredIntro}>
      {error && <div className="form-error" role="alert">{error}</div>}
      {sent && <div className="form-success" role="status">{TEXTS.linkSent}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="reset-email">{TEXTS.email}</label>
          <input id="reset-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <button type="submit" className="login-submit-btn" disabled={sending}>{sending ? TEXTS.sending : TEXTS.sendLink}</button>
      </form>
      <button type="button" className="new-password-back" onClick={() => navigate(LOGIN_PATH)}>{TEXTS.backToLogin}</button>
    </Screen>
  );
}
