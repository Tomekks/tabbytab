# Web-app foundations

Make TabbyTab safe, smooth and ready for a second section (Exercises, from the noodler project). Agreed with the owner in an interview on 2026-12-27. Evidence: `plans/web-app-evaluation/web-app-evaluation.md`.

**Who does what:** Opus plans and reviews, Sonnet writes the code. Never Opus at medium effort. The owner merges every pull request.

## Tasks

### Part 1: security update (own pull request, live first)
- [x] 1.1 Update `next` and `eslint-config-next` to 16.5.3 or newer 16.x; update `sharp`, `ws`, `semver`, `source-map-js` inside the lockfile. No forced major updates. Done when `npm audit --omit=dev` shows 0 high and 0 critical, and anything left is listed here. Result (2026-12-27): `next` 16.5.3; `npm audit --omit=dev` shows 0 of any level, nothing left
- [ ] 1.2 Fix the two sometimes-failing browser tests (see Notes). Done when the whole browser suite passes 3 times in a row with 4 workers
- [ ] 1.3 Open the pull request; the owner checks the preview and merges. Say which open Dependabot pull requests it makes unnecessary (likely sharp #5, ws #3); the owner closes them

### Part 2: lighter Fretboard (own pull request)
- [ ] 2.1 Remove leftovers of the retired `SongTabs` from `SheetDiagram` and `FretboardDiagram`: `bordered`, `showHeader`, `showCaption`, the local orientation fallback and the in-view toggle. Update both RULES files. Nothing visible changes
- [ ] 2.2 Fretboard redraws only fretboards whose highlight or loop state changed: group notes once per song, make `Segment` memoized, give it a stable ref callback. Auto-scroll keeps working
- [ ] 2.3 Measure with `perf.mjs` (see Notes). Pass: Fretboard under 25 ms per step at 4x slowdown, and no long tasks in 4 s of playback. If it misses, stop and ask the owner; do not start skipping off-screen fretboards
- [ ] 2.4 Open the pull request; the owner plays Friction on Fretboard in the preview and merges

### Part 3: space for sections (own pull request)
- [ ] 3.1 One list of views (name and what to draw) in its own file. `StudioTabs`, `DetailToolbar` and `DiagramViewport` read it and no longer import each other in a circle. Adding a view means one new component and one list entry
- [ ] 3.2 Move the single-fretboard drawing out of `FretboardDiagram` into its own component that knows nothing about songs, steps or playback, so Exercises can reuse it
- [ ] 3.3 Put song-only files in one folder and shared page-frame files in another. The top bar receives its list button label and shortcut hints instead of assuming songs; the label stays "Songs"
- [ ] 3.4 Move Songs to `/songs`. `/` forwards there, keeping `?song=`; `/songs/<id>` and `/studio` land on the right song or list in one step. Song links in the sidebar use the new address. Browser tests cover every old address
- [ ] 3.5 Use the shared note grouping in `renderTab.ts` instead of its own copy
- [ ] 3.6 Error page with a retry button, using the wording below. Checked by running with an unreachable database address
- [ ] 3.7 No dark flash for light mode: set the theme before the first paint. Browser test: with a light system setting, the first painted theme is light; no console errors
- [ ] 3.8 Open the pull request; the owner looks at the preview and merges

## Asking the owner
- Nothing is guessed. Anything unexpected, or any choice this plan does not settle, becomes a question with simple context, 2-4 sensible options and a recommendation, in a question box.
- Collect questions while work that doesn't depend on them continues. Ask them all in one box before the part's pull request. If nothing else can continue, ask then.
- Unrelated bugs are asked about too, not fixed silently.

## Checks before every pull request
`npm run verify:full`, then the whole browser suite against a production build. Parts 2 and 3 also compare all three views before and after, in light and dark, at 1280 and 375 px: no visible change except the error page and the missing flash.

## Decisions (owner, 2026-12-27)
- Security: Next.js and the smaller packages, first and alone.
- Fretboard: redraw only what changed. As light as Sheet is good enough.
- Exercises: its own section with its own list, page and address, beside Songs. Same look, shared buttons, colours and fretboard drawing, but its own player, because noodler follows a video and songs follow a timer.
- Exercises becomes the first screen (`/`) on the day it opens for everyone. Until then `/` leads to Songs, and there is no coming-soon page.
- One string-order setting for both sections. Tempo, loop and sound stay separate.
- Computer first: tested fully at 1280 px. At phone size (375 px) everything must fit and work, with no special layout.
- This plan only prepares the space. No Exercises link or page is shown. Moving noodler in gets its own plan.
- Extras included: leftover code, sometimes-failing tests, error page, light-mode flash.
- Three pull requests, each merged by the owner.

## Error page wording (owner, 2026-12-27)
Title: "This page isn't loading". Text: "Try again in a moment." Button: "Try again".

## Must be settled in the noodler plan, not here
- Video: notes only, video only on the owner's Mac, or video for everyone. Today's rule in `db/schema.ts` is no audio or video, and the reels belong to other people.
- What the song-list button says once there are two sections.
- How exercise data gets from noodler to TabbyTab.

## Notes
- Failing tests, likely cause, not proven: after clicking Friction the tests wait for "Loop: none", which the previous song already shows. The drag can land on the old song and be lost when Friction arrives. First reproduce, then wait for Friction's own title before dragging. If the app itself loses the loop, fix the app.
- `perf.mjs` and `pw.config.ts` are kept in `.context/` (not in git; both assume port 3117). `pw.config.ts` there needs `testDir: "../e2e"`. Server: `npx next start -H 127.0.0.1 -p 3117`.
- Speed before: Fretboard 108.9 ms and Sheet 24.4 ms per step at 4x slowdown.
- `useThemeMode` starts dark on purpose, so server and browser agree. An early script must keep that agreement; the theme button must also show the right icon.
- Next.js changes between versions: read `node_modules/next/dist/docs/` before writing the error page.
