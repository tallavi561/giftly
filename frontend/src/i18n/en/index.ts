// Every text of the interface in English.
import type { Texts } from '../types.js';
import * as auth from './auth.js';
import * as common from './common.js';
import * as contacts from './contacts.js';
import * as events from './events.js';
import * as gifts from './gifts.js';
import * as profile from './profile.js';

export const en: Texts = { ...auth, ...common, ...contacts, ...events, ...gifts, ...profile };
