"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import { CalendarDays, Mail, MessageCircle, RotateCcw } from "lucide-react";
import { setThemeChoice, useThemeChoice, type ThemeChoice } from "@/lib/theme";
import { clearChats, useChats } from "./chats";
import { Help } from "./Help";
import { forgetEverything, loadDemoAgain, useV3State } from "./store";

// Laid out like the Settings page of the original app (app/(dashboard)/settings).

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Match this device" },
];

const APPS: { name: string; status: string; on: boolean; icon: ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { name: "WhatsApp", status: "Connected (demo)", on: true, icon: MessageCircle },
  { name: "Email", status: "Coming soon", on: false, icon: Mail },
  { name: "Calendar", status: "Coming soon", on: false, icon: CalendarDays },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function Settings() {
  const theme = useThemeChoice();
  const { forgotten, done, checked, sample, rentChecks } = useV3State();
  const chats = useChats().threads.length + 1;
  const [asking, setAsking] = useState(false);

  return (
    <div className="max-w-[760px]">
      <Section title="Appearance">
        <fieldset>
          <legend className="sr-only">Theme</legend>
          <div className="flex flex-wrap gap-3">
            {THEMES.map(({ value, label }) => (
              <label
                key={value}
                className="flex h-[46px] cursor-pointer items-center rounded-[10px] border border-line bg-surface px-4 text-[15px] font-semibold has-[:checked]:border-honey has-[:checked]:bg-honey has-[:checked]:text-dark-teal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber"
              >
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={theme === value}
                  onChange={() => setThemeChoice(value)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </Section>

      <Section
        title="Connected apps"
        help="What you send on WhatsApp shows up in your chat here, and what you add here is there too. Nothing is sent or booked for you."
      >
        <ul className="divide-y divide-line rounded-[12px] border border-line bg-surface">
          {APPS.map(({ name, status, on, icon: Icon }) => (
            <li key={name} className="flex items-center gap-4 px-4 py-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-tile text-ink">
                <Icon size={19} strokeWidth={1.6} />
              </span>
              <span className="min-w-0 flex-1 text-[16px] font-semibold">{name}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold whitespace-nowrap ${
                  on ? "bg-honey text-dark-teal" : "border border-line text-muted"
                }`}
              >
                {status}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Saved on this device"
        help="This demo keeps everything in this browser and sends nothing anywhere."
      >
        {forgotten ? (
          <>
            <p role="status" className="text-[16px] font-semibold">
              Everything is emptied.
            </p>
            <button
              type="button"
              onClick={loadDemoAgain}
              className="mt-4 inline-flex h-[44px] items-center gap-2 rounded-[10px] border border-line bg-surface px-[17px] text-[15px] font-semibold text-ink hover:border-ink/40"
            >
              <RotateCcw size={16} aria-hidden />
              Demo only: load the made-up family again
            </button>
          </>
        ) : (
          <>
            <ul className="list-disc space-y-1 pl-5 text-[16px]">
              <li>{plural(chats, "chat")}</li>
              <li>{plural(done.length, "step")} marked done</li>
              <li>
                {plural(checked.length + rentChecks.length + (sample ? 1 : 0), "check")} and letters saved
              </li>
            </ul>

            {asking ? (
              <div
                className="mt-5 rounded-[12px] border border-line bg-surface p-5"
                role="alertdialog"
                aria-labelledby="confirm-q"
                aria-describedby="confirm-d"
              >
                <p id="confirm-q" className="text-[17px] font-semibold">
                  Shall I empty your plan?
                </p>
                <p id="confirm-d" className="mt-1 text-muted">
                  This cannot be undone.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="v3-btn v3-btn-danger"
                    autoFocus
                    onClick={() => {
                      forgetEverything();
                      clearChats();
                      setAsking(false);
                    }}
                  >
                    Yes, empty it
                  </button>
                  <button type="button" className="v3-btn v3-btn-quiet" onClick={() => setAsking(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAsking(true)}
                  className="inline-flex h-[44px] items-center rounded-[10px] border border-line bg-surface px-[17px] text-[15px] font-semibold text-ink hover:border-ink/40"
                >
                  Forget me
                </button>
                <Help label="About Forget me">
                  Empties the plan, letters and chats on this device. On WhatsApp, write “forget me”: you’re asked first,
                  and messages you already sent stay in WhatsApp.
                </Help>
              </div>
            )}
          </>
        )}
      </Section>
    </div>
  );
}

function Section({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
  return (
    <section className="border-b border-line py-7 first:pt-0 last:border-b-0">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="text-[20px] font-semibold">{title}</h2>
        {help && <Help label={`About ${title}`}>{help}</Help>}
      </div>
      {children}
    </section>
  );
}
