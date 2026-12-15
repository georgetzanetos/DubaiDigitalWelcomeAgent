import type { Metadata } from "next";
import { Chat } from "@/v2/Chat_AD";
import { Personal } from "@/v2/Personal_AD";
import { PageHead } from "@/v2/ui_AD";

export const metadata: Metadata = { title: "Chat" };

export default function ChatPage() {
  return (
    <Personal>
      <PageHead title="Chat">Where the plan came from: the family&apos;s WhatsApp chat with Dubai Welcome.</PageHead>
      <Chat />
    </Personal>
  );
}
