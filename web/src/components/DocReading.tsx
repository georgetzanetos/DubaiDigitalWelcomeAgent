import type { ReactNode } from "react";
import type { SavedDoc } from "@/lib/data";

/**
 * What a document means, in the agent's order (agent/AGENTS.md section 3).
 * "chat" is the compact form in a reply; "page" is the ruled list on the document page.
 */
export function DocReading({ doc, variant = "chat" }: { doc: SavedDoc; variant?: "chat" | "page" }) {
  const r = doc.reading;
  const kind = doc.kind.toLowerCase();
  const rows: [string, ReactNode][] = [
    ["What this is", r.what],
    ["Does it matter", `${r.matters}.`],
    ["By when", r.byWhen ? <q key="by">{r.byWhen}</q> : "No date given."],
    ["If nothing is done", r.ifNothing ? <q key="if">{r.ifNothing}</q> : `The ${kind} does not say.${r.ask ? ` ${r.ask}` : ""}`],
    [
      "Next steps",
      <ol key="steps" className="list-decimal space-y-1 pl-5">
        {r.nextSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>,
    ],
  ];

  if (variant === "page") {
    return (
      <dl className="border-t border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[180px_1fr] sm:gap-4">
            <dt className="text-[15px] text-muted">{label}</dt>
            <dd className="text-[16px] leading-[1.5] font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <dl className="space-y-4 text-[16px] leading-[1.5]">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="font-bold">{label}:</dt>
          <dd className="mt-0.5">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
