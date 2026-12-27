import { SheetDiagram } from "@/components/SheetDiagram";
import { FretboardDiagram } from "@/components/FretboardDiagram";
import { AsciiView } from "./AsciiView";
import type { TimedNote } from "@/lib/tabNotation";
import type { LoopRange } from "@/hooks/useMetronome";
import type { Tab } from "./StudioTabs";

// The only scrolling region in the detail pane besides the sidebar -- everything else
// in the detail pane (header, toolbar) is shrink-0 and stays put. See
// app/app/studio/STATUS.md for the full layout mechanism.
export function DiagramViewport({
  active,
  notes,
  tuning,
  asciiTab,
  currentStep,
  loopRange,
  onSetLoopRange,
  highOnTop,
}: {
  active: Tab;
  notes: TimedNote[];
  tuning: number[];
  asciiTab: string;
  currentStep: number | null;
  // Loop-range drag-select (2026-09-10) is Sheet-only for now, same as the
  // playhead -- see SheetDiagram.RULES.md rule 10.
  loopRange: LoopRange | null;
  onSetLoopRange: (range: LoopRange | null) => void;
  // Owned by StudioTabs, which puts the flip control in DetailToolbar.
  highOnTop: boolean;
}) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-8 py-6">
      {active === "Sheet" && (
        <SheetDiagram
          notes={notes}
          tuning={tuning}
          currentStep={currentStep}
          loopRange={loopRange}
          onSetLoopRange={onSetLoopRange}
          highOnTop={highOnTop}
        />
      )}
      {active === "Fretboard" && (
        <FretboardDiagram
          notes={notes}
          tuning={tuning}
          currentStep={currentStep}
          loopRange={loopRange}
          highOnTop={highOnTop}
        />
      )}
      {active === "Ascii" && <AsciiView asciiTab={asciiTab} />}
    </div>
  );
}
