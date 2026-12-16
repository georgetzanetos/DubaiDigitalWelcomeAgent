"use client";

import { useSyncExternalStore } from "react";
import { TODAY } from "./data";
import type { Day } from "./dates";
import type { Reply } from "./assistant";
import type { Channel } from "./store";

// The chats, kept in this browser. The main thread is the family's one continuous chat
// with Dubai Welcome: what they wrote on WhatsApp (CHAT in data.ts) and everything sent
// since, here or on WhatsApp. "New chat" starts a separate thread in the app.

export type Attachment =
  | { kind: "image"; url: string; name: string }
  | { kind: "file"; name: string; size: number }
  | { kind: "sample" };

interface Stamp {
  id: string;
  day: Day;
  time: string;
  channel: Channel;
}
export type UserMsg = Stamp & { role: "user"; text?: string; attachment?: Attachment };
export type BotMsg = Stamp & { role: "assistant"; reply: Reply | null };
export type Msg = UserMsg | BotMsg;

export interface Thread {
  id: string;
  title: string;
  messages: Msg[];
  updated: number;
}

/** The id of the continuous chat, shared with WhatsApp. */
export const MAIN = "main";

interface State {
  /** Sent in the main thread after the WhatsApp record in data.ts. */
  main: Msg[];
  /** Chats started in the app, newest first. */
  threads: Thread[];
  /** The chat on screen. Not kept across a reload. */
  open: string;
}

const KEY = "dw-v3-chats";
const EMPTY: State = { main: [], threads: [], open: MAIN };

let state: State | null = null;
let pending: { timer: number; thread: string; id: string } | null = null;
const listeners = new Set<() => void>();
let nextId = 1;

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const value = JSON.parse(raw) as Partial<State>;
    return {
      main: Array.isArray(value.main) ? value.main : [],
      threads: Array.isArray(value.threads) ? value.threads.filter((t) => t && typeof t.id === "string") : [],
      open: MAIN,
    };
  } catch {
    return EMPTY;
  }
}

// A photo is only on screen while the page is open; what is kept says a photo was sent.
const keepable = (messages: Msg[]) =>
  messages
    .filter((m) => m.role === "user" || m.reply !== null)
    .map((m) => (m.role === "user" && m.attachment?.kind === "image" ? { ...m, attachment: { ...m.attachment, url: "" } } : m));

function set(next: State) {
  state = next;
  try {
    const kept = { main: keepable(next.main), threads: next.threads.map((t) => ({ ...t, messages: keepable(t.messages) })) };
    if (kept.main.length || kept.threads.length) localStorage.setItem(KEY, JSON.stringify(kept));
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((listener) => listener());
}

const current = () => (state ??= load());

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    state = { ...load(), open: current().open };
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useChats(): State {
  return useSyncExternalStore(subscribe, current, () => EMPTY);
}

export function messagesOf(chats: State, id: string): Msg[] {
  if (id === MAIN) return chats.main;
  return chats.threads.find((t) => t.id === id)?.messages ?? [];
}

function stamp(channel: Channel): Stamp {
  const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" });
  return { id: `m${Date.now().toString(36)}${nextId++}`, day: TODAY, time, channel };
}

function titleFor(message: Omit<UserMsg, keyof Stamp | "role">): string {
  if (message.attachment?.kind === "sample") return "Sample letter";
  if (message.attachment?.kind === "image") return "Photo of a letter";
  if (message.attachment?.kind === "file") return message.attachment.name;
  const text = (message.text ?? "").trim().replace(/\s+/g, " ");
  return text.length > 40 ? `${text.slice(0, 39).trimEnd()}…` : text || "Chat";
}

function update(thread: string, change: (messages: Msg[]) => Msg[]) {
  const now = current();
  if (thread === MAIN) {
    set({ ...now, main: change(now.main) });
    return;
  }
  set({
    ...now,
    threads: now.threads.map((t) => (t.id === thread ? { ...t, messages: change(t.messages), updated: Date.now() } : t)),
  });
}

/**
 * The person says something in the open chat; the reply follows a moment later.
 * A new chat is kept from its first message.
 */
export function send(message: Omit<UserMsg, keyof Stamp | "role">, channel: Channel, reply: () => Reply) {
  let now = current();
  let thread = now.open;
  if (thread === "new") {
    thread = `c${Date.now().toString(36)}`;
    now = { ...now, open: thread, threads: [{ id: thread, title: titleFor(message), messages: [], updated: Date.now() }, ...now.threads] };
    state = now;
  }
  stopReply();
  const user: UserMsg = { ...stamp(channel), role: "user", ...message };
  const bot: BotMsg = { ...stamp(channel), role: "assistant", reply: null };
  update(thread, (messages) => [...messages, user, bot]);
  const timer = window.setTimeout(() => {
    pending = null;
    update(thread, (messages) => messages.map((m) => (m.id === bot.id ? { ...bot, reply: reply() } : m)));
  }, 650);
  pending = { timer, thread, id: bot.id };
}

/** Stops a reply that is on its way. */
export function stopReply() {
  if (!pending) return;
  const { timer, thread, id } = pending;
  window.clearTimeout(timer);
  pending = null;
  update(thread, (messages) => messages.filter((m) => m.id !== id));
}

/** Changes a reply in place, such as a question once it is answered. */
export function setReply(thread: string, id: string, reply: Reply) {
  update(thread, (messages) => messages.map((m) => (m.id === id && m.role === "assistant" ? { ...m, reply } : m)));
}

export function openThread(id: string) {
  stopReply();
  set({ ...current(), open: id });
}

export function newThread() {
  openThread("new");
}

export function renameThread(id: string, title: string) {
  const name = title.trim();
  if (!name) return;
  const now = current();
  set({ ...now, threads: now.threads.map((t) => (t.id === id ? { ...t, title: name } : t)) });
}

/** Deletes a chat started in the app; returns a function that puts it back. */
export function deleteThread(id: string): () => void {
  const now = current();
  const index = now.threads.findIndex((t) => t.id === id);
  if (index < 0) return () => {};
  const removed = now.threads[index];
  set({ ...now, threads: now.threads.filter((t) => t.id !== id), open: now.open === id ? MAIN : now.open });
  return () => {
    const later = current();
    const threads = [...later.threads];
    threads.splice(Math.min(index, threads.length), 0, removed);
    set({ ...later, threads });
  };
}

/** Forget me: every chat on this device goes. */
export function clearChats() {
  stopReply();
  set({ ...EMPTY });
}
