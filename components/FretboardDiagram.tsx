"use client";

// Sequenced fretboard strip: one small mini-fretboard per playback step
// (a single note, or a whole chord if several strings ring at once),
// chained left to right in the order they're actually played. Replaces an
// earlier single-diagram "everywhere this song touches the neck" overview,
// which turned out not to be useful on its own -- knowing *where* a note is
// isn't enough without knowing *when* it comes, which the ASCII tab already
// shows but not visually on the neck. This is the ASCII tab's order, drawn.
//
// See DECISIONS.md's "Display modes are layered" section for the fuller
// reasoning, including why simultaneous notes (chords) are one step, not
// split into several.
//
// Styled through the real design-system tokens (2026-09-10, matching
// SheetDiagram/AsciiView) rather than hardcoded zinc/white -- this used to be
// the one view that didn't adapt to dark mode or match the other two tabs'
// look. It draws the segments only: title, card and the flip control belong to
// the page around it.

import { memo, useCallback, useEffect, useMemo, useRef } from "react";
import { Fretboard } from "./Fretboard";
import { groupNotesByStep, type TimedNote } from "@/lib/tabNotation";
import type { LoopRange } from "@/hooks/useMetronome";

const Segment = memo(function Segment({
  notes,
  tuning,
  highOnTop,
  active,
  looped,
  stepIndex,
  segmentRef,
}: {
  notes: { string: number; fret: number }[];
  tuning: number[];
  highOnTop: boolean;
  active: boolean;
  looped: boolean;
  stepIndex: number;
  segmentRef: (node: HTMLDivElement | null) => void;
}) {
  return (
    <div
      ref={segmentRef}
      aria-current={active ? "true" : undefined}
      data-step-index={stepIndex}
      data-looped={looped ? "true" : undefined}
      className="shrink-0 rounded-md border border-border bg-background p-1.5"
      style={{
        background: looped ? "color-mix(in srgb, var(--color-loop-range) var(--state-loop-range-opacity), transparent)" : undefined,
        boxShadow: active ? "inset 0 0 0 2px var(--color-playback-active)" : undefined,
      }}
    >
      <Fretboard notes={notes} tuning={tuning} highOnTop={highOnTop} />
    </div>
  );
});

export function FretboardDiagram({
  notes,
  tuning,
  currentStep = null,
  loopRange = null,
  highOnTop,
}: {
  notes: TimedNote[];
  tuning: number[];
  currentStep?: number | null;
  loopRange?: LoopRange | null;
  highOnTop: boolean;
}) {
  // Memoized together with Segment: the same note arrays every render, so only
  // the segments whose highlight or loop state changed redraw.
  const steps = useMemo(() => groupNotesByStep(notes), [notes]);
  const segmentRefs = useRef<Array<HTMLDivElement | null>>([]);
  // One ref callback for every segment, for the same reason.
  const registerSegment = useCallback((node: HTMLDivElement | null) => {
    if (node) segmentRefs.current[Number(node.dataset.stepIndex)] = node;
  }, []);

  useEffect(() => {
    if (currentStep === null || currentStep < 0 || currentStep >= steps.length) return;
    segmentRefs.current[currentStep]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [currentStep, steps.length]);

  return (
    // pt-3: the space above the first row of segments.
    <div className="pt-3" style={{ color: "var(--foreground)" }}>
      {/* Wraps onto multiple rows instead of horizontally scrolling -- each
          Segment is FIXED_CELLS-wide for the common case (see lib/fretboard.ts),
          so a plain flex-wrap keeps rows tidy without needing SheetDiagram's
          chunk()/computeStepsPerLine() measurement. */}
      <div className="flex flex-wrap gap-2">
        {steps.map((step, i) => (
          <Segment
            key={i}
            notes={step}
            tuning={tuning}
            highOnTop={highOnTop}
            active={i === currentStep}
            looped={loopRange !== null && i >= loopRange.start && i <= loopRange.end}
            stepIndex={i}
            segmentRef={registerSegment}
          />
        ))}
      </div>
    </div>
  );
}
