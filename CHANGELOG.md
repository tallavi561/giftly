# Changelog

## 1.3.1 - 2026-12-25

- English, with a left-to-right layout, and a language choice on the login screen and in the profile.
  Without a choice the device's language is used, then Hebrew. The choice is kept in the browser.
- English is offered only when the frontend is built with `VITE_ENABLE_ENGLISH=true`. It is off by
  default, and the site is then Hebrew only.
- Messages from the server, emails and gift content are still in Hebrew.

## 1.3.0 - 2026-12-25

- Groundwork for more languages: every text of the site moved into the Hebrew language folder
  (`frontend/src/i18n`). The site looks and reads as before. Hebrew is still the only language.

## 1.2.1 - 2026-12-25

- The salmon shapes are gone: violet and light blue carry the login page, home, contacts, calendar and
  profile, and red is the red of the logo's heart, in small accents only.
- The site icon is the V of the logo with its flower.
- The coffee icon no longer looks cut off.
- The housewarming label in the calendar is a darker green, so it is easier to read.
- On a phone the login picture shrinks to the space that is left, so the login button stays in view.

## 1.2.0 - 2026-12-25

- "Continue with Google" on the login screen, for signing in and for signing up. Password sign-in stays.
  It works only after the Google provider is set up in Supabase; until then the button says so.
- A new Google user continues to the details screen with the name already filled in. Nothing else is copied.
- After signing in, people return to the page they came from, such as an invite link, also through the
  details screen. Only pages of this site are accepted, and the page is kept for one hour.
- New screen for choosing a password after "forgot password", including expired links.
- Sign-in errors are in Hebrew and say what to do next.
- Added the first frontend tests (`npm test`, with vitest, as in the backend).

## 1.1.2 - 2026-12-25

- Cloud sessions report on issue 16 whether they work or rest, through a small hook (`status/report.mjs`,
  `.claude/settings.json`). Only the session id, the time and the state are written. No app change.

## 1.1.1 - 2026-12-25

- The design of 1.2.1 released on its own: violet and light blue instead of salmon, and the new site icon.

## 1.1.0 - 2026-12-25

- The app is now called Violella: screens, emails, page title and package name.
- New hand-painted logo and site icon. The artwork, three alternatives and their source are in `brand/logo`.
- New design: white page with overlapping shapes, new illustrated portraits, and three colours with fixed
  roles. Violet is for anything you press, light blue for surfaces, soft red for decoration and emphasis.
- Linked contacts show their own profile picture in the home page list as well.
- Removed with the redesign: the small burst after a 5-star rating and the text reveal in the gift feeds.
- Emails are sent from `violella.com` addresses; they will only go out once that domain is verified in Resend.
- Render service names stay `giftly-*`, because renaming them would create new services.

## 1.0.6 - 2026-12-25

- Changes that touch only `plans/` no longer need a version or a separate review. No code change.

## 1.0.5 - 2026-12-25

- Working rules for cloud and computer sessions (`CLAUDE.md`), a session board, session summaries,
  decisions and the owner's open items (`plans/`). No code change.

## 1.0.4 - 2026-12-24

- Profiles of other people are read in one place in the server, with only the fields each screen needs.
- User search shows name, nickname and privacy level only, and finds an email only by its complete address.
- The server itself writes new contacts and new profiles.

## 1.0.3 - 2026-12-24

- Removed the contact-request approval route that worked without signing in; the email now links to the app.
- Editing a contact can no longer change which user it is linked to.
- A partial contact update (such as a new avatar) no longer erases the other fields.
- Added the first backend tests (`npm test`).

## 1.0.2 - 2026-12-24

- Hid the groups button on the contacts page; groups are a future feature.

## 1.0.1 - 2026-12-24

- Adopted the engineering standards and working rules (`CLAUDE.md`, `standards/`). No code change.
