/* native.mjs: what the page asks of the browser it is opened in.

   The page runs the same screens and the same code as its app (Githitosh/app_event: every other file in
   app/ and lib/ is the app's own). In the app this module is the only one that touches the phone
   (Capacitor: the phone's storage, share sheet, notices). Here it is the only one that differs: the
   same names, answered by the browser.

     backend     where the page's data is written (lib/store.mjs): the browser's storage for this site
                 (localStorage), under names that begin with "eventx." ("eventbook." until 2026-12-21: app/web.mjs
                 renamed moves them). It is on this device and nowhere else. A browser may clear it (an
                 iPhone's Safari does after seven days without a visit, unless the page was added to the home
                 screen): the terms and the page "アプリ" say so (app/web.mjs), and a backup file is the way
                 to keep things for good.
     shareText / shareLink / shareFile   the browser's own share sheet where it has one, else the clipboard /
                 a download; pageAddress: the page's own address (what the button at the top shares)
     reminders   not here: a web page cannot ask the phone for a notice at a later time by itself, and
                 no push service is used. The settings say so ("この環境では通知を使えません").
     online / onNetwork / onResume / onPause
     reloaded    the page loaded again by the reader with the browser's own button, on a computer (app/web.mjs)

   No address of any outside service appears in this file. */
import { routed } from '../lib/store.mjs';
import { renamed, carryOver, startWith, checkNewer, reloadedByReader } from './web.mjs';

export const isNative = false;
export const platform = 'web';
/* What the settings show as the version: the page has no numbered versions (it is published as it is
   changed), so it says which of the two it is. */
globalThis.__APP_VERSION__ = 'Web';

/* On a computer, the reader loaded the page again with the browser's own button: every favourite is read now (app/main.mjs;
   app/web.mjs reloadedByReader says when). The app is never loaded again so. */
export const reloaded = reloadedByReader();

/* The engine that reads pictures finds its Japanese data packed (.gz) on the site, and keeps a copy in
   the browser so that it is fetched once (in the app the data is inside the app, unpacked). */
export const engine = { gzip: true, cacheMethod: 'write' };

/* ---------- storage ---------- */
const PREFIX = 'eventx.';
/* The browser's storage for this site. A browser may refuse it to a page (reaching it throws, as it may where
   a browser blocks what sites keep): the page then keeps what it has in memory, as long as it is open, starts
   all the same with the favourite it has from the start, and the line under the top bar says that nothing
   can be kept (canKeep: app/main.mjs). Before (2026-12-14), the page stood blank under its top bar there:
   what follows ran first, and stopped. */
const canReach = () => { try { localStorage.getItem(PREFIX + 'agreed'); return true; } catch (e) { return false; } };
export const canKeep = canReach();
const memory = new Map();
const shelf = canKeep ? localStorage : {
  getItem: k => (memory.has(k) ? memory.get(k) : null),
  setItem: (k, v) => { memory.set(k, String(v)); },
  removeItem: k => { memory.delete(k); },
  key: i => [...memory.keys()][i] ?? null,
  get length() { return memory.size; },
};
/* What the page kept under its former name (eventbook.*) is kept under its name, once; what it kept before it
   shared its code with the app (event.*.v1) is taken over, once; then the favourite the page has from the start
   is put in, once (not in the sample, which keeps nothing). */
renamed(PREFIX, shelf);
carryOver(PREFIX, shelf);
if (!new URLSearchParams(location.search).has('demo')) startWith(PREFIX, shelf);
const local = {
  get: async key => shelf.getItem(PREFIX + key),
  set: async (key, text) => { shelf.setItem(PREFIX + key, text); },
  remove: async key => { shelf.removeItem(PREFIX + key); },
};
export const bulky = key => key === 'seen' || key === 'pics' || key === 'faces' || String(key).startsWith('cache/');
export const backend = routed(() => 'local', { local });

/* Everything the page wrote in this browser, gone. */
export async function wipe() {
  try {
    const mine = [];
    for (let i = 0; i < shelf.length; i++) { const k = shelf.key(i); if (k && (k.startsWith(PREFIX) || k.startsWith('eventbook.') || /^event\.[a-z.]+\.(?:v1|on)$/.test(k))) mine.push(k); }
    for (const k of mine) shelf.removeItem(k);
  } catch (e) { /* nothing was kept */ }
}

/* ---------- connected or not ---------- */
export async function online() { return navigator.onLine !== false; }
export function onNetwork(tell) {
  window.addEventListener('online', () => tell(true));
  window.addEventListener('offline', () => tell(false));
}
/* The page comes back to the front / goes to the back. */
export function onResume(tell) {
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tell(); checkNewer(); } });
}
export function onBack() { /* the browser's own back button */ }
export function onPause(tell) {
  document.addEventListener('visibilitychange', () => { if (document.hidden) tell(); });
  window.addEventListener('pagehide', tell);
}

/* ---------- the share sheet ---------- */
const cancelled = e => /cancel|abort/i.test(String((e && (e.message || e.name)) || e));
/* → 'shared' | 'copied' | 'cancelled' | 'failed' */
export async function shareText({ title, text }) {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return 'shared'; } catch (e) { if (cancelled(e)) return 'cancelled'; }
  }
  try { await navigator.clipboard.writeText(text); return 'copied'; } catch (e) { return 'failed'; }
}
/* A link with its name, handed to the share sheet (LINE, mail, …: the reader chooses there), else copied.
   → 'shared' | 'copied' | 'cancelled' | 'failed' */
export async function shareLink({ title, text, url }) {
  if (navigator.share) {
    try { await navigator.share({ title, text, url }); return 'shared'; } catch (e) { if (cancelled(e)) return 'cancelled'; }
  }
  try { await navigator.clipboard.writeText(text + '\n' + url); return 'copied'; } catch (e) { return 'failed'; }
}
/* The page's own address, without what follows it (#/settings, ?demo=1): the page a link opens. */
export const pageAddress = () => new URL('./', location.href).href;
/* A file made in the browser, handed to wherever the reader chooses: the share sheet where the browser
   can pass a file to it (a phone), else a download. → 'shared' | 'saved' | 'cancelled' | 'failed' */
export async function shareFile({ name, mime, text, title }) {
  try {
    const file = new File([text], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ title, files: [file] }); return 'shared'; } catch (e) { if (cancelled(e)) return 'cancelled'; }
    }
  } catch (e) { /* no share sheet for files: a download */ }
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30e3);
    return 'saved';
  } catch (e) { return 'failed'; }
}

/* ---------- reminders: not on the web ---------- */
export const reminders = {
  async permission() { return 'unavailable'; },
  async ask() { return 'unavailable'; },
  async replace() { return 0; },
  onOpen() {},
};
