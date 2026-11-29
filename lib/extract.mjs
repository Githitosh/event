/* extract.mjs: the events a post announces, read from its words.

   No network and no outside service: only the words of the post and the time it was posted.
   A post is an announcement when it names a day and, with it, a time (OPEN / START / 開場 / 開演 / 出番),
   a place, or a word for an event (ライブ, 公演, 出演 …). What is not sure is left empty; a post that only
   looks back on a day that has passed gives nothing.

     extractEvents(text, postedAt) → [{ date, open, start, turn, title, venue, pref, price, kind, auto }]
       date   'YYYY-MM-DD' in Japan time
       open / start / turn   'HH:MM' or ''   (doors, start, this act's own time)
       auto   true when the title was not written in the post and is only the kind of event */
import { prefOf, venueIn } from './places.mjs';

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
  { re: new RegExp(`(?<![\\d/.:])(\\d{1,2})/(\\d{1,2})(?![\\d/:])${WDAY}`, 'gi'), m: 1, d: 2, w: 3 },
  { re: new RegExp(`(?<![\\d.:/])(\\d{1,2})\\.(\\d{1,2})(?![\\d.:/])${WDAY}`, 'gi'), m: 1, d: 2, w: 3, needW: true },
];
/* 12/5(土)・6(日): a second day of the same month. */
const CONT = new RegExp(`^\\s?(?:[・&,、~-]|と|and)\\s?(\\d{1,2})日?\\s?[(\\[【]\\s?(${WJ}|${WE})[a-z]*\\.?(?:曜日?)?(?:\\s?[・/,]?\\s?(?:祝日?|休日?))?\\s?[)\\]】]`, 'i');
const RELATIVE = [[/明後日|あさって/, 2], [/明日|あした/, 1], [/本日|今日|今夜|今晩|このあと|この後/, 0]];

/* A day that is about tickets or goods going on sale, not the event. */
const SALE = /発売|販売|受付|受注|予約開始|予約スタート|申込|申し込み|応募|募集|エントリー|締切|締め切|〆切|期限|抽選|当落|先行|解禁|配信開始|リリース(?!イベ)|公開|まで(?:に|です|受付)?|入金|発送|お届け/;
/* A broadcast or a magazine is not an event to go to. */
const MEDIA = /メディア情報|📻|📺|ラジオ|radiko|放送|オンエア|番組|テレビ|TVer|地上波|雑誌|掲載|表紙|誌面/i;
/* Words of a notice about an event (deadlines, sales), not its name. */
const NOTICE = /まで|受付|申し?込|応募|募集|発売|販売|予約|解禁|決定|お知らせ|情報|告知|拡散|リマインド|締切|〆切|間近|まもなく|開催中|スタート|本日|明日|今夜|このあと|この後/;
/* Looking back on a day that is over. */
const RETRO = /ありがとうございました|ありがとうございましたー|ありがとうでした|でした[!。♪✨\s]|終演(?:しました|いたしました|です)|終了しました|無事に?終|お疲れ様でした|おつかれさまでした|楽しかった|レポ|振り返/;
const SIGNAL = /ライブ|live|公演|出演|イベント|対バン|ワンマン|ツーマン|生誕|フェス|fes(?![a-z])|リリイベ|特典会|ステージ|開催|会場|開場|開演|出番|チケット|ticket|予約|定期|主催|お披露目|デビュー|卒業|周年|ツアー|tour/i;
const KINDS = [
  ['ワンマンライブ', /ワンマン|単独公演|one\s?man/i],
  ['生誕祭', /生誕/],
  ['定期公演', /定期公演|定期ライブ/],
  ['リリースイベント', /リリイベ|リリースイベント|インストア/],
  ['フェス', /フェス|fes(?:tival)?(?![a-z])|サーキット/i],
  ['対バン', /対バン|ツーマン|スリーマン|[2-4２-４]マン/],
  ['主催ライブ', /主催/],
  ['ツアー', /ツアー|tour(?![a-z])/i],
  ['ライブ', /ライブ|live|公演/i],
  ['イベント', /イベント|event/i],
];
/* Words in brackets or on a line of their own that are a heading, not the event's name. */
const GENERIC = /^(?:(?:\d{1,2}月の?)?(?:出演|ライブ|イベント|live|event)?(?:情報|決定|解禁|告知|のお知らせ|お知らせ|スケジュール|予定|詳細|追加)*|news|schedule|information|info|拡散希望|拡散|rt希望|本日|今日|明日|明後日|今夜|今週|今週末|来週|来月|今月|リマインド|(?:本日|今日|明日|今夜)?(?:まで|締切|〆切|最終日|開催|発売|解禁)|より|から|にて|まもなく|開催中|チケット(?:情報|発売中|予約|販売中)?|ticket|sold\s?out|完売|発売中|予約受付中|受付中|詳細|タイムテーブル|タイテ|tt|time\s?table|物販|特典会|重大発表|開催決定|出演決定|追加出演|決定|日時|日程|会場|場所|時間|料金|出演者?|出番|open|start|date|place|venue|act|live|pr|注意事項|お願い|ご案内|ありがとう)[!\s]*$/i;

