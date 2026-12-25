import { he } from './he/index.js';
import type { Language } from './types.js';

/** The languages of the site, by code. Adding one: its folder, and a line here. */
export const LANGUAGES = {
  he: { name: 'עברית', direction: 'rtl', locale: 'he-IL', texts: he },
} satisfies Record<string, Language>;

export type LanguageCode = keyof typeof LANGUAGES;

export const DEFAULT_LANGUAGE: LanguageCode = 'he';
