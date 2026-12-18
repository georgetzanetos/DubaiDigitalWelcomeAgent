"use client";

import { Fragment, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check, FileText, Image as ImageIcon, MessageCircle, ShieldExclamationPoint, X } from "lucide-react";
import { Composer } from "@/components/Composer";
import { ArrowLink, OutlineButton } from "@/components/ui";
import {
  ARRIVAL,
  CHAT,
  CHECKED,
  FAMILY,
  KIND_LABEL,
  LETTER_BY_ID,
  SAMPLE_LETTER,
  SAMPLE_STEP,
  STEP_BY_ID,
  TODAY,
  isDone,
  type ChatBlock,
  type ChatMessage,
  type Letter,
  type Step,
} from "./data";
import { daysBetween, dayMonth, full, long, relative, short, type Day } from "./dates";
import { answer, upcoming, type Context, type Reply } from "./assistant";
import { MAIN, messagesOf, send, setReply, stopReply, useChats, clearChats, type Attachment, type Msg } from "./chats";
import { check, defang, type Part } from "./scam";
import { Help } from "./Help";
import { SourceLine, whenText } from "./Planner";
import {
  addChecked,
  addRentCheck,
  addSample,
  currentBrief,
  forgetEverything,
  setBrief,
  setDone,
  useBrief,
  useChecked,
  useDone,
  useLetters,
  useSteps,
  type Channel,
} from "./store";
import { plan, rentCheck } from "./homes/engine";
import { RentVerdict } from "./Compare";
import { Initials, Mark } from "./ui";

const NADIA = FAMILY.find((p) => p.id === "nadia")!;

