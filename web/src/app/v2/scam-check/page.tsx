import type { Metadata } from "next";
import { Personal } from "@/v2/Personal_AD";
import { ScamCheck } from "@/v2/ScamCheck_AD";
import { PageHead } from "@/v2/ui_AD";

export const metadata: Metadata = { title: "Scam check" };

export default function ScamCheckPage() {
  return (
    <Personal>
      <PageHead title="Scam check">
        Forward a message you are not sure about on WhatsApp, or paste it here. The check names each warning sign and
        points to the words it found it in.
      </PageHead>
      <ScamCheck />
    </Personal>
  );
}
