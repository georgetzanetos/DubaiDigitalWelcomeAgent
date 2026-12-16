import type { Metadata } from "next";
import Link from "next/link";
import { LETTERS, NEED_LABEL, STEPS, type Letter } from "@/v2/data_AD";
import { long, short } from "@/v2/dates_AD";
import { Personal } from "@/v2/Personal_AD";
import { Initials, Mark, PageHead } from "@/v2/ui_AD";

export const metadata: Metadata = { title: "Letters" };

/** The step a letter's own date belongs to, for its mark. */
function dateStep(letter: Letter) {
  return STEPS.find((s) => s.source.type === "letter" && s.source.letter === letter.id && s.date === letter.due);
}

export default function LettersPage() {
  const letters = [...LETTERS].sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  return (
    <Personal>
      <PageHead title="Letters">
        Every letter you sent on WhatsApp, read for you. The ones with a date that matters come first.
      </PageHead>

      <table className="v2-table">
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
            const step = dateStep(letter);
            return (
              <tr key={letter.id} className="relative">
                <td>
                  <Link href={`/v2/letters/${letter.id}`} className="v2-rowlink font-bold">
                    {letter.title}
                  </Link>
                  <span className="mt-0.5 block text-[13.5px] text-muted">{letter.from}</span>
                  <span className="v2-need mt-1.5 text-[13px] sm:hidden" data-need={letter.need}>
                    {NEED_LABEL[letter.need]}
                  </span>
                </td>
                <td className="hidden md:table-cell">
                  <Initials ids={letter.for} />
                </td>
                <td className="hidden sm:table-cell">
                  <span className="v2-need" data-need={letter.need}>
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

      <p className="mt-5 text-[14px] text-muted">
        To add a letter, send a photo of it to Dubai Welcome on WhatsApp.
      </p>
    </Personal>
  );
}
