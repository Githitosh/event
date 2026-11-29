#!/usr/bin/env node
/* collect.mjs: registers accounts, reads their announcements, writes the files the page shows.

   X is read through its official APIs only (lib/xapi.mjs: api.x.com/2 with X_BEARER_TOKEN;
   lib/oembed.mjs: publish.x.com/oembed for a post sent by its link). Without a token nothing is read by
   itself and nothing is billed: accounts are listed, and posts sent by link are read.

     node collect.mjs                         the open request issues, then a collection (in the workflow)
     node collect.mjs --add "@name @name"     register accounts by hand
     node collect.mjs --remove "@name"        take accounts off the list
     node collect.mjs --posts "<link> …"      read posts by their links
     node collect.mjs --answers <file>        also write what to answer each issue into <file>
     node collect.mjs --close <file>          answer and close the issues in <file> (after the data is pushed)

   The workflow passes its form's fields as ADD, REMOVE and POSTS. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from './lib/collect.mjs';
import * as x from './lib/xapi.mjs';
import { readPost } from './lib/oembed.mjs';
import { openRequests, finish, parse } from './lib/requests.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : ''; };
const repo = process.env.GITHUB_REPOSITORY || '';
const gh = process.env.GITHUB_TOKEN || '';
const site = repo ? `https://${repo.split('/')[0].toLowerCase()}.github.io/${repo.split('/')[1]}/` : '';

if (opt('close')) {
  let list = [];
  try { list = JSON.parse(fs.readFileSync(opt('close'), 'utf8')); } catch (e) {}
  for (const a of list) {
    try { await finish(repo, gh, a.number, a.comment); console.log(`Issue #${a.number} answered and closed.`); }
    catch (e) { console.log(`Issue #${a.number} could not be closed: ${e.message}`); }
  }
  process.exit(0);
}

const requests = [];
const byHand = (kind, text) => { const r = parse(text); if (r.handles.length || r.posts.length) requests.push({ number: 0, kind, ...r }); };
byHand('add', (opt('add') || process.env.ADD || '') + '\n' + (opt('posts') || process.env.POSTS || ''));
byHand('remove', opt('remove') || process.env.REMOVE || '');
if (repo && gh && !args.includes('--no-issues')) {
  try { requests.push(...await openRequests(repo, gh)); }
  catch (e) { console.log('The request issues could not be read: ' + e.message); }
}

const out = await run({ root: ROOT, token: process.env.X_BEARER_TOKEN || '', requests, x, readPost, log: s => console.log(s) });

const WHY = {
  token: 'X公式APIのトークン（X_BEARER_TOKEN）が未設定のため、アカウントの投稿は自動では読みません。投稿のURLを送ると無料で読み取れます。',
  off: '自動収集はオフです（config.json の x.on）。',
  cap: `今月の読み取り上限（${out.status.cap} 件）に達したため、来月まで自動収集を休みます。`,
  busy: 'X公式APIが混み合っていたため、次回の実行で続きから読みます。',
  refused: 'X公式APIに断られました（トークンまたは利用残高を確認してください）。',
  error: 'X公式APIの読み取りで問題がありました。次回の実行でもう一度試します。',
};
const state = out.status.auto && !out.status.why ? '自動収集：オン（X公式API）' : '自動収集：' + (WHY[out.status.why] || 'オン');
const answers = out.answers.filter(a => a.number).map(a => ({
  number: a.number,
  comment: ['受け付けました。', '', ...a.lines.map(l => '- ' + l), '', site ? `イベント情報：${site}` : '', state].filter((l, i, all) => l || all[i - 1]).join('\n'),
}));
if (opt('answers')) fs.writeFileSync(opt('answers'), JSON.stringify(answers));
for (const a of out.answers) for (const l of a.lines) console.log((a.number ? `#${a.number} ` : '') + l);
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [`### イベント収集`, `- 登録アカウント：${out.accounts.length}`, `- 掲載イベント：${out.events.length}（今回読み取り ${out.made}）`, `- ${state}`, `- 今月のX公式API読み取り：投稿 ${out.status.posts} / 上限 ${out.status.cap}、アカウント ${out.status.users}`, ...out.answers.flatMap(a => a.lines.map(l => '- ' + l))];
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
}
