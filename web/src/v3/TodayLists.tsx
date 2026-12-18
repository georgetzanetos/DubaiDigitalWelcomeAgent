"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { showToast } from "@/lib/toast";
import { CHAT, CHECKED, NEED_LABEL, SAMPLE_LETTER, STEP_BY_ID, TODAY, byDate, isDone, nextStep, type Step } from "./data";
import { addDays, short, type Day } from "./dates";
import { Help } from "./Help";
import { check } from "./scam";
import { setDone, useDone, useLetters, useSteps, type Channel } from "./store";
import { useChats, type Msg } from "./chats";
import { Initials, Mark, MarksKey } from "./ui";

// Below the next step on Today: the rest of this week, what needs the family, and what
// Dubai Welcome did with their messages. The whole plan stays on Calendar and Move plan.

const WEEK_END = addDays(TODAY, 6);

function weekDate(step: Step): string {
  if (step.end && step.date > TODAY) return `Opens ${short(step.date)}`;
  if (step.end) return `Until ${short(step.end)}`;
  return step.time ? `${short(step.date)}, ${step.time}` : short(step.date);
}

function Head({ id, title, help, link }: { id: string; title: string; help?: ReactNode; link?: { href: string; label: string } }) {
  return (
    <div className="v3-todayhead">
      <div className="flex items-center gap-3">
        <h2 id={id} className="v3-h2">
          {title}
        </h2>
        {help && <Help label={`About ${title}`}>{help}</Help>}
      </div>
      {link && (
        <Link href={link.href} className="v3-link shrink-0 text-[14px] font-semibold">
          {link.label}
        </Link>
      )}
    </div>
  );
}

