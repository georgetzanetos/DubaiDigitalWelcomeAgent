import type { Metadata } from "next";
import { ChatsView } from "./ChatsView";

export const metadata: Metadata = { title: "Chats" };

export default function ChatsPage() {
  return <ChatsView />;
}
