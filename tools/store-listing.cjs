// tools/store-listing.cjs: the pictures Google Play asks for, made here from the page's own screens.
//
//   node tools/store-listing.cjs        (needs Playwright with its Chromium)
//
//   store/google-play/graphics/icon-512.png                       the icon, 512 × 512 (the mark of tools/make-icon.js)
//   store/google-play/graphics/feature-graphic-ja.jpg, -en, -fr   the wide picture at the top of the listing, 1024 × 500
//   store/google-play/graphics/phone-ja/*.jpg, phone-en/, phone-fr/ the phone's screens, 1080 × 1920 (9:16; two to eight are asked for)
//
// The screens are the page's own files as they lie in the repository (nothing is built), opened at a phone's
// width. The accounts and the posts in them are made up: the two readers of X are stood in for here, so
// nobody is asked and no real account's post or picture is in a picture (a real one would be somebody else's
// words in the owner's listing). The page's favourite from the start (@reply_news123, app/web.mjs) is told
// that it was put in already: it is a real account. The wide picture names no other company. The clock stands
// at noon of Tuesday 22 December 2026 in Japan. The words beside them (ja-JP/, en-US/, fr-FR/) are written by
// hand. The pictures are kept in the repository: run this again when the screens change.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const out = path.join(ROOT, 'store', 'google-play', 'graphics');
const NOW = '2026-12-22T03:00:00Z';
/* A group of three (its own account and two members: their names carry its short name in 【 】, and the page sets
   the group by itself), a singer, an actor, comedians and a writer. */
const NAMES = {
  sample_idol: 'ほしぞらパレット【ほしパレ】', sample_sora: 'そら【ほしパレ】', sample_hikari: 'ひかり【ほしパレ】',
  sample_singer: 'あおいろ音楽室', sample_actor: '森野さんぷる', sample_owarai: 'さんぷる寄席', sample_writer: '本田さんぷる',
};
/* Japan's time of each post: [day, hour:minute, words]. */
const POSTS = {
  sample_idol: [
    ['12-20', '20:00', '【出演情報】\n12/22(火)『サンプルアイドルまつり』\n📍新宿サンプルホール\nOPEN 18:30 / START 19:00\n出番 19:40〜\n前売 ¥2,500\nチケット→ https://t.livepocket.jp/e/sample'],
    ['12-19', '21:00', '【出演情報】\n12/26(土)『週末サンプルフェス』\n📍横浜サンプルアリーナ\nOPEN 10:30 / START 11:00\n出番 12:25〜'],
  ],
  sample_sora: [['12-22', '11:40', 'おはよう！レッスン行ってきます💪']],
  sample_hikari: [['12-22', '11:55', 'お昼はうどん🍜']],
  sample_singer: [
    ['12-21', '19:00', '【LIVE】明日！\n12/22(火) あおいろ音楽室 LIVE TOUR 2026 "blue"\n会場：渋谷サンプルホール\nOPEN 17:00 / START 18:00\n当日券あります'],
    ['12-18', '19:00', '12/26(土) あおいろ音楽室 LIVE TOUR 2026 "blue" 名古屋公演\n会場：名古屋サンプルホール\nOPEN 17:00 / START 18:00'],
  ],
  sample_actor: [
    ['12-17', '12:00', '舞台「さんぷるの森」\n12/24(木)〜12/27(日)\n会場：サンプル劇場（東京都）\nチケット発売中'],
    ['12-20', '12:00', '12/27(日) 映画『さんぷるの夏』公開記念舞台挨拶\n会場：サンプルシネマズ天神\n開演 13:00'],
  ],
  sample_owarai: [['12-21', '10:00', '12/22(火) サンプル寄席 冬の陣\n会場：なんばサンプル花月\n開場 18:30 / 開演 19:00']],
  sample_writer: [['12-20', '18:00', '12/23(水) 新刊発売記念トークショー＆サイン会\n会場：サンプル書店 新宿本店\n開演 19:00']],
};
const LANGS = ['ja', 'en', 'fr'];
const LOCALE = { ja: 'ja-JP', en: 'en-US', fr: 'fr-FR' };
const WORDS = {
  ja: { title: 'EventX', line: ['お気に入りの告知や予定を読み取って、', '端末の中の予定帳に。'], label: '🌟ほしパレ✨' },
  en: { title: 'EventX', line: ['The events and plans your favorites post,', 'in a date book on your device.'], label: '🌟HoshiPale✨' },
  fr: { title: 'EventX', line: ['Les événements et projets de vos favoris,', 'dans un agenda sur votre appareil.'], label: '🌟HoshiPale✨' },
};
/* The mark of the page's icon (tools/make-icon.js). */
const MARK = fs.readFileSync(path.join(__dirname, 'make-icon.js'), 'utf8').match(/<svg[\s\S]*?<\/svg>/)[0];
const W = 405, H = 720, SCALE = 1080 / W;            // 1080 × 1920

