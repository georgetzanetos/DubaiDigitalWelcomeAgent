// Demo data for the /v3 copy of Dubai Welcome.
//
// Everything in this file is made up for one demo family: Nadia and Tom, Lea (7),
// Sam (11) and their dog Bo, moving from Cape Town to Dubai. No real person,
// letter, school, company or listing. Rules quoted as rules come from the
// repository's own reference notes; anything not confirmed carries "check".

import { addDays, type Day } from "./dates";

/** The demo clock: Tue 15 Dec 2026, Dubai time. */
export const TODAY: Day = "2026-12-15";
/** The family lands in Dubai: Wed 3 Feb 2027. */
export const ARRIVAL: Day = "2027-02-03";

export type PersonId = "nadia" | "tom" | "lea" | "sam" | "bo";

export interface Person {
  id: PersonId;
  name: string;
  /** Name as a lane header: "Lea, 7". */
  label: string;
  initial: string;
  about: string;
}

/** Lane order on every planner: parents, children, dog. */
export const FAMILY: Person[] = [
  {
    id: "nadia",
    name: "Nadia",
    label: "Nadia",
    initial: "N",
    about: "Runs the move and writes to Dubai Welcome on WhatsApp.",
  },
  {
    id: "tom",
    name: "Tom",
    label: "Tom",
    initial: "T",
    about: "Starts at a firm in DIFC on 8 February 2027. His employer sponsors his visa.",
  },
  {
    id: "lea",
    name: "Lea",
    label: "Lea, 7",
    initial: "L",
    about: "Applying for a Year 3 place at a British-curriculum primary in Mirdif.",
  },
  {
    id: "sam",
    name: "Sam",
    label: "Sam, 11",
    initial: "S",
    about: "Has a Year 7 place at a British-curriculum school in Mirdif from 22 February 2027.",
  },
  {
    id: "bo",
    name: "Bo",
    label: "Bo",
    initial: "B",
    about: "The family dog. Stays in Cape Town until his import permit is ready, then flies in April (check).",
  },
];

export const PEOPLE = Object.fromEntries(FAMILY.map((p) => [p.id, p])) as Record<PersonId, Person>;

export function names(ids: PersonId[]): string {
  const list = ids.map((id) => PEOPLE[id].name);
  if (list.length <= 1) return list.join("");
  return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
}

// ---------------------------------------------------------------------------
// Letters. Each original is set as blocks; a keyed span is a line the reading
// quotes, and the reading line carries the same key.

export type Segment = string | { key: string; text: string };

export interface PaperBlock {
  kind: "letterhead" | "date" | "salutation" | "subject" | "p" | "item" | "sign";
  segments: Segment[];
  /** Item number, for numbered paragraphs. */
  n?: number;
}

export interface ReadingLine {
  text: string;
  key?: string;
}

export type Need = "action" | "info" | "unsure";

export const NEED_LABEL: Record<Need, string> = {
  action: "Action needed",
  info: "Information only",
  unsure: "Not sure",
};

export interface Letter {
  id: string;
  title: string;
  from: string;
  for: PersonId[];
  received: Day;
  need: Need;
  /** The date the letter sets, for sorting and the list. */
  due?: Day;
  paper: PaperBlock[];
  reading: {
    what: ReadingLine;
    matters: ReadingLine;
    by: ReadingLine;
    /** Worked out by the app from what the letter says, never guessed. */
    worked?: string;
    ifNothing: ReadingLine;
    steps: ReadingLine[];
  };
  draft?: { to: string; who: PersonId; body: string };
}

