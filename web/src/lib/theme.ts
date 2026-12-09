import { useSyncExternalStore } from "react";

// The theme choice behind Settings. The inline script in app/layout.tsx applies
// it before first paint; this keeps the page and the saved choice in step after.

export type ThemeChoice = "light" | "dark" | "system";

const KEY = "dw-theme";
const listeners = new Set<() => void>();

function read(): ThemeChoice {
  try {
    const t = localStorage.getItem(KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
}

export function setThemeChoice(choice: ThemeChoice) {
  try {
    if (choice === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {}
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  current = choice;
  listeners.forEach((l) => l());
}

let current: ThemeChoice | null = null;

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => (current ??= read()),
    () => "system",
  );
}
