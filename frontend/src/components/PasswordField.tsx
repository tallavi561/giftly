import { useState } from 'react';
import { useTexts } from '../i18n/index.js';

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  placeholder?: string;
}

/** A password input with a button that shows what was typed. */
export default function PasswordField({ id, label, value, onChange, autoComplete, placeholder }: Props) {
  const t = useTexts();
  const [visible, setVisible] = useState(false);
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className="password-wrapper">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={e => onChange(e.target.value)}
          required
        />
        <button
          type="button"
          className="eye-toggle"
          aria-label={visible ? t.passwordToggle.hide : t.passwordToggle.show}
          onClick={() => setVisible(v => !v)}
        >
          <span className="material-symbols-outlined">{visible ? 'visibility' : 'visibility_off'}</span>
        </button>
      </div>
    </div>
  );
}
