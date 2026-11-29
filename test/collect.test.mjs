/* One run of the collector against a stand-in for X's official API (the answers have the shape X's
   documentation gives). The accounts and posts are written for the test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { run } from '../lib/collect.mjs';
import * as x from '../lib/xapi.mjs';
import { wordsOf, postTime } from '../lib/oembed.mjs';
import { parse, kindOf } from '../lib/requests.mjs';
import { linksOf, addEvent } from '../lib/store.mjs';
import { readJson } from '../lib/store.mjs';

const NOW = Date.parse('2026-11-29T03:00:00Z');
function room(config = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'event-'));
  fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ x: { on: true, monthlyPosts: 50, keywords: ['ライブ', 'OPEN'] }, keepPastDays: 1, ...config }));
  return root;
}
const USERS = { sample_idol: { id: '111', username: 'Sample_Idol', name: 'さんぷる' }, hoshi_group: { id: '222', username: 'hoshi_group', name: 'ほしぐみ', protected: false } };
const POSTS = [
  { id: '9003', author_id: '111', created_at: '2026-11-28T10:00:00.000Z', text: '【出演情報】\n12/5(土)\n『サンプルフェス』\n📍新宿BLAZE\nOPEN 10:30 / START 11:00\n出番 14:25〜\n🎫 https://t.co/aaa',
    entities: { urls: [{ url: 'https://t.co/aaa', expanded_url: 'https://t.livepocket.jp/e/sample', display_url: 't.livepocket.jp/e/sample' }] } },
  { id: '9002', author_id: '222', created_at: '2026-11-28T09:00:00.000Z', text: '12/5(土) サンプルフェス\n新宿BLAZE\n出番 12:10〜 &amp; 特典会\nOPEN 10:30' },
  { id: '9001', author_id: '222', created_at: '2026-11-27T09:00:00.000Z', text: 'short', note_tweet: { text: '12月13日(日)\nほしぐみ定期公演 vol.8\n会場：渋谷Milkyway\n開場 18:00／開演 18:30\n前売¥2,500 当日¥3,000' } },
  { id: '9000', author_id: '111', created_at: '2026-11-27T08:00:00.000Z', text: '今日のライブありがとうございました！', possibly_sensitive: false },
];

/* A server on this machine that answers as api.x.com/2 does. */
async function standIn(seen) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    seen.push({ path: url.pathname, q: Object.fromEntries(url.searchParams), auth: req.headers.authorization });
    res.setHeader('content-type', 'application/json');
    if (req.headers.authorization !== 'Bearer TEST') { res.statusCode = 401; return res.end(JSON.stringify({ title: 'Unauthorized', detail: 'Unauthorized', status: 401 })); }
    if (url.pathname === '/users/by') {
      const names = url.searchParams.get('usernames').split(',');
      const data = names.map(n => USERS[n.toLowerCase()]).filter(Boolean);
      const errors = names.filter(n => !USERS[n.toLowerCase()]).map(n => ({ value: n, detail: `Could not find user with usernames: [${n}].`, title: 'Not Found Error' }));
      return res.end(JSON.stringify({ data, ...(errors.length ? { errors } : {}) }));
    }
    if (url.pathname === '/tweets/search/recent') {
      const from = [...url.searchParams.get('query').matchAll(/from:(\w+)/g)].map(m => USERS[m[1].toLowerCase()]?.id);
      const start = Date.parse(url.searchParams.get('start_time'));
      const data = POSTS.filter(p => from.includes(p.author_id) && Date.parse(p.created_at) >= start);
      return res.end(JSON.stringify({ data, meta: { result_count: data.length, newest_id: data[0]?.id } }));
    }
    res.statusCode = 404; res.end('{}');
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  process.env.X_API_TEST_BASE = `http://127.0.0.1:${server.address().port}`;
  return () => new Promise(r => { delete process.env.X_API_TEST_BASE; server.close(r); });
}

