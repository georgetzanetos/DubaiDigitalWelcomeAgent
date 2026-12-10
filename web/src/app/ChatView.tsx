"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Copy } from "lucide-react";
import { Composer, type AttachActions } from "@/components/Composer";
import { DocReading } from "@/components/DocReading";
import { SourcePanel } from "@/components/SourcePanel";
import { ArrowLink, DocTile, OutlineButton } from "@/components/ui";
import { answer, answerAbout, replyFor } from "@/lib/assistant";
import {
  rememberPhoto,
  respond,
  stopReply,
  updateMessages,
  useConversation,
  type Attachment,
  type ChatReply,
} from "@/lib/conversation";
import { RESIDENT, SAMPLE_LETTER, TODAY, docMeta, getDoc, inSentence, upcoming, type SavedDoc } from "@/lib/data";
import { longDate, relativeDue } from "@/lib/dates";
import { saveSampleLetter, useTimeline } from "@/lib/timeline";

// A question passed in the address bar (?q=, from the vault) is asked once.
let lastQuery: string | undefined;

export function ChatView({ initialQuery }: { initialQuery?: string }) {
  const { session } = useConversation();
  // A new chat starts with a closed source panel and an empty box.
  return <Conversation key={session} initialQuery={initialQuery} />;
}

function Conversation({ initialQuery }: { initialQuery?: string }) {
  const { messages, docId } = useConversation();
  const { docs, saved } = useTimeline();
  // Set when the chat was started from a document's "Chat about this".
  const about = docId ? getDoc(docId, docs) : undefined;
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState<{ msgId: string; docId: string } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<HTMLInputElement>(null);
  const filesRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialQuery && initialQuery !== lastQuery) {
      lastQuery = initialQuery;
      respond({ text: initialQuery }, () => answer(initialQuery, docs));
    }
  }, [initialQuery, docs]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const pending = messages.some((m) => m.role === "assistant" && m.reply === null);
  // Once the person has said something, the greeting and suggestions make way for the chat.
  const started = messages.some((m) => m.role === "user");
  const shown = started ? messages.filter((m) => m.role === "user" || m.reply?.kind !== "welcome") : messages;

  const ask = (text: string) =>
    respond({ text }, () => (about ? answerAbout(about, text) : answer(text, docs)));

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    ask(text);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same file can be chosen again
    if (!file) return;
    let attachment: Attachment;
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      rememberPhoto(url);
      attachment = { kind: "image", url, name: file.name };
    } else {
      attachment = { kind: "file", name: file.name, size: file.size };
    }
    respond({ attachment }, () => ({ kind: "upload" }));
  };

  const trySample = () => respond({ attachment: { kind: "sample" } }, () => ({ kind: "reading" }));

  const confirmSave = (msgId: string, yes: boolean) => {
    updateMessages((m) =>
      m.map((msg) =>
        msg.id === msgId && msg.role === "assistant" ? { ...msg, reply: { kind: "reading", answered: true } } : msg,
      ),
    );
    const already = saved.docs.some((d) => d.id === SAMPLE_LETTER.id);
    respond({ text: yes ? "Yes, add it." : "Not now." }, (): ChatReply => {
      if (!yes) return { kind: "text", text: "Okay, I haven’t saved anything." };
      if (already) return { kind: "text", text: "It’s already in your timeline, so I left it as it is." };
      saveSampleLetter();
      return { kind: "saved" };
    });
  };

  const choose = (docId: string) => {
    const doc = getDoc(docId, docs);
    if (doc) respond({ text: `The ${doc.title.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}.` }, () => replyFor(doc, true));
  };

  const closePanel = useCallback(() => setOpen(null), []);
  const openDoc = open ? getDoc(open.docId, docs) : undefined;

  const actions = {
    camera: () => cameraRef.current?.click(),
    photos: () => photosRef.current?.click(),
    files: () => filesRef.current?.click(),
    sample: trySample,
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className={`mx-auto flex min-h-0 w-full max-w-[1212px] flex-1 gap-[30px] px-4 sm:px-8 ${
          openDoc ? "xl:grid xl:grid-cols-[minmax(0,1fr)_393px] xl:grid-rows-[minmax(0,1fr)] xl:py-6" : ""
        }`}
      >
        <section aria-label="Conversation" className="min-h-0 w-full flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[760px] pt-6 lg:pt-10">
            <ol className="space-y-[34px] pt-6 pb-8" aria-live="polite">
              {shown.map((msg) =>
                msg.role === "user" ? (
                  <li key={msg.id} className="flex flex-col items-end gap-2">
                    {msg.attachment && <AttachmentView attachment={msg.attachment} />}
                    {msg.text && (
                      <p className="max-w-[min(494px,85%)] rounded-[12px] bg-bubble px-[19px] py-[16px] text-[16px] leading-[1.4] font-semibold">
                        {msg.text}
                      </p>
                    )}
                  </li>
                ) : (
                  <li key={msg.id}>
                    <AssistantMessage
                      reply={msg.reply}
                      docs={docs}
                      actions={actions}
                      busy={pending}
                      started={started}
                      onAsk={ask}
                      sourceOpen={open?.msgId === msg.id}
                      onOpenSource={(docId) => setOpen({ msgId: msg.id, docId })}
                      onChoose={choose}
                      onConfirm={(yes) => confirmSave(msg.id, yes)}
                    />
                  </li>
                ),
              )}
            </ol>
            <div ref={endRef} />
          </div>
        </section>

        {openDoc && <SourcePanel doc={openDoc} onClose={closePanel} />}
      </div>

      <Composer
        draft={draft}
        onDraft={setDraft}
        onSend={send}
        pending={pending}
        onStop={stopReply}
        attach={actions}
        placeholder={about ? `Ask about this ${about.kind.toLowerCase()}…` : undefined}
        context={
          about && (
            <Link
              href={`/vault/${about.id}`}
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface py-1 pr-3.5 pl-1 text-[13px] font-semibold text-ink hover:border-ink/40"
            >
              <DocTile doc={about} size={26} />
              <span className="truncate">About: {about.title}</span>
            </Link>
          )
        }
      />

      {/* Camera opens the camera on phones; Photos the library; Files a picker. Nothing is uploaded. */}
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      <input ref={photosRef} type="file" accept="image/*" hidden onChange={onFile} />
      <input ref={filesRef} type="file" accept="application/pdf,image/*" hidden onChange={onFile} />
    </div>
  );
}

