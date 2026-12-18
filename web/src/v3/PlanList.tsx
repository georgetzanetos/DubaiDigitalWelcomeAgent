"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, List, Milestone } from "lucide-react";
import { ARRIVAL, FAMILY, KIND_LABEL, STEP_BY_ID, TODAY, isDone, type PersonId, type Step } from "./data";
import { dayMonth, short } from "./dates";
import { Detail } from "./Planner";
import { Roadmap } from "./Roadmap";
import { setDone, useDone, useSteps } from "./store";
import { Initial, Initials, Mark, MarksKey, PageHead } from "./ui";

type Show = "todo" | "done" | "all";
type View = "list" | "member";

const GROUPS: { id: string; title: string; test: (s: Step) => boolean }[] = [
  { id: "before", title: "Before you fly", test: (s) => s.date < ARRIVAL },
  { id: "landing", title: "Landing day", test: (s) => s.date === ARRIVAL },
  { id: "after", title: "After you land", test: (s) => s.date > ARRIVAL },
];

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function dateText(step: Step) {
  if (step.kind === "window" && step.end) return `${dayMonth(step.date)} to ${dayMonth(step.end)}`;
  return short(step.date);
}

/** The move plan: one list in order, or one member's road. Each step's details are a tap away. */
export function PlanList() {
  const [view, setView] = useState<View>("list");
  const steps = useSteps();
  const done = useDone();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const [chosen, setChosen] = useState<string | null | undefined>(undefined);
  const [person, setPerson] = useState<PersonId | "all">("all");
  const [show, setShow] = useState<Show>("todo");
  const [member, setMember] = useState<PersonId>("nadia");
  const open = chosen === undefined ? (STEP_BY_ID[hash] ? hash : null) : chosen;
  const ids = new Set(steps.map((s) => s.id));

  // A step chosen from a link elsewhere is shown, whatever the filters say.
  const linked = chosen === undefined && open ? open : null;
  const shown = steps.filter(
    (s) =>
      s.id === linked ||
      ((person === "all" || s.who.includes(person)) &&
        (show === "all" || (show === "done" ? isDone(s, done) : !isDone(s, done) || s.id === "arrive"))),
  );

  useEffect(() => {
    if (!linked) return;
    document.getElementById(`row-${linked}`)?.scrollIntoView({ block: "center" });
  }, [linked]);

  const choose = (id: string | null) => {
    setChosen(id);
    if (id) requestAnimationFrame(() => document.getElementById(`row-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };

  const head = (
    <PageHead
      title="Move plan"
      help={
        <>
          <span className="mb-2 block">
            Every step of the move, as one list in order or as each member&rsquo;s road. Tap a step to see where its date comes
            from and what it waits on.
          </span>
          <MarksKey />
        </>
      }
      action={
        <div className="v3-switch v3-viewswitch" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
            <List size={16} strokeWidth={2} aria-hidden />
            List
          </button>
          <button
            type="button"
            aria-pressed={view === "member"}
            onClick={() => {
              // The member picked in the list opens their road.
              if (person !== "all") setMember(person);
              setView("member");
            }}
          >
            <Milestone size={16} strokeWidth={2} aria-hidden />
            By member
          </button>
        </div>
      }
    />
  );

  if (view === "member") {
    return (
      <>
        {head}
        <Roadmap member={member} onMember={setMember} />
      </>
    );
  }

  return (
    <>
      {head}
      <div className="v3-plan">
        <div className="v3-plan-filters">
          <div className="v3-switch" role="group" aria-label="Show the steps for">
            <button type="button" aria-pressed={person === "all"} onClick={() => setPerson("all")}>
              Everyone
            </button>
            {FAMILY.map((p) => (
              <button key={p.id} type="button" aria-pressed={person === p.id} onClick={() => setPerson(p.id)}>
                <Initial id={p.id} />
                {p.name}
              </button>
            ))}
          </div>
          <div className="v3-switch" role="group" aria-label="Which steps">
            {(
              [
                ["todo", "To do"],
                ["done", "Done"],
                ["all", "All"],
              ] as const
            ).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={show === value} onClick={() => setShow(value)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {GROUPS.map((group) => {
          const rows = shown.filter(group.test);
          if (rows.length === 0) return null;
          return (
            <section key={group.id} aria-labelledby={`plan-${group.id}`} className="mt-8 first-of-type:mt-6">
              <h2 id={`plan-${group.id}`} className="v3-plan-group">
                {group.title}
              </h2>
              <ul className="v3-plan-list">
                {rows.map((step) => {
                  const finished = isDone(step, done);
                  const expanded = open === step.id;
                  const late = !finished && (step.end ?? step.date) < TODAY;
                  return (
                    <li key={step.id} id={`row-${step.id}`} className="v3-plan-item" data-done={finished ? "" : undefined}>
                      <div className="v3-plan-row">
                        <button
                          type="button"
                          className="v3-plan-open"
                          aria-expanded={expanded}
                          onClick={() => choose(expanded ? null : step.id)}
                        >
                          <Mark kind={step.kind} done={finished} />
                          <span className="min-w-0">
                            <span className="sr-only">{KIND_LABEL[step.kind]}: </span>
                            <span className="v3-plan-title">{step.title}</span>
                            <span className="v3-plan-date-sm">{dateText(step)}</span>
                          </span>
                          <Initials ids={step.who} />
                          <span className="v3-plan-date" data-late={late ? "" : undefined}>
                            {dateText(step)}
                          </span>
                        </button>
                        {step.id === "arrive" || step.done ? (
                          <span className="v3-tick-space" aria-hidden />
                        ) : (
                          <button
                            type="button"
                            className="v3-tick"
                            aria-pressed={finished}
                            aria-label={`${step.short}: ${finished ? "done" : "mark as done"}`}
                            onClick={() => setDone(step.id, !finished)}
                          >
                            <Check size={15} strokeWidth={2.6} aria-hidden />
                          </button>
                        )}
                      </div>
                      {expanded && (
                        <div className="pb-3">
                          <Detail step={step} domId={`detail-${step.id}`} onClose={() => choose(null)} onChoose={choose} visible={ids} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        {shown.length === 0 && (
          <p className="mt-10 text-muted">{show === "done" ? "Nothing done yet." : "Nothing to do here."}</p>
        )}
      </div>
    </>
  );
}