export const LETTERS: Letter[] = [
  {
    id: "offer-letter",
    title: "Offer of employment",
    from: "People team, Tom's new employer in DIFC",
    for: ["tom"],
    received: "2026-12-11",
    need: "action",
    due: "2026-12-19",
    paper: [
      { kind: "letterhead", segments: ["People team", "DIFC, Dubai"] },
      { kind: "date", segments: ["11 December 2026"] },
      { kind: "salutation", segments: ["Dear Tom,"] },
      { kind: "subject", segments: ["Offer of employment"] },
      {
        kind: "p",
        segments: [
          "We are pleased to offer you the position of Senior Analyst, ",
          { key: "a", text: "starting on 8 February 2027" },
          ".",
        ],
      },
      {
        kind: "item",
        n: 1,
        segments: [
          "Visa. We will sponsor your entry permit, residence visa and Emirates ID, and apply for your work permit once we hold this offer signed.",
        ],
      },
      {
        kind: "item",
        n: 2,
        segments: [
          "Documents. ",
          {
            key: "c",
            text: "Please send your degree certificate, attested in South Africa and by the UAE embassy. We cannot apply for your work permit without it.",
          },
        ],
      },
      {
        kind: "item",
        n: 3,
        segments: [
          { key: "b", text: "This offer remains open until 19 December 2026." },
          " Please sign page 3 and return it to the People team by email.",
        ],
      },
      {
        kind: "item",
        n: 4,
        segments: [
          "Family. Once your residence visa is issued, you may sponsor residence visas for your spouse and children.",
        ],
      },
      { kind: "p", segments: ["We look forward to welcoming you."] },
      { kind: "sign", segments: ["People team"] },
    ],
    reading: {
      what: { text: "Tom's job offer from his new employer in DIFC. The job starts on 8 February 2027.", key: "a" },
      matters: { text: "Action needed. The offer has an end date.", key: "b" },
      by: { text: "“19 December 2026”", key: "b" },
      ifNothing: {
        text: "The letter says the offer “remains open until 19 December 2026”. It does not say what happens after that. The People team can tell you.",
        key: "b",
      },
      steps: [
        { text: "Tom signs page 3.", key: "b" },
        { text: "He emails the signed offer back to the People team.", key: "b" },
        { text: "Start the degree attestation now: his work permit waits on it.", key: "c" },
      ],
    },
    draft: {
      to: "People team",
      who: "tom",
      body: "Dear People team,\n\nPlease find my signed offer attached. My degree certificate is being attested in South Africa, and I will send it as soon as it is back.\n\nKind regards,\nTom",
    },
  },
  {
    id: "sam-place-offer",
    title: "Place offer for Sam",
    from: "Admissions, a British-curriculum school in Mirdif (demo school)",
    for: ["sam"],
    received: "2026-12-14",
    need: "action",
    due: "2027-01-08",
    paper: [
      { kind: "letterhead", segments: ["Admissions office", "British curriculum, Mirdif, Dubai (demo school)"] },
      { kind: "date", segments: ["14 December 2026"] },
      { kind: "salutation", segments: ["Dear Nadia and Tom,"] },
      { kind: "subject", segments: ["A place for Sam"] },
      {
        kind: "p",
        segments: ["We are delighted to offer Sam ", { key: "a", text: "a place in Year 7 from 22 February 2027" }, "."],
      },
      {
        kind: "p",
        segments: [
          "To accept, please pay the registration deposit of AED 7,600 through the parent portal. ",
          {
            key: "b",
            text: "If the deposit is not received by 8 January 2027, the place will be offered to the next family on our waiting list.",
          },
        ],
      },
      {
        kind: "p",
        segments: [
          {
            key: "c",
            text: "Before Sam's first day, we need his transfer certificate from his current school, attested,",
          },
          " together with his last two school reports and a copy of his Emirates ID once it is issued.",
        ],
      },
      { kind: "p", segments: ["With best wishes,"] },
      { kind: "sign", segments: ["Admissions office"] },
    ],
    reading: {
      what: { text: "A place for Sam in Year 7 at the Mirdif school, from 22 February 2027.", key: "a" },
      matters: { text: "Action needed. The place goes to another family if the deposit is late.", key: "b" },
      by: { text: "“8 January 2027”", key: "b" },
      ifNothing: {
        text: "The letter says the place “will be offered to the next family on our waiting list”.",
        key: "b",
      },
      steps: [
        {
          text: "Pay the AED 7,600 deposit on the school's parent portal. Type the school's address yourself; never pay through a link in a message.",
          key: "b",
        },
        { text: "Ask Sam's school in Cape Town for his transfer certificate, and have it attested.", key: "c" },
        { text: "Send his last two school reports. The Emirates ID copy follows once it is issued.", key: "c" },
      ],
    },
  },
  {
    id: "lea-assessment",
    title: "Assessment for Lea",
    from: "Admissions, a British-curriculum primary in Mirdif (demo school)",
    for: ["lea"],
    received: "2026-12-12",
    need: "action",
    due: "2027-01-06",
    paper: [
      { kind: "letterhead", segments: ["Admissions", "British curriculum primary, Mirdif, Dubai (demo school)"] },
      { kind: "date", segments: ["12 December 2026"] },
      { kind: "salutation", segments: ["Dear Nadia,"] },
      { kind: "p", segments: ["Thank you for applying for a place for Lea in Year 3."] },
      {
        kind: "p",
        segments: [
          { key: "a", text: "Lea is invited to an online assessment on 6 January 2027 at 10:00 (UAE time)." },
          " It takes about 40 minutes. Please make sure she has a quiet room and a working camera.",
        ],
      },
      {
        kind: "p",
        segments: [{ key: "b", text: "Please confirm by replying to this email." }, " We will send the joining link the day before."],
      },
      { kind: "p", segments: ["Kind regards,"] },
      { kind: "sign", segments: ["Admissions"] },
    ],
    reading: {
      what: { text: "An invitation to Lea's online assessment for a Year 3 place.", key: "a" },
      matters: { text: "Action needed. The school asks you to confirm.", key: "b" },
      by: {
        text: "No date given for the reply. The assessment is “6 January 2027 at 10:00 (UAE time)”.",
        key: "a",
      },
      worked: "10:00 in Dubai is 08:00 in Cape Town.",
      ifNothing: { text: "The letter does not say. The admissions office can tell you." },
      steps: [
        { text: "Reply to the email to confirm.", key: "b" },
        { text: "Be online with Lea at 10:00 Dubai time, which is 08:00 in Cape Town.", key: "a" },
        { text: "The day before, check the camera and find a quiet room.", key: "a" },
      ],
    },
    draft: {
      to: "Admissions",
      who: "nadia",
      body: "Dear Admissions,\n\nThank you. I confirm Lea's online assessment on 6 January 2027 at 10:00 UAE time. We will join from Cape Town.\n\nKind regards,\nNadia",
    },
  },
  {
    id: "movers-quote",
    title: "Quote from the movers",
    from: "An international moving company (demo company)",
    for: ["nadia"],
    received: "2026-12-10",
    need: "unsure",
    due: "2027-01-09",
    paper: [
      { kind: "letterhead", segments: ["International removals", "Cape Town (demo company)"] },
      { kind: "date", segments: ["10 December 2026"] },
      { kind: "salutation", segments: ["Dear Nadia,"] },
      {
        kind: "p",
        segments: [
          "Thank you for the survey. Our quote for a 20-foot container from Cape Town to Dubai, door to door, is attached.",
        ],
      },
      { kind: "p", segments: [{ key: "a", text: "This quote is valid for 30 days from 10 December 2026." }] },
      {
        kind: "p",
        segments: [
          {
            key: "b",
            text: "Customs clearance in Dubai requires the residence visa of the person named on the shipment.",
          },
          " Goods that arrive before it is issued are held in storage at extra cost.",
        ],
      },
      { kind: "p", segments: ["Kind regards,"] },
      { kind: "sign", segments: ["Move coordinator"] },
    ],
    reading: {
      what: { text: "The movers' quote for shipping your household goods to Dubai.", key: "a" },
      matters: {
        text: "Not sure. It depends on when Tom's residence visa is issued, and no letter gives that date yet.",
        key: "b",
      },
      by: { text: "“valid for 30 days from 10 December 2026”", key: "a" },
      worked: "30 days from 10 December 2026 is 9 January 2027.",
      ifNothing: {
        text: "The letter says goods that arrive before the residence visa “are held in storage at extra cost”. It does not say how much. The movers can tell you.",
        key: "b",
      },
      steps: [
        { text: "Accept the quote by 9 January 2027, or ask for a new one.", key: "a" },
        { text: "Ask the movers to time the shipment for after Tom's residence visa.", key: "b" },
        { text: "Ask what storage costs per week, in case the visa takes longer.", key: "b" },
      ],
    },
  },
  {
    id: "bo-vet-record",
    title: "Bo's vaccination record",
    from: "Bo's vet in Cape Town (demo clinic)",
    for: ["bo"],
    received: "2026-12-02",
    need: "info",
    paper: [
      { kind: "letterhead", segments: ["Veterinary clinic", "Cape Town (demo clinic)"] },
      { kind: "date", segments: ["2 December 2026"] },
      { kind: "p", segments: ["Patient: Bo. Species: dog. Owner: Nadia."] },
      { kind: "p", segments: [{ key: "a", text: "Microchip implanted 2 December 2026, before vaccination." }] },
      { kind: "p", segments: [{ key: "b", text: "Rabies vaccine given 2 December 2026." }, " Valid for one year."] },
      { kind: "p", segments: ["Keep this record with Bo's travel documents."] },
      { kind: "sign", segments: ["Clinic stamp and signature"] },
    ],
    reading: {
      what: { text: "Bo's vet record: his microchip and his rabies vaccine, both on 2 December 2026.", key: "a" },
      matters: { text: "Information only. Keep it: Bo's import papers will need it.", key: "b" },
      by: { text: "No date given." },
      ifNothing: {
        text: "The letter does not say. For the UAE's import rules, check with MOCCAE, the ministry that issues pet import permits, or a pet relocation company.",
      },
      steps: [
        { text: "Keep the record with Bo's travel papers.", key: "b" },
        {
          text: "Book his rabies blood test. Ask the vet how long after the vaccine it can be taken.",
          key: "b",
        },
      ],
    },
  },
];

