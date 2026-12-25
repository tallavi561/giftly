import { describe, expect, it } from 'vitest';
import { compareNames, currentLanguage, formatDate, labelFor, texts } from '../src/i18n/index.js';
import { LANGUAGES } from '../src/i18n/languages.js';
import { formatHebrewDate, getHebrewMonths } from '../src/lib/hebrewDate.js';
import { eventTypeLabel, EVENT_TYPES } from '../src/lib/storedHebrew.js';

/** Every key of a language, with the kind of value behind it. */
function shape(value: unknown, path = ''): string[] {
  if (typeof value !== 'object' || value === null) return [`${path}:${typeof value}`];
  return Object.entries(value).flatMap(([key, child]) => shape(child, `${path}.${key}`)).sort();
}

describe('the language registry', () => {
  it.each(Object.entries(LANGUAGES))('gives %s every key that Hebrew has', (_code, language) => {
    expect(shape(language.texts)).toEqual(shape(LANGUAGES.he.texts));
  });
  it('describes Hebrew as right to left', () => {
    expect(currentLanguage()).toMatchObject({ name: 'עברית', direction: 'rtl', locale: 'he-IL' });
  });
});

describe('sentences with parameters', () => {
  it('puts the values inside the whole sentence', () => {
    expect(texts().events.titleFor('יום הולדת', 'דנה')).toBe('יום הולדת לדנה');
    expect(texts().contact.budget(0, '∞')).toBe('תקציב: 0–∞ ₪');
  });
  it('keeps the Hebrew wording of counts', () => {
    expect(texts().home.inDays(2)).toBe('בעוד 2 ימים');
    expect(texts().groups.memberCount(3)).toBe('3 חברים');
  });
  it('leaves out a missing nickname or name', () => {
    expect(texts().contacts.awaitingApproval(undefined)).toBe('ממתין לאישור');
    expect(texts().findGift.noEvents('')).toMatch(/^אין עדיין אירועים —/);
    expect(texts().contacts.addBackQuestion(null)).toContain('המשתמש');
  });
});

describe('codes and stored values', () => {
  it('shows a code without a label as it is', () => {
    expect(labelFor(texts().religion, 'druze')).toBe('דרוזי/ת');
    expect(labelFor(texts().religion, 'constructor')).toBe('constructor');
  });
  it('translates a preset event type and leaves a custom one as typed', () => {
    expect(eventTypeLabel(EVENT_TYPES.birthday, texts())).toBe(texts().eventTypes.birthday);
    expect(eventTypeLabel('מסיבת פרידה', texts())).toBe('מסיבת פרידה');
  });
  it('does not change what is saved in the database', () => {
    expect(Object.values(EVENT_TYPES)).toEqual(
      ['יום הולדת', 'יום נישואין', 'חג', 'סיום לימודים', 'חנוכת בית', 'קידום בעבודה', 'אחר'],
    );
  });
});

describe('dates and sorting', () => {
  it('formats a date in the current locale', () => {
    expect(formatDate(new Date(2026, 11, 25), { day: 'numeric', month: 'long' })).toBe('25 בדצמבר');
  });
  it('sorts names in the current locale', () => {
    expect(['גל', 'אבי', 'בני'].sort(compareNames)).toEqual(['אבי', 'בני', 'גל']);
  });
  it('names Adar by the kind of Hebrew year', () => {
    expect(formatHebrewDate('12-14', 5786)).toBe('יד׳ אדר');
    expect(formatHebrewDate('12-14', 5787)).toBe('יד׳ אדר א');
    expect(getHebrewMonths(5786)).toHaveLength(12);
    expect(getHebrewMonths(5787)).toHaveLength(13);
  });
});
