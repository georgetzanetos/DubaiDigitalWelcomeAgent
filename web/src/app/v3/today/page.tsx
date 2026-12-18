import type { Metadata } from "next";
import { NextStep } from "@/v3/NextStep";
import { Personal } from "@/v3/Personal";
import { TodayLists } from "@/v3/TodayLists";

export const metadata: Metadata = { title: "Today" };

/** What needs the family now. The whole plan is on Calendar and Move plan. */
export default function TodayPage() {
  return (
    <Personal>
      <h1 className="sr-only">Today</h1>
      <NextStep />
      <TodayLists />
    </Personal>
  );
}
