/* tools/legal-pages.mjs: the app's Terms of Use and Privacy Policy as web pages, for Google Play.

     node tools/legal-pages.mjs        writes store/google-play/privacy.html and store/google-play/terms.html

   Google Play asks for the address of a privacy policy on the web. These pages are the very text the app shows
   (app/legal.mjs), in Japanese, English and French, with the day they were last updated (UPDATED): the app's
   text, not the page's (the page says some passages in its own words, app/web.mjs, which are not used here). They
   are plain pages: no script, nothing loaded from another site. They are published with the site:
     https://githitosh.github.io/event/store/google-play/privacy.html
   Run this again whenever the text changes (test/listing.test.mjs fails until it is). */
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { PAGES, UPDATED } from '../app/legal.mjs';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'store', 'google-play');
const LANGS = ['ja', 'en', 'fr'];
const NAMES = { ja: '日本語', en: 'English', fr: 'Français' };
const APP = { ja: 'イベント予定帳', en: 'Event Book', fr: 'Event Book' };
const MONTHS = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] };
const [y, m, d] = UPDATED.split('-').map(Number);
const DAY = { ja: `${y}年${m}月${d}日`, en: `${MONTHS.en[m - 1]} ${d}, ${y}`, fr: `${d === 1 ? '1er' : d} ${MONTHS.fr[m - 1]} ${y}` };
const SAID = { ja: '最終更新：', en: 'Last updated: ', fr: 'Dernière mise à jour\u00a0: ' };

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const linked = s => esc(s).replace(/https:\/\/[^\s<）)」]+/g, u => `<a href="${u}">${u}</a>`);
const body = (p, lang) => `<section id="${lang}" lang="${lang}">
<h1>${esc(p.title)}</h1>
<p class="note">${esc(APP[lang])} ・ ${esc(SAID[lang] + DAY[lang])}</p>
${p.intro ? `<p>${linked(p.intro)}</p>\n` : ''}${p.sections.map(s => `<h2>${esc(s.h)}</h2>\n${s.p.map(x => (Array.isArray(x) ? `<ul>\n${x.map(li => `<li>${linked(li)}</li>`).join('\n')}\n</ul>` : `<p>${linked(x)}</p>`)).join('\n')}`).join('\n')}
</section>`;
export const page = (name, other) => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="color-scheme" content="light dark">
<title>${LANGS.map(l => esc(PAGES[name][l].title)).filter((t, i, all) => all.indexOf(t) === i).join(' / ')} ｜ イベント予定帳 (Event Book)</title>
<style>
:root { color-scheme: light dark; --ink: #1F2328; --sub: #59636E; --ground: #FFFFFF; --line: #D0D7DE; --link: #0969DA; }
@media (prefers-color-scheme: dark) { :root { --ink: #E6EDF3; --sub: #9198A1; --ground: #0D1117; --line: #3D444D; --link: #4493F8; } }
body { margin: 0 auto; max-width: 720px; padding: 24px 16px 64px; background: var(--ground); color: var(--ink); font: 16px/1.75 -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", Meiryo, sans-serif; overflow-wrap: anywhere; }
a { color: var(--link); }
h1 { font-size: 24px; line-height: 1.3; margin: 0 0 4px; } h2 { font-size: 17px; line-height: 1.4; margin: 28px 0 6px; } p { margin: 8px 0 0; } ul { margin: 8px 0 0; padding-left: 1.3em; }
.note { color: var(--sub); font-size: 13px; } nav { font-size: 14px; margin-bottom: 20px; }
section + section { margin-top: 56px; padding-top: 32px; border-top: 1px solid var(--line); }
</style>
</head>
<body>
<nav>${LANGS.map(l => `<a href="#${l}" lang="${l}">${NAMES[l]}</a>`).join(' ・ ')} ・ <a href="${other}.html">${esc(PAGES[other].ja.title)}</a></nav>
${LANGS.map(l => body(PAGES[name][l], l)).join('\n')}
</body>
</html>
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, 'privacy.html'), page('privacy', 'terms'));
  writeFileSync(path.join(out, 'terms.html'), page('terms', 'privacy'));
  console.log('store/google-play/privacy.html, store/google-play/terms.html');
}
