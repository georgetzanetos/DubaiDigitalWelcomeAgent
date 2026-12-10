"use client";

import { Paper } from "@/components/Paper";
import { BackLink, Page } from "@/components/ui";
import { getDoc } from "@/lib/data";
import { mediumDate } from "@/lib/dates";
import { useHydrated, useTimeline } from "@/lib/timeline";
import { ChatAboutLink, MissingDoc } from "../DocumentView";

/** The document as it was saved. A real upload (photo or PDF) would show here. */
export function OriginalView({ id }: { id: string }) {
  const { docs } = useTimeline();
  const hydrated = useHydrated();
  const doc = getDoc(id, docs);
  if (!doc) return hydrated ? <MissingDoc /> : <Page>{null}</Page>;
  const kind = doc.kind.toLowerCase();

  return (
    <Page>
      <div className="mx-auto max-w-[720px]">
        <BackLink href={`/vault/${doc.id}`}>{doc.title}</BackLink>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">Original {kind}</p>
            <h1 className="mt-2 text-[28px] leading-tight font-semibold text-ink lg:text-[34px]">{doc.title}</h1>
            <p className="mt-1 text-[14px] text-muted">
              {doc.sender} · Saved {mediumDate(doc.saved)}
            </p>
          </div>
          <ChatAboutLink doc={doc} />
        </div>

        <div className="mt-8 rounded-[4px] bg-warm-white px-7 py-9 shadow-[0_10px_40px_rgba(15,47,43,0.18)] sm:px-14 sm:py-14">
          <Paper doc={doc} />
        </div>
        <p className="mt-5 text-[13px] text-muted">
          Marked: the line with the date. This is a made-up {kind} for the test version. When you add a real one, your
          photo or PDF opens here.
        </p>
      </div>
    </Page>
  );
}
