# Changelog

## 1.1.1 - 2026-12-25

- The salmon shapes are gone: violet and light blue carry the login page, home, contacts, calendar and
  profile, and red is the red of the logo's heart, in small accents only.
- The site icon is the V of the logo with its flower.
- The coffee icon no longer looks cut off.
- The housewarming label in the calendar is a darker green, so it is easier to read.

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
