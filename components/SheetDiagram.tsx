"use client";

// "Sheet": a Songsterr-style tab staff -- 6 lines (one per string), notes as
// round shapes with the fret number inside, positioned on the correct line,
// left to right in playback order, wrapping to a new system when a line
// fills up. Chords (simultaneous notes) land at the same horizontal
// position across different string-lines, which is what actually shows
// "play these together" -- no separate stacking logic needed, it falls out
// of one note per string, same step.
//
// Line-wrapping is responsive: steps-per-line is measured from the actual
// available width (ResizeObserver), not a fixed constant -- a narrower
// window shows fewer notes per line and a taller page, not clipped content.
//
// Optionally takes a currentStep (from useMetronome, owned by the parent --
// this component has no timing logic of its own) and draws a playhead at
// that step, across whichever system it currently falls in.
//
// Deliberately notes only, no rhythm notation (no stems/beaming/rests) --
// see SheetDiagram.RULES.md for why, and what's logged as a real future
// idea rather than built here.
//
// Independent of FretboardDiagram.tsx (shares only the generic step/naming
// helpers in tabNotation.ts, not fretboard-specific logic), and styled
// through the real design-system tokens (--background/--foreground from
// app/app/globals.css) rather than hardcoded colors, so it actually adapts
// to dark mode -- a known gap in FretboardDiagram, not repeated here.

import { useEffect, useRef, useState } from "react";
import {
  chunk,
  computeStepsPerLine,
  getDisplayRow,
  groupNotesByStep,
  intersectLoopRangeWithSystem,
  pitchClassName,
  stepIndexForX,
  stringThickness,
  type TimedNote,
} from "@/lib/tabNotation";
import type { LoopRange } from "@/hooks/useMetronome";

const DEFAULT_STEPS_PER_LINE = 16;
const STEP_WIDTH = 120;
const LINE_GAP = 32;
const PAD_LEFT = 26;
const PAD_RIGHT = 16;
const PAD_TOP = 16;
const PAD_BOTTOM = 16;
const NOTE_RADIUS = 14;
// Derived from NOTE_RADIUS so the digit always fits and stays centered
// when NOTE_RADIUS is tuned -- don't hardcode these separately. Ratio
// changed 1.40 -> 9/7 (2026-09-25) to land on exactly 18 at the new
// NOTE_RADIUS=14 (was 16.8, measured too small on screen).
const NOTE_FONT_SIZE = NOTE_RADIUS * (9 / 7);
const NOTE_TEXT_Y_OFFSET = NOTE_FONT_SIZE * 0.35;

function System({
  steps,
  nStrings,
  tuning,
  highlightIndex,
  highOnTop,
  startIdx,
  loopLocalRange,
  onSelectRange,
  onClearLoop,
  stepWidth,
}: {
  steps: { string: number; fret: number }[][];
  nStrings: number;
  tuning: number[];
  highlightIndex: number | null;
  highOnTop: boolean;
  // Loop drag-select (2026-09-10) -- see SheetDiagram.RULES.md rule 10. A
  // drag is scoped to one system/line at a time (not built: dragging across
  // a line wrap), which covers the common case of looping a short section.
  startIdx: number;
  loopLocalRange: { start: number; end: number } | null;
  onSelectRange: (globalStart: number, globalEnd: number) => void;
  onClearLoop: () => void;
  // Per-step width for THIS row. A full row gets the container width
  // divided evenly across its steps (stretched to reach the same right edge
  // as the toolbar above it); a shorter trailing row keeps the base
  // STEP_WIDTH instead of stretching its few notes out to fill the space --
  // see SheetDiagram's stepWidth calc below.
  stepWidth: number;
}) {
  const width = PAD_LEFT + steps.length * stepWidth + PAD_RIGHT;
  const height = PAD_TOP + (nStrings - 1) * LINE_GAP + PAD_BOTTOM;

  const yFor = (stringIndex: number) => PAD_TOP + getDisplayRow(stringIndex, nStrings, highOnTop) * LINE_GAP;
  const xForIndex = (i: number) => PAD_LEFT + i * stepWidth + stepWidth / 2;

  // In-progress drag preview, local to this system -- committed to the real
  // (global) loopRange only on pointer-up, so dragging doesn't churn parent
  // state (and re-render every system) on every pixel of mouse movement.
  const [dragLocal, setDragLocal] = useState<{ start: number; end: number } | null>(null);
  const dragStartRef = useRef<number | null>(null);

  const localIndexForClientX = (clientX: number, svg: SVGSVGElement) => {
    const rect = svg.getBoundingClientRect();
    return stepIndexForX(clientX - rect.left, stepWidth, PAD_LEFT, steps.length);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const idx = localIndexForClientX(e.clientX, e.currentTarget);
    dragStartRef.current = idx;
    setDragLocal({ start: idx, end: idx });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragStartRef.current === null) return;
    const idx = localIndexForClientX(e.clientX, e.currentTarget);
    setDragLocal({ start: Math.min(dragStartRef.current, idx), end: Math.max(dragStartRef.current, idx) });
  };
  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const down = dragStartRef.current;
    if (down === null) return;
    const up = localIndexForClientX(e.clientX, e.currentTarget);
    dragStartRef.current = null;
    setDragLocal(null);
    if (down === up) onClearLoop(); // a plain click (no movement) clears any existing loop
    else onSelectRange(startIdx + Math.min(down, up), startIdx + Math.max(down, up));
  };

  const band = dragLocal ?? loopLocalRange;

  return (
    <svg
      width={width}
      height={height}
      data-testid="tab-diagram"
      className="block cursor-crosshair"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Loop selection band -- drawn first so strings/notes paint over it.
          Same accent color as the rest of the app's interactive highlights. */}
      {band && (
        <rect
          x={xForIndex(band.start) - stepWidth / 2}
          y={PAD_TOP - 6}
          width={(band.end - band.start + 1) * stepWidth}
          height={height - PAD_TOP - PAD_BOTTOM + 12}
          fill="var(--color-loop-range)"
           style={{ fillOpacity: "var(--state-loop-range-opacity)" }}
        />
      )}

      {/* strings -- e/B/G tied at the thinnest, D/A/E stepping up, like a real set */}
      {Array.from({ length: nStrings }, (_, i) => (
        <line
          key={i}
          x1={PAD_LEFT - 8}
          x2={width - PAD_RIGHT + 8}
          y1={yFor(i)}
          y2={yFor(i)}
          stroke="var(--foreground)"
          strokeOpacity={0.22}
          strokeWidth={stringThickness(i, nStrings)}
        />
      ))}

      {tuning.map((midi, i) => {
        const name = pitchClassName(midi);
        return (
          <text key={i} x={PAD_LEFT - 12} y={yFor(i) + 3.5} textAnchor="end" fontSize={10} fontFamily="monospace" fill="var(--foreground)" fillOpacity={0.55}>
            {i === nStrings - 1 ? name.toLowerCase() : name}
          </text>
        );
      })}

      {highlightIndex !== null && (
        <line
          x1={xForIndex(highlightIndex)}
          x2={xForIndex(highlightIndex)}
          y1={PAD_TOP - 6}
          y2={height - PAD_BOTTOM + 6}
          stroke="var(--foreground)"
          strokeWidth={1.5}
          strokeDasharray="3 2"
        />
      )}

      {steps.map((step, i) => {
        const x = xForIndex(i);
        const active = i === highlightIndex;
        return step.map((note, j) => (
          <g key={i + ":" + j}>
            <circle
              cx={x}
              cy={yFor(note.string)}
              r={NOTE_RADIUS}
              fill={active ? "var(--foreground)" : "var(--background)"}
              stroke="var(--foreground)"
              strokeWidth={active ? 0 : 1.2}
            />
            <text x={x} y={yFor(note.string) + NOTE_TEXT_Y_OFFSET} textAnchor="middle" fontSize={NOTE_FONT_SIZE} fontFamily="monospace" fill={active ? "var(--background)" : "var(--foreground)"}>
              {note.fret}
            </text>
          </g>
        ));
      })}
    </svg>
  );
}

