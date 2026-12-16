"use client";

import { useState } from "react";
import { RotateCcw, Trash } from "lucide-react";
import { setThemeChoice, useThemeChoice, type ThemeChoice } from "@/lib/theme";
import { forgetEverything, loadDemoAgain, useV2State } from "./store_AD";

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Same as this device" },
];

export function Settings() {
  const theme = useThemeChoice();
  const { forgotten } = useV2State();
  const [asking, setAsking] = useState(false);
  const [status, setStatus] = useState("");

  return (
    <div className="grid max-w-[720px] gap-12">
      <section aria-labelledby="theme-title">
        <h2 id="theme-title" className="v2-h2">
          Look
        </h2>
        <fieldset className="mt-4">
          <legend className="sr-only">Theme</legend>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((t) => (
              <label key={t.value} className="v2-radio">
                <input
                  type="radio"
                  name="theme"
                  value={t.value}
                  checked={theme === t.value}
                  onChange={() => setThemeChoice(t.value)}
                />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section aria-labelledby="data-title">
        <h2 id="data-title" className="v2-h2">
          What this page keeps
        </h2>
        <p className="mt-3 leading-relaxed">
          This is a demo with a made-up family. It keeps one thing: the steps you mark as done, in this browser only. It
          sends nothing anywhere.
        </p>
      </section>

      <section aria-labelledby="forget-title">
        <h2 id="forget-title" className="v2-h2">
          Forget me
        </h2>
        <p className="mt-3 leading-relaxed">
          Empties the plan, the letters, the checked messages and every date. On WhatsApp, writing “forget me” does the
          same.
        </p>

        {forgotten ? (
          <div className="mt-5">
            <p role="status" className="font-semibold">
              {status || "Everything is emptied."}
            </p>
            <button
              type="button"
              className="v2-btn v2-btn-quiet mt-4"
              onClick={() => {
                loadDemoAgain();
                setStatus("");
              }}
            >
              <RotateCcw size={16} aria-hidden />
              Demo only: load the made-up family again
            </button>
          </div>
        ) : asking ? (
          <div className="v2-confirm mt-5" role="alertdialog" aria-labelledby="confirm-q" aria-describedby="confirm-d">
            <p id="confirm-q" className="text-[17px] font-bold">
              Shall I empty your timeline?
            </p>
            <p id="confirm-d" className="mt-1 text-muted">
              This cannot be undone.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="v2-btn v2-btn-danger"
                autoFocus
                onClick={() => {
                  forgetEverything();
                  setAsking(false);
                  setStatus("Done. Your timeline is empty, and nothing comes back.");
                }}
              >
                Yes, empty it
              </button>
              <button type="button" className="v2-btn v2-btn-quiet" onClick={() => setAsking(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="v2-btn v2-btn-quiet mt-5" onClick={() => setAsking(true)}>
            <Trash size={16} aria-hidden />
            Forget me
          </button>
        )}
      </section>
    </div>
  );
}
