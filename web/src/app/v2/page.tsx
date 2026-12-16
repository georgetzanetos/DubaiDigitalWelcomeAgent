import type { Metadata } from "next";
import { TodayExtras } from "@/v2/TodayExtras_AD";
import { NextStep } from "@/v2/NextStep_AD";
import { Personal } from "@/v2/Personal_AD";
import { Planner } from "@/v2/Planner_AD";
import { Legend } from "@/v2/ui_AD";
import { TODAY } from "@/v2/data_AD";
import { weekStart } from "@/v2/dates_AD";

export const metadata: Metadata = { title: "Today" };

const WEEKS = 9;

export default function TodayPage() {
  return (
    <Personal>
      <h1 className="sr-only">Today</h1>
      <NextStep />

      <section aria-labelledby="weeks-title" className="mt-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="weeks-title" className="v2-h2">
            The next {WEEKS} weeks
          </h2>
          <Legend />
        </div>
        <Planner from={weekStart(TODAY)} weeks={WEEKS} id="today" />
      </section>

      <TodayExtras />
    </Personal>
  );
}
