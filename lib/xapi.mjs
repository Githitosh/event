/* xapi.mjs: X's official API v2, and nothing else.

   https://api.x.com/2 with the app's Bearer token (the repository secret X_BEARER_TOKEN).
     GET /2/users/by               the accounts by name: their id and the name they show (once for an account)
     GET /2/tweets/search/recent   the registered accounts' own posts of the last days that say a word of an
                                   announcement (ライブ, 開場, OPEN …), not reposts, not replies
   X bills what these return (a post read, an account read), so only what is needed is asked for: no
   expansions, and the search asks for announcements only instead of reading whole timelines.
   No other host is ever asked: no reader service, no embed timeline, no page of X itself. */

const OFFICIAL = 'https://api.x.com/2';
/* Tests answer from a server on this machine. Nothing else may stand in for the official host. */
function base() {
  const t = process.env.X_API_TEST_BASE || '';
  if (!t) return OFFICIAL;
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(t)) throw new Error('X_API_TEST_BASE may only be a test server on 127.0.0.1');
  return t;
}

export class XError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function get(path, params, token) {
  const url = new URL(base() + path);
  for (const [k, v] of Object.entries(params)) if (v !== '' && v != null) url.searchParams.set(k, String(v));
  let res;
  try { res = await fetch(url, { headers: { authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(30000) }); }
  catch (e) { throw new XError(0, 'no answer from api.x.com'); }
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const first = body && Array.isArray(body.errors) && body.errors[0];
    throw new XError(res.status, String((body && (body.detail || body.title)) || (first && (first.message || first.detail)) || res.statusText || 'refused').slice(0, 200));
  }
  return body || {};
}

/* Accounts by name. `missing` are the names X did not answer for (no such account, suspended). */
export async function lookupUsers(handles, token) {
  const found = [], missing = [];
  for (let i = 0; i < handles.length; i += 100) {
    const part = handles.slice(i, i + 100);
    const d = await get('/users/by', { usernames: part.join(','), 'user.fields': 'name,protected' }, token);
    const got = new Set();
    for (const u of d.data || []) {
      got.add(String(u.username).toLowerCase());
      found.push({ id: String(u.id), h: String(u.username), name: String(u.name || ''), locked: !!u.protected });
    }
    for (const h of part) if (!got.has(h.toLowerCase())) missing.push(h);
  }
  return { found, missing };
}

const plain = s => String(s || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/* A post as the collector reads it. A long post's whole text is in note_tweet. */
function shape(t) {
  const note = t.note_tweet || null;
  const ent = (note && note.entities) || t.entities || {};
  return {
    id: String(t.id),
    author: String(t.author_id || ''),
    at: t.created_at || '',
    text: plain((note && note.text) || t.text),
    urls: (ent.urls || []).filter(u => u && u.url).map(u => ({ short: u.url, full: u.unwound_url || u.expanded_url || u.url, shown: u.display_url || '' })),
    sensitive: !!t.possibly_sensitive,
  };
}

/* The posts a search finds, newest first, `max` at most (X answers ten at least for one request). */
export async function searchRecent({ query, startTime, max = 100 }, token) {
  const posts = [];
  let next = '';
  while (posts.length < max) {
    const d = await get('/tweets/search/recent', {
      query,
      max_results: Math.max(10, Math.min(100, max - posts.length)),
      'tweet.fields': 'created_at,author_id,entities,note_tweet,possibly_sensitive',
      start_time: startTime || '',
      next_token: next,
    }, token);
    for (const t of d.data || []) posts.push(shape(t));
    next = (d.meta && d.meta.next_token) || '';
    if (!next || !(d.data || []).length) break;
  }
  return posts;
}

/* The searches for a list of accounts: (from:a OR from:b …) (word OR word …) -is:retweet -is:reply,
   as many accounts in one as the length X allows for a query. Japanese letters are counted as bytes,
   so the query is never longer than X counts it. */
export function queries(handles, keywords = [], limit = 512) {
  const words = keywords.filter(Boolean).map(k => (/\s/.test(k) ? `"${k}"` : k));
  const tail = (words.length ? ' (' + words.join(' OR ') + ')' : '') + ' -is:retweet -is:reply';
  const write = list => '(' + list.map(h => 'from:' + h).join(' OR ') + ')' + tail;
  const out = [];
  let cur = [];
  for (const h of handles) {
    if (cur.length && Buffer.byteLength(write([...cur, h])) > limit) { out.push(cur); cur = []; }
    cur.push(h);
  }
  if (cur.length) out.push(cur);
  return out.map(list => ({ handles: list, query: write(list) }));
}
