// Dates are stored as "YYYY-MM-DD" in Dubai time and formatted by hand so the
// server and the browser always print the same text.

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export type ISODate = string;

export function parse(iso: ISODate): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISO(date: Date): ISODate {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: ISODate, days: number): ISODate {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toISO(d);
}

export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);
}

export const weekday = (iso: ISODate) => WEEKDAYS[parse(iso).getUTCDay()];
export const weekdayShort = (iso: ISODate) => weekday(iso).slice(0, 3);
export const dayOfMonth = (iso: ISODate) => parse(iso).getUTCDate();
export const monthName = (month: number) => MONTHS[month];

/** "Wednesday, 12 May 2027" */
export function longDate(iso: ISODate): string {
  const d = parse(iso);
  return `${weekday(iso)}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "8 May 2027" */
export function mediumDate(iso: ISODate): string {
  const d = parse(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "18 Apr 2027" */
export function shortDate(iso: ISODate): string {
  const d = parse(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`;
}

/** "14 May" */
export function dayMonth(iso: ISODate): string {
  const d = parse(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** "MONDAY · 10 MAY 2027" (or without the year) */
export function eyebrowDate(iso: ISODate, withYear = true): string {
  const d = parse(iso);
  const text = `${weekday(iso)} · ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return (withYear ? `${text} ${d.getUTCFullYear()}` : text).toUpperCase();
}

/** Monday of the week that holds `iso`. */
export function startOfWeek(iso: ISODate): ISODate {
  const dow = (parse(iso).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(iso, -dow);
}

/** Every cell of a Monday-first month grid; null for padding cells. */
export function monthGrid(year: number, month: number): (ISODate | null)[] {
  const first = new Date(Date.UTC(year, month, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (ISODate | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(toISO(new Date(Date.UTC(year, month, d))));
  while (cells.length % 7) cells.push(null);
  return cells;
}

export function relativeDue(today: ISODate, due: ISODate): string {
  const n = daysBetween(today, due);
  if (n < 0) return n === -1 ? "Overdue by 1 day" : `Overdue by ${-n} days`;
  if (n === 0) return "Due today";
  if (n === 1) return "Due tomorrow";
  return `Due in ${n} days`;
}
