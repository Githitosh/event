/* The owner's list of what the first cuts of @reply_news123's videos say (lib/cuts.mjs). The posts and the entries here
   are made up for the test, but for the check of the list kept in the repository (cuts.json). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cutsFrom, givenCut, CUTS_FILE, NEAR } from '../lib/cuts.mjs';
import { cutPlan, cutSays } from '../lib/ocr.mjs';
import { addEvent, memoOf } from '../lib/merge.mjs';
import { endTime, googleLink } from '../lib/calendar.mjs';

/* (three posts with a video, Japan's 07:00, 08:00 and 12:00 of a made-up day, and one of the day before) */
const V = [
  { id: '3000000000000000003', at: '2026-11-29T03:00:01.000Z', cut: 'https://pbs.twimg.com/amplify_video_thumb/3000000000000000003/img/a.jpg' },
  { id: '3000000000000000002', at: '2026-11-28T23:00:02.000Z', cut: 'https://pbs.twimg.com/amplify_video_thumb/3000000000000000002/img/b.jpg' },
  { id: '3000000000000000001', at: '2026-11-28T22:00:00.000Z', cut: 'https://pbs.twimg.com/amplify_video_thumb/3000000000000000001/img/c.jpg' },
  { id: '3000000000000000000', at: '2026-11-27T22:00:00.000Z', cut: 'https://pbs.twimg.com/amplify_video_thumb/3000000000000000000/img/d.jpg' },
];

test('the list is read for one account, and only what has the right shape comes in', () => {
  const list = cutsFrom({
    '@Sample_News': [
      { post: '3000000000000000001', text: 'おはよう☼' },
      { post: 'https://x.com/sample_news/status/3000000000000000002?s=20', at: '2026-11-29 08:00', text: '12月' },
      { at: '2026-11-29 12:00', text: 'ドバイ\nチョコもち' },
      { at: '2026-11-29T03:00Z', text: 'Big\nNews' },
      { at: '2026-11-29T12:00:00+09:00', text: '  パン  ' },
      /* (none: no post and no minute, a post that is no post's number, a minute that is none, no words, words too long,
         words with a control letter, words that are no words) */
      { text: 'ラーメン' }, { post: 'abc', text: 'うどん' }, { at: '明日', text: 'そば' }, { post: '3000000000000000003', text: ' ' },
      { post: '3000000000000000003', text: 'あ'.repeat(41) }, { post: '3000000000000000003', text: 'ベル\u0007' }, { post: '3000000000000000003', text: 7 },
      null, 'おはよう', [],
    ],
    other_news: [{ post: '3000000000000000003', text: 'よその' }],
    sample_news: 'おはよう',
  }, 'sample_news');
  assert.deepEqual(list.map(e => [e.post, Number.isFinite(e.at) ? new Date(e.at).toISOString() : '', e.text]), [
    ['3000000000000000001', '', 'おはよう☼'],
    ['3000000000000000002', '', '12月'],                                        // (an entry that names its post is that post's)
    ['', '2026-11-29T03:00:00.000Z', 'ドバイチョコもち'],                        // (Japan's time, and the lines joined)
    ['', '2026-11-29T03:00:00.000Z', 'Big News'],                               // (a space between two Latin letters)
    ['', '2026-11-29T03:00:00.000Z', 'パン'],
  ]);
  assert.equal(CUTS_FILE, 'cuts.json');
  assert.deepEqual([cutsFrom(null, 'a'), cutsFrom([], 'a'), cutsFrom('x', 'a'), cutsFrom({ a: {} }, 'a')], [[], [], [], []]);
});

