import { useState } from 'react';
import { PASSWORD_TOGGLE_TEXTS } from '../lib/authTexts.js';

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
          aria-label={visible ? PASSWORD_TOGGLE_TEXTS.hide : PASSWORD_TOGGLE_TEXTS.show}
          onClick={() => setVisible(v => !v)}
        >
          <span className="material-symbols-outlined">{visible ? 'visibility' : 'visibility_off'}</span>
        </button>
      </div>
    </div>
  );
}
