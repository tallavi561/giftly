import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BRAND_NAME } from '../lib/brand.js';
import { api } from '../lib/api.js';
import { Logger } from '../lib/logger.js';
import { readReturnPath } from '../lib/returnPath.js';
import { suggestDisplayName } from '../lib/suggestedName.js';
import { useAuth } from '../context/AuthContext.js';
import LocationBirthFields from '../components/LocationBirthFields.js';
import InterestPicker from '../components/InterestPicker.js';
import AvatarPicker, { type AvatarMode } from '../components/AvatarPicker.js';
import { useDirectionIcons, useTexts } from '../i18n/index.js';

const logger = new Logger('SetupPage');

const PRIVACY_OPTIONS = [
  { value: 'public', icon: 'public' },
  { value: 'approval', icon: 'group' },
  { value: 'password', icon: 'lock' },
] as const;

const GENDER_OPTIONS = ['female', 'male', 'other'] as const;

export default function SetupPage() {
  const t = useTexts();
  const icons = useDirectionIcons();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    display_name: suggestDisplayName(user), nickname: '', interests: [] as string[], bio: '',
    gender: '', birth_date: '', city: '', country: '',
    privacy_level: 'approval', privacy_password: '', privacy_password_confirm: '',
    avatar_mode: 'illustrated' as AvatarMode, avatar_url: null as string | null,
  });
  const [error, setError] = useState('');
  const [welcome, welcomeBrand] = t.setup.welcome(BRAND_NAME);
  const [loading, setLoading] = useState(false);

  function setField(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (form.privacy_level === 'password') {
      if (!form.privacy_password) { setError(t.setup.accessCodeMissing); return; }
      if (form.privacy_password !== form.privacy_password_confirm) { setError(t.setup.accessCodeMismatch); return; }
    }
    setLoading(true);
    try {
      await api.userProfile.create({
        display_name: form.display_name,
        nickname: form.nickname.trim().toLowerCase(),
        gender: form.gender || null,
        interests: form.interests,
        bio: form.bio || null,
        birth_date: form.birth_date || null,
        city: form.city || null,
        country: form.country || null,
        privacy_level: form.privacy_level,
        privacy_password: form.privacy_level === 'password' ? form.privacy_password : undefined,
        avatar_mode: form.avatar_mode,
        avatar_url: form.avatar_url,
      });
      logger.info('User profile created');
      navigate(readReturnPath(user?.id), { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="setup-root">
      <div className="setup-card">
        <div className="setup-card-header">
          <h1>{welcome} <span style={{ whiteSpace: 'nowrap' }}>{welcomeBrand}</span></h1>
          <p>{t.setup.intro}</p>
        </div>

        <div className="setup-card-body">
          <form onSubmit={handleSubmit} className="fields-stack">

            <section className="setup-section">
              <h2 className="setup-section-title accent">{t.setup.photoSection}</h2>
              <AvatarPicker
                mode={form.avatar_mode}
                url={form.avatar_url}
                name={form.display_name || t.avatar.placeholderName}
                gender={form.gender}
                birthDate={form.birth_date}
                uploadPathPrefix={`${user?.id}/self`}
                onChange={(mode, url) => setForm(f => ({ ...f, avatar_mode: mode, avatar_url: url }))}
              />
            </section>

            <section className="setup-section">
              <h2 className="setup-section-title">{t.setup.basicsSection}</h2>
              <div className="fields-row">
                <div className="field">
                  <label>{t.setup.fullName}</label>
                  <input
                    placeholder={t.setup.fullNamePlaceholder}
                    value={form.display_name}
                    onChange={e => setField('display_name', e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>{t.setup.nickname}</label>
                  <input
                    placeholder="@username"
                    value={form.nickname}
                    onChange={e => setField('nickname', e.target.value.toLowerCase().replace(/\s/g, '_'))}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label>{t.fields.gender}</label>
                <div className="gender-pills">
                  {GENDER_OPTIONS.map(option => (
                    <button
                      key={option}
                      type="button"
                      className={`gender-pill${form.gender === option ? ' selected' : ''}`}
                      onClick={() => setField('gender', form.gender === option ? '' : option)}
                    >
                      {t.gender[option]}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="setup-section">
              <h2 className="setup-section-title">{t.setup.locationSection}</h2>
              <LocationBirthFields
                birth_date={form.birth_date}
                city={form.city}
                country={form.country}
                onChange={setField}
              />
              <div className="field">
                <label>{t.fields.bio}</label>
                <textarea
                  placeholder={t.setup.bioPlaceholder}
                  value={form.bio}
                  onChange={e => setField('bio', e.target.value)}
                  rows={3}
                />
              </div>
            </section>

            <section className="setup-section">
              <h2 className="setup-section-title accent">
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--heritage-gold)' }}>auto_awesome</span>
                {t.setup.interestsSection}
              </h2>
              <p className="setup-section-hint">{t.setup.interestsHint}</p>
              <InterestPicker
                value={form.interests}
                onChange={tags => setForm(f => ({ ...f, interests: tags }))}
              />
            </section>

            <section className="setup-section privacy-box">
              <h2 className="setup-section-title">
                <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--outline)' }}>lock</span>
                {t.setup.privacySection}
              </h2>
              <div className="privacy-selector">
                {PRIVACY_OPTIONS.map(opt => (
                  <label
                    key={opt.value}
                    className={`privacy-option${form.privacy_level === opt.value ? ' selected' : ''}`}
                    onClick={() => setField('privacy_level', opt.value)}
                  >
                    <div className="radio-dot" />
                    <input type="radio" name="privacy_level" value={opt.value} checked={form.privacy_level === opt.value} onChange={() => {}} />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--on-surface-variant)' }}>{opt.icon}</span>
                        <strong>{t.setup.privacyOptions[opt.value].label}</strong>
                      </div>
                      <span>{t.setup.privacyOptions[opt.value].description}</span>
                    </div>
                  </label>
                ))}
              </div>

              {form.privacy_level === 'password' && (
                <div className="fields-row" style={{ marginTop: 12 }}>
                  <div className="field">
                    <label>{t.setup.accessCode}</label>
                    <input type="password" placeholder={t.setup.accessCodePlaceholder} value={form.privacy_password} onChange={e => setField('privacy_password', e.target.value)} required />
                  </div>
                  <div className="field">
                    <label>{t.setup.accessCodeConfirm}</label>
                    <input type="password" placeholder={t.setup.accessCodeConfirmPlaceholder} value={form.privacy_password_confirm} onChange={e => setField('privacy_password_confirm', e.target.value)} required />
                  </div>
                </div>
              )}
            </section>

            {error && <p className="error">{error}</p>}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn-filled" disabled={loading} style={{ padding: '14px 32px', fontSize: '16px', borderRadius: 'var(--r-full)' }}>
                {loading ? t.common.saving : t.setup.submit}
                {!loading && <span className="material-symbols-outlined" style={{ fontSize: 18, marginInlineStart: 6 }}>{icons.forward}</span>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
