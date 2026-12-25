import { useLanguageCode, useTexts } from '../i18n/index.js';
import { LANGUAGES } from '../i18n/languages.js';
import { offeredCodes, setLanguage } from '../i18n/store.js';

/** Each language under its own name. Shows nothing while only one is offered. */
export default function LanguageSelector() {
  const t = useTexts();
  const current = useLanguageCode();
  if (offeredCodes().length < 2) return null;
  return (
    <div className="language-selector" role="group" aria-label={t.language.label}>
      <span className="material-symbols-outlined" aria-hidden="true">language</span>
      {offeredCodes().map(code => (
        <button
          key={code}
          type="button"
          lang={code}
          className={`cpf-toggle-btn${code === current ? ' active' : ''}`}
          aria-pressed={code === current}
          onClick={() => setLanguage(code)}
        >
          {LANGUAGES[code].name}
        </button>
      ))}
    </div>
  );
}
