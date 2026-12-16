"use client";

import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { loadDemoAgain, useV2State } from "./store_AD";

/** The family's own data. Gone, page by page, once they ask to be forgotten. */
export function Personal({ children }: { children: ReactNode }) {
  const { forgotten } = useV2State();
  if (forgotten) return <Forgotten />;
  return <div data-v2-personal="">{children}</div>;
}

export function Forgotten() {
  return (
    <section className="max-w-[58ch] py-14" aria-labelledby="forgotten-title">
      <h1 id="forgotten-title" className="v2-h1">
        Nothing saved
      </h1>
      <p className="v2-lede">
        Your plan, letters, checked messages and dates were emptied, as you asked. For a real family nothing comes
        back.
      </p>
      <p className="mt-2 text-muted">To start again, write to Dubai Welcome on WhatsApp.</p>
      <button type="button" onClick={loadDemoAgain} className="v2-btn v2-btn-quiet mt-7">
        <RotateCcw size={16} strokeWidth={2} aria-hidden />
        Demo only: load the made-up family again
      </button>
    </section>
  );
}
