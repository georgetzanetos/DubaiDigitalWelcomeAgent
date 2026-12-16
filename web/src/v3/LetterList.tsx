"use client";

import Link from "next/link";
import { NEED_LABEL, type Letter, type Step } from "./data";
import { long, short } from "./dates";
import { useLetters, useSteps } from "./store";
import { Initials, Mark } from "./ui";

/** The step a letter's own date belongs to, for its mark. */
function dateStep(letter: Letter, steps: readonly Step[]) {
  return steps.find((s) => s.source.type === "letter" && s.source.letter === letter.id && s.date === letter.due);
}

/** Every letter, the ones with a date that matters first. */
export function LetterList() {
  const steps = useSteps();
  const letters = [...useLetters()].sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  return (
    <table className="v3-table">
      <caption className="sr-only">Letters, by the date they set</caption>
      <thead>
        <tr>
          <th scope="col">Letter</th>
          <th scope="col" className="hidden md:table-cell">
            For
          </th>
          <th scope="col" className="hidden sm:table-cell">
            Needs you
          </th>
          <th scope="col">Date it sets</th>
          <th scope="col" className="hidden lg:table-cell">
            Received
          </th>
        </tr>
      </thead>
      <tbody>
        {letters.map((letter) => {
          const step = dateStep(letter, steps);
          return (
            <tr key={letter.id} className="relative">
              <td>
                <Link href={`/v3/letters/${letter.id}`} className="v3-rowlink font-bold">
                  {letter.title}
                </Link>
                <span className="mt-0.5 block text-[13.5px] text-muted">{letter.from}</span>
                <span className="v3-need mt-1.5 text-[13px] sm:hidden" data-need={letter.need}>
                  {NEED_LABEL[letter.need]}
                </span>
              </td>
              <td className="hidden md:table-cell">
                <Initials ids={letter.for} />
              </td>
              <td className="hidden sm:table-cell">
                <span className="v3-need" data-need={letter.need}>
                  {NEED_LABEL[letter.need]}
                </span>
              </td>
              <td className="whitespace-nowrap">
                {letter.due ? (
                  <span className="inline-flex items-center gap-2 font-semibold">
                    {step && <Mark kind={step.kind} />}
                    {short(letter.due)}
                  </span>
                ) : (
                  <span className="text-muted">None</span>
                )}
              </td>
              <td className="hidden whitespace-nowrap text-muted lg:table-cell">{long(letter.received)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
