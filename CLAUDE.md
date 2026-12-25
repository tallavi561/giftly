# Working on Violella (formerly Giftly; the rename is not on `main` yet)

Rules from the project owner for every Claude session in this repo, adopted on 2026-12-24.
Architecture and code follow [standards/ENGINEERING_STANDARDS.md](standards/ENGINEERING_STANDARDS.md);
architecture work also follows [standards/ARCHITECTURE_ROADMAP.md](standards/ARCHITECTURE_ROADMAP.md).

## Talking to the owner

- Answer in Hebrew with as little English as possible. Technical names stay as they are.
- The owner often follows from the phone, so the closing message must stand on its own.
- When a request can be read in more than one way, ask before building.
- Explain trade-offs in plain words, with a recommendation.
- Report honestly what was checked, what was not, and what failed.

## Approvals

- Before any code change: a short plan, then wait for explicit approval (standards section 1.1).
  No exception for small fixes. Larger changes are split into phases (section 1.3).
- Each time, separately: releasing to `main` (production), real data, the server, stored secrets,
  paid runs, large product decisions. One approval is not a standing one.

## Git and versions

- Work on its own branch, open a pull request into `develop`. Never straight to `main`.
  For an approved task, this file is the authorization section 1.4 asks for to push the branch
  and open the pull request, and for the cloud main session to merge it into `develop` under the rule
  below. It never covers `main`.
- Merge into `develop` only after a review by a separate agent (not the author), its findings are
  fixed, and checks pass on a branch that is up to date with `develop`.
- `main` is what users run: merging into it is a release and waits for the owner's word.
- Urgent fix: branch from `main`, patch version, merge with the owner's OK, then merge `main`
  back into `develop`.
- Every change gets a version: update `frontend/package.json` and `backend/package.json` (and lock
  files), add a `CHANGELOG.md` entry, tag `vX.Y.Z`. Patch: fixes and improvements. Minor: a
  substantial new capability. Major: a breaking API change. The commit subject starts with the version.
- Exception: a change that touches only `plans/` (board, summaries, decisions, owner items) needs no
  version, changelog entry, tag or separate review. It still goes through a pull request, and the main
  session first checks that it holds no secrets, personal data or hints at open weaknesses.
- After a branch is merged, delete it (local, remote, worktree). Never delete an unmerged branch,
  one another session uses, `develop`, `main` or a tag.
- This repository is public: no secrets, personal data or server details in git.

## Checking your own work

- `npm run build` in `frontend/` and in `backend/`.
- Every new or modified business behaviour gets tests (there is no test setup yet; setting one up is its own task).
- Look at UI changes in a browser, also at phone width.

## Design

Beautiful, not boring, never generic or AI-looking. One brand colour on the most important button
of a screen; one font in 2-3 weights and one clear title; spacing in multiples of 8; touch targets
of 44px and contrast 4.5:1; one icon set, one corner radius, one subtle shadow; emoji only when they
add meaning; empty states and errors say what to do next; button labels say what they do; short
animations; dark mode with its own colours; works with one hand on a phone; one decision per screen.

## Sessions

Two sister hierarchies, cloud and computer. Neither is part of the other.
`plans/sessions.md` is the board of who does what.

**Cloud**
- One main session (level 1). It plans, splits, merges and releases; it does not implement large parts.
  A new session is opened under its manager, so that it shows nested.
- From 6 active sessions under one manager, split them by topic between managers, about 4 each.
  Never add a level while a manager has fewer than 6 active sessions: every level costs money and loses detail.
- Each manager keeps a one-page state file in git; for the main session it is the board.
- Only the main session merges into `develop` and `main`, under the approval and review rules above.
- Session name: `Violella · <level word> · <topic>`. Level words, from level 1 down: אהבה, ברווזון, גורמט,
  דובי, הפתעה, ורד, זר. Example: `Violella · אהבה · ניהול`.

**Computer** (sessions that run on the owner's machine)
- One session is its own manager. With more than one, one collects the requests and the others carry
  them out. No further levels and no level words.
- They do not report to the cloud main session, but they do not merge: they open a pull request, and
  the main session merges it into `develop` after the separate review.
- A computer session that cannot go on in the cloud pushes, writes in git what is done and what is
  left, and a new session continues from there.

**Everyone**
- In the cloud, only the main session asks the owner directly; a session under a manager asks that manager first.
  On the computer, the single session or the collecting session asks the owner; the others ask it.
  Each question says what is needed, short context, a recommendation, and what is stuck because of it.
- Update the board before opening a session. Never open two sessions for the same task.
- One part = one reviewable change, for a fresh session with a short brief: goal, what to read,
  branch, tests, done when, reserved version number, what is forbidden.
- A finished session is archived once its summary is in git. Sessions are never deleted.
- Models: Opus for planning, security, data and sensitive reviews (auth, secrets, permissions,
  storage, CI); Sonnet for implementing, UI and tests; Haiku for mechanical chores.
- The report goes in the pull request description. Handoffs live in git (`plans/handoff-*.md`),
  decisions in `plans/decisions.md`, open owner items in `plans/owner-todo.md`.
