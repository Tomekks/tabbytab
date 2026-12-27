"use client";

import { Fragment } from "react";
import { Keyboard } from "lucide-react";
import { IconButton } from "@/components/ui";
import { Kbd } from "@/components/Kbd";

// Client island (2026-09-25 IconButton redesign): AppHeader.tsx is a server
// component, so the Keyboard icon component reference can't be passed to it
// as a prop across the server/client boundary (lucide-react icons aren't
// plain serializable objects) -- this file imports the icon itself, the same
// pattern ThemeToggle.tsx and HeaderListButton already use. Only the plain
// hint text (strings) crosses the boundary as props.
//
// Replaces the old always-visible text line with a Keyboard icon (ghost
// IconButton, same 44px/ghost treatment as ThemeToggle/HeaderListButton)
// whose shortcut text shows as a tooltip on hover AND keyboard focus
// (group-hover/group-focus-within -- hover-only would be invisible to
// keyboard/screen-reader users). Opens leftward (right-full) since the icon
// sits near the header's right edge.
export type ShortcutHint = { keys: string; label: string };

export function KeyboardShortcutsHint({ hints }: { hints: ShortcutHint[] }) {
  return (
    <div className="group relative hidden md:block">
      <IconButton icon={Keyboard} variant="ghost" aria-label="Keyboard shortcuts" />
      <div
        role="tooltip"
        className="pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2 whitespace-nowrap rounded border border-border bg-surface px-2 py-1.5 text-xs text-foreground/80 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {hints.map(({ keys, label }, i) => (
          <Fragment key={keys}>
            {i > 0 && (
              <>
                {" "}
                <span aria-hidden="true">·</span>{" "}
              </>
            )}
            <Kbd>{keys}</Kbd> {label}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