function AttachmentView({ attachment }: { attachment: Attachment }) {
  // A reopened chat: photos aren't kept in the chat history.
  if (attachment.kind === "image" && !attachment.url) {
    return (
      <p className="flex max-w-[85%] items-center gap-3 rounded-[12px] border border-line bg-surface px-4 py-3">
        <DocTile doc={{ kind: "Letter" }} size={36} />
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold">{attachment.name}</span>
          <span className="block text-[13px] text-muted">Photo not kept in chat history</span>
        </span>
      </p>
    );
  }
  if (attachment.kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a local photo shown from memory
      <img
        src={attachment.url}
        alt="Your photo of a document"
        className="max-h-[260px] max-w-[min(300px,85%)] rounded-[12px] border border-line object-contain"
      />
    );
  }
  if (attachment.kind === "file") {
    return (
      <p className="flex max-w-[85%] items-center gap-3 rounded-[12px] border border-line bg-surface px-4 py-3">
        <DocTile doc={{ kind: "Letter" }} size={36} />
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold">{attachment.name}</span>
          <span className="block text-[13px] text-muted">{formatSize(attachment.size)}</span>
        </span>
      </p>
    );
  }
  // The sample letter, drawn as a small page.
  return (
    <figure className="w-[min(300px,85%)] rounded-[12px] border border-line bg-surface p-5 text-[13px] leading-[1.5] shadow-[0_1px_0_rgba(15,47,43,0.04)]">
      <figcaption className="eyebrow text-[10px]">Sample letter · made up</figcaption>
      <p className="mt-3 text-[15px] font-semibold">{SAMPLE_LETTER.title}</p>
      <div className="mt-2 space-y-1.5 text-muted">
        {SAMPLE_LETTER.body.map((b, i) => (
          <p key={i}>{b.text}</p>
        ))}
      </div>
    </figure>
  );
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function AssistantMessage({
  reply,
  docs,
  actions,
  busy,
  started,
  onAsk,
  sourceOpen,
  onOpenSource,
  onChoose,
  onConfirm,
}: {
  reply: ChatReply | null;
  docs: SavedDoc[];
  actions: AttachActions;
  /** A reply is on its way, so suggestions wait. */
  busy: boolean;
  /** The person has said something, so the opening suggestions go. */
  started: boolean;
  onAsk: (text: string) => void;
  sourceOpen: boolean;
  onOpenSource: (docId: string) => void;
  onChoose: (docId: string) => void;
  onConfirm: (yes: boolean) => void;
}) {
  return (
    <article aria-label="Dubai Welcome">
      <div>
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
        ) : reply.kind === "welcome" ? (
          <Welcome />
        ) : reply.kind === "about" || reply.kind === "explain" || reply.kind === "steps" || reply.kind === "draft" ? (
          <AboutDoc reply={reply} doc={getDoc(reply.docId, docs)} busy={busy} started={started} onAsk={onAsk} />
        ) : reply.kind === "upload" ? (
          <>
            <p className="text-[17px] leading-relaxed">
              I can’t read documents in this preview yet. That needs the Welcome agent, which isn’t connected here.
              When it is, I’ll tell you what the letter is, whether you need to act, and by when.
            </p>
            <OutlineButton onClick={actions.sample} className="mt-5">
              See how with a sample letter
            </OutlineButton>
          </>
        ) : reply.kind === "reading" ? (
          <Reading answered={reply.answered} onConfirm={onConfirm} />
        ) : reply.kind === "saved" ? (
          <>
            <p className="text-[17px] leading-relaxed">
              Saved to your timeline: <strong>{longDate(SAMPLE_LETTER.linkedDate!)}</strong>, Emirates ID appointment at
              10:00. The letter is in your vault.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
              <ArrowLink href={`/calendar?date=${SAMPLE_LETTER.linkedDate}`}>View on calendar</ArrowLink>
              <ArrowLink href={`/vault/${SAMPLE_LETTER.id}`}>Open in vault</ArrowLink>
            </div>
          </>
        ) : reply.kind === "text" || reply.kind === "none" ? (
          <p className="text-[17px] leading-relaxed">{reply.text}</p>
        ) : reply.kind === "choose" ? (
          <>
            <p className="text-[17px] leading-relaxed">{reply.text}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              {reply.docIds.map((id) => {
                const doc = getDoc(id, docs)!;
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
          <>
            {reply.kind === "date" ? (
              <>
                <p className="text-[28px] leading-tight font-semibold sm:text-[34px]">{reply.headline}</p>
                <p className="mt-3 text-[16px] text-muted">{reply.detail}</p>
              </>
            ) : (
              <p className="text-[20px] leading-snug font-semibold sm:text-[22px]">{reply.headline}</p>
            )}
            <SourceCard
              doc={getDoc(reply.docId, docs)}
              open={sourceOpen}
              onOpen={() => onOpenSource(reply.docId)}
            />
          </>
        )}
      </div>
    </article>
  );
}

function Welcome() {
  const { events } = useTimeline();
  const next = upcoming(TODAY, events)[0];

  return (
    <>
      <p className="text-[22px] leading-snug font-semibold sm:text-[26px]">Hi {RESIDENT.firstName}.</p>
      {next && (
        <Link
          href={`/calendar?date=${next.date}`}
          className="group mt-5 flex items-center justify-between gap-4 rounded-[12px] bg-deep-teal px-5 py-4 text-warm-white"
        >
          <span>
            <span className="block text-[12px] font-semibold tracking-[0.12em] text-honey uppercase">
              Coming up · {relativeDue(TODAY, next.date)}
            </span>
            <span className="mt-1 block text-[17px] font-semibold group-hover:underline">{next.action}</span>
            <span className="mt-0.5 block text-[14px] text-linen">{longDate(next.date)}</span>
          </span>
          <ArrowRight size={18} strokeWidth={1.6} className="shrink-0" />
        </Link>
      )}
    </>
  );
}

/** The sample letter read in the agent's order, then the timeline question. */
function Reading({ answered, onConfirm }: { answered?: boolean; onConfirm: (yes: boolean) => void }) {
  return (
    <>
      <DocReading doc={SAMPLE_LETTER} />
      <p className="mt-6 text-[17px] font-semibold">Shall I add this to your timeline?</p>
      {!answered && (
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onConfirm(true)}
            className="inline-flex h-[44px] items-center rounded-[10px] bg-amber px-[17px] text-[15px] font-semibold text-dark-teal hover:bg-[#eaad6c]"
          >
            Yes, add it
          </button>
          <button
            type="button"
            onClick={() => onConfirm(false)}
            className="inline-flex h-[44px] items-center rounded-[10px] border border-line bg-surface px-[17px] text-[15px] font-semibold text-ink hover:border-ink/40"
          >
            Not now
          </button>
        </div>
      )}
    </>
  );
}

