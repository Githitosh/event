/* web.cjs: what only the web page has, in a browser the width of a phone (the journey the page shares
   with its app is test/e2e/run.cjs).

     node test/e2e/web.cjs        (needs Playwright with its Chromium)

   The two readers of X are stood in for here, so the test asks nobody; the clock is set to noon of
   1 December 2026 in Japan. What this shows: what the page kept before it shared its code with the app
   is there after the first screen; the terms say what is true of a page; reminders say that they are
   not here; pulling the page down reads the favourites again; the page opens with no connection once it
   has been opened; and it loads itself again when the site was published anew. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium, devices } = require('playwright');

const NOW = '2026-12-01T03:00:00Z';
const ROOT = path.resolve(__dirname, '..', '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.gz': 'application/gzip', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const POST = { id: '1001', at: '2026-11-29T03:00:00Z', text: '【出演情報】\n12/5(土)『サンプルフェス 冬の陣』\n📍新宿BLAZE\nOPEN 17:30 / START 18:00' };

(async () => {
  /* The site: its files as they lie in the repository, with the time it was "published" (the test moves it). */
  /* (and the owner's list of what the first cuts say, cuts.json: made up for the test, lib/cuts.mjs) */
  const site = { published: Date.parse('2026-11-30T10:00:00Z'), mark: 'one', asked: [], cuts: { reply_news123: [{ post: '2007', text: 'おはよう☼' }] } };
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(ROOT, name.endsWith('/') ? name + 'index.html' : name);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
    site.asked.push(req.method + ' ' + name);
    if (name === '/cuts.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'max-age=600' }).end(JSON.stringify(site.cuts)); return; }
    const head = { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'last-modified': new Date(site.published).toUTCString(), 'cache-control': 'max-age=600' };
    if (req.method === 'HEAD') { res.writeHead(200, head).end(); return; }
    res.writeHead(200, head).end(name.endsWith('/') ? fs.readFileSync(file, 'utf8').replace('</body>', `<i id="mark" hidden>${site.mark}</i></body>`) : fs.readFileSync(file));
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, hasTouch: true });
  const net = { asked: [] }, trouble = [];
  const CUT = 'pbs.twimg.com/amplify_video_thumb/2100000000000002004/img/SampleCut1.jpg', YELLOW_CUT = 'pbs.twimg.com/amplify_video_thumb/2100000000000002005/img/SampleCut2.jpg', TWO_CUT = 'pbs.twimg.com/amplify_video_thumb/2100000000000002006/img/SampleCut3.jpg';
  const LISTED_CUT = 'pbs.twimg.com/amplify_video_thumb/2100000000000002007/img/SampleCut4.jpg';
  await context.route(u => ['api.fxtwitter.com', 'api.vxtwitter.com', 'pbs.twimg.com'].includes(u.host), route => {
    const url = new URL(route.request().url());
    net.asked.push(url.host + url.pathname);
    const m = /^\/2\/profile\/([^/]+)\/statuses$/.exec(url.pathname);
    /* (the favourite the page has from the start: a post made up for the test) */
    if (url.host === 'api.fxtwitter.com' && m && m[1] === 'reply_news123') {
      const by = { screen_name: 'reply_news123', name: 'さんぷるニュース' }, at = s => Date.parse(NOW) / 1000 - s;
      /* (its news: a short video whose first cut names the news in large letters; the still is made up for the test, test/e2e/cut.jpg) */
      const video = { type: 'video', url: 'https://video.twimg.com/amplify_video/2100000000000002004/vid/avc1/1080x1920/sample.mp4', thumbnail_url: 'https://' + CUT, duration: 3.2, width: 1080, height: 1920 };
      /* (and one whose letters are yellow with a black edge, pressed to fit the width: test/e2e/cut-yellow.jpg, made up too) */
      const yellow = { ...video, url: 'https://video.twimg.com/amplify_video/2100000000000002005/vid/avc1/1080x1920/sample.mp4', thumbnail_url: 'https://' + YELLOW_CUT };
      /* (and one of two yellow lines, the first ending in a wave dash the engine reads as ー, the second under half as high:
         test/e2e/cut-two.jpg, made up too) */
      const two = { ...video, url: 'https://video.twimg.com/amplify_video/2100000000000002006/vid/avc1/1080x1920/sample.mp4', thumbnail_url: 'https://' + TWO_CUT };
      /* (and one whose first cut the owner's list names: its still is never asked for, and stands nowhere) */
      const listed = { ...video, url: 'https://video.twimg.com/amplify_video/2100000000000002007/vid/avc1/1080x1920/sample.mp4', thumbnail_url: 'https://' + LISTED_CUT };
      const results = url.searchParams.get('cursor') ? [] : [{ id: '2007', author: by, created_timestamp: at(240), text: '2026年12月1日（火）\nニュース速報', media: { all: [listed], videos: [listed] } },
        { id: '2006', author: by, created_timestamp: at(300), text: '2026年12月1日（火）\nニュース速報', media: { all: [two], videos: [two] } },
        { id: '2005', author: by, created_timestamp: at(360), text: '2026年12月1日（火）\nニュース速報', media: { all: [yellow], videos: [yellow] } },
        { id: '2004', author: by, created_timestamp: at(420), text: '2026年12月1日（火）\nニュース速報', media: { all: [video], videos: [video] } },
        { id: '2003', author: by, created_timestamp: at(480), text: 'おやすみ' }, { id: '2002', author: by, created_timestamp: at(540), text: 'おはよう！かわいい！☀️' },
        { id: '2001', author: by, created_timestamp: at(600), text: '12/6(日)『サンプル朗読会』\n@ 新宿BLAZE\nOPEN 13:30 / START 14:00' }];
      return route.fulfill({ json: { code: 200, results, cursor: { bottom: 'older' } }, headers: { 'access-control-allow-origin': '*' } });
    }
    if (url.host + url.pathname === CUT) return route.fulfill({ body: fs.readFileSync(path.join(__dirname, 'cut.jpg')), contentType: 'image/jpeg', headers: { 'access-control-allow-origin': '*' } });
    if (url.host + url.pathname === YELLOW_CUT) return route.fulfill({ body: fs.readFileSync(path.join(__dirname, 'cut-yellow.jpg')), contentType: 'image/jpeg', headers: { 'access-control-allow-origin': '*' } });
    if (url.host + url.pathname === TWO_CUT) return route.fulfill({ body: fs.readFileSync(path.join(__dirname, 'cut-two.jpg')), contentType: 'image/jpeg', headers: { 'access-control-allow-origin': '*' } });
    if (url.host === 'api.fxtwitter.com' && m && m[1] === 'sample_idol') {
      const results = url.searchParams.get('cursor') ? [] : [{ id: POST.id, author: { screen_name: 'sample_idol', name: 'ほしぞらパレット' }, created_timestamp: Date.parse(POST.at) / 1000, text: POST.text }];
      return route.fulfill({ json: { code: 200, results, cursor: { bottom: 'older' } }, headers: { 'access-control-allow-origin': '*' } });
    }
    return route.fulfill({ status: 404, json: { code: 404 }, headers: { 'access-control-allow-origin': '*' } });
  });
  /* The connection as the test says it is. The network is really cut (setOffline); what the browser says
     of it (navigator.onLine and its events), which this browser leaves unchanged when the network is cut
     this way, is said here, as in the journey the page shares with its app. */
  await context.addInitScript(() => {
    window.__off = sessionStorage.getItem('__off') === '1';
    Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get: () => !window.__off });
  });
  /* The favourite the page has from the start (app/web.mjs startWith) is put out of the way of the steps
     that look at other things, as though it was put in already; the last step looks at it. */
  await context.addInitScript(() => { try { if (sessionStorage.getItem('__firsts') !== 'on' && localStorage.getItem('eventbook.firsts') == null) localStorage.setItem('eventbook.firsts', '["reply_news123"]'); } catch (e) { /* no storage */ } });
  const page = await context.newPage();
  page.on('pageerror', e => trouble.push('error: ' + e.message));
  /* (the engine that reads pictures says which of its settings it has not: as in the app's journey, run.cjs, that is no trouble) */
  page.on('console', m => { if (m.type() === 'error' && !/ERR_INTERNET_DISCONNECTED|ERR_FAILED|404|Failed to load resource|^Warning: Parameter not found/i.test(m.text())) trouble.push('console: ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.clock.install({ time: new Date(NOW) });
  const text = sel => page.locator(sel).first().innerText();
  /* The settings' parts are closed until they are pressed: the journey opens them all when it goes there. */
  const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(200); if (/^#\/settings/.test(hash)) await page.evaluate(() => { for (const d of document.querySelectorAll('details.fold:not([open])')) d.open = true; }); };
  const step = async (name, run) => { process.stdout.write('· ' + name + ' … '); await run(); console.log('ok'); };
  const kept = () => page.evaluate(() => Object.keys(localStorage).sort());
  const connection = async on => {
    await page.evaluate(v => { sessionStorage.setItem('__off', v ? '0' : '1'); window.__off = !v; window.dispatchEvent(new Event(v ? 'online' : 'offline')); }, on);
    await context.setOffline(!on);
  };
  /* A finger pulls the screen down from its top (from the bar at the top: nothing there is a field): every favourite is
     read again, and the page asks its own site whether it was published anew. → whether the mark was far enough down */
  const pullDown = async (x = 195, y = 28) => {
    const cdp = await context.newCDPSession(page);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([a, b]) => ({ x: a, y: b })) });
    await touch('touchStart', [[x, y]]);
    for (let i = 1; i <= 12; i++) { await touch('touchMove', [[x, y + i * 15]]); await page.waitForTimeout(16); }
    const ready = await page.evaluate(() => document.getElementById('pull').classList.contains('ready'));
    await touch('touchEnd', []);
    await cdp.detach();
    return ready;
  };
  /* What is handed to the share sheet, and what is copied, as the page hands them (the browser's own are stood in for). */
  const sheet = (has = true) => page.evaluate(has => {
    window.__shared = []; window.__copied = [];
    Object.defineProperty(navigator, 'share', { configurable: true, value: has ? async d => { window.__shared.push(d); } : undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async x => { window.__copied.push(x); } } });
  }, has);
  const handed = () => page.evaluate(() => [window.__shared, window.__copied]);

  await step('what the page kept before (event.*.v1) is there after the first screen, under the app\'s names', async () => {
    await page.goto(base + '?demo=1');             // any page of the site, to reach its storage
    /* (kept under the rules as they are now: what was kept under older rules is read anew, further back) */
    const RULES = Number(/export const RULES = (\d+);/.exec(fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'merge.mjs'), 'utf8'))[1]);
    await page.evaluate(RULES => {
      const now = Date.now();
      const src = { h: 'sample_idol', post: 'https://x.com/sample_idol/status/1001', at: '2026-11-29T03:00:00.000Z', text: '【出演情報】\n12/5(土)『サンプルフェス 冬の陣』\n📍新宿BLAZE\nOPEN 17:30 / START 18:00', ticket: '', link: '', pics: [] };
      const found = { date: '2026-12-05', until: '', open: '17:30', start: '18:00', turn: '', title: 'サンプルフェス 冬の陣', auto: false, venue: '新宿BLAZE', pref: '東京都', price: '', kind: '' };
      localStorage.clear();
      localStorage.setItem('event.accounts.v1', JSON.stringify([{ h: 'sample_idol', name: 'ほしぞらパレット' }]));
      localStorage.setItem('event.cache.v1', JSON.stringify({ sample_idol: { v: RULES, at: now, tried: now, name: 'ほしぞらパレット', list: { srcs: [src], items: [{ found, s: 0 }] }, state: '', pending: [] } }));
      localStorage.setItem('event.pictures.v1', '{}');
      localStorage.setItem('event.edits.v1', JSON.stringify({ '1001:2026-12-05': { title: '手で直した題名', at: now } }));
      localStorage.setItem('event.pictures.on', '1');
    }, RULES);
    await page.goto(base); await page.waitForSelector('.welcome h1');
    /* a reader who used the page before agrees to the terms once, like anybody: nothing is read until then */
    assert.equal(await page.locator('.tabs').isVisible(), false);
    assert.deepEqual(net.asked, []);
    assert.deepEqual((await kept()).filter(k => k !== 'eventbook.settings' && k !== 'eventbook.firsts'), ['eventbook.accounts', 'eventbook.cache/sample_idol', 'eventbook.edits', 'eventbook.seen']);   // the old pieces are gone
    await page.click('#agree'); await page.waitForSelector('.tabs');
    await go('#/favs');
    assert.deepEqual(await page.locator('.idol .name').allInnerTexts(), ['ほしぞらパレット']);
    await go('#/search');
    assert.deepEqual(await page.locator('details.ev h3').allInnerTexts(), ['手で直した題名']);       // the event, and the correction made to it
    assert.match(await text('details.ev .place'), /新宿BLAZE・東京/);
    assert.deepEqual(net.asked, [], 'read a moment ago: nobody is asked');
  });

  await step('the terms and the other pages say what is true of a page; reminders say that they are not here', async () => {
    await go('#/how');
    assert.match(await text('.legal'), /このページは、アプリ「イベント予定帳」の Web版です。/);
    assert.match(await text('.legal'), /データは、このブラウザの保存領域（このサイト用）に書き込みます。/);
    assert.match(await text('.legal'), /（通知（リマインダー）は、Web版では使えません）/);
    assert.doesNotMatch(await text('.legal'), /アプリ専用の保存領域|ブラウザの保存領域（一定期間で消えることがあります）は使いません/);
    await go('#/privacy');
    assert.match(await text('.legal'), /次の情報は、この端末のブラウザの保存領域（このサイト用）に保存されます。/);
    assert.match(await text('.legal'), /iPhone の Safari では、7日間開かなかった場合/);
    await go('#/terms');
    assert.match(await text('.legal'), /ブラウザでこのサイトのデータを消すと、保存した内容は消えます。/);
    assert.match(await text('.legal'), /どのような場合も、開発者は一切の責任を負いません/);         // the owner's words stay
    assert.match(await text('.legal'), /画面のいちばん上の共有のボタン（⬆）は、このページのアドレスとアプリの名前を、端末の共有の機能に渡すか、コピーするだけです。/);
    await go('#/licenses');
    assert.doesNotMatch(await text('.legal'), /Capacitor/);
    assert.match(await text('.legal'), /tesseract\.js 7\.0\.0/);
    await go('#/settings');
    await page.waitForFunction(() => /この環境では通知を使えません。/.test((document.querySelector('#set-remind') || {}).textContent || ''));
    await page.locator('#set-remind input[name="eve"]').click();
    assert.equal(await page.locator('#set-remind input[name="eve"]').isChecked(), false);       // it cannot be turned on
    assert.match(await text('#set-about'), /バージョン Web/);
    /* in English too */
    await page.click('#set-lang button[data-value="en"]'); await go('#/how');
    assert.match(await text('.legal'), /This page is the web version of the app "Event Book"\./);
    /* and in French (the owner, 2026-12-12): the page's own words, the owner's words on responsibility */
    await go('#/settings'); await page.click('#set-lang button[data-value="fr"]'); await go('#/how');
    assert.match(await text('.legal h1'), /^Application$/);
    assert.match(await text('.legal'), /le navigateur en garde une copie, elle s'ouvre donc en mode avion/);
    assert.match(await text('.legal'), /Les rappels ne sont pas disponibles sur le Web\./);
    await go('#/terms');
    assert.match(await text('.legal'), /n'assume aucune responsabilité, de quelque nature que ce soit/);
    assert.doesNotMatch(await text('.legal'), /Supprimer l'Application efface/);
    await go('#/settings'); await page.click('#set-lang button[data-value="ja"]');
  });

  await step('a list shared from the page as it was before (…?add=name,name) opens the adding screen with its names', async () => {
    await page.goto(base + '?add=sample_idol,sample_actor,not%20a%20name'.replace('%20a%20name', '_ok'));
    await page.waitForSelector('.result .card');
    assert.ok(/#\/add\?q=/.test(page.url()) && !/[?&]add=/.test(page.url()), page.url());
    assert.match(await text('.result .card'), /@sample_idol\s*@sample_actor\s*@not_ok/);
    await page.goto(base); await page.waitForSelector('.tabs');
  });

  await step('pulled down from the top, the favourites are read again', async () => {
    await go('#/');
    await page.clock.fastForward(20e3);            // (an account tried in the last quarter of a minute is left alone)
    net.asked.length = 0;
    assert.ok(await pullDown(195, 300));
    await page.waitForFunction(() => !document.querySelector('#status[aria-busy="true"]'), null, { timeout: 15000 });
    assert.deepEqual(net.asked.filter(a => a.includes('/statuses')), ['api.fxtwitter.com/2/profile/sample_idol/statuses']);
  });

  await step('the button at the top shares the page: its address and its name go to the share sheet (LINE, mail, …), else they are copied; the button that read everything again is gone', async () => {
    /* where the button to read again stood, before 「@追加」 (the owner, 2026-12-04: 「1番上の更新ボタンのところに、アプリ共有の
       ボタン（⬆️）つくり、urlリンクをラインなどで送れるようにして。更新ボタンは、下にフリックできるので削除し、そこに⬆️をつけて」) */
    await go('#/settings');
    assert.deepEqual(await page.evaluate(() => { const b = document.getElementById('share'); return [!!document.getElementById('reload'), b.getAttribute('aria-label'), b.title, !b.hidden && b.getBoundingClientRect().width > 0, b.nextElementSibling.id, b.textContent]; }),
      [false, 'アプリを共有', 'アプリを共有', true, 'add-pill', '']);
    /* drawn as an arrow up out of an open box (the owner, the same day: 「上マークは、添付のような感じで、アイコンの水色と同じ色
       にして」), in the green of the owner's picture (then: 「みどり色にして」, 「この色にして」, 「これにして」), light and dark */
    const mark = () => page.evaluate(() => { const b = document.getElementById('share'), g = b.querySelector('svg');
      return [getComputedStyle(b).color, getComputedStyle(g).stroke, g.querySelectorAll('path').length, g.getBoundingClientRect().width]; });
    assert.deepEqual(await mark(), ['rgb(66, 220, 91)', 'rgb(66, 220, 91)', 2, 21]);
    await page.emulateMedia({ colorScheme: 'dark' });
    assert.deepEqual(await mark(), ['rgb(66, 220, 91)', 'rgb(66, 220, 91)', 2, 21]);
    await page.emulateMedia({ colorScheme: 'light' });
    /* 「@追加」 beside it: red, a little bolder, in a Gothic face (the owner, the same day: 「@追加 をこの色でかいて。少し文字
       サイズ大きくして、少し太字で、ゴシック体」; its size as before: 「文字サイズ元に戻して、少し小さく」), light and dark */
    const add = () => page.evaluate(() => { const s = getComputedStyle(document.getElementById('add-pill')); return [s.color, s.fontSize, s.fontWeight, s.fontFamily.split(',')[0]]; });
    assert.deepEqual(await add(), ['rgb(232, 57, 73)', '14px', '700', '"Hiragino Sans"']);
    await page.emulateMedia({ colorScheme: 'dark' });
    assert.deepEqual(await add(), ['rgb(232, 57, 73)', '14px', '700', '"Hiragino Sans"']);
    await page.emulateMedia({ colorScheme: 'light' });
    net.asked.length = 0;
    const asked = site.asked.length;
    await sheet(true);
    await page.click('#share');
    await page.waitForFunction(() => window.__shared.length === 1);
    /* the page's own address, with nothing after it (#/settings), and nothing is said when it went */
    assert.deepEqual(await handed(), [[{ title: 'イベント予定帳', text: 'イベント予定帳', url: base }], []]);
    assert.ok(!(await page.locator('#toast').count()) || !(await page.locator('#toast').isVisible()));
    /* a browser with no share sheet: they are copied, and that is said */
    await sheet(false);
    await page.click('#share');
    await page.waitForFunction(() => window.__copied.length === 1);
    assert.deepEqual(await handed(), [[], ['イベント予定帳\n' + base]]);
    await page.waitForFunction(() => (document.getElementById('toast') || {}).textContent === 'コピーしました。');
    /* nobody is asked for it */
    assert.deepEqual([net.asked, site.asked.slice(asked)], [[], []]);
    /* its name in English */
    await page.click('#set-lang button[data-value="en"]');
    assert.deepEqual(await page.evaluate(() => [document.getElementById('share').getAttribute('aria-label'), document.getElementById('share').title]), ['Share this app', 'Share this app']);
    await page.click('#set-lang button[data-value="fr"]');
    assert.deepEqual(await page.evaluate(() => [document.getElementById('share').getAttribute('aria-label'), document.getElementById('add-pill').textContent]), ["Partager l'application", '@ Ajouter']);
    await page.click('#set-lang button[data-value="ja"]');
    await page.reload(); await page.waitForSelector('.tabs');
  });

  await step('with no connection the page opens all the same, from the copy the browser keeps, and shows what it has', async () => {
    /* the browser has taken the page's files into its keeping */
    await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true), null, { timeout: 15000 });
    await page.reload(); await page.waitForSelector('.tabs');
    await page.waitForFunction(async () => { const c = await caches.open('eventbook-page-v1'); const k = (await c.keys()).map(r => new URL(r.url).pathname); return ['/', '/app/main.mjs', '/app/core.mjs', '/app/native.mjs', '/app/web.mjs', '/lib/merge.mjs', '/lib/i18n.mjs'].every(p => k.includes(p)); }, null, { timeout: 15000 });
    /* nothing of anybody else's is in it, nor the engine's Japanese data */
    const keptFiles = await page.evaluate(async () => (await (await caches.open('eventbook-page-v1')).keys()).map(r => r.url));
    assert.ok(keptFiles.every(u => u.startsWith(base) && !u.includes('traineddata')), keptFiles.join(' '));
    net.asked.length = 0;
    await connection(false);
    await page.reload(); await page.waitForSelector('.tabs');
    assert.match(await text('#status'), /オフライン：この端末に保存した情報を表示しています/);
    await go('#/search');
    assert.deepEqual(await page.locator('details.ev h3').allInnerTexts(), ['手で直した題名']);
    /* and a correction can be made there */
    await page.locator('details.ev h3').click();                       // (opened, it is its editing at once)
    await page.locator('details.ev .edit input[name=title]').fill('機内で直した題名');
    await page.locator('details.ev .edit button', { hasText: '保存' }).click();
    await page.waitForFunction(() => [...document.querySelectorAll('details.ev h3')].some(x => x.textContent === '機内で直した題名'));
    assert.deepEqual(net.asked, [], 'nobody is asked while there is no connection');
    await connection(true);
    await page.reload(); await page.waitForSelector('.tabs'); await go('#/search');
    assert.deepEqual(await page.locator('details.ev h3').allInnerTexts(), ['機内で直した題名']);
  });

  await step('published anew: the page loads itself again, at a quiet moment, once', async () => {
    const mark = () => page.evaluate(() => document.getElementById('mark').textContent);
    assert.equal(await mark(), 'one');
    /* published while an event is open: the page is not taken away */
    site.published += 3600e3; site.mark = 'two';
    await page.locator('details.ev h3').click();
    let heads = site.asked.filter(a => a === 'HEAD /').length;
    assert.ok(await pullDown()); await page.waitForTimeout(800);
    assert.ok(site.asked.filter(a => a === 'HEAD /').length > heads, 'the pull asked the site');
    assert.equal(await mark(), 'one');
    /* the event closed, the reader moves on: the page loads itself again, in the same place */
    await page.locator('details.ev h3').click();
    await page.locator('.tabs a[data-tab=favs]').click();
    await page.waitForFunction(() => document.getElementById('mark') && document.getElementById('mark').textContent === 'two', null, { timeout: 20000 });
    await page.waitForSelector('.idol');
    assert.ok(/#\/favs$/.test(page.url()), page.url());
    assert.deepEqual(await page.locator('.idol .name').allInnerTexts(), ['ほしぞらパレット']);
    /* once for one publishing */
    const loads = () => site.asked.filter(a => a === 'GET /').length;
    const n = loads(); await page.waitForTimeout(600);
    heads = site.asked.filter(a => a === 'HEAD /').length;
    await page.clock.fastForward(20e3);
    assert.ok(await pullDown()); await page.waitForTimeout(800);
    assert.ok(site.asked.filter(a => a === 'HEAD /').length > heads, 'the pull asked the site');
    assert.equal(loads(), n);
  });

  await step('a new reader finds @reply_news123 among the favourites; it is read after the terms, its greeting stays until midnight with no word under its time, the first cut of its video is a plan of that name (its yellow letters too), and taken out it stays out', async () => {
    /* (one of its cuts was read before its yellow letters were, and gave nothing: it is read once more) */
    await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('__firsts', 'on'); localStorage.setItem('eventbook.seen', JSON.stringify({ 2005: { v: 35, at: Date.now(), items: { srcs: [], items: [] } } })); });
    net.asked.length = 0;
    await page.goto(base); await page.waitForSelector('.welcome h1');
    assert.deepEqual(net.asked, [], 'nothing is read before the terms are agreed to');
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('eventbook.accounts')).map(a => a.h)), ['reply_news123']);
    await page.click('#agree'); await page.waitForSelector('.tabs');
    await page.waitForFunction(() => document.querySelectorAll('details.ev').length > 0 || /12\/6|12月6日/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => {});
    assert.ok(net.asked.includes('api.fxtwitter.com/2/profile/reply_news123/statuses'), JSON.stringify(net.asked));
    /* The first cut of its video is read on the device (the owner, 2026-12-07: 「@reply_news123の投稿のショート動画の1カット目を、
       イベントに入れて」): its large letters are a plan's name, at the minute of the post. The still is asked of X's picture
       host; the video is never asked for. */
    /* (its letters yellow with a black edge too: the owner, 2026-12-08, 「この文字も読み込んでイベントに入れて。」) */
    /* (a wave dash at a line's end, told by its shape, and a second line under half as high: the owner, 2026-12-09,
       「文字間違って読み込んでいる。精度上げて」, with 「ぎゅ〜」 read as ぎゅへ and 「大阪 ⏎ イルミネーション」 as 大阪) */
    await page.waitForFunction(() => /きょうのカレー/.test(document.body.innerText) && /おにぎり/.test(document.body.innerText) && /きら〜イルミネーション/.test(document.body.innerText), null, { timeout: 120000 });
    assert.ok(net.asked.includes(CUT) && net.asked.includes(YELLOW_CUT) && net.asked.includes(TWO_CUT) && !net.asked.some(a => /^video\.twimg\.com/.test(a)), JSON.stringify(net.asked));
    /* A cut the owner's list names is that name, and is not read off its still (the owner, 2026-12-12: 「正しく、表示されていない。
       おはよう☼ になる。」, 「動画の日付・速報テロップ削除のチャットで動画作るから、そこから読み込んで」): the list is asked of the page's
       own site, after the terms. */
    await page.waitForFunction(() => /おはよう☼/.test(document.body.innerText), null, { timeout: 60000 });
    assert.ok(!net.asked.includes(LISTED_CUT), JSON.stringify(net.asked));
    assert.ok(site.asked.includes('GET /cuts.json'), JSON.stringify(site.asked));
    await page.waitForFunction(() => (JSON.parse(localStorage.getItem('eventbook.seen') || '{}')[2005] || {}).cut === 2);
    await go('#/favs'); await page.waitForSelector('.idol');
    assert.deepEqual(await page.locator('.idol .name').allInnerTexts(), ['さんぷるニュース']);
    await go('#/search');
    assert.deepEqual(await page.locator('details.ev h3').allInnerTexts(), ['おはよう！かわいい！☀️', 'おやすみ', 'きょうのカレー', 'おにぎり', 'きら〜イルミネーション', 'おはよう☼', 'サンプル朗読会']);
    /* Its morning greeting lasts until midnight (the owner, 2026-12-04), and a greeting's time has no word under
       it, not 「推測」 (the same day); Google Calendar is told the time alone. */
    await go('#/');
    /* (what the time column shows, from the top: what is said to a screen reader only is not seen) */
    const under = name => page.locator(`#main details.ev:has(h3:text-is("${name}")) .time`).evaluate(t => [...t.children].map(x => { const c = x.cloneNode(true); for (const s of c.querySelectorAll('.sr')) s.remove(); return c.textContent; }));
    /* (a greeting's hour is not said under its time (the owner, the same day: 「食べ物や挨拶のイベントについては、開始時刻の
       下の終了時刻は記載なしでいい」); nor is the morning post's midnight, a greeting's too (the same day: 「「おはよう！かわいい！」は
       あいさつなので、終了時刻消して」): it is its end still, in its editing and in a calendar) */
    assert.deepEqual([await under('おはよう！かわいい！☀️'), await under('おやすみ')], [['11:51'], ['11:52']]);
    /* The news: its name, its time alone on its row, as a greeting's (「挨拶と同じく、タブには開始時刻のみ表示」); its memo
       the same name (「メモは、題目と同じもの書いておいて」); an hour long, the settings' length (「終わりはデフォルトで1時間後」). */
    const news = '#main details.ev:has(h3:text-is("きょうのカレー"))';
    assert.deepEqual([await under('きょうのカレー'), await under('おにぎり'), await under('おはよう☼')], [['11:53'], ['11:54'], ['11:56']]);
    await page.click(news + ' summary');
    assert.deepEqual([await page.inputValue(news + ' textarea[name="memo"]'), await page.inputValue(news + ' input[name="start"]'), await page.inputValue(news + ' input[name="end"]')], ['きょうのカレー', '11:53', '12:53']);
    const toldNews = decodeURIComponent(await page.locator(news + ' .gcal').getAttribute('href'));
    assert.ok(/開始[ +]11:53[ +]／[ +]終了[ +]12:53/.test(toldNews) && /status\/2004/.test(toldNews), toldNews);
    await page.click(news + ' .leave');
    const goodnight = '#main details.ev:has(h3:text-is("おやすみ"))';
    await page.click(goodnight + ' summary');
    const told = decodeURIComponent(await page.locator('details.ev[open] .gcal').getAttribute('href'));
    assert.ok(/11:52[ +]／[ +]終了[ +]12:52/.test(told) && !/推測/.test(told), told);
    assert.equal(await page.inputValue(goodnight + ' input[name="end"]'), '12:52');            // its hour, in the editing
    await page.click(goodnight + ' .leave');
    /* The length of an event with no end time is chosen in the settings, an hour until then (the owner, the same day):
       the end in the editing follows it, and what has passed leaves today's screen. */
    await go('#/settings');
    assert.equal(await page.inputValue('#set-length select[name="length"]'), '60');
    await page.selectOption('#set-length select[name="length"]', '30');
    await go('#/');
    await page.click(goodnight + ' summary');
    assert.equal(await page.inputValue(goodnight + ' input[name="end"]'), '12:22');
    await page.click(goodnight + ' .leave');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('eventbook.settings')).length), 30);
    /* (18 and 24 hours too, the last of the choices: the owner, 2026-12-07; 24 hours on is the time of the start) */
    await go('#/settings');
    assert.deepEqual((await page.locator('#set-length select[name="length"] option').allInnerTexts()).slice(-3), ['12時間', '18時間', '24時間']);
    await page.selectOption('#set-length select[name="length"]', '1440'); await go('#/');
    await page.click(goodnight + ' summary');
    assert.equal(await page.inputValue(goodnight + ' input[name="end"]'), '11:52');
    await page.click(goodnight + ' .leave');
    await go('#/settings'); await page.selectOption('#set-length select[name="length"]', '1080'); await go('#/');
    await page.click(goodnight + ' summary');
    assert.equal(await page.inputValue(goodnight + ' input[name="end"]'), '05:52');
    await page.click(goodnight + ' .leave');
    await go('#/settings'); await page.selectOption('#set-length select[name="length"]', '60'); await go('#/');
    await page.click(goodnight + ' summary');
    assert.equal(await page.inputValue(goodnight + ' input[name="end"]'), '12:52');
    await page.click(goodnight + ' .leave');
    /* The greeting's end is in the field of the end time, as midnight (00:00: a time field has no 24:00), and it
       can be changed there (the owner, the same day: 「この中に24時終了を入れて、時刻は編集可能にして」). */
    const morning = '#main details.ev:has(h3:text-is("おはよう！かわいい！☀️"))';
    await page.click(morning + ' summary');
    assert.deepEqual([await page.inputValue(morning + ' input[name="start"]'), await page.inputValue(morning + ' input[name="end"]')], ['11:51', '00:00']);
    /* (and Google Calendar is told it lasts until midnight: only its row does not say so) */
    const tillMidnight = decodeURIComponent(await page.locator(morning + ' .gcal').getAttribute('href'));
    assert.ok(/11:51[ +]／[ +]終了[ +]24:00/.test(tillMidnight) && /dates=20261201T025100Z\/20261201T150000Z/.test(tillMidnight), tillMidnight);
    await page.fill(morning + ' input[name="end"]', '21:00');
    /* 「保存」 closes the event (the owner, 2026-12-07: 「イベントのタブを開き、保存を押すとタブが閉じるようにして」): pressed at
       the foot of the screen, with the row gone above it, the event's box comes down under the bar at the top, closed. */
    await page.locator(morning + ' .save').evaluate(b => window.scrollBy(0, b.getBoundingClientRect().bottom + 8 - innerHeight));
    assert.ok(await page.locator(morning + ' summary').evaluate(s => s.getBoundingClientRect().bottom < document.querySelector('.top').getBoundingClientRect().bottom), 'the row stood above the screen');
    await page.click(morning + ' .save');
    await page.waitForSelector(morning + ':not([open])');
    assert.deepEqual(await page.locator(morning).evaluate(d => { const box = d.closest('.swipe').getBoundingClientRect(), bar = document.querySelector('.top').getBoundingClientRect(); return [Math.round(box.top - bar.bottom), document.activeElement === d.querySelector('summary'), document.querySelectorAll('#main details.ev[open]').length]; }), [12, true, 0]);
    /* (an end the reader wrote is said on a greeting's row too, under its bar) */
    await page.waitForFunction(() => [...document.querySelectorAll('#main details.ev .time')].some(x => x.textContent.replace(/\s+/g, '') === '11:51〜21:00'));
    assert.deepEqual(await under('おはよう！かわいい！☀️'), ['11:51', '21:00']);
    /* 「表示のみ全更新」 in the settings' part 「更新」 (the owner, 2026-12-09: 「更新のタブ作り、そこに、更新（データ取得）、
       表示のみ全更新、全更新の３つ作って」): the posts of what is shown are read again, their first cuts too, though they
       were read before; an event put away is not shown, and its cut is not read again. What the reader wrote stays. */
    await page.focus('#main details.ev:has(h3:text-is("おにぎり")) summary');
    await page.keyboard.press('Delete');
    await page.waitForFunction(() => ![...document.querySelectorAll('#main details.ev h3')].some(h => h.textContent === 'おにぎり'));
    await go('#/settings');
    if (!await page.locator('#set-update[open]').count()) await page.click('#set-update > summary');
    await page.waitForSelector('#set-update #anew-shown', { state: 'visible' });
    /* (the owner's list names a cut read off its still before: the list has the last word, and the still is not read again) */
    site.cuts.reply_news123.push({ post: 'https://x.com/reply_news123/status/2004', text: 'きょうのカレー☼' });
    net.asked.length = 0;
    await page.click('#set-update #anew-shown');
    for (let i = 0; i < 240 && !net.asked.includes(TWO_CUT); i++) await page.waitForTimeout(500);
    assert.ok(net.asked.includes('api.fxtwitter.com/2/profile/reply_news123/statuses') && net.asked.includes(TWO_CUT), JSON.stringify(net.asked));
    await go('#/search');
    await page.waitForFunction(() => /きょうのカレー☼/.test(document.body.innerText) && /きら〜イルミネーション/.test(document.body.innerText), null, { timeout: 120000 });
    assert.ok(!net.asked.includes(YELLOW_CUT) && !net.asked.includes(CUT) && !net.asked.includes(LISTED_CUT), JSON.stringify(net.asked));
    assert.deepEqual(await page.locator('details.ev h3').allInnerTexts(), ['おはよう！かわいい！☀️', 'おやすみ', 'きょうのカレー☼', 'きら〜イルミネーション', 'おはよう☼', 'サンプル朗読会']);
    await go('#/');
    assert.deepEqual(await under('おはよう！かわいい！☀️'), ['11:51', '21:00']);
    /* taken out of the favourites, it is not put back when the page is opened again */
    await go('#/favs'); await page.locator('.idol button.rm:not(.rename)').click(); await page.locator('dialog.ask-box button[value="yes"]').click();
    await page.waitForFunction(() => !document.querySelector('.idol'));
    await page.reload(); await page.waitForSelector('.tabs'); await go('#/favs');
    assert.equal(await page.locator('.idol').count(), 0);
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('eventbook.accounts'))), []);
    /* the sample keeps nothing, and has no such favourite */
    await page.evaluate(() => localStorage.clear());
    await page.goto(base + '?demo=1'); await page.waitForSelector('.tabs');
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k => k !== 'eventbook.settings')), []);
    /* (the sample shares the page itself, not the sample) */
    await sheet(true); await page.click('#share'); await page.waitForFunction(() => window.__shared.length === 1);
    assert.deepEqual((await handed())[0].map(d => d.url), [base]);
    await page.evaluate(() => sessionStorage.removeItem('__firsts'));
  });

  await step('a browser that lets the page keep nothing: the page starts all the same, with its favourite, and says so; a page that cannot start says so, with a way to load it again', async () => {
    /* (reaching the storage throws, as it may where a browser blocks what sites keep: the page stood blank before) */
    const shut = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
    await shut.route(u => ['api.fxtwitter.com', 'api.vxtwitter.com', 'pbs.twimg.com'].includes(u.host), r => r.abort());
    await shut.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } }); });
    const p = await shut.newPage();
    const broke = [];
    p.on('pageerror', e => broke.push(e.message));
    await p.goto(base); await p.waitForSelector('.welcome .btn.go');
    await p.locator('.welcome .btn.go').click(); await p.waitForSelector('.tabs a.on');
    assert.equal(await p.locator('#status').innerText(), 'このブラウザでは、この端末に保存できません。閉じると、入れた内容は消えます。');
    await p.evaluate(() => { location.hash = '#/favs'; }); await p.waitForSelector('.idol');
    assert.equal(await p.locator('.idol').count(), 1);
    assert.deepEqual(broke, []);
    /* a file of the page that cannot be had: the page cannot start, and after a while it says so, with a way to load it again */
    await shut.close();
    /* (a browser of its own, with no copy of the page kept: the file is asked of the site) */
    const lost = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, serviceWorkers: 'block' });
    const q = await lost.newPage();
    await q.route(/\/lib\/holidays\.mjs$/, r => r.abort());
    await q.goto(base); await q.waitForTimeout(500);
    const shown = () => q.locator('.stuck').evaluate(el => getComputedStyle(el).visibility);
    assert.equal(await shown(), 'hidden');
    await q.evaluate(() => { for (const a of document.getAnimations()) a.currentTime = 12000; });
    assert.equal(await shown(), 'visible');
    assert.equal(await q.locator('.stuck a.btn').getAttribute('href'), './');
    await lost.close();
  });

  assert.deepEqual(trouble, []);
  await browser.close();
  server.close();
  console.log('all ok');
})().catch(e => { console.error('\nFAILED\n', e); process.exit(1); });