export function SheetDiagram({
  notes,
  tuning,
  currentStep = null,
  loopRange = null,
  onSetLoopRange,
  highOnTop,
}: {
  notes: TimedNote[];
  tuning: number[];
  currentStep?: number | null;
  // Drag-to-select loop range (2026-09-10) -- see SheetDiagram.RULES.md rule
  // 10. Owned by useMetronome (a timing concern), read/written here.
  loopRange?: LoopRange | null;
  onSetLoopRange?: (range: LoopRange | null) => void;
  highOnTop: boolean;
}) {
  const nStrings = tuning.length;
  const containerRef = useRef<HTMLDivElement>(null);
  const [stepsPerLine, setStepsPerLine] = useState(DEFAULT_STEPS_PER_LINE);
  // Measured container width, used to stretch a full line's stepWidth so its
  // notes reach the same right edge as the toolbar -- see the fullLineStepWidth
  // calc below.
  const [containerWidth, setContainerWidth] = useState(0);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) {
        setStepsPerLine(computeStepsPerLine(width, STEP_WIDTH, PAD_LEFT, PAD_RIGHT));
        setContainerWidth(width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const systems = chunk(groupNotesByStep(notes), stepsPerLine);
  // A full line's steps stretch evenly across the measured container width
  // (matching the toolbar's right edge, see the parent bug report this fixes);
  // a shorter trailing line keeps the base STEP_WIDTH instead of stretching
  // its few notes out to fill the same space.
  const fullLineStepWidth = containerWidth > 0 ? (containerWidth - PAD_LEFT - PAD_RIGHT) / stepsPerLine : STEP_WIDTH;

  return (
    // pt-4: the space above the first system.
    <div className="pt-4" style={{ color: "var(--foreground)" }}>
      <div ref={containerRef} className="overflow-x-auto">
        <div className="flex flex-col gap-20">
          {systems.map((sys, sysIdx) => {
            const startIdx = sysIdx * stepsPerLine;
            const localHighlight =
              currentStep !== null && currentStep >= startIdx && currentStep < startIdx + sys.length ? currentStep - startIdx : null;
            return (
              <System
                key={sysIdx}
                steps={sys}
                nStrings={nStrings}
                tuning={tuning}
                highlightIndex={localHighlight}
                highOnTop={highOnTop}
                startIdx={startIdx}
                loopLocalRange={intersectLoopRangeWithSystem(loopRange, startIdx, sys.length)}
                onSelectRange={(s, e) => onSetLoopRange?.({ start: s, end: e })}
                onClearLoop={() => onSetLoopRange?.(null)}
                stepWidth={sys.length === stepsPerLine ? fullLineStepWidth : STEP_WIDTH}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
