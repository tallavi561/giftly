import type { he } from './he/index.js';

/** What a language file provides. A missing or misspelled key fails the build. */
export type Texts = typeof he;

export interface Language {
  /** The language's name in the language itself. */
  name: string;
  direction: 'rtl' | 'ltr';
  /** For dates and sorting. */
  locale: string;
  texts: Texts;
}
