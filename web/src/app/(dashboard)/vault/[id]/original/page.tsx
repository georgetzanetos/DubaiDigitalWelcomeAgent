import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DOCUMENTS, SAMPLE_LETTER } from "@/lib/data";
import { OriginalView } from "./OriginalView";

const KNOWN = [...DOCUMENTS, SAMPLE_LETTER];

export function generateStaticParams() {
  return KNOWN.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: PageProps<"/vault/[id]/original">): Promise<Metadata> {
  const { id } = await params;
  const doc = KNOWN.find((d) => d.id === id);
  return { title: doc ? `${doc.title} (original)` : "Vault" };
}

export default function OriginalPage({ params }: PageProps<"/vault/[id]/original">) {
  // The id streams in, so moving between documents shows the page at once.
  return (
    <Suspense>
      <ById params={params} />
    </Suspense>
  );
}

async function ById({ params }: Pick<PageProps<"/vault/[id]/original">, "params">) {
  const { id } = await params;
  if (!KNOWN.some((d) => d.id === id)) notFound();
  return <OriginalView id={id} />;
}
