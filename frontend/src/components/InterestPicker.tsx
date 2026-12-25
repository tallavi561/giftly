import { useTexts } from '../i18n/index.js';
// Fixed Master Tag List (backend/src/types/index.ts MASTER_TAG_LIST) — the
// recommendation engine and deal matching only ever compare against these
// English codes, so interests must be picked from this list, not typed
// freely (a free TagInput here silently breaks all tag-overlap matching).
const OPTIONS = [
  'sports', 'music', 'performances', 'art', 'culinary', 'travel',
  'extreme', 'workshops', 'tech', 'books', 'gaming',
] as const;

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
}

export default function InterestPicker({ value, onChange }: Props) {
  const t = useTexts();
  function toggle(tag: string) {
    onChange(value.includes(tag) ? value.filter(t => t !== tag) : [...value, tag]);
  }

  return (
    <div className="gender-pills">
      {OPTIONS.map(option => (
        <button
          key={option}
          type="button"
          className={`gender-pill${value.includes(option) ? ' selected' : ''}`}
          onClick={() => toggle(option)}
        >
          {t.interests[option]}
        </button>
      ))}
    </div>
  );
}
