import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DOCUMENTS, SAMPLE_LETTER } from "@/lib/data";
import { DocumentView } from "./DocumentView";

// Every document the prototype can hold is known ahead of time: the demo ones,
// plus the sample letter, which is only shown once it's saved on the device.
const KNOWN = [...DOCUMENTS, SAMPLE_LETTER];

export function generateStaticParams() {
  return KNOWN.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: PageProps<"/vault/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: KNOWN.find((d) => d.id === id)?.title ?? "Vault" };
}

export default function DocumentPage({ params }: PageProps<"/vault/[id]">) {
  // The id streams in, so moving between documents shows the page at once.
  return (
    <Suspense>
      <ById params={params} />
    </Suspense>
  );
}

async function ById({ params }: Pick<PageProps<"/vault/[id]">, "params">) {
  const { id } = await params;
  if (!KNOWN.some((d) => d.id === id)) notFound();
  return <DocumentView id={id} />;
}
