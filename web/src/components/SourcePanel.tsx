"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import type { SavedDoc } from "@/lib/data";
import { longDate, mediumDate } from "@/lib/dates";
import { ArrowLink } from "./ui";

/**
 * The original document, with the line the answer came from highlighted.
 * Beside the content on wide screens; a bottom sheet on smaller ones.
 */
export function SourcePanel({
  doc,
  onClose,
  closeOnDesktop = true,
}: {
  doc: SavedDoc;
  onClose: () => void;
  /** The Vault panel follows the selected row, so it has no close button on desktop. */
  closeOnDesktop?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end bg-dark-teal/50 xl:static xl:z-auto xl:block xl:max-h-full xl:min-h-0 xl:self-start xl:overflow-y-auto xl:bg-transparent"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <aside
        aria-label={`Original ${doc.kind.toLowerCase()}: ${doc.title}`}
        className="max-h-[88dvh] w-full overflow-y-auto rounded-t-[16px] border border-line bg-panel px-6 pt-[22px] pb-7 text-ink xl:max-h-none xl:rounded-[16px]"
      >
        <div className="flex items-start justify-between gap-4">
          <p className="eyebrow pt-[3px]">Original {doc.kind.toLowerCase()}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close original"
            className={`-mt-1 -mr-1 rounded-md p-1 text-ink hover:bg-ink/5 ${closeOnDesktop ? "" : "xl:hidden"}`}
          >
            <X size={20} strokeWidth={1.65} />
          </button>
        </div>

        <h2 className="mt-[22px] text-[26px] leading-tight font-semibold">{doc.title}</h2>
        <p className="mt-2 text-[13px] text-muted">
          {doc.sender} · Saved {mediumDate(doc.saved)}
        </p>

        <div className="mt-5 space-y-5 border-t border-line pt-6">
          {doc.body.map((block, i) =>
            block.type === "highlight" ? (
              <blockquote
                key={i}
                lang={block.lang}
                className="rounded-[8px] border-l-[3px] border-burnt bg-honey px-4 pt-[14px] pb-4 text-dark-teal"
              >
                <p className="text-[17px] leading-[1.5]">{block.text}</p>
                <p className="mt-4 text-[10px] font-semibold tracking-[0.06em] uppercase">{block.label}</p>
              </blockquote>
            ) : (
              <p
                key={i}
                lang={block.lang}
                className={`whitespace-pre-line ${block.tone === "muted" ? "text-[15px] leading-[1.6] text-muted" : "text-[16px] leading-[1.55]"}`}
              >
                {block.text}
              </p>
            ),
          )}
        </div>

        {doc.linkedDate && (
          <div className="mt-8 border-t border-line pt-6">
            <p className="eyebrow">Linked date</p>
            <p className="mt-3 text-[18px] font-semibold">{longDate(doc.linkedDate)}</p>
            <ArrowLink href={`/calendar?date=${doc.linkedDate}`} className="mt-5">
              Open calendar
            </ArrowLink>
          </div>
        )}
      </aside>
    </div>
  );
}
