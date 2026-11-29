/* ocr.mjs: the words read out of a picture, made ready for extract.mjs.

   Many announcements have their day, time and place only in the picture (a flyer, a month's schedule,
   a timetable). The page reads the letters in such a picture on the visitor's own device (the engine is
   kept in this repository, vendor/tesseract: no outside service sees the picture). What comes out is
   rough: letters apart, a slash read as a 7. This file tidies it, with no network.

     tidyOcr(text, postedAt)                 the words, ready for extractEvents
     eventsInPicture(text, post, handle)     [{ found, src }] as lib/merge.mjs keeps them */
import { extractEvents, jstDay, addDays, nameIn, markedName, labelledName } from './extract.mjs';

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
  t = t.replace(/\\(?=\d)/g, '¥').replace(/(\d)[oO](\d)/g, '$10$2').replace(/(\d{1,2})[;.](\d{2})(?!\d)(?=\s*(?:~|-|open|start|開場|開演|$))/gim, '$1:$2');
  t = t.replace(/(?<![\d/.])(\d{3,5})\(([月火水木金土日])/g, (m, digits, wd) => { const day = mendDay(digits, wd, base); return day ? `${day}(${wd}` : m; });
  /* Lines with no letter or digit worth reading. */
  return t.split('\n').map(s => s.trim()).filter(s => /[\p{L}\p{N}]/u.test(s) && !/^[\p{P}\p{S}\s\dA-Za-z]{1,2}$/u.test(s)).join('\n');
}

/* The events read in a picture's words. They are kept only with a time or a place beside the day (words
   read off a picture are too rough to trust a bare day), twelve at most, and are marked as read from a
   picture. The name, in this order: the one the post gives in quotes or brackets; the one the picture
   gives by a label (イベント: …, タイトル: …); the post's first line; the kind of event the picture's
   words say (対バン, 生誕祭 …); else only "画像の告知". Other letters read off a picture are not taken
   for a name: they are the least sure thing in it (ワンマンライブ comes out as ワシキジライプ), and the page
   shows the picture itself. */
export function eventsInPicture(raw, post, handle, now = Date.now(), keepPastDays = 1) {
  const from = addDays(jstDay(now), -keepPastDays);
  const words = tidyOcr(raw, post.at);
  const named = markedName(post.text) || labelledName(words) || nameIn(post.text);
  const src = { h: handle, post: `https://x.com/${handle}/status/${post.id}`, at: post.at, text: String(post.text || '').slice(0, 240), ticket: '', link: '', pics: (post.pics || []).map(p => p.url) };
  return extractEvents(words, post.at)
    .filter(e => (e.until || e.date) >= from && (e.venue || e.open || e.start || e.turn))
    .slice(0, 12)
    .map(e => ({ found: { ...e, title: named || (e.kind && e.kind !== 'イベント' ? e.kind : '画像の告知'), auto: !named, image: true }, src }));
}
