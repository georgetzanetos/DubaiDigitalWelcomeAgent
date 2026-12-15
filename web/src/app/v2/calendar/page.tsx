import type { Metadata } from "next";
import { CalendarView } from "@/v2/Calendar_AD";
import { Personal } from "@/v2/Personal_AD";
import { PageHead } from "@/v2/ui_AD";

export const metadata: Metadata = { title: "Calendar" };

export default function CalendarPage() {
  return (
    <Personal>
      <PageHead title="Calendar">
        The move plan by month. Dates are points; a window runs as a bar under every day it covers.
      </PageHead>
      <CalendarView />
    </Personal>
  );
}
