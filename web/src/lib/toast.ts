import { useSyncExternalStore } from "react";

// One short message at the bottom of the screen, such as "Chat deleted · Undo".
// It goes after a few seconds, but waits while the pointer or keyboard focus is on it.

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
}

const DURATION = 8000;
let current: Toast | null = null;
let nextId = 1;
let timer: number | undefined;
let remaining = DURATION;
let startedAt = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function start(ms: number) {
  window.clearTimeout(timer);
  remaining = ms;
  startedAt = Date.now();
  timer = window.setTimeout(dismissToast, ms);
}

export function showToast(toast: Omit<Toast, "id">) {
  current = { ...toast, id: nextId++ };
  start(DURATION);
  emit();
}

export function dismissToast() {
  window.clearTimeout(timer);
  current = null;
  emit();
}

export function pauseToast() {
  if (!current) return;
  window.clearTimeout(timer);
  remaining = Math.max(1500, remaining - (Date.now() - startedAt));
}

export function resumeToast() {
  if (current) start(remaining);
}

export function useToast(): Toast | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => null,
  );
}
