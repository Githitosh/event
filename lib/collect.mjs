/* collect.mjs (lib): one run of the collector.

   1. Requests: accounts to register or take off the list, links of posts to read.
   2. Posts sent by link are read through X's official embed API (free).
   3. With a Bearer token (X_BEARER_TOKEN) and "x.on" in config.json: new accounts are looked up, and the
      registered accounts' announcements of the last days are read through X's official API v2, up to
      "x.monthlyPosts" posts a month (X bills each post it returns).
   4. Events are read from the posts' words (extract.mjs), joined, and days that are over are dropped.

   Everything outside is handed in (`x`, `readPost`), so a test runs it without the network. */
import path from 'node:path';
import { extractEvents, jstDay, addDays } from './extract.mjs';
import { readJson, writeJson, stamp, addEvent, sortEvents, dropAccount, linksOf, excerpt } from './store.mjs';
import { queries, XError } from './xapi.mjs';

const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const DEFAULTS = { on: true, monthlyPosts: 1500, firstDays: 7, queryChars: 512, keywords: [] };

export async function run({ root, token = '', now = Date.now(), requests = [], x, readPost, log = () => {} }) {
  const file = name => path.join(root, 'data', name);
  const config = readJson(path.join(root, 'config.json'), {});
  const X = { ...DEFAULTS, ...(config.x || {}) };
  const accounts = readJson(file('accounts.json'), {}).accounts || [];
  let events = readJson(file('events.json'), {}).events || [];
  const before = JSON.stringify([accounts, events]);
  const status = { version: 1, month: '', posts: 0, users: 0, ...readJson(file('status.json'), {}) };
  const today = jstDay(now);
  const statusBefore = [status.month, status.posts, status.users];
  if (status.month !== today.slice(0, 7)) { status.month = today.slice(0, 7); status.posts = 0; status.users = 0; }
  const answers = [];
  const find = h => accounts.find(a => same(a.h, h));
  const register = h => {
    if (find(h)) return 'already';
    if (accounts.length >= (config.maxAccounts || 300)) return 'full';
    accounts.push({ h, name: '', id: '', added: today, read: '' });
    return 'added';
  };
  let made = 0;
  const take = (post, account) => {
    const { ticket, link } = linksOf(post.urls);
    const src = { h: account.h, post: `https://x.com/${account.h}/status/${post.id}`, at: post.at, text: excerpt(post.text, post.urls), ticket, link };
    const found = extractEvents(post.text, post.at).filter(e => e.date >= addDays(today, -(config.keepPastDays ?? 1)));
    for (const e of found) addEvent(events, e, src);
    made += found.length;
    return found.length;
  };

  /* 1 and 2: requests. */
  for (const r of requests) {
    const said = [];
    if (r.kind === 'remove') {
      for (const h of r.handles) {
        const i = accounts.findIndex(a => same(a.h, h));
        if (i < 0) { said.push(`@${h}：登録されていません`); continue; }
        events = dropAccount(events, accounts[i].h);
        accounts.splice(i, 1);
        said.push(`@${h}：登録をやめました`);
      }
    } else {
      for (const h of r.handles) {
        const how = register(h);
        said.push(`@${h}：` + (how === 'added' ? '登録しました' : how === 'already' ? 'すでに登録されています' : `登録できる数（${config.maxAccounts || 300}）に達しています`));
      }
      for (const p of r.posts || []) {
        const post = await readPost(p.h, p.id);
        if (!post) { said.push(`https://x.com/${p.h}/status/${p.id} ：読めませんでした（削除・非公開など）`); continue; }
        if (register(post.h) === 'full') { said.push(`@${post.h}：登録できる数に達しています`); continue; }
        const account = find(post.h);
        if (!account.name && post.name) account.name = post.name;
        const n = take(post, account);
        said.push(`https://x.com/${post.h}/status/${post.id} ：` + (n ? `イベント ${n} 件を読み取りました` : 'イベントの日付が見つかりませんでした'));
      }
    }
    if (!said.length) said.push('アカウントも投稿のリンクも見つかりませんでした。`@name` か投稿のURLを書いてください。');
    answers.push({ number: r.number, lines: said });
  }

  /* 3: X's official API. */
  let auto = false, why = '';
  if (!X.on) why = 'off';
  else if (!token) why = 'token';
  else {
    auto = true;
    try {
      const fresh = accounts.filter(a => !a.id && !a.gone);
      if (fresh.length) {
        const { found, missing } = await x.lookupUsers(fresh.map(a => a.h), token);
        status.users += found.length;
        for (const u of found) { const a = find(u.h); if (a) { a.h = u.h; a.id = u.id; a.name = u.name || a.name; a.locked = u.locked || undefined; } }
        for (const h of missing) { const a = find(h); if (a) a.gone = true; }
        log(`Accounts looked up: ${found.length} found, ${missing.length} not found.`);
      }
      /* Accounts never read are asked for their last days, apart from the others (whose posts since the
         last run are asked for), so that nothing already read is asked for, and billed, again. */
      const readable = accounts.filter(a => a.id && !a.locked && !a.gone).sort((a, b) => String(a.read || '').localeCompare(String(b.read || '')));
      const oldest = now - Math.min(7, X.firstDays || 7) * 86400e3 + 120e3;
      const names = list => list.map(a => a.h);
      const batches = [...queries(names(readable.filter(a => !a.read)), X.keywords, X.queryChars), ...queries(names(readable.filter(a => a.read)), X.keywords, X.queryChars)];
      for (const batch of batches) {
        const left = X.monthlyPosts - status.posts;
        if (left < 10) { why = 'cap'; break; }
        const group = batch.handles.map(find);
        const since = Math.min(...group.map(a => (a.read ? Date.parse(a.read) - 120e3 : 0)));
        const posts = await x.searchRecent({ query: batch.query, startTime: stamp(Math.max(oldest, since)), max: Math.min(left, 200) }, token);
        status.posts += posts.length;
        for (const post of posts) {
          const account = group.find(a => a.id === post.author);
          if (account && !post.sensitive) take(post, account);
        }
        for (const a of group) a.read = stamp(now);
      }
      log(`Posts read through the official API this month: ${status.posts} of ${X.monthlyPosts}.`);
    } catch (e) {
      if (!(e instanceof XError)) throw e;
      why = e.status === 429 ? 'busy' : e.status === 401 || e.status === 403 ? 'refused' : 'error';
      log(`X API: ${e.status} ${e.message}`);
    }
  }

  /* 4: tidy and write. */
  const keepFrom = addDays(today, -(config.keepPastDays ?? 1));
  events = sortEvents(events.filter(e => e.date >= keepFrom && e.acts.length));
  accounts.sort((a, b) => a.h.toLowerCase().localeCompare(b.h.toLowerCase()));
  const changed = JSON.stringify([accounts, events]) !== before;
  const updated = stamp(now);
  /* The files are written when what they say changed, and the status once a day at least: a run that
     found nothing new leaves no commit behind. */
  if (changed) {
    writeJson(file('accounts.json'), { version: 1, updated, accounts });
    writeJson(file('events.json'), { version: 1, updated, events });
  }
  const was = JSON.stringify([status.auto, status.why, status.cap, statusBefore]);
  Object.assign(status, { auto, why, cap: X.monthlyPosts });
  if (changed || was !== JSON.stringify([status.auto, status.why, status.cap, [status.month, status.posts, status.users]]) || (status.updated ? jstDay(status.updated) : '') !== today) {
    status.updated = updated;
    writeJson(file('status.json'), status);
  }
  log(`Accounts ${accounts.length}, events ${events.length} (${made} read this run).`);
  return { accounts, events, status, answers, changed, made };
}