/**
 * The sample letter in the chat's + menu. It joins the letters (and its step the plan)
 * only once the family says yes in the chat; see useLetters and useSteps in store.ts.
 */
export const SAMPLE_LETTER: Letter = {
  id: "insurance-details",
  title: "Health insurance for the family",
  from: "People team, Tom's new employer in DIFC",
  for: ["tom"],
  received: "2026-12-15",
  need: "action",
  due: "2027-01-12",
  paper: [
    { kind: "letterhead", segments: ["People team", "DIFC, Dubai"] },
    { kind: "date", segments: ["15 December 2026"] },
    { kind: "salutation", segments: ["Dear Tom,"] },
    { kind: "subject", segments: ["Health insurance for you and your family"] },
    {
      kind: "p",
      segments: [
        { key: "a", text: "We will add you, your wife and your children to the company health insurance." },
        " Cover starts on your first day of work.",
      ],
    },
    {
      kind: "p",
      segments: [
        "For each person we need the full name as in the passport, the date of birth and a copy of the passport.",
        " ",
        { key: "b", text: "Please send them by 12 January 2027." },
      ],
    },
    { kind: "p", segments: ["Kind regards,"] },
    { kind: "sign", segments: ["People team"] },
  ],
  reading: {
    what: { text: "Tom's employer will add the whole family to its health insurance.", key: "a" },
    matters: { text: "Action needed. They need each person's details.", key: "b" },
    by: { text: "“12 January 2027”.", key: "b" },
    ifNothing: { text: "The letter does not say. The People team can tell you." },
    steps: [
      { text: "For each of you, collect the full name as in the passport and the date of birth.", key: "b" },
      { text: "Add a copy of each passport.", key: "b" },
      { text: "Tom sends them to the People team by 12 January 2027.", key: "b" },
    ],
  },
  draft: {
    to: "People team",
    who: "tom",
    body: "Dear People team,\n\nThank you. Attached are the details for the health insurance: full names, dates of birth and passport copies for Nadia, Lea, Sam and me.\n\nKind regards,\nTom",
  },
};

export const LETTER_BY_ID = Object.fromEntries([...LETTERS, SAMPLE_LETTER].map((l) => [l.id, l])) as Record<
  string,
  Letter
>;

// ---------------------------------------------------------------------------
// The move plan. Four kinds of date, each drawn as its own mark:
//   deadline  a rule or a letter sets it            (filled point)
//   window    a period to act in, to check          (a bar as long as the days it allows)
//   suggested our suggestion, free to move          (open ring)
//   fixed     already booked or set by someone else (filled square)

export type Kind = "deadline" | "window" | "suggested" | "fixed";

export const KIND_LABEL: Record<Kind, string> = {
  deadline: "Deadline",
  window: "Window to check",
  suggested: "Suggested date",
  fixed: "Fixed date",
};

export const KIND_MEANING: Record<Kind, string> = {
  deadline: "a letter or a rule sets this date",
  window: "a stretch of days to do it in; check the dates",
  suggested: "our idea; move it if you like",
  fixed: "already booked",
};

export type Source =
  | { type: "letter"; letter: string; key: string; quote: string }
  | { type: "rule"; text: string }
  | { type: "suggestion"; text: string }
  | { type: "booking"; text: string };

export interface Step {
  id: string;
  /** People this step belongs to, always neighbours in lane order. */
  who: PersonId[];
  title: string;
  /** Short label for a planner cell. */
  short: string;
  kind: Kind;
  date: Day;
  /** Last day of a window. */
  end?: Day;
  /** Dubai time, for appointments. */
  time?: string;
  source: Source;
  note?: string;
  /** Steps this one waits on. */
  after?: string[];
  /** Done before the demo day. */
  done?: boolean;
  /** Not confirmed: the plan says "check". */
  check?: boolean;
  /** Worked out by the app from what a letter says. */
  worked?: string;
}