/** The chat: one continuous thread with Dubai Welcome, here and on WhatsApp, or a chat started in the app. */
export function ChatView() {
  const chats = useChats();
  const steps = useSteps();
  const letters = useLetters();
  const done = useDone();
  const brief = useBrief();
  const [draft, setDraft] = useState("");
  const [viaWhatsApp, setViaWhatsApp] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<HTMLInputElement>(null);
  const filesRef = useRef<HTMLInputElement>(null);

  const thread = chats.open;
  const isMain = thread === MAIN;
  const messages = messagesOf(chats, thread);
  const title = isMain ? "Dubai Welcome" : (chats.threads.find((t) => t.id === thread)?.title ?? "New chat");
  const pending = messages.some((m) => m.role === "assistant" && m.reply === null);
  const ctx: Context = { steps, letters, done, brief };
  const empty = !isMain && messages.length === 0;

  // Open on the latest message, and follow new ones and replies as they arrive.
  const opened = useRef<string | null>(null);
  useEffect(() => {
    const first = opened.current !== thread;
    opened.current = thread;
    endRef.current?.scrollIntoView({ block: "end", behavior: first ? "auto" : "smooth" });
  }, [messages, thread]);

  // A chat started in the app opens ready to type in.
  useEffect(() => {
    if (!isMain) document.getElementById("ask")?.focus();
  }, [thread, isMain]);

  const channel = (): Channel => {
    const c: Channel = viaWhatsApp ? "whatsapp" : "app";
    setViaWhatsApp(false);
    return c;
  };

  /** What the reply is once its moment comes; a scam check is kept so Scam check and Today list it. */
  const replyTo = (text: string, c: Channel) => (): Reply => {
    const intent = answer(text, ctx);
    if (intent.kind === "check") return { kind: "scam", checkId: addChecked(intent.text, c), text: intent.text };
    if (intent.kind === "rent-check") {
      const result = rentCheck(intent.area, intent.size, intent.rent);
      addRentCheck(result, c);
      return { kind: "rent", result };
    }
    if (intent.kind === "brief") {
      const next = { ...currentBrief(), ...intent.changes };
      if (intent.changed.length) setBrief(next);
      const options = plan(next).options.map((o) => ({
        id: o.id,
        name: o.name,
        rent: o.rent,
        commute: o.commute,
        schools: o.schools.map((s) => (s.matches[0] ? `${s.child}: ${s.matches[0].name}, ${s.matches[0].rating}` : `${s.child}: no school on file fits`)),
      }));
      return { kind: "areas", changed: intent.changed, options };
    }
    return intent;
  };

  const ask = (text: string) => {
    const c = channel();
    send({ text }, c, replyTo(text, c));
  };

  const onSend = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    ask(text);
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const attachment: Attachment = file.type.startsWith("image/")
      ? { kind: "image", url: URL.createObjectURL(file), name: file.name }
      : { kind: "file", name: file.name, size: file.size };
    send({ attachment }, channel(), () => ({ kind: "upload" }));
  };

  const trySample = () => send({ attachment: { kind: "sample" } }, channel(), () => ({ kind: "sample" }));

  /** A yes or no to a question in the chat, sent as the family's answer. */
  const reply = (msg: Msg, yes: boolean) => {
    if (msg.role !== "assistant" || !msg.reply) return;
    const r = msg.reply;
    const c = channel();
    if (r.kind === "ask-done") {
      setReply(thread, msg.id, { ...r, answer: yes ? "yes" : "no" });
      send({ text: yes ? "Yes" : "No" }, c, () => {
        if (!yes) return { kind: "text", text: "Okay, I left it open." };
        setDone(r.id, true);
        const next = upcoming({ ...ctx, done: new Set([...done, r.id]) }, 1)[0];
        return { kind: "done", id: r.id, next: next?.id };
      });
    } else if (r.kind === "sample") {
      setReply(thread, msg.id, { ...r, answer: yes ? "yes" : "no" });
      send({ text: yes ? "Yes, add it" : "Not now" }, c, () => {
        if (!yes) return { kind: "text", text: "Okay, I haven’t saved anything." };
        if (steps.some((s) => s.id === SAMPLE_STEP.id)) return { kind: "text", text: "It’s already in your plan, so I left it as it is." };
        addSample();
        return { kind: "sample-saved" };
      });
    } else if (r.kind === "ask-forget") {
      setReply(thread, msg.id, { ...r, answer: yes ? "yes" : "no" });
      if (!yes) {
        send({ text: "Cancel" }, c, () => ({ kind: "text", text: "Okay, nothing changed." }));
        return;
      }
      forgetEverything();
      clearChats();
    }
  };

  const actions = {
    camera: () => cameraRef.current?.click(),
    photos: () => photosRef.current?.click(),
    files: () => filesRef.current?.click(),
    sample: trySample,
    whatsapp: () => setViaWhatsApp(true),
  };

  return (
    <div className="v3-chat" data-empty={empty ? "" : undefined}>
      <header className="v3-chat-head">
        <h1 className="truncate text-[20px] font-semibold">{title}</h1>
        {isMain ? (
          <Help label="About this chat">
            One chat with Dubai Welcome, here and on WhatsApp. What you send in either place is saved, and dates go into
            your plan.
          </Help>
        ) : (
          <Help label="About this chat">
            A separate chat in the app, kept under Chat in the menu. It doesn&rsquo;t show on WhatsApp. What it saves still
            goes into your plan.
          </Help>
        )}
      </header>

      <div className="v3-chat-feed" aria-live="polite">
        {empty ? (
          <p className="v3-start-title">Hi {NADIA.name}, what do you want to ask?</p>
        ) : (
          <ol className="grid gap-[26px] pb-6">
            {isMain && <Record />}
            {withDays(messages).map(({ day, msg }) => (
              <Fragment key={msg.id}>
                {day && <DaySep day={day} />}
                {msg.role === "user" ? (
                  <UserBubble channel={msg.channel} time={msg.time}>
                    {msg.attachment && <AttachmentView attachment={msg.attachment} />}
                    {msg.text && <p className="v3-bubble">{msg.text}</p>}
                  </UserBubble>
                ) : (
                  <BotMessage time={msg.time} channel={msg.channel}>
                    <AnswerView reply={msg.reply} onAsk={ask} onAnswer={(yes) => reply(msg, yes)} onSample={trySample} />
                  </BotMessage>
                )}
              </Fragment>
            ))}
          </ol>
        )}
        <div ref={endRef} />
      </div>

      <div className="v3-chat-box">
        <Composer
          draft={draft}
          onDraft={setDraft}
          onSend={onSend}
          pending={pending}
          onStop={stopReply}
          attach={actions}
          placeholder="Ask about a letter or your move…"
          context={
            viaWhatsApp && (
              <button type="button" className="v3-pill" onClick={() => setViaWhatsApp(false)}>
                <MessageCircle size={14} aria-hidden />
                Sending as WhatsApp
                <X size={14} aria-label="Cancel" />
              </button>
            )
          }
        />
      </div>

      {/* A new chat: the box sits in the middle, with ideas under it. */}
      {empty && (
        <div className="v3-start-ideas">
          <Suggestions onAsk={ask} />
        </div>
      )}

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      <input ref={photosRef} type="file" accept="image/*" hidden onChange={onFile} />
      <input ref={filesRef} type="file" accept="application/pdf,image/*" hidden onChange={onFile} />
    </div>
  );
}

