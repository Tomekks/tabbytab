# Web-app evaluation

Owner's request: "Evaluate this web-app. I will be adding new features to it and want to make it have good performance, modular code that is easy to maintain and extend." This is an evaluation: report first, no code changes asked for yet. Answer in plain words (designer, under 120 words, answer first).

- [x] Measure playback and page speed, then give the owner the evaluation with a ranked fix list

## Checked
- `npm run verify`: pass, 69/69 unit tests. Production build: pass.
- Browser tests (4 workers, fully parallel, production build): 45 passed, 2 failed, both in `e2e/critique-fixes.spec.ts`. Rerun with 1 worker, 5 times each: 10/10 passed. So they fail only sometimes, seen in the 4-worker run; cause not found.
  - `:341` layout-rerun: tablist bounding box is null (line 376)
  - `:312` Sheet drag: loop pill not found after switching to Fretboard (line 324)
- Songs: 3 in the database; largest has 1343 notes, 1300 steps, 105 KB of notes JSON.
- List query from this Mac: 980 ms first, then 238 and 84 ms.
- `npm audit --omit=dev`: 1 critical (`next`, 16.0.0-16.4.4, we have 16.3.5), 3 high (`sharp`, `ws`, `source-map-js`), 1 moderate (`semver`); npm offers fixes for all.

## Measured (Friction, 1300 steps, local production build, headless Chromium, `.context/tmp/perf.mjs`)
- Page load, median of 3: main content (LCP) 388 ms, 508 ms with the CPU slowed 4x; 611 KB. Server is local with a warm cache, so real network time is not included.
- Main-thread work per step (30 steps), normal / 4x slowed: Sheet 7.9 / 24.4 ms, Fretboard 26.9 / 108.9 ms, Ascii 2.1 / 1.9 ms.
- Page elements: Sheet 6628, Fretboard 31764, Ascii 175.
- 4 s of playback: no frames over 34 ms at normal speed on any view. 4x slowed, Fretboard: 24 slow frames, 23 long tasks, 61% busy; Sheet: none.
- Not measured: real phones, sound timing, the live site.

## Findings from reading the code (speed effects not measured)
- Every playback step sets state in `StudioTabs`, re-rendering the toolbar and the whole active diagram. `SheetDiagram` and `FretboardDiagram` regroup all notes on each render, and `System` / `Segment` are not memoized. Fretboard draws one SVG per step.
- Inline callbacks (`segmentRef`, `onSelectRange`, `onClearLoop`) would defeat `memo` unless made stable.
- `StudioTabs` holds tabs, metronome, sound, orientation storage and shortcuts. A new view means editing `StudioTabs` (TABS) and `DiagramViewport`; `DetailToolbar` and `StudioTabs` import each other.
- Song detail sends raw notes and the pre-rendered ASCII tab to the browser even when Ascii is never opened.
- Duplicates: note grouping in `renderTab.ts` and `tabNotation.ts`; orientation fallback and header/caption props in both diagrams, kept for the retired `SongTabs`.
- `getSongById` / `getSongList` use `unstable_cache` for 60 s; a cached Date comes back as a string, while `FullSong` types `createdAt` as Date.
- No `error.tsx`. `useThemeMode` starts dark, so light-mode users see a flash.
- CI does not run the browser tests. Several comments and status docs point at files that live in the old repo.
- Strengths: pure logic in `lib/` is unit tested, server/client split is clean, detail streams behind Suspense, no heavy UI libraries.