/* A line that talks to the reader is not the name of an event. */
const TALK_RE = /(?:です|ます|ました|ません|ください|下さい|してね|来てね|きてね|お願い|よろしく|お待ち|しよう|だよ|ですよ|かな|ましょう|たい|ってね|なく|ように)[!?。~♪w\s]*$|予約|リプ|DM|取り?置き|詳細|こちら|↓|▼|※/;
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
    if (more && Number(more[1]) > f.d) {
      const end = f.end + more[0].length;
      out.push({ i: f.end, end, y: f.y, m: f.m, d: Number(more[1]), w: DOW[more[2].toLowerCase()] });
    }
  }
  for (const f of out) f.iso = resolve(f.y, f.m, f.d, f.w, base);
  return out.filter(f => f.iso);
}

const T = '(\\d{1,2})\\s?(?::|時)\\s?(\\d{2}|半)?\\s?分?';
const CLOCK = /\d{1,2}\s?(?::|時)\s?(?:\d{2}|半)?\s?分?\s?(?:~|-)?/g;
const clock = (h, mm) => {
  const H = Number(h), M = mm === '半' ? 30 : Number(mm || 0);
  return H <= 29 && M <= 59 ? `${pad(H)}:${pad(M)}` : '';
};
const OPEN_W = '(?:open|開場|(?<![a-z])op(?![a-z]))';
const START_W = '(?:start|開演|スタート|開始|(?<![a-z])st(?![a-z]))';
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
  stage: new RegExp(`(?:(?<![a-z])live|ライブ|ステージ|(?<![a-z])stage|🎤)\\s*(?:時間)?\\s*:\\s*${T}`, 'iu'),
  bare: new RegExp(`(?<!\\d)(?<!\\d:)${T}\\s?(?:~|-|から|より)`, 'i'),
};
function timesIn(text) {
  const out = { open: '', start: '', turn: '' };
  let m = RE.both.exec(text);
  if (m) { out.open = clock(m[1], m[2]); out.start = clock(m[3], m[4]); }
  if (!out.open && (m = RE.open.exec(text))) out.open = clock(m[1], m[2]);
  if (!out.open && (m = RE.openAfter.exec(text))) out.open = clock(m[1], m[2]);
  if (!out.start && (m = RE.start.exec(text))) out.start = clock(m[1], m[2]);
  if (!out.start && (m = RE.startAfter.exec(text))) out.start = clock(m[1], m[2]);
  if ((m = RE.turn.exec(text)) || (m = RE.stage.exec(text))) out.turn = clock(m[1], m[2]);
  if (!out.open && !out.start && !out.turn && (m = RE.bare.exec(text))) out.start = clock(m[1], m[2]);
  return out;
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
  v = v.replace(/\s*\d{1,2}\s?(?::|時)\s?\d{0,2}.*$/, '');
  v = v.replace(/\s*(?:にて|で開催|で行われ|でお待ち|で会い|にお越し|まで|です|!|。|\/\/).*$/, '');
  v = v.replace(/\s+[#@]\S.*$/, '').replace(/\s*[(\[【][^)\]】]{0,3}$/, '');
  v = bare(v);
  if (v.length > 30) v = bare(v.replace(/\s*\([^()]*\)$/, ''));
  if (v.length < 2 || v.length > 60) return '';
  if (/^[#@]/.test(v) || /^[\d\s:~\-/]+$/.test(v) || GENERIC.test(v)) return '';
  return v;
}
function venueOf(lines, dateRest, listed) {
  for (const s of lines) {
    const m = /^[^\p{L}\p{N}]{0,4}(?:会\s?場|場\s?所|開催場所|開催地|venue|place)\s*(?:は|[:/|▶→>・])?\s*(\S.*)$/iu.exec(s)
      || /^\s*(?:📍|🏠|🏟|🏢|🗺|🚩|⛳|🏛)\s*(\S.*)$/u.exec(s);
    const v = m && cleanVenue(m[1]);
    if (v) return v;
  }
  for (const s of [dateRest, ...lines]) {
    /* "@ 新宿BLAZE", "at Zepp Shinjuku", "＠渋谷〇〇": an at-sign with a space or a Japanese name after it
       is a place; "@name" in plain letters is an account. */
    const m = /(?:^|[\s(])(?:@|at)\s+(\S[^\n@]{1,40})/i.exec(s) || /@([^\x00-\x7F\s][^\n@]{1,40})/.exec(s);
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
    const v = m && !/^[@#]/.test(m[1]) && cleanVenue(m[1]);
    if (v && !datesIn(v, '2000-01-01').length) return v;
  }
  /* In a list of days, what stands after the day is the place when it names a district. */
  if (listed && dateRest) {
    const v = cleanVenue(dateRest);
    if (v && prefOf(v)) return v;
  }
  return '';
}

function cleanTitle(s) {
  let t = String(s || '').replace(PICT, ' ').replace(/#(?=\S)/g, '').replace(/【([^】\n]{1,12})】/g, (m, x) => (GENERIC.test(x.trim()) || NOTICE.test(x) ? ' ' : ` ${x} `));
  t = t.replace(/^\s*(?:本日は?|今日は?|明日は?|今夜は?|今週末は?|次回は?)[、\s]*/, '');
  t = bare(t);
  if (t.length > 60) t = t.slice(0, 59).trimEnd() + '…';
  return t;
}
const usable = t => t.length >= 2 && !GENERIC.test(t) && /[\p{L}\p{N}]/u.test(t) && !/^[\d\s:~\-/.()月日火水木金土年]+$/.test(t);
/* A word that only says where (名古屋, 大阪, 札幌): not the name of an event. */
const placeWord = s => s.length <= 6 && !/[A-Za-z0-9]/.test(s) && !!prefOf(s);
/* What stands after the day on its line, without the place and the times. */
const strip = (rest, venue) => {
  let t = String(rest || '');
  if (venue) t = t.replace(venue, ' ').replace(/(?:@|(?<![a-z])at)\s*(?=\s|$)/i, ' ');
  return t.replace(CLOCK, ' ').replace(/\s+/g, ' ').trim();
};
function titleOf(lines, at, dateRest, venue, listed) {
  const text = lines.join('\n');
  const marks = [[/『([^』\n]{2,60})』/g, false], [/「([^」\n]{3,60})」/g, false], [/【([^】\n]{2,60})】/g, true], [/[◤\\]+\s?([^◢/\n]{2,60}?)\s?[◢/]/g, true]];
  for (const [re, loose] of marks) {
    for (const m of text.matchAll(re)) {
      const t = cleanTitle(m[1]);
      if (loose && NOTICE.test(t)) continue;
      /* 「SE〜1曲目」まで: words quoted inside a sentence are not the name. */
      if (/^\s?(?:まで|から|より|を|が|は|も|や|って|という|など)/.test(text.slice(m.index + m[0].length))) continue;
      if (usable(t) && !datesIn(t, '2000-01-01').length && t !== venue) return t;
    }
  }
  const plain = s => {
    if (!s || /^(?:[^\p{L}\p{N}]*)(?:会\s?場|場\s?所|日時|日程|時間|料金|チケット|ticket|open|start|開場|開演|出番|出演者?|adv|door|前売|当日|予約|詳細|配信|物販|特典会|📍|🎫|🎟|🕐|⏰|💰)/iu.test(s)) return '';
    if (/^(?:\s*[#@]\S+)+\s*$/.test(s) || /無料|[¥円]|ドリンク|\+\s?1\s?d|別途/i.test(s)) return '';
    let t = cleanTitle(s.replace(/\s*(?:に|へ)?(?:出演|参加)(?:します|させていただきます|決定|が決定).*$/, '').replace(/(?:のお知らせ|開催決定|決定しました).*$/, ''));
    t = t.replace(/[!。]+$/, '').trim();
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
  /* What stands after the day on its line; the line above the day; the lines under it (a name, not a
     sentence); and last a heading above (… のお知らせ, … 決定). */
  const own = plain(strip(dateRest, venue));
  if (own) return own;
  const heading = s => /お知らせ|決定|解禁|情報|告知|発表|スケジュール/.test(s);
  const above = [], below = [];
  /* A line about applying or paying is not the name; a tag such as 【本日まで】 in front of a name is only dropped. */
  const name = s => s && !TALK.test(s) && !SALE.test(s.replace(/【[^】\n]{1,12}】/g, ' '));
  for (let i = at - 1; i >= 0 && above.length < 2; i--) if (name(lines[i])) above.push(lines[i]);
  for (let i = at + 1; i < lines.length && i <= at + 3; i++) if (name(lines[i])) below.push(lines[i]);
  for (const s of [...above.filter(s => !heading(s)), ...below, ...above.filter(heading)]) {
    if (datesIn(s, '2000-01-01').length) continue;
    const t = plain(s);
    if (t) return t;
  }
  return '';
}

function kindOf(text) {
  for (const [name, re] of KINDS) if (re.test(text)) return name;
  return '';
}

/* One event from the lines that tell about it. `at` is the index of the line the day stands on. */
function build(date, lines, at, rest, listed, whole) {
  const text = lines.join('\n');
  /* A time on a line about applying or selling (本日20:00より抽選申込開始) is not the event's time. */
  const times = timesIn(lines.filter(s => !SALE.test(s) || /開場|開演|open|start|出番/i.test(s)).join('\n'));
  let venue = venueOf(lines, rest, listed);
  /* In a list of days each day has its own kind; the words of the other days say nothing about it. */
  const kind = kindOf(text) || (listed ? '' : kindOf(whole));
  const title = titleOf(lines, at, rest, venue, listed);
  /* 名古屋 今池GROW: the city written before the hall belongs to the place. */
  const before = venue && rest.includes(venue) ? bare(rest.slice(0, rest.indexOf(venue))) : '';
  if (before && placeWord(before)) venue = before + ' ' + venue;
  if (!(times.open || times.start || times.turn || venue || (listed ? title : SIGNAL.test(text)))) return null;
  /* The wave dash was made plain for reading the words; it is shown as it was written. */
  const wave = t => t.replace(/~/g, '〜');
  return {
    date: date.iso, open: times.open, start: times.start, turn: times.turn,
    title: wave(title || kind || 'ライブ'), auto: !title,
    venue: wave(venue), pref: prefOf(venue), price: priceIn(text), kind,
  };
}

/* The events a post announces. `postedAt` is when it was posted (ISO time or Date). */
export function extractEvents(raw, postedAt) {
  const base = jstDay(postedAt || Date.now());
  const whole = tidy(raw).replace(/https?:\/\/\S+/g, ' ');
  const lines = whole.split('\n').map(s => s.replace(/\s+/g, ' ').trim());
  const rows = lines.map((s, i) => {
    const dates = datesIn(s, base);
    const first = dates[0];
    const lead = first ? s.slice(0, first.i).replace(/(?:日\s?時|日\s?程|開催日|date|when)\s*[:/|▶→>]?/i, '') : '';
    return {
      i, s, dates,
      head: !!first && !/[\p{L}\p{N}]/u.test(lead),
      rest: first ? s.slice(dates[dates.length - 1].end).replace(/^\s*[:/|▶→>・~-]\s*/, '').trim() : '',
      sale: (SALE.test(s) || (!!first && /~\s*$/.test(s.slice(0, first.i)))) && !/開場|開演|open|start|出番/i.test(s),
      retro: RETRO.test(s),
    };
  });
  /* 本日11月29日(日)12:00より ⏎ 一般発売がスタート: the sentence goes on in the next line. */
  rows.forEach((r, i) => { if (r.dates.length && !r.sale && /^(?:\s*\d{1,2}\s?(?::|時)\s?\d{0,2}\s?分?)?\s*(?:より|から|~|-)?\s*$/.test(r.rest) && /より|から|~|-/.test(r.rest) && rows[i + 1] && SALE.test(rows[i + 1].s)) r.sale = true; });
  /* A broadcast or a magazine, with no doors and no hall named: nothing to go to. */
  if (MEDIA.test(whole) && !/開場|開演|(?<![a-z])open(?![a-z])|会\s?場\s*[:/]|📍/i.test(whole)) return [];
  const ahead = d => d.iso >= base;
  const out = [];
  const push = e => { if (e && !out.some(o => o.date === e.date && o.venue === e.venue && o.title === e.title)) out.push(e); };

  /* A list of days: two or more lines that begin with a day still to come. */
  const heads = rows.filter(r => r.head && !r.sale && r.dates.some(ahead));
  if (new Set(heads.flatMap(r => r.dates.filter(ahead).map(d => d.iso))).size >= 2 && heads.length >= 2) {
    const breaks = rows.filter(r => r.head).map(r => r.i);
    for (const r of heads) {
      const next = breaks.find(i => i > r.i) ?? rows.length;
      const block = lines.slice(r.i, Math.min(next, r.i + 6)).filter(s => s && !/^(?:\s*#\S+)+$/.test(s));
      for (const d of r.dates.filter(ahead)) push(build(d, block, 0, r.rest, true, whole));
    }
    return out;
  }

  /* One announcement: the first day that is not a ticket day and not a day already thanked for. */
  const main = rows.find(r => !r.sale && !r.retro && r.dates.some(ahead)) || rows.find(r => !r.sale && r.dates.some(ahead));
  if (main) {
    const today = main.dates.filter(ahead).every(d => d.iso === base);
    if (today && RETRO.test(whole)) return out;
    for (const d of main.dates.filter(ahead)) push(build(d, lines, main.i, main.rest, false, whole));
    return out;
  }
  if (rows.some(r => r.dates.length)) return out;

  /* No day written: 本日, 明日, 明後日 count from the day of the post, when a time or a place stands with them. */
  if (RETRO.test(whole)) return out;
  for (const [re, plus] of RELATIVE) {
    const i = lines.findIndex(s => re.test(s));
    if (i < 0) continue;
    const e = build({ iso: addDays(base, plus) }, lines, i, lines[i].replace(re, ' ').replace(/^\s*(?:は|の|も)\s?/, ''), false, whole);
    if (e && (e.open || e.start || e.turn || e.venue) && SIGNAL.test(whole)) push(e);
    break;
  }
  return out;
}

/* Words to look a post up by: its hashtags, without the sign. */
export const tagsOf = raw => [...new Set((tidy(raw).match(/#[^\s#@、。!?()「」]{2,30}/g) || []).map(t => t.slice(1)))].slice(0, 6);
