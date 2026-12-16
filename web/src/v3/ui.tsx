import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { FAMILY, KIND_LABEL, KIND_MEANING, PEOPLE, type Kind, type PersonId } from "./data";
import { Help } from "./Help";

/** The four date marks. The kind shows once, as its shape; the key explains it. */
export function Mark({ kind, done = false, size = 12 }: { kind: Kind; done?: boolean; size?: number }) {
  if (done) {
    return <Check className="v3-mark text-muted" size={size} strokeWidth={3} aria-hidden />;
  }
  return (
    <svg className="v3-mark" width={size} height={size} viewBox="0 0 12 12" aria-hidden>
      {kind === "deadline" && <circle cx="6" cy="6" r="5" fill="var(--v3-deadline)" />}
      {kind === "window" && <rect x="0" y="3.5" width="12" height="5" rx="2.5" fill="var(--v3-window)" />}
      {kind === "suggested" && <circle cx="6" cy="6" r="4.25" fill="none" stroke="var(--v3-ring)" strokeWidth="1.5" />}
      {kind === "fixed" && <rect x="1.5" y="1.5" width="9" height="9" rx="1" fill="var(--v3-fixed)" />}
    </svg>
  );
}

/** What the four date marks mean, for a ? beside a planner or a list. */
export function MarksKey() {
  const kinds: Kind[] = ["deadline", "window", "suggested", "fixed"];
  return (
    <span className="v3-markskey">
      {kinds.map((kind) => (
        <span key={kind} className="v3-markskey-row">
          <Mark kind={kind} />
          <span>
            <b>{KIND_LABEL[kind]}:</b> {KIND_MEANING[kind]}.
          </span>
        </span>
      ))}
    </span>
  );
}

export function Initial({ id, large = false }: { id: PersonId; large?: boolean }) {
  return (
    <span className={`v3-initial ${large ? "v3-initial-lg" : ""}`} aria-hidden>
      {PEOPLE[id].initial}
    </span>
  );
}

/** Initials in lane order, with the names for screen readers. */
export function Initials({ ids }: { ids: PersonId[] }) {
  const ordered = FAMILY.filter((p) => ids.includes(p.id));
  return (
    <span className="inline-flex gap-[3px]">
      {ordered.map((p) => (
        <Initial key={p.id} id={p.id} />
      ))}
      <span className="sr-only">{ordered.map((p) => p.name).join(", ")}</span>
    </span>
  );
}

/** A page title, with a ? for anything that needs explaining and room for one action. */
export function PageHead({ title, help, action }: { title: string; help?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 items-center gap-3">
        <h1 className="v3-h1">{title}</h1>
        {help && <Help label={`About ${title}`}>{help}</Help>}
      </div>
      {action && <div className="lg:mb-2">{action}</div>}
    </header>
  );
}
