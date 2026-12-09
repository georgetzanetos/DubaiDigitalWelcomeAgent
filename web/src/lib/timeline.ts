import { useMemo, useSyncExternalStore } from "react";
import { DOCUMENTS, EVENTS, SAMPLE_EVENT, SAMPLE_LETTER, type DueItem, type SavedDoc } from "./data";

// What the resident has agreed to save from chat, kept on this device only.
// Stands in for the agent's residents/<first-name>.md timeline until the app
// talks to the agent. Works without storage too (some sandboxed frames block it).

const KEY = "dw-saved";

interface Saved {
  docs: SavedDoc[];
  events: DueItem[];
}

const EMPTY: Saved = { docs: [], events: [] };
const listeners = new Set<() => void>();
let memory: Saved | null = null;

function read(): Saved {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(KEY);
    const stored = raw ? (JSON.parse(raw) as Saved) : EMPTY;
    // Only the sample letter can be saved for now. Take its current wording, so
    // copies saved by an older version of the app pick up new fields.
    const sample = stored.docs.some((d) => d.id === SAMPLE_LETTER.id);
    memory = sample ? { docs: [SAMPLE_LETTER], events: [SAMPLE_EVENT] } : EMPTY;
  } catch {
    memory = EMPTY;
  }
  return memory;
}

function write(next: Saved) {
  memory = next;
  try {
    if (next.docs.length || next.events.length) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      memory = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Save the sample letter and its date, as the resident agreed in chat. */
export function saveSampleLetter() {
  const s = read();
  if (s.docs.some((d) => d.id === SAMPLE_LETTER.id)) return;
  write({ docs: [...s.docs, SAMPLE_LETTER], events: [...s.events, SAMPLE_EVENT] });
}

/** Forget everything saved from chat on this device. */
export function clearSaved() {
  write(EMPTY);
}

export function useSaved(): Saved {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

const noop = () => () => {};

/** False while server HTML is hydrating, before anything saved on the device has been read. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** The demo documents and dates plus whatever was saved from chat. */
export function useTimeline(): { docs: SavedDoc[]; events: DueItem[]; saved: Saved } {
  const saved = useSaved();
  return useMemo(
    () => ({
      docs: saved.docs.length ? [...DOCUMENTS, ...saved.docs] : DOCUMENTS,
      events: saved.events.length ? [...EVENTS, ...saved.events] : EVENTS,
      saved,
    }),
    [saved],
  );
}
