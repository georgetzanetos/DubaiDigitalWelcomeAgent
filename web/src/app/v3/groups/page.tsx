import type { Metadata } from "next";
import { Groups } from "@/v3/Groups";
import { Personal } from "@/v3/Personal";
import { PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "Groups and events" };

export default function GroupsPage() {
  return (
    <Personal>
      <PageHead
        title="Groups and events"
        help="Groups and dates picked for your family from what you said in the chat. All made up for this demo."
      />
      <Groups />
    </Personal>
  );
}
