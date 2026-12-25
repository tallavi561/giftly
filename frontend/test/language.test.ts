import { describe, expect, it, vi } from 'vitest';
import { formatDate, texts } from '../src/i18n/index.js';
import { chooseLanguage, offeredLanguages } from '../src/i18n/choice.js';
import { directionIcons } from '../src/i18n/icons.js';
import { LANGUAGES } from '../src/i18n/languages.js';
import { plural } from '../src/i18n/plural.js';
import { currentCode, setLanguage, startLanguage, STORAGE_KEY, subscribe } from '../src/i18n/store.js';
import { formatHebrewDate } from '../src/lib/hebrewDate.js';
import { eventTypeLabel, EVENT_TYPES } from '../src/lib/storedHebrew.js';
import { safeLocalStorage } from '../src/lib/safeStorage.js';

const BOTH = offeredLanguages('true');

describe('which languages are offered', () => {
  it.each([undefined, '', 'false', '1'])('is Hebrew only when the setting is %j', setting => {
    expect(offeredLanguages(setting)).toEqual(['he']);
  });
  it('adds English when the setting is "true"', () => {
    expect(BOTH).toEqual(['he', 'en']);
  });
});

describe('the language choice', () => {
  it('takes the saved choice before the device', () => {
    expect(chooseLanguage('he', ['en-US'], BOTH)).toBe('he');
    expect(chooseLanguage('en', ['he-IL'], BOTH)).toBe('en');
  });
  it('takes the first device language the site has', () => {
    expect(chooseLanguage(null, ['fr-FR', 'en-GB', 'he'], BOTH)).toBe('en');
    expect(chooseLanguage(null, ['iw-IL', 'en'], BOTH)).toBe('he');
  });
  it('falls back to Hebrew', () => {
    expect(chooseLanguage(null, ['fr'], BOTH)).toBe('he');
    expect(chooseLanguage(null, [], BOTH)).toBe('he');
  });
  it('ignores an unknown saved value', () => {
    expect(chooseLanguage('klingon', ['en'], BOTH)).toBe('en');
    expect(chooseLanguage('constructor', [], BOTH)).toBe('he');
  });
  it('ignores a saved English while English is off', () => {
    expect(chooseLanguage('en', ['en'], offeredLanguages(undefined))).toBe('he');
  });
});

describe('switching', () => {
  it('saves the choice, tells the screens and changes texts and dates', () => {
    startLanguage('true', ['he']);
    const listener = vi.fn();
    const stop = subscribe(listener);
    setLanguage('en');
    expect(listener).toHaveBeenCalledOnce();
    expect(safeLocalStorage.getItem(STORAGE_KEY)).toBe('en');
    expect(texts().nav.home).toBe('Home');
    expect(formatDate(new Date(2026, 11, 25), { day: 'numeric', month: 'long' })).toBe('25 December');
    expect(formatHebrewDate('7-10', 5787)).toBe('10 Tishrei');
    expect(eventTypeLabel(EVENT_TYPES.birthday, texts())).toBe('Birthday');
    stop();
  });
  it('does nothing while English is off', () => {
    startLanguage(undefined, ['en']);
    setLanguage('en');
    expect(currentCode()).toBe('he');
  });
});

describe('direction', () => {
  it('is right to left for Hebrew and left to right for English', () => {
    expect([LANGUAGES.he.direction, LANGUAGES.en.direction]).toEqual(['rtl', 'ltr']);
  });
  it('turns the arrows around', () => {
    expect(directionIcons('rtl')).toEqual({ back: 'chevron_right', next: 'chevron_left', forward: 'arrow_back' });
    expect(directionIcons('ltr')).toEqual({ back: 'chevron_left', next: 'chevron_right', forward: 'arrow_forward' });
  });
});

describe('English counts', () => {
  const en = LANGUAGES.en.texts;
  it.each([[0, '0 days'], [1, '1 day'], [2, '2 days']])('writes %i as "%s"', (count, expected) => {
    expect(plural(count, 'day')).toBe(expected);
  });
  it('agrees in every sentence with a count', () => {
    expect(en.groups.memberCount(1)).toBe('1 member');
    expect(en.groups.memberCount(2)).toBe('2 members');
    expect(en.home.inDays(2)).toBe('In 2 days');
    expect(en.home.inMonths(1)).toBe('In 1 month');
    expect(en.home.newSuggestions(1)).toBe('You have 1 new suggestion in "For you"');
    expect(en.myGifts.youRated(1)).toBe('You gave it 1 star');
    expect(en.contact.daysLeft(1)).toBe('day left');
    expect(en.contact.daysLeft(3)).toBe('days left');
    expect(en.contact.inDaysUrgent(1)).toBe('In 1 day!');
  });
});

describe('English texts', () => {
  it('has no Hebrew letters left', () => {
    const found: string[] = [];
    const visit = (value: unknown, path: string) => {
      const shown = typeof value === 'function' ? String(value('x', 'x')) : value;
      if (typeof shown === 'object' && shown !== null) {
        Object.entries(shown).forEach(([key, child]) => visit(child, `${path}.${key}`));
      } else if (/[\u0590-\u05ff]/.test(String(shown))) found.push(path);
    };
    visit(LANGUAGES.en.texts, 'en');
    expect(found).toEqual([]);
  });
});
