"use client";

import { useState } from "react";
import { EVENTS, FAMILY, GROUPS, SEASONS, names, type PersonId } from "./data_AD";
import { dayOfMonth, short } from "./dates_AD";
import { Initial, Initials } from "./ui_AD";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Groups and dates that fit the family, filtered by person. */
export function Groups() {
  const [person, setPerson] = useState<PersonId | "all">("all");
  const groups = GROUPS.filter((g) => person === "all" || g.for.includes(person));
  const events = EVENTS.filter((e) => person === "all" || e.for.includes(person)).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const ramadan = SEASONS.find((s) => s.id === "ramadan");
  const who = person === "all" ? "the family" : names([person]);

  return (
    <>
      <div className="v2-switch v2-switch-page" role="group" aria-label="Show what fits">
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

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section aria-labelledby="groups-title" className="min-w-0">
          <h2 id="groups-title" className="v2-h2">
            Groups
          </h2>
          {groups.length === 0 ? (
            <p className="mt-3 text-muted">No group for {who} yet.</p>
          ) : (
            <ul className="mt-3 border-t border-line">
              {groups.map((g) => (
                <li key={g.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-line py-4">
                  <div className="min-w-0">
                    <h3 className="font-bold">{g.name}</h3>
                    <p className="mt-1 text-[15px]">{g.what}</p>
                    <p className="mt-1.5 text-[14px] text-muted">
                      <b className="font-semibold text-ink">How to join:</b> {g.join}
                    </p>
                  </div>
                  <Initials ids={g.for} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="events-title" className="min-w-0">
          <h2 id="events-title" className="v2-h2">
            What&apos;s on after you land
          </h2>
          {events.length === 0 ? (
            <p className="mt-3 text-muted">Nothing for {who} yet.</p>
          ) : (
            <ul className="mt-3 border-t border-line">
              {events.map((e) => {
                const month = MONTHS[Number(e.date.slice(5, 7)) - 1];
                const inRamadan = ramadan && ramadan.date <= e.date && e.date <= (ramadan.end ?? ramadan.date);
                return (
                  <li key={e.id} className="grid grid-cols-[52px_minmax(0,1fr)_auto] gap-x-4 border-b border-line py-4">
                    <p className="v2-datebox" aria-hidden>
                      <b>{dayOfMonth(e.date)}</b>
                      <span>{month}</span>
                    </p>
                    <div className="min-w-0">
                      <h3 className="font-bold">{e.title}</h3>
                      <p className="mt-1 text-[14px] text-muted">
                        <span className="sr-only">{short(e.date)}, </span>
                        {e.time}, {e.where}
                        {inRamadan && !e.note ? ", during Ramadan (expected)" : ""}
                      </p>
                      {e.note && <p className="mt-1 text-[14px] text-muted">{e.note}</p>}
                    </div>
                    <Initials ids={e.for} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