test('accounts are registered, read through the official API, and the same event is one event', async () => {
  const seen = [];
  const stop = await standIn(seen);
  const root = room();
  try {
    const out = await run({ root, token: 'TEST', now: NOW, x, readPost: async () => null,
      requests: [{ number: 7, kind: 'add', handles: ['sample_idol', 'hoshi_group', 'nobody_here'], posts: [] }] });
    assert.deepEqual(out.answers[0].lines, ['@sample_idol：登録しました', '@hoshi_group：登録しました', '@nobody_here：登録しました']);
    assert.deepEqual(out.accounts.map(a => [a.h, a.name, a.id, !!a.gone]), [['hoshi_group', 'ほしぐみ', '222', false], ['nobody_here', '', '', true], ['Sample_Idol', 'さんぷる', '111', false]]);
    assert.equal(out.events.length, 2);
    const fes = out.events[0];
    assert.deepEqual([fes.date, fes.title, fes.venue, fes.pref, fes.open, fes.start, fes.ticket], ['2026-12-05', 'サンプルフェス', '新宿BLAZE', '東京都', '10:30', '11:00', 'https://t.livepocket.jp/e/sample']);
    assert.deepEqual(fes.acts.map(a => [a.h, a.turn, a.post]).sort(), [['Sample_Idol', '14:25', 'https://x.com/Sample_Idol/status/9003'], ['hoshi_group', '12:10', 'https://x.com/hoshi_group/status/9002']]);
    assert.match(fes.acts.find(a => a.h === 'hoshi_group').text, /出番 12:10~? ?[〜~]? ?& 特典会|& 特典会/);
    const teiki = out.events[1];
    assert.deepEqual([teiki.date, teiki.title, teiki.venue, teiki.price], ['2026-12-13', 'ほしぐみ定期公演 vol.8', '渋谷Milkyway', '前売 ¥2,500 / 当日 ¥3,000']);
    assert.deepEqual([out.status.auto, out.status.why, out.status.posts, out.status.users, out.status.month], [true, '', 4, 2, '2026-11']);
    /* What was asked of X: the official paths only, with the token, no expansions. */
    assert.deepEqual([...new Set(seen.map(s => s.path))], ['/users/by', '/tweets/search/recent']);
    assert.ok(seen.every(s => s.auth === 'Bearer TEST'));
    const search = seen.find(s => s.path === '/tweets/search/recent').q;
    assert.equal(search.query, '(from:Sample_Idol OR from:hoshi_group) (ライブ OR OPEN) -is:retweet -is:reply');
    assert.equal(search.expansions, undefined);
    assert.equal(search.start_time, '2026-11-22T03:02:00Z');
    assert.equal(readJson(path.join(root, 'data/events.json')).events.length, 2);

    /* The next run asks only for what was posted since, and looks no account up again. */
    seen.length = 0;
    const again = await run({ root, token: 'TEST', now: NOW + 6 * 3600e3, x, readPost: async () => null });
    assert.deepEqual(seen.map(s => s.path), ['/tweets/search/recent']);
    assert.equal(seen[0].q.start_time, '2026-11-29T02:58:00Z');
    assert.equal(again.status.posts, 4);
    assert.equal(again.events.length, 2);
    assert.equal(again.changed, true); // the read times moved

    /* An account taken off the list takes its acts with it. */
    const less = await run({ root, token: 'TEST', now: NOW + 7 * 3600e3, x, readPost: async () => null, requests: [{ number: 8, kind: 'remove', handles: ['HOSHI_GROUP'], posts: [] }] });
    assert.deepEqual(less.answers[0].lines, ['@HOSHI_GROUP：登録をやめました']);
    assert.deepEqual(less.events.map(e => [e.title, e.acts.length]), [['サンプルフェス', 1]]);
  } finally { await stop(); fs.rmSync(root, { recursive: true, force: true }); }
});

