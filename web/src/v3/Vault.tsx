"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, FileCheck2, FileClock, FileText, FilePlus2, FolderLock, X } from "lucide-react";
import { FAMILY, LETTER_BY_ID, PAPERS, isDone, type Paper, type PersonId, type Step } from "./data";
import { monthYear, short, type Day } from "./dates";
import { Help } from "./Help";
import { useDone, useSteps } from "./store";
import { PaperButton } from "./PaperView";
import { Initial } from "./ui";

// The vault on the Family page: each person's own required papers. Letters and
// notices live in Letters. In the full app a photo of a paper sent on WhatsApp is
// stored here under the right person; this demo starts with the family's copies.

type State = "ready" | "stored" | "todo" | "missing";

const ICON = { ready: FileCheck2, stored: FileText, todo: FileClock, missing: FilePlus2 };

const where = (channel: "whatsapp" | "app") => (channel === "whatsapp" ? "on WhatsApp" : "in the app");
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** When a copy was stored: given, or the day its letter came in. */
function storedOf(paper: Paper): { day: Day; channel: "whatsapp" | "app" } | undefined {
  if (paper.stored) return paper.stored;
  const letter = paper.letter ? LETTER_BY_ID[paper.letter] : undefined;
  return letter ? { day: letter.received, channel: "whatsapp" } : undefined;
}

function when(step: Step): string {
  if (step.kind === "deadline" || step.kind === "window") return `by ${short(step.end ?? step.date)}`;
  return short(step.date);
}

export function paperStatus(paper: Paper, steps: readonly Step[], done: ReadonlySet<string>): { state: State; text: string } {
  const step = paper.step ? steps.find((s) => s.id === paper.step) : undefined;
  const open = step && !isDone(step, done);
  const stored = storedOf(paper);
  const check = paper.check || step?.check ? ", check" : "";

  if (stored && !open) {
    const valid = paper.expires ? `, valid to ${monthYear(paper.expires)}` : "";
    return { state: "ready", text: `Stored ${short(stored.day)} ${where(stored.channel)}${valid}` };
  }
  if (stored && step) return { state: "stored", text: `Stored. Next: ${lower(step.short)}, ${when(step)}${check}` };
  if (step && open) return { state: "todo", text: `To get: ${lower(step.short)}, ${when(step)}${check}` };
  if (step) return { state: "missing", text: "Done. Send a photo to keep a copy here" };
  return { state: "missing", text: `Not stored yet. Send a photo on WhatsApp${check}` };
}

function PaperRow({ paper, steps, done }: { paper: Paper; steps: readonly Step[]; done: ReadonlySet<string> }) {
  const status = paperStatus(paper, steps, done);
  const { state, text } = status;
  const copy = storedOf(paper);
  const Icon = ICON[state];
  const href = paper.letter ? `/v3/letters/${paper.letter}` : paper.step ? `/v3/plan#${paper.step}` : null;
  const body = (
    <>
      <Icon size={17} strokeWidth={1.8} className="v3-vdoc-icon" data-state={state} aria-hidden />
      <span className="min-w-0">
        <span className="block font-semibold">{paper.title}</span>
        <span className="v3-vdoc-why">{paper.why}</span>
        <span className="v3-vdoc-state" data-state={state}>
          {text}
        </span>
      </span>
      {href ? <ChevronRight size={16} className="mt-1 text-muted" aria-hidden /> : <span />}
    </>
  );
  return (
    <li className="v3-vdoc">
      {href ? (
        <Link href={href} className="v3-vdoc-row">
          {body}
        </Link>
      ) : (
        <div className="v3-vdoc-row">{body}</div>
      )}
      {copy && <PaperButton paper={paper} start="details" copy={copy} status={status} />}
    </li>
  );
}

function useReady() {
  const steps = useSteps();
  const done = useDone();
  return (list: Paper[]) => list.filter((p) => paperStatus(p, steps, done).state === "ready").length;
}

/** How many of a person's papers are ready, for their column on the Family page. */
export function usePapersReady(id: PersonId): { ready: number; total: number } {
  const ready = useReady();
  const mine = PAPERS.filter((p) => p.who === id);
  return { ready: ready(mine), total: mine.length };
}

