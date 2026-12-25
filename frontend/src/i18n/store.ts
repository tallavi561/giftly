import { safeLocalStorage } from '../lib/safeStorage.js';
import { chooseLanguage, offeredLanguages } from './choice.js';
import { DEFAULT_LANGUAGE, LANGUAGES, type LanguageCode } from './languages.js';

/** The choice is kept in this browser only. */
export const STORAGE_KEY = 'violella.language';

let offered: LanguageCode[] = [DEFAULT_LANGUAGE];
let current: LanguageCode = DEFAULT_LANGUAGE;
const listeners = new Set<() => void>();

/** Call once, before the first render. */
export function startLanguage(englishSetting: unknown, deviceLanguages: readonly string[]): void {
  offered = offeredLanguages(englishSetting);
  show(chooseLanguage(safeLocalStorage.getItem(STORAGE_KEY), deviceLanguages, offered));
}

export function setLanguage(code: LanguageCode): void {
  if (!offered.includes(code)) return;
  safeLocalStorage.setItem(STORAGE_KEY, code);
  show(code);
}

export function offeredCodes(): readonly LanguageCode[] {
  return offered;
}

export function currentCode(): LanguageCode {
  return current;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function show(code: LanguageCode): void {
  current = code;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = code;
    document.documentElement.dir = LANGUAGES[code].direction;
  }
  listeners.forEach(listener => listener());
}
