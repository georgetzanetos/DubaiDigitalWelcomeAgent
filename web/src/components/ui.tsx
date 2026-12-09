import Link from "next/link";
import { ArrowRight, ChevronLeft, FileText, NotebookText } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { SavedDoc } from "@/lib/data";

type LinkProps = ComponentProps<typeof Link>;

const base =
  "inline-flex items-center gap-3 whitespace-nowrap font-semibold transition-colors";

/** Outlined button on the canvas ("Ask Dubai Welcome", "Read source"). */
export function OutlineLink({ children, className = "", ...props }: LinkProps & { children: ReactNode }) {
  return (
    <Link
      {...props}
      className={`${base} h-[46px] rounded-[10px] border border-line bg-surface px-[17px] text-[15px] text-ink hover:border-ink/40 ${className}`}
    >
      {children}
      <ArrowRight size={16} strokeWidth={1.6} />
    </Link>
  );
}

export function OutlineButton({
  children,
  className = "",
  ...props
}: ComponentProps<"button"> & { children: ReactNode }) {
  return (
    <button
      type="button"
      {...props}
      className={`${base} h-[46px] rounded-[10px] border border-line bg-surface px-[17px] text-[15px] text-ink hover:border-ink/40 ${className}`}
    >
      {children}
      <ArrowRight size={16} strokeWidth={1.6} />
    </button>
  );
}

/** Soft Amber cues action ("Read source letter"). */
export function AmberLink({ children, className = "", ...props }: LinkProps & { children: ReactNode }) {
  return (
    <Link
      {...props}
      className={`${base} h-[46px] rounded-[8px] bg-amber px-[17px] text-[15px] text-dark-teal hover:bg-[#eaad6c] ${className}`}
    >
      {children}
      <ArrowRight size={16} strokeWidth={1.6} />
    </Link>
  );
}

/** Text link with a trailing arrow ("Full calendar →"). */
export function ArrowLink({ children, className = "", ...props }: LinkProps & { children: ReactNode }) {
  return (
    <Link
      {...props}
      className={`${base} text-[14px] text-ink underline-offset-4 hover:underline ${className}`}
    >
      {children}
      <ArrowRight size={15} strokeWidth={1.6} />
    </Link>
  );
}

export function DocTile({ doc, size = 41 }: { doc: Pick<SavedDoc, "kind">; size?: number }) {
  const Icon = doc.kind === "Note" ? NotebookText : FileText;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink"
      style={{ width: size, height: size }}
    >
      <Icon size={18} strokeWidth={1.6} />
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  action,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.01em] text-ink lg:text-[58px]">
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-[17px] text-muted">{subtitle}</p>}
      </div>
      {action && <div className="lg:mb-3">{action}</div>}
    </header>
  );
}

/** Main column padding shared by every page. */
export function Page({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-[1212px] px-4 pt-6 pb-16 sm:px-8 lg:px-[50px] lg:pt-[62px] ${className}`}>
      {children}
    </div>
  );
}

/** "‹ Vault": back to the page this one sits under. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="-ml-1 inline-flex max-w-full items-center gap-1 text-[14px] font-semibold text-muted hover:text-ink"
    >
      <ChevronLeft size={18} strokeWidth={1.7} className="shrink-0" />
      <span className="truncate">{children}</span>
    </Link>
  );
}
