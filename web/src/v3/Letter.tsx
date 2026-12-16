"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronLeft, Copy, Maximize2 } from "lucide-react";
import {
  LETTER_BY_ID,
  NEED_LABEL,
  PEOPLE,
  TODAY,
  byDate,
  isDone,
  names,
  type ReadingLine,
} from "./data";
import { long, relative, short } from "./dates";
import { useDone, useSteps } from "./store";
import { Help } from "./Help";
import { Paper, quoteFor } from "./Paper";
import { Initials, Mark } from "./ui";

/**
 * One letter, read for the family: the plain reading on the left, the letter
 * itself on the right. Point at a line of the reading and the highlighter
 * sweeps over the words of the letter it comes from.
 */
export function LetterView({ id }: { id: string }) {
  const letter = LETTER_BY_ID[id];
  const done = useDone();
  const plan = useSteps();
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const lines: [string, ReadingLine][] = [
    ["what", letter.reading.what],
    ["matters", letter.reading.matters],
    ["by", letter.reading.by],
    ["if", letter.reading.ifNothing],
    ...letter.reading.steps.map((line, i): [string, ReadingLine] => [`step-${i}`, line]),
  ];
  const keyOf = Object.fromEntries(lines.map(([lineId, line]) => [lineId, line.key ?? null]));
  const activeLine = hovered ?? pinned;
  const active = activeLine ? keyOf[activeLine] : null;
  const pinnedKey = pinned ? keyOf[pinned] : null;

  const needLabel = NEED_LABEL[letter.need];
  const matters = letter.reading.matters.text.startsWith(`${needLabel}.`)
    ? letter.reading.matters.text.slice(needLabel.length + 1).trim()
    : letter.reading.matters.text;

  const steps = plan.filter((s) => s.source.type === "letter" && s.source.letter === letter.id).sort(byDate);

  function line(lineId: string, item: ReadingLine, extra = "", lead?: ReactNode, text = item.text) {
    const key = item.key;
    const isPinned = pinned === lineId;
    return (
      <div
        className={`v3-rline ${extra}`}
        data-active={activeLine === lineId ? "" : undefined}
        onPointerEnter={(e) => {
          if (key && e.pointerType === "mouse") setHovered(lineId);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setHovered(null);
        }}
      >
        <span>
          {lead}
          {text}
        </span>
        {key && (
          <button
            type="button"
            className="v3-key"
            data-active={activeLine === lineId ? "" : undefined}
            aria-pressed={isPinned}
            aria-label={`Show where the letter says this, line ${key}`}
            onClick={() => setPinned(isPinned ? null : lineId)}
          >
            {key}
          </button>
        )}
        {key && isPinned && (
          <p className="v3-rline-quote">
            <span className="text-muted">The letter says: </span>
            <span className="v3-q" data-active="">
              “{quoteFor(letter, key)}”
            </span>
          </p>
        )}
      </div>
    );
  }

  async function copyDraft() {
    if (!letter.draft) return;
    try {
      await navigator.clipboard.writeText(letter.draft.body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="v3-letter" aria-labelledby="letter-title">
      <Link href="/v3/letters" className="v3-back">
        <ChevronLeft size={16} strokeWidth={2.2} aria-hidden />
        Letters
      </Link>

      <header className="mt-3">
        <h1 id="letter-title" className="v3-h1">
          {letter.title}
        </h1>
        <p className="v3-letter-meta">
          <span>From {letter.from}</span>
          <span className="inline-flex items-center gap-2">
            For <Initials ids={letter.for} />
            <span aria-hidden>{names(letter.for)}</span>
          </span>
          <span>Received {long(letter.received)}</span>
        </p>
      </header>

      <div className="v3-letter-cols">
        <section aria-labelledby="reading-title" className="min-w-0">
          <div className="flex items-center gap-3">
            <h2 id="reading-title" className="v3-h2">
              What it says, in plain words
            </h2>
            <Help label="How to read this">
              Each line has a small letter, A or B, for the part of the letter it comes from. Point at a line, or tap its
              letter, to see those words.
            </Help>
          </div>

          <dl className="v3-reading mt-6">
            <dt>What it is</dt>
            <dd>{line("what", letter.reading.what)}</dd>

            <dt>Does it need you</dt>
            <dd>
              {line(
                "matters",
                letter.reading.matters,
                "",
                <b className="v3-need" data-need={letter.need}>
                  {needLabel}.{" "}
                </b>,
                matters,
              )}
            </dd>

            <dt>By when</dt>
            <dd>{line("by", letter.reading.by)}</dd>

            {letter.reading.worked && (
              <>
                <dt>Worked out from the letter</dt>
                <dd>
                  <p className="v3-rline">
                    <span>{letter.reading.worked}</span>
                  </p>
                </dd>
              </>
            )}

            <dt>If nothing is done</dt>
            <dd>{line("if", letter.reading.ifNothing)}</dd>

            <dt>What to do</dt>
            <dd>
              <ol className="v3-steps">
                {letter.reading.steps.map((item, i) => (
                  <li key={i}>{line(`step-${i}`, item)}</li>
                ))}
              </ol>
            </dd>
          </dl>

          {steps.length > 0 && (
            <section aria-labelledby="plan-title" className="mt-10">
              <h2 id="plan-title" className="v3-h2">
                In your plan
              </h2>
              <ul className="mt-3 border-t border-line">
                {steps.map((s) => {
                  const finished = isDone(s, done);
                  return (
                    <li key={s.id} className="border-b border-line">
                      <Link href={`/v3/plan#${s.id}`} className="v3-planrow">
                        <Mark kind={s.kind} done={finished} />
                        <span className="min-w-0">
                          <span className={`block font-semibold ${finished ? "text-muted line-through" : ""}`}>
                            {s.title}
                          </span>
                          <span className="block text-[13px] text-muted">
                            {short(s.date)}
                            {s.end ? ` to ${short(s.end)}` : ""}
                            {!finished && !s.end ? `, ${relative(TODAY, s.date)}` : ""}
                          </span>
                        </span>
                        <span className="flex items-center gap-2">
                          <Initials ids={s.who} />
                          <ArrowUpRight size={15} className="text-muted" aria-hidden />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {letter.draft && (
            <section aria-labelledby="draft-title" className="mt-10">
              <div className="flex items-center gap-3">
                <h2 id="draft-title" className="v3-h2">
                  A reply, ready for {PEOPLE[letter.draft.who].name} to send
                </h2>
                <Help label="About the reply">
                  Nothing is sent for you. Copy it, change what you like, and send it from your own email.
                </Help>
              </div>
              <div className="v3-draft" aria-label={`Draft reply to ${letter.draft.to}`}>
                {letter.draft.body}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <button type="button" className="v3-btn v3-btn-quiet" onClick={copyDraft}>
                  {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
                  {copied ? "Copied" : "Copy the reply"}
                </button>
                <span role="status" className="sr-only">
                  {copied ? "Reply copied" : ""}
                </span>
              </div>
            </section>
          )}
        </section>

        <section className="v3-letter-paper min-w-0" aria-labelledby="paper-title">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 id="paper-title" className="text-[13px] font-bold text-muted">
              The letter, as it arrived
            </h2>
            <Link href={`/v3/letters/${letter.id}/original`} className="v3-link inline-flex items-center gap-1.5 text-[13px] font-semibold">
              <Maximize2 size={13} aria-hidden />
              Full size
            </Link>
          </div>
          <Paper letter={letter} active={active} />
          <p className="sr-only" aria-live="polite">
            {pinnedKey ? `The letter says: ${quoteFor(letter, pinnedKey)}` : ""}
          </p>
        </section>
      </div>
    </article>
  );
}
