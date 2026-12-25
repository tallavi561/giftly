// Hebrew strings that are data, not interface text: they are saved in the
// database and compared in code, so they stay the same in every language.
import { labelFor, type Texts } from '../i18n/index.js';

export const EVENT_TYPES = {
  birthday: 'יום הולדת',
  anniversary: 'יום נישואין',
  holiday: 'חג',
  graduation: 'סיום לימודים',
  housewarming: 'חנוכת בית',
  promotion: 'קידום בעבודה',
  other: 'אחר',
} as const;

/** The name saved for a contact whose request came without one. */
export const UNNAMED_CONTACT = 'ללא שם';

/** A known event type in the interface language; a custom one as it was typed. */
export function eventTypeLabel(stored: string, t: Texts): string {
  const key = Object.entries(EVENT_TYPES).find(([, value]) => value === stored)?.[0];
  return key ? labelFor(t.eventTypes, key) : stored;
}
