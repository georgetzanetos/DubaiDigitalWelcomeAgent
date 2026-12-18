import type { Metadata } from "next";
import { Personal } from "@/v3/Personal";
import { PlanList } from "@/v3/PlanList";

export const metadata: Metadata = { title: "Move plan" };

export default function PlanPage() {
  return (
    <Personal>
      <PlanList />
    </Personal>
  );
}
