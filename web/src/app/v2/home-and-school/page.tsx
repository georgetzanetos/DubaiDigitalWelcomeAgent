import type { Metadata } from "next";
import { Compare } from "@/v2/Compare_AD";
import { Personal } from "@/v2/Personal_AD";
import { PageHead } from "@/v2/ui_AD";

export const metadata: Metadata = { title: "Home and school" };

export default function HomeAndSchoolPage() {
  return (
    <Personal>
      <PageHead title="Home and school">
        Three areas side by side, each held against the brief you gave in the chat: rent, Tom&apos;s drive, both schools
        and Bo.
      </PageHead>
      <Compare />
    </Personal>
  );
}