export const STEPS: Step[] = [
  {
    id: "visa-route",
    who: ["nadia", "tom"],
    title: "Choose the visa route: Tom's employer sponsors him, then Tom sponsors the family",
    short: "Visa route chosen",
    kind: "suggested",
    date: "2026-11-30",
    done: true,
    source: { type: "suggestion", text: "The first step in the order of things. Everything else follows from it." },
  },
  {
    id: "bo-vaccine",
    who: ["bo"],
    title: "Microchip Bo, then give him the rabies vaccine",
    short: "Microchip, then rabies vaccine",
    kind: "fixed",
    date: "2026-12-02",
    done: true,
    source: { type: "letter", letter: "bo-vet-record", key: "b", quote: "Rabies vaccine given 2 December 2026." },
  },
  {
    id: "flights",
    who: ["nadia", "tom", "lea", "sam"],
    title: "Book the flights to Dubai",
    short: "Flights booked",
    kind: "suggested",
    date: "2026-12-09",
    done: true,
    source: { type: "booking", text: "Booked for Wed 3 Feb 2027." },
  },
  {
    id: "offer",
    who: ["tom"],
    title: "Return the signed offer letter to the People team",
    short: "Return signed offer",
    kind: "deadline",
    date: "2026-12-19",
    source: {
      type: "letter",
      letter: "offer-letter",
      key: "b",
      quote: "This offer remains open until 19 December 2026.",
    },
    note: "His employer applies for the work permit once it holds the signed offer.",
  },
  {
    id: "tc-request",
    who: ["lea", "sam"],
    title: "Ask the Cape Town school for Lea's and Sam's transfer certificates",
    short: "Ask for transfer certificates",
    kind: "suggested",
    date: "2026-12-21",
    source: {
      type: "suggestion",
      text: "Asked early, because the certificates must also be attested before Sam's first day.",
    },
  },
  {
    id: "attest",
    who: ["nadia", "tom", "lea", "sam"],
    title: "Attest Tom's degree, the marriage certificate and both birth certificates",
    short: "Attest certificates",
    kind: "window",
    date: "2026-12-21",
    end: "2027-01-15",
    check: true,
    source: {
      type: "rule",
      text: "South African documents for the UAE are attested in steps: usually a notary, then DIRCO, then the UAE embassy. Check each office's current steps and how long it takes.",
    },
    note: "Tom's work permit waits on his degree. The family's residence visas need the marriage and birth certificates.",
  },
  {
    id: "bo-titre",
    who: ["bo"],
    title: "Book Bo's rabies blood test",
    short: "Rabies blood test",
    kind: "suggested",
    date: "2027-01-04",
    check: true,
    after: ["bo-vaccine"],
    source: {
      type: "suggestion",
      text: "After the holidays. The test has to follow the vaccine: ask the vet how long after, and check MOCCAE's current rules.",
    },
  },
  {
    id: "lea-assess",
    who: ["lea"],
    title: "Lea's online assessment for a Year 3 place",
    short: "Online assessment",
    kind: "fixed",
    date: "2027-01-06",
    time: "10:00",
    source: {
      type: "letter",
      letter: "lea-assessment",
      key: "a",
      quote: "Lea is invited to an online assessment on 6 January 2027 at 10:00 (UAE time).",
    },
    worked: "10:00 in Dubai is 08:00 in Cape Town.",
  },
  {
    id: "sam-deposit",
    who: ["sam"],
    title: "Pay Sam's registration deposit on the school's parent portal",
    short: "Pay school deposit",
    kind: "deadline",
    date: "2027-01-08",
    source: {
      type: "letter",
      letter: "sam-place-offer",
      key: "b",
      quote: "If the deposit is not received by 8 January 2027, the place will be offered to the next family on our waiting list.",
    },
  },
  {
    id: "movers",
    who: ["nadia"],
    title: "Accept the movers' quote, or ask for a new one",
    short: "Movers' quote ends",
    kind: "deadline",
    date: "2027-01-09",
    source: {
      type: "letter",
      letter: "movers-quote",
      key: "a",
      quote: "This quote is valid for 30 days from 10 December 2026.",
    },
    worked: "30 days from Thu 10 Dec 2026 is Sat 9 Jan 2027.",
  },
  {
    id: "entry-permit",
    who: ["tom"],
    title: "Tom's entry permit: his employer applies",
    short: "Entry permit",
    kind: "window",
    date: "2027-01-18",
    end: "2027-01-29",
    check: true,
    after: ["offer", "attest"],
    source: {
      type: "rule",
      text: "His employer applies once it holds the signed offer and the attested degree. Ask the People team when to expect it.",
    },
  },
  {
    id: "arrive",
    who: ["nadia", "tom", "lea", "sam"],
    title: "Land in Dubai",
    short: "Land in Dubai",
    kind: "fixed",
    date: ARRIVAL,
    after: ["entry-permit"],
    source: { type: "booking", text: "Your flight booking." },
  },
  {
    id: "sims",
    who: ["nadia", "tom"],
    title: "Buy visitor SIM cards at the airport",
    short: "Visitor SIMs",
    kind: "suggested",
    date: ARRIVAL,
    after: ["arrive"],
    source: { type: "suggestion", text: "Resident mobile plans ask for an Emirates ID, so start with a visitor SIM." },
  },
  {
    id: "tom-starts",
    who: ["tom"],
    title: "Tom's first working day",
    short: "First day at work",
    kind: "fixed",
    date: "2027-02-08",
    source: { type: "letter", letter: "offer-letter", key: "a", quote: "starting on 8 February 2027" },
  },
  {
    id: "tom-medical",
    who: ["tom"],
    title: "Medical test for Tom's residence visa",
    short: "Medical test",
    kind: "suggested",
    date: "2027-02-09",
    after: ["arrive"],
    source: { type: "suggestion", text: "Ask the People team to book it in Tom's first week." },
  },
  {
    id: "tom-eid",
    who: ["tom"],
    title: "Emirates ID fingerprints and photo for Tom",
    short: "Emirates ID scan",
    kind: "suggested",
    date: "2027-02-11",
    after: ["tom-medical"],
    source: { type: "suggestion", text: "Straight after the medical test." },
  },
  {
    id: "tom-visa",
    who: ["tom"],
    title: "Tom's residence visa is issued",
    short: "Residence visa",
    kind: "window",
    date: "2027-02-15",
    end: "2027-02-26",
    check: true,
    after: ["tom-eid"],
    source: {
      type: "rule",
      text: "Issued after the medical test and the Emirates ID scan. Ask the People team when to expect it.",
    },
  },
  {
    id: "family-visas",
    who: ["nadia", "tom", "lea", "sam"],
    title: "Residence visas for Nadia, Lea and Sam, sponsored by Tom",
    short: "Family residence visas",
    kind: "window",
    date: ARRIVAL,
    end: addDays(ARRIVAL, 60),
    check: true,
    after: ["tom-visa", "attest"],
    source: {
      type: "rule",
      text: "Residence visas must be finished within a set number of days after entering the country. This plan assumes 60: check the date on each entry permit.",
    },
    note: "Tom can apply once his own residence visa is issued.",
  },
  {
    id: "tc-due",
    who: ["sam"],
    title: "Hand in Sam's attested transfer certificate",
    short: "Transfer certificate in",
    kind: "deadline",
    date: "2027-02-22",
    after: ["tc-request"],
    source: {
      type: "letter",
      letter: "sam-place-offer",
      key: "c",
      quote: "Before Sam's first day, we need his transfer certificate from his current school, attested,",
    },
  },
  {
    id: "sam-starts",
    who: ["sam"],
    title: "Sam's first day at school",
    short: "First day at school",
    kind: "fixed",
    date: "2027-02-22",
    after: ["sam-deposit", "tc-due"],
    source: {
      type: "letter",
      letter: "sam-place-offer",
      key: "a",
      quote: "a place in Year 7 from 22 February 2027",
    },
  },
  {
    id: "bank",
    who: ["tom"],
    title: "Open a bank account and order a cheque book",
    short: "Bank account",
    kind: "suggested",
    date: "2027-03-01",
    after: ["tom-visa"],
    source: { type: "suggestion", text: "Rent is often paid by post-dated cheques, so the cheque book comes first." },
  },
  {
    id: "bo-permit",
    who: ["bo"],
    title: "Apply for Bo's import permit",
    short: "Import permit",
    kind: "suggested",
    date: "2027-03-01",
    check: true,
    after: ["bo-titre"],
    source: {
      type: "rule",
      text: "The permit comes from MOCCAE, the UAE's Ministry of Climate Change and Environment. Check how long it stays valid before you book Bo's flight.",
    },
  },
  {
    id: "rent",
    who: ["nadia", "tom"],
    title: "Sign the tenancy and hand over the rent cheques",
    short: "Sign the tenancy",
    kind: "suggested",
    date: "2027-03-08",
    after: ["bank"],
    source: { type: "suggestion", text: "Once the cheque book has arrived." },
  },
  {
    id: "ejari",
    who: ["nadia", "tom"],
    title: "Register the tenancy with Ejari",
    short: "Register with Ejari",
    kind: "suggested",
    date: "2027-03-10",
    after: ["rent"],
    source: { type: "suggestion", text: "DEWA asks for the Ejari number to connect water and electricity." },
  },
  {
    id: "dewa",
    who: ["nadia"],
    title: "Connect water and electricity with DEWA",
    short: "Connect DEWA",
    kind: "suggested",
    date: "2027-03-11",
    after: ["ejari"],
    source: { type: "suggestion", text: "Needs the Ejari registration." },
  },
  {
    id: "bo-flies",
    who: ["bo"],
    title: "Bo flies to Dubai",
    short: "Bo flies",
    kind: "suggested",
    date: "2027-04-14",
    check: true,
    after: ["bo-permit"],
    source: {
      type: "suggestion",
      text: "Our estimate, leaving time for the blood test result and the import permit. Check the dates with a pet relocation company.",
    },
  },
];

