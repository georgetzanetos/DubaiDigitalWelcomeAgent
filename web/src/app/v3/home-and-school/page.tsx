import type { Metadata } from "next";
import { Compare } from "@/v3/Compare";
import { Personal } from "@/v3/Personal";
import { PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "Home and school" };

export default function HomeAndSchoolPage() {
  return (
    <Personal>
      <PageHead
        title="Home and school"
        help={
          <>
            <span className="mb-2 block">
              Where to live so the children get a good school you can afford, with the drive to work and the full cost.
              Change the brief here or in the chat.
            </span>
            <span className="block">Information only: we don&apos;t list homes, act as a broker or take commission.</span>
          </>
        }
      />
      <Compare />
    </Personal>
  );
}
