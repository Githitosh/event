/* calendar.mjs: an event as Google Calendar takes it. No network here: only the shapes.

   The page gives each event a link that opens Google Calendar with the event filled in, for the reader
   to save (Google's guide "Invite users to an event": calendar.google.com/calendar/r/eventedit?
   action=TEMPLATE…). One event at a time; Google says such an event is the reader's own from then on
   and is not kept up to date. The owner chose this link over the Calendar API (2026-11-29): no set-up,
   and no script of Google's is loaded by the page.

   Times are Japan time. An event with no time written is an all-day event; so is a run of several
   days. An event with a time lasts two hours (nobody writes when a show ends). */

const DAY = 86400e3, JST = 9 * 3600e3;
const dayMs = iso => Date.parse(iso + 'T00:00:00Z');
const nextDay = iso => new Date(dayMs(iso) + DAY).toISOString().slice(0, 10);
const compact = iso => iso.replace(/-/g, '');
const CLOCK = /^(\d{2}):(\d{2})$/;

/* When the event is: { allDay, start, end } — days 'YYYY-MM-DD' (end is the day after the last) when
   allDay, else moments (ms). The time is the start, else the doors, else the only act's own time. */
export function when(e) {
  const turn = e.acts && e.acts.length === 1 ? e.acts[0].turn : '';
  const m = CLOCK.exec(e.start || e.open || turn || '');
  if (e.until || !m) return { allDay: true, start: e.date, end: nextDay(e.until || e.date) };
  /* 25:00 is one in the night of the next day */
  const start = dayMs(e.date) - JST + (Number(m[1]) * 60 + Number(m[2])) * 60e3;
  return { allDay: false, start, end: start + 2 * 3600e3 };
}

/* What the event's description says: who, the times and price as read, where it was read from. */
export function describe(e, nameOf = h => '@' + h) {
  const lines = [];
  if ((e.acts || []).length) lines.push('出演：' + e.acts.map(a => nameOf(a.h) + (a.turn ? `（出番 ${a.turn}〜）` : '')).join('、'));
  const times = [e.open && '開場 ' + e.open, e.start && '開演 ' + e.start].filter(Boolean).join(' ／ ');
  if (times) lines.push(times);
  if (e.price) lines.push('料金：' + e.price);
  if (e.ticket) lines.push('チケット：' + e.ticket);
  if (e.link) lines.push('詳細：' + e.link);
  for (const a of e.acts || []) if (a.post) lines.push('投稿：' + a.post);
  lines.push(e.image ? '（イベント予定帳が投稿の画像から読み取った情報です。日時・会場は元の投稿でご確認ください）' : '（イベント予定帳が投稿から読み取った情報です。日時・会場は元の投稿でご確認ください）');
  return lines.join('\n');
}
export const place = e => [e.venue, e.pref && !String(e.venue || '').includes(e.pref) ? e.pref : ''].filter(Boolean).join('　');

/* The link that opens Google Calendar with the event filled in. */
export function googleLink(e, nameOf) {
  const w = when(e);
  const stamp = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const dates = w.allDay ? `${compact(w.start)}/${compact(w.end)}` : `${stamp(w.start)}/${stamp(w.end)}`;
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates, details: describe(e, nameOf) });
  if (!w.allDay) { q.set('stz', 'Asia/Tokyo'); q.set('etz', 'Asia/Tokyo'); }
  if (place(e)) q.set('location', place(e));
  return 'https://calendar.google.com/calendar/r/eventedit?' + q.toString();
}
