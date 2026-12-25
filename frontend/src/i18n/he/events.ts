// Events, the calendar and dates.

/** Display names of the event types; the stored values are in lib/storedHebrew.ts. */
export const eventTypes = {
  birthday: 'יום הולדת',
  anniversary: 'יום נישואין',
  holiday: 'חג',
  graduation: 'סיום לימודים',
  housewarming: 'חנוכת בית',
  promotion: 'קידום בעבודה',
  other: 'אחר',
};

export const events = {
  /** For example "a birthday for Dana". */
  titleFor: (type: string, name: string) => `${type} ל${name}`,
};

export const eventForm = {
  type: 'סוג האירוע',
  customType: 'תיאור האירוע',
  customTypePlaceholder: 'תאר את סוג האירוע...',
  calendar: 'לוח שנה',
  date: 'תאריך',
  hebrewMonth: 'חודש עברי',
  reminderDays: 'כמה ימים לפני האירוע לשלוח לי תזכורת במייל?',
  budgetMin: 'תקציב מינימום ₪',
  budgetMax: 'תקציב מקסימום ₪',
};

// Fixed lengths, so that a language with a day or a month missing fails the build.
type Week = [string, string, string, string, string, string, string];
type Year = [...Week, string, string, string, string, string];

const WEEKDAYS: Week = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"];

export const calendar = {
  title: 'לוח שנה',
  weekdays: WEEKDAYS,
  event: 'אירוע',
  contact: 'איש קשר',
  eventsOn: (day: number, month: string) => `אירועים ב-${day} ב${month}`,
  dayOfMonth: (day: number, month: string) => `${day} ב${month}`,
  noEventsOnDay: 'אין אירועים ביום זה',
  findGift: 'מצא מתנה',
  upcoming: 'אירועים קרובים',
  noUpcoming: 'אין אירועים קרובים',
};

export const gregorianMonths: Year = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
];

const HEBREW_NUMERALS = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט',
  'י', 'יא', 'יב', 'יג', 'יד', 'טו', 'טז', 'יז', 'יח', 'יט',
  'כ', 'כא', 'כב', 'כג', 'כד', 'כה', 'כו', 'כז', 'כח', 'כט', 'ל'];

export const hebrewCalendar = {
  /** By @hebcal/core month number: 1 is Nisan, 12 is Adar, 13 is Adar II. */
  months: {
    1: 'ניסן', 2: 'אייר', 3: 'סיוון', 4: 'תמוז', 5: 'אב', 6: 'אלול',
    7: 'תשרי', 8: 'חשוון', 9: 'כסלו', 10: 'טבת', 11: 'שבט', 12: 'אדר', 13: 'אדר ב',
  },
  /** Month 12 in a leap year. */
  adarFirst: 'אדר א',
  unknownMonth: (month: number) => `חודש ${month}`,
  day: (day: number) => `${HEBREW_NUMERALS[day] ?? String(day)}׳`,
};
