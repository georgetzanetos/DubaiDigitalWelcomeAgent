"use client";

import Link from "next/link";
import { ShieldExclamationPoint } from "lucide-react";
import { NEED_LABEL } from "./data";
import { long, short } from "./dates";
import { Help } from "./Help";
import { check, defang } from "./scam";
import { useChecked, useLetters, useSteps } from "./store";
import { Initials, Mark } from "./ui";

/** Below the planner: letters that still need something, and messages checked. */
export function TodayExtras() {
  const letters = useLetters();
  const steps = useSteps();
  const checked = useChecked();
  const waiting = letters.filter((l) => l.need !== "info").sort((a, b) => (a.due ?? "9").localeCompare(b.due ?? "9"));

  return (
    <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-2">
      <section aria-labelledby="letters-title" className="min-w-0">
        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
          <h2 id="letters-title" className="v3-h2">
            Letters that need something
          </h2>
          <Link href="/v3/letters" className="v3-link shrink-0 text-[14px] font-semibold">
            All letters
          </Link>
        </div>
        <ul>
          {waiting.map((letter) => {
            const step = steps.find((s) => s.source.type === "letter" && s.source.letter === letter.id && s.date === letter.due);
            return (
              <li key={letter.id} className="border-b border-line">
                <Link
                  href={`/v3/letters/${letter.id}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 px-1 py-3.5 transition-colors hover:bg-[var(--v3-hover)]"
                >
                  <span className="min-w-0">
                    <span className="block font-bold">{letter.title}</span>
                    <span className="v3-need mt-0.5 text-[13px]" data-need={letter.need}>
                      {NEED_LABEL[letter.need]}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1.5">
                    <Initials ids={letter.for} />
                    {step && (
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                        <Mark kind={step.kind} />
                        {short(step.date)}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="checks-title" className="min-w-0">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
          <div className="flex items-center gap-3">
            <h2 id="checks-title" className="v3-h2">
              Messages you asked about
            </h2>
            <Help label="About these checks">Each check lists the warning signs it found. It never calls a message safe.</Help>
          </div>
          <Link href="/v3/scam-check" className="v3-link shrink-0 text-[14px] font-semibold">
            Check a message
          </Link>
        </div>
        <ul>
          {checked.slice(0, 4).map((message) => {
            const verdict = check(message.text);
            return (
              <li key={message.id} className="border-b border-line">
                <Link
                  href={`/v3/scam-check#${message.id}`}
                  className="block px-1 py-3.5 transition-colors hover:bg-[var(--v3-hover)]"
                >
                  <span className="flex items-center gap-2 font-bold text-danger">
                    <ShieldExclamationPoint size={17} strokeWidth={2} aria-hidden />
                    {verdict.headline.en}
                  </span>
                  <span
                    className="mt-1 block truncate text-[14px] text-muted"
                    lang={message.lang}
                    dir={message.lang === "ar" ? "rtl" : undefined}
                  >
                    {defang(message.text)}
                  </span>
                  <span className="mt-1 block text-[12.5px] text-muted">
                    {message.from}, {long(message.received)} at {message.time}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