/** The step the sample letter sets, added with it from the chat. */
export const SAMPLE_STEP: Step = {
  id: "insurance-details",
  who: ["tom"],
  title: "Send the family's details for health insurance to the People team",
  short: "Insurance details",
  kind: "deadline",
  date: "2027-01-12",
  source: { type: "letter", letter: "insurance-details", key: "b", quote: "Please send them by 12 January 2027." },
  note: "Cover starts on Tom's first day of work, so the family is insured from the start.",
  after: ["offer"],
};

export const STEP_BY_ID = Object.fromEntries([...STEPS, SAMPLE_STEP].map((s) => [s.id, s])) as Record<string, Step>;

/** Steps that wait on this one. */
export function unlocks(id: string, steps: readonly Step[] = STEPS): Step[] {
  return steps.filter((s) => s.after?.includes(id));
}

const KIND_ORDER: Record<Kind, number> = { deadline: 0, fixed: 1, window: 2, suggested: 3 };

export function byDate(a: Step, b: Step): number {
  return a.date.localeCompare(b.date) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind];
}

/**
 * What to do next: the earliest open step from today on. A deadline beats
 * anything else on the same day.
 */
export function nextStep(done: ReadonlySet<string>, from: Day = TODAY, steps: readonly Step[] = STEPS): Step | undefined {
  return steps.filter((s) => !isDone(s, done) && (s.end ?? s.date) >= from && s.kind !== "fixed").sort(byDate)[0];
}

export function isDone(step: Step, done: ReadonlySet<string>): boolean {
  return Boolean(step.done) || done.has(step.id);
}

// ---------------------------------------------------------------------------
// The vault: each person's own required papers (passports, certificates, visas),
// kept on the Family page. Letters and notices go to Letters instead. Each paper is
// tied to the step that gets it, and says when a copy was stored. Which papers apply
// comes from the repository's reference notes: check the current list before applying.

