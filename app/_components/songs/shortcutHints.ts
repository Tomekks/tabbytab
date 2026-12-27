import { TRANSPORT_SHORTCUTS, type ShortcutAction } from "@/lib/keyboardShortcuts";
import type { ShortcutHint } from "../shell/KeyboardShortcutsHint";

// Fail-fast lookup: TRANSPORT_SHORTCUTS pins these actions, so a missing entry
// is a code bug, not a render-time option.
function shortcutFor(action: ShortcutAction) {
  const found = TRANSPORT_SHORTCUTS.find((s) => s.action === action);
  if (!found) throw new Error(`TRANSPORT_SHORTCUTS is missing action: ${action}`);
  return found;
}

const togglePlay = shortcutFor("toggle-play");
const stepBack = shortcutFor("step-back");
const stepForward = shortcutFor("step-forward");

export const SONG_SHORTCUT_HINTS: ShortcutHint[] = [
  { keys: togglePlay.kbd[0], label: togglePlay.label },
  { keys: `${stepBack.kbd[0]}/${stepForward.kbd[0]}`, label: stepBack.label },
];
