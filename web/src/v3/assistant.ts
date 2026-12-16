import { FAMILY, TODAY, byDate, isDone, type Letter, type Step } from "./data";
import { findLinks } from "./scam";
import { findArea, sizeKey, type Brief, type HomeType, type RentResult, type SizeKey } from "./homes/engine";

// A stand-in for the Welcome agent until it is connected: it answers from the family's
// plan and letters only, in the brand voice (short, plain, every date with where it
// comes from). Swap `answer` for a call to the agent when the backend exists.

export type Reply =
  | { kind: "text"; text: string }
  /** What can be asked, with a few questions to tap. */
  | { kind: "help" }
  | { kind: "steps"; text: string; ids: string[] }
  /** One step's date, and the line it comes from. */
  | { kind: "date"; id: string }
  /** A letter in plain words. */
  | { kind: "letter"; id: string }
  | { kind: "ask-done"; id: string; answer?: "yes" | "no" }
  | { kind: "done"; id: string; next?: string }
  /** A message checked for scams, kept as `checkId` in the store. */
  | { kind: "scam"; checkId: string; text: string }
  | { kind: "upload" }
  | { kind: "sample"; answer?: "yes" | "no" }
  | { kind: "sample-saved" }
  | { kind: "ask-forget"; answer?: "yes" | "no" }
  /** A rent checked against the area's usual range, kept in Home and school. */
  | { kind: "rent"; result: RentResult }
  /** The areas that fit the brief best, after any change to it. */
  | { kind: "areas"; changed: string[]; options: { id: string; name: string; rent: number; commute: number | null; schools: string[] }[] };

export interface Context {
  steps: readonly Step[];
  letters: readonly Letter[];
  done: ReadonlySet<string>;
  brief: Brief;
}

/** What `answer` decided, before anything is saved. */
export type Intent =
  | Exclude<Reply, { kind: "rent" } | { kind: "areas" }>
  | { kind: "check"; text: string }
  | { kind: "rent-check"; area: string; size: SizeKey; rent: number }
  | { kind: "brief"; changes: Partial<Brief>; changed: string[] };

// Amounts of money in a sentence: "150k", "AED 150,000", "150 000". Small numbers are bedrooms or minutes.
function amounts(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(/(\d{1,3}(?:[,\s]\d{3})+|\d+(?:\.\d+)?)\s*(k|thousand)?\b/gi)) {
    const n = Number(m[1].replace(/[,\s]/g, "")) * (m[2] ? 1000 : 1);
    if (n >= 10_000) out.push(n);
  }
  return out;
}

const bedrooms = (low: string) => {
  if (/\bstudio\b/.test(low)) return 0;
  const m = low.match(/\b(\d)\s*-?\s*(?:bed(?:room)?s?|br|bhk)\b/);
  return m ? Number(m[1]) : null;
};

const homeType = (low: string): HomeType | null =>
  /\b(villa|townhouse)s?\b/.test(low) ? "villa" : /\b(flat|apartment)s?\b/.test(low) ? "apartment" : null;

/** Changes to the Home and school brief in a sentence, such as "budget 220k, near the metro". */
function briefChanges(low: string, brief: Brief): { changes: Partial<Brief>; changed: string[] } {
  const changes: Partial<Brief> = {};
  const changed: string[] = [];
  const money = amounts(low);
  if (money.length && /\b(budget|up to|max(imum)?|afford|spend)\b/.test(low)) {
    changes.budget = money[0];
    changed.push(`budget AED ${money[0].toLocaleString("en")} a year`);
  }
  const home = homeType(low);
  if (home && home !== brief.home) {
    changes.home = home;
    changed.push(home === "villa" ? "a villa or townhouse" : "a flat");
  }
  const beds = bedrooms(low);
  if (beds != null && beds !== brief.bedrooms) {
    changes.bedrooms = beds;
    changed.push(beds === 0 ? "a studio" : `${beds} bedrooms`);
  }
  const mins = low.match(/\b(\d{2})\s*(?:min|mins|minutes)\b/);
  if (mins && /\b(drive|commute|work|office|max|up to|within)\b/.test(low)) {
    changes.maxCommute = Number(mins[1]);
    changed.push(`up to ${mins[1]} minutes to work`);
  }
  if (/\b(near|close to|by) (the )?metro\b/.test(low)) {
    changes.metro = true;
    changed.push("near the metro");
  }
  if (/\bunfurnished\b/.test(low)) {
    changes.furnished = false;
    changed.push("unfurnished");
  } else if (/\bfurnished\b/.test(low)) {
    changes.furnished = true;
    changed.push("furnished");
  }
  return { changes, changed };
}

const STOP = new Set(
  "a an and are about any as at be by can could did do does done for from get got have how i i've in is it its me my need needs next of on or our please say said she so the their them then there this to us was we what whats when where which who will with you your".split(
    " ",
  ),
);

// Words people use for a step that its title does not say.
const ALSO: Record<string, string> = {
  attest: "attestation certificates degree marriage birth documents",
  "tc-request": "transfer certificate school",
  "tc-due": "transfer certificate school",
  "sam-deposit": "deposit school fee pay registration",
  "lea-assess": "assessment interview test school",
  "entry-permit": "visa permit work",
  "tom-visa": "visa residence",
  "family-visas": "visa residence family",
  "tom-eid": "emirates id eid biometrics fingerprints",
  "tom-medical": "medical fitness blood xray",
  movers: "movers moving shipping quote boxes",
  "bo-titre": "dog vet rabies blood titre",
  "bo-permit": "dog import permit",
  "bo-flies": "dog flight",
  "bo-vaccine": "dog vaccine microchip",
  rent: "tenancy contract lease landlord home house villa",
  ejari: "ejari tenancy register",
  dewa: "electricity water dewa",
  bank: "bank account",
  offer: "offer job contract sign letter",
  flights: "flight flights tickets",
  arrive: "arrive arrival land landing fly",
  "insurance-details": "insurance health",
};

