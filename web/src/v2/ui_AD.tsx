import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { FAMILY, KIND_LABEL, KIND_MEANING, PEOPLE, type Kind, type PersonId } from "./data_AD";

/** The four date marks. The kind shows once, as its shape; the key explains it. */
export function Mark({ kind, done = false, size = 12 }: { kind: Kind; done?: boolean; size?: number }) {
  if (done) {
    return <Check className="v2-mark text-muted" size={size} strokeWidth={3} aria-hidden />;
  }
  return (
    <svg className="v2-mark" width={size} height={size} viewBox="0 0 12 12" aria-hidden>
      {kind === "deadline" && <circle cx="6" cy="6" r="5" fill="var(--v2-deadline)" />}
      {kind === "window" && <rect x="0" y="3.5" width="12" height="5" rx="2.5" fill="var(--v2-window)" />}
      {kind === "suggested" && <circle cx="6" cy="6" r="4.25" fill="none" stroke="var(--v2-ring)" strokeWidth="1.5" />}
      {kind === "fixed" && <rect x="1.5" y="1.5" width="9" height="9" rx="1" fill="var(--v2-fixed)" />}
    </svg>
  );
}

export function Legend({ className = "" }: { className?: string }) {
  const kinds: Kind[] = ["deadline", "window", "suggested", "fixed"];
  return (
    <ul className={`v2-legend ${className}`} aria-label="What the marks mean">
      {kinds.map((kind) => (
        <li key={kind}>
          <Mark kind={kind} />
          <span>
            <b>{KIND_LABEL[kind]}</b>: {KIND_MEANING[kind]}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Initial({ id, large = false }: { id: PersonId; large?: boolean }) {
  return (
    <span className={`v2-initial ${large ? "v2-initial-lg" : ""}`} aria-hidden>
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

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="v2-h1">{title}</h1>
      {children && <div className="v2-lede">{children}</div>}
    </header>
  );
}
