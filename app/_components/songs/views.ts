// The one list of song views, in tab order; the first is the default. Adding a
// view means one component and one entry here. A view takes any part of
// ViewProps.
import type { ComponentType } from "react";
import { SheetDiagram } from "@/components/SheetDiagram";
import { FretboardDiagram } from "@/components/FretboardDiagram";
import { AsciiView } from "./AsciiView";
import type { TimedNote } from "@/lib/tabNotation";
import type { LoopRange } from "@/hooks/useMetronome";

export type ViewProps = {
  notes: TimedNote[];
  tuning: number[];
  asciiTab: string;
  currentStep: number | null;
  loopRange: LoopRange | null;
  // Only Sheet can create a loop (SheetDiagram.RULES.md rule 10).
  onSetLoopRange: (range: LoopRange | null) => void;
  // Owned by StudioTabs, which puts the flip control in DetailToolbar.
  highOnTop: boolean;
};

export const VIEWS = [
  { name: "Sheet", View: SheetDiagram },
  { name: "Fretboard", View: FretboardDiagram },
  { name: "Ascii", View: AsciiView },
] as const satisfies readonly { name: string; View: ComponentType<ViewProps> }[];

export type Tab = (typeof VIEWS)[number]["name"];
