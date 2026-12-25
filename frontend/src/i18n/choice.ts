import { DEFAULT_LANGUAGE, type LanguageCode } from './languages.js';

/** English stays hidden until the build turns it on (VITE_ENABLE_ENGLISH). */
export function offeredLanguages(englishSetting: unknown): LanguageCode[] {
  return englishSetting === 'true' ? ['he', 'en'] : [DEFAULT_LANGUAGE];
}

/** The saved choice, then the device's languages in their order, then Hebrew. */
export function chooseLanguage(
  saved: string | null,
  deviceLanguages: readonly string[],
  offered: readonly LanguageCode[],
): LanguageCode {
  const match = (tag: string | null) => offered.find(code => code === tag);
  // "iw" is the old code for Hebrew, still reported by some devices.
  const device = deviceLanguages.map(tag => match(tag.split('-')[0].toLowerCase().replace(/^iw$/, 'he')));
  return match(saved) ?? device.find(code => code !== undefined) ?? DEFAULT_LANGUAGE;
}
