"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "../lib/themeScript";

export type ThemeMode = "light" | "dark";

// The theme lives on <html data-theme>, set before the first paint by THEME_SCRIPT.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function readTheme(): ThemeMode {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function toggle(): void {
  const next: ThemeMode = readTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Storage blocked: the choice lasts until reload.
  }
}

export function useThemeMode(): { mode: ThemeMode; toggle: () => void } {
  // The server snapshot is "dark"; React re-renders with the real value right after hydration.
  const mode = useSyncExternalStore(subscribe, readTheme, (): ThemeMode => "dark");
  return { mode, toggle };
}
