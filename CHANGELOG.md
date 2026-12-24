# Changelog

## 1.0.3 - 2026-12-24

- Removed the contact-request approval route that worked without signing in; the email now links to the app.
- Editing a contact can no longer change which user it is linked to.
- A partial contact update (such as a new avatar) no longer erases the other fields.
- Added the first backend tests (`npm test`).

## 1.0.2 - 2026-12-24

- Hid the groups button on the contacts page; groups are a future feature.

## 1.0.1 - 2026-12-24

- Adopted the engineering standards and working rules (`CLAUDE.md`, `standards/`). No code change.
