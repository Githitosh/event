/* ocr.mjs: the words read out of a picture, made ready for extract.mjs.

   Many announcements have their day, time and place only in the picture (a flyer, a month's schedule,
   a timetable). The page reads the letters in such a picture on the visitor's own device (the engine is
   kept in this repository, vendor/tesseract: no outside service sees the picture). What comes out is
   rough: letters apart, a slash read as a 7. This file tidies it, with no network.

     PREPARATIONS, prepare(pixels, how)      a picture's pixels made ready for the engine, in three ways
     mergeReadings(readings)                 the three readings of one picture as one: { text, unsure }
     tidyOcr(text, postedAt)                 the words, ready for extractEvents
     eventsInPicture(text, post, handle)     [{ found, src }] as lib/merge.mjs keeps them
     CUT_WAYS, cutTitle, cutSays             the first cut of a video: the name of a plan at the minute of the post
     cutPlan(title, post, handle)            that plan under a name told otherwise (lib/cuts.mjs: the owner's list)
     CUT_LINES, inkLines, cutWays, together  its yellow letters, read line by line
     keptReadings                            the readings of a line that are kept
     waveAtEnd, waved                        a wave dash (〜) at the end of a yellow line, told by its shape

   Why three readings: one way of preparing a picture is right for some pictures and wrong for others,
   and a small difference between devices changes what the engine reads. Measured on a real picture
   (dark letters on white, a yellow text cursor beside the last letter), disturbed a little in ten ways:
   in greys the last word was read right 4 times of 10 (散歩 came out as 散才, 散旧, 散上 …); with
   coloured marks taken out, 10 of 10; in black and white, 10 of 10. But coloured marks taken out loses
   letters written in colour, and black and white loses letters on a middling ground. So each line is
   read three times and the reading two agree on, or else the surest one, is kept. */
/* (announcedIn: the announcements only. A plan told in passing is read from a post's own words, never
   from a picture's, and a post that tells only such a plan names no day for a picture to add to.) */
import { announcedIn as extractEvents, jstDay, addDays, nameIn, markedName, labelledName, kindIn, wholeText, carried } from './extract.mjs';
import { knownHall, prefOf, venueIn } from './places.mjs';

/* The ways a picture is made ready: in greys (everything stays); black and white (what is darker than
   the middle is ink: a pale mark beside a letter goes); coloured marks taken out, then greys (a cursor,
   a highlight, a coloured underline go; so do letters written in colour, which the other two keep). */
export const PREPARATIONS = ['grey', 'ink', 'plain', 'bright'];
/* 'bright': the white letters alone, as ink on white (the owner asked for it, 2026-12-02: the pictures
   of event posts are read for the time and the place). A flyer has them in white on a ground of
   photographs and colours, where the other three ways read next to nothing (seen on real flyers: OPEN
   13:30 / START 14:30 came out only so). What is white in all three colours is a letter; everything
   else is paper. Such a picture is read twice as large (LARGER): the lines that matter are small. */
export const LARGER = { bright: 2 };
const BRIGHT = 160;
/* 'yellow': the yellow letters alone, as ink on white (a video's first cut only: CUT_LINES; a flyer is read in the
   four ways above). Red and green high, blue low: the ground of a photograph, its lamps and its sky are not so,
   nor are white letters (seen on the account's real cuts: what is left is the letters, and nothing of a white one). */
const YELLOW = (r, g, b) => r >= 190 && g >= 160 && b <= 110;
/* `pixels`: RGBA bytes (as a canvas gives them), changed in place. */
export function prepare(pixels, how) {
  const a = pixels;
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i], g = a[i + 1], b = a[i + 2];
    if (how === 'bright') { a[i] = a[i + 1] = a[i + 2] = Math.min(r, g, b) >= BRIGHT ? 0 : 255; continue; }
    if (how === 'yellow') { a[i] = a[i + 1] = a[i + 2] = YELLOW(r, g, b) ? 0 : 255; continue; }
    let y = 0.299 * r + 0.587 * g + 0.114 * b;
    if (how === 'plain' && Math.max(r, g, b) - Math.min(r, g, b) > 60) y = 255;
    if (how === 'ink') y = y <= 128 ? 0 : 255;
    a[i] = a[i + 1] = a[i + 2] = Math.round(y);
  }
  return a;
}

/* How much of a line is words this program knows: a hall known by its name, a district, a kind of event;
   a time with its word (OPEN 17:30, 開演 18:00), a day. Between two readings of a line, the one that
   says such words is the likelier (Spotify O-WEST against Spotiy O-WEST, ワンマンライブ against
   ワシキジライプ, OPEN 13:30 / START 14:30 against PEN. キ記応 5 k), whatever the other readings say. */
