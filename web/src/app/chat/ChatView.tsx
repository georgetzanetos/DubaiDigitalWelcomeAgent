"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { MarkTile } from "@/components/Mark";
import { SourcePanel } from "@/components/SourcePanel";
import { ArrowLink, DocTile, OutlineButton } from "@/components/ui";
import { answer, replyFor, type Reply } from "@/lib/assistant";
import { TODAY, docMeta, getDoc } from "@/lib/data";
import { eyebrowDate } from "@/lib/dates";

type Message =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; reply: Reply | null };

const SEED_QUESTION = "When does HR need my insurance certificate?";

function seed(initialQuery?: string): Message[] {
  const msgs: Message[] = [
    { id: "m1", role: "user", text: SEED_QUESTION },
    { id: "m2", role: "assistant", reply: answer(SEED_QUESTION) },
  ];
  if (initialQuery) {
    msgs.push(
      { id: "m3", role: "user", text: initialQuery },
      { id: "m4", role: "assistant", reply: answer(initialQuery) },
    );
  }
  return msgs;
}

export function ChatView({ initialQuery }: { initialQuery?: string }) {
  const [messages, setMessages] = useState<Message[]>(() => seed(initialQuery));
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState<{ msgId: string; docId: string } | null>(null);
  const nextId = useRef(10);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const respond = useCallback((userText: string, reply: () => Reply) => {
    const userId = `m${nextId.current++}`;
    const botId = `m${nextId.current++}`;
    setMessages((m) => [
      ...m,
      { id: userId, role: "user", text: userText },
      { id: botId, role: "assistant", reply: null },
    ]);
    // A short pause so the reply reads as a reply.
    window.setTimeout(() => {
      setMessages((m) => m.map((msg) => (msg.id === botId ? { ...msg, reply: reply() } : msg)));
    }, 550);
  }, []);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    respond(text, () => answer(text));
  };

  const choose = (docId: string) => {
    const doc = getDoc(docId);
    if (doc) respond(`The ${doc.title.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}.`, () => replyFor(doc, true));
  };

  const closePanel = useCallback(() => setOpen(null), []);
  const openDoc = open ? getDoc(open.docId) : undefined;

  return (
    <div className="mx-auto flex w-full max-w-[1212px] flex-1 flex-col px-4 pt-6 sm:px-8 lg:h-dvh lg:min-h-0 lg:flex-none lg:px-[50px] lg:pt-[62px]">
      <header>
        <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.01em] lg:text-[58px]">Chat</h1>
        <p className="mt-2 text-[17px] text-muted">Ask about a document, deadline or next step.</p>
      </header>

      <div
        className={`mt-6 flex min-h-0 flex-1 gap-[30px] lg:mt-[30px] lg:pb-[30px] ${
          openDoc ? "xl:grid xl:grid-cols-[minmax(0,1fr)_393px] xl:grid-rows-[minmax(0,1fr)]" : ""
        }`}
      >
        <section
          aria-label="Conversation"
          className={`flex min-h-0 w-full flex-1 flex-col ${openDoc ? "" : "mx-auto max-w-[865px]"}`}
        >
          <div className="min-h-0 flex-1 lg:overflow-y-auto lg:pr-1">
            <p className="eyebrow border-b border-line pb-[14px]">{eyebrowDate(TODAY, false)}</p>
            <ol className="space-y-[42px] pt-6 pb-8" aria-live="polite">
              {messages.map((msg) =>
                msg.role === "user" ? (
                  <li key={msg.id} className="flex justify-end">
                    <p className="max-w-[min(494px,85%)] rounded-[12px] bg-bubble px-[21px] py-[20px] text-[16px] leading-[1.4] font-semibold">
                      {msg.text}
                    </p>
                  </li>
                ) : (
                  <li key={msg.id}>
                    <AssistantMessage
                      reply={msg.reply}
                      sourceOpen={open?.msgId === msg.id}
                      onOpenSource={(docId) => setOpen({ msgId: msg.id, docId })}
                      onChoose={choose}
                    />
                  </li>
                ),
              )}
            </ol>
            <div ref={endRef} />
          </div>

          <form
            onSubmit={send}
            className="sticky bottom-[76px] mb-4 flex h-[60px] shrink-0 items-center gap-3 rounded-[12px] border border-line bg-surface pr-[10px] pl-[21px] focus-within:border-ink/40 lg:static lg:mb-0"
          >
            <label htmlFor="ask" className="sr-only">
              Ask Dubai Welcome
            </label>
            <input
              id="ask"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about your move…"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={!draft.trim()}
              className="flex size-10 shrink-0 items-center justify-center rounded-[8px] bg-amber text-dark-teal transition-opacity hover:bg-[#eaad6c] disabled:opacity-60"
            >
              <ArrowUp size={18} strokeWidth={1.7} />
            </button>
          </form>
        </section>

        {openDoc && <SourcePanel doc={openDoc} onClose={closePanel} />}
      </div>
    </div>
  );
}