/** Messages with a date line wherever the day changes, as in WhatsApp. */
function withDays(messages: Msg[]): { day?: Day; msg: Msg }[] {
  const lastRecordDay = CHAT.at(-1)?.day;
  return messages.map((msg, i) => {
    const before = i === 0 ? lastRecordDay : messages[i - 1].day;
    return { day: msg.day !== before ? msg.day : undefined, msg };
  });
}

function DaySep({ day }: { day: Day }) {
  return (
    <li className="v3-chat-day">
      <span>{day === TODAY ? "Today" : full(day)}</span>
    </li>
  );
}

function Via({ channel, time }: { channel: Channel; time: string }) {
  return (
    <span className="v3-via">
      {time}
      {channel === "whatsapp" && (
        <>
          <span aria-hidden>·</span>
          <MessageCircle size={12} strokeWidth={2.2} aria-hidden />
          WhatsApp
        </>
      )}
    </span>
  );
}

function UserBubble({ channel, time, children }: { channel: Channel; time: string; children: ReactNode }) {
  return (
    <li className="flex flex-col items-end gap-1.5">
      {children}
      <Via channel={channel} time={time} />
    </li>
  );
}

function BotMessage({ channel, time, children }: { channel: Channel; time: string; children: ReactNode }) {
  return (
    <li>
      <article aria-label="Dubai Welcome" className="grid max-w-[640px] gap-1.5">
        {children}
        <Via channel={channel} time={time} />
      </article>
    </li>
  );
}

function AttachmentView({ attachment }: { attachment: Attachment }) {
  if (attachment.kind === "image" && attachment.url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={attachment.url} alt={attachment.name} className="max-h-[260px] max-w-[min(320px,80%)] rounded-[12px] object-cover" />;
  }
  const text =
    attachment.kind === "sample" ? `Sample letter: ${SAMPLE_LETTER.title}` : attachment.kind === "image" ? "Photo of a letter" : attachment.name;
  const Icon = attachment.kind === "image" ? ImageIcon : FileText;
  return (
    <p className="v3-attach">
      <Icon size={16} strokeWidth={1.7} aria-hidden />
      {text}
    </p>
  );
}

/* --------------------------------------------------------- Start screen */

/** The next step, as the "Coming up" card on the original chat's start screen. */
export function ComingUp({ step }: { step: Step }) {
  return (
    <Link href={`/v3/plan#${step.id}`} className="v3-coming group">
      <span>
        <span className="v3-coming-label">
          Coming up · {step.kind === "window" && step.end ? `by ${short(step.end)}` : relative(TODAY, step.date)}
        </span>
        <span className="mt-1 block text-[17px] font-semibold group-hover:underline">{step.title}</span>
        <span className="mt-0.5 block text-[14px] text-linen">{whenText(step)}</span>
      </span>
      <ArrowRight size={18} strokeWidth={1.6} className="shrink-0" aria-hidden />
    </Link>
  );
}

