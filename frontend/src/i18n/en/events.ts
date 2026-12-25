import type { Texts } from '../types.js';

export const eventTypes: Texts['eventTypes'] = {
  birthday: 'Birthday',
  anniversary: 'Anniversary',
  holiday: 'Holiday',
  graduation: 'Graduation',
  housewarming: 'Housewarming',
  promotion: 'Promotion',
  other: 'Other',
};

export const events: Texts['events'] = {
  titleFor: (type: string, name: string) => `${type} for ${name}`,
};

export const eventForm: Texts['eventForm'] = {
  type: 'Event type',
  customType: 'What is the event?',
  customTypePlaceholder: 'Describe the event...',
  calendar: 'Calendar',
  date: 'Date',
  hebrewMonth: 'Hebrew month',
  reminderDays: 'How many days before the event should we email you a reminder?',
  budgetMin: 'Minimum budget ₪',
  budgetMax: 'Maximum budget ₪',
};

export const calendar: Texts['calendar'] = {
  title: 'Calendar',
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  event: 'Event',
  contact: 'Contact',
  eventsOn: (day: number, month: string) => `Events on ${day} ${month}`,
  dayOfMonth: (day: number, month: string) => `${day} ${month}`,
  noEventsOnDay: 'Nothing on this day',
  findGift: 'Find a gift',
  upcoming: 'Coming up',
  noUpcoming: 'No upcoming events',
};

export const gregorianMonths: Texts['gregorianMonths'] = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const hebrewCalendar: Texts['hebrewCalendar'] = {
  months: {
    1: 'Nisan', 2: 'Iyar', 3: 'Sivan', 4: 'Tammuz', 5: 'Av', 6: 'Elul',
    7: 'Tishrei', 8: 'Cheshvan', 9: 'Kislev', 10: 'Tevet', 11: 'Shevat', 12: 'Adar', 13: 'Adar II',
  },
  adarFirst: 'Adar I',
  unknownMonth: (month: number) => `Month ${month}`,
  day: (day: number) => String(day),
};
