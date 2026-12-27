# Fretboard diagram: segment rendering rules

Living rules for how each segment in the sequenced fretboard strip
(`FretboardDiagram.tsx`) decides its own width and what it shows. Add to this
over time as new cases come up — that's the point of this file existing
separately from `app/STATUS.md`. Implementation lives in `app/lib/fretboard.ts`
(pure, unit-tested in `fretboard.test.ts`), not in this file.

## Current rules

`Fretboard.tsx` draws one fretboard and knows nothing about songs, steps or
playback, so other sections can reuse it (rules 1-3, 6). `FretboardDiagram.tsx`
puts one per step and adds the card, highlight, loop wash and scrolling.

1. **A segment's fret window is `FIXED_CELLS` (4) wide for the common case
   (2026-09-10) — uniform, not tight-fit.** Reopened from the earlier
   "exactly the fretted span, no padding" rule (see `docs/decisions/
   display-modes.md` for the full history of both the original decision and
   why it changed): a real, fresh reason — the jagged, differently-sized
   segments read as messy next to Sheet/Ascii's consistent look, a bigger
   cost for a beginner-facing product than the old rule's benefit (width
   itself carrying a "how wide is this stretch" signal). A step whose actual
   span is already wider than `FIXED_CELLS` still shows its full width —
   real fret data is never truncated — so segments are uniform for the vast
   majority of steps, not literally every single one.
2. **An open-only step (every note in it is fret 0) gets the same fixed
   window, starting at fret 1** — same uniform-width rule as any other step,
   not a special narrower case anymore. The open note itself still renders
   as a ring to the left of the nut, unchanged.
3. **A note's fret number is shown once, as the column header above the
   grid — not repeated inside the note dot.** The header already says which
   fret a column is; a number inside the dot too was pure redundancy. Dots
   for fretted notes are now plain filled circles, no label. (Open-string
   markers were already unlabeled rings — unchanged.)
4. **Simultaneous notes (same `startTimeSec` — a chord) are one segment,**
   never split into several, even though this file is about single-note
   segments looking cleaner. See `docs/DECISIONS.md` for why.
5. **The thin-e/thick-E-on-top toggle applies to every segment at once,**
   not per-segment.
6. **String lines step up in thickness like a real set** — e/B/G tied at
   the thinnest, D/A/E each a step thicker (`stringThickness` in
   `tabNotation.ts`, shared with `SheetDiagram`) — not a uniform gradient
   across all six.
7. **The flip control is not part of this view.** `DetailToolbar` renders the
   single `Flip strings` button (`components/StringOrientationToggle.tsx`) on
   every tab (spec 7, 2026-09-21) — see rule 10.
8. **Colors come from the real design-system tokens (2026-09-10)** — same
   `var(--background)`/`var(--foreground)`/`border-border` as `SheetDiagram`
   and `AsciiView`, replacing hardcoded zinc/white. This is what actually
   fixed the "looks different from the other two tabs" complaint — the
   uniform-width change (rule 1) addressed sizing, this addressed color; the
   two were separate problems that happened to be fixed at the same time.
   Also means this view finally adapts to dark mode, a gap called out here
   since the component existed.
9. **No card, header or caption.** The view draws the segments only; the song
   header above already says what a title or caption would repeat.
10. **Orientation is a persisted global owned by `StudioTabs`, not per-view
    state (spec 7, 2026-09-21).** `localStorage "tabbytab:orientation"`
    (`"1"` = thin e on top, default; `"0"` = thick E on top) drives both
    diagrams; Ascii is unaffected. `FretboardDiagram` takes `highOnTop` and
    keeps no orientation of its own.

11. **Playback state uses independent visual layers.** Every segment keeps the
    same `border` width; the active segment adds an inset
    `--color-playback-active` ring and `aria-current="true"`, while a segment
    inside the inclusive `loopRange` gets the tokenized loop wash. Both can be
    present at once. The active segment scrolls into the nearest visible area
    when playback selects it, including when the view mounts mid-playback.

12. **Only changed segments redraw.** Notes are grouped once per song,
    `Segment` is memoized, and all segments share one ref callback. Songs run
    to hundreds of steps, so a new array or function passed per render makes
    every playback step redraw the whole strip.

## Ideas raised, not yet decided

- Should there be a small fixed pixel padding around a 1-cell segment so the
  dot doesn't sit flush against the segment's border? Currently: no padding
  beyond the segment card's own existing padding.
- A per-segment time or step-index label, for orientation in a very long
  strip (some songs run into the hundreds of steps). Not built — unclear if
  it's worth the visual clutter yet.
