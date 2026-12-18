"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FAMILY, KIND_LABEL, TODAY, byDate, isDone, type PersonId } from "./data";
import { relative, short } from "./dates";
import { useDone, useSteps } from "./store";
import { usePapersReady } from "./Vault";
import { Initial, Mark } from "./ui";

/** How many of a person's papers are ready, linking to them in the vault below. */
function Papers({ id }: { id: PersonId }) {
  const { ready, total } = usePapersReady(id);
  return (
    <a href={`#vault-${id}`} className="v3-link mt-6 inline-flex items-center gap-1 text-[14px] font-semibold">
      Papers: {ready} of {total} ready
      <ChevronRight size={14} aria-hidden />
    </a>
  );
}

/** One lane per person: who they are, what is next for them, and their papers. */
export function Family() {
  const done = useDone();
  const steps = useSteps();
  return (
    <div className="v3-family">
      <div className="v3-lanes">
        {FAMILY.map((person) => {
          const mine = steps.filter((s) => s.who.includes(person.id)).sort(byDate);
          const open = mine.filter((s) => !isDone(s, done) && (s.end ?? s.date) >= TODAY);
          const next = open.slice(0, 3);
          const finished = mine.filter((s) => isDone(s, done)).length;
          return (
            <section key={person.id} id={person.id} className="v3-lane scroll-mt-24" aria-labelledby={`${person.id}-name`}>
              <div className="flex items-center gap-3">
                <Initial id={person.id} large />
                <h2 id={`${person.id}-name`} className="v3-h2">
                  {person.label}
                </h2>
              </div>
              <p className="mt-3 text-[14.5px] leading-relaxed">{person.about}</p>

              <h3 className="mt-6 text-[13px] font-bold text-muted">Next for {person.name}</h3>
              {next.length === 0 ? (
                <p className="mt-2 text-[14px] text-muted">Nothing open.</p>
              ) : (
                <ul className="mt-2 grid gap-2.5">
                  {next.map((s) => (
                    <li key={s.id}>
                      <Link href={`/v3/plan#${s.id}`} className="group grid grid-cols-[12px_minmax(0,1fr)] gap-x-2.5">
                        <span className="pt-[5px]">
                          <Mark kind={s.kind} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[14.5px] font-semibold group-hover:underline">{s.short}</span>
                          <span className="block text-[12.5px] text-muted">
                            {KIND_LABEL[s.kind]}, {short(s.date)}
                            {s.end ? "" : `, ${relative(TODAY, s.date)}`}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-[12.5px] text-muted">
                {open.length} open, {finished} done
              </p>

              <Papers id={person.id} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
