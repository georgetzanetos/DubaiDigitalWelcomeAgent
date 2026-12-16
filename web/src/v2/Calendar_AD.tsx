"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  KIND_LABEL,
  SEASONS,
  STEPS,
  TODAY,
  byDate,
  isDone,
  names,
  type Step,
} from "./data_AD";
import {
  addDays,
  addMonths,
  dayMonth,
  dayOfMonth,
  firstOfMonth,
  full,
  long,
  monthGrid,
  monthYear,
  relative,
  sameMonth,
  short,
  weekdayIndex,
  type Day,
} from "./dates_AD";
import { useDone } from "./store_AD";
import { Initials, Legend, Mark } from "./ui_AD";

const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FIRST = firstOfMonth(STEPS.map((s) => s.date).sort()[0]);
const LAST = firstOfMonth(STEPS.map((s) => s.end ?? s.date).sort().at(-1) ?? TODAY);

const isWindow = (s: Step) => s.kind === "window" && Boolean(s.end);
const covers = (s: Step, day: Day) => s.date <= day && day <= (s.end ?? s.date);

function pointsOn(day: Day) {
  return STEPS.filter((s) => !isWindow(s) && s.date === day).sort(byDate);
}

/** The plan by month. Points for dates, bars under the days a window covers. */
export function CalendarView() {
  const done = useDone();
  const [selected, setSelected] = useState<Day>(TODAY);
  const [month, setMonth] = useState<Day>(firstOfMonth(TODAY));
  const grid = useRef<HTMLDivElement>(null);

  const allDays = monthGrid(month);
  // Drop a sixth week that lies wholly in the next month.
  const days = sameMonth(allDays[35], month) ? allDays : allDays.slice(0, 35);
  const windows = STEPS.filter((s) => isWindow(s) && s.date <= days.at(-1)! && (s.end ?? s.date) >= days[0]).sort(byDate);

  function choose(day: Day, focus = false) {
    setSelected(day);
    if (!sameMonth(day, month)) setMonth(firstOfMonth(day));
    if (focus) {
      requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus());
    }
  }

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in moves) {
      event.preventDefault();
      choose(addDays(selected, moves[event.key]), true);
    } else if (event.key === "Home") {
      event.preventDefault();
      choose(addDays(selected, -((weekdayIndex(selected) + 6) % 7)), true);
    } else if (event.key === "End") {
      event.preventDefault();
      choose(addDays(selected, 6 - ((weekdayIndex(selected) + 6) % 7)), true);
    }
  }

  const onDay = pointsOn(selected);
  const openWindows = STEPS.filter((s) => isWindow(s) && covers(s, selected)).sort(byDate);
  const seasonsOn = SEASONS.filter((x) => covers({ date: x.date, end: x.end } as Step, selected));
  const coming = STEPS.filter((s) => !isDone(s, done) && s.kind !== "fixed" && (s.end ?? s.date) >= TODAY)
    .sort(byDate)
    .slice(0, 6);

  return (
    <div className="v2-cal">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="v2-iconbtn v2-iconbtn-ink"
            aria-label="Previous month"
            disabled={month <= FIRST}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeft size={20} aria-hidden />
          </button>
          <h2 className="v2-h2 min-w-[10.5ch] text-center" aria-live="polite">
            {monthYear(month)}
          </h2>
          <button
            type="button"
            className="v2-iconbtn v2-iconbtn-ink"
            aria-label="Next month"
            disabled={month >= LAST}
            onClick={() => setMonth(addMonths(month, 1))}
          >
            <ChevronRight size={20} aria-hidden />
          </button>
          <button
            type="button"
            className="v2-btn v2-btn-quiet ml-2 min-h-9 px-3"
            onClick={() => choose(TODAY)}
            disabled={selected === TODAY && sameMonth(month, TODAY)}
          >
            Today
          </button>
        </div>
        <Legend />
      </div>

      <div className="v2-cal-cols">
        <div className="min-w-0">
          <div
            ref={grid}
            className="v2-month"
            role="group"
            aria-label={`${monthYear(month)}. Use the arrow keys to move between days.`}
            onKeyDown={onKey}
          >
            {DOW.map((d) => (
              <div key={d} className="v2-dow" aria-hidden>
                {d}
              </div>
            ))}
            {days.map((day) => {
              const points = pointsOn(day);
              const seasons = SEASONS.filter((x) => x.date === day);
              const dow = (weekdayIndex(day) + 6) % 7;
              const label = [
                full(day),
                ...points.map((s) => `${KIND_LABEL[s.kind]}: ${s.short}`),
                ...seasons.map((x) => x.title),
              ].join(". ");
              return (
                <button
                  key={day}
                  type="button"
                  data-day={day}
                  className="v2-day"
                  tabIndex={day === selected ? 0 : -1}
                  aria-pressed={day === selected}
                  aria-label={label}
                  data-today={day === TODAY ? "" : undefined}
                  data-outside={sameMonth(day, month) ? undefined : ""}
                  data-weekend={dow >= 5 ? "" : undefined}
                  onClick={() => choose(day)}
                >
                  <span className="v2-daynum" aria-hidden>
                    {dayOfMonth(day)}
                  </span>
                  {points.length > 0 && (
                    <span className="v2-daypoints" aria-hidden>
                      {points.map((s) => (
                        <span key={s.id} className="v2-daypoint" data-done={isDone(s, done) ? "" : undefined}>
                          <Mark kind={s.kind} done={isDone(s, done)} size={10} />
                          {s.who.length > 3 ? "All" : s.who.map((p) => p[0].toUpperCase()).join(" ")}
                        </span>
                      ))}
                    </span>
                  )}
                  {seasons.map((x) => (
                    <span key={x.id} className="v2-dayseason" aria-hidden>
                      {x.title.split(",")[0]}
                    </span>
                  ))}
                  {windows.length > 0 && (
                    <span className="v2-tracks" aria-hidden>
                      {windows.map((s) => {
                        const on = covers(s, day);
                        return (
                          <span
                            key={s.id}
                            className="v2-track"
                            data-on={on ? "" : undefined}
                            data-start={on && (day === s.date || dow === 0) ? "" : undefined}
                            data-end={on && (day === s.end || dow === 6) ? "" : undefined}
                          />
                        );
                      })}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {windows.length > 0 && (
            <ul className="mt-4 grid gap-1.5 text-[13.5px]">
              {windows.map((s, i) => (
                <li key={s.id} className="flex items-center gap-3">
                  <span className="v2-trackkey" aria-hidden>
                    {Array.from({ length: windows.length }, (_, j) => (
                      <span key={j} data-on={j === i ? "" : undefined} />
                    ))}
                  </span>
                  <span>
                    <b className="font-semibold">{s.short}</b>{" "}
                    <span className="text-muted">
                      {dayMonth(s.date)} to {dayMonth(s.end!)}, {names(s.who)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="min-w-0" aria-labelledby="day-title">
          <h2 id="day-title" className="v2-h2" aria-live="polite">
            {full(selected)}
          </h2>
          <p className="mt-1 text-[14px] text-muted">{selected === TODAY ? "Today" : relative(TODAY, selected)}</p>

          {seasonsOn.map((x) => (
            <p key={x.id} className="mt-3 text-[14px]">
              <b className="font-bold">{x.title}.</b> <span className="text-muted">{x.note}</span>
            </p>
          ))}

          {onDay.length === 0 && openWindows.length === 0 && seasonsOn.length === 0 && (
            <p className="mt-4 text-[15px] text-muted">Nothing on this day.</p>
          )}

          {onDay.length > 0 && (
            <ul className="v2-sidelist mt-4 border-t border-line">
              {onDay.map((s) => (
                <SideItem key={s.id} step={s} finished={isDone(s, done)} />
              ))}
            </ul>
          )}

          {openWindows.length > 0 && (
            <>
              <h3 className="mt-6 text-[13px] font-bold text-muted">Windows open on this day</h3>
              <ul className="v2-sidelist mt-2 border-t border-line">
                {openWindows.map((s) => (
                  <SideItem key={s.id} step={s} finished={isDone(s, done)} />
                ))}
              </ul>
            </>
          )}

          <h3 className="mt-9 text-[13px] font-bold text-muted">Coming up</h3>
          <ul className="v2-sidelist mt-2 border-t border-line">
            {coming.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  className="grid w-full grid-cols-[14px_minmax(0,1fr)_auto] items-start gap-x-3 py-2.5 text-left text-[14px] transition-colors hover:bg-[var(--v2-hover)]"
                  onClick={() => choose(s.date, true)}
                >
                  <span className="pt-[5px]">
                    <Mark kind={s.kind} />
                  </span>
                  <span className="font-semibold">{s.short}</span>
                  <span className="text-muted">{dayMonth(s.date)}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

function SideItem({ step, finished }: { step: Step; finished: boolean }) {
  return (
    <li className="py-3">
      <p className="flex items-start gap-2.5">
        <span className="pt-[5px]">
          <Mark kind={step.kind} done={finished} />
        </span>
        <span className="min-w-0">
          <span className={`block font-bold ${finished ? "text-muted line-through" : ""}`}>{step.title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
            <Initials ids={step.who} />
            <span>
              {finished ? "Done" : KIND_LABEL[step.kind]}
              {step.end ? `, ${short(step.date)} to ${short(step.end)}` : step.time ? `, ${step.time} Dubai time` : ""}
            </span>
          </span>
        </span>
      </p>
      <Link href={`/v2/plan#${step.id}`} className="v2-link ml-[22px] mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold">
        In the plan
        <ArrowUpRight size={13} aria-hidden />
      </Link>
      <span className="sr-only">{long(step.date)}</span>
    </li>
  );
}
