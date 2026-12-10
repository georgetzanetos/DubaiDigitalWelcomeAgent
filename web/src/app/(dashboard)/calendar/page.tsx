import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendarView } from "./CalendarView";
import { TODAY, upcoming } from "@/lib/data";

export const metadata: Metadata = { title: "Calendar" };

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DEFAULT_DATE = upcoming(TODAY)[0]?.date ?? TODAY;

export default function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  // The next deadline is the prerendered shell; ?date= streams in.
  return (
    <Suspense fallback={<CalendarView initialDate={DEFAULT_DATE} />}>
      <CalendarFromQuery searchParams={searchParams} />
    </Suspense>
  );
}

async function CalendarFromQuery({ searchParams }: Pick<PageProps<"/calendar">, "searchParams">) {
  const { date } = await searchParams;
  const initial = typeof date === "string" && ISO.test(date) ? date : DEFAULT_DATE;
  // Remount when the URL's date changes so links from other pages land on that day.
  return <CalendarView key={initial} initialDate={initial} />;
}
