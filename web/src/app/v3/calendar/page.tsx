import type { Metadata } from "next";
import { CalendarView } from "@/v3/Calendar";
import { Personal } from "@/v3/Personal";
import { MarksKey, PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "Calendar" };

export default function CalendarPage() {
  return (
    <Personal>
      <PageHead
        title="Calendar"
        help={
          <>
            <span className="mb-2 block">The whole move, week by week, one column for each of you. Tap a step to see where its date comes from.</span>
            <MarksKey />
          </>
        }
      />
      <CalendarView />
    </Personal>
  );
}
