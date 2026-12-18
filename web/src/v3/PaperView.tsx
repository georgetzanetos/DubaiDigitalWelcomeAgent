"use client";

import { useId, useRef, useState } from "react";
import { Eye, FileImage, X } from "lucide-react";
import { LETTER_BY_ID, PEOPLE, STORED_DETAILS, type Paper as PaperData } from "./data";
import { long, type Day } from "./dates";
import { Paper } from "./Paper";
import { Initial } from "./ui";

// What the vault keeps for a paper: what Dubai Welcome read from it, and the copy
// itself. A paper kept as a letter (Bo's vet record) shows the letter; the others
// show a drawn copy, standing in for the photo the family sent.

type Tab = "details" | "original";
export type Copy = { day: Day; channel: "whatsapp" | "app" };

const where = (channel: Copy["channel"]) => (channel === "whatsapp" ? "on WhatsApp" : "in the app");

/** The drawn copy of a paper, in place of the photo. */
function DrawnCopy({ paper }: { paper: PaperData }) {
  const details = STORED_DETAILS[paper.id] ?? [];
  return (
    <div className="v3-paper v3-copy" lang="en">
      <p className="v3-copy-title">{paper.title}</p>
      <dl className="v3-copy-fields">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value.replace(/^Ends in (\d+)$/, "•••• $1")}</dd>
          </div>
        ))}
      </dl>
      <span className="v3-copy-mark" aria-hidden>
        Example
      </span>
    </div>
  );
}

/**
 * A button that opens a stored paper: "Preview" starts on what was read from it,
 * "Original" on the copy itself. Both are a tap apart in the window.
 */
export function PaperButton({
  paper,
  start,
  copy,
  status,
}: {
  paper: PaperData;
  start: Tab;
  copy: Copy;
  /** How the paper stands, as the vault says it. */
  status: { state: string; text: string };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>(start);
  const titleId = useId();
  const person = PEOPLE[paper.who];
  const details = STORED_DETAILS[paper.id] ?? [];
  const letter = paper.letter ? LETTER_BY_ID[paper.letter] : undefined;
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        className="v3-vdoc-btn"
        aria-label={`${start === "details" ? "Preview" : "Original"}: ${person.name}, ${paper.title}`}
        onClick={() => {
          setTab(start);
          dialog.current?.showModal();
        }}
      >
        {start === "details" ? <Eye size={14} aria-hidden /> : <FileImage size={14} aria-hidden />}
        {start === "details" ? "Preview" : "Original"}
      </button>

      <dialog
        ref={dialog}
        className="v3-mapdialog v3-paperdialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="v3-mapdialog-head">
          <Initial id={paper.who} />
          <h2 id={titleId} className="min-w-0 truncate text-[18px] font-bold">
            {person.name}: {paper.title}
          </h2>
          <button type="button" className="v3-iconbtn v3-iconbtn-ink ml-auto" aria-label="Close" onClick={close}>
            <X size={20} aria-hidden />
          </button>
        </div>

        <div className="v3-paperdialog-body">
          <div className="v3-switch" role="group" aria-label="Show">
            <button type="button" aria-pressed={tab === "details"} onClick={() => setTab("details")}>
              What we stored
            </button>
            <button type="button" aria-pressed={tab === "original"} onClick={() => setTab("original")}>
              Original
            </button>
          </div>

          {tab === "details" ? (
            <div className="grid gap-4">
              <p className="v3-vdoc-state" data-state={status.state}>
                {status.text}
              </p>
              <dl className="v3-pdetails">
                {details.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
                <div>
                  <dt>Needed for</dt>
                  <dd>{paper.why}</dd>
                </div>
              </dl>
              <p className="text-[13px] text-muted">
                Read from the copy sent {where(copy.channel)}, {long(copy.day)}. Numbers show only their last four digits.
              </p>
            </div>
          ) : (
            <figure className="grid gap-3">
              <figcaption className="text-[13px] text-muted">
                {letter
                  ? `The letter as it arrived, ${long(letter.received)}.`
                  : `The copy sent ${where(copy.channel)}, ${long(copy.day)}. In this example a drawing stands in for the photo.`}
              </figcaption>
              {letter ? <Paper letter={letter} className="text-[14px]" /> : <DrawnCopy paper={paper} />}
            </figure>
          )}
        </div>
      </dialog>
    </>
  );
}
