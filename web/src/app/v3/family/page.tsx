import type { Metadata } from "next";
import { Personal } from "@/v3/Personal";
import { DocsButton, Vault } from "@/v3/Vault";
import { PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "The family" };

/** Each person's papers. What each person has to do is in Move plan, by person. */
export default function FamilyPage() {
  return (
    <Personal>
      <PageHead title="The family" action={<DocsButton />} />
      <Vault />
    </Personal>
  );
}