export interface Paper {
  id: string;
  who: PersonId;
  title: string;
  /** What it is needed for, in a few words. */
  why: string;
  /** The step that gets it, or the next thing done to it (such as attesting). */
  step?: string;
  /** When a copy was stored, and where it was sent from. */
  stored?: { day: Day; channel: "whatsapp" | "app" };
  /** A copy kept as a letter, such as Bo's vet record. */
  letter?: string;
  expires?: Day;
  check?: boolean;
}

const SENT = { day: "2026-12-10", channel: "whatsapp" } as const;
const INSURANCE = "Every resident needs one. Tom's employer covers the family";

export const PAPERS: Paper[] = [
  { id: "nadia-passport", who: "nadia", title: "Passport", why: "For every visa and Emirates ID", stored: SENT, expires: "2031-03-14" },
  { id: "nadia-marriage", who: "nadia", title: "Marriage certificate", why: "Tom sponsors Nadia with it, once attested", step: "attest", stored: SENT },
  { id: "nadia-visa", who: "nadia", title: "Residence visa and Emirates ID", why: "To live in Dubai", step: "family-visas" },
  { id: "nadia-insurance", who: "nadia", title: "Health insurance card", why: INSURANCE, step: "tom-starts", check: true },

  { id: "tom-passport", who: "tom", title: "Passport", why: "For every visa and Emirates ID", stored: SENT, expires: "2029-08-02" },
  { id: "tom-degree", who: "tom", title: "Degree certificate", why: "For his work permit, once attested", step: "attest", stored: SENT },
  { id: "tom-entry", who: "tom", title: "Entry permit", why: "To enter Dubai to work", step: "entry-permit" },
  { id: "tom-medical", who: "tom", title: "Medical test result", why: "For his residence visa", step: "tom-medical" },
  { id: "tom-visa", who: "tom", title: "Residence visa and Emirates ID", why: "To live and work here, and sponsor the family", step: "tom-visa" },
  { id: "tom-insurance", who: "tom", title: "Health insurance card", why: "Every resident needs one", step: "tom-starts" },
  { id: "tom-tenancy", who: "tom", title: "Tenancy contract, registered with Ejari", why: "To sponsor the family", step: "ejari", check: true },

  { id: "lea-passport", who: "lea", title: "Passport", why: "For her visa and Emirates ID", stored: SENT, expires: "2030-11-20" },
  { id: "lea-birth", who: "lea", title: "Birth certificate", why: "Tom sponsors Lea with it, once attested", step: "attest", stored: SENT },
  { id: "lea-tc", who: "lea", title: "Transfer certificate", why: "Her new school asks for it", step: "tc-request" },
  { id: "lea-vaccines", who: "lea", title: "Vaccination record", why: "Schools ask for it", check: true },
  { id: "lea-visa", who: "lea", title: "Residence visa and Emirates ID", why: "To live in Dubai", step: "family-visas" },
  { id: "lea-insurance", who: "lea", title: "Health insurance card", why: INSURANCE, step: "tom-starts", check: true },

  { id: "sam-passport", who: "sam", title: "Passport", why: "For his visa and Emirates ID", stored: SENT, expires: "2029-01-09" },
  { id: "sam-birth", who: "sam", title: "Birth certificate", why: "Tom sponsors Sam with it, once attested", step: "attest", stored: SENT },
  { id: "sam-tc", who: "sam", title: "Transfer certificate, attested", why: "His school needs it by his first day", step: "tc-due" },
  { id: "sam-visa", who: "sam", title: "Residence visa and Emirates ID", why: "To live in Dubai", step: "family-visas" },
  { id: "sam-insurance", who: "sam", title: "Health insurance card", why: INSURANCE, step: "tom-starts", check: true },

  { id: "bo-vet", who: "bo", title: "Microchip and rabies vaccine record", why: "Every pet permit starts here", step: "bo-vaccine", letter: "bo-vet-record" },
  { id: "bo-titre", who: "bo", title: "Rabies blood test result", why: "For his import permit", step: "bo-titre", check: true },
  { id: "bo-permit", who: "bo", title: "Import permit", why: "To fly into the UAE", step: "bo-permit", check: true },
];

/**
 * What Dubai Welcome read from each stored copy, shown in the vault. Numbers show
 * only their last four digits. All made up, like the family.
 */
export const STORED_DETAILS: Record<string, [label: string, value: string][]> = {
  "nadia-passport": [
    ["Name", "Nadia Adams"],
    ["Nationality", "South African"],
    ["Date of birth", "22 July 1986"],
    ["Passport number", "Ends in 4821"],
    ["Issued", "15 March 2021"],
    ["Expires", "14 March 2031"],
  ],
  "nadia-marriage": [
    ["Names", "Tom Adams and Nadia Adams"],
    ["Married", "12 April 2014, Cape Town"],
    ["Certificate number", "Ends in 0291"],
  ],
  "tom-passport": [
    ["Name", "Tom Adams"],
    ["Nationality", "South African"],
    ["Date of birth", "9 February 1984"],
    ["Passport number", "Ends in 7730"],
    ["Issued", "3 August 2019"],
    ["Expires", "2 August 2029"],
  ],
  "tom-degree": [
    ["Name", "Tom Adams"],
    ["Degree", "Bachelor of Commerce in Finance"],
    ["Awarded", "December 2006"],
  ],
  "lea-passport": [
    ["Name", "Lea Adams"],
    ["Nationality", "South African"],
    ["Date of birth", "3 May 2019"],
    ["Passport number", "Ends in 1195"],
    ["Issued", "21 November 2025"],
    ["Expires", "20 November 2030"],
  ],
  "lea-birth": [
    ["Name", "Lea Adams"],
    ["Born", "3 May 2019, Cape Town"],
    ["Parents", "Tom Adams and Nadia Adams"],
    ["Registration number", "Ends in 5512"],
  ],
  "sam-passport": [
    ["Name", "Sam Adams"],
    ["Nationality", "South African"],
    ["Date of birth", "27 September 2015"],
    ["Passport number", "Ends in 6604"],
    ["Issued", "10 January 2024"],
    ["Expires", "9 January 2029"],
  ],
  "sam-birth": [
    ["Name", "Sam Adams"],
    ["Born", "27 September 2015, Cape Town"],
    ["Parents", "Tom Adams and Nadia Adams"],
    ["Registration number", "Ends in 3870"],
  ],
  "bo-vet": [
    ["Patient", "Bo, a dog"],
    ["Owner", "Nadia"],
    ["Microchip", "Implanted 2 December 2026"],
    ["Rabies vaccine", "2 December 2026, valid for one year"],
    ["Clinic", "Bo's vet in Cape Town"],
  ],
};

