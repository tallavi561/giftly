import { DEFAULT_LANGUAGE, LANGUAGES } from './languages.js';
import type { Language, Texts } from './types.js';

export type { Texts };

export function currentLanguage(): Language {
  return LANGUAGES[DEFAULT_LANGUAGE];
}

/** The texts of the current language, for code outside React components. */
export function texts(): Texts {
  return currentLanguage().texts;
}

/** The same, for components. */
export function useTexts(): Texts {
  return texts();
}

/** The label of a stored code. A code without a label is shown as it is. */
export function labelFor(labels: Record<string, string>, code: string): string {
  return Object.prototype.hasOwnProperty.call(labels, code) ? labels[code] : code;
}

export function formatDate(date: Date, options?: Intl.DateTimeFormatOptions): string {
  return date.toLocaleDateString(currentLanguage().locale, options);
}

export function compareNames(a: string, b: string): number {
  return a.localeCompare(b, currentLanguage().locale);
}
