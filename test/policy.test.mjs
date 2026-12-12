/* The owner's rules (AGENTS.md), held by a test: the page asks only its own site, the two readers and X's
   picture host, loads nothing from another site, and runs the app's code as it is, with no building. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

const at = p => new URL('../' + p, import.meta.url);
const files = async dir => Promise.all((await readdir(at(dir))).filter(f => /\.(mjs|html)$/.test(f)).map(async f => [dir + f, await readFile(at(dir + f), 'utf8')]));
const READERS = ['api.fxtwitter.com', 'api.vxtwitter.com'], PICTURES = 'pbs.twimg.com';
/* The two files that are the page's own (the app has its own native.mjs, and no web.mjs). */
const WEB = ['app/native.mjs', 'app/web.mjs'];

test('the page may ask its own site, the two readers and the picture host, and nobody else', async () => {
  const html = await readFile(at('index.html'), 'utf8');
  const csp = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  const part = name => (csp.split(';').map(s => s.trim()).find(s => s.startsWith(name + ' ')) || '').split(' ').slice(1);
  const own = ["'self'"];
  assert.deepEqual(part('default-src'), own);
  assert.deepEqual(part('connect-src').sort(), [...own, ...READERS.map(h => 'https://' + h), 'https://' + PICTURES].sort());
  /* The picture host may be fetched from, to read a picture's letters; no picture of X's is shown. */
  assert.deepEqual(part('img-src').sort(), [...own, 'data:'].sort());
  /* No script stands in the page itself, so none is allowed to; the engine that reads pictures is WebAssembly. */
  assert.deepEqual(part('script-src').sort(), [...own, "'wasm-unsafe-eval'"].sort());
  assert.deepEqual(part('worker-src'), own);
  assert.deepEqual([part('base-uri'), part('form-action')], [["'none'"], ["'none'"]]);
  /* No script, style, font or picture from another site in the page itself, and one script: the app's. */
  assert.deepEqual([...html.matchAll(/<(?:script|link|img|iframe)[^>]+(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(u => /^(?:[a-z]+:)?\/\//i.test(u)), []);
  assert.equal(/@import|url\(\s*['"]?https?:/i.test(html), false);
  assert.deepEqual([...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => [/src="([^"]+)"/.exec(m[0])[1], m[1].trim()]), [['app/main.mjs', '']]);
});

test('the only addresses that are asked are in lib/readers.mjs; the picture host is asked for pictures of posts, the first cuts of videos and favourites\' own pictures on X; the page asks its own site whether it is new, and for the owner\'s list of what the first cuts say', async () => {
  const all = [...await files('lib/'), ...await files('app/')];
  for (const [name, code] of all) {
    const fetched = /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(code);
    if (name === 'lib/readers.mjs') { for (const h of READERS) assert.ok(code.includes('https://' + h), h); continue; }
    /* core.mjs fetches two things, both from X's picture host and nowhere else: a post's picture, to
       read its letters, and a favourite's own picture on X, to keep a small copy of it as the
       favourite's round picture (the owner asked for it, 2026-12-02; before, an account's picture was
       never fetched). Each address comes from readers.mjs, which lets nothing else through: picture()
       for a post's, portrait() for an account's. The first cut of a video (a still, the owner asked for it,
       2026-12-07) is read as a post's picture is, through the same place: cut() lets nothing else through. */
    /* And one from the page's own site (the owner, 2026-12-12: 「動画の日付・速報テロップ削除のチャットで動画作るから、そこから
       読み込んで」): the list of what the first cuts say, cuts.json beside the page (lib/cuts.mjs), from no other site. */
    if (name === 'app/core.mjs') {
      assert.equal((code.match(/\bfetch\(/g) || []).length, 3);
      assert.match(code, /const res = await fetch\(new URL\(CUTS_FILE, document\.baseURI\), \{ cache: 'no-store' \}\);/);
      assert.match(await readFile(new URL('../lib/cuts.mjs', import.meta.url), 'utf8'), /\nexport const CUTS_FILE = 'cuts\.json';\n/);
      assert.match(code, /letters\(picture\(p\.url, 'medium'\), waysFor\(job\.post\), enoughFor\(job\.post\)\)/);
      assert.match(code, /items = stillOf\(job\.post\.cut\) \? cutSays\(await letters\(stillOf\(job\.post\.cut\), CUT_WAYS, null, CUT_LINES\), job\.post, job\.h\) : \[\];/);
      assert.match(code, /const from = portrait\(url\);\n  if \(DEMO \|\| !S\.agreed \|\| !from \|\| !has\(hdl\) \|\| isOwn\(hdl\)\) return;/);
      assert.match(code, /faceJobs\.push\(\{ h: hdl, from \}\)/);
      /* (the one place that fetches an account's picture lets nothing through but an address portrait() made;
         the reader who asks for the picture at once, with 「Xから取得」, asks through the same place) */
      assert.match(code, /if \(portrait\(from\) !== from\) return '';\n    let pic = '';\n    try \{\n      const res = await fetch\(from, \{ mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' \}\)/);
      assert.match(code, /const k = key\(hdl\), from = portrait\(\(S\.cache\[k\] \|\| \{\}\)\.face\);\n  if \(DEMO \|\| !S\.agreed \|\| !from \|\| !has\(hdl\) \|\| isOwn\(hdl\)\) return;/);
      continue;
    }
    /* web.mjs asks the page's own address when it was published, and fetches the page's own files afresh:
       HERE is the page's own path, `u` an address of this site that the browser itself loaded. */
    if (name === 'app/web.mjs') {
      assert.deepEqual((code.match(/\bfetch\(([^,)]+)/g) || []).map(x => x.replace(/^fetch\(/, '')), ['HERE', 'u', 'HERE']);
      assert.match(code, /r\.name\.startsWith\(location\.origin \+ '\/'\)/);
      for (const h of [...READERS, PICTURES]) assert.equal(code.includes(h), false, name + ' names a host');
      continue;
    }
    assert.equal(fetched, false, name + ' asks the network');
    for (const h of READERS) assert.equal(code.includes('https://' + h), false, name + ' names a reader');
  }
  const hosts = new Set(all.flatMap(([, code]) => [...code.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)].map(m => m[1].toLowerCase())));
  /* Addresses that are only written or opened as links (the post on X, Google's page for a new event,
     the contact page), or stand in the sample and in the standards' names. */
  const known = [...READERS, PICTURES, 'x.com', 'calendar.google.com', 'github.com', 'example.com', 'www.w3.org', 'eventbook.githitosh.github.io'];
  for (const h of hosts) assert.ok(known.includes(h), 'an address nobody decided on: ' + h);
  /* No picture element is put on a screen at all, and nothing is shown from another site's address. An
     account's round picture is drawn from its name, or is a photo the reader chose on the device (the
     owner asked for it, 2026-12-01), or, for a favourite of X, a small copy of the account's own picture
     on X, made and kept on the device (the owner asked for it, 2026-12-02). A photo is opened in dom.mjs photoOpen, the one place where a picture is
     opened (and never put on the page as a picture: it is drawn into the frame it is fitted in, and
     made small), and is shown as the round's own ground in views.mjs, the one place where a picture is
     named: nothing but a data: address made here can stand there (photoOf). */
  for (const [name, code] of all) {
    assert.equal(/h\('img'|<img\b|createElement\('img'\)/.test(code), false, name + ' shows a picture');
    assert.equal((code.match(/new Image\(/g) || []).length, name === 'app/dom.mjs' ? 1 : 0, name + ' opens a picture');
    assert.equal((code.match(/url\(/g) || []).length, name === 'app/views.mjs' ? 1 : 0, name + ' names a picture');
  }
  const code = Object.fromEntries(all);
  assert.match(code['app/views.mjs'], /const pic = photoOf\(photo\);\n  if \(pic\) return h\('span', \{ class: cls \+ ' photo', style: `background-image:url\("\$\{pic\}"\)`/);
  assert.match(code['lib/own.mjs'], /export const photoOf = v => \(typeof v === 'string' && v\.length <= PHOTO_MOST && \/\^data:image\\\/jpeg;base64,\[A-Za-z0-9\+\/\]\+=\{0,2\}\$\/\.test\(v\) \? v : ''\);/);
});

test('the worker that keeps the page for a time with no connection keeps this site\'s files only, and prefers the site to its copy', async () => {
  const sw = await readFile(at('sw.js'), 'utf8');
  const said = sw.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal(/https?:\/\//.test(said), false, 'no address is written in it');
  for (const h of [...READERS, PICTURES]) assert.equal(sw.includes(h), false, h);
  assert.match(said, /const mine = url => url\.origin === self\.location\.origin && url\.pathname\.startsWith\(HOME\)/);
  assert.match(said, /if \(!mine\(url\)\) return;/);                       // what is asked of anybody else is not touched
  assert.match(said, /if \(req\.method !== 'GET'\) return;/);
  /* the site first; the copy only when the site cannot be reached */
  assert.ok(said.indexOf('await fetch(req)') > 0 && said.indexOf('await fetch(req)') < said.indexOf('caches.match('));
  assert.equal((said.match(/\bfetch\(/g) || []).length, 1);
  /* it is the page that asks for it, by its own name */
  assert.match(await readFile(at('app/web.mjs'), 'utf8'), /navigator\.serviceWorker\.register\('sw\.js'\)/);
});

test('only the page\'s own two files touch the browser\'s storage, and nothing of Google\'s is loaded', async () => {
  for (const [name, code] of [...await files('lib/'), ...await files('app/')]) {
    const said = code.replace(/\/\*[\s\S]*?\*\//g, '');   // what the code does, not what its notes say
    if (!WEB.includes(name)) assert.equal(/\b(?:localStorage|sessionStorage|indexedDB|document\.cookie)\b/.test(said), false, name);
    assert.equal(/\b(?:indexedDB|document\.cookie)\b/.test(said), false, name);
    assert.equal(/googleapis|gapi\.|accounts\.google|gstatic/.test(said), false, name);
  }
});

test('the page runs the app\'s files as they are: nothing is built, every file is asked for by its own name', async () => {
  for (const [name, code] of [...await files('lib/'), ...await files('app/')]) {
    const said = code.replace(/\/\*[\s\S]*?\*\//g, '');
    /* (a browser loads a module by its address: a package's bare name, such as the app's @capacitor/…, would not load) */
    for (const m of said.matchAll(/(?:^|\n)\s*(?:import|export)\s[^'"\n]*?from\s+['"]([^'"]+)['"]|(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g)) assert.match(m[1] || m[2], /^\.{1,2}\//, name + ' imports ' + (m[1] || m[2]));
  }
  /* The engine's Japanese data is packed on the site; the page's native.mjs says so to the app's core. */
  assert.match(await readFile(at('app/core.mjs'), 'utf8'), /gzip: false, workerBlobURL: false, cacheMethod: 'none', \.\.\.native\.engine \}\);/);
  assert.match(await readFile(at('app/native.mjs'), 'utf8'), /export const engine = \{ gzip: true, cacheMethod: 'write' \};/);
  assert.ok((await readdir(at('vendor/tesseract/lang/'))).includes('jpn.traineddata.gz'));
  /* A web page cannot ask the phone for a notice later: reminders answer "not here", and the settings say so. */
  assert.match(await readFile(at('app/native.mjs'), 'utf8'), /async permission\(\) \{ return 'unavailable'; \}/);
});

test("an account's own picture on X is asked of X's picture host only, and of nobody when it has none", async () => {
  const { portrait, picture } = await import('../lib/readers.mjs');
  assert.equal(portrait('https://pbs.twimg.com/profile_images/1321163587679784960/0ZxKlEKB_normal.jpg'), 'https://pbs.twimg.com/profile_images/1321163587679784960/0ZxKlEKB_200x200.jpg');
  for (const u of ['https://abs.twimg.com/sticky/default_profile_images/default_profile_200x200.png', 'https://example.com/profile_images/1/a_normal.jpg', 'http://pbs.twimg.com/profile_images/1/a_normal.jpg',
    'https://pbs.twimg.com.example.com/profile_images/1/a_normal.jpg', 'https://pbs.twimg.com/profile_images/1/a_normal.jpg?x=https://example.com', 'https://pbs.twimg.com/profile_images/../media/a.jpg',
    'https://pbs.twimg.com/media/Gabc123xyz.jpg', 'data:image/jpeg;base64,AAAA', '', null]) assert.equal(portrait(u), '', String(u));
  /* (and a post's picture is still told apart from it) */
  assert.equal(picture('https://pbs.twimg.com/profile_images/1/a_normal.jpg'), '');
});

test("a video's first cut is asked of X's picture host only, as a still: never the video, and only in core's reading of pictures", async () => {
  const { cut, picture, portrait } = await import('../lib/readers.mjs');
  assert.equal(cut('https://pbs.twimg.com/amplify_video_thumb/2129887142004547584/img/Wnzi7SDM9dzxCFOr.jpg'), 'https://pbs.twimg.com/amplify_video_thumb/2129887142004547584/img/Wnzi7SDM9dzxCFOr.jpg');
  for (const u of ['https://video.twimg.com/amplify_video/2129887142004547584/vid/avc1/1080x1920/a.mp4', 'https://pbs.twimg.com/media/Gabc123xyz.jpg', 'https://pbs.twimg.com/profile_images/1/a_normal.jpg',
    'https://example.com/amplify_video_thumb/1/img/a1b2.jpg', 'https://pbs.twimg.com/amplify_video_thumb/1/img/a1b2.mp4', 'data:image/jpeg;base64,AAAA', '', null]) assert.equal(cut(u), '', String(u));
  /* (a still is no post's picture, and no account's) */
  assert.deepEqual([picture('https://pbs.twimg.com/amplify_video_thumb/1/img/a1b2.jpg'), portrait('https://pbs.twimg.com/amplify_video_thumb/1/img/a1b2.jpg')], ['', '']);
  const core = (await readFile(at('app/core.mjs'), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal((core.match(/stillOf\(/g) || []).length, 2);
  assert.doesNotMatch(core, /video\.twimg\.com/);
});
