import { useSyncExternalStore } from "react";
import type { Reply } from "./assistant";
import { chatIndex, deleteChat, getChat, restoreChat, saveChat } from "./chats";
import { DOCUMENTS, SAMPLE_LETTER } from "./data";

// The open conversation, kept outside the chat screen so it survives a visit
// to the calendar or vault (as in the Claude app). "New chat" starts again;
// "Chat about this" on a document page starts one about that document.
// Once the person has said something, the chat is kept in lib/chats so it can
// be reopened from Recent chats in the sidebar.

export type Attachment =
  | { kind: "image"; url: string; name: string }
  | { kind: "file"; name: string; size: number }
  | { kind: "sample" };

/** Replies the chat adds to the document search in lib/assistant. */
export type ChatReply =
  | Reply
  | { kind: "welcome" }
  | { kind: "about"; docId: string }
  | { kind: "upload" }
  | { kind: "reading"; answered?: boolean }
  | { kind: "saved" }
  | { kind: "text"; text: string };

export type UserMessage = { id: string; role: "user"; text?: string; attachment?: Attachment };
export type Message = UserMessage | { id: string; role: "assistant"; reply: ChatReply | null };

export const WELCOME: Message[] = [{ id: "m1", role: "assistant", reply: { kind: "welcome" } }];

interface State {
  session: number;
  messages: Message[];
  /** The saved document this chat is about, if it was started from one. */
  docId: string | null;
  /** Set once the chat is kept in the chat history. */
  chatId: string | null;
}

let state: State = { session: 0, messages: WELCOME, docId: null, chatId: null };
let nextId = 10;
let photoUrls: string[] = [];
let pending: { timer: number; botId: string } | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<State>, keep = true) {
  state = { ...state, ...next };
  if (keep && next.messages) keepChat();
  listeners.forEach((l) => l());
}

/** Keeps the chat in the history once the person has said something in it. */
function keepChat() {
  const first = state.messages.find((m): m is UserMessage => m.role === "user");
  if (!first) return;
  if (!state.chatId) state = { ...state, chatId: `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
  const id = state.chatId!;
  // A name the person gave the chat is kept.
  const title = getChat(id)?.title ?? titleFor(first, state.docId);
  saveChat({ id, title, docId: state.docId, messages: state.messages });
}

function titleFor(first: UserMessage, docId: string | null): string {
  const doc = docId ? [...DOCUMENTS, SAMPLE_LETTER].find((d) => d.id === docId) : undefined;
  if (doc) return doc.title;
  if (first.attachment?.kind === "sample") return SAMPLE_LETTER.title;
  if (first.attachment?.kind === "image") return "Photo of a letter";
  if (first.attachment?.kind === "file") return first.attachment.name;
  const text = (first.text ?? "").trim().replace(/\s+/g, " ");
  return text.length > 60 ? `${text.slice(0, 59).trimEnd()}…` : text || "Chat";
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

const SERVER: State = { session: 0, messages: WELCOME, docId: null, chatId: null };

export function useConversation(): State {
  return useSyncExternalStore(subscribe, () => state, () => SERVER);
}

export function updateMessages(fn: (m: Message[]) => Message[]) {
  set({ messages: fn(state.messages) });
}

/** Adds the person's message and a pending reply, then fills the reply in. */
export function respond(user: Omit<UserMessage, "id" | "role">, reply: () => ChatReply) {
  const session = state.session;
  const userId = `m${nextId++}`;
  const botId = `m${nextId++}`;
  updateMessages((m) => [
    ...m,
    { id: userId, role: "user", ...user },
    { id: botId, role: "assistant", reply: null },
  ]);
  // A short pause so the reply reads as a reply.
  const timer = window.setTimeout(() => {
    pending = null;
    if (state.session !== session) return; // a new chat was started meanwhile
    updateMessages((m) => m.map((msg) => (msg.id === botId ? { ...msg, reply: reply() } : msg)));
  }, 650);
  pending = { timer, botId };
}

/** The stop button: drop the reply that is on its way (nothing it would save is saved). */
export function stopReply() {
  if (!pending) return;
  const { timer, botId } = pending;
  window.clearTimeout(timer);
  pending = null;
  updateMessages((m) =>
    m.map((msg) => (msg.id === botId ? { ...msg, reply: { kind: "text", text: "Stopped." } } : msg)),
  );
}

/** Keeps a photo's in-memory address until the chat is cleared. */
export function rememberPhoto(url: string) {
  photoUrls.push(url);
}

function clear() {
  if (pending) window.clearTimeout(pending.timer);
  pending = null;
  photoUrls.forEach((u) => URL.revokeObjectURL(u));
  photoUrls = [];
}

export function newChat() {
  clear();
  set({ session: state.session + 1, messages: WELCOME, docId: null, chatId: null }, false);
}

/** Reopens a chat from the history, where the person left it. */
export function openChat(id: string) {
  if (state.chatId === id) return;
  const chat = getChat(id);
  if (!chat) return;
  clear();
  // New messages get ids after the ones already in the chat.
  for (const m of chat.messages) nextId = Math.max(nextId, Number(m.id.slice(1)) + 1 || 0);
  set({ session: state.session + 1, messages: chat.messages, docId: chat.docId, chatId: chat.id }, false);
}

/**
 * Deletes a chat from the history. If it is the open chat, a new one starts.
 * Returns an undo: the chat goes back where it was, and reopens if it was open
 * and nothing new has been said since.
 */
export function removeChat(id: string): () => void {
  const chat = getChat(id);
  const index = chatIndex(id);
  const wasOpen = state.chatId === id;
  deleteChat(id);
  if (wasOpen) newChat();
  return () => {
    if (!chat) return;
    restoreChat(chat, index);
    if (wasOpen && !state.messages.some((m) => m.role === "user")) openChat(chat.id);
  };
}

/** A new chat about one saved document: questions are answered from it alone. */
export function startDocChat(docId: string) {
  clear();
  set(
    {
      session: state.session + 1,
      docId,
      chatId: null,
      messages: [{ id: `m${nextId++}`, role: "assistant", reply: { kind: "about", docId } }],
    },
    false,
  );
}
