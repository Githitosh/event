/* readers.mjs: an account's latest posts, read through FxTwitter and vxTwitter.

   The owner's decision (2026-11-29): for an account that was named, these free readers answer what X
   itself shows, so the page reads through them. No key, no login, no charge; nothing is posted.

     FxTwitter   api.fxtwitter.com/2/profile/{name}/statuses   the account's latest posts
                 api.fxtwitter.com/{name}                      the account itself (is it there, is it locked)
     vxTwitter   api.vxtwitter.com/{name}?with_tweets=true     the latest posts, when FxTwitter does not answer

   Both let a page ask them directly (Access-Control-Allow-Origin: *), so the visitor's own browser asks;
   the same code runs in Node for the tests. Only accounts somebody named are asked for: nothing is
   searched, and no other host is asked.

   Reposts and replies to other people are left out. A reader that says "too many" rests ten minutes
   while the other goes on. What no reader answers is said to be unread, never made up. */

const FX = 'https://api.fxtwitter.com';
const VX = 'https://api.vxtwitter.com';
const REST_MS = 10 * 60e3;
const rest = { fx: 0, vx: 0 };
/* why: 'notfound' (no such account), 'busy' (too many requests), 'refused', 'offline' */
export class ReadFailed extends Error {
  constructor(why, status = 0) { super(why); this.why = why; this.status = status; }
}
export const resting = (now = Date.now()) => now < rest.fx && now < rest.vx;
export const wake = () => { rest.fx = 0; rest.vx = 0; };

const same = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
const name15 = h => encodeURIComponent(String(h).replace(/[^A-Za-z0-9_]/g, '').slice(0, 15));

async function get(url, fetcher) {
  let res;
  try { res = await fetcher(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(20000) }); }
  catch (e) { throw new ReadFailed('offline'); }
  if (res.status === 429) throw new ReadFailed('busy', 429);
  let d = null;
  try { d = await res.json(); } catch (e) { /* an error page, not an answer */ }
  if (res.status === 404 || (d && d.code === 404)) throw new ReadFailed('notfound', 404);
  if (!res.ok || !d || (d.code && d.code !== 200)) throw new ReadFailed('refused', res.status);
  return d;
}

/* The links written in a text, for a reader that does not list them. */
const linksIn = text => (String(text || '').match(/https:\/\/[^\s<>"']+/g) || []).map(u => ({ short: u, full: u, shown: u.replace(/^https:\/\/(?:www\.)?/, '') }));
const shape = (id, h, name, ms, text, sensitive, urls) => ({
  id: String(id), h: String(h), name: String(name || ''),
  at: Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString() : '',
  text: String(text || ''), urls: urls || linksIn(text), sensitive: !!sensitive,
});

const TIMELINE = {
  async fx(h, fetcher) {
    const d = await get(`${FX}/2/profile/${name15(h)}/statuses?count=40`, fetcher);
    return (Array.isArray(d.results) ? d.results : [])
      .filter(st => st && st.id && st.author && !st.reposted_by)
      .filter(st => { const to = st.replying_to && (st.replying_to.screen_name || st.replying_to); return !to || same(to, st.author.screen_name); })
      .map(st => shape(st.id, st.author.screen_name, st.author.name,
        st.created_timestamp ? st.created_timestamp * 1000 : Date.parse(st.created_at || ''), st.text, st.possibly_sensitive,
        st.raw_text && Array.isArray(st.raw_text.facets)
          ? st.raw_text.facets.filter(f => f && f.type === 'url' && f.replacement).map(f => ({ short: f.original || f.replacement, full: f.replacement, shown: f.display || '' }))
          : null));
  },
  async vx(h, fetcher) {
    const d = await get(`${VX}/${name15(h)}?with_tweets=true`, fetcher);
    const list = d.latest_tweets || d.tweets;
    if (!Array.isArray(list)) throw new ReadFailed('refused');
    return list
      .filter(t => t && (t.tweetID || t.id) && !t.retweet && !/^RT @/.test(String(t.text || '')))
      .filter(t => !t.replyingTo || same(t.replyingTo, t.user_screen_name || d.screen_name || h))
      .map(t => shape(t.tweetID || t.id, t.user_screen_name || d.screen_name || h, t.user_name || d.name,
        t.date_epoch ? t.date_epoch * 1000 : Date.parse(t.date || ''), t.text, t.possibly_sensitive, null));
  },
};

/* The account itself: { h, name, locked }. Throws ReadFailed('notfound') when there is none. */
export async function readProfile(handle, opt = {}) {
  const fetcher = opt.fetch || globalThis.fetch.bind(globalThis);
  const d = await get(`${FX}/${name15(handle)}`, fetcher);
  const u = d.user;
  if (!u || !u.screen_name) throw new ReadFailed('notfound', 404);
  return { h: String(u.screen_name), name: String(u.name || ''), locked: !!u.protected };
}

/* An account's latest posts: { h, name, posts, via, locked, unread }.
     posts    [{ id, h, name, at, text, urls, sensitive }], newest first
     unread   true when the account is there but no reader gave its posts this time
   Throws ReadFailed: 'notfound' when there is no such account, 'busy' when both readers rest,
   'offline' when the network does not answer. */
export async function readAccount(handle, opt = {}) {
  const fetcher = opt.fetch || globalThis.fetch.bind(globalThis);
  const now = Date.now();
  let asked = 0, offline = 0;
  for (const via of ['fx', 'vx']) {
    if (now < rest[via]) continue;
    asked++;
    try {
      const posts = await TIMELINE[via](handle, fetcher);
      if (!posts.length) continue; /* nothing to tell the account by: the next reader, then the profile */
      return { h: posts[0].h, name: posts[0].name, posts, via, locked: false, unread: false };
    } catch (e) {
      if (!(e instanceof ReadFailed)) throw e;
      if (e.why === 'busy') rest[via] = Date.now() + REST_MS;
      if (e.why === 'offline') offline++;
    }
  }
  if (!asked) throw new ReadFailed('busy');
  if (offline === asked) throw new ReadFailed('offline');
  /* No posts from anybody. Is the account there? (FxTwitter says 404 for the posts of some accounts
     that exist, so only the account's own page settles it.) */
  const p = await readProfile(handle, { fetch: fetcher });
  return { h: p.h, name: p.name, posts: [], via: 'fx', locked: p.locked, unread: !p.locked };
}
