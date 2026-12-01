/* dates.mjs: the month as a calendar shows it.

   Taken from the app of this page (Githitosh/app_event, src/lib/dates.mjs), which also writes days in
   English; the page speaks Japanese, so only the calendar's own counting is here. Every day is a
   'YYYY-MM-DD' of Japan: nothing here asks the device for its region or its clock's zone.

   A week of the calendar begins on Monday (JIS X 0301, and the weekend stays together, which suits a
   list of events), as in the app with Japanese. */

const DAY = 86400e3;
const ms = iso => Date.parse(iso + 'T00:00:00Z');
const pad = n => String(n).padStart(2, '0');
export const dow = iso => new Date(ms(iso)).getUTCDay();
export const addDays = (iso, n) => new Date(ms(iso) + n * DAY).toISOString().slice(0, 10);

/* The first day of a week: 0 = Sunday, 1 = Monday. */
export const WEEK_START = 1;
/* The seven days of a week in the order a calendar shows them. */
export const weekOrder = start => Array.from({ length: 7 }, (x, i) => (i + start) % 7);

/* The month as a calendar shows it: whole weeks, with the days of the months before and after that fill
   the first and the last week. → [[{ day, inMonth }, …7], …] */
export function monthGrid(year, month, weekStart = 0) {
  const first = `${year}-${pad(month)}-01`;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lead = (dow(first) - weekStart + 7) % 7;
  const weeks = Math.ceil((lead + last) / 7);
  const from = addDays(first, -lead);
  return Array.from({ length: weeks }, (w, i) => Array.from({ length: 7 }, (c, j) => {
    const day = addDays(from, i * 7 + j);
    return { day, inMonth: day.slice(0, 7) === first.slice(0, 7) };
  }));
}
/* 'YYYY-MM' moved by n months. */
export function addMonths(ym, n) {
  const at = Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7)) - 1 + n;
  return `${Math.floor(at / 12)}-${pad((at % 12) + 1)}`;
}
