"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import { CalendarDays, FolderOpen, Mail, MapPin, MessageCircle } from "lucide-react";
import { Page, PageHeader } from "@/components/ui";
import { setThemeChoice, useThemeChoice, type ThemeChoice } from "@/lib/theme";
import { clearChats, useChats } from "@/lib/chats";
import { newChat } from "@/lib/conversation";
import { clearSaved, useSaved } from "@/lib/timeline";

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Match this device" },
];

// Apps Dubai Welcome could work with. None is connected in this test version.
const CONNECTORS: { name: string; detail: string; icon: ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  {
    name: "WhatsApp",
    detail: "Send a photo of a letter from WhatsApp, and get your reminders there.",
    icon: MessageCircle,
  },
  {
    name: "Email",
    detail: "Gmail or Outlook. Forward a letter or notice, and Dubai Welcome reads only what you forward.",
    icon: Mail,
  },
  {
    name: "Calendar",
    detail: "Google, Apple or Outlook Calendar. Adds the dates you agree to save, with the line they came from.",
    icon: CalendarDays,
  },
  {
    name: "Google Maps",
    detail: "Directions and travel time to an appointment, from where you are.",
    icon: MapPin,
  },
  {
    name: "Files",
    detail: "Google Drive, iCloud or OneDrive. Pick a letter you already keep there.",
    icon: FolderOpen,
  },
];

export function SettingsView() {
  const theme = useThemeChoice();
  const saved = useSaved();
  const chats = useChats().length;
  const [cleared, setCleared] = useState(false);
  const count = saved.docs.length;
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

  return (
    <Page>
      <PageHeader title="Settings" subtitle="How Dubai Welcome looks and what it keeps." />

      <div className="mt-8 max-w-[760px] lg:mt-[42px]">
        <Section title="Appearance">
          <fieldset>
            <legend className="sr-only">Theme</legend>
            <div className="flex flex-wrap gap-3">
              {THEMES.map(({ value, label }) => (
                <label
                  key={value}
                  className="flex h-[46px] cursor-pointer items-center gap-3 rounded-[10px] border border-line bg-surface px-4 text-[15px] font-semibold has-[:checked]:border-dark-teal has-[:checked]:bg-honey has-[:checked]:text-dark-teal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber"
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

        <Section title="Connectors" id="connectors">
          <p className="text-[16px]">Connect Dubai Welcome to apps you already use.</p>
          <ul className="mt-5 divide-y divide-line rounded-[12px] border border-line bg-surface">
            {CONNECTORS.map(({ name, detail, icon: Icon }) => (
              <li key={name} className="flex items-start gap-4 px-4 py-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-tile text-ink">
                  <Icon size={19} strokeWidth={1.6} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[16px] font-semibold">{name}</span>
                    <span className="rounded-full border border-line px-2 py-px text-[12px] font-semibold whitespace-nowrap text-muted">
                      Coming soon
                    </span>
                  </span>
                  <span className="mt-1 block text-[14px] leading-snug text-muted">{detail}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] text-muted">
            None of these is connected in this test version. When they are, Dubai Welcome will ask before it reads or
            saves anything, and it will never send a message or book anything for you.
          </p>
        </Section>

        <Section title="Language">
          <p className="text-[16px]">Dubai Welcome replies in the language you write in. Letters can be in Arabic or English.</p>
        </Section>

        <Section title="Saved on this device">
          <ul className="list-disc space-y-1 pl-5 text-[16px]">
            <li>{chats === 0 ? "No chats." : `${plural(chats, "chat")}, without photos.`}</li>
            <li>
              {count === 0
                ? "No letters saved from chat."
                : `${plural(count, "letter")} you saved from chat, with ${count === 1 ? "its date" : "their dates"}.`}
            </li>
          </ul>
          <button
            type="button"
            disabled={count === 0 && chats === 0}
            onClick={() => {
              clearSaved();
              clearChats();
              newChat();
              setCleared(true);
            }}
            className="mt-4 inline-flex h-[44px] items-center rounded-[10px] border border-line bg-surface px-[17px] text-[15px] font-semibold text-ink hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear saved items
          </button>
          <p role="status" className="mt-3 text-[14px] text-muted">
            {cleared && count === 0 && chats === 0
              ? "Cleared. Your chats are gone, and your calendar and vault are back to the demo items."
              : ""}
          </p>
        </Section>

        <Section title="About this version" id="about">
          <ul className="list-disc space-y-2 pl-5 text-[16px]">
            <li>This is a test version. Use made-up documents only, never real passports, IDs or bank details.</li>
            <li>Dubai Welcome explains letters and helps you prepare. It never files, pays, books or signs in to anything for you.</li>
          </ul>
        </Section>
      </div>
    </Page>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 border-b border-line py-7 first:pt-0">
      <h2 className="mb-4 text-[20px] font-semibold">{title}</h2>
      {children}
    </section>
  );
}