// Days that shape the plan but are nobody's step.
export interface Season {
  id: string;
  date: Day;
  end?: Day;
  title: string;
  note: string;
}

export const SEASONS: Season[] = [
  {
    id: "new-year",
    date: "2027-01-01",
    title: "New Year's Day",
    note: "A public holiday: government offices are closed.",
  },
  {
    id: "ramadan",
    date: "2027-02-08",
    end: "2027-03-08",
    title: "Ramadan, expected from about Mon 8 Feb",
    note: "The moon sighting decides the start. Working hours are shorter.",
  },
  {
    id: "eid",
    date: "2027-03-09",
    title: "Eid al-Fitr, expected around Tue 9 Mar",
    note: "Public holidays. The moon sighting decides the dates.",
  },
];

// ---------------------------------------------------------------------------
// Home and school: the family's brief and three areas, compared together.
// Rents, fees and commutes are made-up demo figures, not market data.

export const BRIEF = {
  budget: 200_000,
  bedrooms: 3,
  home: "villa",
  maxCommute: 45,
  curriculum: "British",
  minRating: "Good" as Rating,
  feeCap: { lea: 75_000, sam: 85_000 },
  cheques: 4,
};

export type Rating = "Outstanding" | "Very good" | "Good" | "Acceptable" | "Weak";

const RATING_ORDER: Rating[] = ["Outstanding", "Very good", "Good", "Acceptable", "Weak"];

export function ratingAtLeast(rating: Rating, floor: Rating): boolean {
  return RATING_ORDER.indexOf(rating) <= RATING_ORDER.indexOf(floor);
}

export interface SchoolOption {
  stage: string;
  rating: Rating;
  fee: number;
  minutes: number;
}

export interface Area {
  id: string;
  name: string;
  home: string;
  rent: [number, number];
  commute: [number, number];
  lea: SchoolOption;
  sam: SchoolOption;
  bo: string;
  garden: boolean;
}

export const AREAS: Area[] = [
  {
    id: "mirdif",
    name: "Mirdif",
    home: "3-bed villa",
    rent: [165_000, 190_000],
    commute: [30, 40],
    lea: { stage: "Primary, Year 3", rating: "Very good", fee: 58_000, minutes: 8 },
    sam: { stage: "Secondary, Year 7", rating: "Good", fee: 76_000, minutes: 12 },
    bo: "Villa with a garden; quiet streets for walks",
    garden: true,
  },
  {
    id: "al-furjan",
    name: "Al Furjan",
    home: "3-bed townhouse",
    rent: [185_000, 215_000],
    commute: [35, 45],
    lea: { stage: "Primary, Year 3", rating: "Good", fee: 52_000, minutes: 10 },
    sam: { stage: "Secondary, Year 7", rating: "Very good", fee: 84_000, minutes: 15 },
    bo: "Townhouse with a small garden",
    garden: true,
  },
  {
    id: "town-square",
    name: "Town Square",
    home: "3-bed townhouse",
    rent: [135_000, 155_000],
    commute: [45, 60],
    lea: { stage: "Primary, Year 3", rating: "Good", fee: 45_000, minutes: 6 },
    sam: { stage: "Secondary, Year 7", rating: "Acceptable", fee: 61_000, minutes: 9 },
    bo: "Townhouse; parks inside the community",
    garden: false,
  },
];

/** Cash needed before the keys, from the top of the rent range. */
export function cashUpFront(area: Area) {
  const rent = area.rent[1];
  const lines = [
    { label: `First rent cheque (1 of ${BRIEF.cheques})`, amount: Math.round(rent / BRIEF.cheques), check: false },
    { label: "Security deposit, often 5% of the rent", amount: Math.round(rent * 0.05), check: true },
    { label: "Agent's fee, often 5% of the rent", amount: Math.max(5_000, Math.round(rent * 0.05)), check: true },
    { label: "Ejari registration", amount: 220, check: true },
    { label: "DEWA deposit for a villa, plus fees", amount: 4_130, check: true },
    { label: "Lea's school deposit, 10% of the fee", amount: Math.round(area.lea.fee * 0.1), check: true },
    { label: "Sam's school deposit, 10% of the fee", amount: Math.round(area.sam.fee * 0.1), check: true },
  ];
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
}

// ---------------------------------------------------------------------------
// Scam checks the family asked for. The verdicts are worked out by the
// checker in scam.ts from the text itself, never stored.

export interface CheckedMessage {
  id: string;
  received: Day;
  time: string;
  from: string;
  lang: "en" | "ar";
  text: string;
}

export const CHECKED: CheckedMessage[] = [
  {
    id: "rta-fine",
    received: "2026-12-14",
    time: "08:15",
    from: "Text message from an unknown number",
    lang: "en",
    text: "RTA notice: you have an unpaid traffic fine of AED 300. Pay within 24 hours to avoid a black point: https://rta-ae.fines-pay.top/fine",
  },
  {
    id: "rta-fine-ar",
    received: "2026-12-14",
    time: "08:21",
    from: "Forwarded on WhatsApp",
    lang: "ar",
    text: "عزيزي العميل، لديك مخالفة مرورية غير مدفوعة بقيمة 300 درهم. ادفع الآن خلال 24 ساعة لتجنب نقطة سوداء: bit.ly/3kP9xQ",
  },
];

// ---------------------------------------------------------------------------
// Groups and events that fit the family. All made up for the demo.

export interface Group {
  id: string;
  name: string;
  for: PersonId[];
  what: string;
  join: string;
}