function Suggestions({ onAsk }: { onAsk: (text: string) => void }) {
  const ideas = ["What’s next?", "Where should we live?", "Is 150k fair for a 3-bed villa in Mirdif?"];
  return (
    <div className="flex flex-wrap gap-2">
      {ideas.map((idea) => (
        <button key={idea} type="button" className="v3-pill" onClick={() => onAsk(idea)}>
          {idea}
        </button>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------- Replies */

function AnswerView({
  reply,
  onAsk,
  onAnswer,
  onSample,
}: {
  reply: Reply | null;
  onAsk: (text: string) => void;
  onAnswer: (yes: boolean) => void;
  onSample: () => void;
}) {
  const steps = useSteps();
  const done = useDone();
  if (reply === null) {
    return (
      <p className="flex gap-1.5 py-3" aria-label="Dubai Welcome is looking">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </p>
    );
  }
  switch (reply.kind) {
    case "text":
      return <p className="v3-say">{reply.text}</p>;

    case "help":
      return (
        <>
          <p className="v3-say">I can help with your plan, your letters, and messages you’re not sure about.</p>
          <Suggestions onAsk={onAsk} />
        </>
      );

    case "steps":
      return (
        <>
          <p className="v3-say">{reply.text}</p>
          <StepList ids={reply.ids} />
        </>
      );

    case "date": {
      const step = STEP_BY_ID[reply.id];
      const finished = isDone(step, done);
      return (
        <>
          <p className="text-[28px] leading-tight font-semibold sm:text-[32px]">
            {step.kind === "window" && step.end ? `${short(step.date)} to ${short(step.end)}` : long(step.date)}
          </p>
          <p className="v3-say">
            {step.title}
            {finished ? ". Done." : step.kind === "window" ? "." : `, ${relative(TODAY, step.date)}.`}
          </p>
          <p className="text-[15px] leading-relaxed">
            <SourceLine step={step} />
          </p>
          <ArrowLink href={`/v3/plan#${step.id}`} className="mt-1">
            In your move plan
          </ArrowLink>
        </>
      );
    }

    case "letter":
      return <LetterCard letter={LETTER_BY_ID[reply.id]} />;

    case "ask-done": {
      const step = STEP_BY_ID[reply.id];
      return (
        <>
          <p className="v3-say">
            Mark <b>{step.title}</b> as done?
          </p>
          <YesNo answer={reply.answer} yes="Yes" no="No" onAnswer={onAnswer} />
        </>
      );
    }

    case "done": {
      const step = STEP_BY_ID[reply.id];
      const next = reply.next ? STEP_BY_ID[reply.next] : undefined;
      return (
        <>
          <p className="v3-say inline-flex items-center gap-2">
            <Check size={18} aria-hidden /> Done: {step.short}.
          </p>
          {next && (
            <p className="v3-say">
              Next: <b>{next.title}</b>, {next.kind === "window" && next.end ? `by ${short(next.end)}` : relative(TODAY, next.date)}.
            </p>
          )}
        </>
      );
    }

    case "scam":
      return <ScamCard checkId={reply.checkId} text={reply.text} />;

    case "upload":
      return (
        <>
          <p className="v3-say">
            I can’t read documents in this demo yet. When the agent is connected, I’ll tell you what a letter is, whether
            you need to act, and by when.
          </p>
          <OutlineButton onClick={onSample} className="mt-2 w-fit">
            Try the sample letter
          </OutlineButton>
        </>
      );

    case "sample":
      return (
        <>
          <LetterCard letter={SAMPLE_LETTER} />
          <p className="v3-say">Shall I add this to your plan?</p>
          <YesNo answer={reply.answer} yes="Yes, add it" no="Not now" onAnswer={onAnswer} />
        </>
      );

    case "sample-saved": {
      const step = steps.find((s) => s.id === SAMPLE_STEP.id) ?? SAMPLE_STEP;
      return (
        <>
          <p className="v3-say">
            Added to your plan: <b>{step.short}</b>, {long(step.date)}.
          </p>
          <div className="flex flex-wrap gap-x-7 gap-y-2">
            <ArrowLink href={`/v3/calendar#${step.id}`}>See it on the calendar</ArrowLink>
            <ArrowLink href={`/v3/letters/${SAMPLE_LETTER.id}`}>Open the letter</ArrowLink>
          </div>
        </>
      );
    }

    case "rent":
      return (
        <>
          <RentVerdict result={reply.result} />
          <ArrowLink href="/v3/home-and-school#rent-title" className="mt-1">
            Saved in Home and school
          </ArrowLink>
        </>
      );

    case "areas":
      return (
        <>
          {reply.changed.length > 0 && <p className="v3-say">Updated your brief: {reply.changed.join(", ")}.</p>}
          {reply.options.length === 0 ? (
            <p className="v3-say">No area fits all of this yet. Try a higher budget, fewer bedrooms or a longer drive.</p>
          ) : (
            <>
              <p className="v3-say">The areas that fit best:</p>
              <ol className="v3-chatcard grid gap-3">
                {reply.options.map((o, i) => (
                  <li key={o.id}>
                    <p className="font-semibold">
                      {i + 1}. {o.name}
                      <span className="font-normal text-muted">
                        {" "}
                        · about AED {o.rent.toLocaleString("en")} a year{o.commute != null ? ` · ${o.commute} min to work` : ""}
                      </span>
                    </p>
                    {o.schools.map((s) => (
                      <p key={s} className="text-[14px] text-muted">
                        {s}
                      </p>
                    ))}
                  </li>
                ))}
              </ol>
            </>
          )}
          <ArrowLink href="/v3/home-and-school" className="mt-1">
            Compare them in Home and school
          </ArrowLink>
        </>
      );

    case "ask-forget":
      return (
        <>
          <p className="v3-say">Shall I empty your plan? This cannot be undone.</p>
          <YesNo answer={reply.answer} yes="Yes, empty it" no="Cancel" onAnswer={onAnswer} danger />
        </>
      );
  }
}

function YesNo({
  answer: given,
  yes,
  no,
  onAnswer,
  danger = false,
}: {
  answer?: "yes" | "no";
  yes: string;
  no: string;
  onAnswer: (yes: boolean) => void;
  danger?: boolean;
}) {
  if (given) return null;
  return (
    <div className="mt-1 flex flex-wrap gap-2">
      <button type="button" className={`v3-btn ${danger ? "v3-btn-danger" : "v3-btn-primary"}`} onClick={() => onAnswer(true)}>
        {yes}
      </button>
      <button type="button" className="v3-btn v3-btn-quiet" onClick={() => onAnswer(false)}>
        {no}
      </button>
    </div>
  );
}

function StepList({ ids }: { ids: string[] }) {
  const done = useDone();
  return (
    <ul className="v3-chatcard grid gap-2">
      {ids.map((id) => {
        const step = STEP_BY_ID[id];
        if (!step) return null;
        return (
          <li key={id}>
            <Link href={`/v3/plan#${id}`} className="grid grid-cols-[12px_minmax(0,1fr)_auto] items-baseline gap-x-2.5 hover:underline">
              <Mark kind={step.kind} done={isDone(step, done)} />
              <span className="min-w-0">
                <span className="sr-only">{KIND_LABEL[step.kind]}: </span>
                <span className="font-semibold">{step.short}</span>{" "}
                <span className="whitespace-nowrap text-muted">
                  {step.end ? `${dayMonth(step.date)} to ${dayMonth(step.end)}` : short(step.date)}
                </span>
              </span>
              <Initials ids={step.who} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function LetterCard({ letter }: { letter: Letter }) {
  return (
    <div className="v3-chatcard">
      <p className="font-semibold">{letter.title}</p>
      <dl className="mt-2 grid gap-1.5 text-[15px]">
        <div>
          <dt className="inline font-semibold">What it is: </dt>
          <dd className="inline">{letter.reading.what.text}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">By when: </dt>
          <dd className="inline">{letter.reading.by.text}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">Do next: </dt>
          <dd className="inline">{letter.reading.steps.map((s) => s.text).join(" ")}</dd>
        </div>
      </dl>
      <ArrowLink href={`/v3/letters/${letter.id}`} className="mt-2">
        Open the letter
      </ArrowLink>
    </div>
  );
}

function Parts({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((part, i) =>
        typeof part === "string" ? (
          <Fragment key={i}>{part}</Fragment>
        ) : (
          <bdi key={i} className="v3-code" dir="ltr">
            {part.code}
          </bdi>
        ),
      )}
    </>
  );
}

function Verdict({ text, href }: { text: string; href: string }) {
  const verdict = check(text);
  const lang = verdict.lang;
  return (
    <div className="v3-chatcard" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <p className="flex items-center gap-2 text-[17px] font-semibold text-danger">
        <ShieldExclamationPoint size={20} aria-hidden />
        {verdict.headline[lang]}
      </p>
      {verdict.signs.length > 0 && (
        <ul className="mt-2 grid list-disc gap-1 ps-5 text-[15px]">
          {verdict.signs.map((sign) => (
            <li key={sign.key}>
              <Parts parts={sign.text[lang]} />
            </li>
          ))}
        </ul>
      )}
      <ol className="mt-3 grid list-decimal gap-1 ps-5 text-[15px] font-semibold">
        {verdict.steps[lang].map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <ArrowLink href={href} className="mt-2" lang="en" dir="ltr">
        Open in Scam check
      </ArrowLink>
    </div>
  );
}

function ScamCard({ checkId, text }: { checkId: string; text: string }) {
  const checked = useChecked();
  const kept = checked.some((m) => m.id === checkId);
  return <Verdict text={text} href={kept ? `/v3/scam-check#${checkId}` : "/v3/scam-check"} />;
}

/* ------------------------------------------- The WhatsApp record (data.ts) */

/** The family's WhatsApp conversation before today: the start of the main thread. */
function Record() {
  return (
    <>
      {CHAT.map((message, i) => (
        <Fragment key={message.id}>
          {(i === 0 || CHAT[i - 1].day !== message.day) && <DaySep day={message.day} />}
          <RecordMessage message={message} />
        </Fragment>
      ))}
    </>
  );
}

function RecordMessage({ message }: { message: ChatMessage }) {
  const lang = message.lang ?? "en";
  if (message.from === "nadia") {
    return (
      <UserBubble channel="whatsapp" time={message.time}>
        {message.blocks.map((block, i) =>
          block.type === "attachment" ? (
            <p key={i} className="v3-attach">
              <ImageIcon size={16} strokeWidth={1.7} aria-hidden />
              {block.text}
            </p>
          ) : block.type === "check" ? (
            <RecordBlock key={i} block={block} />
          ) : block.type === "p" ? (
            <p key={i} className="v3-bubble" lang={lang} dir={lang === "ar" ? "rtl" : undefined}>
              {block.text}
            </p>
          ) : null,
        )}
      </UserBubble>
    );
  }
  return (
    <BotMessage channel="whatsapp" time={message.time}>
      <div className="grid gap-2" lang={lang} dir={lang === "ar" ? "rtl" : undefined}>
        {message.blocks.map((block, i) => (
          <RecordBlock key={i} block={block} />
        ))}
      </div>
    </BotMessage>
  );
}

function RecordBlock({ block }: { block: ChatBlock }) {
  switch (block.type) {
    case "p":
      return <p className="v3-say">{block.text}</p>;
    case "attachment":
      return (
        <p className="v3-attach">
          <ImageIcon size={16} strokeWidth={1.7} aria-hidden />
          {block.text}
        </p>
      );
    case "reading":
      return <LetterCard letter={LETTER_BY_ID[block.letter]} />;
    case "saved":
      return (
        <div>
          <p className="mb-2 font-semibold">Saved to your plan</p>
          <StepList ids={block.steps} />
        </div>
      );
    case "check": {
      const message = CHECKED.find((m) => m.id === block.message)!;
      return (
        <blockquote className="v3-forward max-w-[min(494px,85%)]" lang={message.lang} dir={message.lang === "ar" ? "rtl" : "ltr"}>
          {defang(message.text)}
        </blockquote>
      );
    }
    case "verdict": {
      const message = CHECKED.find((m) => m.id === block.message)!;
      return <Verdict text={message.text} href={`/v3/scam-check#${message.id}`} />;
    }
  }
}

/** Days until the family lands, for Today. */
export function daysToLanding(): number {
  return daysBetween(TODAY, ARRIVAL);
}
