"use client";

import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { loadDemoAgain, useV3State } from "./store";

/** The family's own data. Gone, page by page, once they ask to be forgotten. */
export function Personal({ children }: { children: ReactNode }) {
  const { forgotten } = useV3State();
  if (forgotten) return <Forgotten />;
  return <div data-v3-personal="">{children}</div>;
}

export function Forgotten() {
  return (
    <section className="max-w-[58ch] py-14" aria-labelledby="forgotten-title">
      <h1 id="forgotten-title" className="v3-h1">
        Nothing saved
      </h1>
      <p className="v3-lede">
        Your plan, letters, checked messages and dates were emptied, as you asked. For a real family nothing comes
        back.
      </p>
      <p className="mt-2 text-muted">To start again, write to Dubai Welcome on WhatsApp.</p>
      <button type="button" onClick={loadDemoAgain} className="v3-btn v3-btn-quiet mt-7">
        <RotateCcw size={16} strokeWidth={2} aria-hidden />
        Demo only: load the made-up family again
      </button>
    </section>
  );
}
