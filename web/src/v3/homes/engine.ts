// "Where should we live so the children get a good school we can afford?"
//
// A TypeScript port of the planner and cost model from the team's earlier Dubai Welcome
// artifact (engine/planner.js and engine/costs.js), with its curated data: 42 areas
// (areas.json), 188 schools (schools.json) and which school areas are near each place
// (aliases.json). It informs; it does not broker: no listings, agents or commission.

import AREA_DATA from "./areas.json";
import SCHOOL_DATA from "./schools.json";
import ALIAS_DATA from "./aliases.json";

interface Range {
  min: number | null;
  max: number | null;
}
export type SizeKey = "studio" | "1br" | "2br" | "3br_apt" | "3br_villa" | "4br_villa";
export type WorkArea = "downtown_difc" | "media_internet_city" | "jafza_dubai_south" | "dxb";
export type HomeType = "any" | "apartment" | "villa";

export interface Area {
  id: string;
  name: string;
  type: "apartments" | "villas" | "mixed";
  rent_aed: Record<SizeKey, Range> & { year: string; source: string };
  commute_min: Partial<Record<WorkArea, number>> & { basis?: string };
  metro: string;
  family: string;
  pets: string;
  school_areas_nearby: string[];
  pros: string[];
  cons: string[];
  confidence: string;
  last_checked: string;
}

interface School {
  id: string;
  name: string;
  area: string;
  curriculum: string;
  khda_rating: string;
  rating_year: string;
  fees_aed: Range & { year?: string };
  grades: string;
  confidence: string;
}

export const AREAS = AREA_DATA as unknown as Area[];
const SCHOOLS = SCHOOL_DATA as unknown as School[];
const ALIASES = ALIAS_DATA as unknown as Record<string, string[]>;

export const RATINGS = ["Outstanding", "Very Good", "Good", "Acceptable"] as const;
export const CURRICULA = ["any", "British", "IB", "American", "Indian", "French", "German"] as const;
export const WORK: { value: WorkArea; label: string }[] = [
  { value: "downtown_difc", label: "Downtown, DIFC, Business Bay" },
  { value: "media_internet_city", label: "Media City, Internet City, Marina" },
  { value: "jafza_dubai_south", label: "Jebel Ali, JAFZA, Dubai South" },
  { value: "dxb", label: "Airport, Deira, Garhoud" },
];
export const SIZES: { value: SizeKey; label: string }[] = [
  { value: "studio", label: "Studio" },
  { value: "1br", label: "1-bed flat" },
  { value: "2br", label: "2-bed flat" },
  { value: "3br_apt", label: "3-bed flat" },
  { value: "3br_villa", label: "3-bed villa" },
  { value: "4br_villa", label: "4-bed villa" },
];

export interface Child {
  name: string;
  age: number | null;
  curriculum: string;
  minRating: string | null;
  maxFee: number | null;
}

export interface Brief {
  /** Rent, AED a year. */
  budget: number;
  home: HomeType;
  bedrooms: number;
  work: WorkArea | "";
  /** Minutes at peak. */
  maxCommute: number;
  pets: boolean;
  metro: boolean;
  furnished: boolean;
  children: Child[];
}

const RATING_ORDER = ["Outstanding", "Very Good", "Good", "Acceptable", "Weak", "Very Weak"];
const ratingRank = (r: string | null | undefined) => {
  const i = RATING_ORDER.indexOf(r ?? "");
  return i === -1 ? 99 : i;
};

const AREA_SYNONYMS: Record<string, string> = { "dubai land": "dubailand", "damac hills 1": "damac hills", tecom: "barsha heights" };

