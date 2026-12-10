import { addDays, startOfWeek, type ISODate } from "./dates";

// Demo data for the prototype. Every name, letter and date here is invented.
// The demo clock is fixed so the screens match the brand kit.

export const TODAY: ISODate = "2027-05-10";

export const RESIDENT = {
  name: "Lina M.",
  firstName: "Lina",
  initials: "LM",
  status: "Moving to Dubai",
  /** What she has told Dubai Welcome about her move (the agent's "Situation" line). */
  situation: [
    { label: "Arrived", value: "8 May 2027" },
    { label: "Visa route", value: "Through your employer" },
    { label: "Moving with", value: "On your own" },
    { label: "Pets", value: "None" },
    { label: "Driving", value: "Not yet" },
  ],
};

export type DocKind = "Letter" | "Note";

export type BodyBlock =
  | { type: "text"; text: string; tone?: "muted"; lang?: string }
  | { type: "highlight"; text: string; label: string; lang?: string };

/** The agent's reading of a document, in the order of agent/AGENTS.md section 3. */
export interface Reading {
  /** Who sent it and what it is about, in one line. */
  what: string;
  matters: "Action needed" | "Information only" | "Not sure";
  /** The time limit quoted exactly from the document; none means "No date given". */
  byWhen?: string;
  /** What the document itself says happens if nothing is done, quoted. */
  ifNothing?: string;
  /** Who could say, when the document doesn't ("Ask the People team."). */
  ask?: string;
  nextSteps: string[];
  /** A short reply for the resident to check and send themselves, when one is needed. */
  draft?: { to: string; text: string };
}

export interface SavedDoc {
  id: string;
  title: string;
  kind: DocKind;
  sender: string;
  category: "Work" | "Housing" | "Relocation" | "Residency";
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
  reading: Reading;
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
    reading: {
      what: "A request from the People team for your insurance certificate.",
      matters: "Action needed",
      byWhen: "Please send your insurance certificate by 12 May 2027.",
      ask: "The People team can tell you.",
      nextSteps: ["Find your insurance certificate.", "Send it to the People team by 12 May 2027."],
      draft: {
        to: "the People team",
        text: "Hi,\n\nPlease find my insurance certificate attached.\n\nKind regards,\nLina",
      },
    },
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
    reading: {
      what: "A letter from Housing confirming your tenancy, which starts on 14 May 2027.",
      matters: "Action needed",
      byWhen: "Please confirm your move-in time with the building office by 14 May 2027.",
      ask: "Housing or the building office can tell you.",
      nextSteps: [
        "Confirm your move-in time with the building office by 14 May 2027.",
        "Collect your keys from the building office.",
      ],
      draft: {
        to: "the building office",
        text: "Hello,\n\nI’m moving into the apartment on 14 May 2027. I plan to arrive at [time]. Please let me know if that works.\n\nThank you,\nLina",
      },
    },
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
    reading: {
      what: "A checklist you saved with Dubai Welcome of things to have ready in your first week.",
      matters: "Action needed",
      byWhen: "Review this list again before 15 May 2027.",
      nextSteps: [
        "Have your passport and entry permit, your insurance certificate, your tenancy letter and two passport photos ready.",
        "Review the list again before 15 May 2027.",
      ],
    },
  },
];

export function getDoc(id: string | null | undefined, docs: SavedDoc[] = DOCUMENTS): SavedDoc | undefined {
  return docs.find((d) => d.id === id);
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

export const eventsOn = (date: ISODate, events: DueItem[] = EVENTS) => events.filter((e) => e.date === date);

/** Open items from today on, soonest first. */
export function upcoming(from: ISODate = TODAY, events: DueItem[] = EVENTS): DueItem[] {
  return events
    .filter((e) => e.date >= from && e.status === "To do")
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Items in the same Monday–Sunday week as `date`, other than those on `date`. */
export function alsoThisWeek(date: ISODate, events: DueItem[] = EVENTS): DueItem[] {
  const start = startOfWeek(date);
  const end = addDays(start, 6);
  return events
    .filter((e) => e.date >= start && e.date <= end && e.date !== date)
    .sort((a, b) => a.date.localeCompare(b.date));
}

// The sample letter people can try in chat. Invented, like everything here:
// an appointment notice with no sender named (the case AGENTS.md describes).
export const SAMPLE_LETTER: SavedDoc = {
  id: "emirates-id-appointment",
  title: "Emirates ID appointment",
  kind: "Letter",
  sender: "Sender not named",
  category: "Residency",
  saved: TODAY,
  body: [
    { type: "text", text: "Dear applicant," },
    {
      type: "highlight",
      text: "Your biometrics appointment is on 18 May 2027 at 10:00.",
      label: "Date in the original",
    },
    { type: "text", text: "Please bring your original passport." },
    { type: "text", text: "If you miss this appointment, it will be cancelled." },
  ],
  linkedDate: "2027-05-18",
  dateSource: "The date is in your Emirates ID appointment letter.",
  summary: "Your Emirates ID appointment is on 18 May 2027 at 10:00.",
  openLabel: "Open the appointment letter",
  keywords: ["emirates", "id", "eid", "biometrics", "appointment", "passport", "residency", "visa", "icp"],
  reading: {
    what: "An Emirates ID appointment notice. The sender is not named.",
    matters: "Action needed",
    byWhen: "Your biometrics appointment is on 18 May 2027 at 10:00.",
    ifNothing: "If you miss this appointment, it will be cancelled.",
    nextSteps: ["Bring your original passport.", "Attend on 18 May 2027 at 10:00."],
  },
};

export const SAMPLE_EVENT: DueItem = {
  id: "emirates-id-appointment",
  date: "2027-05-18",
  title: "Emirates ID appointment",
  action: "Go to your Emirates ID appointment",
  detail: "10:00. Bring your original passport.",
  category: "Residency",
  status: "To do",
  docId: SAMPLE_LETTER.id,
};

/** "Letter · People team" */
export const docMeta = (doc: SavedDoc) => `${doc.kind} · ${doc.sender}`;

/** The title inside a sentence: "your tenancy confirmation", but "your HR insurance request". */
export const inSentence = (title: string) => (/^[A-Z][a-z]/.test(title) ? title[0].toLowerCase() + title.slice(1) : title);
