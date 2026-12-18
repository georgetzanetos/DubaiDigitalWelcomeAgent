"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { STEP_BY_ID, TODAY } from "./data";
import { addDays, addMonths, daysBetween, firstOfMonth, monthYear, weekStart, type Day } from "./dates";
import { Planner } from "./Planner";
import { useSteps } from "./store";

const ID = "cal";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The row of a week: the grid on wide screens, the agenda on phones. */
function weekElement(week: Day): HTMLElement | null {
  const wide = document.getElementById(`${ID}-wk-${week}`);
  if (wide?.offsetParent) return wide;
  // The agenda leaves out empty weeks, so take the first week shown from this one on.
  const sections = [...document.querySelectorAll<HTMLElement>(`[id^="${ID}-awk-"]`)];
  return sections.find((el) => el.id.slice(`${ID}-awk-`.length) >= week) ?? sections.at(-1) ?? null;
}

/**
 * The whole move plan as the family planner, by week, with a month control and a
 * Today button to jump around it.
 */
export function CalendarView() {
  const steps = useSteps();
  const first = weekStart(steps.reduce((min, s) => (s.date < min ? s.date : min), TODAY));
  const lastDay = steps.reduce((max, s) => ((s.end ?? s.date) > max ? (s.end ?? s.date) : max), TODAY);
  const weeks = Math.floor(daysBetween(first, lastDay) / 7) + 1;
  const firstMonth = firstOfMonth(addDays(first, 6));
  const lastMonth = firstOfMonth(lastDay);

  const [month, setMonth] = useState<Day>(firstOfMonth(TODAY));
  const bar = useRef<HTMLDivElement>(null);
  const jumping = useRef(0);

  const jump = (week: Day, smooth = true) => {
    const target = weekElement(week < first ? first : week);
    if (!target) return;
    jumping.current = window.setTimeout(() => (jumping.current = 0), 700);
    target.scrollIntoView({ block: "start", behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto" });
  };

  const goMonth = (m: Day) => {
    setMonth(m);
    jump(weekStart(m));
  };

  // Open on this week, unless a link asked for a step.
  useEffect(() => {
    if (!STEP_BY_ID[window.location.hash.slice(1)]) jump(weekStart(TODAY), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The month follows the weeks as they scroll by.
  useEffect(() => {
    const onScroll = () => {
      if (jumping.current) return;
      const top = (bar.current?.getBoundingClientRect().bottom ?? 0) + 8;
      const rows = [...document.querySelectorAll<HTMLElement>(`[id^="${ID}-wk-"], [id^="${ID}-awk-"]`)].filter((el) => el.offsetParent);
      const row = rows.find((el) => el.getBoundingClientRect().bottom > top);
      if (!row) return;
      const week = row.id.replace(/^.*-(?=\d{4}-)/, "");
      const m = firstOfMonth(addDays(week, 3));
      setMonth(m < firstMonth ? firstMonth : m > lastMonth ? lastMonth : m);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [firstMonth, lastMonth]);

  return (
    <>
      <div ref={bar} className="v3-calbar">
        <div className="v3-monthnav">
          <button
            type="button"
            className="v3-iconbtn"
            aria-label="Previous month"
            disabled={month <= firstMonth}
            onClick={() => goMonth(addMonths(month, -1))}
          >
            <ChevronLeft size={20} strokeWidth={1.8} aria-hidden />
          </button>
          <p className="v3-month" aria-live="polite">
            {monthYear(month)}
          </p>
          <button
            type="button"
            className="v3-iconbtn"
            aria-label="Next month"
            disabled={month >= lastMonth}
            onClick={() => goMonth(addMonths(month, 1))}
          >
            <ChevronRight size={20} strokeWidth={1.8} aria-hidden />
          </button>
        </div>
        <button
          type="button"
          className="v3-btn v3-btn-quiet"
          onClick={() => {
            setMonth(firstOfMonth(TODAY));
            jump(weekStart(TODAY));
          }}
        >
          Today
        </button>
      </div>
      <Planner from={first} weeks={weeks} id={ID} />
    </>
  );
}
