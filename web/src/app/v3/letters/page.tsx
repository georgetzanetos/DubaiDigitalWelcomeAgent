import type { Metadata } from "next";
import { LetterList } from "@/v3/LetterList";
import { Personal } from "@/v3/Personal";
import { PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "Letters" };

export default function LettersPage() {
  return (
    <Personal>
      <PageHead
        title="Letters"
        help="Every letter you sent, read for you. The ones with a date come first. To add one, send a photo in the chat or on WhatsApp."
      />
      <LetterList />
    </Personal>
  );
}
