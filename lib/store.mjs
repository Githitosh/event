/* store.mjs: the files the page reads (data/accounts.json, data/events.json, data/status.json), and how an
   event read from a post joins the ones already there. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { prefOf } from './places.mjs';

export const stamp = (ms = Date.now()) => new Date(ms).toISOString().replace(/\.\d+Z$/, 'Z');
export function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return fallback; }
}
export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
}

/* A name without the things people write differently: width, case, spaces, marks. */
export const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\s・\-_.,'’!?()「」『』【】[\]~〜:/|&+]+/g, '');
const mins = t => (t ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) : null);
const near = (a, b) => mins(a) == null || mins(b) == null || Math.abs(mins(a) - mins(b)) <= 90;
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);

/* Where tickets are sold. A link to one of these is the ticket link; another link is "more". */
const TICKET = /(?:^|[./])(?:livepocket\.jp|tiget\.net|ticketdive\.com|eplus\.jp|l-tike\.com|pia\.jp|passmarket\.yahoo\.co\.jp|peatix\.com|ticketvillage\.jp|tixplus\.jp|zaiko\.io|confetti-web\.com|teket\.jp|ticket\.rakuten\.co\.jp|cnplayguide\.com|funity\.jp|ticket\.tstar\.jp|moala\.live|ticketboard\.jp|kyodotokyo\.com)(?:[/:?]|$)/i;
const safe = u => (/^https:\/\/[^\s"'<>]+$/i.test(String(u || '')) ? String(u) : '');
/* The ticket link and the other link of a post, from its links ({ short, full, shown }). */
export function linksOf(urls) {
  let ticket = '', link = '';
  for (const u of urls || []) {
    const full = safe(u.full) || safe(u.short);
    if (!full) continue;
    const host = String(u.full || '').replace(/^https?:\/\/(?:www\.|mobile\.)?/i, '');
    if (/^(?:x|twitter)\.com\//i.test(host) || /^pic\./i.test(u.shown || '')) continue;
    const sells = TICKET.test(host) || TICKET.test(u.shown || '');
    if (sells && !ticket) ticket = full;
    else if (!sells && !link) link = full;
  }
  return { ticket, link };
}

/* The post's words for the page: links shown as X shows them, 240 letters at most. */
export function excerpt(text, urls) {
  let t = String(text || '');
  for (const u of urls || []) if (u.short && u.shown && !/^pic\./i.test(u.shown)) t = t.split(u.short).join(u.shown);
  t = t.replace(/https?:\/\/t\.co\/\S+/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  return [...t].length > 240 ? [...t].slice(0, 239).join('') + '…' : t;
}

/* An event read from a post (`found`, from extract.mjs) joins the list. `src` says whose post it is:
   { h, post (the post's link), at (when posted), text, ticket, link }.
   The same event of the same day at the same place, announced by several accounts, is one event with
   several acts. An account's later post about the same day fills in what the earlier one left open. */
export function addEvent(events, found, src) {
  const key = norm(found.venue);
  let e = null;
  if (key) e = events.find(x => x.date === found.date && norm(x.venue) === key && near(x.start || x.open, found.start || found.open));
  if (!e) e = events.find(x => x.date === found.date && x.acts.some(a => same(a.h, src.h)) && (!key || !x.venue || norm(x.venue) === key));
  if (!e) {
    e = {
      id: hash(found.date + '|' + (key || src.h.toLowerCase() + '|' + norm(found.title))),
      date: found.date, open: '', start: '', title: found.title, auto: !!found.auto,
      venue: '', pref: '', price: '', kind: '', ticket: '', link: '', acts: [],
    };
    events.push(e);
  }
  if (e.auto && !found.auto) { e.title = found.title; e.auto = false; }
  for (const k of ['open', 'start', 'venue', 'price', 'kind']) if (!e[k] && found[k]) e[k] = found[k];
  if (!e.pref) e.pref = found.pref || prefOf(e.venue);
  if (!e.ticket && src.ticket) e.ticket = src.ticket;
  if (!e.link && src.link) e.link = src.link;
  let act = e.acts.find(a => same(a.h, src.h));
  if (!act) { act = { h: src.h, turn: '', post: '', at: '', text: '' }; e.acts.push(act); }
  if (found.turn) act.turn = found.turn;
  if (!act.at || String(src.at) >= act.at) { act.post = src.post; act.at = src.at; act.text = src.text; }
  return e;
}

export const sortEvents = events => events.sort((a, b) =>
  a.date.localeCompare(b.date) || (a.start || a.open || '99').localeCompare(b.start || b.open || '99') || a.title.localeCompare(b.title, 'ja'));

/* An account taken off the list takes its acts with it; an event nobody is left in goes too. */
export function dropAccount(events, handle) {
  for (const e of events) e.acts = e.acts.filter(a => !same(a.h, handle));
  return events.filter(e => e.acts.length);
}