const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w));

// "attestation" finds "attest", "certificates" finds "certificate".
const stem = (w: string) => w.replace(/(ations?|ions?|ing|ed|es|s)$/, "").slice(0, 6);

function score(query: string[], haystack: string): number {
  const hay = new Set(words(haystack).map(stem));
  return query.reduce((n, w) => n + (hay.has(stem(w)) ? 1 : 0), 0);
}

function bestStep(query: string[], ctx: Context, open = true): Step | undefined {
  const people = (s: Step) => s.who.map((id) => FAMILY.find((p) => p.id === id)?.name ?? "").join(" ");
  const ranked = ctx.steps
    .filter((s) => !open || !isDone(s, ctx.done))
    .map((s) => ({ s, n: score(query, `${s.title} ${s.short} ${ALSO[s.id] ?? ""}`) + 0.5 * score(query, people(s)) }))
    .filter((x) => x.n >= 1)
    .sort((a, b) => b.n - a.n || byDate(a.s, b.s));
  return ranked[0]?.s;
}

function bestLetter(query: string[], ctx: Context): Letter | undefined {
  const ranked = ctx.letters
    .map((l) => ({ l, n: score(query, `${l.title} ${l.from}`) }))
    .filter((x) => x.n >= 1)
    .sort((a, b) => b.n - a.n);
  return ranked[0]?.l;
}

/** The next steps still to do, nearest first. */
export function upcoming(ctx: Context, count = 3): Step[] {
  return ctx.steps
    .filter((s) => !isDone(s, ctx.done) && (s.end ?? s.date) >= TODAY && s.id !== "arrive")
    .sort(byDate)
    .slice(0, count);
}

const looksForwarded = (text: string) =>
  findLinks(text).length > 0 ||
  /[؀-ۿ]/.test(text) ||
  /\b(otp|one[- ]time code|verification code)\b/i.test(text) ||
  (/\b(pay|fine|deposit|transfer|customs|parcel|refund|prize|won)\b/i.test(text) && /\b(aed|dhs?|dirhams?|\d{2,})\b/i.test(text));

/** Reads what the family wrote and decides what to answer. */
export function answer(text: string, ctx: Context): Intent {
  const low = text.toLowerCase().trim();
  const query = words(text);

  if (/\bforget me\b/.test(low)) return { kind: "ask-forget" };
  if (findLinks(text).length > 0) return { kind: "check", text };

  // "Is 150k fair for a 3-bed villa in Mirdif?"
  const area = findArea(text);
  const money = amounts(text);
  if (area && money.length && /\b(rent|fair|price|asking|ask(ed|s)?|cost|pay|offer(ed)?|per year|a year|villa|flat|apartment|bed|studio)\b/.test(low)) {
    const beds = bedrooms(low) ?? ctx.brief.bedrooms;
    return { kind: "rent-check", area: area.id, size: sizeKey(homeType(low) ?? ctx.brief.home, beds), rent: money[0] };
  }

  if (/\b(budget|we want|we need|looking for|prefer|instead|rather|change|bedrooms?|commute|drive|metro|furnished)\b/.test(low)) {
    const { changes, changed } = briefChanges(low, ctx.brief);
    if (changed.length) return { kind: "brief", changes, changed };
  }
  if (/\b(where (should|can|could|do|to) (we )?live|which areas?|what areas?|best areas?|neighbou?rhoods?|home and school|schools? near)\b/.test(low)) {
    return { kind: "brief", changes: {}, changed: [] };
  }

  if (looksForwarded(text)) return { kind: "check", text };

  if (/^(done|finished|sent|paid|booked)\b|\b(i('ve| have)?|we('ve| have)?) (done|sent|paid|booked|finished)\b/.test(low)) {
    const step = bestStep(query.filter((w) => !/^(done|finished|sent|paid|booked)$/.test(w)), ctx);
    if (step) return { kind: "ask-done", id: step.id };
    return { kind: "text", text: "Which step is done? Tell me in a few words, for example: done, attest certificates." };
  }

  if (/\b(next|due|to ?do|coming up|this week|what now|first)\b/.test(low) && !/\bwhen\b/.test(low)) {
    const ids = upcoming(ctx).map((s) => s.id);
    return ids.length ? { kind: "steps", text: "Next up:", ids } : { kind: "text", text: "Nothing is open. Everything in your plan is done." };
  }

  const aboutLetter = /\b(letter|mean|means|say|says|email|read)\b/.test(low);
  if (aboutLetter) {
    const letter = bestLetter(query, ctx);
    if (letter) return { kind: "letter", id: letter.id };
  }

  const step = bestStep(query, ctx) ?? bestStep(query, ctx, false);
  if (step) return { kind: "date", id: step.id };

  const letter = bestLetter(query, ctx);
  if (letter) return { kind: "letter", id: letter.id };

  if (/\b(when|date|deadline|by when|how long|until)\b/.test(low)) {
    return { kind: "text", text: "Which step or letter? For example: when is the school deposit?" };
  }
  return { kind: "help" };
}