const TIMED = /(?:open|start|開場|開演|開始)\s*[:：]?\s*\d{1,2}\s*[:;.]\s*\d{2}/i, DAYED = /\d{1,2}\s*月\s*\d{1,2}\s*日|\d{1,2}\/\d{1,2}\s*\(\s*[月火水木金土日]/;
export function familiar(line) {
  const t = String(line || '').normalize('NFKC').replace(/([\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー]) (?=[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー])/gu, '$1');
  const kind = kindIn(t);
  return (knownHall(t) ? 2 : 0) + (prefOf(t) ? 1 : 0) + (kind && kind !== 'イベント' && kind !== 'ライブ' ? 1 : 0) + (TIMED.test(t) ? 2 : 0) + (DAYED.test(t) ? 1 : 0);
}

/* Several readings of one picture as one. A reading is its lines: [{ text, confidence, y0, y1 }] (top and
   bottom of the line in the picture). Lines that stand at the same height are the same line read
   several times. Kept is the reading with the most words this program knows; among equals the text
   two readings agree on; else the surest. `unsure`: the kept lines nobody agreed on and the engine
   itself was not sure of (their letters are not to be taken for a name). */
export function mergeReadings(readings) {
  const all = readings.flatMap((lines, pass) => (lines || []).map(l => ({ ...l, pass, key: String(l.text || '').normalize('NFKC').replace(/\s+/g, '') })))
    .filter(l => l.key && Number.isFinite(l.y0) && Number.isFinite(l.y1) && l.y1 > l.y0).sort((a, b) => a.y0 - b.y0);
  const rows = [];
  for (const l of all) {
    const mid = (l.y0 + l.y1) / 2;
    const row = rows.find(r => mid > r.y0 && mid < r.y1 && !r.lines.some(x => x.pass === l.pass));
    if (row) { row.lines.push(l); row.y0 = Math.min(row.y0, l.y0); row.y1 = Math.max(row.y1, l.y1); }
    else rows.push({ y0: l.y0, y1: l.y1, lines: [l] });
  }
  /* (`lines`: the kept lines with how sure the engine was of them and how tall they stand: a video's first cut is
     named by its largest letters, cutTitle) */
  const text = [], unsure = [], lines = [];
  for (const r of rows.sort((a, b) => a.y0 - b.y0)) {
    const votes = new Map();
    for (const l of r.lines) votes.set(l.key, (votes.get(l.key) || 0) + 1);
    const best = [...r.lines].sort((a, b) => familiar(b.text) - familiar(a.text) || votes.get(b.key) - votes.get(a.key) || b.confidence - a.confidence)[0];
    const agreed = votes.get(best.key) >= 2;
    /* A line only one reading saw, with little confidence, is noise off the picture's ground. */
    if (r.lines.length === 1 && readings.length > 1 && best.confidence < 45) continue;
    const line = String(best.text).replace(/\s+/g, ' ').trim();
    text.push(line);
    lines.push({ text: line, confidence: best.confidence, tall: r.y1 - r.y0, y0: r.y0 });
    if (!agreed && best.confidence < 85) unsure.push(line);
  }
  return { text: text.join('\n'), unsure, lines };
}

const KANA_KANJI = '\\p{sc=Han}\\p{sc=Hiragana}\\p{sc=Katakana}ー々';
const DOW = { 日: 0, 月: 1, 火: 2, 水: 3, 木: 4, 金: 5, 土: 6 };
const real = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return m >= 1 && m <= 12 && d >= 1 && d <= 31 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const days = (a, b) => Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400e3);

/* Is month/day that weekday in a year near the post? */
function fits(m, d, w, base) {
  const y0 = Number(base.slice(0, 4));
  return [y0, y0 + 1].some(y => real(y, m, d) && new Date(Date.UTC(y, m - 1, d)).getUTCDay() === w && days(iso(y, m, d), base) >= -7 && days(iso(y, m, d), base) <= 240);
}
/* 12727(日), 1212(土): a day whose slash was read as a 7, or not at all. The weekday in brackets tells
   which reading is a real day; when exactly one is, the day is written out again. */
function mendDay(digits, wd, base) {
  const w = DOW[wd], found = new Set();
  for (let i = 1; i <= 2 && i < digits.length; i++) {
    const m = Number(digits.slice(0, i));
    for (const rest of [digits.slice(i), digits[i] === '7' ? digits.slice(i + 1) : '']) {
      if (!rest || rest.length > 2 || rest.startsWith('0') && rest.length === 1) continue;
      const d = Number(rest);
      if (fits(m, d, w, base)) found.add(`${m}/${d}`);
    }
  }
  return found.size === 1 ? [...found][0] : '';
}