test('a post is given the name of the entry that names it, else of the entry of its minute, when no other post is as near', () => {
  const name = (list, p) => givenCut(cutsFrom({ s: list }, 's'), p, V);
  assert.equal(name([{ post: V[2].id, text: 'おはよう☼' }], V[2]), 'おはよう☼');
  assert.equal(name([{ post: V[2].id, text: 'おはよう☼' }], V[1]), '');
  /* (the last word is the list's last line) */
  assert.equal(name([{ post: V[2].id, text: 'おはよう' }, { post: V[2].id, text: 'おはよう☼' }], V[2]), 'おはよう☼');
  /* (the minute of the post; a post written a little after it) */
  assert.equal(name([{ at: '2026-11-29 08:00', text: '12月' }], V[1]), '12月');
  assert.equal(name([{ at: '2026-11-29 07:55', text: '12月' }], V[1]), '12月');
  assert.equal(name([{ at: '2026-11-29 07:49', text: '12月' }], V[1]), '');                  // (more than ten minutes)
  assert.equal(NEAR, 10 * 60e3);
  /* (a minute nearer another post is that post's; of two posts as near, nobody's) */
  assert.equal(name([{ at: '2026-11-29 07:10', text: '7時' }], V[2]), '7時');
  assert.equal(name([{ at: '2026-11-29 07:10', text: '7時' }], V[1]), '');
  const twins = [{ id: '1', at: '2026-11-29T00:00:00Z' }, { id: '2', at: '2026-11-29T00:10:00Z' }];
  assert.deepEqual(twins.map(p => givenCut(cutsFrom({ s: [{ at: '2026-11-29 09:05', text: 'どっち' }] }, 's'), p, twins)), ['', '']);
  /* (of two entries near one post, the nearer; an entry that names another post is not taken for its minute) */
  assert.equal(name([{ at: '2026-11-29 07:58', text: '遠い' }, { at: '2026-11-29 08:01', text: '近い' }], V[1]), '近い');
  assert.equal(name([{ post: V[2].id, at: '2026-11-29 08:00', text: 'おはよう☼' }], V[1]), '');
  /* (another day's same minute is not this day's) */
  assert.equal(name([{ at: '2026-11-28 07:00', text: '昨日の' }], V[2]), '');
  assert.equal(name([{ at: '2026-11-28 07:00', text: '昨日の' }], V[3]), '昨日の');
  assert.equal(givenCut([], V[0], V), '');
  assert.equal(givenCut(cutsFrom({ s: [{ post: V[0].id, text: 'x' }] }, 's'), { id: '', at: V[0].at }, V), '');
});

test('the name the list gives is the cut\'s plan, as a cut read off its still is: at the minute of the post, its memo its name', () => {
  const [it] = cutPlan('おはよう☼', V[2], 'sample_news');
  assert.deepEqual(it.found, { date: '2026-11-29', until: '', open: '', start: '07:00', turn: '', title: 'おはよう☼', auto: false, venue: '', pref: '', price: '', kind: '', plan: true, n: 'cut' });
  assert.equal(it.src.post, 'https://x.com/sample_news/status/3000000000000000001');
  assert.equal(it.src.text, 'おはよう☼');
  const ev = addEvent([], it.found, it.src);
  assert.equal(memoOf(ev), 'おはよう☼');
  assert.equal(endTime(ev), '08:00');
  assert.ok(/開始[ +]07:00[ +]／[ +]終了[ +]08:00/.test(decodeURIComponent(googleLink(ev))));
  /* (the same plan as the still's reading gives, under the name told) */
  const reading = { lines: [{ text: 'おはよう', confidence: 90, tall: 120 }] };
  assert.deepEqual(cutSays(reading, V[2], 'sample_news')[0].found, { ...it.found, title: 'おはよう' });
  assert.deepEqual([cutPlan('', V[2], 's'), cutPlan('x', { id: '', at: V[2].at }, 's'), cutPlan('x', { id: '1', at: '' }, 's')], [[], [], []]);
});

test('the list kept in the repository (cuts.json) has the right shape: every entry of it is used', async () => {
  const raw = JSON.parse(await readFile(new URL('../' + CUTS_FILE, import.meta.url), 'utf8'));
  assert.ok(raw && typeof raw === 'object' && !Array.isArray(raw));
  for (const [h, list] of Object.entries(raw)) {
    assert.ok(/^@?\w{1,15}$/.test(h), h);
    assert.ok(Array.isArray(list), h);
    assert.equal(cutsFrom(raw, h).length, list.length, `${h}: an entry of the list is let go`);
    for (const e of list) assert.deepEqual(Object.keys(e).filter(k => !['post', 'at', 'text'].includes(k)), [], JSON.stringify(e));
  }
});
