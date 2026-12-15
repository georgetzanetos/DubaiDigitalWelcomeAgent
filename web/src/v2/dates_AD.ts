// Dates for the /v2 copy. Every date is a plain "YYYY-MM-DD" day in Dubai
// time (GST, UTC+4); the code works them out, so the page never guesses one.

export type Day = string;

const DAY_MS = 86_400_000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parts(day: Day): [number, number, number] {
  const [y, m, d] = day.split("-").map(Number);
  return [y, m, d];
}

function toTime(day: Day): number {
  const [y, m, d] = parts(day);
  return Date.UTC(y, m - 1, d);
}

function fromTime(time: number): Day {
  return new Date(time).toISOString().slice(0, 10);
}

export function addDays(day: Day, n: number): Day {
  return fromTime(toTime(day) + n * DAY_MS);
}

/** Whole days from a to b (negative when b is earlier). */
export function daysBetween(a: Day, b: Day): number {
  return Math.round((toTime(b) - toTime(a)) / DAY_MS);
}

export function weekdayIndex(day: Day): number {
  return new Date(toTime(day)).getUTCDay();
}

/** The Monday that starts the week holding this day. */
export function weekStart(day: Day): Day {
  return addDays(day, -((weekdayIndex(day) + 6) % 7));
}

/** "Sat 19 Dec" */
export function short(day: Day): string {
  const [, m, d] = parts(day);
  return `${WEEKDAYS[weekdayIndex(day)]} ${d} ${MONTHS[m - 1]}`;
}

/** "Sat 19 Dec 2026" */
export function long(day: Day): string {
  return `${short(day)} ${parts(day)[0]}`;
}

/** "Saturday 19 December 2026" */
export function full(day: Day): string {
  const [y, m, d] = parts(day);
  return `${WEEKDAYS_LONG[weekdayIndex(day)]} ${d} ${MONTHS_LONG[m - 1]} ${y}`;
}

/** "19 Dec" */
export function dayMonth(day: Day): string {
  const [, m, d] = parts(day);
  return `${d} ${MONTHS[m - 1]}`;
}

/** "December 2026" */
export function monthYear(day: Day): string {
  const [y, m] = parts(day);
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

export function dayOfMonth(day: Day): number {
  return parts(day)[2];
}

export function firstOfMonth(day: Day): Day {
  const [y, m] = parts(day);
  return `${y}-${String(m).padStart(2, "0")}-01`;
}

export function addMonths(day: Day, n: number): Day {
  const [y, m] = parts(day);
  const index = y * 12 + (m - 1) + n;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}-01`;
}

/** Six weeks of days for a month grid, Monday first. */
export function monthGrid(month: Day): Day[] {
  const start = weekStart(firstOfMonth(month));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function sameMonth(a: Day, b: Day): boolean {
  return a.slice(0, 7) === b.slice(0, 7);
}

/** "today", "tomorrow", "in 4 days", "yesterday", "3 days ago" */
export function relative(from: Day, to: Day): string {
  const n = daysBetween(from, to);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  return n > 1 ? `in ${n} days` : `${-n} days ago`;
}

/** Days are inclusive at both ends: a window from Mon to Fri is 5 days. */
export function spanDays(start: Day, end: Day): number {
  return daysBetween(start, end) + 1;
}

/** Dubai is UTC+4 all year; Cape Town is UTC+2 all year. Neither changes its clocks. */
export function capeTownTime(dubaiTime: string): string {
  const [h, m] = dubaiTime.split(":").map(Number);
  const hour = (h - 2 + 24) % 24;
  return `${String(hour).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "AED 84,250". Formatted by hand so server and browser always agree. */
export function aed(amount: number): string {
  return `AED ${thousands(amount)}`;
}

export function thousands(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