export function tidyOcr(raw, postedAt) {
  const base = jstDay(postedAt || Date.now());
  let t = String(raw || '').normalize('NFKC').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ');
  /* Letters the engine sets apart: 会 場 : 新宿 BLAZE → 会場:新宿 BLAZE, 12/1( 火 ) → 12/1(火) */
  for (let i = 0; i < 3; i++) t = t.replace(new RegExp(`([${KANA_KANJI}]) (?=[${KANA_KANJI}])`, 'gu'), '$1');
  t = t.replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ ?([:/~]) ?(?=\d)/g, '$1').replace(new RegExp(`([${KANA_KANJI}]) ?: ?`, 'gu'), '$1:');
  /* am before a time comes out as qm (seen on a real picture): mended, as nothing else is written so */
  t = t.replace(/(?<![A-Za-z])qm(?= ?\d{1,2}[:;.]\d{2})/gi, 'am');
  t = t.replace(/\\(?=\d)/g, '¥').replace(/(\d)[oO](\d)/g, '$10$2').replace(/(\d{1,2})[;.](\d{2})(?!\d)(?=\s*(?:~|-|open|start|開場|開演|$))/gim, '$1:$2');
  /* After the word for a time, its colon comes out as a letter or a dot (seen on a real flyer: 開場 14s00). */
  t = t.replace(/(open|start|開場|開演|開始) ?:? ?(\d{1,2}) ?[sS;.,] ?(\d{2})(?!\d)/gi, '$1 $2:$3');
  /* 開演 comes out as 開 and another letter (開削, 開着: seen on the same flyer). Beside the time the doors
     open, a second time behind 開 and one letter is the time it starts: nothing else is written so. */
  if (/開場 ?:? ?\d{1,2}:\d{2}/.test(t)) t = t.replace(/開(?![場演始幕店館催設業放発会])\p{sc=Han} ?:? ?(\d{1,2}) ?[:sS;.,] ?(\d{2})(?!\d)/gu, '開演 $1:$2');
  t = t.replace(/(?<![\d/.])(\d{3,5})\(([月火水木金土日])/g, (m, digits, wd) => { const day = mendDay(digits, wd, base); return day ? `${day}(${wd}` : m; });
  /* Lines with no letter or digit worth reading. */
  return t.split('\n').map(s => s.trim()).filter(s => /[\p{L}\p{N}]/u.test(s) && !/^[\p{P}\p{S}\s\dA-Za-z]{1,2}$/u.test(s)).join('\n');
}

/* The events read in a picture's words. They are kept only with a time or a place beside the day (words
   read off a picture are too rough to trust a bare day), twelve at most, and are marked as read from a
   picture. The name, in this order: the one the post gives in quotes or brackets; the one the picture
   gives by a label (イベント: …, タイトル: …); the post's first line; the kind of event the picture's
   words say (対バン, 生誕祭 …); else only "画像の告知". Other letters read off a picture are not taken
   for a name: they are the least sure thing in it (ワンマンライブ comes out as ワシキジライプ).
   The words read off the picture go with its events (src.read: the memo of an event read from a picture
   shows them, since the page does not show the picture), six hundred letters at most. */
export const READ_MOST = 600;
/* The times a picture gives with their words: OPEN 17:30 / START 18:00, 開場 17:30 開演 18:00. A time
   with no word beside it is not taken (a flyer's timetable is full of them). → { open, start } */
const clockOf = (h, m) => (Number(h) <= 23 && Number(m) <= 59 ? String(h).padStart(2, '0') + ':' + m : '');
export function labelledTimes(words) {
  const t = String(words || '');
  const at = re => { const m = re.exec(t); return m ? clockOf(m[1], m[2]) : ''; };
  const open = at(OPEN_AT), start = at(START_AT);
  /* (the doors open before it starts: two times the other way round were misread) */
  return open && start && open > start ? { open: '', start: '' } : { open, start };
}
const plain = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/* A post that names its day in words, with pictures: the pictures add what the words leave open (the
   owner asked for it, 2026-12-02: 「イベントの投稿は、画像貼ってあること多く、画像読み取りで、日時など
   読んで入力するようにして」; until then only the pictures of posts that name no day were read). For
   each event of the post that has no time: the time a picture gives with its word, and the place when
   the words name none.

   Whose a picture is, is told before anything is taken from it (seen on a real post: two days, a flyer
   for each, and the second flyer's time must not go to the first day):
     1. a picture that names an event's day is that event's;
     2. a picture that names no such day, and the place of one event of the post alone, is that event's;
     3. when one event is left that no picture was taken for, the pictures nobody claimed are its: those
        that give a time, name no other day surely (a day with its weekday, its 月 and 日, or its year:
        a bare 2/2 among misread letters is none), and name no other place than the event's. They must
        all say the same time.
   Anything else adds nothing: an empty answer is better than a wrong one. What is added is marked
   (`fill`: which fields), and what it was read from goes with it (src.read), short: the memo shows it.
   → { items, sure }; `sure`: no further picture of the post could change it. */
