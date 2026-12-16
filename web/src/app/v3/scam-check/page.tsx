import type { Metadata } from "next";
import { Personal } from "@/v3/Personal";
import { ScamCheck } from "@/v3/ScamCheck";
import { PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "Scam check" };

export default function ScamCheckPage() {
  return (
    <Personal>
      <PageHead
        title="Scam check"
        help="Paste a message you're not sure about, or forward it in the chat. The check shows each warning sign and the words it found it in. It never calls a message safe."
      />
      <ScamCheck />
    </Personal>
  );
}
