import type { Texts } from '../types.js';

export const fields: Texts['fields'] = {
  birthDate: 'Date of birth',
  gregorian: 'Gregorian',
  hebrew: 'Hebrew',
  day: 'Day',
  month: 'Month',
  year: 'Year',
  scrollForBirthDate: 'Scroll to pick the date of birth',
  city: 'City',
  cityPlaceholder: 'Tel Aviv',
  country: 'Country',
  countryPlaceholder: 'Israel',
  relationshipStatus: 'Relationship status',
  children: 'Children',
  yes: 'Yes',
  no: 'No',
  religion: 'Religion',
  gender: 'Gender',
  fullName: 'Full name',
  bio: 'About me',
};

export const avatar: Texts['avatar'] = {
  placeholderName: 'A',
  upload: 'Upload',
  illustrated: 'Illustrated',
  silhouette: 'Silhouette',
  photoDescription: 'Pick a photo from your gallery',
  illustratedDescription: 'A drawn portrait based on your details',
  silhouetteDescription: 'A simple icon, no personal photo',
  uploading: 'Uploading...',
  uploadFailed: (reason: string) => `The photo was not uploaded: ${reason}`,
};

export const profile: Texts['profile'] = {
  title: 'Edit profile',
  intro: 'Keep your details up to date for better ideas',
  nickname: 'Nickname (unique)',
  interests: 'Hobbies and interests',
  bioPlaceholder: 'A few words about yourself...',
  privacy: 'Privacy',
  privacyOptions: {
    public: { label: 'Open', description: 'Anyone can save you' },
    approval: { label: 'Ask me first', description: 'Every request needs your approval' },
    password: { label: 'Password', description: 'Only with an access code' },
  },
  save: 'Save changes',
};

export const setup: Texts['setup'] = {
  welcome: (brand: string): [string, string[]] => ['Welcome', ['to ', brand]],
  intro: 'Tell us a little about yourself, so we can suggest gifts that fit.',
  photoSection: 'Profile picture',
  basicsSection: 'The basics',
  locationSection: 'Where you are, and about you',
  interestsSection: 'Interests',
  interestsHint: 'Pick a few interests so our AI can suggest better gifts.',
  privacySection: 'Profile privacy',
  privacyOptions: {
    public: { label: 'Public', description: 'Anyone can find and save you' },
    approval: { label: 'Ask me first (recommended)', description: 'Every request needs your approval' },
    password: { label: 'Password protected', description: 'Only people who know the password can save you' },
  },
  fullName: 'Full name *',
  fullNamePlaceholder: 'For example: Dana Levi',
  nickname: 'Unique nickname *',
  bioPlaceholder: 'Tell us about yourself...',
  accessCode: 'Access code',
  accessCodePlaceholder: 'Choose a code',
  accessCodeConfirm: 'Confirm code',
  accessCodeConfirmPlaceholder: 'Type the code again',
  accessCodeMissing: 'Please choose an access code',
  accessCodeMismatch: 'The access codes do not match',
  submit: 'Start using the app',
};
