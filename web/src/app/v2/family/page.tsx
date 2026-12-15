import type { Metadata } from "next";
import { Family } from "@/v2/Family_AD";
import { Personal } from "@/v2/Personal_AD";
import { PageHead } from "@/v2/ui_AD";

export const metadata: Metadata = { title: "The family" };

export default function FamilyPage() {
  return (
    <Personal>
      <PageHead title="The family">Five lanes, the same as on the planner: what is next for each of you.</PageHead>
      <Family />
    </Personal>
  );
}