/** Replies in a chat about one document. */
function AboutDoc({
  reply,
  doc,
  busy,
  started,
  onAsk,
}: {
  reply: Extract<ChatReply, { kind: "about" | "explain" | "steps" | "draft" }>;
  doc: SavedDoc | undefined;
  busy: boolean;
  started: boolean;
  onAsk: (text: string) => void;
}) {
  if (!doc) return <p className="text-[17px] leading-relaxed">That document is no longer saved on this device.</p>;
  const kind = doc.kind.toLowerCase();

  if (reply.kind === "explain") return <DocReading doc={doc} />;

  if (reply.kind === "steps") {
    return (
      <>
        <p className="text-[17px] leading-relaxed">Here’s what the {kind} asks you to do:</p>
        <ol className="mt-3 list-decimal space-y-1.5 pl-6 text-[17px] leading-relaxed">
          {doc.reading.nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {doc.reading.draft && (
          <p className="mt-4 text-[15px] text-muted">I can also write a reply for you to check and send yourself.</p>
        )}
      </>
    );
  }

  if (reply.kind === "draft" && doc.reading.draft) return <DraftReply draft={doc.reading.draft} />;

  const suggestions = ["What do I need to do?", "Explain it simply", "By when?"];
  if (doc.reading.draft) suggestions.push("Write a reply");
  return (
    <>
      <p className="text-[22px] leading-snug font-semibold sm:text-[26px]">Let’s look at your {inSentence(doc.title)}.</p>
      <p className="mt-2 text-[17px] leading-relaxed">
        {doc.summary} Ask me anything about it, and I’ll answer from this {kind}.
      </p>
      <Link
        href={`/vault/${doc.id}`}
        className="mt-5 flex items-center gap-[14px] rounded-[12px] border border-line bg-surface p-[14px] hover:border-ink/40"
      >
        <DocTile doc={doc} size={36} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{doc.title}</span>
          <span className="block text-[13px] text-muted">{docMeta(doc)}</span>
        </span>
        <ArrowRight size={16} strokeWidth={1.6} className="shrink-0" />
      </Link>
      {!started && (
        <div className="mt-5 flex flex-wrap gap-2.5">
          {suggestions.map((text) => (
            <button
              key={text}
              type="button"
              disabled={busy}
              onClick={() => onAsk(text)}
              className="h-[40px] rounded-full border border-line bg-surface px-4 text-[14px] font-semibold text-ink hover:border-ink/40 disabled:opacity-50"
            >
              {text}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

/** A reply the resident can change, then copy and send themselves. */
function DraftReply({ draft }: { draft: { to: string; text: string } }) {
  const [text, setText] = useState(draft.text);
  const [status, setStatus] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  const copy = async () => {
    const copied = "Copied. Paste it into your email or message.";
    try {
      await navigator.clipboard.writeText(text);
      setStatus(copied);
    } catch {
      // Embedded frames often block the clipboard API; the older command still works in many.
      ref.current?.select();
      const done = document.execCommand("copy");
      setStatus(done ? copied : "This browser won’t copy from here. The text is selected, so copy it yourself.");
    }
  };

  return (
    <>
      <p className="text-[17px] leading-relaxed">
        Here’s a short reply to {draft.to}. Change anything you like, then send it yourself. I never send anything for
        you.
      </p>
      {/\[[^\]]+\]/.test(draft.text) && (
        <p className="mt-2 text-[15px] text-muted">Fill in the part in square brackets first.</p>
      )}
      <label htmlFor={id} className="sr-only">
        Reply to {draft.to}
      </label>
      <textarea
        ref={ref}
        id={id}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setStatus("");
        }}
        rows={7}
        className="mt-4 w-full resize-y rounded-[12px] border border-line bg-surface p-4 text-[16px] leading-[1.55] text-ink outline-none focus:border-ink/40"
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-[44px] items-center gap-2 rounded-[10px] bg-amber px-[17px] text-[15px] font-semibold text-dark-teal hover:bg-[#eaad6c]"
        >
          <Copy size={16} strokeWidth={1.7} /> Copy reply
        </button>
        <p role="status" className="text-[13px] text-muted">
          {status}
        </p>
      </div>
    </>
  );
}

function SourceCard({ doc, open, onOpen }: { doc: SavedDoc | undefined; open: boolean; onOpen: () => void }) {
  if (!doc) return null;
  return (
    <>
      <div className="mt-7 flex flex-wrap items-start justify-between gap-4 rounded-[12px] border border-line bg-surface px-[15px] py-[19px]">
        <div className="flex items-start gap-[14px]">
          <DocTile doc={doc} />
          <div className="pt-[1px]">
            <p className="text-[16px] font-semibold">{doc.title}</p>
            <p className="mt-1 text-[13px] text-muted">
              Saved {doc.kind.toLowerCase()} · {doc.sender}
            </p>
          </div>
        </div>
        {open ? (
          <p className="pt-[13px] pr-[7px] text-[13px] font-semibold text-muted">Source open</p>
        ) : (
          <OutlineButton onClick={onOpen}>Read source</OutlineButton>
        )}
      </div>
      {open && doc.linkedDate && (
        <ArrowLink href={`/calendar?date=${doc.linkedDate}`} className="mt-[26px]">
          View on calendar
        </ArrowLink>
      )}
    </>
  );
}