/** Steps open in the next seven days, apart from the next step shown above. */
function ThisWeek({ rows }: { rows: Step[] }) {
  return (
    <section aria-labelledby="week-title" className="min-w-0">
      <Head id="week-title" title="This week" help={<MarksKey />} link={{ href: "/v3/calendar", label: "Whole calendar" }} />
      {rows.length === 0 ? (
        <p className="v3-todayempty">Nothing else this week.</p>
      ) : (
        <ul>
          {rows.map((step) => (
            <li key={step.id} className="v3-todayrow">
              <Link href={`/v3/plan#${step.id}`} className="v3-todayrow-open">
                <Mark kind={step.kind} />
                <span className="min-w-0">
                  <span className="block font-semibold">{step.short}</span>
                  <span className="v3-todayrow-meta">
                    {weekDate(step)}
                    {step.check ? ", check" : ""}
                  </span>
                </span>
                <Initials ids={step.who} />
              </Link>
              {step.kind === "fixed" ? (
                <span className="v3-tick-space" aria-hidden />
              ) : (
                <button
                  type="button"
                  className="v3-tick"
                  aria-pressed={false}
                  aria-label={`${step.short}: mark as done`}
                  onClick={() => {
                    setDone(step.id, true);
                    showToast({ message: `Done: ${step.short}`, action: { label: "Undo", run: () => setDone(step.id, false) } });
                  }}
                >
                  <Check size={15} strokeWidth={2.6} aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Late steps and letters still waiting on the family. Scam checks stay on Scam check. */
function NeedsYou({ shown }: { shown: ReadonlySet<string> }) {
  const steps = useSteps();
  const done = useDone();
  const letters = useLetters();

  const late = steps.filter((s) => !isDone(s, done) && s.kind !== "fixed" && (s.end ?? s.date) < TODAY).sort(byDate);
  const waiting = letters
    .filter((l) => l.need !== "info")
    .map((letter) => {
      const own = steps.filter((s) => s.source.type === "letter" && s.source.letter === letter.id).sort(byDate);
      return { letter, step: own.find((s) => s.date === letter.due) ?? own[0] };
    })
    .filter(({ step }) => !step || (!isDone(step, done) && !shown.has(step.id)))
    .sort((a, b) => (a.letter.due ?? "9").localeCompare(b.letter.due ?? "9"));

  return (
    <section aria-labelledby="needs-title" className="min-w-0">
      <Head id="needs-title" title="Needs you" link={{ href: "/v3/letters", label: "All letters" }} />
      {late.length + waiting.length === 0 && <p className="v3-todayempty">Nothing else needs you right now.</p>}
      <ul>
        {late.map((step) => (
          <li key={step.id} className="v3-todayrow">
            <Link href={`/v3/plan#${step.id}`} className="v3-todayrow-open">
              <Mark kind={step.kind} />
              <span className="min-w-0">
                <span className="block font-semibold">{step.short}</span>
                <span className="v3-todayrow-meta v3-todayrow-late">Late: was {short(step.end ?? step.date)}</span>
              </span>
              <Initials ids={step.who} />
            </Link>
          </li>
        ))}

        {waiting.map(({ letter, step }) => (
          <li key={letter.id} className="v3-todayrow">
            <Link href={`/v3/letters/${letter.id}`} className="v3-todayrow-open">
              {step ? <Mark kind={step.kind} /> : <span aria-hidden />}
              <span className="min-w-0">
                <span className="block font-semibold">{letter.title}</span>
                <span className="v3-todayrow-meta">
                  <span className="v3-need" data-need={letter.need}>
                    {NEED_LABEL[letter.need]}
                  </span>
                  {step && <>, {short(step.date)}</>}
                </span>
              </span>
              <Initials ids={letter.for} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface Event {
  id: string;
  day: Day;
  time: string;
  channel: Channel;
  text: string;
  href: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** What Dubai Welcome saved or checked from the family's messages, newest first. */
function useEvents(titles: Record<string, string>): Event[] {
  const chats = useChats();
  const events: Event[] = [];

  // The WhatsApp record the demo starts from.
  CHAT.forEach((m, i) => {
    if (m.from !== "agent") return;
    for (const block of m.blocks) {
      if (block.type !== "saved") continue;
      const read = CHAT.slice(Math.max(0, i - 3), i)
        .flatMap((x) => x.blocks)
        .find((b) => b.type === "reading");
      const letter = read?.type === "reading" ? read.letter : null;
      const title = letter ? (titles[letter] ?? "a letter") : null;
      events.push({
        id: `${m.id}-saved`,
        day: m.day,
        time: m.time,
        channel: "whatsapp",
        text: title ? `Added ${plural(block.steps.length, "date", "dates")} from “${title}”` : `Saved your move plan: ${block.steps.length} steps`,
        href: letter ? `/v3/letters/${letter}` : "/v3/plan",
      });
    }
  });
  const byDay = new Map<Day, { time: string; ids: string[] }>();
  for (const m of CHAT) {
    for (const block of m.blocks) {
      if (m.from !== "agent" || block.type !== "verdict") continue;
      const entry = byDay.get(m.day) ?? { time: m.time, ids: [] };
      entry.time = m.time;
      entry.ids.push(block.message);
      byDay.set(m.day, entry);
    }
  }
  byDay.forEach(({ time, ids }, day) => {
    const scams = ids.filter((id) => {
      const text = CHECKED.find((c) => c.id === id)?.text;
      return text && check(text).level === "scam";
    }).length;
    events.push({
      id: `verdicts-${day}`,
      day,
      time,
      channel: "whatsapp",
      text: scams > 0 ? `Warned you about ${plural(scams, "likely scam", "likely scams")}` : `Checked ${plural(ids.length, "message", "messages")}`,
      href: `/v3/scam-check#${ids[0]}`,
    });
  });

  // Everything sent since, here or on WhatsApp.
  const sent: Msg[] = [...chats.main, ...chats.threads.flatMap((t) => t.messages)];
  for (const m of sent) {
    if (m.role !== "assistant" || !m.reply) continue;
    const r = m.reply;
    const base = { id: m.id, day: m.day, time: m.time, channel: m.channel };
    if (r.kind === "done") {
      const step = STEP_BY_ID[r.id];
      if (step) events.push({ ...base, text: `Marked as done: ${step.short}`, href: `/v3/plan#${step.id}` });
    } else if (r.kind === "sample-saved") {
      events.push({ ...base, text: `Added 1 date from “${SAMPLE_LETTER.title}”`, href: `/v3/letters/${SAMPLE_LETTER.id}` });
    } else if (r.kind === "scam") {
      const verdict = check(r.text);
      events.push({
        ...base,
        text: verdict.level === "scam" ? "Warned you about a likely scam" : `Checked a message: ${verdict.headline.en.toLowerCase()}`,
        href: `/v3/scam-check#${r.checkId}`,
      });
    } else if (r.kind === "rent") {
      events.push({ ...base, text: `Checked a rent in ${r.result.area}`, href: "/v3/home-and-school" });
    } else if (r.kind === "areas") {
      events.push({ ...base, text: "Updated what you're looking for in a home", href: "/v3/home-and-school" });
    }
  }

  return events.sort((a, b) => `${b.day} ${b.time}`.localeCompare(`${a.day} ${a.time}`));
}

function FromChats() {
  const titles = Object.fromEntries(useLetters().map((l) => [l.id, l.title]));
  const events = useEvents(titles).slice(0, 4);
  if (events.length === 0) return null;

  return (
    <section aria-labelledby="chats-title" className="min-w-0">
      <Head
        id="chats-title"
        title="From your chats"
        help="What Dubai Welcome saved or checked from your messages, on WhatsApp and here."
        link={{ href: "/v3/chat", label: "Open the chat" }}
      />
      <ul>
        {events.map((e) => (
          <li key={e.id} className="v3-todayrow">
            <Link href={e.href} className="v3-todayrow-open v3-todayrow-wide">
              <MessageCircle size={15} strokeWidth={2} className="mt-[3px] text-muted" aria-hidden />
              <span className="min-w-0">
                <span className="block font-semibold">{e.text}</span>
                <span className="v3-todayrow-meta">
                  {short(e.day)}, {e.channel === "whatsapp" ? "on WhatsApp" : "in the app"}
                </span>
              </span>
              <ArrowRight size={15} className="mt-[3px] text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TodayLists() {
  const steps = useSteps();
  const done = useDone();
  const next = nextStep(done, TODAY, steps);
  const week = steps
    .filter((s) => s.id !== next?.id && !isDone(s, done) && s.date <= WEEK_END && (s.end ?? s.date) >= TODAY)
    .sort(byDate)
    .slice(0, 5);
  const shown = new Set([...(next ? [next.id] : []), ...week.map((s) => s.id)]);

  return (
    <div className="v3-todaylists">
      <ThisWeek rows={week} />
      <NeedsYou shown={shown} />
      <FromChats />
    </div>
  );
}
