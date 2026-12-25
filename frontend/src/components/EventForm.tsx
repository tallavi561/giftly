import { useState, useEffect, type FormEvent } from 'react';
import {
  getHebrewMonths, daysInHebrewMonth, currentHebrewYear, formatHebrewDate,
} from '../lib/hebrewDate.js';
import { useTexts } from '../i18n/index.js';
import { EVENT_TYPES, eventTypeLabel } from '../lib/storedHebrew.js';

const PRESET_TYPES: string[] = [
  EVENT_TYPES.birthday, EVENT_TYPES.anniversary, EVENT_TYPES.holiday, EVENT_TYPES.graduation, EVENT_TYPES.other,
];

export interface EventFormValues {
  type: string;
  date: string;
  date_type: 'gregorian' | 'hebrew';
  reminder_days: number;
  budget_min: number | null;
  budget_max: number | null;
}

interface Props {
  initial?: Partial<EventFormValues>;
  birthDate?: string | null;
  onSubmit: (values: EventFormValues) => Promise<void>;
  onCancel: () => void;
}

function nextBirthdayDate(birthDate: string): string {
  const [, month, day] = birthDate.split('-');
  const today = new Date();
  const thisYear = today.getFullYear();
  const candidate = new Date(`${thisYear}-${month}-${day}`);
  if (candidate < today) candidate.setFullYear(thisYear + 1);
  return candidate.toISOString().split('T')[0];
}

const HY = currentHebrewYear();

export default function EventForm({ initial, birthDate, onSubmit, onCancel }: Props) {
  const t = useTexts();
  const [type, setType]               = useState<string>(initial?.type ?? EVENT_TYPES.birthday);
  const [customType, setCustomType]   = useState('');
  const [dateType, setDateType]       = useState<'gregorian' | 'hebrew'>(initial?.date_type ?? 'gregorian');

  // Gregorian state
  const [gregDate, setGregDate]       = useState(initial?.date_type === 'gregorian' ? (initial?.date ?? '') : '');

  // Hebrew state — parse from initial if hebrew
  const initialHMonth = initial?.date_type === 'hebrew' ? parseInt(initial.date!.split('-')[0]) : 7;
  const initialHDay   = initial?.date_type === 'hebrew' ? parseInt(initial.date!.split('-')[1]) : 1;
  const [hMonth, setHMonth]           = useState(initialHMonth);
  const [hDay, setHDay]               = useState(initialHDay);

  const [reminderDays, setReminderDays] = useState(initial?.reminder_days ?? 14);
  const [budgetMin, setBudgetMin]       = useState(initial?.budget_min?.toString() ?? '');
  const [budgetMax, setBudgetMax]       = useState(initial?.budget_max?.toString() ?? '');
  const [loading, setLoading]           = useState(false);

  // Leap-aware month list for current Hebrew year
  const hebrewMonths = getHebrewMonths(HY);
  const maxHDay = daysInHebrewMonth(hMonth, HY);

  useEffect(() => {
    if (initial?.type && !PRESET_TYPES.includes(initial.type)) {
      setType(EVENT_TYPES.other);
      setCustomType(initial.type);
    }
  }, []);

  useEffect(() => {
    if (type === EVENT_TYPES.birthday && birthDate && !initial?.date) {
      setGregDate(nextBirthdayDate(birthDate));
    }
  }, [type, birthDate]);

  // Clamp day when month changes
  useEffect(() => {
    if (hDay > maxHDay) setHDay(maxHDay);
  }, [hMonth]);

  const isOther = type === EVENT_TYPES.other;
  const resolvedType = isOther ? customType.trim() : type;

  // The stored date string
  const storedDate = dateType === 'hebrew' ? `${hMonth}-${String(hDay).padStart(2, '0')}` : gregDate;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isOther && !customType.trim()) return;
    if (dateType === 'gregorian' && !gregDate) return;
    setLoading(true);
    await onSubmit({
      type: resolvedType,
      date: storedDate,
      date_type: dateType,
      reminder_days: reminderDays,
      budget_min: budgetMin ? Number(budgetMin) : null,
      budget_max: budgetMax ? Number(budgetMax) : null,
    });
    setLoading(false);
  }

  return (
    <form className="fields-stack" onSubmit={handleSubmit}>
      <div className="field">
        <label>{t.eventForm.type}</label>
        <select value={type} onChange={e => setType(e.target.value)}>
          {PRESET_TYPES.map(preset => <option key={preset} value={preset}>{eventTypeLabel(preset, t)}</option>)}
        </select>
      </div>

      {isOther && (
        <div className="field">
          <label>{t.eventForm.customType}</label>
          <input placeholder={t.eventForm.customTypePlaceholder} value={customType} onChange={e => setCustomType(e.target.value)} required />
        </div>
      )}

      {/* Calendar type toggle */}
      <div className="field">
        <label>{t.eventForm.calendar}</label>
        <div className="cpf-children-toggle">
          <button type="button" className={`cpf-toggle-btn${dateType === 'gregorian' ? ' active' : ''}`} onClick={() => setDateType('gregorian')}>
            {t.fields.gregorian}
          </button>
          <button type="button" className={`cpf-toggle-btn${dateType === 'hebrew' ? ' active' : ''}`} onClick={() => setDateType('hebrew')}>
            {t.fields.hebrew}
          </button>
        </div>
      </div>

      {dateType === 'gregorian' ? (
        <div className="field">
          <label>{t.eventForm.date}</label>
          <input type="date" value={gregDate} onChange={e => setGregDate(e.target.value)} required />
        </div>
      ) : (
        <div className="fields-row">
          <div className="field">
            <label>{t.eventForm.hebrewMonth}</label>
            <select value={hMonth} onChange={e => setHMonth(Number(e.target.value))}>
              {hebrewMonths.map(m => (
                <option key={m.num} value={m.num}>{m.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{t.fields.day}</label>
            <input
              type="number"
              min={1}
              max={maxHDay}
              value={hDay}
              onChange={e => setHDay(Math.min(maxHDay, Math.max(1, Number(e.target.value))))}
              required
            />
          </div>
        </div>
      )}

      {dateType === 'hebrew' && (
        <p className="ef-hebrew-preview">
          {formatHebrewDate(storedDate, HY)}
        </p>
      )}

      <label className="field-label">
        {t.eventForm.reminderDays}
        <input type="number" value={reminderDays} min={1} onChange={e => setReminderDays(Math.max(1, Number(e.target.value)))} required />
      </label>

      <div className="fields-row">
        <div className="field">
          <label>{t.eventForm.budgetMin}</label>
          <input type="number" placeholder="0" value={budgetMin} min={0} onChange={e => setBudgetMin(e.target.value)} />
        </div>
        <div className="field">
          <label>{t.eventForm.budgetMax}</label>
          <input type="number" placeholder="500" value={budgetMax} min={0} onChange={e => setBudgetMax(e.target.value)} />
        </div>
      </div>

      <div className="form-row-btns">
        <button type="submit" className="btn-filled" disabled={loading}>{loading ? t.common.saving : t.common.save}</button>
        <button type="button" className="btn-surface" onClick={onCancel}>{t.common.cancel}</button>
      </div>
    </form>
  );
}
