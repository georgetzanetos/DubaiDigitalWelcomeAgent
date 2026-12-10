import { Suspense } from "react";
import { ChatView } from "./ChatView";

// Chat is the home screen: people open the app to photograph or upload a letter.
export default function HomePage({ searchParams }: PageProps<"/">) {
  // The greeting without a query is the prerendered shell; ?q= streams in.
  return (
    <Suspense fallback={<ChatView />}>
      <ChatFromQuery searchParams={searchParams} />
    </Suspense>
  );
}

async function ChatFromQuery({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { q } = await searchParams;
  return <ChatView initialQuery={typeof q === "string" ? q : undefined} />;
}
