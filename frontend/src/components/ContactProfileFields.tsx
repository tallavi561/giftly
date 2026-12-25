import { useTexts } from '../i18n/index.js';
interface Props {
  relationship_status: string;
  has_children: '' | 'true' | 'false';
  religion: string;
  onChange: (field: string, value: string) => void;
}

const RELATIONSHIP_VALUES = ['single', 'married', 'divorced', 'widowed', 'cohabiting'] as const;
const RELIGION_VALUES = ['secular', 'jewish', 'muslim', 'christian', 'druze', 'other'] as const;

export default function ContactProfileFields({ relationship_status, has_children, religion, onChange }: Props) {
  const t = useTexts();
  return (
    <div className="cpf-row">
      <div className="field">
        <label>{t.fields.relationshipStatus}</label>
        <select value={relationship_status} onChange={e => onChange('relationship_status', e.target.value)}>
          <option value="">{t.common.unknown}</option>
          {RELATIONSHIP_VALUES.map(v => <option key={v} value={v}>{t.relationshipStatus[v]}</option>)}
        </select>
      </div>

      <div className="field">
        <label>{t.fields.children}</label>
        <div className="cpf-children-toggle">
          {(['', 'true', 'false'] as const).map((v, i) => (
            <button
              key={v}
              type="button"
              className={`cpf-toggle-btn${has_children === v ? ' active' : ''}`}
              onClick={() => onChange('has_children', v)}
            >
              {i === 0 ? t.common.unknown : i === 1 ? t.fields.yes : t.fields.no}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>{t.fields.religion}</label>
        <select value={religion} onChange={e => onChange('religion', e.target.value)}>
          <option value="">{t.common.unknown}</option>
          {RELIGION_VALUES.map(v => <option key={v} value={v}>{t.religion[v]}</option>)}
        </select>
      </div>
    </div>
  );
}