export const GROUPS: Group[] = [
  {
    id: "new-parents",
    name: "Parents of new pupils at Sam's school",
    for: ["nadia", "tom", "sam"],
    what: "A chat group the school runs for families joining in the spring term.",
    join: "Ask the admissions office to add you.",
  },
  {
    id: "cape-town",
    name: "South African families in Dubai",
    for: ["nadia", "tom", "lea", "sam"],
    what: "Meets once a month, often in Mirdif. Good for school and doctor tips.",
    join: "Ask in the parents' group; members post the next date.",
  },
  {
    id: "football",
    name: "Saturday football for 6 to 12 year olds",
    for: ["lea", "sam"],
    what: "Mixed sessions on Saturday mornings, before the heat.",
    join: "Book a free first session with the club.",
  },
  {
    id: "dog-walks",
    name: "Early dog walks in Mirdif",
    for: ["nadia", "bo"],
    what: "Owners walk together before 8:00 in the cooler months.",
    join: "Ask your new neighbours once you have moved in.",
  },
  {
    id: "difc",
    name: "Newcomers' lunches in DIFC",
    for: ["tom"],
    what: "People new to firms in DIFC meet for lunch once a fortnight.",
    join: "Ask the People team; they often know the organiser.",
  },
];

export interface EventItem {
  id: string;
  date: Day;
  time: string;
  title: string;
  where: string;
  for: PersonId[];
  note?: string;
}

export const EVENTS: EventItem[] = [
  {
    id: "beach",
    date: "2027-02-13",
    time: "08:00",
    title: "Family morning at a public beach",
    where: "Jumeirah",
    for: ["nadia", "tom", "lea", "sam"],
  },
  {
    id: "iftar",
    date: "2027-02-20",
    time: "18:15",
    title: "Community iftar, open to everyone",
    where: "Mirdif",
    for: ["nadia", "tom", "lea", "sam"],
    note: "During Ramadan (expected). Times follow sunset.",
  },
  {
    id: "art",
    date: "2027-02-27",
    time: "10:00",
    title: "Children's art workshop",
    where: "Al Quoz",
    for: ["lea"],
  },
  {
    id: "fair",
    date: "2027-03-06",
    time: "09:00",
    title: "Spring fair at Sam's school",
    where: "Mirdif",
    for: ["nadia", "tom", "lea", "sam"],
  },
];

// ---------------------------------------------------------------------------
// The WhatsApp conversation the plan came from, as the family's record.

export type ChatBlock =
  | { type: "p"; text: string }
  | { type: "reading"; letter: string }
  | { type: "saved"; steps: string[] }
  | { type: "check"; message: string }
  | { type: "verdict"; message: string }
  | { type: "attachment"; text: string };

export interface ChatMessage {
  id: string;
  day: Day;
  time: string;
  from: "nadia" | "agent";
  lang?: "en" | "ar";
  blocks: ChatBlock[];
}

export const CHAT: ChatMessage[] = [
  {
    id: "m1",
    day: "2026-12-10",
    time: "19:42",
    from: "nadia",
    blocks: [
      {
        type: "p",
        text: "We arrive on 3 Feb 2027. Tom's employer sponsors the visa. It's me, Tom, Lea 7, Sam 11 and our dog Bo. No car yet.",
      },
    ],
  },
  {
    id: "m2",
    day: "2026-12-10",
    time: "19:43",
    from: "agent",
    blocks: [
      {
        type: "p",
        text: "Welcome, Nadia. Here is the order of things for your family. Every date says what it is: a deadline, a window to check, or a suggested date.",
      },
      {
        type: "p",
        text: "Do next: attest Tom's degree, your marriage certificate and both birth certificates, from Mon 21 Dec. Tom's work permit waits on his degree.",
      },
      { type: "p", text: "Shall I add the plan to your timeline?" },
    ],
  },
  { id: "m3", day: "2026-12-10", time: "19:45", from: "nadia", blocks: [{ type: "p", text: "yes" }] },
  {
    id: "m4",
    day: "2026-12-10",
    time: "19:45",
    from: "agent",
    blocks: [
      { type: "saved", steps: ["attest", "tc-request", "bo-titre", "arrive", "family-visas", "bank", "rent", "ejari", "dewa"] },
      { type: "p", text: "Saved, with reminders. It is all on your web page." },
    ],
  },
  {
    id: "m5",
    day: "2026-12-11",
    time: "20:02",
    from: "nadia",
    blocks: [
      { type: "attachment", text: "Photo of a letter" },
      { type: "p", text: "Tom got this today. What does it mean?" },
    ],
  },
  {
    id: "m6",
    day: "2026-12-11",
    time: "20:03",
    from: "agent",
    blocks: [{ type: "reading", letter: "offer-letter" }, { type: "p", text: "Shall I add this to your timeline?" }],
  },
  { id: "m7", day: "2026-12-11", time: "20:04", from: "nadia", blocks: [{ type: "p", text: "yes please" }] },
  {
    id: "m8",
    day: "2026-12-11",
    time: "20:04",
    from: "agent",
    blocks: [{ type: "saved", steps: ["offer", "tom-starts"] }],
  },
  {
    id: "m9",
    day: "2026-12-14",
    time: "08:15",
    from: "nadia",
    blocks: [{ type: "p", text: "Is this real?" }, { type: "check", message: "rta-fine" }],
  },
  {
    id: "m9a",
    day: "2026-12-14",
    time: "08:16",
    from: "agent",
    blocks: [{ type: "verdict", message: "rta-fine" }],
  },
  {
    id: "m10",
    day: "2026-12-14",
    time: "08:21",
    from: "nadia",
    lang: "ar",
    blocks: [{ type: "check", message: "rta-fine-ar" }],
  },
  {
    id: "m10a",
    day: "2026-12-14",
    time: "08:22",
    from: "agent",
    lang: "ar",
    blocks: [
      { type: "verdict", message: "rta-fine-ar" },
      { type: "p", text: "هل تريد هذا الرد بالإنجليزية؟" },
    ],
  },
];
