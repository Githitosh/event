/* extract.mjs: the events a post announces, read from its words.

   No network and no outside service: only the words of the post and the time it was posted.
   A post is an announcement when it names a day and, with it, a time (OPEN / START / 開場 / 開演 / 出番),
   a place, or a word for an event of any kind (ライブ, コンサート, 舞台, トークショー, サイン会, 個展 …):
   idols, singers, actors, comedians, writers alike. What is not sure is left empty; a post that only
   looks back on a day that has passed gives nothing.
   A post that announces nothing may still say what its writer is going to do (「23:59 夜食」,
   「カップ麺食べる」): one plan is read from it (below: "a plan told in passing").

     extractEvents(text, postedAt) → [{ date, until, open, start, turn, title, venue, pref, price, kind, auto }]
       date   'YYYY-MM-DD' in Japan time
       until  the last day, when the post names a period (a run of a play, an exhibition); else ''
       open / start / turn   'HH:MM' or ''   (doors, start, this act's own time)
       auto   true when the title was not written in the post and is only the kind of event
       plan   true for a plan told in passing; guess: true when its time is told from the time of the post
       greet  true for a greeting's plan (おはよう, おやすみ, 寝る …): its time, the minute of the post, has no word under it
     announcedIn(text, postedAt)   the same without the plans: what the words of a picture are read with */
import { prefOf, prefOfPlace, venueIn } from './places.mjs';

const DAY = 86400e3;
const JST = 9 * 3600e3;
const DOW = { 日: 0, 月: 1, 火: 2, 水: 3, 木: 4, 金: 5, 土: 6, sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
const WJ = '[月火水木金土日]';
const WE = '(?:mon|tue|wed|thu|fri|sat|sun)';
/* The weekday after a date: (土) [土] 【土】 (土・祝) (Sat) (SAT.) 土曜 土曜日 */
const WDAY = `(?:\\s?[(\\[【<]\\s?(${WJ}|${WE})[a-z]*\\.?(?:曜日?)?(?:\\s?[・/,]?\\s?(?:祝日?|休日?))?\\s?[)\\]】>]|\\s?(${WJ})曜日?|\\s(${WE})[a-z]*\\.?(?![a-z]))?`;
const DATE_RES = [
  { re: new RegExp(`(?<!\\d)(20\\d{2})\\s?[./年-]\\s?(\\d{1,2})\\s?[./月-]\\s?(\\d{1,2})(?!\\d)日?${WDAY}`, 'gi'), y: 1, m: 2, d: 3, w: 4 },
  { re: new RegExp(`(?<!\\d)(\\d{1,2})\\s?月\\s?(\\d{1,2})\\s?日${WDAY}`, 'gi'), m: 1, d: 2, w: 3 },
  /* 日程:12/20 is a day; in 18:00/18:30 the 00/18 is not (a digit and a colon stand before it). */
  { re: new RegExp(`(?<![\\d/.])(?<!\\d:)(\\d{1,2})/(\\d{1,2})(?![\\d/:])${WDAY}`, 'gi'), m: 1, d: 2, w: 3 },
  { re: new RegExp(`(?<![\\d./])(?<!\\d:)(\\d{1,2})\\.(\\d{1,2})(?![\\d.:/])${WDAY}`, 'gi'), m: 1, d: 2, w: 3, needW: true },
];
/* 12/5(土)・6(日): a second day of the same month. */
const CONT = new RegExp(`^\\s?([・&,、~-]|と|and)\\s?(\\d{1,2})日?\\s?[(\\[【]\\s?(${WJ}|${WE})[a-z]*\\.?(?:曜日?)?(?:\\s?[・/,]?\\s?(?:祝日?|休日?))?\\s?[)\\]】]`, 'i');
const RELATIVE = [[/明後日|あさって/, 2], [/明日|あした/, 1], [/本日|今日|今夜|今晩|このあと|この後/, 0]];

/* A day that is about tickets or goods going on sale, not the event. */
const SALE = /発売|販売|受付|受注|予約開始|予約スタート|申込|申し込み|応募|募集|エントリー|締切|締め切|〆切|期限|抽選|当落|先行|解禁|配信開始|リリース(?!イベ)|公開|まで(?:に|です|受付)?|入金|発送|お届け|通販|キャンペーン|配信期間|視聴期間|アーカイブ/;
/* 発売中, 受付中, 完売: how things stand, not a day something goes on sale. */
const STANDING = /(?:好評|絶賛)?(?:一般)?(?:発売|販売|受付|予約受付|先行受付|先行販売)中|完売(?:御礼)?|sold\s?out|チケット(?:は|の)?(?:こちら|コチラ)/gi;
const selling = t => SALE.test(String(t || '').replace(STANDING, ' '));
/* A broadcast or a magazine is not an event to go to. */
const MEDIA = /メディア情報|📻|📺|ラジオ|radiko|放送|オンエア|番組|テレビ|TVer|地上波|雑誌|掲載|表紙|誌面/i;
/* Words of a notice about an event (deadlines, sales), not its name. */
const NOTICE = /まで|受付|申し?込|応募|募集|発売|販売|予約|解禁|決定|お知らせ|情報|告知|拡散|リマインド|締切|〆切|間近|まもなく|開催中|スタート|本日|明日|今夜|このあと|この後/;
/* Looking back on a day that is over. */
const RETRO = /ありがとうございました|ありがとうございましたー|ありがとうでした|でした[!。♪✨\s]|終演(?:しました|いたしました|です)|終了しました|無事に?終|お疲れ様でした|おつかれさまでした|楽しかった|レポ|振り返/;
const SIGNAL = /ライブ|live|公演|出演|イベント|対バン|ワンマン|ツーマン|生誕|フェス|fes(?![a-z])|リリイベ|特典会|ステージ|開催|会場|開場|開演|出番|チケット|ticket|予約|定期|主催|お披露目|デビュー|卒業|周年|ツアー|tour|コンサート|concert|舞台|ミュージカル|musical|上演|千秋楽|トークショー|トークイベント|トークライブ|講演|登壇|サイン会|握手会|お渡し会|来店|上映|試写会|個展|展示(?!場)|展覧会|写真展|ファンミ|fan\s?meeting|ディナーショー|リサイタル|寄席|落語|独演会|単独ライブ|ネタライブ|ショー|show(?![a-z])|festival|フェスティバル|ポップアップ|pop\s?up|試合|キックオフ|kick\s?off/i;
const KINDS = [
  ['ワンマンライブ', /ワンマン|単独公演|one\s?man/i],
  ['生誕祭', /生誕/],
  ['定期公演', /定期公演|定期ライブ/],
  ['リリースイベント', /リリイベ|リリースイベント|インストア/],
  ['上映・舞台挨拶', /舞台挨拶|上映会|試写会|上映/],
  ['舞台', /舞台|ミュージカル|musical|上演|千秋楽/i],
  ['トークイベント', /トークショー|トークイベント|トークライブ|講演|登壇|talk\s?(?:show|event|live)/i],
  ['サイン会', /サイン会|握手会|お渡し会|来店イベント/],
  ['展示', /個展|展示(?!場)|展覧会|写真展|原画展/],
  ['ファンミーティング', /ファンミ|fan\s?meeting|ファンクラブイベント|fcイベント/i],
  ['お笑いライブ', /寄席|落語|独演会|漫才|お笑い|単独ライブ|ネタライブ/],
  ['フェス', /フェス|fes(?:tival)?(?![a-z])|サーキット/i],
  ['対バン', /対バン|ツーマン|スリーマン|[2-4２-４]マン/],
  ['主催ライブ', /主催/],
  ['ツアー', /ツアー|tour(?![a-z])/i],
  ['コンサート', /コンサート|concert|リサイタル|ディナーショー/i],
  ['試合', /試合|キックオフ|kick\s?off/i],
  ['ライブ', /ライブ|live|公演/i],
  ['イベント', /イベント|event/i],
];
/* Words in brackets or on a line of their own that are a heading, not the event's name. */
const GENERIC = /^(?:(?:\d{1,2}月の?)?(?:出演|ライブ|イベント|live|event)?(?:情報|決定|解禁|告知|のお知らせ|お知らせ|スケジュール|予定|詳細|追加)*|news|schedule|information|info|拡散希望|拡散|rt希望|本日|今日|明日|明後日|今夜|今週|今週末|来週|来月|今月|リマインド|(?:本日|今日|明日|今夜)?(?:まで|締切|〆切|最終日|開催|発売|解禁)|より|から|にて|まもなく|開催中|チケット(?:情報|発売中|予約|販売中)?|ticket|sold\s?out|完売|発売中|予約受付中|受付中|詳細|タイムテーブル|タイテ|tt|time\s?table|物販|特典会|重大発表|開催決定|出演決定|追加出演|決定|日時|日程|会場|場所|時間|料金|出演者?|出番|open|start|date|place|venue|act|live|pr|注意事項|お願い|ご案内|ありがとう|test|テスト|てすと|(?:live\s?|ticket\s?|event\s?)?info(?:rmation)?|(?:starting\s)?(?:tonight|today|tomorrow)|today'?s\s?\w+|coming\s?soon|new\s?show\s?added|just\s?announced|(?:now\s?)?on\s?sale|pick\s?up|report|member|artist\s?cocktail|日程・会場|公演日程|公演情報|公演スケジュール|ツアー日程|開催概要|概要)[!\s]*$/i;

/* A line that talks to the reader is not the name of an event. */
const TALK_RE = /(?:です|ます|ました|ません|ください|下さい|してね|来てね|きてね|お願い|よろしく|お待ち|しよう|だよ|ですよ|かな|ましょう|たい|ってね|なく|ように|ね|よ|に|あれ|チェック|必見|注目|公開中|配信中)[!?。~♪w\s]*$|。\s*$|予約|リプ|DM|取り?置き|詳細|こちら|↓|▼|※|お楽しみ|ぜひ|是非|皆さ[んま]|みなさ[んま]|ありがとう|一緒に/;
const TALK = { test: s => TALK_RE.test(String(s || '').replace(/\p{Extended_Pictographic}|[\u200d\ufe0f\u{1F3FB}-\u{1F3FF}]/gu, '').trim()) };

const pad = n => String(n).padStart(2, '0');
const isoOf = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const real = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return m >= 1 && m <= 12 && d >= 1 && d <= 31 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
const msOf = iso => Date.parse(iso + 'T00:00:00Z');
const between = (a, b) => Math.round((msOf(a) - msOf(b)) / DAY);
const dowOf = iso => new Date(msOf(iso)).getUTCDay();
/* The day in Japan of a moment. */
export const jstDay = when => new Date((when instanceof Date ? when.getTime() : typeof when === 'number' ? when : Date.parse(when)) + JST).toISOString().slice(0, 10);
export const addDays = (iso, n) => new Date(msOf(iso) + n * DAY).toISOString().slice(0, 10);

/* Letters and marks made plain: full-width digits and signs become the usual ones (１２／５（土）→ 12/5(土)). */
export function tidy(raw) {
  return String(raw || '')
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\u2060\uFE0E\uFE0F]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[〜～∼]/g, '~')
    .replace(/[‐‑‒–—―]/g, '-')
    .replace(/[\t\u00A0]/g, ' ');
}

/* The year of a date written without one: the nearest such day on or after the post (a few days back is
   read as that day, already over), within eight months. A weekday in brackets settles it. */
function resolve(y, m, d, w, base) {
  if (y) return real(y, m, d) ? isoOf(y, m, d) : '';
  const by = Number(base.slice(0, 4));
  const all = [by, by + 1, by - 1].filter(yy => real(yy, m, d)).map(yy => isoOf(yy, m, d));
  let ok = all.filter(c => between(c, base) >= -7 && between(c, base) <= 240);
  if (w != null) {
    const same = ok.filter(c => dowOf(c) === w);
    if (same.length) ok = same;
    else {
      const other = all.filter(c => dowOf(c) === w && between(c, base) > -40 && between(c, base) < 330);
      if (other.length) ok = other;
    }
  }
  return ok.sort((a, b) => Math.abs(between(a, base)) - Math.abs(between(b, base)))[0] || '';
}

