"use client";

import Link from "next/link";
import { ArrowRight, FileText, MessageCircle } from "lucide-react";
import { DocReading } from "@/components/DocReading";
import { Paper } from "@/components/Paper";
import { ArrowLink, BackLink, DocTile, Page } from "@/components/ui";
import { startDocChat } from "@/lib/conversation";
import { TODAY, getDoc, type SavedDoc } from "@/lib/data";
import { longDate, mediumDate, relativeDue } from "@/lib/dates";
import { useHydrated, useTimeline } from "@/lib/timeline";

const amber =
  "inline-flex h-[46px] items-center gap-2.5 rounded-[10px] bg-amber px-[17px] text-[15px] font-semibold whitespace-nowrap text-dark-teal hover:bg-[#eaad6c]";
const outline =
  "inline-flex h-[46px] items-center gap-2.5 rounded-[10px] border border-line bg-surface px-[17px] text-[15px] font-semibold whitespace-nowrap text-ink hover:border-ink/40";

/** One saved document: what it means, when it's due, the original, and a chat about it. */
export function DocumentView({ id }: { id: string }) {
  const { docs, events } = useTimeline();
  const hydrated = useHydrated();
  const doc = getDoc(id, docs);
  // Letters saved from chat are read from the device after hydration.
  if (!doc) return hydrated ? <MissingDoc /> : <Page>{null}</Page>;

  const kind = doc.kind.toLowerCase();
  const event = events.find((e) => e.docId === doc.id && e.status === "To do");

  return (
    <Page>
      <BackLink href="/vault">Vault</BackLink>

      <div className="mt-6 grid gap-10 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-[50px]">
        <article aria-labelledby="doc-title" className="min-w-0 max-w-[760px]">
          <div className="flex items-center gap-3">
            <DocTile doc={doc} size={36} />
            <p className="eyebrow">
              {doc.kind} · {doc.sender}
            </p>
          </div>
          <h1
            id="doc-title"
            className="mt-4 text-[34px] leading-[1.1] font-semibold tracking-[-0.01em] text-ink lg:text-[48px]"
          >
            {doc.title}
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            Saved {mediumDate(doc.saved)} · {doc.category}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <ChatAboutLink doc={doc} />
            <Link href={`/vault/${doc.id}/original`} className={outline}>
              <FileText size={18} strokeWidth={1.6} /> Open original
            </Link>
          </div>

          {event && (
            <Link
              href={`/calendar?date=${event.date}`}
              className="group mt-8 flex items-center justify-between gap-4 rounded-[12px] bg-deep-teal px-5 py-4 text-warm-white"
            >
              <span>
                <span className="block text-[12px] font-semibold tracking-[0.12em] text-honey uppercase">
                  {relativeDue(TODAY, event.date)}
                </span>
                <span className="mt-1 block text-[17px] font-semibold group-hover:underline">
                  {longDate(event.date)}
                </span>
                <span className="mt-0.5 block text-[14px] text-linen">{event.detail}</span>
              </span>
              <ArrowRight size={18} strokeWidth={1.6} className="shrink-0" />
            </Link>
          )}

          <h2 className="mt-10 text-[22px] font-semibold">What it says</h2>
          <div className="mt-4">
            <DocReading doc={doc} variant="page" />
          </div>
        </article>

        <aside aria-label={`Original ${kind}`}>
          <Link
            href={`/vault/${doc.id}/original`}
            className="group block rounded-[16px] border border-line bg-surface p-5 hover:border-ink/40"
          >
            <p className="eyebrow">Original {kind}</p>
            <div className="relative mt-4 h-[220px] overflow-hidden rounded-[6px] bg-warm-white px-5 pt-5 shadow-[0_2px_10px_rgba(15,47,43,0.12)]">
              <Paper doc={doc} size="thumb" />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-warm-white" />
            </div>
            <span className="mt-4 inline-flex items-center gap-2 text-[14px] font-semibold group-hover:underline">
              Open original <ArrowRight size={15} strokeWidth={1.6} />
            </span>
          </Link>
        </aside>
      </div>
    </Page>
  );
}

/** Starts a new chat that answers from this document only. */
export function ChatAboutLink({ doc }: { doc: SavedDoc }) {
  return (
    <Link href="/" onClick={() => startDocChat(doc.id)} className={amber}>
      <MessageCircle size={18} strokeWidth={1.7} /> Chat about this {doc.kind.toLowerCase()}
    </Link>
  );
}

export function MissingDoc() {
  return (
    <Page>
      <BackLink href="/vault">Vault</BackLink>
      <div className="mt-8 max-w-[610px] rounded-[16px] border border-line bg-surface p-8">
        <h1 className="text-[24px] font-semibold">This document isn’t saved here</h1>
        <p className="mt-2 text-[16px] text-muted">
          It may have been cleared from this device. Everything you’ve saved is in the vault.
        </p>
        <ArrowLink href="/vault" className="mt-5">
          Open the vault
        </ArrowLink>
      </div>
    </Page>
  );
}
