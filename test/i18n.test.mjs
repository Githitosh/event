/* The app's words: both languages have the same ones, and the screens ask for none that is missing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { WORDS, LANGS, words, langOf, kindWord, prefWord, KIND_NAMES, PREF_NAMES } from '../lib/i18n.mjs';
import { PREFS } from '../lib/places.mjs';
import { DAYS_BEFORE } from '../lib/reminders.mjs';
import { PAGES } from '../app/legal.mjs';

test('Japanese, English and French have the same words, of the same kind', () => {
  assert.deepEqual(Object.keys(WORDS).sort(), [...LANGS].sort());
  for (const l of ['en', 'fr']) {
    assert.deepEqual(Object.keys(WORDS.ja).sort(), Object.keys(WORDS[l]).sort(), l);
    for (const k of Object.keys(WORDS.ja)) {
      assert.equal(typeof WORDS.ja[k], typeof WORDS[l][k], l + ': ' + k);
      if (typeof WORDS.ja[k] === 'string') assert.deepEqual((WORDS.ja[k].match(/\{\d\}/g) || []).sort(), (WORDS[l][k].match(/\{\d\}/g) || []).sort(), l + ': ' + k);
    }
  }
  /* each language is named in its own words in all three, so that it is found whatever the language in use */
  for (const l of LANGS) assert.deepEqual(LANGS.map(x => WORDS[l]['set.lang.' + x]), ['日本語', 'English', 'Français'], l);
});

