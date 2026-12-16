import type { Metadata } from "next";
import { Personal } from "@/v2/Personal_AD";
import { Planner } from "@/v2/Planner_AD";
import { Legend, PageHead } from "@/v2/ui_AD";
import { STEPS } from "@/v2/data_AD";
import { daysBetween, long, weekStart } from "@/v2/dates_AD";

export const metadata: Metadata = { title: "Move plan" };

const START = STEPS.map((s) => s.date).sort()[0];
const FIRST = weekStart(START);
const LAST = STEPS.map((s) => s.end ?? s.date).sort().at(-1) ?? FIRST;
const WEEKS = Math.floor(daysBetween(FIRST, LAST) / 7) + 1;

export default function PlanPage() {
  return (
    <Personal>
      <PageHead title="Move plan">
        Every step from the first form to Bo&apos;s flight, {long(START)} to {long(LAST)}. Choose a step to see where its
        date comes from, what it waits on and what it unlocks.
      </PageHead>
      <Legend className="mb-4" />
      <Planner from={FIRST} weeks={WEEKS} id="plan" />
    </Personal>
  );
}
