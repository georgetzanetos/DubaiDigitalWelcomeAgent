import type { Metadata } from "next";
import { Personal } from "@/v3/Personal";
import { PlanList } from "@/v3/PlanList";
import { MarksKey, PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "Move plan" };

export default function PlanPage() {
  return (
    <Personal>
      <PageHead
        title="Move plan"
        help={
          <>
            <span className="mb-2 block">Every step of the move, in order. Tap a step to see where its date comes from and what it waits on.</span>
            <MarksKey />
          </>
        }
      />
      <PlanList />
    </Personal>
  );
}