/* The dates written on one line, left to right. */
function datesIn(line, base) {
  const found = [];
  for (const p of DATE_RES) {
    p.re.lastIndex = 0;
    let m;
    while ((m = p.re.exec(line))) {
      const wd = m[p.w] || m[p.w + 1] || m[p.w + 2] || '';
      if (p.needW && !wd) continue;
      found.push({ i: m.index, end: m.index + m[0].length, y: p.y ? Number(m[p.y]) : 0, m: Number(m[p.m]), d: Number(m[p.d]), w: wd ? DOW[wd.toLowerCase()] : null });
    }
  }
  found.sort((a, b) => a.i - b.i || b.end - a.end);
  const out = [];
  for (const f of found) {
    if (out.length && f.i < out[out.length - 1].end) continue;
    out.push(f);
    const more = CONT.exec(line.slice(f.end));
    if (more && Number(more[2]) > f.d) {
      const end = f.end + more[0].length;
      out.push({ i: f.end, end, y: f.y, m: f.m, d: Number(more[2]), w: DOW[more[3].toLowerCase()], joined: /[~-]/.test(more[1]) });
    }
    /* 12/24.12/25は, 12/11.17は: days strung with a dot (seen on real posts). Only behind a day written
       with a slash and no weekday; the bare second day only before what goes on about the days. */
    if (!more && /^\d{1,2}\/\d{1,2}$/.test(line.slice(f.i, f.end))) {
      const rest = line.slice(f.end), whole = /^\.(\d{1,2})\/(\d{1,2})(?![\d/:.])/.exec(rest), bare = whole ? null : /^\.(\d{1,2})(?=\s?(?:は|の|に|も|と|、|,|両日|[(\[【「『]))/.exec(rest);
      if (whole) out.push({ i: f.end, end: f.end + whole[0].length, y: f.y, m: Number(whole[1]), d: Number(whole[2]), w: null });
      else if (bare && Number(bare[1]) > f.d && Number(bare[1]) <= 31) out.push({ i: f.end, end: f.end + bare[0].length, y: f.y, m: f.m, d: Number(bare[1]), w: null });
    }
  }
  for (const f of out) f.iso = resolve(f.y, f.m, f.d, f.w, base);
  /* 12/5(土)〜12/14(月), 12/5(土)〜7(月), 12/5 12:00〜12/14 18:00: a period. Its last day is kept with its
     first, when the period is no longer than two months. */
  const days = [];
  for (const f of out) {
    const a = days[days.length - 1];
    const joined = a && f.iso && (f.joined || /^\s?(?:\d{1,2}\s?(?::|時)\s?\d{0,2}\s?分?\s?)?(?:~|-|→)\s?$/.test(line.slice(a.end, f.i)));
    if (joined && !a.until && f.iso > a.iso && between(f.iso, a.iso) <= 62) { a.until = f.iso; a.end = f.end; continue; }
    if (f.iso) days.push(f);
  }
  return days;
}
/* Is a day written here at all (whatever year it is)? And the same words without their days. */
const dayLike = (p, m) => { const mo = Number(m[p.m]), d = Number(m[p.d]); return mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && !(p.needW && !(m[p.w] || m[p.w + 1] || m[p.w + 2])); };
const dated = t => DATE_RES.some(p => [...String(t || '').matchAll(p.re)].some(m => dayLike(p, m)));
const undate = t => DATE_RES.reduce((x, p) => x.replace(p.re, (...m) => (dayLike(p, m) ? ' ' : m[0])), String(t || ''));

const T = '(\\d{1,2})\\s?(?::|時)\\s?(\\d{2}|半)?\\s?分?';
const CLOCK = /\d{1,2}\s?(?::|時)\s?(?:\d{2}|半)?\s?分?\s?(?:~|-)?/g;
const clock = (h, mm) => {
  const H = Number(h), M = mm === '半' ? 30 : Number(mm || 0);
  return H <= 29 && M <= 59 ? `${pad(H)}:${pad(M)}` : '';
};
const OPEN_W = '(?:open|開場|(?<![a-z])op(?![a-z]))';
const START_W = '(?:start|開演|スタート|開始|(?<![a-z])st(?![a-z]))';
const END_W = '(?<!受付|販売|物販|特典会|撮影会|配信|申込|入場)(?:終演|終了|閉演|(?<![a-z])end(?![a-z])|(?<![a-z])close(?![a-z]))';
const TURN_W = '(?:出番|出演時間|出演時刻|登場時間|登場|出演(?!者|決定|情報|します|させ))';
const SEP = '\\s*(?:は|[:/|▶→>・])?\\s*';
const RE = {
  both: new RegExp(`${OPEN_W}\\s?[/・&]\\s?${START_W}${SEP}${T}\\s?[/・&~-]\\s?${T}`, 'i'),
  open: new RegExp(`${OPEN_W}${SEP}${T}`, 'i'),
  openAfter: new RegExp(`${T}\\s?(?:open|開場)`, 'i'),
  start: new RegExp(`${START_W}${SEP}${T}`, 'i'),
  startAfter: new RegExp(`${T}\\s?(?:start|開演|スタート)`, 'i'),
  turn: new RegExp(`${TURN_W}${SEP}${T}`, 'i'),
  /* 🎤 LIVE：11:05〜11:25, ライブ: 13:55-14:15: the act's own time on a bill of several. */
  stage: new RegExp(`(?:(?:(?<![a-z])live|ライブ|ステージ|(?<![a-z])stage|🎤)\\s*(?:時間)?\\s*:|🎤)\\s*${T}`, 'iu'),
  bare: new RegExp(`(?<!\\d)(?<!\\d:)${T}\\s?(?:~|-|から|より)`, 'i'),
  /* When it ends (the owner asked for it to be read, 2026-12-04: 「終了時刻も、読み取り、編集画面に記載して」):
     終演 21:00, 終了予定 21時, END 21:00, 21:00終演; and a range right after the start (15:00-17:00,
     時間：11:00〜19:00, 開始 19時〜21時). 終了後 is no end. */
  end: new RegExp(`${END_W}\\s*(?:予定|時間|時刻)?\\s*(?:[(（]予定[)）])?${SEP}${T}`, 'i'),
  endAfter: new RegExp(`${T}\\s?(?:終演|終了|閉演)(?!後)`, 'i'),
  range: new RegExp(`^\\s?(?:~|-|−|から)?\\s?${T}`),
  ranges: new RegExp(`(?<!\\d)${T}\\s?(?:~|-|−|から)\\s?${T}`, 'gi'),
};
/* pm 7:00, 午後7時, 7:00pm are the evening: written as 19:00 before the times are read. am and 午前 are dropped. */
const noon = text => String(text || '')
  .replace(/(?:午後|(?<![a-z])p\.?m\.?)\s?(\d{1,2})(?=\s?(?::|時))/gi, (m, h) => String(Number(h) < 12 ? Number(h) + 12 : h))
  .replace(/(?<![\d:])(\d{1,2})((?::\d{2})?)\s?p\.?m\.?(?![a-z])/gi, (m, h, mm) => (Number(h) < 12 ? Number(h) + 12 : h) + (mm || ':00'))
  .replace(/(?:午前|(?<![a-z])a\.?m\.?)\s?(?=\d{1,2}\s?(?::|時))/gi, '')
  .replace(/(?<![\d:])(\d{1,2})((?::\d{2})?)\s?a\.?m\.?(?![a-z])/gi, (m, h, mm) => h + (mm || ':00'));
/* `bare`: a time with no word beside it is taken for the start (not in a notice: there only what is said). */
/* A line that begins with a time and its word after it (17:30開場／18:00開演, 18:30開演 / 21:00終演) puts every
   word after its time; one that begins with a word (OPEN 17:30 / START 18:00, 開場17:30／開演18:00), before it.
   Read each way only where it is written so: before, 開場 of 17:30開場／18:00開演 took 18:00, the time after it. */
const WORD = new RegExp(`${OPEN_W}|${START_W}|${END_W}`, 'i');
const TIME_WORD = new RegExp(`${T}\\s?(?:${OPEN_W}|${START_W}|${END_W})`, 'i');
const timeFirst = line => { const w = WORD.exec(line), m = TIME_WORD.exec(line); return !!(w && m && m.index + m[0].length - w[0].length === w.index); };
function timesIn(raw, bare = true) {
  const text = noon(raw);
  const lines = text.split('\n'), first = lines.map(timeFirst);
  const before = lines.map((s, i) => (first[i] ? '' : s)).join('\n'), after = lines.map((s, i) => (first[i] ? s : '')).join('\n');
  const out = { open: '', start: '', turn: '', end: '' };
  let m = RE.both.exec(text), from = null;
  if (m) { out.open = clock(m[1], m[2]); out.start = clock(m[3], m[4]); }
  if (!out.open && (m = RE.open.exec(before))) out.open = clock(m[1], m[2]);
  if (!out.open && (m = RE.openAfter.exec(after))) out.open = clock(m[1], m[2]);
  if (!out.start && (m = RE.start.exec(before))) { out.start = clock(m[1], m[2]); from = before.slice(m.index + m[0].length); }
  if (!out.start && (m = RE.startAfter.exec(after))) out.start = clock(m[1], m[2]);
  if ((m = RE.turn.exec(text)) || (m = RE.stage.exec(text))) out.turn = clock(m[1], m[2]);
  if (bare && !out.open && !out.start && !out.turn && (m = RE.bare.exec(text))) { out.start = clock(m[1], m[2]); from = text.slice(m.index + m[0].length); }
  out.end = endIn(text, before, after, out, from);
  return out;
}
/* When the event ends: a time with its word (終演, 終了, END), or the range the start was read from when
   it is the only range in the words (13:00-13:20 ⏎ 13:25-13:45 is a timetable, and says no end; nor does
   OPEN/START 18:00-18:30, which is the doors and the start). It must come after the start (or the doors),
   within sixteen hours: an end before it is in the night after (23:00-5:00). */
function endIn(text, before, after, { open, start, turn }, rest) {
  const from = start || open;
  if (!from) return '';
  let end = '', m;
  if ((m = RE.end.exec(before)) || (m = RE.endAfter.exec(after))) end = clock(m[1], m[2]);
  else if (rest !== null && (m = RE.range.exec(rest))) {
    const both = RE.both.exec(text), plain = both ? text.replace(both[0], ' ') : text;
    if (plain.match(RE.ranges)?.length === 1) end = clock(m[1], m[2]);
  }
  if (!end || end === turn) return '';
  const mins = v => Number(v.slice(0, 2)) * 60 + Number(v.slice(3)), long = (mins(end) - mins(from) + 1440) % 1440;
  return long > 0 && long <= 960 ? end : '';
}

function priceIn(text) {
  if (/入場無料|観覧無料|観覧フリー|無料ライブ|無料イベント|無料公演|フリーライブ|無銭/.test(text)) return '入場無料';
  const yen = s => '¥' + Number(String(s).replace(/,/g, '')).toLocaleString('en-US');
  const adv = /(?:前売り?|予約|一般|adv(?:ance)?|チケット(?:代|料金)?|料金)\s*(?:券|チケット)?\s*[:/]?\s*[¥\\]?\s?(\d{1,2},?\d{3})\s?円?/i.exec(text);
  const door = /(?:当日|door)\s*(?:券|チケット)?\s*[:/]?\s*[¥\\]?\s?(\d{1,2},?\d{3})\s?円?/i.exec(text);
  const drink = /\+\s?\d?\s?(?:d|drink|ドリンク)/i.test(text) ? '（+1D）' : '';
  const parts = [];
  if (adv) parts.push('前売 ' + yen(adv[1]));
  if (door) parts.push('当日 ' + yen(door[1]));
  return parts.length ? parts.join(' / ') + drink : '';
}

const PICT = /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\u20E3/gu;
const EDGE = /^[\s\-=_~*+|/\\<>「」『』【】()[\]{}・:;,.、。!?◤◢◣◥▼▲▽△■□◆◇●○◎★☆♪♫♡♥‼⁉#@]+|[\s\-=_*+|/\\<>「『【([{・:;,、◤◢◣◥▼▲▽△■□◆◇●○◎★☆♪♫♡♥#@]+$/g;
const PAIRS = [['「', '」'], ['『', '』'], ['【', '】'], ['(', ')'], ['[', ']']];
/* Without pictures and without the marks around it; a bracket left without its partner goes too. */
const bare = s => {
  let t = String(s || '').replace(PICT, ' ').replace(/\s+/g, ' ').replace(EDGE, '').trim();
  for (const [a, b] of PAIRS) if (t.split(a).length !== t.split(b).length) t = t.split(a).join(' ').split(b).join(' ');
  if (t.endsWith('~') && (t.split('~').length - 1) % 2) t = t.slice(0, -1);
  return t.replace(/\s+/g, ' ').trim();
};

/* A venue as written, without what follows it on the line (times, prices, a second sentence). */
function cleanVenue(s) {
  let v = String(s || '').replace(PICT, ' ');
  v = v.replace(/\s*(?:open|start|開場|開演|出番|adv|door|前売|当日|料金|チケット|(?<![a-z])op(?![a-z])|(?<![a-z])st(?![a-z]))[\s:/].*$/i, '');
  v = v.replace(/\s+(?:open|start|開場|開演|出番)\s*$/i, '');
  v = v.replace(/\s*\d{1,2}\s?(?::|時)\s?\d{0,2}.*$/, '');
  v = v.replace(/\s*(?:にて|で開催|で行われ|でお待ち|で会い|にお越し|まで|です|!|。|\/\/).*$/, '');
  /* 「@ サンプルホール に出演するで」, 「@ サンプルホール では、…」, 「@ A / vol.3 @ B」 (seen on real posts) */
  v = v.replace(/\s*(?:に出演|に登場|に参加|に出ます|を開催|では[、,\s]|でも[、,\s]).*$/, '').replace(/\s+\/(?:\s.*)?$/, '');
  v = v.replace(/\s+[#@]\S.*$/, '').replace(/\s*[(\[【][^)\]】]{0,3}$/, '');
  v = bare(v);
  if (v.length > 30) v = bare(v.replace(/\s*\([^()]*\)$/, ''));
  if (v.length < 2 || v.length > 60) return '';
  if (/^[#@]/.test(v) || /^[\d\s:~\-/]+$/.test(v) || GENERIC.test(v)) return '';
  /* 福岡DAY2, 東京 vol.3: a city and which day of a tour, not a hall. */
  if (/^\S{1,6}\s?(?:day\s?\d+|vol\.?\s?\d+|\d+日目|公演)$/i.test(v)) return '';
  return v;
}
function venueOf(lines, dateRest, listed) {
  for (const s of lines) {
    const m = /^[^\p{L}\p{N}]{0,4}(?:会\s?場|場\s?所|開催場所|開催地|venue|place)(?:\s*(?:は|[:/|▶→>・])\s*|\s+)(\S.*)$/iu.exec(s)
      || /^\s*(?:📍|🏠|🏟|🏢|🗺|🚩|⛳|🏛)\s*(\S.*)$/u.exec(s);
    const v = m && cleanVenue(m[1]);
    if (v) return v;
  }
  for (const s of [dateRest, ...lines]) {
    /* "@ 新宿BLAZE", "at Zepp Shinjuku", "＠渋谷〇〇": an at-sign with a space or a Japanese name after it
       is a place; "@name" in plain letters is an account. */
    /* "at" in the middle of a line is a place only before a Japanese name: "Live at anywhere" is a title. */
    const m = /(?:^|[\s(」』】)\]])@\s+(\S[^\n@]{1,40})/.exec(s) || /^[^\p{L}\p{N}]*at\s+(\S[^\n@]{1,40})/iu.exec(s || '')
      || /\sat\s+([^\x00-\x7F][^\n@]{1,40})/i.exec(s) || /@([^\x00-\x7F\s][^\n@]{1,40})/.exec(s);
    const v = m && cleanVenue(m[1]);
    if (v) return v;
  }
  for (const s of [dateRest, ...lines]) {
    const known = venueIn(String(s || '').replace(CLOCK, ' | '));
    const v = known && cleanVenue(known);
    if (v) return v;
  }
  for (const s of lines) {
    const m = /([^\s、。!?「」『』]{2,30})\s?(?:にて|で開催|で行われ)/.exec(s);
    /* これにて完結: a word in hiragana alone is not a hall. */
    const v = m && !/^[@#]/.test(m[1]) && /[一-龯ァ-ヶA-Za-z0-9]/.test(m[1]) && cleanVenue(m[1]);
    if (v && !dated(v)) return v;
  }
  /* 東京国際フォーラム公演: the hall the show is named after. (A city alone, 福岡公演, only says where.) */
  for (const s of [dateRest, ...lines]) {
    const m = /([^\s、。!?「」『』()【】]{2,24})公演/.exec(s || '');
    const v = m && !placeWord(m[1]) && prefOf(m[1]) && !dated(m[1]) && cleanVenue(m[1]);
    if (v) return v;
  }
  /* In a list of days, what stands after the day is the place when it names a district. */
  /* (12/11『サンプルリーグ vol.2 名古屋』: a name in quotes is the event's, whatever city it ends with) */
  if (listed && dateRest && !/^\s*[「『《]/.test(dateRest)) {
    const v = cleanVenue(dateRest);
    if (v && prefOf(v)) return v;
  }
  return '';
}

function cleanTitle(s) {
  let t = String(s || '').replace(PICT, ' ').replace(/(?:^|\s)@[A-Za-z0-9_]{2,15}(?![A-Za-z0-9_])/g, ' ').replace(/#(?=\S)/g, '').replace(/【([^】\n]{1,16})】/g, (m, x) => (GENERIC.test(x.trim()) || NOTICE.test(x) ? ' ' : ` ${x} `));
  t = t.replace(/^\s*(?:本日は?|今日は?|明日は?|今夜は?|今週末は?|次回は?)[、\s]*/, '');
  t = bare(t);
  if (t.length > 60) t = t.slice(0, 59).trimEnd() + '…';
  return t;
}
const usable = t => t.length >= 2 && !GENERIC.test(t) && /[\p{L}\p{N}]/u.test(t) && !/^[\d\s:~\-/.()月日火水木金土年]+$/.test(t);
/* Words a hall's name is made with. */
const HALLISH = /ホール|劇場|シアター|会館|アリーナ|ドーム|スタジアム|体育館|公会堂|音楽堂|センター|プラザ|メッセ|スタジオ|ハウス|広場|公園|zepp|club|hall|studio|theat(?:er|re)|arena|dome/i;
/* A word that only says where (名古屋, 大阪, 札幌): not the name of an event. */
const placeWord = s => s.length <= 6 && !/[A-Za-z0-9]/.test(s) && !!prefOf(s);
/* What stands after the day on its line, without the place and the times. */
const strip = (rest, venue) => {
  let t = String(rest || '');
  if (venue) t = t.replace(venue, ' ').replace(/(?:@|(?<![a-z])at)\s*(?=\s|$)/i, ' ');
  return t.replace(CLOCK, ' ').replace(/\s+/g, ' ').trim();
};
/* A name written in marks: 『…』 and 「…」 as they are; 【…】, ＼…／ and <…> when they are not a notice. */
function markedTitle(text, venue, which) {
  const all = [[/『([^』\n]{2,60})』/g, false], [/「([^」\n]{3,60})」/g, false], [/【([^】\n]{2,60})】/g, true], [/[◤\\]+\s?([^◢/\n]{2,60}?)\s?[◢/]/g, true], [/<([^<>\n]{4,60})>/g, true]];
  const marks = all.filter(m => which === 'quoted' ? !m[1] : which === 'tagged' ? m[1] : true);
  for (const [re, loose] of marks) {
    for (const m of text.matchAll(re)) {
      /* 【#ツアー名 11/29(日)福岡DAY2】: the heading is the name without its day. */
      const t = cleanTitle(loose ? undate(m[1]) : m[1]);
      if (loose && NOTICE.test(t)) continue;
      /* 「SE〜1曲目」まで: words quoted inside a sentence are not the name. */
      /* 映画『…』主題歌で知られる: a work somebody is known for is not the event either. */
      if (/^\s?(?:まで|から|より|を|が|は|も|や|って|という|など|主題歌|挿入歌|エンディング|オープニング|収録|でも)/.test(text.slice(m.index + m[0].length))) continue;
      if (usable(t) && !dated(t) && !placeWord(t) && t !== venue) return t;
    }
  }
  return '';
}
function titleOf(lines, at, dateRest, venue, listed) {
  const text = lines.join('\n');
  /* イベント: …, タイトル: …, 公演名: …: the name said to be the name. */
  for (const s of lines) {
    const m = /^[^\p{L}\p{N}]{0,4}(?:イベント名?|タイトル|公演名|催し物?|title|event)\s*:\s*(\S.*)$/iu.exec(s);
    const t = m ? cleanTitle(m[1]).replace(/[!。]+$/, '').trim() : '';
    if (t && usable(t) && !dated(t) && t !== venue) return t;
  }
  /* A name in quotes first. In a list each day has its own lines, so a name in brackets counts as well. */
  const marked = markedTitle(text, venue, listed ? 'any' : 'quoted');
  if (marked) return marked;
  const plain = s => {
    if (!s || /^(?:[^\p{L}\p{N}]*)(?:会\s?場|場\s?所|日時|日程|時間|料金|チケット|ticket|open|start|開場|開演|出番|出演者?|adv|door|前売|当日|予約|詳細|配信|物販|特典会|📍|🎫|🎟|🕐|⏰|💰)/iu.test(s)) return '';
    if (/^(?:\s*[#@]\S+)+\s*$/.test(s) || /無料|[¥円]|ドリンク|\+\s?1\s?d|別途/i.test(s)) return '';
    let t = cleanTitle(s.replace(/\s*(?:に|へ)?(?:出演|参加)(?:します|させていただきます|決定|が決定).*$/, '').replace(/(?:のお知らせ|開催決定|決定しました).*$/, ''));
    t = t.replace(/[!。]+$/, '').trim();
    /* A line this long that is not in quotes is a sentence about the event, not its name. */
    if ([...t].length > 44) return '';
    if (!usable(t) || timesIn(s).open || timesIn(s).start || RETRO.test(s)) return '';
    return t === venue ? '' : t;
  };
  if (listed) {
    let rest = dateRest || '';
    const t = plain(strip(rest, venue));
    if (t && !placeWord(t)) return t;
    for (const s of lines.slice(1)) { const u = TALK.test(s) ? '' : plain(s); if (u) return u; }
    return '';
  }
  /* What stands after the day on its line; the line above the day; a name in brackets or decorations
     (【…】 at the top of a post is often only a heading: LIVE INFO, 出演情報); the lines under the day
     (a name, not a sentence); and last a heading above (… のお知らせ, … 決定). */
  const tagged = markedTitle(text, venue, 'tagged');
  /* 【#ツアー名 11/29(日)福岡DAY2】: the day stands inside the heading, and the heading is the name. */
  if (tagged && /^[^\p{L}\p{N}【]*【[^】]*】[^\p{L}\p{N}]*$/u.test(lines[at] || '')) return tagged;
  const after = strip(dateRest, venue);
  const own = /^(?:に|は|が|を|の|で|と|も|へ|より|から|まで)/.test(after) ? '' : plain(after);
  if (own) return own;
  const heading = s => /お知らせ|決定|解禁|情報|告知|発表|スケジュール/.test(s);
  const above = [], below = [];
  /* A line about applying or paying is not the name; a tag such as 【本日まで】 in front of a name is only dropped. */
  const name = s => s && !TALK.test(s) && !selling(s.replace(/【[^】\n]{1,12}】/g, ' '));
  for (let i = at - 1; i >= 0 && above.length < 2; i--) if (name(lines[i])) above.push(lines[i]);
  for (let i = at + 1; i < lines.length && i <= at + 3; i++) if (name(lines[i])) below.push(lines[i]);
  const tries = [...above.filter(s => !heading(s) && !/^[【\[][^】\]]*[】\]]\s*$/.test(s.replace(PICT, '').trim())).map(s => () => (dated(s) ? '' : plain(s))), () => tagged,
    ...[...below, ...above.filter(heading)].map(s => () => (dated(s) ? '' : plain(s)))];
  for (const f of tries) { const t = f(); if (t) return t; }
  return '';
}

function kindOf(text) {
  for (const [name, re] of KINDS) if (re.test(text)) return name;
  return '';
}

/* One event from the lines that tell about it. `at` is the index of the line the day stands on. */
function build(date, lines, at, rest, listed, whole, hint = {}) {
  const text = lines.join('\n');
  /* A time on a line about applying or selling (本日20:00より抽選申込開始) is not the event's time. */
  const times = timesIn(lines.filter(s => !selling(s) || /開場|開演|open|start|出番/i.test(s)).join('\n'));
  /* 東京=12/4(金)〜20(日) よみうり大手町ホール: on a line that begins with its city, what stands after the
     day is the hall, whole. */
  const told = hint.hall && !/[@「『]/.test(hint.hall) && (venueIn(hint.hall) || HALLISH.test(hint.hall)) ? cleanVenue(hint.hall.replace(CLOCK, ' ')) : '';
  let venue = told || venueOf(lines, rest, listed);
  /* In a list of days each day has its own kind; the words of the other days say nothing about it. */
  const kind = kindOf(text) || (listed ? '' : kindOf(whole));
  const title = titleOf(lines, at, rest, venue, listed);
  /* 名古屋 今池GROW: the city written before the hall belongs to the place. */
  const before = venue && rest.includes(venue) ? bare(rest.slice(0, rest.indexOf(venue))) : '';
  if (before && placeWord(before) && !venue.includes(before)) venue = before + ' ' + venue;
  if (!(times.open || times.start || times.turn || venue || (listed ? title : SIGNAL.test(text)))) return null;
  /* The wave dash was made plain for reading the words; it is shown as it was written. */
  const wave = t => t.replace(/~/g, '〜');
  /* 福岡公演, 【大阪】: with no hall named, the city still says which prefecture. */
  const city = (/([^\s、。!?「」『』()【】#]{2,8})公演/.exec(rest + '\n' + text) || [])[1] || (/【([^】\n]{2,6})】/.exec(rest) || [])[1] || '';
  /* 『サンプルリーグ vol.2 名古屋』: with no hall named, the city the event's name ends with says the prefecture. */
  const last = venue || !title ? '' : [4, 3, 2].map(n => [...title.replace(PICT, '').trim()].slice(-n).join('')).find(w => placeWord(w)) || '';
  return {
    date: date.iso, until: date.until || '', open: times.open, start: times.start, ...(times.end ? { end: times.end } : {}), turn: times.turn,
    title: wave(title || kind || 'イベント'), auto: !title,
    venue: wave(venue), pref: prefOfPlace(venue) || prefOfPlace(hint.city || '') || (placeWord(city) ? prefOf(city) : '') || (last ? prefOf(last) : ''), price: priceIn(text), kind,
  };
}

/* ---------- a plan told in passing ----------
   The owner asked for it (2026-12-03: 「時間と予定など書くだけで、イベントに記入されるようにして。文章
   読み取り、何かする予定あれば、それをカレンダーに記載するようにして」, 「時間なしでも、お気に入りアカウント
   などの何気ない投稿の予定も入るようにして」). A post that announces nothing (above) may still say what
   its writer is going to do: 「23:59 夜食」, 「0時30分にラーメン」, 「お腹すいた。カップ麺食べる」. Such a
   plan is marked `plan`. Each sentence with a time of its own is a plan (「18時 美容院 ⏎ 20時 ごはん」:
   two; `n` tells the second and the later ones of a post apart, for what is corrected by hand); with
   no time written, the first sentence that tells a plan is the post's one plan.

   Its day: the day written, 明日 / 明後日 / 今日, else the day of the post (the day after, when the time
   it gives was over more than an hour before the post: 「0時30分にラーメン」 posted at 23:50).
   Its time: the time written (7時 written after noon, with 19時 still to come, is 19時; 夜8時 is 20時).
   With no time written, the time is told from when the post was written (the owner: 「時間はその投稿の
   日時から推定して。だいたいでよくて」): the minute of the post (the owner, 2026-12-03: 「時間は分刻みで
   書いて。投稿時刻に対してでいい」; the next half hour before: 0:02 → 0:30, now 0:02),
   not before the part of the day the words name (朝 7時, 昼 12時, 夕方 17時, 夜 19時), and marked `guess`:
   the row says 「推測」, not 「開始」. A plan for another day has no time then, but for such a word.
   What it is: with a time, what stands beside the time; with none, a sentence that ends in doing
   something (食べる, 行ってきます, 配信します, 散歩する, …の予定: the words listed below, so that 「眠い」,
   「ありがとうございます」 or 「元気出る」 is no plan), or that only names something to eat (うどん, 朝ラー). Not what is over (食べた), not wanted only (食べたい),
   not asked (食べる？), not said to the reader (来てね), not a habit (毎日), not for some day (今度, 来週,
   次は), not hung on a reason or a condition (明日早いから寝る, 暇なら行く).

   An empty answer is better than a wrong one: nothing is read from a post that looks back, from an
   announcement whose day is not in its words (OPEN / START, タイムテーブル; an event named with 決定,
   解禁, 詳細: the picture has the day), from a line about tickets, or from a post of many words. */
const PLAN_MOST = 120, PLANS_MOST = 8;
/* (setting out now, at the head of a post of many words: これより、…に出席してまいります。 これからも is none) */
const SETTING_OUT = /^(?:これより|これから|今から|いまから)(?![もはの])/;
/* Where a sentence ends: a stop, and an emoji too (posts end their sentences with them). */
/* (!! and ?! stay with their sentence) */
/* A face drawn in marks (the owner, 2026-12-03: 「顔文字も入るようにして」): ٩(`•ω•´)۶, (^^), (*´ω`*), m(_ _)m,
   ＼(^o^)／, ^^. Between brackets, two to fifteen marks with an eye or a mouth among them (´ ・ ω ∀ ^ _ ; • ˘ …),
   and no kanji, kana or word: (土), (笑), (テスト9), (OPEN 18:00), (VIP), (※) are none. As it is written, and
   as tidy leaves it (´ is a space and a mark then). */
/* (ˆ, ᐢ, ՞ and the marks drawn under a letter, ̫ ̮, are eyes and mouths too: 「(ˆ.  ̫ . ˆ)」 and 「꒰՞ ܸ. .ܸ՞꒱」,
   seen on real posts; ⩊ as in ( ›⩊‹ ); ˶ ˵ are cheeks. ꒰ ꒱ are brackets as ( ) are: ꒰ ᐢ. ̫ .ᐢ ꒱) */
/* (ʚ ɞ, ʘ, ᵔ, ʖ are eyes too, whatever letters they are, and a mark drawn over a letter goes with it, ɞ̴̶̷: 「ねるちまと麻辣湯꒰ᐡ⸝ɞ̴̶̷ ·̮ ɞ̴̶̷⸝ᐡ꒱」,
   a real post, the owner's, 2026-12-12: 「入ってない。確認して修正して」. Its face was none: ɞ is Latin, and with the marks over it the
   face was sixteen signs long.) */
/* (and between two ^ with no brackets, a mouth and eyes between them: ^ᴗ.ᴗ^, ^ω^, ^o^, ^_^, ^^; 「ボイトレへむかっています^ᴗ.ᴗ^」,
   a real post, the owner, 2026-12-21. ^^ alone and ^_^ before.) */
const FACE_EYE = '[´｀`・･ω∀▽≧≦^＾ˆ_＿;；•°ﾟ゜ꈍᴗ˘ᵕ◕‿◡︶εʚɞʘᵔʖㅂᄇдД益皿≖◉ಠ﹏ᐛᗜˊˋ꒳ᴥ⩊ᐢᐡ՞˶˵><＜＞Ｔ\\u0300\\u0301\\u032B\\u032E]';
/* (the eyes are marks of a face whatever letters they are: ᴗ and ᵕ are Latin) */
const FACE_MARK = `(?:(?:[^()（）꒰꒱\\n\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Latin}\\p{N}]|[oOcTUuvVxXqpdbw0๑っﾟｰ･ーッツシノﾉ]|${FACE_EYE})\\p{M}*)`;
const FACE_IN = `(?=[^()（）꒰꒱\\n]{0,15}?${FACE_EYE})${FACE_MARK}{2,15}`;
const FACE = `m[(（]${FACE_IN}[)）]m|[٩ヽ＼\\\\σ⊂ヾᕦʚ_＿]?(?:[(（]${FACE_IN}[)）]|꒰${FACE_IN}꒱)[۶ノﾉ／/و✧☆ゞᕤ⊃シɞ_＿]*|\\^(?:[_\\-ー.．・･ωᴗᵕ‿▽∀ꈍ˘ᴥ꒳o]\\p{M}*){0,5}\\^`;
/* (an emoji or a face ends a sentence as a stop does, in the way such posts are written; and a sentence written on into a
   greeting of the day ends before it: 「…今食べていますこんにちは」, the owner, 2026-12-21; a mark after が, は, も, を or に is no end:
   「雪が！降ってる！」 is one sentence, 雪が before) */
const SENTENCE_END = new RegExp(`(?<=[。!?])(?<![がはもをに][!?])(?![。!?])|(?<=ます|です|ました|でした)(?=こんにちは|こんにちわ|こんばんは|こんばんわ)|(?:\\p{Extended_Pictographic}|[\\u200d\\ufe0f\\u{1F3FB}-\\u{1F3FF}])+|(?:${FACE})+`, 'u');
const PLAN_T = /(?<![\d:.])(\d{1,2})(?::(\d{2})(?![\d:])|\s?時(?![間代点期限計報刻差給速折々])\s?(?:(\d{1,2})\s?分|(\d{2})(?!\d)|(半))?)/g;
/* 23:59まで, 5時まで: until then, not when something begins. */
const UNTIL = /^\s?(?:頃|ごろ|くらい|ぐらい|過ぎ|すぎ)?\s?(?:まで|迄|締切|〆切)/;
/* 19時〜21時, 18:00-20:00, 20時から22時まで: the time a plan ends, written right after its start (the owner,
   2026-12-04: 「基本的に終了時刻の記載あれば、つけておいて」). */
const RANGE_TO = /^\s?(?:~|〜|-|−|–|から)\s?(\d{1,2})(?::(\d{2})(?![\d:])|\s?時(?![間代点期限計報刻差給速折々])\s?(?:(\d{1,2})\s?分|(\d{2})(?!\d)|(半))?)/;
function planTime(line) {
  PLAN_T.lastIndex = 0;
  let m;
  while ((m = PLAN_T.exec(line))) {
    const H = Number(m[1]), M = m[5] ? 30 : Number(m[2] ?? m[3] ?? m[4] ?? 0);
    if (!(H <= 29 && M <= 59 && !UNTIL.test(line.slice(m.index + m[0].length)))) continue;
    const r = RANGE_TO.exec(line.slice(m.index + m[0].length)), H2 = r ? Number(r[1]) : 99, M2 = r ? (r[5] ? 30 : Number(r[2] ?? r[3] ?? r[4] ?? 0)) : 99;
    return { H, M, i: m.index, end: m.index + m[0].length, ...(H2 <= 29 && M2 <= 59 ? { to: { H: H2, M: M2 } } : {}) };
  }
  return null;
}
/* The part of the day a word names: the hours written with it that are of the afternoon (夜8時 is 20時),
   and the hour a plan with no time is not put before. */
/* (the late night, 夜更け, 深夜, 夜中: 23時, the owner, 2026-12-10, with 「夜更けには雨は雪に変わるだろう」; 19時, the
   night's, before. Said after midnight it is the time then: `notBefore`.) */
const NIGHT = { re: /夜|晩|夕飯|夕食|ディナー/, pm: [5, 11], at: 19 };
const PARTS = [
  { re: /朝|モーニング/, pm: [99, 0], at: 7 }, { re: /昼|ランチ/, pm: [1, 5], at: 12 },
  { re: /夕方/, pm: [3, 7], at: 17 }, { re: /夜更け|夜ふけ|深夜|夜中/, pm: [11, 11], at: 23, late: true }, NIGHT,
];
const partOf = (s, text) => PARTS.find(p => p.re.test(s)) || (/今夜|今晩/.test(text) ? NIGHT : null);
/* The minute a plan with no time is not put before (`posted`: the minute of the post). */
const notBefore = (p, posted) => (p && !(p.late && posted < 300) ? p.at * 60 : 0);
const MORNING = /午前|(?<![a-z])a\.?m\.?(?![a-z])|朝|起き|起床|モーニング|明け方|未明|深夜|夜中/i;
const PLAN_DAYS = /明後日|あさって|明日|あした|本日|今日|今夜|今晩|このあと|この後/g;
/* (じゃ, じゃあ: as in じゃ、寝る; じゃがりこ and じゃがいも are no such word) */
const FILLER = /^(?:(?:今から|いまから|これから|これより|そろそろ|とりあえず|さて|よし|では|じゃあ|じゃ(?!が)|もう|まだ|まず|さっそく|早速|あとで|後で|現在|ただいま|いま|今|やっと|ついに|はい(?!しん))(?:は(?!いしん)|の|も|に|、|,)?\s*)+/;  /* (はいしん is 配信: 2026-12-12) */
/* The time said of the moment itself (もう3時か, 現在22時): no plan. */
const CLOCK_TALK = /もう|まだ|やっと|現在|ただいま|いま|今(?![日夜晩から])|気づけば|気付けば/;
const NOT_NOW = /昨日|昨夜|昨晩|今朝|さっき|先ほど|先程|一昨日|おととい|先週|先月|去年|毎日|毎朝|毎晩|毎週|毎回|毎月|毎年|いつも|普段|ふだん/;
/* (and a week's timetable, 「月 21:00 雑談 ⏎ 火 22:00 歌枠」: its days are not today) */
const SOMEDAY = /再?来週|今週|来月|来年|今度|いつか|そのうち|週末|[月火水木金土日]曜|(?:^|\n)\s*[月火水木金土日][\s:(]|スケジュール|schedule|近々|近いうち|将来|老後|年内|今年中|今月中|年末|年始|次は|次回|次こそ|今後|絶対|必ず|いつでも/i;
const ASKED = /\?|何|なに|なん[でのだか]|どこ(?!かの)|どれ|どっち|どう|誰|だれ|いつ(?!も)|なぜ/;
const TO_YOU = /一緒に|みんな|皆|みなさ|ぜひ|是非|ください|下さい|してね|来てね|きてね|見てね|ましょう(?!ゆ)|どうぞ|お願い|会いに|待ってて|おいで/;
/* (a line about tickets or goods, in the words fans use: 21時からチケ発) */
const WARES = /チケ|物販|グッズ|特典|抽選|当落|先行|完売|sold\s?out/i;
const UNSURE = /もし|[っいしんえけせてねべめれ]たら|だら|なら(?![ぶべびん])|れば|かも|たぶん|多分|おそらく|[いだるたす]から|ので|けど|のに/;
/* What is over, is not done, is only wanted, is being done now. (うた, ぶた: names that end like 食べた.) */
const NOT_TO_COME = /(?:[\p{Script=Han}\p{Script=Hiragana}]た|[いん]だ|ました|でした|ない|ません|たい|て[るた]|で[るた]|ている|でいる|ています|でいます)(?:[よねわなー~]|けど|のに)*$/u;
const notToCome = s => NOT_TO_COME.test(s) && !/(?:うた|ぶた|ふた|はた)$/.test(s);
/* An announcement whose day is not in its words; a post that names an event and says no "now". */
const BILL = /(?<![a-z])(?:open|start)(?![a-z])|開場|開演|出番|タイテ|タイムテーブル|time\s?table/i;
const ANNOUNCING = /決定|解禁|開催|詳細|お知らせ|告知|情報|発表|チケット|ticket|予約|出演|発売|販売|受付/i;
const NOW = /今から|いまから|これから|これより|このあと|この後|今日|本日|今夜|今晩|そろそろ|もうすぐ|まもなく|行ってきます|いってきます|行ってくる|いってくる|向かいます|向かう/;

/* The words a plan ends in. Verbs of doing, written by hand: the forms that say what is to come
   (食べる, 食べます, 食べてくる, 食べよう, 食べに行く, 食べる予定) are made from each. */
const ROWS = { く: ['き', 'いて', 'こ'], ぐ: ['ぎ', 'いで', 'ご'], す: ['し', 'して', 'そ'], つ: ['ち', 'って', 'と'], ぬ: ['に', 'んで', 'の'], ぶ: ['び', 'んで', 'ぼ'], む: ['み', 'んで', 'も'], る: ['り', 'って', 'ろ'], う: ['い', 'って', 'お'] };
const GO = '(?:行く|いく|行きます|いきます|行ってくる|行ってきます|いってきます|行こう?)';
const forms = (dict, one) => {
  const stem = dict.slice(0, -1), [i, te, o] = one ? ['', 'て', 'よ'] : ROWS[dict.slice(-1)];
  const went = !one && dict.endsWith('行く') ? stem + 'って' : stem + te;
  return `${dict}(?:(?:予定|つもり)(?:です|だ)?|ことに(?:した|する|します|しました))?|${stem + i}ま[ーっ]?す|${went}(?:くる|きます|こよう?)|${stem + o}(?:う|っと)?|${stem + i}に${GO}`;
};
const ONE = v => forms(v, true), FIVE = v => forms(v, false);
/* (done without saying what: 寝る, 帰ります) */
const BY_ITSELF = [...['寝る', '起きる', '出かける', '出掛ける', 'でかける', '着替える'].map(ONE), ...['帰る', '走る', '泳ぐ', '休む', '歩く', '引っ越す'].map(FIVE)].join('|');
/* (come to eat, now: 食べに来た, 食べきた as it is said; 食べぞ for 食べるぞ. The owner asked for it, 2026-12-03,
   with a real post 「友達と麻辣湯食べきた💜」: 「これも予定入れるようにして。食べに来た。食べきた 食べる 食べるぞ
   食べぞ！ などは予定になる」. Named as written; 食べてきた, 食べに行ってきた are over, and none.) */
const EAT_NOW = '(?:食べ|たべ)(?:に)?(?:来|き)(?:た|ました|ちゃった)|(?:食べ|たべ)ぞ';
/* (done to something, or somewhere: カップ麺食べる, 映画観る, コンビニ行く) */
const WHAT_ONE = ['食べる', 'たべる', '見る', '観る', '浴びる', '片付ける', '炒める', '茹でる', '煮る', '揚げる', '借りる', '届ける', '調べる', '染める', '預ける', '鍛える', '捨てる', '植える', '温める', '仕上げる', '買い替える', '眺める'];
const WHAT_FIVE = ['行く', '飲む', '呑む', '買う', '作る', 'つくる', '会う', '遊ぶ', '読む', '書く', '描く', '歌う', '踊る', '撮る', '向かう', '洗う', '磨く', '干す', '払う', '登る', '弾く', '焼く', '炊く', '聴く', '並ぶ', '寄る', '泊まる', '戻る', '運ぶ', '探す', '飾る', '塗る', '縫う', '編む', '貼る', '回る', '巡る', '潜る', '滑る', '漕ぐ', '祝う', '食う', '喰う'];
const WITH_WHAT = [EAT_NOW, ...WHAT_ONE.map(ONE), ...WHAT_FIVE.map(FIVE),
  '(?<=[\\p{Script=Han}\\p{Script=Katakana}A-Za-z0-9ー]|に|へ|まで)(?:いく|いきます|いってくる|いってきます)'].join('|');
/* (a thing done, with する, やる, 行く or 始める: 散歩する, 配信します, ゲームやる, 買い物行ってきます) */
const DONE = '勉強|大掃除|掃除|洗濯|料理|自炊|散歩|ジョギング|ランニング|ウォーキング|筋トレ|運動|ストレッチ|ヨガ|ジム|買い物|買い出し|仕事|バイト|出勤|出社|退勤|帰宅|外出|お出かけ|おでかけ|出発|移動|自主練|練習|レッスン|リハーサル|リハ|収録|撮影|録音|レコーディング|生配信|配信|歌枠|ゲーム実況|ゲーム|読書|昼寝|仮眠|二度寝|入浴|サウナ|食事|外食|晩酌|飲み会|ランチ|ディナー|朝活|準備|支度|片付け|引っ越し|引越し|旅行|観光|帰省|ドライブ|デート|鑑賞|観劇|観戦|参戦|参加|見学|作業|編集|執筆|制作|作曲|作詞|打ち合わせ|会議|面接|受験|通院|受診|検診|散髪|洗車|釣り|登山|キャンプ|花見|初詣|墓参り|洗い物|皿洗い|断捨離|模様替え|衣替え|仕込み|開店|営業|出店|出張|残業|休憩|早寝|徹夜|スペース|インスタライブ|はいしん|TikTokライブ|TikTokらいぶ|TikTok LIVE|ティックトックライブ|てぃっくとっくらいぶ|インライ|ツイキャス|雑談|カラオケ|ボウリング|ショッピング|お参り|参拝';
const THING = `(?:${DONE})を?(?:する|します|しよう?|しよっと|してくる|してきます|しに${GO}|やる|やります|やろう?|(?:に|へ)?${GO}|(?:する)?(?:予定|つもり)(?:です|だ)?|始める|始めます|はじめる|はじめます)`
  + `|(?:お?風呂|サウナ|温泉|銭湯|シャワー|プール|岩盤浴)(?:に|へ)?(?:入る|入ります|はいる|入ってくる|入ってきます|入ろう?)`
  + `|(?:前髪|髪|爪)を?(?:切る|切ります|切ってくる|切ってきます|切りに${GO}|切ろう?)`
  + `|(?<=[\\p{Script=Han}\\p{Script=Katakana}A-Za-z0-9ー]を?)(?:やる|やります|やろう?|始める|始めます)`;
/* (what is said after it: 食べるぞ, 行くねー. It is part of the name, as written: the owner, 2026-12-12, 「題目は、ツナマヨで行くぞ と、
   ぞまでつけて。中途半端に切らないように」; ツナマヨで行く before) */
const SAID = '((?:ぞ|ぜ|よ|ね|わ|か)?[ーぅぉぁっ~]*)$';
const ENDS = { thing: new RegExp(`(?:${THING})${SAID}`, 'u'), itself: new RegExp(`(?:${BY_ITSELF})${SAID}`, 'u'), what: new RegExp(`(?:${WITH_WHAT})${SAID}`, 'u') };
/* A remark in brackets at the end: (テスト9) only says that the post is a test, and is no part of the name. */
const REMARK = /\s*\(([^()]{1,12})\)$/;
const onlyTest = s => /^(?:test|テスト|てすと)\s?\d*$/i.test(String(s || '').trim());
/* (a face drawn in marks at the end, ٩(`•ω•´)۶ or (^^), goes as the marks do: no letter of Japanese is in it) */
/* (dots at the end, … as tidy writes it, ..., go as a stop does: 傘忘れた… is 傘忘れた, the owner's post of 2026-12-12) */
const KAOMOJI = /[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}A-Za-z0-9\s]*\([^()\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\n]{1,15}\)[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}A-Za-z0-9]*$/u;
const plainly = s => String(s || '').replace(PICT, ' ').replace(KAOMOJI, '').replace(/(?:^|\s)@[A-Za-z0-9_]{2,15}(?![A-Za-z0-9_])/g, ' ').replace(/#(?=\S)/g, '').replace(/\s+/g, ' ').replace(/(?:\(笑\)|笑|w+|\.{2,}|[\s!。…‥・、,♪☆★♡♥])+$/u, '').trim();  /* (♡ and ♥ as ♪: 食べます♡, 食べまｽ♡, 2027-01-02) */
/* (the word that joined a day to the rest goes with the day, 今日は雨 is 雨; only there: もつ鍋, のどぐろ, はま寿司 begin
   with such a letter, and stayed unread when it was taken off wherever it stood, until 2026-12-10) */
const noDays = s => String(s || '').replace(PLAN_DAYS, '\u0002').replace(/^\s*\u0002\s*(?:は(?!いしん)|の|も|に|、|,)?\s*/, '').replace(/\u0002/g, ' ').replace(FILLER, '').trim();
/* (開始, スタート: the word a time is said with is no name) */
const named = t => [...t].length >= 2 && !GENERIC.test(t) && !/^(?:開始|終了|開場|開演|スタート|start|open|end)$/i.test(t) && (/[\p{Script=Han}\p{Script=Katakana}A-Za-z]/u.test(t) || [...t].length >= 3);
const PLAN_LONG = 30;
const cut = t => (x => ([...x].length > 40 ? [...x].slice(0, 39).join('').trimEnd() + '…' : x))(t.replace(/\s*→\s*/g, '→').replace(/~/g, '〜'));
/* A long sentence's last parts that tell the plan by themselves, with what is done or where before the verb: the plan's name, or ''. */
function lastPart(s) {
  const parts = s.split(/[、,]/);
  for (let k = 1; k < parts.length; k++) {
    const tail = parts.slice(-k).join('、').trim();
    if ([...tail].length > PLAN_LONG) break;
    const m = Object.values(ENDS).map(re => re.exec(tail)).find(Boolean);
    if (m && [...tail.slice(0, m.index).replace(/[をもにでとへ、\s]+$/, '')].length >= 2 && doing(tail)) return doing(tail);
  }
  return '';
}
/* The sentence, when it ends in doing something: the plan's name (with what is said after it, as written), or ''. */
function doing(sentence) {
  let s = plainly(sentence), remark = '';
  const r = REMARK.exec(s);
  if (r) { s = plainly(s.slice(0, r.index)); remark = onlyTest(r[1]) ? '' : ` (${r[1]})`; }
  s = noDays(s);
  if (!s || ASKED.test(s) || TO_YOU.test(s) || UNSURE.test(s)) return '';
  for (const [k, re] of Object.entries(ENDS)) {
    const m = re.exec(s);
    if (!m) continue;
    const before = s.slice(0, m.index), body = s.slice(0, s.length - m[1].length), core = body.replace(/(?:の|する)?(?:予定|つもり)(?:です|だ)?$/, '');
    /* (見る alone says nothing of what. 遊びに行く, 飲みに行ってきます say it themselves; so does 食べる, the
       owner's word, 2026-12-03: 「食べる 食べるぞ 食べぞ！ などは予定になる」.) */
    if (k === 'what' && !/に(?:行|い[くきっ])|^(?:食べ|たべ)/.test(m[0]) && !([...before.replace(/[をもにでと、\s]+$/, '')].length >= 2 || /[\p{Script=Han}\p{Script=Katakana}A-Za-z0-9\uE000-\uE0FF]を?$/u.test(before))) continue;
    if (!named(core)) return '';
    /* (a long sentence by its last part, when that tells the plan by itself: 「G20サミットに出席するため、高市総理は、雨の降る
       羽田空港を発ち、米国マイアミへと向かいます。」 is 米国マイアミへと向かいます, the owner, 2026-12-13: 「コンパクトに題目に入るように
       これなら マイアミへと向かいます。 くらいでいい」; the whole sentence before). The part must say what is done, or where: 食べる alone
       after a comma is none, and the parts before it are taken with it while they are short. */
    return ([...s].length > PLAN_LONG && lastPart(s)) || (core === body ? s : core) + remark;
  }
  /* 歯医者の予定, 映画のつもり */
  const m = /^(.{2,}?)(?:の|な)?(?:予定|つもり)(?:です|だ|だよ)?$/.exec(s);
  return m && named(m[1]) && !notToCome(m[1]) ? m[1] + remark : '';
}
/* Attending, said so (the owner asked for it, 2026-12-13, with a real post 「これより、米国を訪問し、G20マイアミ・サミットに出席して
   まいります。」: 「この内容も予定に入るようにして G20マイアミ・サミット くらいで土地名と出席内容がわかるところ切り出すだけでいい」): a
   sentence that ends in attending something (…に出席します, 出席する, 出席してきます, 出席してまいります, 出席いたします, 出席する予定です)
   is a plan named by what is attended, cut out of it (G20マイアミ・サミット, 首脳会談, 結婚式); a place visited on the way, said before
   it (米国を訪問し、), is no part of the name. None: what is over or not done
   (出席した, 出席しない), wished (出席したい), asked, on a condition, said to the reader (ご出席ください), and a purpose (出席するため、…). */
const ATTEND_DO = '(?:する|します|しよう|してくる|してきます|してまいります|して参ります|いたします|致します|(?:する)?予定(?:です|だ)?)';
const ATTEND = new RegExp(`^(?:[^、,。\\s]{1,15}?を(?:訪問(?:して|し)?|訪れて?)[、,]?\\s*)?([^、,。]{2,30}?)\\s*(?:に|へ)出席${ATTEND_DO}${SAID}`, 'u');
function attending(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  s = noDays(s.replace(CALLING, '')).trim();
  if (!s || ASKED.test(s) || TO_YOU.test(s) || UNSURE.test(s)) return '';
  const m = ATTEND.exec(s);
  if (!m || !named(m[1]) || notToCome(m[1])) return '';
  return m[1];
}
/* Being at something now, said so (the owner asked for it, 2026-12-12, with a real post 「ねこに進化なう🐱」: 「これも予定に
   入るようにして。なう など現在から未来が見える内容は予定に入れること」): what is so now, and goes on from now, is a plan named
   as written, with the emoji and faces of the post (ねこに進化なう🐱), at the minute of the post whatever the part of the day,
   an hour long, as being hungry is.
   - なう (ナウ), the word that says "now", at the end of a sentence, after anything: ねこに進化なう, 渋谷なう, おうちなう,
     電車なう. A verb that ends in なう is none (かなう, 叶なう, おこなう, ともなう, うしなう, になう, そこなう …: 夢がかなう).
     (now in Latin letters is none: at a sentence's end it cannot be told from the w of a laugh, which goes.)
   - A thing done, listed by hand (DONE, and 運転, 待機, 通勤, 通学, 充電, 電話, 授業, 講義, 試験, 遠征), with 中 or being done
     (してる, してます, やってる): 作業中, 電車移動中, 勉強してる, 打ち合わせ中; a bath being had (お風呂入ってる).
   - What is done to something, with the verbs listed by hand (WHAT_ONE, WHAT_FIVE: 食べる, 見る, 飲む, 作る, 歌う, 向かう …)
     being done: ラーメン食べてる, 映画観てる, 会場向かってる; with what it is done to before it, as for a plan to come
     (食べてる alone too). 行ってる is none (学校行ってる is a habit as much as now).
   今, いま, ただいま, 現在 before it are no part of the name, nor those it is said to (みんな、). None: asked (なう？, 勉強してる？),
   another day (明日, 昨日), a habit or what is always so (毎日, いつも, 最近, よく, たまに, 全部, ちゃんと: リプ返全部見てる), on a condition or a reason (なら, たら, かも; and for the
   doings, から, ので, けど), said to the reader (みんなも, 一緒に: for the doings), what is not or was (してない, してた), and said
   of somebody (勉強してる人: the sentence must end so). A shop now (スタバなう) is the shop's, a lesson's and a reply's (レッスン中,
   リプ返なう) theirs, a stream's (配信中) the stream's, as before. Another plan of the post comes first. */
const NAU = /^(.*?\S)\s*(なう|ナウ)((?:です|でーす|だよ|[よねー〜~っ])*)$/u;
const NAU_VERB = /(?:かなう|叶なう|おこなう|行なう|まかなう|賄なう|ともなう|伴なう|うしなう|失なう|になう|担なう|(?<!あ)そこなう|損なう|つぐなう|償なう|いざなう|誘なう|あきなう|商なう)$/u;
const NOW_LEAD = /^(?:今|いま|ただいま|只今|現在)(?:は|も|、|,)?\s*/;
const HABIT = /最近|さいきん|よく|たまに|時々|ときどき|毎|いつも|普段|ふだん|全部|ぜんぶ|ちゃんと/;
const ON_DONE = [...DONE.split('|').filter(d => !['開店', '営業', '出店', '参加'].includes(d)), '運転', '待機', '通勤', '通学', '充電', '電話', '授業', '講義', '試験', '遠征'].join('|');
const BEING = '(?:る|います|ます|まーす|まつ)';
const ON_THING = `(?:${ON_DONE})(?:を?(?:して|やって)${BEING}|中)|(?:お?風呂|サウナ|温泉|銭湯|シャワー|プール|岩盤浴)(?:に|へ)?(?:入って|はいって)${BEING}`;
const ON_WHAT = [...WHAT_ONE.map(v => v.slice(0, -1) + 'て'), ...WHAT_FIVE.filter(v => v !== '行く').map(v => v.slice(0, -1) + ROWS[v.slice(-1)][1])].join('|');
const ON_ENDS = { thing: new RegExp(`(?:${ON_THING})(?:です|でーす|だよ|だね|だ)?${SAID}`, 'u'), what: new RegExp(`(?:${ON_WHAT})${BEING}${SAID}`, 'u') };
const ON_LONG = 30;
function goingOn(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  s = noDays(s.replace(CALLING, '')).replace(NOW_LEAD, '').trim();
  if (!s || ASKED.test(s) || NOT_NOW.test(s) || HABIT.test(s) || /明日|あした|明後日|あさって/.test(s)) return '';
  /* (the name as written; a long sentence by its last part) */
  const name = () => ([...s].length > ON_LONG && /[、,]/.test(s) ? s.split(/[、,]/).pop().trim() : s);
  const nau = NAU.exec(s);
  if (nau) {
    const before = nau[1];
    if (STREAM_IF.test(s) || !/[\p{L}\uE000-\uE0FF]/u.test(before) || (nau[2] === 'なう' && NAU_VERB.test(before + 'なう'))) return '';
    return name();
  }
  if (TO_YOU.test(s) || UNSURE.test(s)) return '';
  for (const [k, re] of Object.entries(ON_ENDS)) {
    const m = re.exec(s);
    if (!m) continue;
    const before = s.slice(0, m.index);
    /* (見てる alone says nothing of what; 食べてる does) */
    if (k === 'what' && !/^(?:食べ|たべ)/.test(m[0]) && !([...before.replace(/[をもにでと、\s]+$/, '')].length >= 2 || /[\p{Script=Han}\p{Script=Katakana}A-Za-z0-9\uE000-\uE0FF]を?$/u.test(before))) continue;
    return named(s) ? name() : '';
  }
  return '';
}
/* What is worn, and how the hair is, told (the owner asked for it, 2026-12-12: 「髪型、ポニーテールやツインテール、ちょんまげ、ボブなども
   予定に入るようにして 服装も、コーデ、ワンピース、ジーンズ、セーター、手編みのセーター、パジャマ、スウェット、クロックス、マーチン靴など
   着てますとか、コーデにしましたとか、過去だけど、身につけているものは未来も続くので予定に入れて」, 「前髪切ったも入れて」): what is worn
   goes on from now, even when it is said as done (着ました, コーデにしました, 前髪切った). A sentence that names a hairstyle or a thing
   worn (WEAR_HAIR, WEAR_CLOTHES: listed by hand, as the foods are), alone or with its being worn or done (着てる, 着ました, 履いてる,
   被ってる, つけてる, にした, にしました, してる, 結んだ, 切った, 染めた, なう, 中, です), is a plan named as written, with the emoji and
   faces of the post (ツインテール🎀, 手編みのセーター着てます, 前髪切った), at the minute of the post whatever the part of the day, 「推測」,
   an hour long, as being hungry. What it is before it (手編みの, 黒の, 白い, 冬, サンタ, 今日の) is a part of the name; somebody before it
   (妹がツインテール) is not one's own, and none. A word in katakana before it is a part of another word (ユニット, アドレス,
   テニスコート, ハンディキャップ, スーパーマーケット: none), but for コーデ (サンタコーデ). Some words say nothing alone, and are read only with their doing (髪, 前髪, 靴, ツイン,
   ストレート, ウルフ, ミディアム, パーマ, メッシュ, アレンジ: 前髪切った, 髪染めた, 新しい靴履いてる). さっき and 今朝 before it say it
   was just done (it is told: wearingSince); 今日は, 今日も before it are no part of the name.
   None: wished (着たい, ポニーテールにしたい), asked (似合う？), not (着てない), was (でした, だった), a habit (いつも, 毎日, 最近, よく),
   unsure, on a condition, said to the reader, of another day (明日はツインテール), said of it (ポニーテール好き, ワンピース買った,
   パジャマパーティー, ポニーテールの子), or a tag alone (#今日のコーデ). */
const WEAR_HAIR = 'ポニーテール|ポニテ|ツインテール|ツインテ|ハーフツイン|ツインお団子|お団子ヘア|お団子|おだんごヘア|おだんご|ハーフアップ|三つ編み|みつあみ|三つあみ|編み込み|巻き髪|ゆる巻き|内巻き|外ハネ|くるりんぱ|シニヨン|ちょんまげ|チョンマゲ|丁髷|ショートボブ|ボブヘア|ボブ|ショートヘア|ベリーショート|ロングヘア|ウルフカット|姫カット|ぱっつん前髪|ぱっつん|パッツン|坊主|丸刈り|オールバック|センター分け|猫耳ヘア|ねこみみヘア|うさ耳ヘア|ヘアアレンジ|黒髪|金髪|茶髪|銀髪|ピンク髪|インナーカラー|髪色|前髪|髪の毛|髪|ツイン|ストレート|ウルフ|ミディアム|パーマ|メッシュ|アレンジ';
const WEAR_CLOTHES = 'コーディネート|コーデ|ワンピース|ワンピ|ジーンズ|ジーパン|デニム|セーター|ニット帽|ニット|カーディガン|カーデ|パーカー|スウェット|トレーナー|ジャージ|パジャマ|部屋着|ルームウェア|ロンT|Tシャツ|ブラウス|シャツ|ミニスカート|ミニスカ|スカート|ズボン|スラックス|セットアップ|オーバーオール|サロペット|ダウンジャケット|ダウンコート|ジャケット|ブルゾン|コート|ドレス|スーツ|制服|浴衣|振袖|着物|袴|衣装|私服|サンタコス|コスプレ|ナース服|メイド服|チャイナ服|マフラー|手袋|ベレー帽|帽子|キャップ|ルーズソックス|靴下|タイツ|ニーハイ|厚底スニーカー|スニーカー|ブーツ|ローファー|パンプス|ヒール|サンダル|クロックス|ドクターマーチン|マーチン靴|マーチン|厚底靴|厚底|靴|伊達メガネ|メガネ|眼鏡|サングラス|カチューシャ|イヤリング|ピアス|ネックレス';
/* (what kind, in katakana, before a thing worn: ニットワンピース, ロングスカート, ハイヒール, サンタ帽子) */
const WEAR_KIND = 'ロング|ミニ|ニット|デニム|ダウン|レース|チェック|ボア|ファー|ムートン|レザー|サンタ|ハイ|ショート|ブラック|ホワイト|ピンク|レッド|ブルー|ベージュ|グレー|もこもこ|モコモコ';
const WEAR_NEEDS = /^(?:前髪|髪の毛|髪|靴|ツイン|ストレート|ウルフ|ミディアム|パーマ|メッシュ|アレンジ|衣装|帽子|キャップ|ニット)$/;
const WEAR_HOW = '(?:ばっさり|バッサリ|少し|ちょっと|ちょっとだけ|短く|久しぶりに|初めて|はじめて|新しく)?' +
  '(?:を)?(?:(?:着|き)(?:て(?:る|ます|います|まーす|みた|みました|きた|きました|ちゃった)|た|ました|ちゃった|ちゃいました)' +
  '|(?:履|は)い(?:て(?:る|ます|います|みた|みました|きた|きました)|た|ちゃった)' +
  '|(?:被|かぶ)っ(?:て(?:る|ます|みた|きた)|た|ちゃった)|(?:巻|ま)い(?:て(?:る|ます|みた|きた)|た|ちゃった)' +
  '|(?:付|つ)け(?:て(?:る|ます|みた|きた)|た|ました|ちゃった)|かけ(?:て(?:る|ます|みた|もらった)|た|ました|ちゃった)' +
  '|し(?:て(?:る|ます|います|みた|みました|きた|きました|もらった|もらいました)|た|ました|ちゃった)' +
  '|(?:結|むす)(?:んだ|んでる|んでます|んでみた|びました)' +
  '|(?:切|き)(?:った|りました|っちゃった|っちゃいました|ってもらった|ってもらいました|ってきた|ってきました|りすぎた|りすぎちゃった)|カット(?:した|しました|してきた)' +
  '|(?:染|そ)め(?:た|ました|ちゃった|てもらった|てきた|てきました)|おろした|下ろした)' +
  '|に(?:し(?:た|ました|てみた|てみました|てる|てます|ちゃった|ちゃいました|てもらった|てもらいました)|なった|なりました|変えた|変えました|チェンジ)' +
  '|なう|ナウ|中|です|でーす|だよ|(?:は)?(?:こちら|これ|こんな感じ|こんなかんじ)';
const WEAR_RE = new RegExp(`^(?<lead>[^、,。!?！？\\s]{0,15}?)(?<item>(?<![\\p{Script=Katakana}ー])(?:(?:${WEAR_KIND})?(?:${WEAR_HAIR}|${WEAR_CLOTHES}))|コーディネート|コーデ)(?![\\p{Script=Katakana}ーA-Za-z])(?<how>${WEAR_HOW})?${SAID}`, 'u');
const WEAR_LEAD = /^(?:今日|きょう|本日|今夜|さっき|先ほど|先程|今朝)(?:は|も|、|,)?\s*/;
const wearingSince = s => !NOT_NOW.test(s.replace(/さっき|先ほど|先程|今朝/g, '')) && !!wearing(s);
function wearing(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  /* (今日の, 今朝: FILLER would take their 今) */
  s = s.replace(CALLING, '').replace(WEAR_LEAD, '');
  if (!/^今[日朝夜晩週月年]/.test(s)) s = s.replace(FILLER, '');
  /* (今日のコーデ: the day is taken out of the sentence before it comes here, and its の is left) */
  s = s.replace(WEAR_LEAD, '').replace(/^の\s*/, '').trim();
  if (!s || NOT_NOW.test(s.replace(/さっき|先ほど|先程|今朝/g, '')) || ASKED.test(s) || HABIT.test(s) || TO_YOU.test(s) || UNSURE.test(s)
    || /明日|あした|明後日|あさって|たい|たかった|ない|なかった|でした|だった/.test(s)) return '';
  const m = WEAR_RE.exec(s);
  if (!m) return '';
  const { lead, item, how } = m.groups;
  /* (somebody's, or another thing's: 妹がツインテール, ワンピースを買った is none by its ending) */
  if (/(?:が|を|と|で|へ|は|も|から|より)$/.test(lead) || (WEAR_NEEDS.test(item) && !how) || (how && /^(?:です|でーす|だよ|なう|ナウ|中|(?:は)?(?:こちら|これ|こんな))/.test(how) && WEAR_NEEDS.test(item))) return '';
  return s;
}
/* Something to eat, named and nothing more said (the owner asked for it, 2026-12-03, with two posts of
   the owner's own, 「朝ラー」 and 「うどん」: 「食べ物を、何も説明せず、言う場合も、予定に入れて。この場合も
   1時間掲載のみ」). A sentence that is the name of a food or of a meal and no more is a plan under that
   name: うどん, ラーメンと餃子, 朝ラー (朝, 昼, 夜, 〆 before a food; ラー is ラーメン there), お昼はうどん,
   うどんにする. Its time is told as for any plan with no time written, and it is an hour long as any
   event with no end time. The foods are listed by hand, as the verbs are: what is said of a food
   (うどん美味しい, ラーメン屋, 好きな食べ物はラーメン) is no plan, nor a food in a post that says it was
   eaten (美味しかった, 食べた, ごちそうさま). Drinks are not in the list, but for the ones the owner named
   (2026-12-03, with snacks and dishes: 「ポテチ、じゃがりこ、ポテトチップ、硬いプリン、味噌ラーメン、豚骨ラーメン、
   豚骨醤油ラーメン、塩ラーメン、天ぷら、天ぷらうどん、天ぷらそば、ざる蕎麦、麦茶、緑茶、カフェ、コーヒー、エスプレッソ、
   ケーキ、クリスマスケーキ　これらも予定に入るように」: DRINKS); カフェ is a shop (SHOPS). */
/* The names of entertainers, which are no plan (the owner, 2026-12-03: 「サンドウィッチマンや、バナナマン、ドーナツ•ピーナツ、
   など、芸能人や芸人の名前、コンビ名は、予定に入れないこと」): comedians, their duos and trios, and others whose names
   the reading would take for something else, a food (バナナマン, ドーナツ・ピーナツ, ママタルト), a time (3時のヒロイン)
   or a greeting's sounds (おはようタモリ is おはよう). Written by hand, as the foods are; names that are common words too (コットン, ピース,
   ニューヨーク, 見取り図) are left out. While plans are read each is one sign that is no letter (`masked`), so that
   nothing is read inside it and a name alone is no plan (19時〜 ドーナツ・ピーナツ); a plan that names one as what
   is done keeps it, written back (サンドウィッチマンのライブ行ってきます). */
const PEOPLE = [
  /* the owner's */
  'サンドウ[ィイ]ッチマン|サンドイッチマン|バナナマン|ドーナツ[・•･·\\s]?(?:\\p{Extended_Pictographic}\\uFE0F?)*[・•･·\\s]?ピーナツ',
  /* with a food, a time or a number in them */
  'チョコレートプラネット|チョコプラ|ミルクボーイ|ママタルト|フルーツポンチ|パンクブーブー|ポテト少年団|パンサー|ラーメンズ|くりぃむしちゅー|笑い飯|ブラックマヨネーズ|ブラマヨ|とろサーモン|ハンバーグ師匠|明石家さんま|3時のヒロイン|三時のヒロイン|東京03|ヨネダ2000|ダウ90000|8\\.6秒バズーカー|四千頭身|相席スタート|ストレッチーズ',
  /* duos and trios */
  'マヂカルラブリー|ウエストランド|令和ロマン|ヤーレンズ|オズワルド|錦鯉|インディアンス|おいでやすこが|ロングコートダディ|真空ジェシカ|モグライダー|ランジャタイ|ラランド|ハライチ|オードリー|アンガールズ|霜降り明星|空気階段|かが屋|宮下草薙|ぺこぱ|ジャルジャル|かまいたち|千鳥|ますだおかだ|フットボールアワー|NON STYLE|ノンスタイル|ハリセンボン|オリエンタルラジオ|オリラジ|キングコング|ドランクドラゴン|アンジャッシュ|おぎやはぎ|爆笑問題|ナインティナイン|とんねるず|ウッチャンナンチャン|ココリコ|よゐこ|雨上がり決死隊|タカアンドトシ|トレンディエンジェル|ジャングルポケット|ガンバレルーヤ|ぼる塾|蛙亭|Aマッソ|ゆにばーす|シソンヌ|カベポスター|ニッポンの社長|天竺鼠|平成ノブシコブシ|ノブコブ|ハマカーン|U字工事|トータルテンボス|スピードワゴン|アメリカザリガニ|ハイキングウォーキング|トム・ブラウン|からし蓮根|バッテリィズ|ダンビラムーチョ|東京ホテイソン|ザ・マミィ|ニッチェ|サルゴリラ|ななまがり|ハマノとヘンミ|スリムクラブ|カカロニ',
  /* and by themselves */
  'ゆりやんレトリィバァ|サンシャイン池崎|にゃんこスター|ひょっこりはん|ハリウッドザコシショウ|もう中学生|タモリ|マツコ・デラックス|マツコ|ビートたけし|松本人志|浜田雅功|有吉弘行|出川哲朗',
].join('|');
const PEOPLE_RE = new RegExp(`(?<![\\p{Script=Katakana}ー])(?:${PEOPLE})(?![\\p{Script=Katakana}ー])`, 'gu');
/* (a name is one letter of the private area while plans are read; `back` writes it again) */
/* (ます written with a katakana ス, as such posts write it for fun: 「代わりに唐揚げを食べまｽ！！！！！」, the owner, 2027-01-02: 「urlの唐揚げの
   投稿が予定に入るようにして」, and 「食べます を 食べまｽ にするのも確実に拾うように設定しておいて」. まｽ, まス, まーｽ, まっｽ, with ー or 〜
   after them too, are read as ます, まーす, まっす, and the name is written back as the post wrote it (まス). Not the head of a katakana
   word: あまスイーツ, いまスーパー.) */
const CUTE_MASU = /(?<=ま[ーｰっ]?)[スｽ](?![ﾞﾟ\u3099\u309A])(?![ーｰ~〜]*[\p{Script=Katakana}ｦ-ｯｱ-ﾝ])/gu;
function masked(raw) {
  const names = [], written = String(raw || '').normalize('NFKC');
  const text = String(raw || '').replace(PEOPLE_RE, n => {
    if (!names.includes(n)) names.push(n);
    return String.fromCodePoint(0xE000 + names.indexOf(n));
  }).replace(CUTE_MASU, 'す');
  /* (each ます of a name as its post wrote it: 「唐揚げ食べまｽ！寝ます」 is 唐揚げ食べまス beside 寝ます) */
  const asWritten = t => t.replace(/ま([ーっ]?)す/g, (m, mid, at, whole) => {
    const before = whole.slice(Math.max(0, at - 2), at), cute = before + 'ま' + mid + 'ス';
    return written.includes(cute) && !written.includes(before + m) ? 'ま' + mid + 'ス' : m;
  });
  return { text, back: t => asWritten(String(t).replace(/[\uE000-\uE0FF]/g, c => names[c.codePointAt(0) - 0xE000] || '')) };
}
const FOODS = [
  /* noodles (味噌ラーメン, 豚骨醤油ラーメン: the owner, 2026-12-03) */
  '(?:豚骨醤油|とんこつ醤油|豚骨|とんこつ|味噌|みそ|醤油|しょうゆ|塩|しお)ラーメン|天ぷらうどん|天ぷらそば|天ぷら蕎麦|ざる蕎麦|ざるそば',
  'カップラーメン|カップ焼きそば|カップ麺|ラーメン|らーめん|拉麺|つけ麺|油そば|まぜそば|担々麺|坦々麺|タンメン|ちゃんぽん|焼きうどん|うどん|饂飩|焼きそば|やきそば|そば|蕎麦|そうめん|素麺|冷麺|冷やし中華|きしめん|ほうとう|フォー|ビーフン',
  'スパゲッティ|スパゲティ|パスタ|ナポリタン|カルボナーラ|ペペロンチーノ|ミートソース',
  /* rice */
  'カツカレー|スープカレー|カレーライス|カレーうどん|カレーパン|カレー|牛丼|豚丼|親子丼|カツ丼|天丼|海鮮丼|うな丼|うな重|鰻|うなぎ|丼|チャーハン|炒飯|焼き飯|オムライス|ハヤシライス|ドリア|グラタン|リゾット|ピラフ|パエリア|ビビンバ|お茶漬け|おにぎり|おむすび',
  '回転寿司|手巻き寿司|お寿司|寿司|すし|鮨|海鮮|お刺身|刺身|定食|お弁当|弁当|駅弁|卵かけご飯|雑炊|おかゆ|お粥|赤飯|炊き込みご飯',
  /* meat, pots, Chinese */
  '焼き肉|焼肉|(?:サーロイン|ヒレ|フィレ|リブロース|ビーフ)?ステーキ|ハンバーグ|唐揚げ|からあげ|から揚げ|とんかつ|トンカツ|豚カツ|串カツ|カツ|焼き鳥|焼鳥|やきとり|生姜焼き|しょうが焼き|すき焼き|しゃぶしゃぶ|もつ鍋|キムチ鍋|水炊き|鍋|おでん|ホルモン|ジンギスカン|牛タン|ローストビーフ|フライドチキン|チキン南蛮|チキン|角煮',
  /* what is eaten at Christmas (the owner, 2026-12-09: 「クリスマスシーズンは、ケンタッキーやステーキなど増える」), and meat */
  'プライムリブ|ローストチキン|クリスマスチキン|骨付きチキン|骨付き肉|ローストターキー|ターキー|七面鳥|鶏肉|とり肉|鳥肉|牛肉|豚肉|お肉|肉',
  '餃子|ギョーザ|焼売|シュウマイ|春巻き|小籠包|麻婆豆腐|回鍋肉|青椒肉絲|酢豚|エビチリ|中華|肉まん|豚まん',
  /* (麻辣湯, as it is written in Chinese, in katakana and in hiragana, and the pot it goes with: the owner, 2026-12-12, 「麻辣湯ブーム
     きてるから、麻辣湯はヒットするように」) */
  '麻辣湯|麻辣烫|マーラータン|まーらーたん|マーラー湯|麻辣香鍋|マーラーシャングオ|マーラーシャングオ',
  /* the rest of a table */
  'お好み焼き|たこ焼き|タコ焼き|もんじゃ焼き|もんじゃ|天ぷら|天麩羅|エビフライ|カキフライ|コロッケ|メンチカツ|ピザ|ハンバーガー|バーガー|フライドポテト|ポテト|サンドイッチ|サンド|ホットドッグ|トースト|食パン|クロワッサン|ベーグル|メロンパン|焼きそばパン|パン',
  'シチュー|スープ|味噌汁|豚汁|サラダ|オムレツ|卵焼き|目玉焼き|納豆|湯豆腐|冷奴|豆腐|焼き魚|煮魚|秋刀魚|サンマ|牡蠣|蟹|カニ|うに|イクラ|焼き芋|さつまいも|じゃがバター|枝豆|キムチ|チーズ|ヨーグルト|シリアル|グラノーラ|オートミール|ナン',
  /* sweets and fruit, and snacks (ポテチ, じゃがりこ, 硬いプリン, クリスマスケーキ: the owner, 2026-12-03) */
  'ポテトチップス|ポテトチップ|ポテチ|じゃがりこ|(?:硬い|固い|かたい|硬め|固め|かため)の?プリン|クリスマスケーキ|ブッシュドノエル|ブッシュ・ド・ノエル|シュトーレン|シュトレン',
  'パンケーキ|ホットケーキ|ケーキ|クレープ|パフェ|アイスクリーム|ソフトクリーム|アイス|かき氷|プリン|シュークリーム|ドーナツ|チョコレート|チョコ|クッキー|ワッフル|タルト|マカロン|団子|だんご|大福|おはぎ|たい焼き|鯛焼き|今川焼き|どら焼き|羊羹|ぜんざい|おしるこ|あんみつ|わらび餅|お餅|餅|饅頭|まんじゅう|和菓子|スイーツ|お菓子|フルーツ|果物|りんご|みかん|いちご|苺|バナナ|ぶどう|スイカ|メロン|マンゴー',
  /* Whatever is eaten, posted (the owner asked for it, 2026-12-10, with posts of the owner's own, 「マグロ」, 「トロ、中トロ、
     サーモン、トロサーモン、サバ」, 「のどぐろ、カニ、ブリ、イカ、タコ、鯛、アジ、サンマ」, 「焼肉、鶏肉、豚肉、鴨、そば、うどん、
     素麺」, 「チャンポン麺」: 「食べ物投稿したらイベントに入れて。地元の名産品や有名店などもイベントに入るようにして」): the fish,
     the meat, the noodles, and what each place is known for. Listed by hand, as before. */
  /* fish and what is from the sea */
  'マグロ|まぐろ|鮪|大トロ|中トロ|トロサーモン|サーモントロ|トロ|ネギトロ|ねぎとろ|トロたく|サーモン|しめ鯖|しめさば|サバ|さば|鯖|ごまさば|のどぐろ|ノドグロ|ブリ|鰤|ハマチ|はまち|カンパチ|ヒラマサ|ホタルイカ|ヤリイカ|イカ|いか|烏賊|タコ|たこ|蛸|真鯛|金目鯛|鯛|アジ|あじ|鯵|鰺|さんま|イワシ|いわし|鰯|サワラ|鰆|カツオ|かつお|鰹|ホタテ|ほたて|帆立|甘エビ|甘えび|ボタンエビ|白エビ|白えび|桜えび|桜エビ|伊勢海老|伊勢エビ|車海老|エビ|えび|海老|ガスエビ|ウニ|雲丹|穴子|あなご|アナゴ|ホッケ|ほっけ|鮭|シャケ|しゃけ|サケ|タラ|鱈|白子|あん肝|あんきも|フグ|ふぐ|河豚|てっさ|てっちり|ヒラメ|平目|カレイ|鰈|鮎|鱧|ハモ|太刀魚|タチウオ|ハマグリ|はまぐり|蛤|アサリ|あさり|しじみ|シジミ|蜆|赤貝|つぶ貝|ツブ貝|サザエ|アワビ|あわび|鮑|ホヤ|生牡蠣|岩牡蠣|エンガワ|えんがわ|数の子|辛子明太子|明太子|めんたいこ|たらこ|タラコ|しらす|シラス|ちりめんじゃこ|ズワイガニ|タラバガニ|毛ガニ|毛蟹|香箱ガニ|香箱蟹|加能ガニ|越前がに|越前ガニ|松葉ガニ|かに|海ぶどう|魚',
  /* meat */
  '鴨南蛮|鴨肉|合鴨|鴨|馬刺し|馬肉|ラム肉|羊肉|ジビエ|鹿肉|猪肉|ぼたん鍋|黒毛和牛|和牛|カルビ|ハラミ|ロース|タン塩|手羽先|手羽元|ささみ|黒豚|比内地鶏|地鶏|名古屋コーチン|鶏刺し|鳥刺し|鶏の炭火焼き|焼きとん|もつ焼き|もつ煮|もつ|モツ|生ハム|ベーコン|ソーセージ|ウインナー',
  /* noodles */
  'チャンポン麺|ちゃんぽん麺|チャンポン|皿うどん|味噌煮込みうどん|ソーキそば|割子そば|へぎそば|おろしそば|わんこそば|にしんそば|年越しそば|じゃじゃ麺|冷や麦|ひやむぎ|にゅうめん|富山ブラック|家系ラーメン|二郎系|台湾ラーメン|台湾まぜそば|汁なし担々麺|瓦そば|ごぼう天うどん|かすうどん|ちゃんぽん',
  /* what a place is known for */
  'のり弁|海苔弁|治部煮|ハントンライス|金箔ソフト|ます寿司|鱒寿司|ひつまぶし|味噌カツ|みそカツ|天むす|小倉トースト|あんかけスパ|鶏ちゃん|朴葉味噌|五平餅|おやき|野沢菜|信玄餅|鳥もつ煮|黒はんぺん|うなぎパイ|深川めし|あんこう鍋|なめろう|焼きまんじゅう|ソースカツ丼|おっきりこみ|ずんだ餅|ずんだ|笹かまぼこ|笹かま|かまぼこ|はらこ飯|芋煮|きりたんぽ|いぶりがっこ|せんべい汁|いちご煮|石狩鍋|ちゃんちゃん焼き|鮭とば|ザンギ|いかめし|湯葉|おばんざい|千枚漬け|漬物|鯖寿司|抹茶パフェ|抹茶ソフト|生八ツ橋|八ツ橋|八つ橋|イカ焼き|いか焼き|明石焼き|そばめし|くぎ煮|柿の葉寿司|奈良漬|梅干し|南高梅|てこね寿司|赤福|鮒寿司|ふなずし|牛骨ラーメン|しじみ汁|きびだんご|デミカツ丼|ままかり|えびめし|もみじ饅頭|骨付鳥|骨付き鳥|しょうゆ豆|鯛めし|じゃこ天|カツオのたたき|鰹のたたき|かつおのたたき|皿鉢料理|鉄鍋餃子|博多通りもん|通りもん|トルコライス|佐世保バーガー|カステラ|太平燕|辛子蓮根|とり天|だんご汁|やせうま|冷汁|冷や汁|さつま揚げ|かるかん|鶏飯|ゴーヤチャンプルー|ゴーヤーチャンプルー|チャンプルー|タコライス|ラフテー|ちんすこう|サーターアンダギー|紅芋タルト|ジーマーミ豆腐|萩の月|マルセイバターサンド|生キャラメル|羽二重餅|柴舟|月餅|ういろう|外郎|安倍川もち|安倍川餅|笹団子|かりんとう|甘納豆|せんべい|煎餅|おかき|落花生|ピーナッツ|焼きとうもろこし|とうもろこし|トウモロコシ|じゃがいも|れんこん|蓮根|松茸|まつたけ|たけのこ|タケノコ|筍|山菜|野菜|京野菜|加賀野菜|五郎島金時|鳴門金時|安納芋|紅はるか|大学芋',
  /* what is put in a rice ball, as the owner's word, 2026-12-12, after a cartoon's watchwords: 「呪術廻戦の合言葉で、おにぎりの具を言うけど、
     それを意識して、「みんな、そろそろツナマヨでいくよ」とか言う発言もイベントに入れるようにして」 (しゃけ, 明太子 and イクラ were read before);
     and 赤から (the owner, the same day: 「一風堂の赤からなど、イベントに入るようにして」), a pot as its shop names it, with 一風堂's own
     bowls in full (赤丸 alone is a word too) */
  'ツナマヨネーズ|ツナマヨ|つなまよ|シーチキン|ツナ|おかか|昆布|こんぶ|コンブ|すじこ|筋子|スジコ|高菜|いくら|焼きおにぎり|塩むすび|塩おにぎり|赤から|赤丸新味|白丸元味|からか麺',
  /* shrimp as it is eaten (the owner, 2026-12-21, with a real post 「コンパルのエビフライサンドをもぐもぐ🍤」: 「もぐもぐや、食べ物、エビとか
     イベント予定に入るようにしておいて」; エビ, エビフライ, エビチリ, 甘エビ and their like were read before) */
  'エビマヨ|えびマヨ|海老マヨ|エビカツ|えびカツ|えびかつ|海老カツ|エビフィレオ|えびフィレオ|ガーリックシュリンプ|シュリンプ|かっぱえびせん|えびせんべい|海老せんべい|エビせんべい|えびせん|エビせん|ロブスター|オマール海老|オマールエビ|むきえび|むきエビ',
  /* fruit */
  '二十世紀梨|白桃|桃|洋梨|ラ・フランス|ラフランス|梨|柿|佐藤錦|さくらんぼ|サクランボ|栗|モンブラン|シャインマスカット|マスカット|巨峰|すだち|かぼす|キウイ|パイナップル|パイン|ライチ|レモン|グレープフルーツ|ブルーベリー|イチジク|いちじく|びわ|ビワ|アボカド|デコポン|せとか|伊予柑|いよかん|ポンカン|きんかん|金柑|あまおう|とちおとめ',
].join('|');
/* (a food as a place is known for it, the place first: 金沢カレー, 博多ラーメン, 讃岐うどん, 広島風お好み焼き, 大阪の
   たこ焼き, 神戸牛; the prefectures, and the towns and the old names of lands that foods are called by) */
const LOCAL = '北海道|青森|岩手|宮城|秋田|山形|福島|東京|神奈川|埼玉|千葉|茨城|栃木|群馬|新潟|富山|石川|福井|山梨|長野|岐阜|静岡|愛知|大阪|京都|兵庫|奈良|滋賀|和歌山|三重|鳥取|島根|岡山|広島|山口|徳島|香川|愛媛|高知|福岡|佐賀|長崎|熊本|大分|宮崎|鹿児島|沖縄' +
  '|札幌|旭川|函館|小樽|釧路|帯広|十勝|夕張|八戸|弘前|津軽|盛岡|前沢|仙台|気仙沼|三陸|横手|稲庭|米沢|喜多方|会津|宇都宮|佐野|水戸|銚子|横浜|湘南|鎌倉|熱海|伊豆|沼津|焼津|富士宮|浜松|名古屋|飛騨|高山|金沢|加賀|能登|越前|若狭|信州|甲州|上州|伊勢|松阪|近江|三輪|宇治|神戸|明石|姫路|淡路|但馬|紀州|博多|久留米|北九州|小倉|呼子|唐津|佐世保|別府|薩摩|宮古|石垣|讃岐|出雲|下関|尾道|宇和島|今治|松山|高松|江戸前|地元';
/* (and what a food is made into: マグロ丼, カニ鍋, 鯛めし, サーモン寿司; how it is: 本マグロ, 炙りサーモン, 寒ブリ, 生しらす) */
const DISH = '丼|どんぶり|丼ぶり|鍋|寿司|すし|鮨|焼き|フライ|カツ|天ぷら|天|めし|飯|ご飯|ごはん|定食|刺し|刺身|ステーキ|カレー|ラーメン|そば|蕎麦|うどん|パスタ|サラダ|サンド|バーガー|しゃぶしゃぶ|煮付け|味噌煮|煮|塩焼き|照り焼き|汁|茶漬け|ユッケ|カルパッチョ|たたき|漬け|ソフト|パフェ|ケーキ|タルト|大福|おにぎり|おむすび' +
  /* (エビグラタン, エビピラフ, エビ餃子, 海老焼売: the owner, 2026-12-21) */
  '|グラタン|ドリア|ピラフ|リゾット|パエリア|餃子|ギョーザ|焼売|シュウマイ|しゅうまい|春巻き';
/* (and with の between them, when it is made so: エビの天ぷら, マグロのお刺身, 鯛の塩焼き; the owner, 2026-12-21) */
const DISH_OF = '天ぷら|天麩羅|フライ|唐揚げ|からあげ|刺身|お刺身|お寿司|寿司|塩焼き|照り焼き|煮付け|味噌煮|しゃぶしゃぶ|カルパッチョ|たたき|グラタン|ドリア|ピラフ|リゾット|パエリア|丼';
const FOOD_HOW = '本|生|炙り|あぶり|天然|寒|特上|極上|上|焼き|蒸し|揚げ|活|自家製|手作り|激辛|大盛り|特盛り|特盛|名物|絶品';
const A_DISH = `(?:(?:(?:${LOCAL})(?:の|風)?)?(?:${FOOD_HOW})?(?:${FOODS})(?:${DISH}|の(?:${DISH_OF}))?|(?:${LOCAL})(?:牛|ビーフ|和牛|黒毛和牛|豚|地鶏|黒豚))`;
/* (drinks: only the ones the owner named) */
const DRINKS = 'コーヒー|珈琲|エスプレッソ|麦茶|緑茶';
const MEALS = '朝ごはん|朝ご飯|朝御飯|朝食|朝飯|昼ごはん|昼ご飯|昼御飯|昼食|昼飯|お昼ごはん|お昼ご飯|夜ごはん|夜ご飯|晩ごはん|晩ご飯|晩御飯|晩飯|夕ごはん|夕ご飯|夕飯|夕食|夜食|ランチ|ディナー|モーニング|ブランチ|おやつ|間食|ごはん|ご飯|メシ|めし|飯';
/* (朝ラー, 夜カレー, 〆のラーメン: when it is eaten, before what is eaten) */
const A_FOOD = `(?:(?:朝|昼|夜|晩|深夜|〆|シメ|締め)の?(?:ラー(?!メン)|${A_DISH}|${DRINKS})|${A_DISH}|${DRINKS}|${MEALS})`;
/* (a choice made: うどんにする; and ツナマヨでいく, ツナマヨで行くぞ, ツナマヨで行こう, as the owner's word put it, 2026-12-12: 「みんな、
   そろそろツナマヨでいくよ」. Named as written, with what is said after it (the owner, the same day, with a post 「そろそろ、ツナマヨで
   行くぞ」: 「題目は、ツナマヨで行くぞ と、ぞまでつけて。中途半端に切らないように」; ツナマヨ and うどん before); what only says it is,
   うどんだ, うどんです, is no part of it.) */
const CHOSE = '(?:にする|にします|にしよう?|にしよっと|で(?:いく|行く|いきます|行きます|いこう|行こう|いこっ|行こっ|いっとく|行っとく|いきまーす|行きまーす))';
const SOUNDS = '(?:よ|ね|ぞ|ぜ|わ)*[ー~〜っ]*';
const CHOSEN = `${CHOSE}(?:かな)?${SOUNDS}`, IS = '(?:だな|だね|だ|です)';
/* (who it is eaten with, before it: ねるちまと麻辣湯, 友達と麻辣湯, ママとさやちゃんと一緒にラーメン; the owner, 2026-12-12, with a
   real post 「ねるちまと麻辣湯꒰ᐡ⸝⸝ᴗ ̫ ᴗ⸝⸝ᐡ꒱」: 「これも、予定に入るようにして」. A name, or a word for somebody, of ten letters at most,
   kept in the plan's name as written. `withWhom` lets go of a word that says how (ちょっと, ちゃんと, ゆっくりと, もぐもぐと), when
   (すると, 帰ると, 寒いと, 雨だと, 仕事の後、), what follows (あと, それと, なんと), a day or a part of it, a habit, another day, a question
   or a condition: an empty answer is better than a wrong one. Tried last: ラーメンと餃子 is two foods, as before.) */
const WHO = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ーA-Za-z]{1,10}';
const WITH = `(?<who>${WHO}(?:\\s*(?:、|,|・|&)\\s*${WHO}){0,3})\\s*と(?:一緒に|いっしょに)?\\s*`;
const NOT_WHO = new RegExp([
  '[っッ]$', '[っんッン]\\p{Script=Hiragana}り$', '(?:後|あと|前|まえ|まで|から)$', '^(\\p{Script=Hiragana}{2}|\\p{Script=Katakana}{2})\\1$',
  '^(?:あ|ふ|それ|これ|あれ|なん|ちゃん|きちん|わり|割|意外|わざ|ふらり|ぶらり|さらり|ずらり|次々|堂々|黙々|着々|淡々|延々)$',
  '\\p{Script=Han}\\p{Script=Hiragana}*[うくぐすつぬぶむるい]$',
  '(?:する|なる|いる|ある|くる|みる|てる|でる|ねる|べる|める|れる|せる|える|きる|げる|ける|いう|おもう|いく|かえる|しい|いい|ない|たい|った|んだ|した|かった|だ|です|ます)$',
  '^(?:今日|明日|昨日|明後日|一昨日|今夜|今晩|今朝|朝|昼|お昼|夜|晩|夕方|深夜|週末|土日|平日|午前|午後)$',
].join('|'), 'u');
const withWhom = who => !who || !(who.split(/\s*(?:、|,|・|&)\s*/).some(w => NOT_WHO.test(w)) || ASKED.test(who) || UNSURE.test(who) || SOMEDAY.test(who) || NOT_NOW.test(who));
const EATEN = new RegExp(`^((?:(?:お昼|昼|朝|夜|晩|夕方|深夜|${MEALS})(?:は|に|も|、)\\s*)?(?:${WITH})??${A_FOOD}(?:\\s*(?:と|&|\\+|、|,|・|\\s)\\s*${A_FOOD}){0,11}(?:${CHOSEN})?)${IS}?[ー~〜っ]*$`, 'u');
const EATEN_ALREADY = /美味しかった|おいしかった|うまかった|旨かった|食べた|食った|たべた|飲んだ|のんだ|飲みました|飲み干した|完食|ごちそうさま|ご馳走様|ご馳走さま|いただきました|頂きました|でした/;
/* Eating now, said and no more (the owner asked for it, 2026-12-03: 「もぐもぐタイムの投稿も、食べている
   ので、予定に、もぐもぐタイムなど記載の通り書き、正確な投稿時間から1時間予定をいれるようにして」):
   もぐもぐタイム, もぐもぐ, ごはんタイム, おやつタイム, ランチタイム, いただきます. The plan is named as it is
   written, and is at the minute of the post, whatever part of the day. */
/* (タイム in hiragana too: もぐもぐたいむ, the owner asked for it, 2026-12-03: 「もぐもぐタイムは、もぐもぐたいむ
   とひらがなでも認識するようにして」) */
const NOW_EATING = new RegExp(`^((?:もぐもぐ|モグモグ)(?:タイム|たいむ|中)?|(?:${MEALS}|お昼|朝ラー|昼ラー|夜ラー)(?:タイム|たいむ|中)|いただきます|いただきまーす|頂きます)[ー~っ]*$`, 'u');
/* What is eaten, and もぐもぐ after it (the owner asked for it, 2026-12-21, with a real post 「コンパルのエビフライサンドをもぐもぐ🍤」:
   「もぐもぐや、食べ物、エビとか イベント予定に入るようにしておいて」): a food (eating), a shop and what is eaten there (courses:
   コンパルのエビフライサンド, スタバでケーキ), or a shop alone (スタバでもぐもぐ), then を or で or nothing, then もぐもぐ, alone or with
   中, タイム, してる, します, しよう, なう: named as written (コンパルのエビフライサンドをもぐもぐ, ラーメンもぐもぐ中, 友達とラーメンをもぐもぐ),
   at the minute of the post, as もぐもぐ alone. None: what is no food (仕事をもぐもぐ), over or wished (もぐもぐした, もぐもぐしたい: not
   listed), asked, unsure, of another day, and もぐもぐ not at the end (もぐもぐ動画を作っていた). */
const MOGU = /^(.+?)\s*(を|で)?\s*((?:もぐもぐ|モグモグ)(?:中|タイム|たいむ|してる|してます|しまーす|しまっす|します|しよう?|する|なう)?)[ー~〜っ]*$/u;
function eatingNow(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  /* (as it is first: noDays takes a も off the front, and もぐもぐ begins with one) */
  const m = NOW_EATING.exec(s) || NOW_EATING.exec(noDays(s));
  if (m) return m[1];
  const t = noDays(s.replace(CALLING, '')).trim(), g = MOGU.exec(t);
  if (!g || ASKED.test(t) || UNSURE.test(t) || SOMEDAY.test(t)) return '';
  const what = g[1].trim();
  return eating(what) || courses(what) || (g[2] !== 'を' && atShop(what)) ? t.replace(/[ー~〜っ]+$/u, '') : '';
}
/* Being full, said so (the owner asked for it, 2026-12-04, with a real post 「お腹いっぱいすぎて、今これ_(   _ᵕ_ᵕ)_」:
   「お腹いっぱいなど満腹状態の投稿も、予定に入れて」): a sentence that begins with it (お腹いっぱい, おなかいっぱい,
   腹いっぱい, お腹パンパン, 満腹, まんぷく), with how much before it (もう, めっちゃ, 超) and after it (すぎ, すぎる),
   having become so (お腹いっぱいになった) and its sentence-final sounds (お腹いっぱい〜, 満腹です), is a plan named
   as written, at the minute of the post, whatever the part of the day (it is so now), an hour long. Nothing may
   follow it but what goes on from it (すぎて、今これ, で動けない, 、幸せ). Not when it says how much is eaten
   (お腹いっぱい食べたい, お腹いっぱい食べる: then it is no state), not what was (お腹いっぱいでした, 昨日はお腹
   いっぱい), what is not (お腹いっぱいじゃない, お腹いっぱいではない), unsure (お腹いっぱいかも), on a condition
   (お腹いっぱいになったら), asked, said of something (お腹いっぱいの幸せ), or of another day. Hungry is a plan
   of its own (hungry, below: since 2026-12-06; none here before). It is a state now: it tells nothing of another
   day (plansIn), and a post that says something was eaten (ごちそうさま) still tells it. */
const FULL_HOW = 'もう|めっちゃ|めちゃくちゃ|めちゃめちゃ|めちゃ|超|ちょー|すごく|すっごく|ほんとに|本当に|ほんと|マジで|まじで|かなり|完全に';
const FULL_WORD = '(?:お腹|おなか|オナカ|腹)が?\\s*(?:いっぱい|一杯|イッパイ|ぱんぱん|パンパン)|満腹|まんぷく|マンプク';
const FULL = new RegExp(`^((?:(?:${FULL_HOW})\\s*)?(?:${FULL_WORD})(?:に(?:なった|なりました|なっちゃった|なっちゃいました))?(?:すぎる|すぎ|過ぎる|過ぎ)?(?:です|でーす|だよ|だね|だ|[よねわぞぜな]|[ー〜~ぁぃぅぇぉ]|っ(?!て))*)`, 'u');
function full(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  if (!s || NOT_NOW.test(s) || ASKED.test(s) || UNSURE.test(s) || /明日|あした|明後日|あさって|たい|たかった/.test(s)) return '';
  const m = FULL.exec(s.replace(FILLER, ''));
  if (!m) return '';
  /* (what goes on from it: すぎて、…, で動けない, 、幸せ; not ではない, でした, 食べたい, の幸せ) */
  const rest = s.replace(FILLER, '').slice(m[0].length).trim();
  return !rest || /^(?:て|で)(?![はもしすー〜~])|^[、,]|^[w笑]+$/u.test(rest) ? m[1].trim() : '';
}
/* Being hungry, said so (the owner asked for it, 2026-12-06: 「お腹すいた などの投稿もイベントに入るようにして」): as
   being full is (above), a sentence that begins with it (お腹すいた, お腹空いた, おなかすいた, 腹減った, はらへった,
   お腹ぺこぺこ, 腹ペコ, 空腹; お腹すいてる, お腹すいちゃった, お腹すいてきた, お腹すきすぎ), with how much before it
   (めっちゃ, 死ぬほど; もう is no part of the name) and its sentence-final sounds (お腹すいた〜, お腹すいたなぁ,
   お腹すいたんだけど), is a plan named as written, at the minute of the post whatever the part of the day, an hour
   long. Nothing may follow it but what goes on from it (すきすぎて死ぬ, ぺこぺこで動けない, 、つらい); お腹すいて
   with more after it (お腹すいて眠れない) is named by its sentence as written, when that is short. Not when it is not
   (お腹すいてない, すかない), was (お腹すいてた, 昨日は), is unsure (かも), on a condition (お腹すいたら), asked, said
   of a time or of somebody (お腹すいた時, お腹すいたって), or hangs on more (お腹すいたけど). Another plan of the post
   comes first: 「お腹すいた。カップ麺食べる」 is カップ麺食べる, as it was (plansIn). */
const HUNGRY_HOW = `${FULL_HOW}|死ぬほど|しぬほど|ガチで|がちで|ほんま|まじ|マジ`;
const BELLY = '(?:お腹|おなか|オナカ|腹|はら|ハラ)が?\\s*';
const HUNGRY_SAID = 'すいた|空いた|すいてる|空いてる|すいてます|空いてます|すきました|空きました|すいちゃった|空いちゃった|すいてきた|空いてきた|すいてきました|空いてきました|すいてきちゃった|空いてきちゃった|' +
  '(?:すき|空き|へり|減り)(?:すぎ|過ぎ)(?:た|る)?|へった|減った|ヘった|へってる|減ってる|へってます|減ってます|へりました|減りました|へっちゃった|減っちゃった|へってきた|減ってきた|ぺこぺこ|ペコペコ|ぺこ|ペコ';
/* (っ, but not the っ of って: お腹すいたって言ってた is said of somebody) */
const HUNGRY_END = '(?:んだけど|んですけど|んだよね|んだよ|んだが|んだ|んです|の)?(?:です|でーす|だよ|だね|だ|[よねわぞぜなさ]|[ー〜~ぁぃぅぇぉ]|っ(?!て))*';
const HUNGRY = new RegExp(`^((?:(?:${HUNGRY_HOW})\\s*)?(?:${BELLY}(?:${HUNGRY_SAID})|腹ペコ|腹ぺこ|はらぺこ|ハラペコ|空腹|くうふく)${HUNGRY_END})`, 'u');
/* (お腹すいて眠れない: すいて with more after it; not すいてない, すいてた, すいてしまった) */
const HUNGRY_ON = new RegExp(`^(?:(?:${HUNGRY_HOW})\\s*)?${BELLY}(?:すい|空い|へっ|減っ|ヘっ)(?=て(?![はもしすー〜~なまたるい]))`, 'u');
function hungry(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  if (!s || NOT_NOW.test(s) || ASKED.test(s) || UNSURE.test(s.replace(/ん(?:だ|です)けど/g, '')) || /明日|あした|明後日|あさって|たい|たかった/.test(s)) return '';
  const said = s.replace(FILLER, ''), m = HUNGRY.exec(said);
  if (m) {
    const rest = said.slice(m[0].length).trim();
    return !rest || /^(?:て|で)(?![はもしすー〜~ない])|^[、,]|^[w笑]+$/u.test(rest) ? m[1].trim() : '';
  }
  /* (お腹すいて…: the sentence as written, when it is short) */
  return HUNGRY_ON.test(said) && [...said].length <= HUNGRY_LONG ? said.trim() : '';
}
const HUNGRY_LONG = 20;
/* A slip, told as it happens (the owner asked for it, 2026-12-09, with a post 「傘忘れた」: 「忘れたなどのうっかりの
   報告もイベントに入るようにして」): a part of a sentence that ends in having forgotten, dropped, lost, mistaken,
   overslept, missed a stop or a train, come late, spilt or messed something up (傘忘れた, 鍵閉め忘れた, 財布落とした,
   スマホなくした, 道間違えた, 寝坊した, 乗り過ごした, 電車に乗り遅れた, 終電逃した, 遅刻した, コーヒーこぼした, やらかした, ミスった, うっかりしてた,
   忘れ物), with its sentence-final sounds (忘れたー, 忘れたんだけど), is a plan named as written, with the emoji and
   faces of the post, at the minute of the post whatever the part of the day (it is told now), an hour long, as being
   hungry is: what was let slip goes on (the owner, the same day: 「忘れた状態が続くというのがポイント。電車に乗り遅れた。
   傘を持ってない状態が続くという予定になっている」), and something may follow from it; what is only over is no plan
   (the owner, the same day: 「アイス食べたなどは終わっているので、イベントには入らない」). さっき and 今朝 before it are no part of the name, and the rest of its sentence after a comma (、最悪) or
   before one (どうしよう、) neither. 忘れて and the like with more after it (傘忘れて濡れた) is named by the part as
   written, when it is short. The slips are listed by hand, as the foods are (SLIPS); 亡くした, the loss of somebody, is
   none. Not what did not happen or is wished (忘れてない, 忘れたい, 忘れないで), asked (傘忘れた？; but 何しに来たか
   忘れた is told), unsure (かも), on a condition (忘れたら), hung on more (忘れたけど, から), of another day (昨日),
   a habit (いつも), said of a time or of somebody (忘れた頃, 忘れた人), or said to the reader (忘れてください).
   Another plan of the post comes first, as with being hungry (plansIn). */
const SLIP_DONE = '(?:た|ちゃった|ちった|ちゃいました|ました|てしまった|てしまいました|てもうた|てしもた)';
const SLIPS = [
  `(?:忘れ|わすれ)(?:${SLIP_DONE}|てた|てました|てきた|てきちゃった|てきました|てきてしまった)`, `(?:忘れ物|わすれもの)(?:し${SLIP_DONE})?`,
  `(?:落とし|おとし|なくし|無くし|失くし|こぼし|零し|やらかし|乗り過ごし|乗りすごし|寝過ごし|寝すごし|逃し|のがし)${SLIP_DONE}`, `(?:間違え|まちがえ|乗り遅れ|乗りおくれ|乗り間違え)(?:${SLIP_DONE}|てた)`,
  `(?:間違っ|まちがっ)(?:た|ちゃった)`, `(?:寝坊|遅刻|紛失)(?:し${SLIP_DONE})`, '寝坊', `ミス(?:った|っちゃった|し${SLIP_DONE})`, `うっかり(?:してた|してました|し${SLIP_DONE})`,
].join('|');
const SLIP_END = HUNGRY_END;
const SLIP = new RegExp(`^(.*?(?:${SLIPS}))${SLIP_END}$`, 'u');
/* (傘忘れて濡れた: て with more after it; not 忘れてない, 忘れてた, 忘れてきた, 忘れてしまった, 忘れてください) */
const SLIP_STEM = '(?:忘れ|わすれ|落とし|おとし|なくし|無くし|失くし|こぼし|零し|やらかし|間違え|まちがえ|乗り過ごし|乗り遅れ|寝過ごし|逃し|寝坊し|遅刻し|紛失し|忘れ物し|ミスっ)';
const SLIP_ON = new RegExp(`^.*?${SLIP_STEM}(?=て(?![はもしすー〜~なまたるいきくもあお]))`, 'u');
const SLIP_LONG = 20;
/* (パン持ってこようと思ってたのに忘れた: what was meant, or why it slipped, joined to the slip by のに, けど, ので or から, is
   told with it, and is no condition and no reason that hangs the slip on more: the owner, 2026-12-12, with that post,
   「これ、イベントに入るようにして。忘れたなどは、食べ物と同じく予定に入る」. Named as written while the whole is short, else by
   what follows the joining word.) */
const SLIP_JOIN = '(?:のに|けど|ので|[いだるたす]から)';
const SLIP_BEFORE = new RegExp(`^(.*)${SLIP_JOIN}[、,]?\\s*(?=.*?(?:${SLIPS}|${SLIP_STEM}))`, 'u');
const SLIP_UNSURE = /もし|[っいしんえけせてねべめれ]たら|だら|なら(?![ぶべびん])|れば|かも|たぶん|多分|おそらく/;
const SLIP_NAME = 30;
/* (さっき財布落とした: a sentence of a slip told a little after it is still today's) */
const slippedSince = s => !NOT_NOW.test(s.replace(/さっき|先ほど|先程|今朝/g, '')) && !!slipped(s);
function slipped(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  /* (何しに来たか忘れた: a question inside it is none; どうしよう is said of the slip) */
  const asked = s.replace(/^.*?か(?=(?:を|も)?\s*(?:忘れ|わすれ))/u, '').replace(/どうしよう[うぅー〜~!！。…]*/g, '');
  const joined = SLIP_BEFORE.exec(s), rest = joined ? s.slice(joined[0].length) : s;
  if (!s || NOT_NOW.test(s.replace(/さっき|先ほど|先程|今朝/g, '')) || ASKED.test(asked) || TO_YOU.test(s) || UNSURE.test(rest.replace(/ん(?:だ|です)けど/g, ''))
    || (joined && SLIP_UNSURE.test(joined[1])) || /たい|たかった/.test(rest) || /明日|あした|明後日|あさって|亡くし/.test(s)) return '';
  const lead = /^(?:さっき|先ほど|先程|今朝)(?:は|も|、|,)?\s*/;
  const bits = s.split(/([、,])/);
  let before = '';
  for (let i = 0; i < bits.length; i += 2) {
    const part = bits[i].replace(lead, '').replace(before ? /^$/ : FILLER, '').replace(lead, '').trim();
    if (!part) { before = ''; continue; }
    if (SLIP.exec(part) || (SLIP_ON.test(part) && [...part].length <= SLIP_LONG)) {
      const name = before + part, cut = SLIP_BEFORE.exec(name);
      return [...name].length > SLIP_NAME && cut ? name.slice(cut[0].length) : name;
    }
    before = new RegExp(`${SLIP_JOIN}$`, 'u').test(part) ? part + (bits[i + 1] || '') : '';
  }
  return '';
}
/* The weather, told (the owner asked for it, 2026-12-10, with a post 「小雨降ってる」: 「天気の投稿もイベントに入れて。晴れ
   だとか、雨ふりそうとかも。夜更けには雨は雪に変わるだろうなどの投稿も、イベントに入れること」): a sentence that is the
   weather, now or to come, is a plan named as written, with the emoji and faces of the post (小雨降ってる, 晴れ☀️,
   雨ふりそう, 夜更けには雨は雪に変わるだろう). What falls (雨, 小雨, 大雨, 雪, みぞれ, 雹 …), alone or with falling,
   beginning to fall, stopping, being heavy or lying (雨降ってる, 雪降ってきた, 雨止んだ, 雨すごい, 雪積もってる); the sky
   (晴れ, 晴れてきた, 快晴, 青空, 曇り, 曇ってきた), thunder, fog, a rainbow, a typhoon, a storm, a strong wind, the weather
   good or bad (いい天気, 天気悪い); one turning into another (雨は雪に変わるだろう); each also as it is said to come
   (そう, らしい, みたい, っぽい, だろう, でしょう, 予報). With where (外は, こっちは) and how (急に, しとしと, ずっと) before
   it, and its sentence-final sounds (降ってるね, 晴れだー). The days and the words of now before it are no part of the
   name (今日も雨 is 雨). It is at the minute of the post, not before the part of the day named (夜更けには … at 10:00 is
   23:00; 朝から雨 at 10:00 is 10:00), and of the day named (明日は雨: tomorrow, with no time). Not what was (雨だった,
   降ってた, 昨日は雨), is not (降ってない, 晴れない), is wished (晴れてほしい, 晴れますように), unsure (かも), on a condition
   (雨なら, 晴れたら), asked (雨降ってる？), hung on more (雨だけど, 雨だから), said of something (雨の日, 雨女, 晴れ舞台,
   気分が晴れた), a habit (いつも, 毎日), or in a post that names an event with no word of now, as for every plan. さっきから
   and 今朝から before it say it goes on: it is told (weatherSince). Another plan of the post comes first, as with being
   hungry (plansIn). The words are listed by hand, as the foods are; adding more is the owner's word. */
const SKY_FALLS = '小雨|大雨|豪雨|霧雨|にわか雨|通り雨|ゲリラ豪雨|夕立|雷雨|雨|小雪|大雪|粉雪|初雪|雪|みぞれ|霙|霰|雹|吹雪|ふぶき';
const WEATHER_SOON = '(?:の?予報|らしい|みたい|っぽい|そう|だろう|でしょう)';
const FALLING = `(?:${SKY_FALLS})(?:が|も|は)?\\s*(?:(?:降|ふ)(?:ってる|ってます|ってきた|ってきました|ってきちゃった|ってきてる|り出した|りだした|り出してる|りだしてる|り始めた|りはじめた|り出しそう|りだしそう|りそう|ります|る|り)`
  + `|(?:止|や)(?:んだ|んできた|んでる|みそう|みました|む)|(?:積|つ)(?:もってる|もった|もってきた|もりそう|もる)`
  + `|強い|つよい|強っ|すごい|すご|すっご|ひどい|やばい|激しい|はげしい|強くなってきた|弱くなってきた|弱まってきた|強まってきた|本降り(?:になってきた)?)?`;
const SKY_CLEAR = '晴れ(?:た|てる|てます|てきた|てきました|そう|る|ます|間)?|快晴|晴天|青空|曇り|くもり|曇天|(?:曇|くも)(?:ってる|ってきた|りそう|る)'
  + '|雷(?:が|も)?\\s*(?:鳴ってる|なってる|鳴ってきた|鳴り出した|鳴りそう|鳴った|すごい|やばい|こわい|怖い)?|霧(?:が)?\\s*(?:出てる|でてる|すごい|濃い)?'
  + '|虹(?:が)?\\s*(?:出てる|でてる|出た|でた|かかってる)?|台風(?:が)?\\s*(?:来てる|きてる|来る|くる|来そう|近づいてる|接近中|直撃)?|嵐|強風|暴風'
  + '|風(?:が)?\\s*(?:強い|つよい|すごい|やばい|強くなってきた)|(?:いい|良い|よい|最高の|悪い)(?:お)?天気|天気(?:が)?\\s*(?:いい|良い|よい|悪い|わるい|最高|崩れそう|崩れる|崩れてきた|悪くなってきた|良くなってきた)';
const SKY_TURNS = `(?:${SKY_FALLS})(?:は|が|から)(?:${SKY_FALLS})(?:に|へ)(?:変わ|かわ)(?:る|った|ってきた|ってる|りそう|りつつある)`;
/* (where and how, and the part of the day: kept in the name as written) */
const WEATHER_LEAD = '(?:(?:外|そと|お外|こっち|こちら|ここ|空|窓の外|朝から|昼から|午後から|夕方から|夜から|朝は|昼は|午後は|夕方は|夜は|夕方には|夜には|夜更けには|夜ふけには|深夜には|夜中に|夜中には|明け方には'
  + '|また|急に|いきなり|突然|ずっと|まだ|しとしと|ざーざー|ザーザー|ぽつぽつ|ポツポツ|ぱらぱら|パラパラ|ちらちら|しんしんと|めっちゃ|めちゃくちゃ|すごい|すっごい|結構|けっこう|かなり|ついに|久しぶりに|久々に)(?:は|も|、|,)?\\s*)';
const WEATHER = new RegExp(`^(${WEATHER_LEAD}{0,3}(?:${SKY_TURNS}|${FALLING}|${SKY_CLEAR})${WEATHER_SOON}?(?:${HUNGRY_END.replace('(?:です|', '(?:やん|じゃん|やな|です|')}))`, 'u');
const weatherSince = s => !NOT_NOW.test(s.replace(/(?:さっき|先ほど|先程|今朝)から/g, '')) && !!weather(s);
function weather(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  if (!s || NOT_NOW.test(s.replace(/(?:さっき|先ほど|先程|今朝)から/g, '')) || ASKED.test(s) || TO_YOU.test(s) || UNSURE.test(s.replace(/ん(?:だ|です)けど/g, '')) || /たい|たかった|ほしい|欲しい|ように|だった|でした/.test(s)) return '';
  const said = noDays(s.replace(/^(?:さっき|先ほど|先程|今朝)から\s*/, '').replace(/([がはも])[!]+\s*/gu, '$1')), m = WEATHER.exec(said);
  if (!m) return '';
  const rest = said.slice(m[0].length).trim();
  return !rest || /^[、,]|^[w笑]+$/u.test(rest) ? m[1].trim() : '';
}
/* A lesson, a practice, a rehearsal (the owner asked for it, 2026-12-03: 「レッスン、練習、リハーサル、
   リハ、ボイストレーニング、ボイトレ、ダンスレッスンなども予定に入るようにして。レッスンがんばる！、レッスン
   行ってくるなどの投稿で、その投稿の時刻から1時間予定に入るようにして」): a sentence that names one, alone
   or with going to it, being at it or meaning to do it well (レッスン, 今日もリハ！, ダンスレッスン頑張る,
   ボイトレ行ってきます, 練習中), is a plan under the practice's own name (レッスン, ダンスレッスン,
   ライブのリハ), at the minute of the post, an hour long as any event with no end time. Not what is over
   (レッスン終わり, 練習した, リハでした), wished (レッスン受けたい), off (レッスン休み), or said of it
   (レッスン楽しかった, レッスンの動画): the sentence must be the practice and one of the words listed. */
/* (on the way to it, in kanji or in kana: 「ボイトレへむかっています^ᴗ.ᴗ^」, a real post, the owner, 2026-12-21: 「これもイベントにはいる
   ようにして。ボイトレなど予定に入るように」. 向かう and 向かいます were read; 向かってる, 向かっています and むかう were not, and a
   practice on the way in kanji was named as written by goingOn: ボイトレへ向かっています. It is ボイトレ, as レッスン行ってきます is レッスン.) */
const PRACTICES = 'ボイストレーニング|ボイトレ|トレーニング|レッスン|自主練習|自主練|朝練|夜練|練習|お稽古|稽古|リハーサル|リハ|ゲネプロ|ゲネ|ぼいとれ|とれーにんぐ|れっすん|りはーさる|りは|げねぷろ';
/* (what kind: ダンス, ボーカル, ピアノ; 歌の; ライブの) */
const PRACTICE_KIND = '(?:[\\p{Script=Katakana}ー]{2,10}|歌|歌唱|演技|殺陣|通し|本番前)の?';
const PRACTICE_AT = '(?:がんばる|頑張る|がんばります|頑張ります|がんばろう?|頑張ろう?|がんばってくる|頑張ってくる|がんばってきます|頑張ってきます|'
  + '行ってくる|行ってきます|いってくる|いってきます|行く|いく|行きます|いきます|受ける|受けます|受けてくる|受けてきます|'
  + '向かう|向かいます|向かってる|向かってます|向かっています|向かい中|むかう|むかいます|むかってる|むかってます|むかっています|むかい中|'
  + 'する|します|しよう|しよっと|してくる|してきます|やる|やります|やろう|始まる|はじまる|始めます|スタート|開始)';
/* (when: 朝から, 夜は; it says the part of the day, not the name) */
const PRACTICING = new RegExp(`^(?:(?:朝|昼|午前|午後|夕方|夜)(?:から|は)?\\s*)?((?:${PRACTICE_KIND})?(?:${PRACTICES}))(?:\\s*(?:(?:を|に|へ)?${PRACTICE_AT}|中|なう|です|だよ|だ|あり|あります|から))?(?:ぞ|ぜ|よ|ね|わ|です)?[ー~っ]*$`, 'u');
/* (written in hiragana, named as it is usually written: れっすん is レッスン; the owner, 2026-12-03, named
   「れっすんいってきます」 「レッスン」) */
const KANA_PRACTICE = { ぼいとれ: 'ボイトレ', とれーにんぐ: 'トレーニング', れっすん: 'レッスン', りはーさる: 'リハーサル', りは: 'リハ', げねぷろ: 'ゲネプロ' };
function practicing(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  const m = PRACTICING.exec(noDays(s));
  return m ? m[1].replace(/ぼいとれ|とれーにんぐ|れっすん|りはーさる|りは|げねぷろ/g, w => KANA_PRACTICE[w]) : '';
}
/* Replying to the replies (the owner asked for it, 2026-12-03: 「リプ返信 / リプへん、りぷへん、リプ返 なども
   予定に入るようにして」): a sentence that names it, alone or with doing it (リプ返, りぷへんします, リプ返信して
   いきます, リプ返中, リプ返がんばる), is a plan named as it is written (リプ返信, りぷへん; ちょっとだけリプ返,
   リプ返タイム), at the minute of the post, an hour long, as a lesson is. Not what is over (リプ返した, リプ返
   終わり), thanked for (リプ返ありがとう), not done or wished (リプ返できない, リプ返したい), late (リプ返遅れて
   ごめん), asked (リプ返する？), or of another day (昨日のリプ返, 明日リプ返します: no time is guessed then):
   the sentence must be the reply and one of the words listed. 返信 alone is none (返信遅れます). */
const REPLIES = 'リプ返信|リプ返事|リプ返|リプ返し|リプへんしん|リプへん|りぷ返信|りぷ返|りぷへんしん|りぷへん';
const REPLY_HOW = 'ちょっとだけ|ちょっと|少しだけ|少し|ゆっくり|のんびり|まったり|ぼちぼち|まとめて|がっつり|一気に';
const REPLY_AT = '(?:していく|していきます|してく|してきます|しまーす|しまっす|しよ|しちゃう|しちゃいます|' + PRACTICE_AT.slice(3);
const REPLYING = new RegExp(`^(?:(?:朝|昼|午前|午後|夕方|夜)(?:から|は)?\\s*)?(?:(?:みんな|皆|みなさん|皆さん|みなさま|皆様)(?:に|へ|の)?\\s*)?((?:(?:${REPLY_HOW})\\s*)?(?:${REPLIES})(?:タイム|たいむ)?)(?:\\s*(?:(?:を|に|へ)?${REPLY_AT}|中|なう|です|だよ|だ|から))?(?:ぞ|ぜ|よ|ね|わ|です|〜す)?[ー~っ]*$`, 'u');
function replying(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  const m = REPLYING.exec(noDays(s));
  return m ? m[1].replace(/\s+/g, '') : '';
}
/* A greeting of the morning or of the night (the owner asked for it, 2026-12-03: 「おはよう、おはよー、
   起きた、おやすみ、寝るでー なども予定に入れて。同じく1時間。題目は、その挨拶そのままつけて。おはようござらし
   などの変化形も、題目、そのまま」, and 「おはちゅ」, 「おやすみちゅー」 too): a sentence that begins with one is
   a plan named by the greeting as it is written (おはようござらし, おはちゅ, おやすみちゅー, 寝るでー), at the
   minute of the post, an hour long. おは and おやす followed by the sounds a greeting goes on with (おはよう,
   おはよー, おはちゅ; おやすみ, おやすー), and what follows in kana (ございます, ござらし, なさい, ちゅー);
   起きた, 寝る, 寝ます, 就寝, 起床 only when the sentence is the greeting and its sentence-final sounds (寝るでー,
   起きたよ: 寝る前に and 起きたら are none). Not asked (起きた？), not of another day (昨日は寝るの遅かった),
   and not when a particle joins it to more (おやすみの日は: a day off).
   Not sleeping is said so too (the owner asked for it, 2026-12-03: 「寝れない なども予定に入るようにして」:
   SLEEPLESS): 寝れない, 眠れない, 寝られない, 寝付けない, 寝れん, 寝れねぇ, in kanji or in kana, with how much
   before it (全然寝れない) and its sentence-final sounds after it (寝れないよー, 寝れないんだけど), named as written;
   今日も, 今夜も, また before it are no part of the name. Not what is over (寝れなかった), unsure (寝れないかも),
   said of a time or of somebody (寝れない夜, 寝れない時は, 寝れない人), asked, of another day, or a habit (いつも,
   毎日).
   What follows the greeting in its own sentence may be a plan (the owner, 2026-12-03: 「挨拶の中に予定あれば、
   挨拶つけて、予定つけて。おはよーおにぎりだと、題目、おはよーおにぎり」): おはよーおにぎり is おはよー and
   おにぎり, おはよう今日もレッスン頑張る is おはよう and レッスン. `told`: what tells a plan of a sentence.
   → null, or { name (the greeting as written), inner (the plan told in the same sentence, or ''), sep (what
   stood between them: nothing, or a space) } */
const GREET_TO = /^(?:みんな|皆さん|みなさん|皆様|みなさま|皆|みな|各位)(?:さん|さま)?[、,\s]*/;
const SLEEPLESS = '(?:全然|ぜんぜん|なかなか|なんか|全く|まったく)?(?:寝れない|ねれない|眠れない|ねむれない|寝られない|ねられない|眠られない|寝付けない|寝つけない|ねつけない|寝れん|ねれん|眠れん|ねむれん|(?:寝れ|ねれ|眠れ|ねむれ)ね(?=[ぇえー~っ]))';
const SLEEP_LEAD = new RegExp(`^(?:今日|今夜|今晩|また)(?:も|は)?[、,\\s]*(?=(?:.{1,40}?[てで])?${SLEEPLESS})`, 'u');
/* おは and a name, the greeting said to the writer's own fans by the writer's own name (the owner asked for it, 2026-12-12,
   with a real post 「おはあず💙」: 「おはあずとか、おはようではなく、おはの後に名前とか入れる挨拶も予定に入るようにして」): a name of
   one to four letters in hiragana, one to six in katakana or one to three in kanji, with ちゃん and its like after it, and nothing
   after it but the sounds a greeting goes on with and marks (おはあず, おはあずちゃん〜, おはリナ！, おは杏). Not a word that begins with
   おは (おはし, おはな, おはなし, おはか, おはこ, おはつ …): an empty answer is better than a wrong one. (おはぎ is a food, as before.) */
const OHA_NOT = /^(?:し|しょり|しご|じき|さみ|っぱ|やめ|やい|いけん|ずかしい|ずかしー|な|なし|なみ|なばたけ|ぎ|か|かば|かまいり|こ|こび|だ|だし|つ|らい|らいばこ|やし|やく|や|り|ぐろ|ち|がき|い|いり|んこ|ね|ま|で|ずかし)$/;
const OHA_NAME = '(?<oha>おは(?<ohaName>[ぁ-ゖ]{1,4}|[ァ-ヺ][ァ-ヺー]{0,5}|\\p{Script=Han}{1,3})(?:ちゃん|ちゃ|さん|くん|たん|さま|様)?(?=[ー~〜っ]*(?:$|[^\\p{L}\\p{N}ー~〜])))';
const GREETING = new RegExp(`^(?:(おは(?=[よゆちぴろーっ~]|$)|オハ(?=[ヨユチー]|$)|お早う|ぐっも|グッモ|おやす(?=[みーぅ~]|$)|オヤス(?=[ミー]|$)|お休みなさい|ぐっない|グッナイ)|(good\\s?(?:morning|night))|(起きた|おきた|起きました|起床|寝ます|ねます|寝る|ねる|寝よう|ねよう|寝よ|ねよ|就寝)|(${SLEEPLESS})|(${OHA_NAME}))`, 'iu');
const GREET_END = /^(?:[よねわぞぜなかさ]|です|でーす|でー|で|ます|ました|ちゅ|しゅ|[ー~っぁぃぅぇぉゃゅょ])*/;
/* (寝れないんだけど, 寝れないの, 寝れないし: not か, which is unsure: 寝れないかも) */
const SLEEP_END = /^(?:んだけど|んですけど|んだが|んだ|んです|ん|の|し)?(?:[よねわぞぜなさ]|です|でーす|でー|で|[ー~っぁぃぅぇぉゃゅょ])*/;
/* Why, said before not sleeping (the owner asked for it, 2026-12-12, with a real post 「太ももの上に猫がのってて寝れない」: 「寝れない
   という投稿も予定に入れること 猫がのってて寝れない と題目に入れて」): a reason in its て or で form right before it (猫がのってて,
   寒くて, うるさくて, 楽しみすぎて, 雷で) is a part of the name. The name begins with what is so (…が) when a place or a time stands
   before it (太ももの上に, 部屋で, 今日は): 太ももの上に猫がのってて寝れない is 猫がのってて寝れない; what says whose or which (隣の部屋が)
   stays. A name longer than thirty letters is the part after the reason's last comma, else 寝れない alone. Where or how it is
   slept (ひとりで, ここで, ソファで, 布団で) is no reason: 子供がひとりで寝れない says what somebody cannot do. */
const SLEEP_WHY = new RegExp(`^(.{1,40}?(?:て|(?<!一人|ひとり|独り|1人|ここ|そこ|あそこ|ソファ|床|車|外|家|部屋|ベッド|布団|ふとん|実家|ホテル)で))(?=${SLEEPLESS})`, 'u');
const SLEEP_WHY_LONG = 30;
const scriptOf = c => /\p{Script=Han}/u.test(c) ? 'han' : /[ァ-ヺー]/u.test(c) ? 'kata' : /[ぁ-ゖ]/u.test(c) ? 'hira' : /[A-Za-z0-9]/.test(c) ? 'latin' : '';
function sleepWhy(reason) {
  const ga = reason.lastIndexOf('が'), kind = ga > 0 ? scriptOf(reason[ga - 1]) : '';
  if (!kind) return reason;
  /* (the word before が: its own letters, back to a particle when it is in hiragana: 上にねこが is ねこ) */
  let i = ga;
  while (i > 0 && scriptOf(reason[i - 1]) === kind && !(kind === 'hira' && /[のにでをはとへもが]/.test(reason[i - 1]))) i--;
  const before = reason.slice(0, i);
  return before && /(?:に|で|は|、|,|\s)$/.test(before) ? reason.slice(i) : reason;
}
const noPlan = () => '';
function greeting(sentence, told = noPlan) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  if (!s || NOT_NOW.test(s) || ASKED.test(s)) return null;
  /* (今日も寝れない: before FILLER, which would take 今 of 今日) */
  s = s.replace(SLEEP_LEAD, '').replace(FILLER, '').replace(GREET_TO, '');
  /* (猫がのってて寝れない: the reason goes before the name) */
  const why = SLEEP_WHY.exec(s);
  let reason = '';
  if (why) { reason = sleepWhy(why[1].trim()); s = s.slice(why[0].length); }
  const m = GREETING.exec(s);
  if (!m || (m.groups.oha && OHA_NOT.test(m.groups.ohaName))) return null;
  /* (寝る, 起きた, 寝れない: with its sentence-final sounds only, and nothing after it but another greeting: 寝るね〜おやすみ) */
  const rest = s.slice(m[0].length), tail = (m[2] ? /^[a-z\s]*/i : m[3] ? GREET_END : m[4] ? SLEEP_END : m.groups.oha ? /^[ー~〜っ]*/ : /^[ぁ-んァ-ヴー~っ]{0,16}/u).exec(rest)[0];
  let said = (m[0] + tail).trim();
  if (reason) {
    const whole = reason + said, part = reason.split(/[、,]/).pop().trim();
    said = [...whole].length <= SLEEP_WHY_LONG ? whole : part && [...part + said].length <= SLEEP_WHY_LONG ? part + said : said;
  }
  /* (寝れない…: the dots, as tidy writes …, are no more words) */
  const after = rest.slice(tail.length).replace(/^[.・…!~ー\s]+$/, '').trim(), sep = after && /^\s/.test(rest.slice(tail.length)) ? ' ' : '';
  if ((m[3] || m[4]) && after && !greeting(after.replace(/^[.・…]+/, ''))) return null;
  /* A plan in the kana run (おはよーおにぎり: the shortest greeting that leaves a plan), or after it (おはよう 今日もレッスン). */
  if (m[1]) for (let i = m[0].length + 1; i < said.length; i++) {
    const inner = told(said.slice(i) + (after ? sep + after : ''));
    if (inner) return { name: said.slice(0, i), inner, sep: '' };
  }
  const inner = after ? told(after) : '';
  if (inner) return { name: said, inner, sep };
  /* (おやすみの日, おやすみ中: a day off, a break) */
  if (after && (/(?:の|は|が|を|に|で|と|も|へ|ら|ば|て)$/.test(said) || /^(?:中|日|期間|明け)/.test(after))) return null;
  return { name: said, inner: '', sep: '' };
}
/* The greeting of a post, as a plan at the minute of the post on the day of the post (a greeting is said
   now, whatever day the post talks of); null when there is none, or when the post is a notice of a change. */
/* (`joint`: what is written after the greeting, to stand between it and a plan of another sentence: its
   marks as written, ！ and 〜, else a space) */
/* The day and the minute of the post, as a plan said now has them (a greeting, a face). */
function atPost(postedAt) {
  const when = new Date(postedAt || Date.now()).getTime() + JST, m = Math.floor((((when % DAY) + DAY) % DAY) / 60e3);
  return { date: jstDay(postedAt || Date.now()), until: '', open: '', start: clock(Math.floor(m / 60), pad(m % 60)), turn: '', title: '', auto: false, venue: '', pref: '', price: '', kind: '', plan: true, guess: true };
}
/* What the greeting's line says after it, as written (the owner, 2026-12-04, with a post 「おはよう！かわいい！☀️」:
   「おはようの予定とりこみは、おはよう！かわいい！☀️になるようにして」): its marks and its sentences, as long as
   the name stays short (GOES_ON letters: whole sentences, else the greeting and its marks alone); the emoji and
   faces go after the name, as on every plan's name (withEmoji), and a space stands where one was between words. A tag, an
   @name or an entertainer's name (PEOPLE) ends it; a remark that only says it is a test is no part of it. Only for a greeting that stands by itself: with a plan it is
   the greeting, what stood between them, and the plan, as before. */
const GOES_ON = 30;
/* (from the line as it was written, not as tidy writes it: tidy takes ⁺ for +, ˚ for a space and a mark) */
function goesOn(rawLine, sentence, name) {
  const tl = tidy(rawLine), from = tl.indexOf(sentence), at = from < 0 ? -1 : tl.indexOf(name, from);
  if (at < 0) return '';
  let n = 0, i = 0;
  for (const c of rawLine) { if (n >= at + name.length) break; n += tidy(c).length; i += c.length; }
  /* (an emoji as withEmoji takes it: ☪︎, drawn as a letter, is a letter) */
  const rest = rawLine.slice(i).replace(/https?:\/\/\S+/g, ' ').replace(/\s*[(（]\s*(?:test|テスト|てすと)\s?\d*\s*[)）]/giu, ' ').replace(DRAWN, ' ')
    .replace(/[#＃@＠](?=[\p{L}\p{N}_])[\s\S]*$|[\uE000-\uE0FF][\s\S]*$/u, '').replace(/\s+/g, ' ').trimEnd();
  let out = '';
  for (const piece of rest.split(/(?<=[!?。！？])(?![!?。！？])/)) {
    if ([...(name + out + piece).trimEnd()].length > GOES_ON) break;
    out += piece;
  }
  /* (no space beside a mark: おはよう☀️！ is おはよう！☀️, おはよう！☀️今日も is おはよう！今日も☀️) */
  return out.replace(/\s+(?=[!?。、,！？〜~…])/g, '').replace(/([!?。、,！？〜~…♡♪☆★])\s+/g, '$1').trimEnd();
}
/* (being hungry last: another plan of the post comes first, plansIn) */
const tellsPlan = (fed, marks = '', hungryToo = true) => x => (fed ? '' : eatingNow(x)) || full(x) || practicing(x) || replying(x) || (courses(x) ? (fed ? '' : courses(x, marks)) : atShop(x, marks)) || (fed ? '' : eating(x)) || attending(x) || doing(x) || goingOn(x) || wearing(x) || (hungryToo ? hungry(x) || slipped(x) || weather(x) : '');
function greetingIn(raw, postedAt) {
  const whole = tidy(raw).replace(/https?:\/\/\S+/g, ' ');
  if (CALLED_OFF.test(whole) || PUT_OFF.test(whole) || CHANGED.test(whole)) return null;
  const said = whole.split('\n').flatMap(x => x.split(SENTENCE_END)).map(x => x.trim()).filter(Boolean);
  const told = tellsPlan(EATEN_ALREADY.test(whole), foodMarks(raw));
  const at = said.findIndex(x => greeting(x));
  if (at < 0) return null;
  /* (the marks written after the greeting itself: おはよう〜！ is おはよう〜 and ！) */
  const g = greeting(said[at], told), behind = said[at].replace(KAOMOJI, '').trim(), from = behind.lastIndexOf(g.name);
  const marks = from >= 0 && /^[!。、~ー…]+$/.test(behind.slice(from + g.name.length)) ? behind.slice(from + g.name.length) : '';
  const rows = whole.split('\n'), line = rows.findIndex(r => r.includes(said[at]));
  const alone = line < 0 ? g.name : g.name + goesOn(String(raw || '').replace(/\r\n?/g, '\n').split('\n')[line] || '', said[at], g.name);
  return { ...atPost(postedAt), title: cut(g.inner ? g.name + g.sep + g.inner : alone), short: cut(g.inner ? g.name + g.sep + g.inner : g.name),
    greeting: g.name, told: !!g.inner, joint: marks ? marks.replace(/!/g, '！').replace(/~/g, '〜') : ' ', line };
}
/* A shop of food or drink, named (the owner asked for it, 2026-12-03, with a post 「マックうまあああ…‼️🤩🍔⭐️」:
   「マック、マクド、ミスド、スタバ、ドトール、サンマルク、鎌倉パスタ、星乃珈琲店、なども予定に入れて。…絵文字も
   あるのでマック🍔など絵文字も入れて題目つけて」): a sentence that names one, alone, with being there or going
   there (なう, 来た, 行ってくる, で…), or with how good it is (うまあああ, 美味しい, 最高), is a plan under the
   shop's name as written, with the food and drink drawn in the post after it (マック🍔: three at most, each
   once), at the minute of the post, an hour long. The shops are listed by hand, as the foods are. Not what is
   over (マック美味しかった, 行ってきた), wished (スタバ行きたい), asked, or of another day; not a word that only
   begins as one (マックス, モスクワ, ビッグマック). カフェ, a café of any name, too (the owner, 2026-12-03, with the
   foods): カフェなう, カフェで作業中; not カフェラテ, 猫カフェ, カフェ巡り. */
const SHOPS = 'マクドナルド|マクド|マック|ミスタードーナツ|ミスド|スターバックス|スタバ|ドトール|サンマルクカフェ|サンマルク|鎌倉パスタ|星乃珈琲店|星乃珈琲|コメダ珈琲店|コメダ珈琲|コメダ|タリーズ|モスバーガー|モス|ケンタッキーフライドチキン|ケンタッキー|ケンタ|KFC|ロッテリア|バーガーキング|バーキン|サブウェイ|フレッシュネスバーガー|フレッシュネス|すき家|吉野家|松屋|なか卯|はま寿司|スシロー|くら寿司|サイゼリヤ|サイゼ|ガスト|デニーズ|ジョナサン|ロイヤルホスト|ロイホ|丸亀製麺|丸亀|はなまるうどん|一蘭|天下一品|天一|ココイチ|CoCo壱番屋|CoCo壱|ゴンチャ|銀だこ|鳥貴族|ドミノピザ|ピザハット|クリスピークリーム|ルノアール|エクセルシオール|ベローチェ|上島珈琲店|上島珈琲|プロント|サーティワン|カフェ|赤から鍋|赤から' +
  /* (steak and prime rib, as at Christmas: the owner, 2026-12-09) */
  '|ロウリーズ・ザ・プライムリブ|ロウリーズザプライムリブ|ロウリーズ・プライムリブ|ロウリーズプライムリブ|ロウリーズ|いきなりステーキ|いきステ|ステーキガスト|ブロンコビリー|ペッパーランチ' +
  /* (shops well known, all over and where they are from: the owner, 2026-12-10, with 「ゴーゴーカレー」 and 「8番ラーメン」:
     「地元の名産品や有名店などもイベントに入るようにして」. A name that is a word, a person's or a place's too (中本,
     利久, 喜助, ウエスト, 北極星) is listed only as the shop writes itself in full.) */
  '|ゴーゴーカレー|チャンピオンカレー|ターバンカレー|8番ラーメン|8番らーめん|第7ギョーザの店|第7ギョーザ|金沢まいもん寿司|まいもん寿司|もりもり寿司|すしべん|東出珈琲店' +
  '|一風堂|幸楽苑|日高屋|来来亭|魁力屋|ラーメン山岡家|山岡家|丸源ラーメン|丸源|蒙古タンメン中本|ラーメン二郎|どうとんぼり神座|神座ラーメン|金龍ラーメン|スガキヤ|寿がきや|第一旭|新福菜館|博多一双|元祖長浜屋|一幸舎|桂花ラーメン|西町大喜|青島食堂' +
  '|リンガーハット|餃子の王将|大阪王将|王将|バーミヤン|大戸屋|やよい軒|かつや|松のや|てんや|びっくりドンキー|ステーキけん|牛角|焼肉きんぐ|叙々苑|安楽亭|磯丸水産|串カツ田中|世界の山ちゃん|矢場とん|味仙|あつた蓬莱軒|蓬莱軒|551蓬莱|富士そば|小諸そば|ゆで太郎|資さんうどん|牧のうどん' +
  '|かっぱ寿司|魚べい|元気寿司|銚子丸|根室花まる|ラッキーピエロ|六花亭|ロイズ|牛たん利久|伊達の牛たん|崎陽軒|吉村家|千房|ぼてぢゅう|鶴橋風月|りくろーおじさん|みっちゃん総本店|ツル茶ん|天文館むじゃき|ブルーシール|ジャッキーステーキハウス|みかづき' +
  /* (麻辣湯's shops, as they write themselves in full: the owner, 2026-12-12) */
  '|七宝麻辣湯|七宝マーラータン|楊國福麻辣湯|楊国福麻辣湯|張亮麻辣湯' +
  /* (コンパル, Nagoya's coffee house: the owner, 2026-12-21, with a real post 「コンパルのエビフライサンドをもぐもぐ🍤」) */
  '|コンパル' +
  '|不二家|銀座ライオン|資生堂パーラー|千疋屋|ほっともっと|オリジン弁当|キッチンオリジン|ほっかほっか亭|ゴディバ|ピエール・エルメ|ラデュレ|シャトレーゼ|コージーコーナー|ハーゲンダッツ|ブルーボトルコーヒー|ブルーボトル|%アラビカ';
const SHOP_AT = '(?:なう|中|にいる|にいます|来た|きた|来ました|きました|到着|着いた|ついた|' +
  '(?:に|へ)?(?:行く|いく|行きます|いきます|行ってくる|いってくる|行ってきます|いってきます|行こう|いこう|向かう|向かいます|寄る|寄ります|寄ってく|寄ってくる)|' +
  '(?:で|にて)[^?]{0,24}|うま[あぁー~っ]*(?:い|すぎ|すぎる)?[いぃあぁー~っ]*|美味し[いぃー~っ]*(?:すぎ|すぎる)?[ー~っ]*|おいし[いぃー~っ]*(?:すぎ|すぎる)?[ー~っ]*|うめ[ぇえー~っ]*|最高|しか勝たん)';
const SHOP_RE = new RegExp(`^(?:(?:朝|昼|お昼|夜|晩|夕方|〆)(?:は|の|に|も)?\\s*)?(?<with>${WITH})??(?<![\\p{Script=Katakana}ー])(?<shop>${SHOPS})(?![\\p{Script=Katakana}ーA-Za-z0-9])\\s*(?<at>${SHOP_AT})?(?:ぞ|ぜ|よ|ね|わ|です|〜|~|ー|っ)*$`, 'u');
/* The emoji of a post, as a plan's name carries them (the owner, 2026-12-03: 「絵文字付きの投稿はその絵文字を題目
   にもつけて。長くならない程度に、最大3個まで」): each once, in the order they stand, three at most, after the
   name; those the name has already (a shop's food, below) count among the three. An emoji is a picture drawn
   as one (☀️, 🍔, 🙂‍↕️, 👍🏻, 🇯🇵); marks that are a ！ or a ？ drawn large (‼️, ❕, ❓) are none, nor are ♡, ☪︎
   and the like, which are letters. The faces drawn in marks go with them (the owner, the same day: 「顔文字も
   入るようにして」: FACE): レッスン٩(`•ω•´)۶, うどん(^^)🍜, among the three. */
const EMOJI = /[\u{1F1E6}-\u{1F1FF}]{2}|(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)(?:[\u{1F3FB}-\u{1F3FF}]|\uFE0F)*(?:\u200D\p{Extended_Pictographic}\uFE0F?[\u{1F3FB}-\u{1F3FF}]?)*/gu;
const EMOJI_MOST = 3;
const LOUD = /^[‼⁉❗❕❓❔]/u;
const bareEmoji = e => e.replace(/\uFE0F/g, '');
const DRAWN = new RegExp(`${FACE}|${EMOJI.source}`, 'gu');
/* A name without the emoji and faces after it (レッスン💪, レッスン(*´ω`*) → レッスン): lib/memo.mjs looks for it so. */
const TRAILING = new RegExp(`(?:${FACE}|[\\u{1F1E6}-\\u{1F1FF}]|\\p{Extended_Pictographic}|[\\u200d\\ufe0f\\u{1F3FB}-\\u{1F3FF}])+$`, 'u');
export const unmarked = t => String(t == null ? '' : t).replace(TRAILING, '').trim();
/* A post that is faces drawn in marks and nothing more (the owner asked for it, 2026-12-03, with a real post
   「(ˆ.  ̫ . ˆ)」: 「顔文字だけでも予定にいれて」): a plan named by its faces as written (withEmoji: three at most,
   each once, with the post's emoji among them), at the minute of the post, an hour long. Marks may stand beside
   them (♡, ！, …), but no word, letter or number ((^^)w, (^^)おいしい, うどん(^^) are read as before), and no
   question mark; a post of emoji with no face is none. */
const ANY_FACE = new RegExp(FACE, 'u');
function facesOnly(raw) {
  const t = String(raw || '').replace(/https?:\/\/\S+/g, ' ');
  return ANY_FACE.test(t) && !/[\p{L}\p{N}?？]/u.test(t.replace(DRAWN, ' '));
}
function withEmoji(title, from) {
  /* (a shop's food as it was drawn in the post: 🌶️, not 🌶, which some phones draw in black and white) */
  title = String(title).replace(BARE_FOOD, c => (String(from || '').includes(c + '\uFE0F') ? c + '\uFE0F' : c));
  const had = title.match(IN_NAME) || [], seen = new Set(had.map(bareEmoji)), more = [];
  for (const e of String(from || '').match(DRAWN) || []) {
    if (had.length + more.length >= EMOJI_MOST) break;
    if (LOUD.test(e) || seen.has(bareEmoji(e))) continue;
    seen.add(bareEmoji(e)); more.push(e);
  }
  return title + more.join('');
}
/* The food and drink drawn in a post (🍔, ☕, 🍩: three at most, each once, in the order they stand), with the mark that
   makes it a picture when it has one (🌶️). */
const FOOD_MARK = /[\u{1F32D}-\u{1F32F}\u{1F336}\u{1F33D}\u{1F345}-\u{1F37F}\u{1F950}-\u{1F96F}\u{1F9C0}-\u{1F9CB}\u{1FAD0}-\u{1FADB}☕]\uFE0F?/gu;
/* (what a name has already: its emoji, and a shop's food as tidy left it, 🌶 without that mark, so that the post's 🌶️ is
   not put after it again: 赤から🌶️ was 赤から🌶🌶️) */
const IN_NAME = new RegExp(`${EMOJI.source}|${FOOD_MARK.source}`, 'gu');
const BARE_FOOD = new RegExp(`${FOOD_MARK.source.replace(/\\uFE0F\?$/, '')}(?!\\uFE0F)`, 'gu');
const foodMarks = whole => [...new Set(String(whole || '').match(FOOD_MARK) || [])].slice(0, 3).join('');
function atShop(sentence, marks = '') {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  s = noDays(s);
  if (!s || ASKED.test(s) || UNSURE.test(s) || SOMEDAY.test(s)) return '';
  const m = SHOP_RE.exec(s);
  if (!m || !withWhom(m.groups.who)) return '';
  /* (what is over or wished, but 来た and 着いた: being there now) */
  const said = (m.groups.at || '').replace(/(?:ぞ|ぜ|よ|ね|わ|です|〜|~|ー|っ)+$/, '');
  if (said && !/^(?:来た|きた|着いた|ついた)$/.test(said) && (notToCome(said) || /たい|たかった|ない$/.test(said))) return '';
  return (m.groups.with || '') + m.groups.shop + marks;
}
/* What is eaten one after another, or at a shop (the owner asked for it, 2026-12-09, with a post 「ロウリーズ
   プライムリブの後、ケンタッキーで鶏肉」: 「これも食べる予定になる。イベントになるようにして。クリスマスシーズンは、
   ケンタッキーやステーキなど増える」). A sentence made of what is eaten, one after another (の後, のあと, 後に,
   からの, →), each a food (with what it is eaten with: ステーキとケーキ), a shop, or a shop and what is eaten there
   (ケンタッキーで鶏肉), is a plan named as written, at the minute of the post, an hour long; so is a shop and what is
   eaten there alone (スタバでコーヒー: the shop's name alone before), and either with eating after it (食べる, 食べに
   行く). A shop alone and a food alone are told as before (atShop, eating), and so is a shop with anything else
   (ドトールで作業中 is ドトール). Not in a post that says it was eaten, as a food: nor the shop alone then
   (ケンタッキーで鶏肉。美味しかった is none: tellsPlan). */
const A_SHOP = `(?<![\\p{Script=Katakana}ー])(?:${SHOPS})(?![\\p{Script=Katakana}ーA-Za-z0-9])`;
const FOOD_LIST = `${A_FOOD}(?:\\s*(?:と|&|\\+|、|,|・)\\s*${A_FOOD}){0,3}`;
/* (and what is eaten of a shop's, alone: 一風堂の赤丸新味, ケンタッキーの鶏肉; the owner, 2026-12-12: 「一風堂の赤からなど、イベントに入るようにして」) */
const SHOP_FOOD = `${A_SHOP}\\s*(?:で|にて|の)\\s*${FOOD_LIST}`;
const COURSE_PART = `(?:${SHOP_FOOD}|${A_SHOP}|${FOOD_LIST})`;
const COURSE_THEN = '\\s*(?:の?(?:後|あと)(?:で|に|は|から)?|からの|→|⇒)\\s*[、,]?\\s*';
const COURSE = new RegExp(`^((?:(?:朝|昼|お昼|夜|晩|夕方|深夜|〆)(?:は|の|に|も)?\\s*)?(?:${WITH})??(?:${COURSE_PART}(?:${COURSE_THEN}${COURSE_PART}){1,3}|${SHOP_FOOD})`
  + `(?:(?:を?(?:${ONE('食べる')}|${ONE('たべる')}|${EAT_NOW}))${SOUNDS}|${CHOSEN})?)(?:${IS}|ぞ|ぜ|よ|ね|わ)?[ー~〜っ]*$`, 'u');
const HAS_SHOP = new RegExp(A_SHOP, 'u');
function courses(sentence, marks = '') {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  s = noDays(s.replace(CALLING, ''));
  if (!s || ASKED.test(s) || UNSURE.test(s) || SOMEDAY.test(s)) return '';
  const m = COURSE.exec(s);
  return m && withWhom(m.groups.who) ? m[1] + (HAS_SHOP.test(m[1]) ? marks : '') : '';
}
/* The sentence, when it only names something to eat: the plan's name, or ''. (Those it is said to, みんな、 at its
   head, are no part of it: 「みんな、そろそろツナマヨでいくよ」 is ツナマヨ.) */
const CALLING = /^(?:みんな|皆さん|みなさん|皆様|みなさま|皆)(?:\s*[、,!]\s*|\s+|(?=そろそろ|今から|いまから|これから|とりあえず))/;
function eating(sentence) {
  let s = plainly(sentence);
  const r = REMARK.exec(s);
  if (r && onlyTest(r[1])) s = plainly(s.slice(0, r.index));
  const m = EATEN.exec(noDays(s.replace(CALLING, '')));
  return m && withWhom(m.groups.who) ? m[1] : '';
}
/* What stands beside a time: the plan's name, or ''. */
function beside(text) {
  let s = plainly(text), remark = '';
  const r = REMARK.exec(s);
  if (r) { s = plainly(s.slice(0, r.index)); remark = onlyTest(r[1]) ? '' : ` (${r[1]})`; }
  /* (the time goes, with the word of the part of the day before it and what joins it to the rest: 夜8時に集合 → 集合) */
  s = s.replace(PLAN_T, '\u0001').replace(/(?:(?:朝|昼|夕方|夜|晩|深夜|夜中|早朝)の?)?\s*\u0001\s*(?:頃|ごろ|くらい|ぐらい|過ぎ|すぎ|ちょうど)?\s*(?:から|より|には|に|は|~|-|→|、|,|:)?/g, ' ');
  s = bare(noDays(s.replace(/\s+/g, ' ').trim())).replace(/^(?:の(?=\S)|~|-|→|、|,|:)\s*/, '').replace(/(?:です|だよ|だ|ね|よ)$/, '').trim();
  return named(s) && !notToCome(s) && !ASKED.test(s) ? s + remark : '';
}
/* A stream said to be about to begin (the owner, 2026-12-03, with a post: 「こんな時間なんだけどちょっとだけ配信
   しようかな🥺」; 「配信するという内容の投稿も予定に入れて。ちょっとだけ配信とか題目つけて、推定時刻は、投稿した時間の
   3分後くらいにつけて」, 「今から配信、とかあれば、その投稿時刻でいい。少し配信しますなどあれば、３分後くらいに設定して」).
   With no time written and no other day named, a sentence whose last part ends in streaming (配信する, 配信します,
   配信しようかな, 歌枠やります, or 配信 alone with a word of now: 今から配信！) is a plan named by what comes
   up to the streaming word (ちょっとだけ配信), at the minute of the post when a word of now says it begins at
   once (今から, これから, このあと, まもなく), else three minutes after the post; not before the part of the
   day the words name (今夜 19時). It is a guess (「推測」). What leads into it is no part of it (こんな時間なんだ
   けど, 暇だから); a condition is (暇なら配信する: no plan), and so are what is over, unwanted or only wished
   (配信した, 配信しない, 配信したい: they end in no streaming word). */
/* (and as the owner's favourite writes them, 2026-12-12, with two real posts 「TikTokはいしんにしまつ」 and 「てぃっくとっくらいぶしてます」:
   「これも予定に入るようにして」: 配信 in hiragana, はいしん, and a live stream of TikTok's, TikTokライブ, てぃっくとっくらいぶ; TikTok alone is
   no stream, as a video is made there too) */
const STREAM = '生配信|ライブ配信|配信|はいしん|歌枠|雑談枠|ツイキャス|インスタライブ|インライ|SHOWROOM|ショールーム|ゲーム実況|TikTok\\s?(?:ライブ|らいぶ|LIVE)|(?:ティックトック|てぃっくとっく|ティクトク|てぃくとく)(?:ライブ|らいぶ)';
/* (配信にします: a stream chosen, TikTokはいしんにしまつ; しまつ, やりまつ, as します, やります are said in baby talk) */
const STREAM_END = new RegExp(`(${STREAM})を?((?:する|します|しまーす|しまつ|しよう|しよっ|しよ|やる|やります|やりまつ|やろう|やろっ|始める|始めます|はじめる|はじめます|開始(?:する|します)?|スタート(?:する|します)?|に(?:する|します|しまーす|しまつ|しよう|しよっ))(?:かな[ぁあー〜~]*)?)?[ぞぜよねわーぅぉぁっ〜~!！]*$`, 'iu');
const STREAM_NOW = /今から|いまから|これから|ただいまから|このあと|この後|まもなく|間もなく|もうすぐ|今すぐ|いますぐ/;
const STREAM_IF = /もし|[っいしんえけせてねべめれ]たら|だら|なら(?![ぶべびん])|れば|かも|たぶん|多分|おそらく/;
/* A stream going on now (the owner, 2026-12-03: 「配信中の投稿は投稿時間つけて予定に入れて」): 「○○ 配信中!!」,
   as the streaming sites write it when a stream is shared. Its time is the minute of the post. */
/* (and said as being done: 配信してます, てぃっくとっくらいぶしてます, as the owner's favourite writes it, 2026-12-12; a habit, 毎日配信してます,
   is no part of the post's plans: plansIn) */
const STREAM_LIVE = new RegExp(`(${STREAM})を?(?:中|してます|しています|してる|してまーす|してまつ|やってます|やってる|やってまーす)(?:です|だよ|でーす|なう|よ|ね)?[!！♪〜~ー]*$`, 'iu');
/* A post that thanks for a stream, or says it is over, is about a stream gone by (the owner, 2026-12-03:
   「配信ありがとうなど、感謝の言葉付けた投稿は終わった投稿なので、無視でいい」). */
const STREAM_OVER = /ありがと|有難う|感謝|おつかれ|お疲れ|乙でした|楽しかった|終わり|おわり|終了|おしまい|またね|来てくれ|見てくれ|聞いてくれ/;
const STREAM_DONE = /終わり|おわり|終了|おしまい/;
/* How long it is (15分だけ, 1時間, 2時間半: the end time), and how soon it begins (15分後に). */
const STREAM_FOR = /(\d{1,3})\s?分(?!後|前|から|まで)|(\d{1,2})\s?時間(半)?/, STREAM_AFTER = /(\d{1,3})\s?分後/;
/* (a name in brackets, or a long one, is the streamer's own: the streaming word is the name then) */
const streamName = (name, word) => (n => (!n || /[()（）【】[\]「」]/.test(n) || [...n].length > 12 ? word : n))(String(name || '').replace(/^\d{1,3}\s?分後(?:に|から)?\s*/, ''));
/* What is left at the head of a stream's name when the words before it were let go: a mark, or a は, の, も or に standing alone
   (…、は 配信). A word that begins with one is the name's own (the owner, 2027-01-02, with 「もーそろ配信するー」, named ーそろ配信:
   「最初の一文字欠けている。直しておいて。」; so were のんびり配信, もくもく配信, はりきって配信). */
const LEFT_OVER = /^(?:[、,]|(?:は(?!いしん)|の|も|に)(?=[\s、,]|$))[\s、,]*/;
function streamIn(sentence) {
  /* (今から配信ありがとう: a word of now says the stream is to come; the thanks after it is let go) */
  const whole = plainly(plainly(sentence).replace(/[、,\s]*(?:(?:ポイント|ギフト|コメント)?(?:も|を)?(?:ありがと[うー]*(?:ございます|ございました)?|感謝(?:です)?))$/, ''));
  if (!whole) return null;
  const live = STREAM_LIVE.exec(whole);
  if (live) return { title: streamName(whole.slice(0, live.index + live[1].length).replace(LEFT_OVER, '').trim(), live[1]), now: true, live: true };
  const now = STREAM_NOW.test(whole);
  /* (the part that ends in streaming: what leads into it, こんな時間なんだけど, 暇だから, and what follows it,
     から来てね, is let go) */
  const parts = whole.split(/けれども|けれど|けども|けど|だが|ですが|が、|ので|から/).map(x => x.trim()).filter(Boolean);
  const part = parts.filter(x => STREAM_END.test(noDays(x))).pop() || '';
  const s = noDays(part);
  const m = STREAM_END.exec(s);
  /* (こんな時間なんだけど asks nothing; 何時から配信しよう does) */
  if (!m || ASKED.test(whole.replace(/なん(?:だ|です)(?:けれども|けれど|けども|けど|が)/g, ' ')) || STREAM_IF.test(part) || (!m[2] && !now)) return null;
  const name = s.slice(0, m.index + m[1].length).replace(LEFT_OVER, '').trim();
  return { title: streamName(name, m[1]), now };
}
/* `day`: the day the post's words name ({ iso, until }), or nothing. → the plans, or []. */
function plansIn(lines, whole, postedAt, base, day) {
  const words = whole.replace(/[#@]\S+/g, ' ').replace(PICT, ' ').replace(/\s+/g, '');
  /* (a letter written over and over, うまあああああ, counts once) */
  if (BILL.test(whole)) return [];
  /* (a notice of a change is about an event announced before: lib/merge.mjs amended) */
  if (CALLED_OFF.test(whole) || PUT_OFF.test(whole) || CHANGED.test(whole)) return [];
  if ([...words.replace(/(.)\1{2,}/gu, '$1')].length > PLAN_MOST) {
    /* A post of many words tells a plan only by its first sentence, when that begins with setting out now (これより, これから, 今から:
       the owner, 2026-12-13, with 「これより、米国を訪問し、G20マイアミ・サミットに出席してまいります。」 at the head of a long post:
       「この内容も予定に入るようにして」); what follows it is not read. Its emoji are its line's (`lead`: extractEvents). */
    const at = lines.findIndex(l => l.trim()), lead = at < 0 ? '' : lines[at].split(/(?<=[。!?])/)[0].trim();
    return SETTING_OUT.test(lead) && [...lead].length <= PLAN_MOST ? plansIn([lead], lead, postedAt, base, day).map(p => ({ ...p, line: at, lead: true })) : [];
  }
  const event = SIGNAL.test(whole), now = NOW.test(whole);
  if (event && ANNOUNCING.test(whole) && !now) return [];
  /* The sentences that may tell a plan, in their order: not a line about tickets, not a row of tags. */
  const rows = lines.map(s => undate(noon(s))).filter(s => s.trim() && !selling(s) && !WARES.test(s) && !/^(?:\s*[#@]\S+)+\s*$/.test(s));
  /* (an emoji ends a sentence as a stop does, in the way such posts are written: 起きれた🔥レッスン頑張ってくるね) */
  const said = rows.flatMap(s => s.split(SENTENCE_END)).map(s => s.trim()).filter(s => s && (!NOT_NOW.test(s) || slippedSince(s) || weatherSince(s) || wearingSince(s)));
  const text = rows.join('\n');
  let plus = null;
  if (!day) for (const [re, n] of RELATIVE) if (re.test(text)) { plus = n; break; }
  /* (今度, 来週, 土曜: a day that is not told here) */
  if (!day && plus == null && SOMEDAY.test(text)) return [];
  const when = new Date(postedAt || Date.now()).getTime() + JST, posted = Math.floor((((when % DAY) + DAY) % DAY) / 60e3);
  const today = !day && !plus, first = day ? day.iso : addDays(base, plus || 0);
  const venue = venueOf(lines, '', false), out = [];
  /* (`line`: the number of the line a plan was told on, for its emoji: extractEvents) */
  const rowOf = x => lines.findIndex(l => undate(noon(l)).includes(x));
  const put = (date, start, title, guess, end = '', line = -1) => {
    const name = cut(title);
    if (out.length < PLANS_MOST && !out.some(p => p.date === date && p.start === start && p.title === name)) out.push({ date, until: (day && day.until) || '', open: '', start, ...(end ? { end } : {}), turn: '', title: name, auto: false, venue: venue.replace(/~/g, '〜'), pref: prefOfPlace(venue) || '', price: '', kind: '', plan: true, ...(guess ? { guess: true } : {}), line });
  };
  said.forEach((s, i) => {
    const t = planTime(s);
    if (!t || CLOCK_TALK.test(s) || UNSURE.test(s)) return;
    const p = partOf(s, text);
    let H = t.H, date = first;
    if (p && H >= p.pm[0] && H <= p.pm[1]) H += 12;
    const m = H * 60 + t.M;
    if (today && m < posted - 60) {
      /* 7時 written in the afternoon: 19時, when that is still to come. Else it is the day after. */
      if (H >= 1 && H <= 11 && !MORNING.test(s) && m + 720 >= posted - 60) H += 12;
      else if (plus == null) date = addDays(date, 1);
    }
    let title = beside(s);
    /* (the time on a line of its own: 「23:59 ⏎ 夜食」. What stands beside it then is the sentence after it, or before.) */
    if (!title && !plainly(s.replace(PLAN_T, ' ')).replace(/から|より|に|~|-|:/g, '').trim()) title = [said[i + 1], said[i - 1]].map(x => (x && !planTime(x) ? beside(x) : '')).find(Boolean) || '';
    /* (its end, when written: of the same half of the day as its start, 7時〜9時 in the evening is 19時〜21時;
       an end before the start is in the night after, 23時〜1時) */
    let to = '';
    if (t.to) {
      let E = t.to.H * 60 + t.to.M;
      const S = H * 60 + t.M;
      if (t.to.H < 12 && E <= S && E + 720 > S) E += 720;
      if (E % 1440 !== S % 1440) to = clock(Math.floor((E % 1440) / 60), pad(E % 60));
    }
    if (title) put(date, clock(H, pad(t.M)), title, false, to, rowOf(s));
  });
  /* No time written, today: a stream about to begin (above), at the minute of the post or three minutes on. */
  /* A word of now with it (今から配信ありがとう) says the stream is to come, thanks and all (the owner, the same
     day: 「今から配信ありがとうの場合、今から配信するということが分かるので、予定に入れて」); only a word that
     says it is over (終わり, 終了) still says it is gone by then. */
  let stream = !out.length && today ? said.map(streamIn).find(Boolean) : null;
  if (stream && (stream.now ? STREAM_DONE.test(whole) : STREAM_OVER.test(whole))) stream = null;
  if (stream) {
    const p = stream.live ? null : partOf(said.join(' '), text), soon = STREAM_AFTER.exec(text);
    let date = first, m = Math.max(posted + (soon && !stream.live ? Number(soon[1]) : stream.now ? 0 : 3), notBefore(p, posted));
    if (m >= 1440) { date = addDays(date, 1); m -= 1440; }
    /* (15分だけ, 1時間: the end) */
    const f = STREAM_FOR.exec(text.replace(STREAM_AFTER, ' ')), long = f ? (f[1] ? Number(f[1]) : Number(f[2]) * 60 + (f[3] ? 30 : 0)) : 0;
    const e = long > 0 && long < 1440 ? (m + long) % 1440 : -1;
    put(date, clock(Math.floor(m / 60), pad(m % 60)), stream.title, true, e < 0 ? '' : clock(Math.floor(e / 60), pad(e % 60)), rowOf(said.find(x => streamIn(x))));
  }
  /* No time written: the first sentence that tells a plan. (Not in a post that names an event and says no "now".)
     A sentence that only names something to eat is one too (above), unless the post says it was eaten. */
  /* (a lesson or a rehearsal is told in a post that names an event too: ライブのリハがんばる; so is a reply) */
  const fed = EATEN_ALREADY.test(text), told = tellsPlan(fed, foodMarks(whole));
  /* (a greeting is a plan of its own, beside the others: greetingIn; its sentence tells nothing more) */
  /* (being full and being hungry are so now: they tell nothing of another day. Being hungry comes after every
     other plan of the post: 「お腹すいた。カップ麺食べる」 is カップ麺食べる) */
  /* (and so is being at something now, said so: ライブ会場なう) */
  const tells = say => x => !greeting(x) && (!event || now ? say(x) : practicing(x) || replying(x) || goingOn(x) || wearing(x)) && (today || !(full(x) || hungry(x) || slipped(x) || goingOn(x) || wearing(x)));
  const s = !out.length ? said.find(tells(tellsPlan(fed, foodMarks(whole), false))) || said.find(tells(told)) : '';
  if (s) {
    /* (eating now, もぐもぐタイム, being full and being hungry: at the minute of the post, whatever part of the day; 朝練 names no part of the day) */
    const p = (!fed && eatingNow(s)) || full(s) || hungry(s) || slipped(s) || goingOn(s) || wearing(s) ? null : partOf(practicing(s) ? s.replace(practicing(s), ' ') : s, text);
    let start = '';
    /* The minute of the post; not before the part of the day named. */
    if (today) { const m = Math.max(posted, notBefore(p, posted)); start = clock(Math.floor(m / 60), pad(m % 60)); }
    else if (p) start = clock(p.at, '00');
    put(first, start, told(s), !!start, '', rowOf(s));
  }
  /* (the second and the later ones of a post are told apart: lib/merge.mjs editKey) */
  return out.map((p, n) => (n ? { ...p, n } : p));
}

/* The events a post announces. `postedAt` is when it was posted (ISO time or Date). `plans`: and, when
   it announces none, the plan it tells in passing (above). */
export const announcedIn = (raw, postedAt) => extractEvents(raw, postedAt, false);
/* (and a greeting of the morning or of the night, said in a post that announces nothing: a plan of its
   own, after the others, so that their keys stay as they were: greetingIn) */
/* A greeting and a plan of the same post at the same minute are one plan, named by both, the greeting
   first, with what was written between them (the owner, 2026-12-03, with 「おはよう！れっすんいってきます٩(`•ω•´)۶」:
   「おはよう！レッスンでまとめて一つの予定でいい。挨拶の中に予定あれば、挨拶つけて、予定つけて」). A plan at
   another time (おはよう！19時から配信します) stands by itself, and so does the greeting. */
/* A plan's name carries the post's emoji (withEmoji); of a post that tells several, each plan the emoji of
   its own line. An announcement's name carries none. */
export function extractEvents(raw, postedAt, plans = true) {
  const first = eventsIn(raw, postedAt, plans);
  if (!plans || first.some(e => !e.plan)) return first.map(({ line, lead, ...e }) => e);
  /* (plans are read with the entertainers' names as signs: PEOPLE) */
  const { text, back } = masked(raw), out = text === raw ? first : eventsIn(text, postedAt, plans);
  if (out.some(e => !e.plan)) return first.map(({ line, lead, ...e }) => e);
  /* (from the words as they were written: tidy takes away what an emoji is made of, ☀️ and 🙂‍↕️) */
  const drawn = list => {
    const whole = text.replace(/\r\n?/g, '\n'), rows = whole.split('\n');
    return list.map(({ line, lead, ...e }) => (e.plan ? { ...e, title: withEmoji(back(e.title), (list.length > 1 || lead) && line >= 0 ? rows[line] : whole) } : e));
  };
  const g = greetingIn(text, postedAt);
  if (!g) return drawn(out.length || !facesOnly(raw) ? out : [atPost(postedAt)]);
  /* (a plan of another time on the greeting's line: the greeting is named by itself, 「おはよう！19時から配信します」) */
  const { greeting: said, told, joint, short, ...named } = g, greet = out.some(e => e.line === named.line) ? { ...named, title: short } : named;
  /* (a greeting's plan is marked `greet`: its time, the minute of the post, has no word under it on the row,
     not 「推測」: the owner, 2026-12-04, 「おはようなどの挨拶の投稿は、時刻のところ、推測と書かないで。何も記載なしでいい」) */
  const with_ = told ? -1 : out.findIndex(e => e.date === greet.date && e.start === greet.start);
  if (with_ >= 0) return drawn(out.map((e, i) => (i === with_ ? { ...e, title: cut(said + joint + e.title), greet: true } : e)));
  const twice = out.findIndex(e => e.date === greet.date && e.start === greet.start && e.title === greet.title);
  if (twice >= 0) return drawn(out.map((e, i) => (i === twice ? { ...e, greet: true } : e)));
  return drawn([...out, out.length ? { ...greet, greet: true, n: out.length } : { ...greet, greet: true }]);
}
function eventsIn(raw, postedAt, plans) {
  const base = jstDay(postedAt || Date.now());
  const whole = tidy(raw).replace(/https?:\/\/\S+/g, ' ');
  const lines = whole.split('\n').map(s => s.replace(/\s+/g, ' ').trim());
  const rows = lines.map((s, i) => {
    const dates = datesIn(s, base);
    const first = dates[0];
    const lead = first ? s.slice(0, first.i).replace(/(?:日\s?時|日\s?程|開催日|公演日|date|when)\s*[:/|▶→>]?/i, '') : '';
    /* 【大阪】12/5(土) Zepp Namba, ■東京公演 12/5(土) …: the place a line of a list begins with. */
    const tag = bare(lead.replace(/[【\[<(]([^】\]>)]{1,12})[】\]>)]/g, ' $1 '));
    const placed = !!tag && (placeWord(tag) || /^(?:\S{1,8}公演|day\s?\d+|\d+日目|初日|千秋楽|vol\.?\s?\d+)$/i.test(tag));
    const after = first ? s.slice(dates[dates.length - 1].end).replace(/^\s*[:/|▶→>・~-]\s*/, '').trim() : '';
    return {
      i, s, dates,
      head: !!first && (!/[\p{L}\p{N}]/u.test(lead) || placed),
      rest: after, city: placed ? tag : '',
      /* only a day and its hours on the line: 11月14日(土)12:00〜11月23日(月祝)23:59 */
      alone: !!first && !/[\p{L}]/u.test(undate(s).replace(/[月火水木金土日祝]/g, '')),
      sale: (selling(s) || (!!first && /~\s*$/.test(s.slice(0, first.i)))) && !/開場|開演|open|start|出番/i.test(s),
      retro: RETRO.test(s),
    };
  });
  /* 【最速先行】 ⏎ 11月14日(土)12:00〜11月23日(月祝)23:59: the heading above says what the days are for. */
  rows.forEach((r, i) => {
    if (!r.alone || r.sale) return;
    let j = i - 1;
    while (j >= 0 && !rows[j].s) j--;
    const up = j >= 0 ? rows[j].s.replace(PICT, '').trim() : '';
    if (up && !rows[j].dates.length && selling(up) && !/開場|開演|出番/.test(up) && (/^[【\[<][^】\]>]*[】\]>]$/.test(up) || /(?:期間|(?:受付|申込|販売|応募|予約|先行)スケジュール)\s*:?$/.test(up))) r.sale = true;
  });
  /* 本日11月29日(日)12:00より ⏎ 一般発売がスタート: the sentence goes on in the next line. */
  rows.forEach((r, i) => { if (r.dates.length && !r.sale && /^(?:\s*\d{1,2}\s?(?::|時)\s?\d{0,2}\s?分?)?\s*(?:より|から|~|-)?\s*$/.test(r.rest) && /より|から|~|-/.test(r.rest) && rows[i + 1] && selling(rows[i + 1].s)) r.sale = true; });
  /* A broadcast or a magazine, with no doors and no hall named: nothing to go to. */
  if (MEDIA.test(whole) && !/開場|開演|(?<![a-z])open(?![a-z])|会\s?場\s*[:/]|📍/i.test(whole)) return [];
  /* A shop's campaign (buy and win) with no doors and no hall named. */
  if (/キャンペーン|プレゼント企画|抽選で\d|フォロー\s?&\s?(?:リポスト|rt)/i.test(whole) && !/開場|開演|(?<![a-z])open(?![a-z])|会\s?場\s*[:/]|📍/i.test(whole)) return [];
  /* A bulletin of several events in several rooms on one day: which time goes with which is not sure. */
  const rooms = new Set(lines.map(s => (/^[^\p{L}\p{N}]{0,4}会\s?場\s*[:/]\s*(\S.*)$/u.exec(s) || [])[1]).filter(Boolean).map(v => v.replace(/\s+/g, '')));
  const bulletin = rooms.size >= 2;
  const ahead = d => (d.until || d.iso) >= base;
  const out = [];
  const push = e => { if (e && !out.some(o => o.date === e.date && o.venue === e.venue && o.title === e.title)) out.push(e); };
  const plan = day => { if (plans) for (const p of plansIn(lines, whole, postedAt, base, day)) push(p); };

  /* A list of days: two or more lines that begin with a day still to come. */
  const heads = rows.filter(r => r.head && !r.sale && r.dates.some(ahead));
  if (new Set(heads.flatMap(r => r.dates.filter(ahead).map(d => d.iso))).size >= 2 && heads.length >= 2) {
    const breaks = rows.filter(r => r.head).map(r => r.i);
    /* ■東京公演 ⏎ 12/5(土) …: a heading right above a day belongs to that day, not to the day before it. */
    const above = i => (i > 0 && rows[i - 1].s && !rows[i - 1].dates.length && (/^[■◆●▼▶◎◇□★☆<【\[]/.test(rows[i - 1].s) || /公演\s*$/.test(rows[i - 1].s)) ? i - 1 : -1);
    const taken = new Set(breaks.map(above).filter(i => i >= 0));
    /* <SAMPLE LIVE TOUR 2027>: the name over a list names the days that have none of their own. */
    const top = lines.slice(0, heads[0].i).join('\n');
    const over = markedTitle(top, '');
    /* ミュージカル『…』 over the list says what kind every day of it is. */
    const overKind = kindOf(top);
    for (const r of heads) {
      const next = breaks.find(i => i > r.i) ?? rows.length;
      /* A day with its place on the same line is whole: what comes after the next empty line is not its. */
      const gap = r.rest ? rows.findIndex(x => x.i > r.i && !x.s) : -1;
      const end = Math.min(next, r.i + 6, gap > 0 ? gap : Infinity);
      const under = rows.slice(r.i + 1, end).filter(x => x.s && !taken.has(x.i) && !/^(?:\s*#\S+)+$/.test(x.s)).map(x => x.s);
      const block = [lines[r.i], ...(above(r.i) >= 0 ? [lines[above(r.i)]] : []), ...under];
      for (const d of r.dates.filter(ahead)) {
        const e = build(d, block, 0, r.rest, true, whole, r.city ? { hall: r.rest, city: r.city } : {});
        if (e && e.auto && over) { e.title = over; e.auto = false; }
        if (e && overKind && (!e.kind || e.kind === 'ライブ' || e.kind === 'イベント')) e.kind = overKind;
        push(e);
      }
    }
    return out;
  }

  /* One announcement: the first day that is not a ticket day and not a day already thanked for. */
  const main = rows.find(r => !r.sale && !r.retro && r.dates.some(ahead)) || rows.find(r => !r.sale && r.dates.some(ahead));
  if (main && bulletin) return out;
  if (main) {
    const today = main.dates.filter(ahead).every(d => d.iso === base && !d.until);
    if (today && RETRO.test(whole)) return out;
    /* 12/5.12は『…』vol.2 @ サンプルベース / vol.3 @ サンプルホール: as many places as days on the line,
       each day has its own, in their order (seen on a real post). */
    const days = main.dates.filter(ahead);
    const places = main.dates.length >= 2 ? [...main.rest.matchAll(/(?<=^|[\s(」』】)\]])@\s+(\S[^\n@]{1,40})|@([^\x00-\x7F\s][^\n@]{1,40})/g)].map(m => cleanVenue(m[1] || m[2])) : [];
    const each = places.length === main.dates.length && places.every(Boolean);
    for (const d of days) {
      const e = build(d, lines, main.i, main.rest, false, whole);
      if (e && each) { e.venue = places[main.dates.indexOf(d)].replace(/~/g, '〜'); e.pref = prefOfPlace(e.venue) || ''; }
      push(e);
    }
    /* (12/5 10時 歯医者: a day and a plan, and nothing of an event) */
    if (!out.length && !RETRO.test(whole)) plan(days[0]);
    return out;
  }
  if (rows.some(r => r.dates.length)) return out;

  /* No day written: 本日, 明日, 明後日 count from the day of the post, when a time or a place stands with them. */
  if (RETRO.test(whole)) return out;
  for (const [re, plus] of RELATIVE) {
    const i = lines.findIndex(s => re.test(s));
    if (i < 0) continue;
    if (selling(lines[i])) break;
    const e = build({ iso: addDays(base, plus) }, lines, i, lines[i].replace(re, ' ').replace(/^\s*(?:は|の|も)\s?/, ''), false, whole);
    if (e && (e.open || e.start || e.turn || e.venue) && SIGNAL.test(whole)) push(e);
    break;
  }
  if (!out.length) plan(null);
  return out;
}

/* A notice about an event that was announced before (the owner asked for it, 2026-12-02: 「変更の
   お知らせなどあれば、その投稿から対応させて修正かけて」): that something of it changed, that it is put
   off, that it is called off. Which event it is about is not told here (lib/merge.mjs amended: the post
   it quotes or answers, or the day it names).
   → null, or { kind: 'cancel' | 'postpone' | 'change', days (the days it names), to (the day the event
   is moved to, or ''), open, start, turn (the times it gives with their words), venue (the place it is
   moved to) }. Only what is said is taken: a time with no word is none, and a day on a line about
   tickets is none. */
const CALLED_OFF = /中止|開催を?見送|開催見合わせ/, MAYBE_OFF = /中止(?:の可能性|となる(?:場合|可能性)|になる(?:場合|可能性)|する(?:場合|可能性)|の場合)/;
const PUT_OFF = /延期/, CHANGED = /変更|訂正|正しくは|誤りが|誤って|誤った|修正|振替/;
export function noticeIn(raw, postedAt) {
  const base = jstDay(postedAt || Date.now());
  const whole = tidy(raw).replace(/https?:\/\/\S+/g, ' ');
  const kind = CALLED_OFF.test(whole) && !MAYBE_OFF.test(whole) ? 'cancel' : PUT_OFF.test(whole) ? 'postpone' : CHANGED.test(whole) ? 'change' : '';
  if (!kind) return null;
  const lines = whole.split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(s => s && !selling(s));
  const days = [];
  let to = '';
  for (const s of lines) for (const d of datesIn(s, base)) {
    days.push(d.iso);
    /* 正しくは11/30, 振替公演:12/20(日), 12/5(土) → 12/20(日); 12/20(日)に延期, 12/20へ変更 */
    if (/(?:正しくは|変更後|振替(?:公演|日程|日)?|延期(?:日程|後)|→|⇒|➡)\s*[:は]?\s*$/.test(s.slice(0, d.i)) || /^\s*(?:に|へ)\s?(?:変更|延期|振替)/.test(s.slice(d.end))) to = d.iso;
  }
  const times = timesIn(lines.join('\n'), false);
  const moved = /会\s?場(?:が|は|を)?\s*[:→]?\s*(\S.{1,40}?)\s?(?:に|へ)\s?変更/.exec(lines.join('\n'));
  return { kind, days: [...new Set(days)], to, open: times.open, start: times.start, turn: times.turn, venue: moved ? cleanVenue(moved[1]) : '' };
}

/* The kind of event a text names (ワンマンライブ, 生誕祭 …), or ''. */
export const kindIn = raw => kindOf(tidy(raw));

/* Does a post talk about an event or a schedule at all (whether or not a day could be read from its
   words)? Its picture is worth reading then. A post that only looks back, or is about a broadcast, is not. */
export function hinted(raw) {
  const t = tidy(raw).replace(/https?:\/\/\S+/g, ' ');
  if (MEDIA.test(t) && !/開場|開演|会\s?場\s*[:/]|📍/.test(t)) return false;
  if (RETRO.test(t) && !/次回|次は|明日|来週|今後|スケジュール|予定/.test(t)) return false;
  return SIGNAL.test(t) || /スケジュール|schedule|予定|タイテ|タイムテーブル|time\s?table|告知|解禁|お知らせ|詳細|フライヤー|日程|\d{1,2}月/i.test(t);
}
/* How much a post's picture is worth reading: 2 when the post talks about an event or a schedule, 1 when
   it says next to nothing in words (a flyer posted with "お知らせ", "test", a hashtag: the picture is
   the message), 0 when it tells of other things, looks back, or is about a broadcast. */
export function pictureWorth(raw) {
  if (hinted(raw)) return 2;
  const t = tidy(raw).replace(/https?:\/\/\S+/g, ' ');
  if (RETRO.test(t) || MEDIA.test(t)) return 0;
  const words = t.replace(/[#@]\S+/g, ' ').replace(PICT, ' ').replace(/[^\p{L}\p{N}]/gu, '');
  return [...words].length <= 24 ? 1 : 0;
}
/* A name given by a label, as it stands in a post or in a picture's words: イベント: …, タイトル: …, 公演名: … */
export function labelledName(raw) {
  for (const s of tidy(raw).split('\n')) {
    const m = /^[^\p{L}\p{N}]{0,4}(?:イベント名?|タイトル|公演名|催し物?|title|event)\s*:\s*(\S.*)$/iu.exec(s.trim());
    const t = m ? cleanTitle(m[1]).replace(/[!。]+$/, '').trim() : '';
    if (t && usable(t) && !dated(t) && [...t].length <= 44) return t;
  }
  return '';
}
/* The name a post gives its event in quotes or brackets, or ''. */
export const markedName = raw => markedTitle(tidy(raw).replace(/https?:\/\/\S+/g, ' '), '');
/* The name a post gives its event in its own words (in quotes, in brackets, or its first line), or ''. */
export function nameIn(raw) {
  const lines = tidy(raw).replace(/https?:\/\/\S+/g, ' ').split('\n').map(s => s.replace(/\s+/g, ' ').trim());
  const marked = markedTitle(lines.join('\n'), '');
  if (marked) return marked;
  for (const s of lines.slice(0, 3)) {
    if (!s || TALK.test(s) || selling(s) || dated(s) || /^(?:\s*[#@]\S+)+\s*$/.test(s)) continue;
    const t = cleanTitle(s).replace(/[!。]+$/, '').trim();
    if (usable(t) && [...t].length <= 44) return t;
  }
  return '';
}

/* Words to look a post up by: its hashtags, without the sign. */
/* The post's words, whole, as the memo of its events keeps them: its links written out in full (so that
   they can be followed), the link to its own pictures left out. X lets some accounts write thousands of
   letters: such a post is cut at a thousand, so that a hundred accounts still fit in the browser's store. */
export const MEMO_MOST = 1000;
export function wholeText(text, urls) {
  let t = String(text || '');
  for (const u of urls || []) {
    if (!u) continue;
    const own = /^pic\./i.test(u.shown || '') || /^https?:\/\/(?:pbs|video)\.twimg\.com\//i.test(u.full || '');
    const full = /^https:\/\/[^\s"'<>]+$/i.test(String(u.full || '')) ? String(u.full) : '';
    if (u.short) t = t.split(u.short).join(own ? '' : full || u.shown || '');
    if (own && u.full) t = t.split(u.full).join('');
  }
  t = t.replace(/https?:\/\/t\.co\/\S+/g, '').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return [...t].length > MEMO_MOST ? [...t].slice(0, MEMO_MOST - 1).join('') + '…' : t;
}
/* What a post carries beside its words, for the marks in its event's box (the owner, 2026-12-31: 「xの投稿に写真や動画、リンクあれば、
   写真 とかタブの中につけて」): 'photo' (its pictures), 'video' (a video or a moving picture), 'link' (a link written in it, to
   anywhere but X itself: a post it quotes, its own pictures and X's short links are none). → [] or some of the three, in that order. */
export const CARRIED = ['photo', 'video', 'link'];
const NOT_A_LINK = /^(?:(?:www\.|mobile\.)?(?:x|twitter)\.com|t\.co|pic\.(?:x|twitter)\.com|(?:pbs|video)\.twimg\.com)(?:[/:?#]|$)/i;
export function carried(post) {
  const p = post || {}, has = [];
  if ((p.pics || []).length) has.push('photo');
  if (p.video || p.cut) has.push('video');
  if ((p.urls || []).some(u => u && /^https:\/\/[^\s"'<>]+$/i.test(String(u.full || '')) && !NOT_A_LINK.test(String(u.full).slice(8)) && !/^pic\./i.test(u.shown || ''))) has.push('link');
  return has;
}
export const tagsOf = raw => [...new Set((tidy(raw).match(/#[^\s#@、。!?()「」]{2,30}/g) || []).map(t => t.slice(1)))].slice(0, 6);
