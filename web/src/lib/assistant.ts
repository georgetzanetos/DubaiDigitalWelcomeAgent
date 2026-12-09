import { DOCUMENTS, type SavedDoc } from "./data";
import { longDate } from "./dates";

// A stand-in for the real assistant: it searches only the documents the
// resident saved and answers in the brand voice (brand kit pages 9 and 10).
// Replace `answer` with a call to the agent backend when it exists.

export type Reply =
  | { kind: "date"; headline: string; detail: string; docId: string }
  | { kind: "found"; headline: string; docId: string }
  | { kind: "choose"; text: string; docIds: string[] }
  | { kind: "none"; text: string }
  // Answers in a chat about one document.
  | { kind: "explain"; docId: string }
  | { kind: "steps"; docId: string }
  | { kind: "draft"; docId: string };

const STOP = new Set(
  "a an and are about any did do does for from have i in is it me my need needs of on or say said the to was what when where which who will with you your can could find show open letter letters document documents doc docs thing put saved save please tell".split(
    " ",
  ),
);

const DATE_WORDS = /\b(when|date|deadline|due|by when|what day|how long|until)\b/i;

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9-]+/)
    .filter(Boolean);
}

function score(doc: SavedDoc, terms: string[]): number {
  const haystack = new Set([
    ...words(doc.title),
    ...words(doc.sender),
    ...words(doc.category),
    ...doc.keywords,
  ]);
  const body = doc.body.map((b) => b.text.toLowerCase()).join(" ");
  let s = 0;
  for (const t of terms) {
    if (haystack.has(t)) s += 2;
    else if (body.includes(t)) s += 1;
  }
  return s;
}

function topic(query: string, terms: string[]): string {
  const about = query.match(/\babout\s+(?:my\s+|the\s+)?([^?.!]+)/i);
  if (about) return about[1].trim();
  return terms.slice(-2).join(" ") || "that";
}

export function answer(query: string, docs: SavedDoc[] = DOCUMENTS): Reply {
  const all = words(query);
  const terms = all.filter((w) => !STOP.has(w));
  const asksForDate = DATE_WORDS.test(query);

  // A general request for letters lists what's there.
  if (terms.length === 0) {
    const letters = docs.filter((d) => d.kind === "Letter");
    if (/\bletters?\b/i.test(query) && letters.length > 1) {
      return {
        kind: "choose",
        text: `I found ${listTitles(letters)}. Which one would you like?`,
        docIds: letters.map((d) => d.id),
      };
    }
    return {
      kind: "none",
      text: "Ask about something you’ve saved, or share a letter you’d like help reading.",
    };
  }

  const ranked = docs.map((doc) => ({ doc, s: score(doc, terms) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s);

  if (ranked.length === 0) {
    return {
      kind: "none",
      text: `I couldn’t find a saved letter about ${topic(query, terms)}. Do you remember who sent it?`,
    };
  }

  const best = ranked[0];
  const tied = ranked.filter((r) => r.s === best.s);
  if (tied.length > 1) {
    return {
      kind: "choose",
      text: `I found ${listTitles(tied.map((r) => r.doc))}. Which one would you like?`,
      docIds: tied.map((r) => r.doc.id),
    };
  }

  return replyFor(best.doc, asksForDate);
}

export function replyFor(doc: SavedDoc, asksForDate = false): Reply {
  if (asksForDate && doc.linkedDate) {
    return {
      kind: "date",
      headline: `${longDate(doc.linkedDate)}.`,
      detail: doc.dateSource ?? "This date is in your saved document.",
      docId: doc.id,
    };
  }
  return { kind: "found", headline: doc.summary, docId: doc.id };
}

/**
 * A question in a chat about one document. Everything comes from that document's
 * reading; anything it can't answer says so rather than guessing.
 */
export function answerAbout(doc: SavedDoc, query: string): Reply {
  const q = query.toLowerCase();
  const kind = doc.kind.toLowerCase();
  if (/\b(reply|respond|write|email|message|draft)\b/.test(q)) {
    return doc.reading.draft
      ? { kind: "draft", docId: doc.id }
      : { kind: "none", text: `This ${kind} doesn’t ask for a reply, so there’s nothing to send.` };
  }
  if (/\b(fill|form|complete|edit|change|sign)\b/.test(q)) {
    return {
      kind: "none",
      text: doc.reading.draft
        ? `There’s no form in this ${kind}. What it needs from you is a reply: ask me to write one, change anything you like, then send it yourself.`
        : `There’s no form in this ${kind}, so there’s nothing to fill in.`,
    };
  }
  if (DATE_WORDS.test(query)) return replyFor(doc, true);
  if (/\b(who|sender|sent)\b/.test(q)) {
    return { kind: "none", text: doc.sender === "Sender not named" ? "The sender is not named." : `${doc.sender} sent it.` };
  }
  if (/\b(explain|mean|means|simply|simple|summary|summarise|summarize)\b|what is (it|this)/.test(q)) {
    return { kind: "explain", docId: doc.id };
  }
  if (/\b(do|need|steps?|next|how|bring)\b/.test(q)) return { kind: "steps", docId: doc.id };
  return {
    kind: "none",
    text: `In this test version I can only answer from what’s in the ${kind}. Try “What do I need to do?”, “By when?” or “Explain it simply”.`,
  };
}

function listTitles(docs: SavedDoc[]): string {
  // Lower-case the first word unless it is an acronym ("HR insurance request").
  const names = docs.map((d) =>
    /^[A-Z][a-z]/.test(d.title) ? `the ${d.title[0].toLowerCase()}${d.title.slice(1)}` : `the ${d.title}`,
  );
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
}
