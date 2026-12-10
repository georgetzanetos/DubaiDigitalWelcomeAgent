"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { ArrowLink, DocTile, Page, PageHeader } from "@/components/ui";
import { docMeta, type SavedDoc } from "@/lib/data";
import { shortDate } from "@/lib/dates";
import { useTimeline } from "@/lib/timeline";

function matches(doc: SavedDoc, q: string) {
  const text = [doc.title, doc.sender, doc.kind, doc.category, ...doc.body.map((b) => b.text)]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
}

export function VaultView() {
  const { docs: allDocs } = useTimeline();
  const [query, setQuery] = useState("");

  const docs = useMemo(
    () =>
      allDocs.filter((d) => matches(d, query)).sort((a, b) => b.saved.localeCompare(a.saved)),
    [allDocs, query],
  );
  const cols =
    "grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_200px_140px_40px] lg:grid-cols-[minmax(0,1fr)_370px_140px_40px]";

  return (
    <Page>
      <PageHeader title="Vault" subtitle="Letters, notes and records you’ve saved." />

      {allDocs.length === 0 ? (
        <EmptyVault />
      ) : (
        <div className="mt-8 lg:mt-[48px]">
          <section aria-label="Saved documents" className="min-w-0">
            <label className="relative block max-w-[610px]">
              <span className="sr-only">Find by title, sender or a phrase</span>
              <Search
                size={18}
                strokeWidth={1.6}
                className="pointer-events-none absolute top-1/2 left-[18px] -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find by title, sender or a phrase"
                className="h-[57px] w-full rounded-[12px] border border-line bg-surface pr-4 pl-[50px] text-[15px] text-ink outline-none placeholder:text-muted focus:border-ink/40"
              />
            </label>

            <div
              aria-hidden="true"
              className={`mt-[42px] grid ${cols} gap-4 border-b border-line px-[14px] pb-[14px]`}
            >
              <span className="eyebrow">Name</span>
              <span className="eyebrow hidden md:block">Category</span>
              <span className="eyebrow">Date saved</span>
            </div>

            {docs.length === 0 ? (
              <div className="py-10">
                <p className="text-[17px] font-semibold">Nothing saved matches “{query}”.</p>
                <p className="mt-2 text-[15px] text-muted">
                  Try a sender or a phrase from the letter. You can also ask in chat.
                </p>
                <ArrowLink href={`/?q=${encodeURIComponent(query)}`} className="mt-5">
                  Ask Dubai Welcome
                </ArrowLink>
              </div>
            ) : (
              <ul>
                {docs.map((doc) => (
                    <li key={doc.id} className="border-b border-line py-[3px]">
                      <Link
                        href={`/vault/${doc.id}`}
                        className={`group grid w-full ${cols} items-center gap-4 rounded-[8px] px-[14px] py-[15px] text-left transition-colors hover:bg-ink/[0.03]`}
                      >
                        <span className="flex min-w-0 items-center gap-[19px]">
                          <DocTile doc={doc} size={46} />
                          <span className="min-w-0">
                            <span className="block truncate text-[17px] font-semibold">{doc.title}</span>
                            <span className="mt-[3px] block text-[13px] text-muted">{docMeta(doc)}</span>
                          </span>
                        </span>
                        <span className="hidden text-[15px] text-muted md:block">{doc.category}</span>
                        <span className="text-[14px] whitespace-nowrap text-muted">{shortDate(doc.saved)}</span>
                        <ArrowRight
                          size={19}
                          strokeWidth={1.6}
                          className="hidden justify-self-end opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
                        />
                      </Link>
                    </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </Page>
  );
}

function EmptyVault() {
  return (
    <div className="mt-10 flex max-w-[610px] flex-col gap-3 rounded-[16px] border border-line bg-surface p-8">
      <h2 className="text-[24px] font-semibold">Nothing saved yet</h2>
      <p className="text-[16px] text-muted">
        Letters you photograph or upload in chat, and choose to save, will appear here.
      </p>
      <ArrowLink href="/" className="mt-2">
        Go to chat
      </ArrowLink>
    </div>
  );
}