test('every word a screen asks for is there', async () => {
  const dir = new URL('../app/', import.meta.url);
  const asked = new Set();
  for (const f of await readdir(dir)) {
    const code = await readFile(new URL(f, dir), 'utf8');
    for (const m of code.matchAll(/\bt\('([a-zA-Z.]+)'/g)) asked.add(m[1]);
  }
  for (const m of (await readFile(new URL('../index.html', import.meta.url), 'utf8')).matchAll(/data-t(?:-label)?="([^"]+)"/g)) asked.add(m[1]);
  assert.ok(asked.size > 100);
  for (const k of asked) assert.ok(k in WORDS.ja || /\.$/.test(k), 'missing: ' + k);
  /* The words made of a stem and an ending (t('state.' + x), t('why.' + x), t('cal.holidays.' + region)) */
  for (const k of ['state.unread', 'state.locked', 'state.notfound', 'why.notfound', 'why.busy', 'why.offline', 'why.other', 'cal.holidays.jp', 'cal.holidays.us', 'cal.holidays.none']) assert.ok(k in WORDS.ja, k);
  /* The days a reminder can come before an event: a word for each (t('set.remind.days.' + n)). */
  for (const n of DAYS_BEFORE) assert.ok('set.remind.days.' + n in WORDS.ja, 'set.remind.days.' + n);
});

test('the values take their places; a missing word shows as its key', () => {
  const ja = words('ja'), en = words('en');
  assert.deepEqual([ja('status.reading', 2, 5), en('status.reading', 2, 5)], ['読み取り中… 2/5', 'Reading… 2/5']);
  assert.deepEqual([ja('n.events', 1), en('n.events', 1), en('n.events', 3), en('count.events', 1), en('count.events', 0)], ['1件', '1 event', '3 events', ' event', ' events']);
  assert.deepEqual([en('ev.others', 2), ja('ev.others', 2)], [' and 2 more', ' ほか2組']);
  assert.equal(en('no.such.word'), 'no.such.word');
  assert.equal(words('de')('tab.home'), '今日');   // Japanese when the language is not one of the three
  assert.deepEqual([langOf('ja'), langOf('en'), langOf('fr'), langOf('de'), langOf()], ['ja', 'en', 'fr', 'ja', 'ja']);
  /* French: the singular for none and one */
  const fr = words('fr');
  assert.deepEqual([fr('tab.home'), fr('status.reading', 2, 5), fr('n.events', 0), fr('n.events', 1), fr('n.events', 3), fr('count.events', 1), fr('count.events', 2), fr('ev.others', 1), fr('ev.others', 2), fr('cal.day', 0)],
    ["Aujourd'hui", 'Lecture… 2/5', '0 événement', '1 événement', '3 événements', ' événement', ' événements', ' et 1 autre', ' et 2 autres', 'aucun événement']);
});

test("the app's own words for an event, in English; what a post wrote stays as it was written", () => {
  assert.deepEqual([kindWord('フェス', 'en'), kindWord('フェス', 'ja'), kindWord('なにか', 'en'), kindWord('', 'en')], ['Festival', 'フェス', 'なにか', '']);
  assert.deepEqual([prefWord('東京都', 'en'), prefWord('東京都', 'ja'), prefWord('大阪府', 'en')], ['Tokyo', '東京都', 'Osaka']);
  /* in French: the kinds in French, the prefectures by their names in Latin letters, as in English */
  assert.deepEqual([kindWord('フェス', 'fr'), kindWord('サイン会', 'fr'), kindWord('なにか', 'fr'), prefWord('東京都', 'fr'), prefWord('北海道', 'fr')], ['Festival', 'Séance de dédicaces', 'なにか', 'Tokyo', 'Hokkaido']);
  assert.deepEqual([...PREF_NAMES].sort(), [...PREFS].sort());
  assert.ok(KIND_NAMES.length >= 19);
});

test('the terms and the privacy policy are whole in the three languages', () => {
  for (const [name, page] of Object.entries(PAGES)) {
    assert.equal(page.ja.sections.length, page.en.sections.length, name);
    assert.equal(page.ja.sections.length, page.fr.sections.length, name);
    for (const l of LANGS) {
      assert.ok(page[l].title && page[l].intro, name);
      for (const s of page[l].sections) { assert.ok(s.h && s.p.length, name); for (const x of s.p.flat()) assert.equal(typeof x, 'string'); }
    }
  }
  /* The two languages say the same things in the same order: paragraph for paragraph, list for list. */
  const shape = page => page.sections.map(s => s.p.map(x => (Array.isArray(x) ? x.length : 'p')));
  for (const [name, page] of Object.entries(PAGES)) for (const l of ['en', 'fr']) assert.deepEqual(shape(page.ja), shape(page[l]), name + '/' + l);
  /* the headings are numbered alike */
  for (const n of ['terms', 'privacy']) assert.deepEqual(PAGES[n].fr.sections.map(s => s.h.split(' ')[0]), PAGES[n].ja.sections.map(s => s.h.split(' ')[0]), n);
  /* The owner's wording (AGENTS.md): the risks are named, and of every one of them, as of anything
     else, the terms say that no responsibility whatsoever is borne. Where things are kept is said
     plainly: nothing about servers or sending. */
  const said = { ja: '一切の責任を負いません。', en: 'bears no responsibility whatsoever', fr: "n'assume aucune responsabilité, de quelque nature que ce soit" };
  for (const l of LANGS) {
    const part = n => JSON.stringify(PAGES.terms[l].sections.find(s => s.h.startsWith(n + '.')));
    assert.ok(PAGES.terms[l].sections.find(s => s.h.startsWith('9.')).p.find(Array.isArray).length >= 12, 'the risks, one by one');
    assert.ok(part(9).includes(said[l]), 'the risks: ' + l);
    assert.ok(part(10).includes(said[l]), 'the disclaimer: ' + l);
    /* Changes, fixes and updates, what the developer did not intend, and cyberattacks: among the risks
       and among what no responsibility is borne for; and the user holds the developer responsible for
       nothing to do with the app. */
    for (const word of ({ ja: ['アップデート', '意図していない', 'サイバー攻撃', '個人情報'], en: ['update', 'did not intend', 'yberattacks', 'personal'], fr: ['mise à jour', "n'avait pas prévu", 'cyberattaques', 'personnelles'] })[l]) {
      assert.ok(part(9).includes(word) && part(10).includes(word), word);
    }
    assert.ok(part(10).includes({ ja: '一切の責任を問わない', en: 'You do not hold the developer responsible for anything whatsoever', fr: 'Vous ne tenez le développeur pour responsable de quoi que ce soit' }[l]), 'not held responsible: ' + l);
    /* The privacy policy says the same of a leak, and points to the terms. */
    assert.ok(JSON.stringify(PAGES.privacy[l]).includes({ ja: '漏えい、流出、消失、破損、第三者による取得や悪用などについて、開発者は一切の責任を負いません。', en: 'bears no responsibility whatsoever for a leak', fr: "n'assume aucune responsabilité, de quelque nature que ce soit, en cas de fuite" }[l]), 'the privacy policy: ' + l);
    assert.doesNotMatch(JSON.stringify([PAGES.terms[l], PAGES.privacy[l]]), /サーバー|送信|server|sent (?:nowhere|to )|serveur|envoy/i);
  }
  const text = l => JSON.stringify([PAGES.terms[l], PAGES.privacy[l]]);
  for (const l of LANGS) for (const host of ['api.fxtwitter.com', 'api.vxtwitter.com', 'pbs.twimg.com']) assert.ok(text(l).includes(host), host);
});
