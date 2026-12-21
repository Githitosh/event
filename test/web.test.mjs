/* What only the web page has (app/web.mjs): the words of the terms that are true of a page, and what the
   page kept before it shared its code with the app, taken over. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES } from '../app/legal.mjs';
import { WEB_WORDS, webWords, renamed, carryOver, startWith, FIRST } from '../app/web.mjs';

const words = pg => [pg.title, pg.intro, ...pg.sections.flatMap(s => [s.h, ...s.p.flat()])].join('\n');

test('every passage the page says in its own words is found in the app\'s text, once', () => {
  const pages = structuredClone(PAGES);
  assert.deepEqual(webWords(pages), []);
  /* the same words come out each time they are said */
  const again = structuredClone(PAGES); webWords(again);
  assert.deepEqual(again, pages);
  /* and the app's own text is not touched by the saying */
  assert.match(words(PAGES.how.ja), /アプリ本体に画面とプログラムをすべて入れてあります/);
  /* the three languages, the same passages (French since 2026-12-12) */
  for (const l of ['en', 'fr']) assert.deepEqual(WEB_WORDS.filter(w => w[1] === 'ja').map(w => w[0]), WEB_WORDS.filter(w => w[1] === l).map(w => w[0]), l);
  assert.deepEqual(WEB_WORDS.filter(w => w[1] === 'en').map(w => w[4] || ''), WEB_WORDS.filter(w => w[1] === 'fr').map(w => w[4] || ''));
});

test('what is true of the app only is not said on the page', () => {
  const pages = structuredClone(PAGES);
  webWords(pages);
  const all = l => ['terms', 'privacy', 'how', 'licenses'].map(n => words(pages[n][l])).join('\n');
  const ja = all('ja'), en = all('en'), fr = all('fr');
  for (const gone of ['アプリ専用の保存領域', '本アプリ専用の保存領域', 'アプリ本体に画面とプログラムをすべて', 'ブラウザの保存領域（一定期間で消えることがあります）は使いません', '本アプリを削除すると', '本アプリの削除で', '同梱', 'Capacitor', 'node_modules', 'ローカル通知']) assert.equal(ja.includes(gone), false, gone);
  for (const gone of ["the App's own storage", "the app's own storage", 'are inside the app itself', 'Deleting the App erases', 'deleting the App, erases', 'an engine that is part of the App', 'Capacitor', 'node_modules', 'local notifications']) assert.equal(en.includes(gone), false, gone);
  /* what the page says instead */
  assert.match(ja, /ブラウザの保存領域（このサイト用）/); assert.match(ja, /7日間開かなかった場合/); assert.match(ja, /Web版では、通知（リマインダー）は使えません/); assert.match(ja, /ブラウザがページの控えを持つので、機内モードでも開いて/); assert.match(ja, /ブラウザが控えを消したあとは、開けません/);
  assert.match(en, /your browser's storage for this site/); assert.match(en, /seven days without a visit/); assert.match(en, /there are no reminders/); assert.match(en, /the browser keeps a copy of it, so it opens in flight mode/);
  /* in French too */
  for (const gone of ["Supprimer l'Application efface", "supprimer l'Application, efface", "stockage propre à l'Application", "stockage propre à l'application", "se trouvent dans l'application elle-même", "un moteur qui fait partie de l'Application", 'notifications locales', 'Capacitor', 'node_modules']) {
    assert.equal(fr.includes(gone), false, gone);
    assert.ok(['terms', 'privacy', 'how', 'licenses'].some(n => words(PAGES[n].fr).includes(gone)), 'in the app\'s text: ' + gone);
  }
  assert.match(fr, /le stockage de votre navigateur pour ce site/); assert.match(fr, /sept jours sans visite/); assert.match(fr, /il n'y a pas de rappels/); assert.match(fr, /le navigateur en garde une copie, elle s'ouvre donc en mode avion/);
  assert.match(fr, /github\.com\/Githitosh\/event\), dans vendor\/tesseract/);
  assert.equal(pages.licenses.fr.sections.length, 3);
  assert.match(ja, /github\.com\/Githitosh\/event）の vendor\/tesseract/);
  /* the licences: the engine and its data, not the app's foundation */
  assert.deepEqual(pages.licenses.ja.sections.map(s => s.h), ['tesseract.js 7.0.0 / tesseract.js-core 6.1.2', 'tessdata（日本語の学習データ）', 'Apache License 2.0 の全文']);
  assert.equal(pages.licenses.en.sections.length, 3);
  /* the rest is the app's text, word for word: the same sections, the same number of paragraphs */
  for (const n of ['terms', 'privacy', 'how']) for (const l of ['ja', 'en', 'fr']) {
    assert.deepEqual(pages[n][l].sections.map(s => s.p.flat().length), PAGES[n][l].sections.map(s => s.p.flat().length), n + '/' + l);
    assert.equal(pages[n][l].title, PAGES[n][l].title);
  }
  /* the liability the owner worded stays untouched */
  assert.equal(words(pages.terms.ja).split('\n').filter(x => /一切の責任を負いません/.test(x)).join(), words(PAGES.terms.ja).split('\n').filter(x => /一切の責任を負いません/.test(x)).join());
});

