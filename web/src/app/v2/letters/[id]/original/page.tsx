import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { LETTERS, LETTER_BY_ID } from "@/v2/data_AD";
import { long } from "@/v2/dates_AD";
import { Paper } from "@/v2/Paper_AD";
import { Personal } from "@/v2/Personal_AD";

export function generateStaticParams() {
  return LETTERS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/v2/letters/[id]/original">): Promise<Metadata> {
  const { id } = await params;
  const letter = LETTER_BY_ID[id];
  return { title: letter ? `${letter.title} (original)` : "Letters" };
}

export default function OriginalPage({ params }: PageProps<"/v2/letters/[id]/original">) {
  return (
    <Suspense>
      <ById params={params} />
    </Suspense>
  );
}

async function ById({ params }: Pick<PageProps<"/v2/letters/[id]/original">, "params">) {
  const { id } = await params;
  const letter = LETTER_BY_ID[id];
  if (!letter) notFound();
  return (
    <Personal>
      <Link href={`/v2/letters/${letter.id}`} className="v2-back">
        <ChevronLeft size={16} strokeWidth={2.2} aria-hidden />
        Back to the reading
      </Link>
      <h1 className="v2-h1 mt-3">{letter.title}</h1>
      <p className="v2-letter-meta">
        <span>The original, as it arrived</span>
        <span>Received {long(letter.received)}</span>
      </p>
      <Paper letter={letter} className="mx-auto mt-8 max-w-[760px] text-[15.5px]" />
    </Personal>
  );
}
