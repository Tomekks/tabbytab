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
import { getStepWindow } from "@/lib/fretboard";
import { getDisplayRow, groupNotesByStep, pitchClassName, stringThickness, type TimedNote } from "@/lib/tabNotation";
import type { LoopRange } from "@/hooks/useMetronome";

const FRET_WIDTH = 26;
const STRING_GAP = 13;
const PAD_LEFT = 14;
const OPEN_GAP = 12;
const PAD_TOP = 16;
const PAD_BOTTOM = 6;

const Segment = memo(function Segment({
  notes,
  nStrings,
  tuning,
  highOnTop,
  active,
  looped,
  stepIndex,
  segmentRef,
}: {
  notes: { string: number; fret: number }[];
  nStrings: number;
  tuning: number[];
  highOnTop: boolean;
  active: boolean;
  looped: boolean;
  stepIndex: number;
  segmentRef: (node: HTMLDivElement | null) => void;
}) {
  // Uniform fixed-width window -- see FretboardDiagram.RULES.md rule 1.
  const { start, end } = getStepWindow(notes.map((n) => n.fret));
  const cellCount = end - start + 1;

  const nutX = PAD_LEFT + OPEN_GAP;
  const gridWidth = cellCount * FRET_WIDTH;
  const width = nutX + gridWidth + 10;
  const height = PAD_TOP + (nStrings - 1) * STRING_GAP + PAD_BOTTOM;

  const yForString = (stringIndex: number) => PAD_TOP + getDisplayRow(stringIndex, nStrings, highOnTop) * STRING_GAP;
  // fret f (>= start) maps to cell index (f - start); the nut itself is only
  // drawn if the window actually starts at fret 1 (i.e. includes the neck's edge).
  const xForFret = (fret: number) => nutX + (fret - start + 0.5) * FRET_WIDTH;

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
      <svg width={width} height={height} data-testid="tab-diagram">
        {/* nut, only when this window actually touches the top of the neck */}
        {start === 1 && (
          <line
            x1={nutX}
            x2={nutX}
            y1={PAD_TOP}
            y2={PAD_TOP + (nStrings - 1) * STRING_GAP}
            stroke="var(--foreground)"
            strokeOpacity={0.7}
            strokeWidth={2.5}
          />
        )}

        {/* fret lines */}
        {Array.from({ length: cellCount + 1 }, (_, i) => (
          <line
            key={i}
            x1={nutX + i * FRET_WIDTH}
            x2={nutX + i * FRET_WIDTH}
            y1={PAD_TOP}
            y2={PAD_TOP + (nStrings - 1) * STRING_GAP}
            stroke="var(--foreground)"
            strokeOpacity={0.12}
            strokeWidth={1}
          />
        ))}

        {/* fret number labels */}
        {Array.from({ length: cellCount }, (_, i) => start + i).map((f) => (
          <text
            key={f}
            x={xForFret(f)}
            y={PAD_TOP - 6}
            textAnchor="middle"
            fontSize={8}
            fill="var(--foreground)"
            fillOpacity={0.55}
          >
            {f}
          </text>
        ))}

        {/* strings -- e/B/G tied at the thinnest, D/A/E stepping up, like a real set */}
        {tuning.map((_, i) => (
          <line
            key={i}
            x1={nutX - OPEN_GAP + 6}
            x2={nutX + gridWidth}
            y1={yForString(i)}
            y2={yForString(i)}
            stroke="var(--foreground)"
            strokeOpacity={0.4}
            strokeWidth={stringThickness(i, nStrings)}
          />
        ))}

        {/* string labels -- lowercase only the highest string, matching renderAsciiTab.ts */}
        {tuning.map((midi, i) => {
          const name = pitchClassName(midi);
          return (
            <text
              key={i}
              x={PAD_LEFT - 5}
              y={yForString(i) + 3}
              textAnchor="end"
              fontSize={9}
              fontFamily="monospace"
              fill="var(--foreground)"
              fillOpacity={0.55}
            >
              {i === nStrings - 1 ? name.toLowerCase() : name}
            </text>
          );
        })}

        {/* the note(s) played in this step -- no fret number inside the dot,
            the column header above already says which fret this is
            (RULES.md rule 3); the dot's position within the segment is the
            only place that matters now that segments are tightly fit. */}
        {notes.map(({ string, fret }, i) =>
          fret === 0 ? (
            <circle
              key={i}
              cx={nutX - OPEN_GAP / 2 - 1}
              cy={yForString(string)}
              r={4.5}
              fill="var(--background)"
              stroke="var(--foreground)"
              strokeWidth={1.6}
            />
          ) : (
            <circle key={i} cx={xForFret(fret)} cy={yForString(string)} r={5.5} fill="var(--foreground)" />
          )
        )}
      </svg>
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
  const nStrings = tuning.length;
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
            nStrings={nStrings}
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
