import type { Texts } from '../types.js';

export const common: Texts['common'] = {
  loading: 'Loading...',
  back: 'Back',
  cancel: 'Cancel',
  save: 'Save',
  saving: 'Saving...',
  close: 'Close',
  unknown: 'Not sure',
  user: 'User',
  today: 'Today!',
  tomorrow: 'Tomorrow!',
  serverUnreachable: 'We could not reach the server. Try again in a few seconds.',
};

export const app: Texts['app'] = {
  serverError: 'We could not reach the server. Check your connection and try again.',
  retry: 'Try again',
};

export const language: Texts['language'] = { label: 'Language' };

export const nav: Texts['nav'] = {
  label: 'Main navigation',
  home: 'Home',
  contacts: 'Contacts',
  calendar: 'Calendar',
  myGifts: 'For you',
  notifications: 'Notifications',
  signOut: 'Sign out',
  myProfile: 'My profile',
};

export const gender: Texts['gender'] = { male: 'Man', female: 'Woman', other: 'Other' };

export const interests: Texts['interests'] = {
  sports: 'Sports',
  music: 'Music',
  performances: 'Live shows',
  art: 'Art',
  culinary: 'Food & cooking',
  travel: 'Travel',
  extreme: 'Extreme sports',
  workshops: 'Workshops',
  tech: 'Tech',
  books: 'Books',
  gaming: 'Gaming',
};

export const relationshipStatus: Texts['relationshipStatus'] = {
  single: 'Single',
  married: 'Married',
  divorced: 'Divorced',
  widowed: 'Widowed',
  cohabiting: 'Living together',
};

export const religion: Texts['religion'] = {
  secular: 'Secular',
  jewish: 'Jewish',
  muslim: 'Muslim',
  christian: 'Christian',
  druze: 'Druze',
  other: 'Other',
};
