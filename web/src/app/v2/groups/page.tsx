import type { Metadata } from "next";
import { Groups } from "@/v2/Groups_AD";
import { Personal } from "@/v2/Personal_AD";
import { PageHead } from "@/v2/ui_AD";

export const metadata: Metadata = { title: "Groups and events" };

export default function GroupsPage() {
  return (
    <Personal>
      <PageHead title="Groups and events">
        Groups and dates that fit the family, picked from what you said in the chat. All made up for this demo.
      </PageHead>
      <Groups />
    </Personal>
  );
}
