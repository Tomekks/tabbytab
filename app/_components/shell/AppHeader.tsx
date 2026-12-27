import { HeaderListButton } from "./DrawerContext";
import { TrackedLink } from "./TrackedLink";
import { ThemeToggle } from "./ThemeToggle";
import { KeyboardShortcutsHint, type ShortcutHint } from "./KeyboardShortcutsHint";

// Persistent top bar, above the sidebar/detail row -- the one fixed landmark
// regardless of what is selected or what the URL happens to be. Stays a
// server component: the drawer toggle, keyboard-shortcuts hint, and theme
// switch render as client islands inside it (spec 8d). Left group is the
// list button + title; right group is the shortcuts hint (hidden below md)
// + theme toggle. DOM order: list button -> title -> hint -> toggle.
//
// Shortcuts hint (2026-09-25 IconButton redesign): moved to its own client
// component, KeyboardShortcutsHint.tsx -- this file (a server component)
// can't pass the Keyboard icon itself as a prop across the server/client
// boundary (lucide-react icons aren't plain serializable objects), only the
// plain hint text. The list button's label and the hints come from the page,
// so the bar assumes nothing about songs.

export function AppHeader({ listLabel, shortcutHints }: { listLabel: string; shortcutHints: ShortcutHint[] }) {
  return (
    <header className="shrink-0 border-b border-border px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <HeaderListButton label={listLabel} />
        <TrackedLink
          href="/"
          event="nav-home"
          className="text-xl font-semibold tracking-tight hover:opacity-70"
        >
          TabbyTab
        </TrackedLink>
      </div>
      <div className="flex items-center gap-2">
        <KeyboardShortcutsHint hints={shortcutHints} />
        <ThemeToggle />
      </div>
    </header>
  );
}