/* A stand-in for the browser's storage. */
const shelf = (start = {}, full = () => false) => {
  const m = new Map(Object.entries(start));
  return { m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { if (full(k)) throw new Error('no room'); m.set(k, String(v)); }, removeItem: k => { m.delete(k); },
    key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };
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

/* Every "eventbook" became "eventx" (the owner, 2026-12-21: 「全部eventbookはeventxにして」): what the page kept under
   eventbook.* is kept under eventx.*, once, nothing of it lost; what is kept under the new name already is the newer. */
test('what the page kept as eventbook.* is kept as eventx.*, once', () => {
  const s = shelf({
    'eventbook.agreed': '"2026-12-01"', 'eventbook.accounts': JSON.stringify([{ h: 'Sample_Idol', name: 'さんぷる', added: '2026-12-01' }]),
    'eventbook.firsts': '["reply_news123"]', 'eventbook.cache/sample_idol': '{"v":50}', 'eventbook.edits': '{"1:2026-12-05":{"title":"なおした","at":1}}',
    'eventx.settings': '{"lang":"en"}', 'eventbook.settings': '{"lang":"ja"}', 'another.sites.key': 'stays',
  });
  assert.equal(renamed('eventx.', s), 5);
  assert.deepEqual([...s.m.keys()].sort(), ['another.sites.key', 'eventx.accounts', 'eventx.agreed', 'eventx.cache/sample_idol', 'eventx.edits', 'eventx.firsts', 'eventx.settings']);
  assert.deepEqual(JSON.parse(s.m.get('eventx.accounts')).map(a => a.h), ['Sample_Idol']);
  assert.equal(s.m.get('eventx.settings'), '{"lang":"en"}');        // the newer stays
  /* once: nothing more to move; and then nothing is put in again (the favourite from the start was put in already) */
  assert.equal(renamed('eventx.', s), 0);
  assert.equal(carryOver('eventx.', s), false);
  assert.equal(startWith('eventx.', s, '2026-12-21'), false);
  assert.deepEqual(JSON.parse(s.m.get('eventx.accounts')).map(a => a.h), ['Sample_Idol']);
  /* no room for a piece: the old one stays, to be moved another time */
  const tight = shelf({ 'eventbook.accounts': '[]', 'eventbook.seen': '{}' }, k => k === 'eventx.seen');
  assert.equal(renamed('eventx.', tight), 1);
  assert.deepEqual([...tight.m.keys()].sort(), ['eventbook.seen', 'eventx.accounts']);
  /* storage that cannot be reached: nothing */
  assert.equal(renamed('eventx.', { get length() { throw new Error('refused'); } }), 0);
});

test('what the page kept before is taken over, once, under the app\'s names', () => {
  const s = shelf(OLD());
  assert.equal(carryOver('eventx.', s, '2026-12-01'), true);
  assert.deepEqual(JSON.parse(s.m.get('eventx.accounts')), [{ h: 'Sample_Idol', name: 'さんぷる', added: '2026-12-01' }, { h: 'hn_git', name: '', added: '2026-12-01' }]);
  assert.equal(JSON.parse(s.m.get('eventx.cache/sample_idol')).list.items.length, 1);
  assert.deepEqual(JSON.parse(s.m.get('eventx.seen')), { 901: { v: 6, at: 7, items: { srcs: [], items: [] } } });
  assert.deepEqual(JSON.parse(s.m.get('eventx.edits')), { '901:2026-12-05': { title: 'なおした', at: 8 } });
  /* the old pieces are gone, an account no longer a favourite is not carried, another site's piece stays */
  assert.deepEqual([...s.m.keys()].sort(), ['another.sites.key', 'eventx.accounts', 'eventx.cache/sample_idol', 'eventx.edits', 'eventx.seen']);
  /* once: a second time changes nothing, nor does it when the page already keeps things the app's way */
  assert.equal(carryOver('eventx.', s, '2026-12-02'), false);
  const mine = shelf({ ...OLD(), 'eventx.accounts': '[]' });
  assert.equal(carryOver('eventx.', mine), false);
  assert.equal(mine.m.has('event.accounts.v1'), true);
});

test('nothing kept before, or something unreadable: nothing happens; no room for what was read: the favourites and corrections still come over', () => {
  assert.equal(carryOver('eventx.', shelf()), false);
  assert.equal(carryOver('eventx.', shelf({ 'event.accounts.v1': '{oops' })), false);
  assert.equal(carryOver('eventx.', shelf({ 'event.accounts.v1': '{"not":"a list"}' })), false);
  const tight = shelf(OLD(), k => k.startsWith('eventx.cache/') || k === 'eventx.seen');
  assert.equal(carryOver('eventx.', tight, '2026-12-01'), true);
  assert.deepEqual([...tight.m.keys()].sort(), ['another.sites.key', 'eventx.accounts', 'eventx.edits']);
});

test('a favourite from the start: put in once, after what was kept, and not put back once taken out', () => {
  /* The owner (2026-12-04): 「@reply_news123のアカウントはお気に入り、デフォルトに入れておいて」. */
  assert.deepEqual(FIRST, ['reply_news123']);
  /* a new reader: it is the favourites */
  const fresh = shelf();
  assert.equal(startWith('eventx.', fresh, '2026-12-04'), true);
  assert.deepEqual(JSON.parse(fresh.m.get('eventx.accounts')), [{ h: 'reply_news123', name: '', added: '2026-12-04' }]);
  assert.deepEqual(JSON.parse(fresh.m.get('eventx.firsts')), ['reply_news123']);
  /* taken out of the favourites, it is not put back */
  fresh.setItem('eventx.accounts', '[]');
  assert.equal(startWith('eventx.', fresh, '2026-12-05'), false);
  assert.equal(fresh.m.get('eventx.accounts'), '[]');
  /* a reader with favourites: after them; one who has it already: nothing is changed but the mark */
  const kept = shelf({ 'eventx.accounts': JSON.stringify([{ h: 'Sample_Idol', name: 'さんぷる', added: '2026-12-01', label: 'ほし' }]) });
  assert.equal(startWith('eventx.', kept, '2026-12-04'), true);
  assert.deepEqual(JSON.parse(kept.m.get('eventx.accounts')).map(a => a.h), ['Sample_Idol', 'reply_news123']);
  assert.equal(JSON.parse(kept.m.get('eventx.accounts'))[0].label, 'ほし');
  const has = shelf({ 'eventx.accounts': JSON.stringify([{ h: 'Reply_News123', name: 'Reply News', added: '2026-12-01' }]) });
  assert.equal(startWith('eventx.', has, '2026-12-04'), false);
  assert.deepEqual(JSON.parse(has.m.get('eventx.accounts')), [{ h: 'Reply_News123', name: 'Reply News', added: '2026-12-01' }]);
  assert.deepEqual(JSON.parse(has.m.get('eventx.firsts')), ['reply_news123']);
  /* what the page kept before comes over first, and it comes after */
  const old = shelf(OLD());
  carryOver('eventx.', old, '2026-12-04'); startWith('eventx.', old, '2026-12-04');
  assert.deepEqual(JSON.parse(old.m.get('eventx.accounts')).map(a => a.h), ['Sample_Idol', 'hn_git', 'reply_news123']);
  /* no room: nothing is marked, and it is put in another time */
  const full = shelf({}, () => true);
  assert.equal(startWith('eventx.', full), false);
  assert.equal(full.m.size, 0);
  /* something unreadable kept: taken as nothing */
  const odd = shelf({ 'eventx.firsts': '{oops' });
  assert.equal(startWith('eventx.', odd, '2026-12-04'), true);
  /* the terms, the privacy policy and the page "App" say that it is read */
  const pages = structuredClone(PAGES); webWords(pages);
  for (const n of ['terms', 'privacy', 'how']) for (const l of ['ja', 'en', 'fr']) assert.match(words(pages[n][l]), /@reply_news123/, n + '/' + l);
});

/* The day the terms say they were last updated follows their words. When the Terms of Use or the Privacy Policy
   change (app/legal.mjs, or the page's own words of them in app/web.mjs), the day changes with them: UPDATED or
   WEB_DATED is set to the day of the change, and its words' mark here with it (the test says the new mark). */
test('the day the terms were last updated is the day their words last changed', async () => {
  const { createHash } = await import('node:crypto');
  const legal = await import('../app/legal.mjs');
  const web = await import('../app/web.mjs');
  const mark = x => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
  assert.deepEqual([legal.UPDATED, mark([legal.PAGES.terms, legal.PAGES.privacy])], ['2026-12-21', 'bb91aaf93f16b1f8']);
  assert.deepEqual([web.WEB_DATED, mark(web.WEB_WORDS.filter(w => w[0] === 'terms' || w[0] === 'privacy'))], ['2026-12-17', '9b7287b1ae68766b']);
  /* the page says the later of the two; an earlier day moves nothing */
  legal.updatedOn('2026-12-01');
  assert.equal(legal.UPDATED, '2026-12-21');
  legal.updatedOn(web.WEB_DATED);
  assert.equal(legal.UPDATED, '2026-12-21');
  legal.updatedOn('2026-12-31');
  assert.equal(legal.UPDATED, '2026-12-31');
});
