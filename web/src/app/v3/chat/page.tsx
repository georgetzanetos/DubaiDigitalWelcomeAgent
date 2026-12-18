import type { Metadata } from "next";
import { ChatView } from "@/v3/ChatView";
import { Personal } from "@/v3/Personal";

export const metadata: Metadata = { title: "Chat" };

export default function ChatPage() {
  return (
    <Personal>
      <ChatView />
    </Personal>
  );
}
