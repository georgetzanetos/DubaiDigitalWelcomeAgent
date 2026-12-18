import type { Metadata } from "next";
import { Family } from "@/v3/Family";
import { Personal } from "@/v3/Personal";
import { DocsButton, Vault } from "@/v3/Vault";
import { PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "The family" };

export default function FamilyPage() {
  return (
    <Personal>
      <PageHead title="The family" action={<DocsButton />} />
      <Family />
      <Vault />
    </Personal>
  );
}