const sureDay = (words, iso) => {
  const m = Number(iso.slice(5, 7)), d = Number(iso.slice(8));
  return new RegExp(`(?<!\\d)0?${m}\\s?月\\s?0?${d}\\s?日|(?<![\\d/.])0?${m}/0?${d}\\s?\\(\\s?[月火水木金土日]|20\\d\\d\\s?[./年]\\s?0?${m}\\s?[./月]\\s?0?${d}(?!\\d)`).test(words);
};
/* The places a picture names: a hall this program knows, and what stands behind an at-sign. */
const placesIn = words => {
  const out = [plain(venueIn(words))];
  for (const m of String(words).matchAll(/@\s?([A-Za-z][A-Za-z0-9 .'&-]{2,28}[A-Za-z0-9]|[^\x00-\x7F\s][^\s@]{1,20})/g)) out.push(plain(m[1]));
  return out.filter(p => p.length >= 4);
};
const fitting = (a, b) => a.length >= 4 && b.length >= 4 && (a.includes(b) || b.includes(a));
const OPEN_AT = /(?:open|開場|オープン)\s*[:：]?\s*(\d{1,2}):(\d{2})(?!\d)/i, START_AT = /(?:start|開演|開始|スタート)\s*[:：]?\s*(\d{1,2}):(\d{2})(?!\d)/i;
function settle(readings, own, post, handle, from) {
  const pics = readings.map(words => {
    const told = extractEvents(words, post.at);
    return { words, told, all: plain(words), times: labelledTimes(words), other: told.filter(p => sureDay(words, p.date)), places: placesIn(words), taken: false };
  });
  const got = new Map();
  for (const pic of pics) for (const e of own) {
    const same = pic.told.filter(p => p.date === e.date);
    if (!same.length) continue;
    pic.taken = true;
    if (got.has(e)) continue;
    const p = same.find(x => x.open || x.start) || same[0], one = new Set(pic.told.map(x => x.date)).size === 1;
    /* (a picture of one day: the times with their words are surer than what stands near the day) */
    got.set(e, { ...(one && (pic.times.open || pic.times.start) ? pic.times : { open: p.open || '', start: p.start || '' }), venue: p.venue || '', pref: p.pref || '', pic, sure: true });
  }
  for (const pic of pics) {
    if (pic.taken) continue;
    const mine = own.filter(e => { const v = plain(e.venue); return v.length >= 4 && pic.all.includes(v); });
    if (mine.length !== 1) continue;
    pic.taken = true;
    if (!got.has(mine[0])) got.set(mine[0], { ...pic.times, venue: '', pref: '', pic, sure: true });
  }
  const left = own.filter(e => !got.has(e));
  if (left.length === 1) {
    const v = plain(left[0].venue);
    const free = pics.filter(pic => !pic.taken && (pic.times.open || pic.times.start) && !pic.other.length && !(v.length >= 4 && pic.places.length && !pic.places.some(p => fitting(p, v))));
    if (free.length && free.every(p => p.times.open === free[0].times.open && p.times.start === free[0].times.start)) got.set(left[0], { ...free[0].times, venue: '', pref: '', pic: free[0], sure: false });
  }
  const items = [];
  let sure = true;
  for (const e of own) {
    const timed = !!(e.open || e.start), g = got.get(e);
    if (!timed && !(g && g.sure && (g.open || g.start))) sure = false;
    if (!g || (e.until || e.date) < from) continue;
    const fill = [...(timed ? [] : ['open', 'start'].filter(k => g[k])), ...(!e.venue && g.venue ? ['venue'] : [])];
    if (!fill.length) continue;
    const found = { ...e, fill };
    for (const k of fill) found[k] = g[k];
    if (fill.includes('venue')) found.pref = g.pref || found.pref || '';
    /* What it was read from: the times with their words, as they stand in the picture; else the line of the day. */
    const said = timed ? [] : [OPEN_AT, START_AT].map(re => (re.exec(g.pic.words) || [''])[0].replace(/\s+/g, ' ')).filter(Boolean);
    const line = said.length ? said.join(' / ') : (g.pic.words.split('\n').find(l => sureDay(l, e.date)) || '').slice(0, 80);
    const read = [line, fill.includes('venue') ? g.venue : ''].filter(Boolean).join('\n');
    items.push({ found, src: { h: handle, post: `https://x.com/${handle}/status/${post.id}`, at: post.at, text: wholeText(post.text, post.urls), read, ticket: '', link: '', pics: (post.pics || []).map(p => p.url), has: carried(post) } });
  }
  return { items, sure };
}
/* What a post's pictures say, read so far: `readings`: [{ text, unsure }], one for each picture read. For
   a post that names no day: the events of the first picture that has any. For a post that names its
   days: what the pictures add to its events (above). `done`: no further picture is worth reading. */
export function picturesSay(readings, post, handle, now = Date.now(), keepPastDays = 1) {
  const own = extractEvents(post.text, post.at);
  if (!own.length) {
    for (const r of readings || []) { const items = eventsInPicture(r.text, post, handle, now, keepPastDays, r.unsure || []); if (items.length) return { items, done: true }; }
    return { items: [], done: false };
  }
  const neat = raw => tidyOcr(raw, post.at).replace(/(\d) (?=[年月日時分])/g, '$1').replace(/([年月時]) (?=\d)/g, '$1');
  const { items, sure } = settle((readings || []).map(r => neat(r.text)), own, post, handle, addDays(jstDay(now), -keepPastDays));
  return { items, done: sure };
}
/* The ways a picture is made ready for a post, and when it has been read enough: a post that names its
   day needs only the time, which a flyer has in white letters: those first, and no more once a time
   with its word was read. Any other post: all the ways, as before. */
export const waysFor = post => (extractEvents(post.text, post.at).length ? ['bright', 'grey', 'ink'] : PREPARATIONS);
export const enoughFor = post => (extractEvents(post.text, post.at).length ? text => { const t = labelledTimes(tidyOcr(text, post.at)); return !!(t.open || t.start); } : null);
export function eventsInPicture(raw, post, handle, now = Date.now(), keepPastDays = 1, unsure = []) {
  const from = addDays(jstDay(now), -keepPastDays);
  const words = tidyOcr(raw, post.at);
  /* (a post that names its day in words: the picture only adds to its events) */
  if (extractEvents(post.text, post.at).length) return picturesSay([{ text: raw, unsure }], post, handle, now, keepPastDays).items;
  /* A name by a label in the picture counts only when its line was read surely. */
  const sure = tidyOcr(String(raw || '').split('\n').filter(l => !unsure.includes(l.replace(/\s+/g, ' ').trim())).join('\n'), post.at);
  const named = markedName(post.text) || labelledName(sure) || nameIn(post.text);
  /* (for reading: 2026 年 12 月 1 日 → 2026年12月1日) */
  const neat = words.replace(/(\d) (?=[年月日時分])/g, '$1').replace(/([年月時]) (?=\d)/g, '$1');
  const read = [...neat].length > READ_MOST ? [...neat].slice(0, READ_MOST - 1).join('') + '…' : neat;
  const src = { h: handle, post: `https://x.com/${handle}/status/${post.id}`, at: post.at, text: wholeText(post.text, post.urls), read, ticket: '', link: '', pics: (post.pics || []).map(p => p.url), has: carried(post) };
  const all = extractEvents(words, post.at).filter(e => (e.until || e.date) >= from);
  /* Three or more days with a time or a place: the picture is a schedule, and a row of it whose hall
     could not be told (a letter misread: Spotiy O-WEST) is still a row of it. */
  const schedule = all.filter(e => e.venue || e.open || e.start || e.turn).length >= 3;
  return all
    .filter(e => schedule || e.venue || e.open || e.start || e.turn)
    .slice(0, 12)
    .map(e => ({ found: { ...e, title: named || (e.kind && e.kind !== 'イベント' ? e.kind : '画像の告知'), auto: !named, image: true }, src }));
}

/* The first cut of a video (the owner asked for it, 2026-12-07: 「@reply_news123の投稿のショート動画の1カット目を、
   イベントに入れて。時間は設定のデフォルト通りで…題目だけでいい メモなど書かなくていい」; lib/merge.mjs FIRST_CUT
   says whose): its words, in large white letters on a photograph, are the name of a plan at the minute of the
   post (「ドバイ ⏎ チョコもち」 posted at 19:34 is 19:34 ドバイチョコもち).

   Such letters are drawn far larger than the engine reads well: read as the picture is, or twice as large as
   a flyer's, it puts letters in that are not there (seen on the account's real cuts: チョコもち came out as
   チョコもるもち, びっく as びぴびっく). Drawn small (420 dots high, about a third), it reads them; so the cut is
   read in four ways at that size and smaller (CUT_WAYS), and each line is kept as two readings agree on it,
   or else as the surest reads it (mergeReadings). Seen on seventeen real cuts: fifteen read right, two with a
   letter more or wrong (いも as いるも, ゎ as もゎ). It costs little: the pictures are small. */
export const CUT_WAYS = [{ how: 'bright', tall: 420 }, { how: 'bright', tall: 300 }, { how: 'ink', tall: 420 }, { how: 'grey', tall: 420 }];
/* Its letters may be yellow too, with a thick black edge (the owner asked for them, 2026-12-08, with a cut
   whose 「いつも」 is so: 「この文字も読み込んでイベントに入れて。」). The four ways above read none of them: white is
   what the first two keep, and the other two cannot tell the letters from their edge. So the yellow is kept alone
   ('yellow' in prepare), and each of its lines (inkLines) is cut out with white around it, drawn with its letters
   28 to 40 dots high, and read as one line (the engine's page mode 7). The account's letters are pressed together
   to fit the picture's width (three letters or more fill it but for a margin: more than seven tenths of it), and
   so pressed the engine misreads them (seen: いつも as いうも, ブンモジャ as アルモメキャ, 日曜日 as 日日): such a line is
   drawn wider by four tenths too, three times beside its own width's two, and kept as most of the readings agree on
   it (mergeReadings).
   A line that did not fill the width was taken for a letter or two of their own width, and read only so (傘 drawn wider
   came out as ビビ). Seen on the account's five real yellow cuts, read in the page: all five right (いつも, 傘, 大好き,
   ブンモジャ, 日曜日), and nothing yellow in its seventeen white ones.
   Which line is pressed is told by its letters, not by how much of the width it fills (the owner, 2026-12-13, with
   the cut 「今日」 read on an iPhone as 今白: 「今日ではなく今白になっている。きちんと読み込んで」). Two letters as large as
   that fill the width too: drawn wider they came out as 今御, 今邊, 今白 (and パン as 7パン), and drawn smaller with a
   lower quality, as a phone may draw a picture, two of the three said 今白, as many as the two of their own width that
   said 今日. Pressed letters are narrower than they are high: in the account's real cuts the widest run of ink in such a
   line (inkLines `widest`: columns with ink one after another, a letter or a part of one) is at most 0.72 of its height,
   and in a line of letters of their own width at least 0.93 (今日, パン, 大阪, 12月, 傘). A line whose run is as wide as
   0.85 of its height is read at its own width and drawn wider too, and the readings the engine was the surer of are
   kept, the one way's or the other's (keptReadings: 今日 at its own width 91 to 96, drawn wider 0 to 49; letters made up
   wide by nature, へへへ, うへ, are surer drawn wider, and kept so). Any other line is pressed, also a short one (おはよう
   beside a ribbon, which came out as 8はょう at its own width, and is read right drawn wider). Seen on the account's
   eighteen real yellow cuts, read in the page as Chrome draws and with a lower quality: every line right (今日, パン,
   おはよう now among them); its white ones and the cuts made up for the checks are read as before. */
export const CUT_LINES = {
  how: 'yellow', own: 0.85,
  pressed: [{ tall: 28, wide: 1.4 }, { tall: 32, wide: 1.4 }, { tall: 36, wide: 1.4 }, { tall: 36 }, { tall: 40 }],
  square: [{ tall: 32 }, { tall: 36 }, { tall: 40 }, { tall: 28, wide: 1.4 }, { tall: 32, wide: 1.4 }, { tall: 36, wide: 1.4 }],
};
/* The ways one line is read: `line` as inkLines tells it. */
export const squareLine = line => line.widest >= CUT_LINES.own * (line.y1 - line.y0);
export const cutWays = line => (squareLine(line) ? CUT_LINES.square : CUT_LINES.pressed);
/* The readings of one line that are kept: `said` has one reading, or none, for each of `ways` (cutWays). A pressed
   line's, all of them; of a line of letters as wide as they are high, those of its own width or those drawn wider,
   whichever the engine was the surer of (how sure it was of each, on the whole). */
export function keptReadings(line, ways, said) {
  if (!squareLine(line)) return said;
  const sure = wider => {
    const got = said.filter((r, i) => r && !!(ways[i] && ways[i].wide) === wider);
    return got.length ? got.reduce((a, r) => a + Number(r.confidence || 0), 0) / got.length : -1;
  };
  const wider = sure(true) > sure(false);
  return said.map((r, i) => (!!(ways[i] && ways[i].wide) === wider ? r : null));
}
/* The lines of letters in a picture made ready (`pixels` as prepare leaves them: ink is black), top to bottom:
   [{ x0, y0, x1, y1, widest }]. A row with ink in three dots or more is a row of letters, and rows a little apart (a
   tenth of the tallest such run) are one line; a line lower than a third of the tallest one, or than 3% of the
   picture, is a mark, not letters. `widest`: the most columns with ink (three dots or more) one after another in the
   line, in dots (cutWays). */
export function inkLines(pixels, w, h) {
  const ink = (x, y) => pixels[(y * w + x) * 4] === 0;
  const runs = [];
  for (let y = 0; y < h; y++) {
    let n = 0;
    for (let x = 0; x < w && n < 3; x++) if (ink(x, y)) n++;
    if (n < 3) continue;
    const last = runs[runs.length - 1];
    if (last && last.y1 === y) last.y1 = y + 1; else runs.push({ y0: y, y1: y + 1 });
  }
  const gap = Math.max(0, ...runs.map(r => r.y1 - r.y0)) / 10, joined = [];
  for (const r of runs) {
    const last = joined[joined.length - 1];
    if (last && r.y0 - last.y1 < gap) last.y1 = r.y1; else joined.push({ ...r });
  }
  const top = Math.max(0, ...joined.map(r => r.y1 - r.y0));
  return joined.filter(r => r.y1 - r.y0 >= Math.max(top / 3, h * 0.03)).map(r => {
    let x0 = w, x1 = 0, run = 0, widest = 0;
    for (let x = 0; x < w; x++) {
      let n = 0;
      for (let y = r.y0; y < r.y1 && n < 3; y++) if (ink(x, y)) n++;
      if (n >= 3) { x0 = Math.min(x0, x); x1 = x + 1; widest = Math.max(widest, ++run); } else run = 0;
    }
    return { x0, y0: r.y0, x1, y1: r.y1, widest };
  }).filter(r => r.x1 > r.x0);
}
/* A wave dash at the end of a line (the owner, 2026-12-09, with a cut whose 「ぎゅ〜」 came out as ぎゅへ: 「文字間違って
   読み込んでいる。精度上げて」). Drawn that large, the engine reads 〜 as へ, as ー, or not at all; its shape tells it: the
   last letter of the line (the ink after the last empty column; specks narrower than a twelfth of the line are none)
   is wider than it is high by four tenths at least, and lower than six tenths of the line, and its middle, column by
   column, turns twice, up and down again (へ turns once; ー not at all), each turn a fifth of its height at least.
   `pixels` as prepare leaves them (ink is black), `line` as inkLines tells it. */
export function waveAtEnd(pixels, w, line) {
  const ink = (x, y) => pixels[(y * w + x) * 4] === 0, tall = line.y1 - line.y0;
  const inked = x => { let n = 0; for (let y = line.y0; y < line.y1 && n < 2; y++) if (ink(x, y)) n++; return n >= 2; };
  let x0 = -1, x1 = -1;
  for (let x = line.x1 - 1; x >= line.x0 - 1; x--) {
    if (x >= line.x0 && inked(x)) { if (x1 < 0) x1 = x + 1; x0 = x; continue; }
    if (x1 < 0) continue;
    if (x1 - x0 >= tall / 12) break;
    x0 = x1 = -1;
  }
  if (x1 < 0) return false;
  const mids = [];
  let top = Infinity, bottom = -Infinity;
  for (let x = x0; x < x1; x++) {
    let n = 0, sum = 0;
    for (let y = line.y0; y < line.y1; y++) if (ink(x, y)) { n++; sum += y; top = Math.min(top, y); bottom = Math.max(bottom, y); }
    if (n) mids.push(sum / n);
  }
  const high = bottom - top + 1;
  if (x1 - x0 < 1.4 * high || high > 0.6 * tall) return false;
  const a = high / 5;
  let dir = 0, hi = mids[0], lo = mids[0], turns = 0;
  for (const m of mids) {
    hi = Math.max(hi, m); lo = Math.min(lo, m);
    if (dir !== 1 && m - lo >= a) { if (dir) turns++; dir = 1; hi = m; }
    else if (dir !== -1 && hi - m >= a) { if (dir) turns++; dir = -1; lo = m; }
  }
  return turns >= 2;
}
/* A line whose last letter is a wave dash: what the engine read for it (へ, ヘ, ー, a tilde, a dash, dots) written as
   one, or one put at its end when the engine read nothing there (seen: ぎゅ). */
export const waved = text => String(text || '').trim().replace(/\s*(?:[へヘー~～〜－-]|[.…・。、,]+)?$/u, '〜');
/* Two readings of one picture (its white letters, its yellow ones) as one: their lines in the order they stand. */
export function together(...reads) {
  const lines = reads.flatMap(r => (r && r.lines) || []).map((l, i) => [l, i]).sort((a, b) => (a[0].y0 || 0) - (b[0].y0 || 0) || a[1] - b[1]).map(([l]) => l);
  return { text: lines.map(l => l.text).join('\n'), unsure: reads.flatMap(r => (r && r.unsure) || []), lines };
}
/* The ways a cut was read, kept with what was read of it (app/core.mjs): a cut read before its yellow letters were
   is read once more when it gave nothing. */
export const CUT_READS = 2;
/* The name: the lines the engine was sure of, of the largest letters (a third as tall at least, as inkLines
   keeps a line: a smaller line beside them is no part of the name), one after another as they are written
   (おや ⏎ すみ is おやすみ); thirty letters at most, else none (that many is no name; an empty answer is better
   than a wrong one). Half as tall it was until the owner's cut 「大阪 ⏎ イルミネーション」 (2026-12-09), whose second
   line is 0.45 of the first, came out as 大阪; on the account's real cuts no other line stands between a third
   and a half. No space is left beside a Japanese letter (1kg ⏎ の read as 「1kg の」 is 1kgの). */
const CUT_SURE = 50, CUT_MOST = 30;
const JOINED = new RegExp(`[${KANA_KANJI}々ー]`, 'u');
export function cutTitle(reading) {
  const lines = ((reading && reading.lines) || []).filter(l => l && Number(l.confidence) >= CUT_SURE && Number(l.tall) > 0 && /[\p{L}\p{N}]/u.test(String(l.text || '')));
  const top = Math.max(0, ...lines.map(l => l.tall));
  let name = '';
  for (const l of lines.filter(x => x.tall >= top / 3)) {
    let t = String(l.text).normalize('NFKC').replace(/\s+/g, ' ').trim();
    t = t.replace(new RegExp(`(?<=[${KANA_KANJI}〜]) (?=[\\p{L}\\p{N}〜])|(?<=[\\p{L}\\p{N}〜]) (?=[${KANA_KANJI}〜])`, 'gu'), '');
    if (!t) continue;
    /* (a Japanese line goes on with no space; two lines of Latin letters are words apart) */
    name += name && !JOINED.test(name.slice(-1)) && !JOINED.test(t[0]) ? ' ' + t : t;
  }
  return name && [...name].length <= CUT_MOST ? name : '';
}
/* The plan the first cut tells: [{ found, src }] as lib/merge.mjs keeps them, or none. At the minute of the
   post, on its day (Japan's), with its length the one chosen in the settings (no end of its own). Its name
   only: no words of the post and none read off the picture go with it, and its memo says its name (the owner,
   the same day: 「メモは、題目と同じもの書いておいて」; empty before, 「メモなど書かなくていい」: the name corrected by
   hand corrects the memo with it, lib/memo.mjs); it is not marked as read from a picture. It is a plan of its own (`plan`), under a key of its
   own (`n`: the post's words may tell a plan too), and its row says its time alone, as a greeting's does
   (lib/calendar.mjs: a calendar is told 「開始 19:34」). */
export const cutSays = (reading, post, handle) => cutPlan(cutTitle(reading), post, handle);
/* (the same plan under a name told otherwise: the owner's list of what the cuts say, lib/cuts.mjs) */
export function cutPlan(title, post, handle) {
  const ms = Date.parse(String((post && post.at) || ''));
  if (!title || !Number.isFinite(ms) || !post.id) return [];
  const start = new Date(ms + 9 * 3600e3).toISOString().slice(11, 16);
  return [{
    found: { date: jstDay(post.at), until: '', open: '', start, turn: '', title, auto: false, venue: '', pref: '', price: '', kind: '', plan: true, n: 'cut' },
    src: { h: handle, post: `https://x.com/${handle}/status/${post.id}`, at: post.at, text: title, read: '', ticket: '', link: '', pics: [] },
  }];
}