test('without a token nothing is asked of the API; a post sent by its link is read', async () => {
  const root = room();
  const x0 = { lookupUsers: async () => { throw new Error('asked'); }, searchRecent: async () => { throw new Error('asked'); } };
  const readPost = async (h, id) => ({ id, h: 'Sample_Idol', name: 'さんぷる', at: '2026-11-28T10:00:00.000Z', text: '明日はワンマン！\n会場：渋谷 CLUB QUATTRO\nOPEN 18:00 START 19:00', urls: [{ short: 'https://t.co/zzz', full: 'https://t.co/zzz', shown: 'tiget.net/events/1' }] });
  try {
    const out = await run({ root, token: '', now: NOW, x: x0, readPost, requests: [{ number: 3, kind: 'add', handles: ['other_idol'], posts: [{ h: 'sample_idol', id: '9010' }] }] });
    assert.deepEqual([out.status.auto, out.status.why, out.status.posts], [false, 'token', 0]);
    assert.deepEqual(out.accounts.map(a => [a.h, a.name]), [['other_idol', ''], ['Sample_Idol', 'さんぷる']]);
    assert.deepEqual(out.events.map(e => [e.date, e.title, e.venue, e.ticket, e.acts[0].post]), [['2026-11-29', 'ワンマン', '渋谷 CLUB QUATTRO', 'https://t.co/zzz', 'https://x.com/Sample_Idol/status/9010']]);
    assert.deepEqual(out.answers[0].lines, ['@other_idol：登録しました', 'https://x.com/Sample_Idol/status/9010 ：イベント 1 件を読み取りました']);
    /* Two days later the event is over and leaves the page. */
    const later = await run({ root, token: '', now: NOW + 2 * 86400e3, x: x0, readPost });
    assert.equal(later.events.length, 0);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('the month\'s limit stops the reading; a refusal is noted and nothing is lost', async () => {
  const root = room({ x: { on: true, monthlyPosts: 5, keywords: [] } });
  let asked = 0;
  const x1 = { lookupUsers: async hs => ({ found: hs.map((h, i) => ({ id: String(i + 1), h, name: h, locked: false })), missing: [] }), searchRecent: async () => { asked++; return []; } };
  try {
    const out = await run({ root, token: 'T', now: NOW, x: x1, readPost: async () => null, requests: [{ number: 1, kind: 'add', handles: ['aaa_idol'], posts: [] }] });
    assert.deepEqual([asked, out.status.why], [0, 'cap']);
    const x2 = { ...x1, searchRecent: async () => { throw new x.XError(401, 'Unauthorized'); } };
    fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ x: { on: true, monthlyPosts: 100 } }));
    const bad = await run({ root, token: 'T', now: NOW, x: x2, readPost: async () => null });
    assert.deepEqual([bad.status.why, bad.accounts.length], ['refused', 1]);
    fs.writeFileSync(path.join(root, 'config.json'), JSON.stringify({ x: { on: false } }));
    const off = await run({ root, token: 'T', now: NOW, x: x2, readPost: async () => null });
    assert.deepEqual([off.status.auto, off.status.why], [false, 'off']);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('only the official host, or a test server on this machine', async () => {
  process.env.X_API_TEST_BASE = 'https://example.com';
  await assert.rejects(() => x.lookupUsers(['a'], 'T'), /test server/);
  delete process.env.X_API_TEST_BASE;
});

test('searches hold as many accounts as the query length allows', () => {
  const names = Array.from({ length: 40 }, (_, i) => 'idol_account_' + i);
  const qs = x.queries(names, ['ライブ', '開場', 'OPEN'], 512);
  assert.ok(qs.length > 1);
  assert.ok(qs.every(q => Buffer.byteLength(q.query) <= 512));
  assert.deepEqual(qs.flatMap(q => q.handles), names);
});

test('the embed\'s HTML becomes the post\'s words', () => {
  const html = '<blockquote class="twitter-tweet" data-dnt="true"><p lang="ja" dir="ltr">【出演情報】<br>12/5(土) <a href="https://twitter.com/hashtag/x?src=hash">#サンプルフェス</a><br>w/ <a href="https://twitter.com/abc">@abc</a> &amp; more<br><a href="https://t.co/aaa">t.livepocket.jp/e/sample</a> <a href="https://t.co/bbb">pic.twitter.com/xyz</a></p>&mdash; さんぷる (@Sample_Idol) <a href="https://twitter.com/Sample_Idol/status/9003">November 28, 2026</a></blockquote>';
  const w = wordsOf(html);
  assert.equal(w.text, '【出演情報】\n12/5(土) #サンプルフェス\nw/ @abc & more');
  assert.deepEqual(w.urls, [{ short: 'https://t.co/aaa', full: 'https://t.co/aaa', shown: 't.livepocket.jp/e/sample' }]);
  assert.equal(postTime('20'), '2010-11-04T01:42:54.657Z');
  assert.equal(postTime('1861000000000000000').slice(0, 4), '2024');
});

test('requests: accounts and post links in an issue', () => {
  assert.equal(kindOf('account'), 'add');
  assert.equal(kindOf('登録: 新しいアイドル'), 'add');
  assert.equal(kindOf('remove'), 'remove');
  assert.equal(kindOf('バグ報告'), '');
  const r = parse('### Xアカウント\n\n@sample_idol、@Hoshi_Group\nhttps://x.com/third_idol\nfourth_idol\nhttps://x.com/sample_idol/status/1234567890123\nmail me at someone@example.com\nhttps://x.com/home\n_No response_');
  assert.deepEqual(r.handles, ['third_idol', 'sample_idol', 'Hoshi_Group', 'fourth_idol']);
  assert.deepEqual(r.posts, [{ h: 'sample_idol', id: '1234567890123' }]);
});

test('links: where tickets are sold, and the other link', () => {
  assert.deepEqual(linksOf([{ short: 'https://t.co/a', full: 'https://example.com/info', shown: 'example.com/info' }, { short: 'https://t.co/b', full: 'https://tiget.net/events/1', shown: 'tiget.net/events/1' }, { short: 'https://t.co/c', full: 'https://x.com/a/status/1', shown: 'x.com/a/status/1' }, { short: 'http://bad', full: 'javascript:alert(1)', shown: '' }]),
    { ticket: 'https://tiget.net/events/1', link: 'https://example.com/info' });
});

test('one account, one day: a later post fills in what the first left open', () => {
  const events = [];
  addEvent(events, { date: '2026-12-05', open: '', start: '', turn: '', title: 'ライブ', auto: true, venue: '', pref: '', price: '', kind: '' }, { h: 'a', post: 'p1', at: '2026-11-20T00:00:00Z', text: 't1' });
  addEvent(events, { date: '2026-12-05', open: '18:00', start: '18:30', turn: '19:00', title: 'ふゆのライブ', auto: false, venue: '新宿 BLAZE', pref: '東京都', price: '', kind: '' }, { h: 'A', post: 'p2', at: '2026-11-25T00:00:00Z', text: 't2' });
  addEvent(events, { date: '2026-12-05', open: '18:00', start: '', turn: '20:00', title: 'べつの名前', auto: false, venue: '新宿BLAZE', pref: '', price: '', kind: '' }, { h: 'b', post: 'p3', at: '2026-11-26T00:00:00Z', text: 't3' });
  addEvent(events, { date: '2026-12-05', open: '11:00', start: '', turn: '', title: '昼の部', auto: false, venue: '新宿BLAZE', pref: '', price: '', kind: '' }, { h: 'c', post: 'p4', at: '2026-11-26T00:00:00Z', text: 't4' });
  assert.equal(events.length, 2);
  assert.deepEqual([events[0].title, events[0].venue, events[0].open, events[0].acts.map(a => a.h + a.turn + a.post).join(' ')], ['ふゆのライブ', '新宿 BLAZE', '18:00', 'a19:00p2 b20:00p3']);
  assert.equal(events[1].title, '昼の部');
});
