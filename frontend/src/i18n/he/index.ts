// Every text of the interface in Hebrew. This object also defines what each
// other language has to provide (see ../types.ts).
import * as auth from './auth.js';
import * as common from './common.js';
import * as contacts from './contacts.js';
import * as events from './events.js';
import * as gifts from './gifts.js';
import * as profile from './profile.js';

export const he = { ...auth, ...common, ...contacts, ...events, ...gifts, ...profile };
