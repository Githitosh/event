/* requests.mjs: what the owner asks for, sent as an issue of this repository.

     title "account" (or 登録, add)      the X accounts in the body are registered
     title "remove"  (or 削除, 解除)     the X accounts in the body are taken off the list
     title "post"    (or 投稿)           the posts whose links are in the body are read (the free embed API)
   A body may hold both accounts and links to posts. Accounts are written @name, as a link to the
   account, or a name alone on a line.

   Only the owner's issues (and collaborators') are taken. Somebody else's issue waits until the owner
   puts the label "ok" on it. Issues are read and answered through GitHub's own REST API. */
import { LINK } from './oembed.mjs';

const API = 'https://api.github.com';
/* Paths of x.com that are not accounts. */
const RESERVED = new Set('home explore search i intent share hashtag settings notifications messages compose login signup tos privacy about help jobs download account status'.split(' '));
const HANDLE = /^[A-Za-z0-9_]{1,15}$/;

export function kindOf(title) {
  const t = String(title || '').trim();
  if (/^(?:remove|delete|unregister|削除|解除|登録解除)/i.test(t)) return 'remove';
  if (/^(?:account|add|register|登録|post|投稿|event|イベント)/i.test(t)) return 'add';
  return '';
}

/* The accounts and the post links written in a text. */
export function parse(text) {
  const body = String(text || '');
  const posts = [];
  for (const m of body.matchAll(LINK)) if (!posts.some(p => p.id === m[2])) posts.push({ h: m[1], id: m[2] });
  const rest = body.replace(LINK, ' ');
  const handles = [];
  const add = h => { if (HANDLE.test(h) && !RESERVED.has(h.toLowerCase()) && !handles.some(x => x.toLowerCase() === h.toLowerCase())) handles.push(h); };
  for (const m of rest.matchAll(/https?:\/\/(?:mobile\.|www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})(?![A-Za-z0-9_]|\/status)/gi)) add(m[1]);
  const noLinks = rest.replace(/https?:\/\/\S+/g, ' ');
  for (const m of noLinks.matchAll(/(?:^|[^A-Za-z0-9_@.])@([A-Za-z0-9_]{1,15})(?![A-Za-z0-9_@.])/g)) add(m[1]);
  for (const line of noLinks.split('\n')) { const s = line.trim(); if (s.length >= 3 && HANDLE.test(s)) add(s); }
  return { handles: handles.slice(0, 100), posts: posts.slice(0, 50) };
}

async function gh(method, pathname, token, body) {
  const res = await fetch(API + pathname, {
    method,
    headers: { authorization: 'Bearer ' + token, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'event-collector', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`GitHub ${method} ${pathname}: ${res.status}`);
  return res.status === 204 ? null : res.json();
}

/* The open issues that are requests: [{ number, kind, handles, posts }]. */
export async function openRequests(repo, token) {
  const issues = await gh('GET', `/repos/${repo}/issues?state=open&per_page=50&sort=created&direction=asc`, token);
  const out = [];
  for (const it of issues || []) {
    if (it.pull_request) continue;
    const kind = kindOf(it.title);
    if (!kind) continue;
    const trusted = ['OWNER', 'MEMBER', 'COLLABORATOR'].includes(it.author_association) || (it.labels || []).some(l => (l.name || l) === 'ok');
    if (!trusted) continue;
    out.push({ number: it.number, kind, ...parse(it.body) });
  }
  return out;
}

/* Answer an issue and close it. */
export async function finish(repo, token, number, comment) {
  await gh('POST', `/repos/${repo}/issues/${number}/comments`, token, { body: comment });
  await gh('PATCH', `/repos/${repo}/issues/${number}`, token, { state: 'closed', state_reason: 'completed' });
}