/** Every person's papers, with how many are ready. */
export function Vault() {
  const steps = useSteps();
  const done = useDone();
  const ready = useReady();
  const [person, setPerson] = useState<PersonId | "all">("all");
  const people = FAMILY.filter((p) => person === "all" || p.id === person);

  return (
    <section aria-labelledby="vault-title">
      <div className="v3-todayhead">
        <div className="flex items-center gap-3">
          <h2 id="vault-title" className="v3-h2">
            Vault
          </h2>
          <Help label="About the vault">
            Each person&rsquo;s papers for visas, school and the move. Send a photo of one on WhatsApp or in the chat and it
            is stored here under the right person. Letters and notices go to Letters. Check the current list of papers with
            the authorities before you apply.
          </Help>
        </div>
        <span className="text-[14px] font-semibold text-muted">
          {ready(PAPERS)} of {PAPERS.length} ready
        </span>
      </div>

      <div className="v3-switch mt-4" role="group" aria-label="Show the papers for">
        <button type="button" aria-pressed={person === "all"} onClick={() => setPerson("all")}>
          Everyone
        </button>
        {FAMILY.map((p) => (
          <button key={p.id} type="button" aria-pressed={person === p.id} onClick={() => setPerson(p.id)}>
            <Initial id={p.id} />
            {p.name}
          </button>
        ))}
      </div>

      <div className="v3-vault">
        {people.map((p) => {
          const mine = PAPERS.filter((x) => x.who === p.id);
          return (
            <section key={p.id} id={`vault-${p.id}`} className="v3-vault-person scroll-mt-24" aria-labelledby={`vault-${p.id}-name`}>
              <h3 id={`vault-${p.id}-name`} className="v3-vault-name">
                <Initial id={p.id} />
                {p.name}
                <span className="v3-vault-count">
                  {ready(mine)} of {mine.length} ready
                </span>
              </h3>
              <ul>
                {mine.map((paper) => (
                  <PaperRow key={paper.id} paper={paper} steps={steps} done={done} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}

/** A button that lists every paper with a copy stored in the vault. */
export function DocsButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const steps = useSteps();
  const done = useDone();
  const stored = PAPERS.filter((p) => storedOf(p));

  return (
    <>
      <button type="button" className="v3-pill" onClick={() => dialog.current?.showModal()}>
        <FolderLock size={15} aria-hidden />
        Stored documents
        <span className="v3-count">{stored.length}</span>
      </button>
      <dialog
        ref={dialog}
        className="v3-mapdialog v3-docsdialog"
        aria-labelledby="docs-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="v3-mapdialog-head">
          <h2 id="docs-title" className="v3-h2">
            Stored documents
          </h2>
          <Help label="About stored documents">
            The family&rsquo;s papers with a copy kept here, ready to show or send when an office asks.
          </Help>
          <button type="button" className="v3-iconbtn v3-iconbtn-ink ml-auto" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="v3-docs">
          {FAMILY.map((person) => {
            const mine = stored.filter((p) => p.who === person.id);
            if (mine.length === 0) return null;
            return (
              <section key={person.id} aria-labelledby={`docs-${person.id}`}>
                <h3 id={`docs-${person.id}`} className="v3-vault-name">
                  <Initial id={person.id} />
                  {person.name}
                </h3>
                <ul>
                  {mine.map((paper) => {
                    const copy = storedOf(paper);
                    const valid = paper.expires ? `, valid to ${monthYear(paper.expires)}` : "";
                    const body = (
                      <>
                        <FileText size={17} strokeWidth={1.8} className="v3-vdoc-icon" aria-hidden />
                        <span className="min-w-0">
                          <span className="block font-semibold">{paper.title}</span>
                          <span className="v3-vdoc-why">
                            {copy && `Stored ${short(copy.day)} ${where(copy.channel)}`}
                            {valid}
                          </span>
                        </span>
                        {paper.letter ? <ChevronRight size={16} className="mt-1 text-muted" aria-hidden /> : <span />}
                      </>
                    );
                    return (
                      <li key={paper.id} className="v3-vdoc">
                        {paper.letter ? (
                          <Link href={`/v3/letters/${paper.letter}`} className="v3-vdoc-row" onClick={() => dialog.current?.close()}>
                            {body}
                          </Link>
                        ) : (
                          <div className="v3-vdoc-row">{body}</div>
                        )}
                        {copy && <PaperButton paper={paper} start="original" copy={copy} status={paperStatus(paper, steps, done)} />}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </dialog>
    </>
  );
}
