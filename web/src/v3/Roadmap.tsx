"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Plane } from "lucide-react";
import { ARRIVAL, FAMILY, KIND_LABEL, TODAY, byDate, isDone, type PersonId, type Step } from "./data";
import { dayMonth, full, relative, short } from "./dates";
import { Detail } from "./Planner";
import { setDone, useDone, useSteps } from "./store";
import { usePapersReady } from "./Vault";
import { Initial, Mark } from "./ui";

// Move plan, by member: one person's move as a road, from the first step to the
// last. The road behind today is drawn solid, the road ahead dashed.

function dateText(step: Step) {
  if (step.kind === "window" && step.end) return `${dayMonth(step.date)} to ${dayMonth(step.end)}`;
  return short(step.date);
}

type Stop =
  | { type: "phase"; key: string; title: string }
  | { type: "today"; key: string }
  | { type: "step"; key: string; step: Step };

/** The member's steps in order, with today and the flight marked on the way. */
function stopsFor(steps: Step[]): Stop[] {
  const stops: Stop[] = [{ type: "phase", key: "before", title: "Before you fly" }];
  let today = false;
  let after = false;
  for (const step of steps) {
    if (!today && step.date >= TODAY) {
      stops.push({ type: "today", key: "today" });
      today = true;
    }
    if (!after && step.date > ARRIVAL) {
      stops.push({ type: "phase", key: "after", title: "After you land" });
      after = true;
    }
    stops.push({ type: "step", key: step.id, step });
  }
  if (!today) stops.push({ type: "today", key: "today" });
  return stops;
}

function Papers({ id }: { id: PersonId }) {
  const { ready, total } = usePapersReady(id);
  return (
    <Link href={`/v3/family#vault-${id}`} className="v3-link inline-flex items-center gap-1 text-[14px] font-semibold">
      Papers: {ready} of {total} ready
      <ChevronRight size={14} aria-hidden />
    </Link>
  );
}

/** Move plan by member: a road of their steps, each a tap away from its details. */
export function Roadmap({ member, onMember }: { member: PersonId; onMember: (id: PersonId) => void }) {
  const done = useDone();
  const all = useSteps();
  const [open, setOpen] = useState<string | null>(null);
  const person = FAMILY.find((p) => p.id === member)!;
  const steps = all.filter((s) => s.who.includes(member)).sort(byDate);
  const finished = steps.filter((s) => isDone(s, done)).length;
  const ids = new Set(steps.map((s) => s.id));
  const stops = stopsFor(steps);
  const todayAt = stops.findIndex((s) => s.type === "today");

  const choose = (id: string | null) => {
    setOpen(id);
    if (id) requestAnimationFrame(() => document.getElementById(`stop-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };

  return (
    <div className="v3-road-wrap">
      <div className="v3-switch" role="group" aria-label="Show the road for">
        {FAMILY.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={member === p.id}
            onClick={() => {
              setOpen(null);
              onMember(p.id);
            }}
          >
            <Initial id={p.id} />
            {p.name}
          </button>
        ))}
      </div>

      <header className="v3-road-head">
        <Initial id={member} large />
        <div className="min-w-0">
          <h2 className="v3-h2">{person.label}</h2>
          <p className="mt-1 text-[14.5px] leading-relaxed">{person.about}</p>
          <p className="v3-road-stats">
            <span className="v3-progress">
              <span className="v3-progress-bar" aria-hidden>
                <span style={{ width: `${(finished / Math.max(1, steps.length)) * 100}%` }} />
              </span>
              {finished} of {steps.length} steps done
            </span>
            <Papers id={member} />
          </p>
        </div>
      </header>

      <ol className="v3-road" aria-label={`${person.name}'s move, in order`}>
        {stops.map((stop, i) => {
          const behind = i < todayAt ? "" : undefined;
          if (stop.type === "phase") {
            return (
              <li key={stop.key} className="v3-road-stop" data-type="phase" data-behind={behind}>
                <span className="v3-road-rail" aria-hidden />
                <h3 className="v3-road-phase">{stop.title}</h3>
              </li>
            );
          }
          if (stop.type === "today") {
            return (
              <li key={stop.key} className="v3-road-stop" data-type="today">
                <span className="v3-road-date">{short(TODAY)}</span>
                <span className="v3-road-rail" aria-hidden>
                  <span className="v3-road-node" />
                </span>
                <p className="v3-road-today">
                  <b>Today</b>
                  <span className="v3-road-date-sm">{full(TODAY)}</span>
                </p>
              </li>
            );
          }

          const { step } = stop;
          const finishedStep = isDone(step, done);
          const late = !finishedStep && (step.end ?? step.date) < TODAY;
          const expanded = open === step.id;
          const arrive = step.id === "arrive";
          const when = step.kind === "window" ? "" : `, ${relative(TODAY, step.date)}`;
          return (
            <li
              key={stop.key}
              id={`stop-${step.id}`}
              className="v3-road-stop"
              data-type={arrive ? "arrive" : "step"}
              data-behind={behind}
              data-done={finishedStep ? "" : undefined}
              data-late={late ? "" : undefined}
            >
              <span className="v3-road-date">{dateText(step)}</span>
              <span className="v3-road-rail" aria-hidden>
                <span className="v3-road-node">
                  {arrive ? (
                    <Plane size={17} strokeWidth={2} />
                  ) : finishedStep ? (
                    <Check size={14} strokeWidth={3} />
                  ) : (
                    <Mark kind={step.kind} />
                  )}
                </span>
              </span>
              <button
                type="button"
                className="v3-road-open"
                aria-expanded={expanded}
                aria-controls={expanded ? `road-detail-${step.id}` : undefined}
                onClick={() => choose(expanded ? null : step.id)}
              >
                <span className="v3-road-title">{step.title}</span>
                <span className="v3-road-meta">
                  <span className="v3-road-date-sm">{dateText(step)} · </span>
                  {finishedStep ? "Done" : late ? `Late: ${KIND_LABEL[step.kind].toLowerCase()}` : KIND_LABEL[step.kind]}
                  {!finishedStep && when}
                </span>
              </button>
              {arrive || step.done ? (
                <span className="v3-tick-space" aria-hidden />
              ) : (
                <button
                  type="button"
                  className="v3-tick"
                  aria-pressed={finishedStep}
                  aria-label={`${step.short}: ${finishedStep ? "done" : "mark as done"}`}
                  onClick={() => setDone(step.id, !finishedStep)}
                >
                  <Check size={15} strokeWidth={2.6} aria-hidden />
                </button>
              )}
              {expanded && (
                <div className="v3-road-detail">
                  <Detail step={step} domId={`road-detail-${step.id}`} onClose={() => choose(null)} onChoose={choose} visible={ids} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