(async () => {
  /* The page's own files, as they lie in the repository. Only this computer can ask. */
  const TYPES = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.gz': 'application/gzip', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(ROOT, name.endsWith('/') ? name + 'index.html' : name);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(fs.readFileSync(file));
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${server.address().port}/`;
  fs.mkdirSync(out, { recursive: true });

  /* ---------- the icon and the wide picture ---------- */
  let browser = await chromium.launch();
  const draw = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  await draw.setContent(`<style>html,body{margin:0;background:#8FCDF7}svg{display:block;width:512px;height:512px}</style>${MARK}`);
  await draw.screenshot({ path: path.join(out, 'icon-512.png'), clip: { x: 0, y: 0, width: 512, height: 512 } });
  console.log('icon-512.png 512×512');
  const mark = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(MARK);
  await draw.setViewportSize({ width: 1024, height: 500 });
  for (const lang of LANGS) {
    const w = WORDS[lang];
    await draw.setContent(`<!doctype html><html lang="${lang}"><body style="margin:0;width:1024px;height:500px;display:flex;align-items:center;gap:44px;padding:0 64px;box-sizing:border-box;
      background:linear-gradient(120deg,#FFFFFF 0%,#E8F5FF 55%,#8FCDF7 130%);color:#1F2328;font-family:-apple-system,'Segoe UI','Hiragino Sans','Noto Sans JP','Noto Sans CJK JP',sans-serif">
      <img src="${mark}" width="216" height="216" style="flex:none;border-radius:48px;box-shadow:0 10px 30px rgba(31,130,208,.25)" alt="">
      <div><div style="font-size:84px;font-weight:700;line-height:1.15;letter-spacing:.01em">${w.title}</div>
      <div style="font-size:${lang === 'ja' ? 31 : 28}px;line-height:1.5;margin-top:18px;color:#3B4651">${w.line.join('<br>')}</div></div></body></html>`);
    await draw.screenshot({ path: path.join(out, `feature-graphic-${lang}.jpg`), type: 'jpeg', quality: 92 });
    console.log(`feature-graphic-${lang}.jpg 1024×500`);
  }
  await browser.close();

  /* ---------- the phone's screens ----------
     A browser of its own for each language, started in that language: the fields for a day and a time are
     drawn by the browser, in its own language and order. */
  const at = (day, hm) => Date.parse(`2026-${day}T${hm}:00+09:00`) / 1000;
  for (const lang of LANGS) {
    const w = WORDS[lang], dir = path.join(out, 'phone-' + lang), locale = LOCALE[lang];
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    browser = await chromium.launch({ args: ['--lang=' + locale], env: { ...process.env, LANGUAGE: locale.replace('-', '_'), LANG: locale.replace('-', '_') + '.UTF-8' } });
    const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true, locale, timezoneId: 'Asia/Tokyo' });
    const cors = { 'access-control-allow-origin': '*' };
    await context.route(u => !u.host.startsWith('127.0.0.1'), route => {
      const url = new URL(route.request().url()), m = /^\/2\/profile\/([^/]+)\/statuses$/.exec(url.pathname);
      if (url.host !== 'api.fxtwitter.com' || !m || !POSTS[m[1]]) return route.fulfill({ status: 404, json: { code: 404, message: 'not found' }, headers: cors });
      const h = m[1], n = Object.keys(POSTS).indexOf(h);
      const results = url.searchParams.get('cursor') ? [] : POSTS[h].map(([day, hm, text], i) => ({ id: String(9000 + n * 10 + i), author: { screen_name: h, name: NAMES[h] }, created_timestamp: at(day, hm), text }));
      return route.fulfill({ json: { code: 200, results, cursor: { bottom: 'older' } }, headers: cors });
    });
    /* The page's favourite from the start is a real account: it is told that it was put in already. */
    await context.addInitScript(() => { try { if (localStorage.getItem('eventx.firsts') == null) localStorage.setItem('eventx.firsts', '["reply_news123"]'); } catch (e) { /* no storage */ } });
    const page = await context.newPage();
    page.on('pageerror', e => { console.error('error in the page: ' + e.message); process.exitCode = 1; });
    await page.clock.install({ time: new Date(NOW) });
    let n = 0;
    const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(250); };
    const shot = async name => {
      await page.evaluate(() => { for (const x of document.querySelectorAll('.toast.on, #toast.on')) x.classList.remove('on'); document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
      await page.waitForTimeout(450);
      const file = `${String(++n).padStart(2, '0')}-${name}.jpg`;
      await page.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 90 });
      console.log(`phone-${lang}/${file}`);
    };
    /* (the element's top just under the bar at the top; or the top of the box it stands in, its day with it) */
    const under = async (sel, box) => page.evaluate(([s, box]) => { let el = document.querySelector(s); if (el && box) el = el.closest('.box') || el; const top = document.querySelector('.top'); if (el) window.scrollBy(0, el.getBoundingClientRect().top - top.getBoundingClientRect().bottom - 10); }, [sel, !!box]);

    await page.goto(base);
    await page.waitForSelector('#agree');
    if (lang !== 'ja') await page.click(`.welcome-lang button[data-value="${lang}"]`);
    await page.click('#agree');
    await page.waitForSelector('.hero h1');
    await go('#/add?q=' + encodeURIComponent(Object.keys(POSTS).map(h => '@' + h).join(' ')));
    await page.click('.result .card button.btn');
    await page.waitForSelector('.result .msg.good');
    /* The accounts are read two at a time, half a second apart: the clock is let run until all are. */
    for (let i = 0; i < 60; i++) {
      await page.clock.runFor(1000);
      if (i > 8 && await page.evaluate(() => !document.querySelector('#status[aria-busy="true"]'))) break;
    }
    await page.clock.runFor(3000);

    /* 1. today: the day's accounts, its days, the places with their numbers */
    await go('#/');
    await page.waitForSelector('#main details.ev');
    await page.evaluate(() => window.scrollTo(0, 0));
    await shot('today');
    /* 2. today's events beside the column of their start times, the plans told in passing among them (おはよう！レッスン, うどん) */
    await under('#main .box', true);
    await shot('today-events');
    /* 3. an event opened: its editing at once, the memo (the post's words) at its top */
    await page.click('#main details.ev[data-who~="sample_singer"] summary');
    await page.waitForSelector('#main details.ev[open] .edit .form');
    await under('#main details.ev[open]', true);
    await shot('event');
    await page.click('#main details.ev[open] .edit .form .links .btn:nth-child(2)');
    /* 4. the calendar, a Saturday chosen, its accounts large under it */
    await go('#/calendar?d=2026-12-26');
    await page.waitForSelector('.daysum');
    await page.evaluate(() => window.scrollTo(0, 0));
    await shot('calendar');
    /* 5. that day's accounts, its areas with their numbers, the button that adds an event, its events */
    await under('.dayfaces');
    await shot('calendar-day');
    /* 6. the favourites: the group above, the accounts under it; the group renamed by the reader */
    await go('#/favs');
    await page.click('.idol.fav[data-h="sample_idol"] .rename');
    await page.fill('dialog.name-box input', w.label);
    await page.click('dialog.name-box .save');
    await page.waitForFunction(() => !document.querySelector('dialog.name-box'));
    await page.evaluate(() => window.scrollTo(0, 0));
    await shot('favorites');
    /* 7. many events handed to Google Calendar at once (the calendar's foot) */
    await go('#/calendar?d=2026-12-22');
    await page.waitForSelector('#bulk');
    await page.evaluate(() => { document.getElementById('bulk').open = true; });
    await under('#bulk');
    await shot('google-calendar');
    /* 8. the settings: the language, the calendar, the length of an event */
    await go('#/settings');
    await page.evaluate(() => { for (const id of ['set-lang', 'set-cal', 'set-length']) { const d = document.getElementById(id); if (d) d.open = true; } window.scrollTo(0, 0); });
    await shot('settings');
    await context.close();
    await browser.close();
  }
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
