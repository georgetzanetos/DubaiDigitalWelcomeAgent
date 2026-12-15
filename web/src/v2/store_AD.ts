"use client";

import { useMemo, useSyncExternalStore } from "react";
import { STORE_KEY as KEY } from "./forgotten_AD";

// What the /v2 page remembers, in this browser only: steps marked done, and
// whether the family asked to be forgotten. Its own key, so the other version
// of the app never reads it.

export interface V2State {
  forgotten: boolean;
  done: string[];
}

const EMPTY: V2State = { forgotten: false, done: [] };

let state: V2State | null = null;
const listeners = new Set<() => void>();

function load(): V2State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const value = JSON.parse(raw) as Partial<V2State>;
    return {
      forgotten: value.forgotten === true,
      done: Array.isArray(value.done) ? value.done.filter((id): id is string => typeof id === "string") : [],
    };
  } catch {
    return EMPTY;
  }
}

function save(next: V2State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  // Read before first paint by the script in app/v2/layout.tsx.
  document.documentElement.toggleAttribute("data-v2-forgotten", next.forgotten);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = load();
    document.documentElement.toggleAttribute("data-v2-forgotten", state.forgotten);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useV2State(): V2State {
  return useSyncExternalStore(
    subscribe,
    () => (state ??= load()),
    () => EMPTY,
  );
}

/** The ids of steps the family marked done on this page. */
export function useDone(): ReadonlySet<string> {
  const { done } = useV2State();
  return useMemo(() => new Set(done), [done]);
}

export function setDone(id: string, value: boolean) {
  const current = state ?? load();
  const done = new Set(current.done);
  if (value) done.add(id);
  else done.delete(id);
  save({ ...current, done: [...done] });
}

export function forgetEverything() {
  save({ forgotten: true, done: [] });
}

export function loadDemoAgain() {
  save({ forgotten: false, done: [] });
}
