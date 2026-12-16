"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  CHECKED,
  LETTERS,
  SAMPLE_LETTER,
  SAMPLE_STEP,
  STEPS,
  TODAY,
  byDate,
  type CheckedMessage,
  type Letter,
  type Step,
} from "./data";
import { STORE_KEY as KEY } from "./forgotten";
import type { Brief, RentResult } from "./homes/engine";

// What the /v3 page remembers, in this browser only: steps marked done, whether the
// family asked to be forgotten, whether the sample letter was added from the chat, and
// the messages checked in the chat. Its own key, so the other versions never read it.

export type Channel = "whatsapp" | "app";

/** The family's brief for Home and school, as they told it in the chat. */
export const DEFAULT_BRIEF: Brief = {
  budget: 200_000,
  home: "villa",
  bedrooms: 3,
  work: "downtown_difc",
  maxCommute: 45,
  pets: true,
  metro: false,
  furnished: false,
  children: [
    { name: "Lea", age: 7, curriculum: "British", minRating: "Good", maxFee: 75_000 },
    { name: "Sam", age: 11, curriculum: "British", minRating: "Good", maxFee: 85_000 },
  ],
};

export type RentCheck = RentResult & { id: string; day: string; channel: Channel | "page" };

export interface V3State {
  forgotten: boolean;
  done: string[];
  /** The sample letter (and its step) was added to the plan from the chat. */
  sample: boolean;
  /** Messages checked in the chat, newest first. */
  checked: (CheckedMessage & { channel: Channel })[];
  /** Demo only: the family logged out on this device. */
  loggedOut: boolean;
  /** The Home and school brief, once changed here or in the chat. */
  brief: Brief | null;
  /** Rents checked, newest first. */
  rentChecks: RentCheck[];
}

const EMPTY: V3State = { forgotten: false, done: [], sample: false, checked: [], loggedOut: false, brief: null, rentChecks: [] };

let state: V3State | null = null;
const listeners = new Set<() => void>();

const strings = (value: unknown) =>
  Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];

function load(): V3State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const value = JSON.parse(raw) as Partial<V3State>;
    return {
      forgotten: value.forgotten === true,
      done: strings(value.done),
      sample: value.sample === true,
      checked: Array.isArray(value.checked)
        ? value.checked.filter((m) => m && typeof m.id === "string" && typeof m.text === "string")
        : [],
      loggedOut: value.loggedOut === true,
      brief: value.brief && typeof value.brief === "object" && Array.isArray(value.brief.children) ? value.brief : null,
      rentChecks: Array.isArray(value.rentChecks) ? value.rentChecks.filter((r) => r && typeof r.id === "string") : [],
    };
  } catch {
    return EMPTY;
  }
}

function save(next: V3State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  // Read before first paint by the script in app/v3/layout.tsx.
  document.documentElement.toggleAttribute("data-v3-forgotten", next.forgotten);
  listeners.forEach((listener) => listener());
}

const current = () => state ?? load();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = load();
    document.documentElement.toggleAttribute("data-v3-forgotten", state.forgotten);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useV3State(): V3State {
  return useSyncExternalStore(
    subscribe,
    () => (state ??= load()),
    () => EMPTY,
  );
}

/** The ids of steps the family marked done on this page. */
export function useDone(): ReadonlySet<string> {
  const { done } = useV3State();
  return useMemo(() => new Set(done), [done]);
}

/** The plan: the demo family's steps, plus the sample letter's once it was added. */
export function useSteps(): readonly Step[] {
  const { sample } = useV3State();
  return useMemo(() => (sample ? [...STEPS, SAMPLE_STEP].sort(byDate) : STEPS), [sample]);
}

/** The letters, plus the sample letter once it was added. */
export function useLetters(): readonly Letter[] {
  const { sample } = useV3State();
  return useMemo(() => (sample ? [SAMPLE_LETTER, ...LETTERS] : LETTERS), [sample]);
}

/** Messages checked for scams: the ones from the chat first, then the demo family's. */
export function useChecked(): readonly (CheckedMessage & { channel?: Channel })[] {
  const { checked } = useV3State();
  return useMemo(() => [...checked, ...CHECKED], [checked]);
}

/** The Home and school brief: the family's own, or the one from the demo chat. */
export function useBrief(): Brief {
  return useV3State().brief ?? DEFAULT_BRIEF;
}

export function setBrief(brief: Brief | null) {
  save({ ...current(), brief });
}

export function currentBrief(): Brief {
  return current().brief ?? DEFAULT_BRIEF;
}

/** Keeps a rent check, so Home and school lists it. */
export function addRentCheck(result: RentResult, channel: RentCheck["channel"]) {
  const now = current();
  const entry: RentCheck = { ...result, id: `rent-${Date.now().toString(36)}`, day: TODAY, channel };
  save({ ...now, rentChecks: [entry, ...now.rentChecks].slice(0, 12) });
}

export function removeRentCheck(id: string) {
  const now = current();
  save({ ...now, rentChecks: now.rentChecks.filter((r) => r.id !== id) });
}

export function setDone(id: string, value: boolean) {
  const now = current();
  const done = new Set(now.done);
  if (value) done.add(id);
  else done.delete(id);
  save({ ...now, done: [...done] });
}

export function addSample() {
  save({ ...current(), sample: true });
}

/** Keeps a message checked in the chat, so Scam check and Today list it. Returns its id. */
export function addChecked(text: string, channel: Channel): string {
  const now = current();
  const id = `chat-${Date.now().toString(36)}`;
  const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
  const lang = /[؀-ۿ]/.test(text) ? "ar" : "en";
  const entry = { id, received: TODAY, time, from: channel === "whatsapp" ? "Forwarded on WhatsApp" : "Pasted in the chat", lang, text, channel } as const;
  save({ ...now, checked: [entry, ...now.checked] });
  return id;
}

/** Demo only: there is no account yet, so logging out just hides the family's page until they log in again. */
export function setLoggedOut(value: boolean) {
  save({ ...current(), loggedOut: value });
}

export function forgetEverything() {
  save({ ...EMPTY, forgotten: true });
}

export function loadDemoAgain() {
  save(EMPTY);
}