function AssistantMessage({
  reply,
  sourceOpen,
  onOpenSource,
  onChoose,
}: {
  reply: Reply | null;
  sourceOpen: boolean;
  onOpenSource: (docId: string) => void;
  onChoose: (docId: string) => void;
}) {
  return (
    <article>
      <div className="flex items-center gap-[13px]">
        <MarkTile size={32} />
        <span className="text-[15px] font-semibold">Dubai Welcome</span>
      </div>
      <div className="mt-4 sm:ml-[50px]">
        {reply === null ? (
          <p className="flex gap-1.5 py-3" aria-label="Dubai Welcome is looking">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-2 animate-bounce rounded-full bg-muted"
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </p>
        ) : reply.kind === "date" || reply.kind === "found" ? (
          <>
            {reply.kind === "date" ? (
              <>
                <p className="text-[28px] leading-tight font-semibold sm:text-[36px]">{reply.headline}</p>
                <p className="mt-3 text-[16px] text-muted">{reply.detail}</p>
              </>
            ) : (
              <p className="text-[20px] leading-snug font-semibold sm:text-[22px]">{reply.headline}</p>
            )}
            <SourceCard docId={reply.docId} open={sourceOpen} onOpen={() => onOpenSource(reply.docId)} />
          </>
        ) : reply.kind === "choose" ? (
          <>
            <p className="text-[17px] leading-relaxed">{reply.text}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              {reply.docIds.map((id) => {
                const doc = getDoc(id)!;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChoose(id)}
                    className="flex flex-1 items-center gap-[14px] rounded-[12px] border border-line bg-surface p-[14px] text-left hover:border-ink/40"
                  >
                    <DocTile doc={doc} size={36} />
                    <span>
                      <span className="block text-[15px] font-semibold">{doc.title}</span>
                      <span className="block text-[13px] text-muted">{docMeta(doc)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <p className="text-[17px] leading-relaxed">{reply.text}</p>
        )}
      </div>
    </article>
  );
}

function SourceCard({ docId, open, onOpen }: { docId: string; open: boolean; onOpen: () => void }) {
  const doc = getDoc(docId);
  if (!doc) return null;
  return (
    <>
      <div className="mt-8 flex flex-wrap items-start justify-between gap-4 rounded-[12px] border border-line bg-surface px-[15px] py-[19px] sm:min-h-[112px]">
        <div className="flex items-start gap-[14px]">
          <DocTile doc={doc} />
          <div className="pt-[1px]">
            <p className="text-[16px] font-semibold">{doc.title}</p>
            <p className="mt-1 text-[13px] text-muted">Saved {doc.kind.toLowerCase()} · {doc.sender}</p>
          </div>
        </div>
        {open ? (
          <p className="pt-[13px] pr-[7px] text-[13px] font-semibold text-muted">Source open</p>
        ) : (
          <OutlineButton onClick={onOpen}>Read source</OutlineButton>
        )}
      </div>
      {open && doc.linkedDate && (
        <ArrowLink href={`/calendar?date=${doc.linkedDate}`} className="mt-[30px]">
          View on calendar
        </ArrowLink>
      )}
    </>
  );
}
