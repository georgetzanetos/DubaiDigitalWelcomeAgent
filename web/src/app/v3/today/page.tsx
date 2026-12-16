import type { Metadata } from "next";
import { TodayExtras } from "@/v3/TodayExtras";
import { NextStep } from "@/v3/NextStep";
import { Personal } from "@/v3/Personal";
import { Planner } from "@/v3/Planner";
import { Help } from "@/v3/Help";
import { MarksKey } from "@/v3/ui";
import { TODAY } from "@/v3/data";
import { weekStart } from "@/v3/dates";

export const metadata: Metadata = { title: "Today" };

const WEEKS = 9;

export default function TodayPage() {
  return (
    <Personal>
      <h1 className="sr-only">Today</h1>
      <NextStep />

      <section aria-labelledby="weeks-title" className="mt-12">
        <div className="mb-4 flex items-center gap-3">
          <h2 id="weeks-title" className="v3-h2">
            The next {WEEKS} weeks
          </h2>
          <Help label="What the marks mean">
            <MarksKey />
          </Help>
        </div>
        <Planner from={weekStart(TODAY)} weeks={WEEKS} id="today" />
      </section>

      <TodayExtras />
    </Personal>
  );
}
