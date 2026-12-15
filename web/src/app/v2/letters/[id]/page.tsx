import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LETTERS, LETTER_BY_ID } from "@/v2/data_AD";
import { LetterView } from "@/v2/Letter_AD";
import { Personal } from "@/v2/Personal_AD";

export function generateStaticParams() {
  return LETTERS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/v2/letters/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: LETTER_BY_ID[id]?.title ?? "Letters" };
}

export default function LetterPage({ params }: PageProps<"/v2/letters/[id]">) {
  return (
    <Suspense>
      <ById params={params} />
    </Suspense>
  );
}

async function ById({ params }: Pick<PageProps<"/v2/letters/[id]">, "params">) {
  const { id } = await params;
  if (!LETTER_BY_ID[id]) notFound();
  return (
    <Personal>
      <LetterView id={id} />
    </Personal>
  );
}
