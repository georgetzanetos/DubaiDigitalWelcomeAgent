import { Suspense } from "react";
import type { Metadata } from "next";
import { ChatView } from "./ChatView";

export const metadata: Metadata = { title: "Chat" };

export default function ChatPage({ searchParams }: PageProps<"/chat">) {
  // The conversation without a query is the prerendered shell; ?q= streams in.
  return (
    <Suspense fallback={<ChatView />}>
      <ChatFromQuery searchParams={searchParams} />
    </Suspense>
  );
}

async function ChatFromQuery({ searchParams }: Pick<PageProps<"/chat">, "searchParams">) {
  const { q } = await searchParams;
  return <ChatView initialQuery={typeof q === "string" ? q : undefined} />;
}
