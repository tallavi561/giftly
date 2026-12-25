import { useTexts } from '../i18n/index.js';
const OPTIONS = ['male', 'female', 'other'] as const;

interface Props {
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
}

export default function GenderSelect({ value, onChange }: Props) {
  const t = useTexts();
  return (
    <div className="gender-pills">
      {OPTIONS.map(option => (
        <button
          key={option}
          type="button"
          className={`gender-pill${value === option ? ' selected' : ''}`}
          onClick={() => onChange(value === option ? '' : option)}
        >
          {t.gender[option]}
        </button>
      ))}
    </div>
  );
}
