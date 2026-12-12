/* cuts.mjs: what the first cuts of @reply_news123's videos say, as the owner wrote it.

   The owner, 2026-12-12, with the first cut of the morning's video, 「おはよう」 in yellow with a white sun beside it, read
   as 「おはよう ※※。おはょう」: 「正しく、表示されていない。おはよう☼ になる。」, then: 「動画の日付・速報テロップ削除のチャットで
   動画作るから、そこから読み込んで」. The videos are made elsewhere, in a chat the page cannot see. What their first cuts
   say is written in a list on the page's own site (`cuts.json`, beside index.html, kept in this repository: by the owner,
   or by that chat), and the page reads it from there, from no other site (the policy's connect-src 'self'). A cut found in
   the list is not read off its still: the list has the last word, also over a reading kept from before. A cut the list
   does not name is read off its still, as before (lib/ocr.mjs cutSays).

     cutsFrom(data, handle)     the list's entries for one account, each looked at: [{ post, at, text }]
     givenCut(cuts, post, all)  the name the list gives a post of a video, or ''

   The list, as it is written (an entry names its post, or the minute it was posted, or both):

     { "reply_news123": [
         { "post": "2131509334073020528", "text": "おはよう☼" },
         { "at": "2026-12-12 08:00", "text": "12月" } ] }

   `post` is the post's number, or its address on X. `at` is the minute of the post, Japan's time (2026-12-12 08:00), or
   a time with its zone (2026-12-11T23:00Z). `text` is the cut's words as they are to stand, on one line (lines written
   apart are joined, with a space between two Latin letters or figures only). Anything else in the list is let go, an
   entry with nothing usable too: an empty answer is better than a wrong one. */

export const CUTS_FILE = 'cuts.json';
/* (a post written a little after the minute the list gives: the nearest video's post within ten minutes, when no
   other is as near) */
export const NEAR = 10 * 60e3;
const MOST = 40;

const idOf = v => {
  const s = String(v == null ? '' : v).trim();
  const m = /^(\d{1,25})$/.exec(s) || /^https:\/\/(?:x|twitter)\.com\/\w{1,15}\/status\/(\d{1,25})(?:[/?#]|$)/.exec(s);
  return m ? m[1] : '';
};
const timeOf = v => {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/.exec(String(v == null ? '' : v).trim());
  if (!m) return NaN;
  const [, y, mo, d, h, mi, s, zone] = m;
  const z = !zone ? '+09:00' : zone === 'Z' ? 'Z' : zone.replace(/^([+-]\d{2}):?(\d{2})$/, '$1:$2');
  return Date.parse(`${y}-${mo}-${d}T${h.padStart(2, '0')}:${mi}:${s || '00'}${z}`);
};
const LATIN = /[A-Za-z0-9]/;
const textOf = v => {
  if (typeof v !== 'string' || /[\u0000-\u0009\u000b\u000c\u000e-\u001f\u007f]/.test(v)) return '';
  let out = '';
  for (const line of v.split(/\r?\n|\r/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean))
    out += out && LATIN.test(out.slice(-1)) && LATIN.test(line[0]) ? ' ' + line : line;
  return out && [...out].length <= MOST ? out : '';
};

/* The list's entries for one account (its name in small or capital letters alike), each looked at. */
export function cutsFrom(data, handle) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return [];
  const low = String(handle || '').toLowerCase();
  const list = Object.entries(data).filter(([h]) => h.replace(/^@/, '').toLowerCase() === low).flatMap(([, v]) => (Array.isArray(v) ? v : []));
  const out = [];
  for (const e of list) {
    if (!e || typeof e !== 'object') continue;
    const text = textOf(e.text), post = idOf(e.post), at = timeOf(e.at);
    if (text && (post || Number.isFinite(at))) out.push({ post, at: post ? NaN : at, text });
  }
  return out;
}

/* The name the list gives `post` (a post with a video), or ''. An entry that names its post is that post's. An entry
   that gives a minute is the post's of `all` (the account's posts with a video) nearest to it, within ten minutes, when
   no other is as near; of two such entries, the nearer. The last word is the list's last line. */
export function givenCut(cuts, post, all = [post]) {
  if (!post || !post.id) return '';
  const id = String(post.id), at = Date.parse(String(post.at || ''));
  const named = (cuts || []).filter(e => e.post === id);
  if (named.length) return named[named.length - 1].text;
  if (!Number.isFinite(at)) return '';
  const times = (all || []).filter(p => p && p.id).map(p => ({ id: String(p.id), at: Date.parse(String(p.at || '')) })).filter(p => Number.isFinite(p.at));
  let best = null;
  for (const e of cuts || []) {
    if (e.post || !Number.isFinite(e.at) || Math.abs(e.at - at) > NEAR) continue;
    const gap = Math.abs(e.at - at);
    if (times.some(p => p.id !== id && Math.abs(e.at - p.at) <= gap)) continue;
    if (!best || gap <= best.gap) best = { gap, text: e.text };
  }
  return best ? best.text : '';
}
