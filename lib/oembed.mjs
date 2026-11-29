/* oembed.mjs: one post read by its link, through X's official embed API.

   https://publish.x.com/oembed is the API X gives to websites for embedding a post: no key, no login,
   no charge. It answers the post's words (as the HTML of the embed) and who wrote it. It does not list
   an account's posts, so it reads only the links the owner sends. */

const EMBED = 'https://publish.x.com/oembed';
export const LINK = /https?:\/\/(?:mobile\.|www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status(?:es)?\/(\d{1,20})/gi;

/* When a post was written, from its id: X's ids carry the time (milliseconds since 2010-11-04T01:42:54.657Z). */
export const postTime = id => new Date(Number((BigInt(id) >> 22n) + 1288834974657n)).toISOString();

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', hellip: '…' };
const decode = s => String(s || '')
  .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);

/* The words of the embed's HTML: the post's paragraph, its line breaks kept, its links listed. */
export function wordsOf(html) {
  const p = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(String(html || ''));
  const urls = [];
  if (!p) return { text: '', urls };
  const text = p[1]
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (m, href, inner) => {
      const shown = decode(inner.replace(/<[^>]+>/g, ''));
      if (/^pic\.(?:twitter|x)\.com\//i.test(shown)) return ' ';
      if (/^[#@$]/.test(shown)) return shown;
      const short = decode(href);
      if (/^https:\/\//i.test(short)) urls.push({ short, full: short, shown });
      return ' ';
    })
    .replace(/<[^>]+>/g, '');
  return { text: decode(text).replace(/[ \t]+\n/g, '\n').trim(), urls };
}

/* A post by its link: { id, h, name, at, text, urls }, or null when X does not show it (deleted, locked). */
export async function readPost(handle, id) {
  const url = `https://x.com/${handle}/status/${id}`;
  let d = null;
  for (let attempt = 0; attempt < 2 && !d; attempt++) {
    try {
      const res = await fetch(`${EMBED}?omit_script=1&dnt=true&url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(20000) });
      if (res.ok) d = await res.json().catch(() => null);
      else if (res.status === 404 || res.status === 403) return null;
    } catch (e) { /* asked once more */ }
  }
  if (!d || !d.html) return null;
  const h = (String(d.author_url || '').match(/(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})/i) || [])[1] || handle;
  const { text, urls } = wordsOf(d.html);
  if (!text) return null;
  return { id: String(id), h, name: String(d.author_name || ''), at: postTime(id), text, urls };
}
