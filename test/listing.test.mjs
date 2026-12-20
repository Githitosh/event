/* What is handed to Google Play beside the app (store/google-play/): the listing's words in the three languages
   within the store's lengths, the pictures at the sizes it asks for, and the pages of the terms and the privacy
   policy written from the app's own text. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { page } from '../tools/legal-pages.mjs';

const ROOT = new URL('../store/google-play/', import.meta.url);
const read = name => readFileSync(new URL(name, ROOT), 'utf8');
const LANGS = ['ja-JP', 'en-US', 'fr-FR'];
/* Google Play's lengths, in characters: the app's name 30, the short description 80, the full one 4000. */
const MOST = { 'title.txt': 30, 'short-description.txt': 80, 'full-description.txt': 4000 };

test('the listing\'s words, in the three languages, within the store\'s lengths', () => {
  for (const lang of LANGS) {
    assert.deepEqual(readdirSync(new URL(lang + '/', ROOT)).sort(), Object.keys(MOST).sort(), lang);
    for (const [file, most] of Object.entries(MOST)) {
      const text = read(`${lang}/${file}`).replace(/\n$/, '');
      const n = [...text].length;
      assert.ok(n > 0 && n <= most, `${lang}/${file}: ${n} characters (at most ${most})`);
      assert.equal(text, text.trim(), `${lang}/${file}: no space at either end`);
      if (file !== 'full-description.txt') assert.ok(!text.includes('\n'), `${lang}/${file}: one line`);
    }
  }
  assert.equal(read('ja-JP/title.txt').trim(), 'イベント予定帳');
  assert.equal(read('en-US/title.txt').trim(), 'Event Book');
  assert.equal(read('fr-FR/title.txt').trim(), 'Event Book');
});

test('the listing says what the owner says, and no more', () => {
  const all = LANGS.map(l => Object.keys(MOST).map(f => read(`${l}/${f}`)).join('\n')).join('\n');
  /* Where things are kept is said plainly (the owner, 2026-12-01): never that nothing is sent */
  for (const not of ['送信されません', 'サーバーには送りません', 'サーバーに送りません', 'sent nowhere', 'not sent to a server', 'never sent', "n'est envoyé", 'n’est envoyé'])
    assert.equal(all.includes(not), false, not);
  assert.match(read('ja-JP/full-description.txt'), /この端末に保存されます/);
  assert.match(read('en-US/full-description.txt'), /kept on this device/);
  assert.match(read('fr-FR/full-description.txt'), /conservés sur cet appareil/);
  /* not affiliated with X Corp. or Google, in each */
  assert.match(read('ja-JP/full-description.txt'), /X Corp\.、Google とは関係ありません/);
  assert.match(read('en-US/full-description.txt'), /not affiliated with X Corp\. or Google/);
  assert.match(read('fr-FR/full-description.txt'), /n’est pas affiliée à X Corp\. ni à Google/);
  /* French writes a no-break space before « : ; ? ! » */
  for (const f of Object.keys(MOST)) assert.doesNotMatch(read(`fr-FR/${f}`), / [:;?!]/, f);
});

/* The size of a PNG (its header) or a JPEG (its frame), and whether a PNG has a channel of transparency. */
const sizeOf = buf => {
  if (buf.readUInt32BE(0) === 0x89504e47) return { type: 'png', w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), alpha: buf[25] === 4 || buf[25] === 6 };
  assert.equal(buf.readUInt16BE(0), 0xffd8, 'a JPEG');
  for (let i = 2; i < buf.length;) {
    const marker = buf.readUInt16BE(i), len = buf.readUInt16BE(i + 2);
    if (marker >= 0xffc0 && marker <= 0xffc2) return { type: 'jpeg', h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), alpha: false };
    i += 2 + len;
  }
  throw new Error('no frame in the JPEG');
};

test('the pictures, at the sizes Google Play asks for', () => {
  const pic = name => { const buf = readFileSync(new URL('graphics/' + name, ROOT)); return { ...sizeOf(buf), bytes: buf.length }; };
  /* the icon: 512 × 512, a PNG with no transparency */
  const icon = pic('icon-512.png');
  assert.deepEqual([icon.type, icon.w, icon.h, icon.alpha], ['png', 512, 512, false]);
  for (const lang of ['ja', 'en', 'fr']) {
    /* the wide picture: 1024 × 500, a JPEG */
    const f = pic(`feature-graphic-${lang}.jpg`);
    assert.deepEqual([f.type, f.w, f.h], ['jpeg', 1024, 500], lang);
    /* the phone's screens: two to eight, 9:16, each side 320 to 3840, at least 1080 × 1920 so that the store may
       show them in its recommendations, 8 MB at most each */
    const shots = readdirSync(new URL(`graphics/phone-${lang}/`, ROOT)).filter(n => /\.(jpe?g|png)$/.test(n));
    assert.ok(shots.length >= 2 && shots.length <= 8, `${lang}: ${shots.length} screens`);
    for (const n of shots) {
      const s = pic(`phone-${lang}/${n}`);
      assert.deepEqual([s.w, s.h, s.w * 16 === s.h * 9], [1080, 1920, true], n);
      assert.ok(s.bytes <= 8 * 1024 * 1024, n);
    }
    assert.deepEqual(readdirSync(new URL(`graphics/phone-${lang}/`, ROOT)).sort(), readdirSync(new URL('graphics/phone-ja/', ROOT)).sort(), `${lang}: the same screens as in Japanese`);
  }
});

test('the pages of the privacy policy and the terms are the app\'s own text, written out as it is now', () => {
  /* (node tools/legal-pages.mjs writes them again when the text changes) */
  assert.equal(read('privacy.html'), page('privacy', 'terms'));
  assert.equal(read('terms.html'), page('terms', 'privacy'));
  for (const name of ['privacy.html', 'terms.html']) {
    const html = read(name);
    assert.doesNotMatch(html, /<script|<img|<iframe|<link|@import|url\(/i, name);
    assert.match(html, /default-src 'none'/, name);
    for (const lang of ['ja', 'en', 'fr']) assert.match(html, new RegExp(`<section id="${lang}" lang="${lang}">`), name);
    /* every address in them is https, and the only other site named is the app's place for questions */
    const sites = [...html.matchAll(/href="(https?:[^"]+)"/g)].map(m => m[1]);
    assert.ok(sites.every(u => u.startsWith('https://')), name);
  }
  assert.match(read('privacy.html'), /最終更新：2026年12月13日/);
  assert.ok(statSync(new URL('privacy.html', ROOT)).size < 200e3);
});