// A place name as a comparable key: "Dubai Silicon Oasis" and "Silicon Oasis" are the same
// place, but "Dubai Hills" never reads as part of "Emirates Hills".
export function norm(s: string): string {
  const k = String(s || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/\blimited\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return AREA_SYNONYMS[k] || k;
}

export function sizeKey(home: HomeType, bedrooms: number): SizeKey {
  const b = Math.max(0, Math.min(4, Number(bedrooms) || 0));
  if (home === "villa") return b >= 4 ? "4br_villa" : "3br_villa";
  if (b === 0) return "studio";
  if (b === 1) return "1br";
  if (b === 2) return "2br";
  return "3br_apt";
}

export const sizeLabel = (key: SizeKey) => SIZES.find((s) => s.value === key)?.label ?? key;

function areaKeys(list: string[]): Set<string> {
  const out = new Set<string>();
  for (const item of list) {
    for (const part of String(item || "").split(/[/;]/)) {
      const k = norm(part);
      if (!k) continue;
      out.add(k);
      if (k.startsWith("dubai ") && k.split(" ").length > 2) out.add(k.slice(6));
    }
  }
  return out;
}

function schoolsNear(n: Area): School[] {
  const wanted = areaKeys([n.name, ...(n.school_areas_nearby || []), ...(ALIASES[n.id] || [])]);
  return SCHOOLS.filter((s) => [...areaKeys([s.area])].some((p) => wanted.has(p)));
}

// A school called "Primary", "Junior" or "Infant" usually stops at Year 6 (about age 11).
const PRIMARY_NAME = /\b(primary|junior|infant)\b/i;

const feeOf = (s: School, dflt: number) => s.fees_aed?.max || s.fees_aed?.min || dflt;

function schoolFits(s: School, child: Child): boolean {
  if (Number(child.age) >= 12 && PRIMARY_NAME.test(s.name)) return false;
  if (child.curriculum && child.curriculum !== "any" && !s.curriculum.toLowerCase().includes(child.curriculum.toLowerCase())) {
    return false;
  }
  if (child.minRating && ratingRank(s.khda_rating) > ratingRank(child.minRating)) return false;
  if (child.maxFee) {
    const fee = feeOf(s, 0);
    if (fee && fee > child.maxFee) return false;
  }
  return true;
}

const thousands = (n: number) => Number(n).toLocaleString("en");
const aed = (n: number) => `AED ${thousands(n)}`;

export function feeText(f: School["fees_aed"]): string {
  if (!f || (!f.min && !f.max)) return "fee not on file";
  if (f.min && f.max && f.min !== f.max) return `${aed(f.min)} to ${thousands(f.max)}`;
  return aed((f.max || f.min) as number);
}

export interface SchoolMatch {
  id: string;
  name: string;
  curriculum: string;
  rating: string;
  ratingYear: string;
  fee: string;
  check: boolean;
  ageNote: string;
  /** The neighbourhood the school is in, as the data names it. */
  where: string;
}

export interface MoneyLine {
  label: string;
  amount?: number;
  min?: number;
  max?: number;
  check: boolean;
}
export interface Money {
  items: MoneyLine[];
  min: number;
  max: number;
}

export interface Option {
  id: string;
  name: string;
  rent: number;
  range: { size: SizeKey; min: number; max: number | null; year: string; source: string };
  commute: number | null;
  schools: { child: string; matches: SchoolMatch[]; count: number }[];
  reasons: string[];
  warnings: string[];
  pros: string[];
  cons: string[];
  upfront: Money;
  yearly: Money;
  checked: string;
}

export interface Plan {
  options: Option[];
  considered: number;
}

// For each child, the schools near an area that fit them, best rated first.
function childSchools(n: Area, kids: Child[]): Option["schools"] {
  const near = schoolsNear(n);
  return kids.map((child) => {
    const fits = near
      .filter((s) => schoolFits(s, child))
      .sort((a, b) => ratingRank(a.khda_rating) - ratingRank(b.khda_rating) || feeOf(a, 9e9) - feeOf(b, 9e9));
    const age = Number(child.age);
    const matches = fits.slice(0, 6).map((s) => ({
      id: s.id,
      name: s.name,
      curriculum: s.curriculum,
      rating: s.khda_rating,
      ratingYear: s.rating_year,
      fee: feeText(s.fees_aed),
      check: s.confidence === "low",
      ageNote:
        Number.isFinite(age) && age >= 11 && PRIMARY_NAME.test(s.name) ? `Usually up to Year 6: check it takes a child of ${age}` : "",
      where: s.area,
    }));
    return { child: child.name || `child aged ${child.age}`, matches, count: fits.length };
  });
}

/** The schools near one area that fit each child, for the map. */
export function schoolsFor(areaId: string, brief: Brief): Option["schools"] {
  const n = AREAS.find((a) => a.id === areaId);
  return n ? childSchools(n, brief.children) : [];
}

/** The best three areas for the brief, with schools, commute and money. */
export function plan(brief: Brief): Plan {
  const kids = brief.children;
  const home = brief.home;
  const budget = Number(brief.budget) || 0;
  const scored: {
    n: Area;
    score: number;
    reasons: string[];
    warnings: string[];
    perChild: Option["schools"];
    key: SizeKey;
    range: Range;
    rent: number;
  }[] = [];

  for (const n of AREAS) {
    if (home === "villa" && n.type === "apartments") continue;
    if (home === "apartment" && n.type === "villas") continue;
    const key = sizeKey(home === "any" ? (n.type === "villas" ? "villa" : "apartment") : home, brief.bedrooms);
    const range = n.rent_aed?.[key];
    if (!range || range.min == null) continue;

    const reasons: string[] = [];
    const warnings: string[] = [];
    let score = 0;

    const mid = range.max ? (range.min + range.max) / 2 : range.min;
    let rent = mid;
    if (budget) {
      if (range.min > budget) continue;
      rent = Math.min(mid, budget);
      score += 30 * Math.min(1, ((budget - range.min) / budget) * 2.5);
      reasons.push(mid <= budget ? "Rent within your budget" : "Only the cheaper homes fit your budget");
      if (mid > budget) warnings.push(`Rents run up to ${aed(range.max ?? range.min)}`);
    }

    const mins = brief.work ? n.commute_min?.[brief.work] : undefined;
    if (mins != null) {
      const max = Number(brief.maxCommute) || 40;
      if (mins <= max) score += 20 * (1 - mins / (max * 1.5));
      else {
        score -= 15;
        warnings.push(`About ${mins} min to work, over your ${max}`);
      }
    }

    const perChild = childSchools(n, kids);
    for (const pc of perChild) {
      if (pc.count) score += 25 / Math.max(1, kids.length) + Math.min(5, pc.count);
      else {
        score -= 25;
        warnings.push(`No school on file fits ${pc.child}`);
      }
    }

    if (brief.pets) {
      if (/friendly|allowed|yes|parks?|dog/i.test(n.pets || "")) {
        score += 5;
        reasons.push("Pet-friendly");
      } else warnings.push(`Pets: ${n.pets.replace(/\s*\(unverified\)/, "").toLowerCase()}`);
    }
    if (brief.metro) {
      if (n.metro && !/^no\b|none/i.test(n.metro)) score += 5;
      else warnings.push("No metro nearby");
    }
    if (kids.length && n.family) score += 3;

    scored.push({ n, score, reasons, warnings, perChild, key, range, rent });
  }

  scored.sort((a, b) => b.score - a.score);
  const options = scored.slice(0, 3).map(({ n, reasons, warnings, perChild, key, range, rent: planning }) => {
    const rent = Math.round(planning / 1000) * 1000;
    const tuition = perChild.map((pc, i) => {
      const top = pc.matches[0];
      const school = top ? SCHOOLS.find((s) => s.id === top.id) : undefined;
      return { name: kids[i]?.name || pc.child, tuition: school ? feeOf(school, 0) : 0 };
    });
    const villa = home === "villa" || key.includes("villa");
    return {
      id: n.id,
      name: n.name,
      rent,
      range: { size: key, min: range.min as number, max: range.max, year: n.rent_aed.year, source: n.rent_aed.source },
      commute: brief.work ? (n.commute_min?.[brief.work] ?? null) : null,
      schools: perChild,
      reasons,
      warnings,
      pros: n.pros || [],
      cons: n.cons || [],
      upfront: upfront(rent, villa, brief.bedrooms, brief.furnished, tuition),
      yearly: yearly(rent, villa, tuition),
      checked: n.last_checked,
    };
  });

  return { options, considered: scored.length };
}

export type Verdict = "suspicious" | "low" | "in_range" | "high" | "unknown";

export const VERDICT_LABEL: Record<Verdict, string> = {
  suspicious: "Suspiciously cheap",
  low: "Below the usual range",
  in_range: "Within the usual range",
  high: "Above the usual range",
  unknown: "Not enough data",
};

export interface RentResult {
  verdict: Verdict;
  area: string;
  size: SizeKey;
  rent: number;
  range?: { min: number; max: number };
  note: string;
}

/** "Is this rent fair?" for one area and size. */
export function rentCheck(areaId: string, size: SizeKey, rent: number): RentResult {
  const n = AREAS.find((x) => x.id === areaId || norm(x.name) === norm(areaId));
  const base = { area: n?.name ?? areaId, size, rent };
  if (!n) return { ...base, verdict: "unknown", note: "That area is not in our data yet." };
  const r = n.rent_aed?.[size];
  if (!r || r.min == null) return { ...base, verdict: "unknown", note: `No rents on file for a ${sizeLabel(size).toLowerCase()} here.` };
  const range = { min: r.min, max: r.max || r.min };
  if (rent < r.min * 0.6) {
    return { ...base, range, verdict: "suspicious", note: "A very low price is the most common bait in rental scams. Don't pay anything before you see the home and its permit." };
  }
  if (rent < r.min) return { ...base, range, verdict: "low", note: "Check the advert and its permit carefully." };
  if (r.max && rent > r.max * 1.15) return { ...base, range, verdict: "high", note: "You may be able to negotiate." };
  return { ...base, range, verdict: "in_range", note: "" };
}

// The ways people name an area: "Arabian Ranches", "JVC", "the Springs", "Motor City", "Karama".
function namesFor(a: Area): string[] {
  const out = new Set<string>();
  for (const part of [a.name, ...a.name.split(/\/|\(|\)|,| and | by /i)]) {
    const k = norm(part).replace(/( \d+)+$/, "");
    const variants = [k, k.replace(/ estate$/, "")];
    if (k.startsWith("the ")) variants.push(k.slice(4));
    if (k.startsWith("al ")) variants.push(k.slice(3));
    if (k.startsWith("dubai ") && !["south", "hills"].includes(k.slice(6))) variants.push(k.slice(6));
    if (k.endsWith(" dubai")) variants.push(k.slice(0, -6));
    for (const v of variants) if (v.length > 2) out.add(v);
  }
  return [...out];
}

const AREA_NAMES = AREAS.flatMap((a) => namesFor(a).map((key) => ({ a, key }))).sort((x, y) => y.key.length - x.key.length);

/** Finds an area named in a sentence, such as "a villa in Arabian Ranches". */
export function findArea(text: string): Area | undefined {
  const k = ` ${norm(text)} `;
  return AREA_NAMES.find((x) => k.includes(` ${x.key} `))?.a;
}

// Money, from the artifact's costs.js. Figures marked check are reported by the press or vary.
function total(items: MoneyLine[]): Money {
  let min = 0;
  let max = 0;
  for (const it of items) {
    if (it.amount != null) {
      min += it.amount;
      max += it.amount;
    } else {
      min += it.min || 0;
      max += it.max ?? it.min ?? 0;
    }
  }
  return { items, min: Math.round(min), max: Math.round(max) };
}

function upfront(rent: number, villa: boolean, bedrooms: number, furnished: boolean, kids: { name: string; tuition: number }[]): Money {
  const cheques = 4;
  const items: MoneyLine[] = [
    { label: `First rent cheque (1 of ${cheques})`, amount: Math.round(rent / cheques), check: false },
    { label: "Security deposit", amount: Math.round(rent * (furnished ? 0.1 : 0.05)), check: true },
    { label: "Broker commission plus VAT", amount: Math.round(Math.max(rent * 0.05, 5000) * 1.05), check: true },
    { label: "Ejari registration", amount: 178, check: false },
    { label: "DEWA deposit (refundable)", amount: villa ? 4000 : 2000, check: false },
    { label: "DEWA activation", amount: 130, check: true },
    villa || bedrooms >= 2
      ? { label: "Movers", min: 2000, max: 3000, check: true }
      : { label: "Movers", min: 1000, max: 1500, check: true },
  ];
  for (const child of kids) {
    if (!child.tuition) continue;
    items.push({ label: `School application, ${child.name}`, max: 500, check: false });
    items.push({ label: `School registration deposit, ${child.name}`, max: Math.round(child.tuition * 0.1), check: false });
  }
  return total(items);
}

function yearly(rent: number, villa: boolean, kids: { name: string; tuition: number }[]): Money {
  const tuition = kids.reduce((s, c) => s + (c.tuition || 0), 0);
  const items: MoneyLine[] = [
    { label: "Rent", amount: rent, check: false },
    { label: "Housing fee on the DEWA bill", amount: Math.round(rent * 0.05), check: true },
    villa
      ? { label: "Electricity and water", min: 1200 * 12, max: 3500 * 12, check: true }
      : { label: "Electricity and water", min: 450 * 12, max: 1200 * 12, check: true },
    { label: "Home internet", min: 300 * 12, max: 450 * 12, check: true },
  ];
  if (tuition) items.push({ label: "School fees", amount: tuition, check: false });
  return total(items);
}
