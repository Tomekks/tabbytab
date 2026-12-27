// One fretboard with the given notes marked on it. It knows nothing about songs,
// steps or playback, so any section can draw with it; whatever surrounds it
// (card, highlight) belongs to the caller. Drawing rules:
// FretboardDiagram.RULES.md.

import { getStepWindow } from "@/lib/fretboard";
import { getDisplayRow, pitchClassName, stringThickness } from "@/lib/tabNotation";

const FRET_WIDTH = 26;
const STRING_GAP = 13;
const PAD_LEFT = 14;
const OPEN_GAP = 12;
const PAD_TOP = 16;
const PAD_BOTTOM = 6;

export function Fretboard({
  notes,
  tuning,
  highOnTop,
}: {
  notes: { string: number; fret: number }[];
  tuning: number[];
  highOnTop: boolean;
}) {
  const nStrings = tuning.length;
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

      {/* the notes -- no fret number inside the dot, the column header
          already says which fret it is (RULES.md rule 3) */}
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
  );
}
