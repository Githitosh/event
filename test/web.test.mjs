/* What only the web page has (app/web.mjs): the words of the terms that are true of a page, and what the
   page kept before it shared its code with the app, taken over. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES } from '../app/legal.mjs';
import { WEB_WORDS, webWords, carryOver } from '../app/web.mjs';

const words = pg => [pg.title, pg.intro, ...pg.sections.flatMap(s => [s.h, ...s.p.flat()])].join('\n');

test('every passage the page says in its own words is found in the app\'s text, once', () => {
  const pages = structuredClone(PAGES);
  assert.deepEqual(webWords(pages), []);
  /* the same words come out each time they are said */
  const again = structuredClone(PAGES); webWords(again);
  assert.deepEqual(again, pages);
  /* and the app's own text is not touched by the saying */
  assert.match(words(PAGES.how.ja), /アプリ本体に画面とプログラムをすべて入れてあります/);
  /* both languages, the same passages */
  assert.deepEqual(WEB_WORDS.filter(w => w[1] === 'ja').map(w => w[0]), WEB_WORDS.filter(w => w[1] === 'en').map(w => w[0]));
});

test('what is true of the app only is not said on the page', () => {
  const pages = structuredClone(PAGES);
  webWords(pages);
  const ja = ['terms', 'privacy', 'how', 'licenses'].map(n => words(pages[n].ja)).join('\n'), en = ['terms', 'privacy', 'how', 'licenses'].map(n => words(pages[n].en)).join('\n');
  for (const gone of ['アプリ専用の保存領域', '本アプリ専用の保存領域', 'アプリ本体に画面とプログラムをすべて', 'ブラウザの保存領域（一定期間で消えることがあります）は使いません', '本アプリを削除すると', '本アプリの削除で', '同梱', 'Capacitor', 'node_modules', 'ローカル通知']) assert.equal(ja.includes(gone), false, gone);
  for (const gone of ["the App's own storage", "the app's own storage", 'are inside the app itself', 'Deleting the App erases', 'deleting the App, erases', 'an engine that is part of the App', 'Capacitor', 'node_modules', 'local notifications']) assert.equal(en.includes(gone), false, gone);
  /* what the page says instead */
  assert.match(ja, /ブラウザの保存領域（このサイト用）/); assert.match(ja, /7日間開かなかった場合/); assert.match(ja, /Web版では、通知（リマインダー）は使えません/); assert.match(ja, /ブラウザがページの控えを持つので、機内モードでも開いて/); assert.match(ja, /ブラウザが控えを消したあとは、開けません/);
  assert.match(en, /your browser's storage for this site/); assert.match(en, /seven days without a visit/); assert.match(en, /there are no reminders/); assert.match(en, /the browser keeps a copy of it, so it opens in flight mode/);
  assert.match(ja, /github\.com\/Githitosh\/event）の vendor\/tesseract/);
  /* the licences: the engine and its data, not the app's foundation */
  assert.deepEqual(pages.licenses.ja.sections.map(s => s.h), ['tesseract.js 7.0.0 / tesseract.js-core 6.1.2', 'tessdata（日本語の学習データ）', 'Apache License 2.0 の全文']);
  assert.equal(pages.licenses.en.sections.length, 3);
  /* the rest is the app's text, word for word: the same sections, the same number of paragraphs */
  for (const n of ['terms', 'privacy', 'how']) for (const l of ['ja', 'en']) {
    assert.deepEqual(pages[n][l].sections.map(s => s.p.flat().length), PAGES[n][l].sections.map(s => s.p.flat().length), n + '/' + l);
    assert.equal(pages[n][l].title, PAGES[n][l].title);
  }
  /* the liability the owner worded stays untouched */
  assert.equal(words(pages.terms.ja).split('\n').filter(x => /一切の責任を負いません/.test(x)).join(), words(PAGES.terms.ja).split('\n').filter(x => /一切の責任を負いません/.test(x)).join());
});

/* A stand-in for the browser's storage. */
const shelf = (start = {}, full = () => false) => {
  const m = new Map(Object.entries(start));
  return { m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { if (full(k)) throw new Error('no room'); m.set(k, String(v)); }, removeItem: k => { m.delete(k); } };
};
const item = (title, post) => ({ found: { date: '2026-12-05', title }, src: { h: 'Sample_Idol', post, text: 'words' } });
const OLD = () => ({
  'event.accounts.v1': JSON.stringify([{ h: 'Sample_Idol', name: 'さんぷる' }, { h: 'hn_git', name: '' }, { h: 'not a name!' }, null]),
  'event.cache.v1': JSON.stringify({ sample_idol: { v: 6, at: 5, tried: 6, name: 'さんぷる', list: { srcs: [item('a', 'p').src], items: [{ found: item('a').found, s: 0 }] }, state: '', pending: [] }, gone_account: { v: 6, list: [] } }),
  'event.pictures.v1': JSON.stringify({ 901: { v: 6, at: 7, items: { srcs: [], items: [] } } }),
  'event.edits.v1': JSON.stringify({ '901:2026-12-05': { title: 'なおした', at: 8 } }),
  'event.pictures.on': '0',
  'another.sites.key': 'stays',
});

test('what the page kept before is taken over, once, under the app\'s names', () => {
  const s = shelf(OLD());
  assert.equal(carryOver('eventbook.', s, '2026-12-01'), true);
  assert.deepEqual(JSON.parse(s.m.get('eventbook.accounts')), [{ h: 'Sample_Idol', name: 'さんぷる', added: '2026-12-01' }, { h: 'hn_git', name: '', added: '2026-12-01' }]);
  assert.equal(JSON.parse(s.m.get('eventbook.cache/sample_idol')).list.items.length, 1);
  assert.deepEqual(JSON.parse(s.m.get('eventbook.seen')), { 901: { v: 6, at: 7, items: { srcs: [], items: [] } } });
  assert.deepEqual(JSON.parse(s.m.get('eventbook.edits')), { '901:2026-12-05': { title: 'なおした', at: 8 } });
  /* the old pieces are gone, an account no longer a favourite is not carried, another site's piece stays */
  assert.deepEqual([...s.m.keys()].sort(), ['another.sites.key', 'eventbook.accounts', 'eventbook.cache/sample_idol', 'eventbook.edits', 'eventbook.seen']);
  /* once: a second time changes nothing, nor does it when the page already keeps things the app's way */
  assert.equal(carryOver('eventbook.', s, '2026-12-02'), false);
  const mine = shelf({ ...OLD(), 'eventbook.accounts': '[]' });
  assert.equal(carryOver('eventbook.', mine), false);
  assert.equal(mine.m.has('event.accounts.v1'), true);
});

test('nothing kept before, or something unreadable: nothing happens; no room for what was read: the favourites and corrections still come over', () => {
  assert.equal(carryOver('eventbook.', shelf()), false);
  assert.equal(carryOver('eventbook.', shelf({ 'event.accounts.v1': '{oops' })), false);
  assert.equal(carryOver('eventbook.', shelf({ 'event.accounts.v1': '{"not":"a list"}' })), false);
  const tight = shelf(OLD(), k => k.startsWith('eventbook.cache/') || k === 'eventbook.seen');
  assert.equal(carryOver('eventbook.', tight, '2026-12-01'), true);
  assert.deepEqual([...tight.m.keys()].sort(), ['another.sites.key', 'eventbook.accounts', 'eventbook.edits']);
});
