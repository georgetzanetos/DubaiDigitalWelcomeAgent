"use client";

import { Fragment, useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Undo2, X } from "lucide-react";
import {
  ARRIVAL,
  FAMILY,
  KIND_LABEL,
  LETTER_BY_ID,
  SEASONS,
  STEP_BY_ID,
  TODAY,
  byDate,
  isDone,
  names,
  unlocks,
  type PersonId,
  type Step,
} from "./data";
import { addDays, daysBetween, dayMonth, long, relative, short, spanDays } from "./dates";
import { setDone, useDone, useSteps } from "./store";
import { Initial, Initials, Mark } from "./ui";

const LANE = Object.fromEntries(FAMILY.map((p, i) => [p.id, i])) as Record<PersonId, number>;

/** Lanes that stay behind on arrival day get a note in that week. */
const ARRIVAL_NOTES: Partial<Record<PersonId, string>> = { bo: "Stays in Cape Town for now" };

export function whenText(step: Step): string {
  if (step.kind === "window" && step.end) {
    return `${short(step.date)} to ${short(step.end)}, ${spanDays(step.date, step.end)} days`;
  }
  if (step.time) return `${long(step.date)} at ${step.time} Dubai time`;
  return long(step.date);
}

function cellDate(step: Step): string {
  if (step.kind === "window" && step.end) return `${dayMonth(step.date)} to ${dayMonth(step.end)}`;
  if (step.time) return `${short(step.date)}, ${step.time}`;
  return short(step.date);
}

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function useHashStep(): string | null {
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  return STEP_BY_ID[hash] ? hash : null;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface PlannerProps {
  /** A Monday. */
  from: string;
  weeks: number;
  /** Prefix for element ids, so two planners can share a page. */
  id: string;
}

/**
 * The family's wall planner: weeks down, one lane per person across. A step for
 * several people runs across their lanes; a window runs down its lane for as
 * many weeks as it allows; arrival day is the heavy rule. Narrow screens get a
 * single agenda with a person switcher instead.
 */
export function Planner({ from, weeks, id }: PlannerProps) {
  const done = useDone();
  const steps = useSteps();
  const hashStep = useHashStep();
  // undefined: nothing chosen yet, so a #step in the address picks one.
  const [chosen, setChosen] = useState<string | null | undefined>(undefined);
  const [person, setPerson] = useState<PersonId | "all">("all");
  const selected = chosen === undefined ? hashStep : chosen;

  const last = addDays(from, weeks * 7 - 1);
  const weekOf = (day: string) => Math.floor(daysBetween(from, day) / 7);
  const visible = steps.filter((s) => (s.end ?? s.date) >= from && s.date <= last).sort(byDate);
  const visibleIds = new Set(visible.map((s) => s.id));
  const sel = selected && visibleIds.has(selected) ? STEP_BY_ID[selected] : null;
  const todayWeek = TODAY >= from && TODAY <= last ? weekOf(TODAY) : -1;
  const weekStarts = Array.from({ length: weeks }, (_, i) => addDays(from, i * 7));

  // Bring a step chosen from a link elsewhere into view once.
  useEffect(() => {
    if (!hashStep || chosen !== undefined) return;
    const el = document.getElementById(`${id}-grid-${hashStep}`);
    el?.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [hashStep, chosen, id]);

  function choose(stepId: string | null, scroll = false) {
    setChosen(stepId);
    if (!stepId || !scroll) return;
    requestAnimationFrame(() => {
      const wide = document.getElementById(`${id}-grid-${stepId}`);
      const narrow = document.getElementById(`${id}-list-${stepId}`);
      const target = wide && wide.offsetParent ? wide : narrow;
      target?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
  }

  const related = (step: Step) =>
    Boolean(sel && sel.id !== step.id && (sel.after?.includes(step.id) || step.after?.includes(sel.id)));

  const startWeek = (s: Step) => Math.max(0, weekOf(s.date));
  const endWeek = (s: Step) => Math.min(weeks - 1, weekOf(s.end ?? s.date));

  // Each window is highlighted across its own lanes, for every week it covers.
  const windows = visible.filter((x) => x.kind === "window" && x.end);
  // Windows that end in week w after starting earlier: that week says when, so the box
  // reaching into it is explained.
  const endingIn = (w: number) =>
    windows.filter((s) => startWeek(s) < w && endWeek(s) === w && (s.end ?? s.date) <= last);
  const afterArrival = unlocks("arrive", steps).map((s) => s.short);

  return (
    <div className="v3-planner">
      {/* Wide: the planner grid. */}
      <div
        className="v3-grid"
        data-selecting={sel ? "" : undefined}
        style={{ gridTemplateRows: `auto repeat(${weeks * 3}, auto)` }}
      >
        <div className="v3-lanehead v3-lanehead-week" style={{ gridRow: 1, gridColumn: 1 }}>
          Week of
        </div>
        {FAMILY.map((p, lane) => (
          <div key={p.id} className="v3-lanehead" style={{ gridRow: 1, gridColumn: lane + 2 }}>
            <Initial id={p.id} />
            <span className="truncate">{p.label}</span>
          </div>
        ))}

        {FAMILY.map((p, lane) => (
          <div key={p.id} className="v3-laneline" style={{ gridColumn: lane + 2 }} aria-hidden />
        ))}

        {todayWeek >= 0 && (
          <div className="v3-todayband" style={{ gridRow: `${2 + todayWeek * 3} / ${4 + todayWeek * 3}` }} aria-hidden />
        )}

        {weekStarts.map((week, w) => {
          const band = visible
            .filter((s) => s.who.length > 1 && startWeek(s) === w)
            .sort((a, b) => Number(b.id === "arrive") - Number(a.id === "arrive"));
          const seasons = SEASONS.filter((x) => x.date >= week && x.date <= addDays(week, 6));
          const detailHere = sel && startWeek(sel) === w;
          const arrivalWeek = week <= ARRIVAL && ARRIVAL <= addDays(week, 6);
          const row = 2 + w * 3;
          return (
            <Fragment key={week}>
              <div className="v3-weekrule" style={{ gridRow: row }} aria-hidden />
              <div id={`${id}-wk-${week}`} className="v3-week" style={{ gridRow: `${row} / ${row + 2}`, gridColumn: 1 }}>
                <b>{dayMonth(week)}</b>
                <span>to {dayMonth(addDays(week, 6))}</span>
                {w === todayWeek && <em>This week</em>}
              </div>

              {(band.length > 0 || seasons.length > 0) && (
                <div className="v3-band" style={{ gridRow: row }}>
                  {arrivalWeek &&
                    FAMILY.filter((p) => ARRIVAL_NOTES[p.id]).map((p) => (
                      <p key={p.id} className="v3-cell-note" style={{ gridColumn: LANE[p.id] + 1, gridRow: 1 }}>
                        {ARRIVAL_NOTES[p.id]}
                      </p>
                    ))}
                  {seasons.map((x) => (
                    <p key={x.id} className="v3-season" style={{ gridColumn: "1 / -1" }}>
                      <b>{x.title}</b>
                      {x.note}
                    </p>
                  ))}
                  {band.map((s) => {
                    const lanes = s.who.map((p) => LANE[p]);
                    const span = `${Math.min(...lanes) + 1} / ${Math.max(...lanes) + 2}`;
                    if (s.id === "arrive") {
                      return (
                        <button
                          key={s.id}
                          id={`${id}-grid-${s.id}`}
                          type="button"
                          className="v3-arrival"
                          style={{ gridColumn: span }}
                          aria-expanded={sel?.id === s.id}
                          onClick={() => choose(sel?.id === s.id ? null : s.id)}
                        >
                          <span className="v3-arrival-title">{s.title}</span>
                          <span className="v3-arrival-date">{long(s.date)}</span>
                          {afterArrival.length > 0 && (
                            <span className="v3-arrival-then">Then: {afterArrival.join(", ")}</span>
                          )}
                        </button>
                      );
                    }
                    return (
                      <div key={s.id} className="v3-bandslot" style={{ gridColumn: span }}>
                        <Chip
                          step={s}
                          domId={`${id}-grid-${s.id}`}
                          span
                          done={isDone(s, done)}
                          selected={sel?.id === s.id}
                          related={related(s)}
                          onToggle={() => choose(sel?.id === s.id ? null : s.id)}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {FAMILY.map((p, lane) => {
                const items = visible.filter((s) => s.who.length === 1 && s.who[0] === p.id && startWeek(s) === w);
                const ends = endingIn(w).filter((s) => Math.min(...s.who.map((x) => LANE[x])) === lane);
                return (
                  <div key={p.id} className="v3-cell" style={{ gridRow: row + 1, gridColumn: lane + 2 }}>
                    {items.map((s) => (
                      <Chip
                        key={s.id}
                        step={s}
                        domId={`${id}-grid-${s.id}`}
                        done={isDone(s, done)}
                        selected={sel?.id === s.id}
                        related={related(s)}
                        onToggle={() => choose(sel?.id === s.id ? null : s.id)}
                      />
                    ))}
                    {ends.map((s) => (
                      <p key={`end-${s.id}`} className="v3-wash-end">
                        <b>{s.short}:</b> last day {short(s.end ?? s.date)}
                      </p>
                    ))}
                  </div>
                );
              })}

              {detailHere && sel && (
                <div className="v3-detailrow" style={{ gridRow: row + 2 }}>
                  <div>
                    <Detail step={sel} domId={`${id}-detail`} onClose={() => choose(null)} onChoose={(s) => choose(s, true)} visible={visibleIds} />
                  </div>
                </div>
              )}
            </Fragment>
          );
        })}

        {/* Each window is highlighted across its lanes, for as many weeks as it lasts. */}
        {windows.map((s, i) => {
          const lanes = s.who.map((p) => LANE[p]);
          const a = startWeek(s);
          const b = endWeek(s);
          const style: CSSProperties = {
            gridColumn: `${Math.min(...lanes) + 2} / ${Math.max(...lanes) + 3}`,
            gridRow: `${2 + a * 3} / ${4 + b * 3}`,
            animationDelay: `${i * 70}ms`,
          };
          return (
            <div
              key={s.id}
              className="v3-wash"
              style={style}
              data-started={s.date < from ? "" : undefined}
              data-continues={(s.end ?? s.date) > last ? "" : undefined}
              data-dim={sel && sel.id !== s.id && !related(s) ? "" : undefined}
              aria-hidden
            />
          );
        })}
      </div>

      {/* Narrow: one agenda, a person at a time. */}
      <div className="v3-agenda">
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

        {weekStarts.map((week, w) => {
          const items = visible.filter((s) => startWeek(s) === w && (person === "all" || s.who.includes(person)));
          const arrivalWeek = week <= ARRIVAL && ARRIVAL <= addDays(week, 6);
          const notes = [
            ...SEASONS.filter((x) => x.date >= week && x.date <= addDays(week, 6)).map((x) => ({
              id: x.id,
              title: x.title,
              text: x.note,
            })),
            ...endingIn(w)
              .filter((s) => person === "all" || s.who.includes(person))
              .map((s) => ({ id: `end-${s.id}`, title: `${s.short}:`, text: `last day ${short(s.end ?? s.date)}.` })),
            ...(arrivalWeek
              ? FAMILY.flatMap((p) => {
                  // With everyone shown, the note sits in the arrival band instead.
                  const note = ARRIVAL_NOTES[p.id];
                  if (!note || person !== p.id) return [];
                  return [{ id: `stays-${p.id}`, title: p.name, text: `${note.charAt(0).toLowerCase()}${note.slice(1)}.` }];
                })
              : []),
          ];
          if (items.length === 0 && notes.length === 0 && w !== todayWeek) return null;
          return (
            <section key={week} id={`${id}-awk-${week}`} className="v3-agenda-sec" aria-label={`Week of ${dayMonth(week)}`}>
              <h3 className="v3-agenda-week" data-today={w === todayWeek ? "" : undefined}>
                {dayMonth(week)} to {dayMonth(addDays(week, 6))}
                {w === todayWeek && <span>This week</span>}
              </h3>
              {notes.map((n) => (
                <p key={n.id} className="v3-agenda-note">
                  <b>{n.title}</b> {n.text}
                </p>
              ))}
              {items.length === 0 && notes.length === 0 && (
                <p className="py-3 text-[14px] text-muted">
                  Nothing for {person === "all" ? "anyone" : names([person])} this week.
                </p>
              )}
              <ul>
                {items.map((s) => {
                  const open = sel?.id === s.id;
                  if (s.id === "arrive") {
                    return (
                      <li key={s.id} className="v3-agenda-arrival">
                        {s.title} <span>{long(s.date)}</span>
                        {person === "all" &&
                          FAMILY.filter((p) => ARRIVAL_NOTES[p.id]).map((p) => {
                            const note = ARRIVAL_NOTES[p.id] ?? "";
                            return (
                              <small key={p.id}>
                                {p.name} {note.charAt(0).toLowerCase() + note.slice(1)}.
                              </small>
                            );
                          })}
                      </li>
                    );
                  }
                  return (
                    <li key={s.id}>
                      <button
                        id={`${id}-list-${s.id}`}
                        type="button"
                        className="v3-agenda-item"
                        aria-expanded={open}
                        data-done={isDone(s, done) ? "" : undefined}
                        onClick={() => choose(open ? null : s.id)}
                      >
                        <Mark kind={s.kind} done={isDone(s, done)} />
                        <span className="min-w-0">
                          <span className="sr-only">{KIND_LABEL[s.kind]}: </span>
                          <span className="v3-chip-title">{s.short}</span>
                          <span className="v3-chip-date">
                            {cellDate(s)}
                            {s.check ? ", check" : ""}
                          </span>
                        </span>
                        <Initials ids={s.who} />
                      </button>
                      {open && (
                        <div className="pb-2">
                          <Detail step={s} domId={`${id}-list-detail`} onClose={() => choose(null)} onChoose={(x) => choose(x, true)} visible={visibleIds} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Chip({
  step,
  domId,
  span = false,
  done,
  selected,
  related,
  onToggle,
}: {
  step: Step;
  domId: string;
  span?: boolean;
  done: boolean;
  selected: boolean;
  related: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      id={domId}
      type="button"
      className="v3-chip"
      data-kind={step.kind}
      data-span={span ? "" : undefined}
      data-done={done ? "" : undefined}
      data-related={related ? "" : undefined}
      aria-expanded={selected}
      onClick={onToggle}
    >
      <Mark kind={step.kind} done={done} />
      <span className="min-w-0">
        <span className="sr-only">{KIND_LABEL[step.kind]}: </span>
        <span className="v3-chip-title">{step.short}</span>
        <span className="v3-chip-date">
          {cellDate(step)}
          {step.check ? ", check" : ""}
        </span>
      </span>
    </button>
  );
}

export function SourceLine({ step }: { step: Step }) {
  const source = step.source;
  if (source.type === "letter") {
    const letter = LETTER_BY_ID[source.letter];
    return (
      <>
        <mark className="v3-hl">“{source.quote}”</mark>{" "}
        <span className="text-muted">
          From the letter{" "}
          <Link href={`/v3/letters/${letter.id}`} className="v3-link font-semibold text-ink">
            {letter.title}
          </Link>
          , received {long(letter.received)}.
        </span>
      </>
    );
  }
  if (source.type === "rule") {
    return (
      <>
        <span className="font-semibold">A rule to check.</span> {source.text}
      </>
    );
  }
  if (source.type === "booking") return <>{source.text}</>;
  return (
    <>
      <span className="font-semibold">Our suggestion.</span> {source.text}
    </>
  );
}

export function Detail({
  step,
  domId,
  onClose,
  onChoose,
  visible,
}: {
  step: Step;
  domId: string;
  onClose: () => void;
  onChoose: (id: string) => void;
  visible: Set<string>;
}) {
  const done = useDone();
  const steps = useSteps();
  const finished = isDone(step, done);
  const waitsOn = (step.after ?? []).map((x) => STEP_BY_ID[x]);
  const then = unlocks(step.id, steps);
  const days = step.kind !== "window" ? relative(TODAY, step.date) : undefined;

  const linkTo = (s: Step) =>
    visible.has(s.id) ? (
      <button key={s.id} type="button" className="v3-linkchip" onClick={() => onChoose(s.id)}>
        <Mark kind={s.kind} done={isDone(s, done)} />
        {s.short}
      </button>
    ) : (
      <Link key={s.id} href={`/v3/plan#${s.id}`} className="v3-linkchip">
        <Mark kind={s.kind} done={isDone(s, done)} />
        {s.short}
        <ArrowUpRight size={13} aria-hidden />
      </Link>
    );

  return (
    <section id={domId} className="v3-detail" aria-label={step.title}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3>{step.title}</h3>
          <p className="v3-detail-meta">
            <span className="inline-flex items-center gap-2">
              <Initials ids={step.who} />
              {names(step.who)}
            </span>
            <span className="inline-flex items-center gap-1.5" data-kind={step.kind}>
              <Mark kind={step.kind} done={finished} />
              <b data-kind={step.kind}>{finished ? "Done" : KIND_LABEL[step.kind]}</b>
            </span>
            <span>
              {whenText(step)}
              {days && !finished ? `, ${days}` : ""}
            </span>
            {step.check && <span>Not confirmed: check it</span>}
          </p>
        </div>
        <button type="button" className="v3-iconbtn -mr-2 -mt-2 shrink-0" aria-label="Close" onClick={onClose}>
          <X size={18} strokeWidth={2} aria-hidden />
        </button>
      </div>

      <dl>
        <dt>Where the date comes from</dt>
        <dd className="leading-relaxed">
          <SourceLine step={step} />
        </dd>
        {step.worked && (
          <>
            <dt>Worked out</dt>
            <dd>{step.worked}</dd>
          </>
        )}
        {step.note && (
          <>
            <dt>Why it matters</dt>
            <dd>{step.note}</dd>
          </>
        )}
        {waitsOn.length > 0 && (
          <>
            <dt>Waits on</dt>
            <dd>{waitsOn.map(linkTo)}</dd>
          </>
        )}
        {then.length > 0 && (
          <>
            <dt>Then</dt>
            <dd>{then.map(linkTo)}</dd>
          </>
        )}
      </dl>

      <div className="mt-4 flex flex-wrap gap-2">
        {step.source.type === "letter" && (
          <Link href={`/v3/letters/${step.source.letter}`} className="v3-btn v3-btn-quiet">
            Open the letter
          </Link>
        )}
        {step.done ? (
          <p className="inline-flex items-center gap-2 text-[14px] text-muted">
            <Check size={16} aria-hidden /> Done before today
          </p>
        ) : step.id === "arrive" ? null : (
          <button type="button" className="v3-btn v3-btn-quiet" onClick={() => setDone(step.id, !finished)}>
            {finished ? <Undo2 size={16} aria-hidden /> : <Check size={16} aria-hidden />}
            {finished ? "Mark as not done" : "Mark as done"}
          </button>
        )}
      </div>
    </section>
  );
}
