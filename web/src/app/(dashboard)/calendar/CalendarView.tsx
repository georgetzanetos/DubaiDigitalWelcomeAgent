"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AmberLink, DocTile, OutlineLink, Page, PageHeader } from "@/components/ui";
import { TODAY, alsoThisWeek, eventsOn, getDoc } from "@/lib/data";
import { dayMonth, eyebrowDate, longDate, monthGrid, monthName, parse } from "@/lib/dates";
import { useTimeline } from "@/lib/timeline";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView({ initialDate }: { initialDate: string }) {
  const { docs, events } = useTimeline();
  const start = parse(initialDate);
  const [view, setView] = useState({ y: start.getUTCFullYear(), m: start.getUTCMonth() });
  const [selected, setSelected] = useState(initialDate);

  const select = (iso: string) => {
    setSelected(iso);
    const d = parse(iso);
    setView({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
    window.history.replaceState(null, "", `?date=${iso}`);
  };

  const shift = (delta: number) =>
    setView(({ y, m }) => {
      const d = new Date(Date.UTC(y, m + delta, 1));
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
    });

  const cells = monthGrid(view.y, view.m);
  const dayEvents = eventsOn(selected, events);
  const thisWeek = alsoThisWeek(selected, events);
  const datesWithEvents = new Set(events.map((e) => e.date));

  return (
    <Page>
      <PageHeader title="Calendar" subtitle="Appointments and deadlines in Dubai time." />

      <div className="mt-8 grid gap-10 lg:mt-[42px] xl:grid-cols-[minmax(0,1fr)_377px] xl:gap-[50px]">
        <section aria-labelledby="month">
          <div className="flex items-center justify-between">
            <h2 id="month" className="text-[26px] font-semibold sm:text-[31px]">
              {monthName(view.m)} {view.y}
            </h2>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => shift(-1)}
                aria-label="Previous month"
                className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
              >
                <ChevronLeft size={18} strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => shift(1)}
                aria-label="Next month"
                className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
              >
                <ChevronRight size={18} strokeWidth={1.6} />
              </button>
            </div>
          </div>

          <div role="grid" aria-labelledby="month" className="mt-6 xl:max-w-[686px]">
            <div role="row" className="grid grid-cols-7 border-b border-line pb-[14px]">
              {WEEK.map((d) => (
                <span key={d} role="columnheader" className="pl-[10px] text-[13px] font-semibold text-muted sm:pl-[13px] sm:text-[14px]">
                  {d}
                </span>
              ))}
            </div>
            {Array.from({ length: cells.length / 7 }, (_, row) => (
              <div role="row" key={row} className="grid grid-cols-7 border-b border-line">
                {cells.slice(row * 7, row * 7 + 7).map((iso, i) => {
                  if (!iso) return <span key={i} role="gridcell" className="h-14 sm:h-[79px]" />;
                  const isSelected = iso === selected;
                  const isToday = iso === TODAY;
                  const count = eventsOn(iso, events).length;
                  return (
                    <span key={iso} role="gridcell" className="h-14 p-[3px] sm:h-[79px]">
                      <button
                        type="button"
                        onClick={() => select(iso)}
                        aria-pressed={isSelected}
                        aria-current={isToday ? "date" : undefined}
                        aria-label={`${longDate(iso)}${isToday ? ", today" : ""}${count ? `, ${count} item${count > 1 ? "s" : ""}` : ""}`}
                        className={`flex h-full w-full flex-col items-start justify-between rounded-[8px] px-[7px] pt-[6px] pb-[9px] text-left text-[15px] sm:px-[10px] sm:pt-[9px] sm:pb-[14px] sm:text-[17px] ${
                          isSelected
                            ? "bg-honey font-semibold text-dark-teal"
                            : isToday
                              ? "bg-today font-semibold"
                              : "hover:bg-ink/5"
                        }`}
                      >
                        {parse(iso).getUTCDate()}
                        {datesWithEvents.has(iso) && (
                          <span
                            aria-hidden="true"
                            className={`size-2 rounded-full ${isSelected ? "bg-burnt" : "bg-dot"}`}
                          />
                        )}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </section>

        <aside aria-label={`Selected day, ${longDate(selected)}`}>
          <div className="rounded-[16px] border border-line bg-surface px-6 pt-[25px] pb-[32px]">
            <p className="eyebrow">{eyebrowDate(selected, false)}</p>
            {dayEvents.length === 0 ? (
              <>
                <h2 className="mt-5 text-[26px] leading-tight font-semibold">Nothing scheduled</h2>
                <p className="mt-3 text-[16px] text-muted">No deadlines or appointments on this day.</p>
                <OutlineLink href="/" className="mt-7">
                  Ask Dubai Welcome
                </OutlineLink>
              </>
            ) : (
              dayEvents.map((event, i) => {
                const doc = getDoc(event.docId, docs);
                return (
                  <div key={event.id} className={i > 0 ? "mt-8 border-t border-line pt-8" : ""}>
                    <h2 className="mt-5 text-[30px] leading-[1.25] font-semibold sm:text-[34px]">{event.title}</h2>
                    <p className="mt-4 text-[16px] text-muted">{event.detail}</p>
                    {doc && (
                      <>
                        <div className="mt-6 flex items-start gap-4 border-t border-line pt-6">
                          <DocTile doc={doc} size={40} />
                          <div>
                            <p className="text-[16px] font-semibold">{doc.title}</p>
                            <p className="mt-1 text-[13px] text-muted">
                              Saved {doc.kind.toLowerCase()} · {doc.sender}
                            </p>
                          </div>
                        </div>
                        <AmberLink href={`/vault/${doc.id}`} className="mt-[52px]">
                          Read source {doc.kind.toLowerCase()}
                        </AmberLink>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {thisWeek.length > 0 && (
            <div className="mt-[52px] px-6">
              <p className="eyebrow">Also this week</p>
              <ul className="mt-5 space-y-[14px]">
                {thisWeek.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => select(e.date)}
                      className="text-left text-[14px] text-muted hover:text-ink hover:underline"
                    >
                      <span className="mr-2 inline-block">{dayMonth(e.date)}</span>
                      {e.action}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </Page>
  );
}
