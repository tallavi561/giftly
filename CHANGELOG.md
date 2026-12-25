# Changelog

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
