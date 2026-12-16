import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LETTERS, LETTER_BY_ID, SAMPLE_LETTER } from "@/v3/data";
import { LetterView } from "@/v3/Letter";
import { Personal } from "@/v3/Personal";

export function generateStaticParams() {
  return [...LETTERS, SAMPLE_LETTER].map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/v3/letters/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: LETTER_BY_ID[id]?.title ?? "Letters" };
}

export default function LetterPage({ params }: PageProps<"/v3/letters/[id]">) {
  return (
    <Suspense>
      <ById params={params} />
    </Suspense>
  );
}

async function ById({ params }: Pick<PageProps<"/v3/letters/[id]">, "params">) {
  const { id } = await params;
  if (!LETTER_BY_ID[id]) notFound();
  return (
    <Personal>
      <LetterView id={id} />
    </Personal>
  );
}
