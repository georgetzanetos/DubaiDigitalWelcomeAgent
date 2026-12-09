import { useSyncExternalStore } from "react";
import type { Message, UserMessage } from "./conversation";

// Past chats, kept on this device only (newest first). A stand-in until the
// team decides where chat history lives on the server, and whether the agent
// should search past chats and documents when it answers.
// Photos are never kept here: a photo shows as its name only when a chat is reopened.

const KEY = "dw-chats";
const MAX = 50;

export interface ChatRecord {
  id: string;
  title: string;
  /** The saved document the chat is about, if it was started from one. */
  docId: string | null;
  messages: Message[];
}

const EMPTY: ChatRecord[] = [];
const listeners = new Set<() => void>();
let memory: ChatRecord[] | null = null;

function read(): ChatRecord[] {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(KEY);
    const stored = raw ? (JSON.parse(raw) as ChatRecord[]) : EMPTY;
    memory = Array.isArray(stored) ? stored.filter((c) => c && typeof c.id === "string" && Array.isArray(c.messages)) : EMPTY;
  } catch {
    memory = EMPTY;
  }
  return memory;
}

function write(next: ChatRecord[]) {
  memory = next;
  try {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next));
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

/** What gets stored: no photo addresses, and no reply that never arrived. */
function forStorage(messages: Message[]): Message[] {
  return messages.flatMap((m): Message[] => {
    if (m.role === "assistant") return m.reply ? [m] : [];
    if (m.attachment?.kind === "image") return [{ ...m, attachment: { ...m.attachment, url: "" } }];
    return [m];
  });
}

/** Adds the chat, or updates it and moves it to the top. */
export function saveChat(chat: ChatRecord) {
  const rest = read().filter((c) => c.id !== chat.id);
  write([{ ...chat, messages: forStorage(chat.messages) }, ...rest].slice(0, MAX));
}

export function getChat(id: string): ChatRecord | undefined {
  return read().find((c) => c.id === id);
}

/** Where the chat sits in the list (0 is the most recent), or -1. */
export function chatIndex(id: string): number {
  return read().findIndex((c) => c.id === id);
}

/** Puts a deleted chat back where it was (for Undo). */
export function restoreChat(chat: ChatRecord, index: number) {
  const rest = read().filter((c) => c.id !== chat.id);
  rest.splice(Math.max(0, Math.min(index, rest.length)), 0, chat);
  write(rest.slice(0, MAX));
}

/** What the person last said in the chat, for a line under its name. */
export function lastSaid(chat: ChatRecord): string {
  const last = chat.messages.findLast((m): m is UserMessage => m.role === "user");
  if (!last) return "";
  if (last.text) return last.text;
  if (last.attachment?.kind === "sample") return "Sample letter";
  return last.attachment && "name" in last.attachment ? last.attachment.name : "";
}

/** Gives the chat the name the person chose. It stays where it is in the list. */
export function renameChat(id: string, title: string) {
  write(read().map((c) => (c.id === id ? { ...c, title } : c)));
}

export function deleteChat(id: string) {
  write(read().filter((c) => c.id !== id));
}

export function clearChats() {
  write(EMPTY);
}

export function useChats(): ChatRecord[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
