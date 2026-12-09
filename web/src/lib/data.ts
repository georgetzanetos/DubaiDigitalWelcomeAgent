import { addDays, startOfWeek, type ISODate } from "./dates";

// Demo data for the prototype. Every name, letter and date here is invented.
// The demo clock is fixed so the screens match the brand kit.

export const TODAY: ISODate = "2027-05-10";

export const RESIDENT = {
  name: "Lina M.",
  firstName: "Lina",
  initials: "LM",
  status: "Moving to Dubai",
};

export type DocKind = "Letter" | "Note";

export type BodyBlock =
  | { type: "text"; text: string; tone?: "muted"; lang?: string }
  | { type: "highlight"; text: string; label: string; lang?: string };

export interface SavedDoc {
  id: string;
  title: string;
  kind: DocKind;
  sender: string;
  category: "Work" | "Housing" | "Relocation";
  saved: ISODate;
  body: BodyBlock[];
  /** The date this document sets, if any. */
  linkedDate?: ISODate;
  /** One-line answer that says where the date came from. */
  dateSource?: string;
  /** Short summary in the resident's terms, quoting the date. */
  summary: string;
  /** Button label for opening it ("Open HR’s letter"). */
  openLabel: string;
  /** Extra words residents might use when asking about it. */
  keywords: string[];
}

export const DOCUMENTS: SavedDoc[] = [
  {
    id: "hr-insurance-request",
    title: "HR insurance request",
    kind: "Letter",
    sender: "People team",
    category: "Work",
    saved: "2027-05-08",
    body: [
      { type: "text", text: "Hi Lina," },
      {
        type: "highlight",
        text: "Please send your insurance certificate by 12 May 2027.",
        label: "Deadline in the original",
      },
      { type: "text", text: "Thank you,\nPeople team", tone: "muted" },
    ],
    linkedDate: "2027-05-12",
    dateSource: "HR set this deadline in your saved letter.",
    summary: "HR asked for it by 12 May 2027.",
    openLabel: "Open HR’s letter",
    keywords: ["hr", "people", "insurance", "certificate", "health", "employer", "work", "job", "company"],
  },
  {
    id: "tenancy-confirmation",
    title: "Tenancy confirmation",
    kind: "Letter",
    sender: "Housing",
    category: "Housing",
    saved: "2027-04-18",
    body: [
      { type: "text", text: "Dear Lina," },
      {
        type: "text",
        text: "Your tenancy for the apartment starts on 14 May 2027. Keys can be collected from the building office.",
      },
      {
        type: "highlight",
        text: "Please confirm your move-in time with the building office by 14 May 2027.",
        label: "Request in the original",
      },
      { type: "text", text: "Kind regards,\nHousing", tone: "muted" },
    ],
    linkedDate: "2027-05-14",
    dateSource: "Housing asked for this in your tenancy letter.",
    summary: "Housing asked you to confirm your move-in time by 14 May 2027.",
    openLabel: "Open the tenancy letter",
    keywords: ["tenancy", "rent", "lease", "move", "move-in", "movein", "housing", "landlord", "apartment", "flat", "building", "keys", "key", "home"],
  },
  {
    id: "arrival-checklist",
    title: "Arrival checklist",
    kind: "Note",
    sender: "Dubai Welcome",
    category: "Relocation",
    saved: "2027-02-06",
    body: [
      { type: "text", text: "Things to have ready in your first week:" },
      { type: "text", text: "• Passport and entry permit\n• Insurance certificate for HR\n• Tenancy letter and building office number\n• Two passport photos" },
      {
        type: "highlight",
        text: "Review this list again before 15 May 2027.",
        label: "Reminder you saved",
      },
    ],
    linkedDate: "2027-05-15",
    dateSource: "You set this reminder in your arrival checklist.",
    summary: "Your checklist reminds you to review it by 15 May 2027.",
    openLabel: "Open your checklist",
    keywords: ["arrival", "checklist", "relocation", "list", "note", "todo", "first", "week", "passport", "photos"],
  },
];

export function getDoc(id: string | null | undefined): SavedDoc | undefined {
  return DOCUMENTS.find((d) => d.id === id);
}

export interface DueItem {
  id: string;
  date: ISODate;
  /** Short title for the calendar ("Insurance certificate"). */
  title: string;
  /** Action-led title for the Today hero ("Send your insurance certificate to HR"). */
  action: string;
  /** One-line instruction ("Send the certificate to HR."). */
  detail: string;
  category: SavedDoc["category"];
  status: "To do" | "Done";
  docId: string;
}

export const EVENTS: DueItem[] = [
  {
    id: "insurance-certificate",
    date: "2027-05-12",
    title: "Insurance certificate",
    action: "Send your insurance certificate to HR",
    detail: "Send the certificate to HR.",
    category: "Work",
    status: "To do",
    docId: "hr-insurance-request",
  },
  {
    id: "move-in-time",
    date: "2027-05-14",
    title: "Move-in time",
    action: "Confirm your move-in time",
    detail: "Confirm your arrival time with the building office.",
    category: "Housing",
    status: "To do",
    docId: "tenancy-confirmation",
  },
  {
    id: "arrival-checklist",
    date: "2027-05-15",
    title: "Arrival checklist",
    action: "Review your arrival checklist",
    detail: "Go through the checklist before move-in day.",
    category: "Relocation",
    status: "To do",
    docId: "arrival-checklist",
  },
];

export const eventsOn = (date: ISODate) => EVENTS.filter((e) => e.date === date);

/** Open items from today on, soonest first. */
export function upcoming(from: ISODate = TODAY): DueItem[] {
  return EVENTS.filter((e) => e.date >= from && e.status === "To do").sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}

/** Items in the same Monday–Sunday week as `date`, other than those on `date`. */
export function alsoThisWeek(date: ISODate): DueItem[] {
  const start = startOfWeek(date);
  const end = addDays(start, 6);
  return EVENTS.filter((e) => e.date >= start && e.date <= end && e.date !== date).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}

/** "Letter · People team" */
export const docMeta = (doc: SavedDoc) => `${doc.kind} · ${doc.sender}`;
