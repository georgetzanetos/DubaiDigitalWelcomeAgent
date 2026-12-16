"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import {
  ARRIVAL,
  FAMILY,
  KIND_LABEL,
  LETTER_BY_ID,
  TODAY,
  byDate,
  isDone,
  names,
  nextStep,
  type PersonId,
  type Step,
} from "./data";
import { dayMonth, daysBetween, full, long, relative, short } from "./dates";
import { setDone, useDone, useSteps } from "./store";
import { Mark } from "./ui";

const HUMANS = FAMILY.filter((p) => p.id !== "bo").map((p) => p.id);
const PROPER = /^(Nadia|Tom|Lea|Sam|Bo|Emirates|Ejari|DEWA)\b/;

function who(ids: PersonId[]): string {
  if (ids.length === HUMANS.length && HUMANS.every((id) => ids.includes(id))) return "The family";
  return names(ids);
}

/** "Tom: return the signed offer letter", or the title as it is when it starts with a name. */
function sentence(step: Step) {
  if (PROPER.test(step.title)) return { lead: null, rest: step.title };
  return { lead: `${who(step.who)}:`, rest: step.title.charAt(0).toLowerCase() + step.title.slice(1) };
}

const FROM: Record<Step["source"]["type"], string> = {
  letter: "set by the letter",
  rule: "from a rule",
  booking: "already booked",
  suggestion: "you can move it",
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Today's date, and how long until the family lands. */
function Countdown() {
  const days = daysBetween(TODAY, ARRIVAL);
  return (
    <p className="v3-countdown">
      <span>{full(TODAY)}</span>
      {days > 0 && (
        <>
          <span aria-hidden>·</span>
          <b>Lands in {days} days</b>
        </>
      )}
    </p>
  );
}

/** The one thing to do next, as a sentence, with the date and where it comes from. */
export function NextStep() {
  const done = useDone();
  const steps = useSteps();
  const [undo, setUndo] = useState<Step | null>(null);
  const step = nextStep(done, TODAY, steps);

  if (!step) {
    return (
      <>
        <Countdown />
        <section className="v3-next">
          <h2 className="v3-next-title">Nothing is open from today on.</h2>
        </section>
      </>
    );
  }

  const { lead, rest } = sentence(step);
  const letter = step.source.type === "letter" ? LETTER_BY_ID[step.source.letter] : undefined;
  const after = steps.filter((s) => s.id !== step.id && !isDone(s, done) && s.date >= step.date && s.kind !== "fixed").sort(
    byDate,
  )[0];

  return (
    <>
      <Countdown />
      <section key={step.id} className="v3-next" aria-labelledby="next-title">
        <h2 id="next-title" className="v3-next-title">
          <span className="sr-only">Do next. </span>
          {lead && <span className="v3-next-who">{lead} </span>}
          {rest}
        </h2>

        {/* The date, what kind it is, and what to do about it, as one unit. */}
        <div className="v3-due" data-kind={step.kind}>
          <p className="v3-due-date">
            <Mark kind={step.kind} size={16} />
            <span>
              {step.end ? dayMonth(step.date) : short(step.date)}
              {step.end && <span className="v3-due-to">to {dayMonth(step.end)}</span>}
            </span>
          </p>
          <p className="v3-due-note">
            {KIND_LABEL[step.kind]}, {FROM[step.source.type]}.{" "}
            <span className="v3-due-when">
              {step.end ? `Opens ${relative(TODAY, step.date)}` : capital(relative(TODAY, step.date))}.
            </span>
          </p>
          <div className="v3-due-actions">
            {letter && (
              <Link href={`/v3/letters/${letter.id}`} className="v3-btn v3-btn-primary">
                Open the letter
                <ArrowRight size={16} strokeWidth={2.2} aria-hidden />
              </Link>
            )}
            <button
              type="button"
              className={`v3-btn ${letter ? "v3-btn-quiet" : "v3-btn-primary"}`}
              onClick={() => {
                setDone(step.id, true);
                setUndo(step);
              }}
            >
              <Check size={16} strokeWidth={2.2} aria-hidden />
              Mark as done
            </button>
          </div>
        </div>

        <p className="v3-source">
          {step.source.type === "letter" ? (
            <>
              <mark className="v3-hl">“{step.source.quote}”</mark>
              {letter && (
                <small>
                  From the letter “{letter.title}”, received {long(letter.received)}.
                </small>
              )}
            </>
          ) : step.source.type === "rule" ? (
            <>
              {step.source.text}
              <small>A rule, not yet confirmed for your case: check it.</small>
            </>
          ) : step.source.type === "booking" ? (
            <>
              {step.source.text}
              <small>Already booked.</small>
            </>
          ) : (
            <>
              {step.source.text}
              <small>Our suggestion: move it if another day suits you better.</small>
            </>
          )}
        </p>

        {after && (
          <p className="text-[14px] text-muted">
            After that:{" "}
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <Mark kind={after.kind} />
              {after.short}
            </span>
            , <span>{short(after.date)}</span>
          </p>
        )}
      </section>

      <p role="status" className="min-h-6 pt-3 text-[14px] text-muted">
        {undo && (
          <>
            Marked as done: <span className="font-semibold text-ink">{undo.short}</span>.{" "}
            <button
              type="button"
              className="v3-link font-semibold text-ink"
              onClick={() => {
                setDone(undo.id, false);
                setUndo(null);
              }}
            >
              Undo
            </button>
          </>
        )}
      </p>
    </>
  );
}
