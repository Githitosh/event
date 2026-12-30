/* main.mjs: the app starts here: what is kept on the device is read, the screen for the address is put
   up, and the favourites that are due are read again when there is a connection.

   With no connection the app starts all the same and shows what it keeps: every file it needs is
   inside it. */
import './compat.mjs';
import { h, toast } from './dom.mjs';
import { S, DEMO, hooks, nav, t, W, key, todayIso, restore, save, saved, rebuild, refresh, picturesWaiting, remindSoon, nextTurn, run, pic, dig, dirty } from './core.mjs';
import { home, weekend, search, calendar, favs, account, add } from './views.mjs';
import { settings, edits, later, page, welcome } from './settings.mjs';
import * as native from './native.mjs';
import { pageFlick } from '../lib/dates.mjs';

const main = document.getElementById('main');
const statusBox = document.getElementById('status'), shareBtn = document.getElementById('share'), pullBox = document.getElementById('pull');
/* A new reader sees the first screen, and nothing is read from outside, until they have agreed. */
const fresh = () => !S.agreed && !DEMO;

/* The words of the frame around the screens (the top bar, the tabs), in the language in use. */
function shell() {
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of document.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', t(el.dataset.tLabel));
  shareBtn.title = t('top.share');
  document.body.classList.toggle('fresh', fresh());
}

/* Somebody is reading an event or writing: something open on the screen (an event, a part of the settings), a sheet over it
   (an event opened on a day's time table, an event of the reader's own being written in), a box with a question, or a
   field being written in. Then the screen is not drawn again by itself. (The owner, 2026-12-30: 「最初に時間を入力すると、
   落ちる」. The box that writes an event in was not counted: a time chosen first on an iPhone, whose wheel leaves the field,
   let the screen be drawn again under it while favourites were read, and the box and what was typed in it were gone.) */
const busy = () => !!(main.querySelector('details[open], .esheet:not([hidden])') || document.querySelector('dialog[open]') || /^(?:INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || ''));
/* While accounts are being read the list fills in, unless somebody is reading an event or typing. */
function redraw(last) {
  if (!dirty.now) return;
  if (busy() && !last) return;
  if (busy()) return showStatus(true);
  dirty.now = false;
  route(true);
}
setInterval(() => { if (run || pic.busy) redraw(false); }, 2000);

/* The line under the top bar: what is being read, when it was read last, or that there is no connection. */
function showStatus(pending) {
  const box = statusBox.firstElementChild;
  const bar = (key_, done, total) => [h('span', { class: 'num', text: t(key_, done, total) }), h('span', { class: 'bar' }, h('i', { style: `width:${Math.round(100 * done / total)}%` }))];
  /* (while the favourites are read; the line says how far: a button at the top turned meanwhile, until it was taken away) */
  statusBox.setAttribute('aria-busy', String(!!run));
  statusBox.classList.toggle('warn', !run && (!!S.note || S.unsaved || !native.canKeep));
  if (run) box.replaceChildren(...bar('status.reading', run.done, run.total));
  /* (a group's posts looked at further back, for its members: core.mjs lookFurther) */
  else if (dig.busy && dig.total) box.replaceChildren(...bar('status.reading', dig.done, dig.total));
  else if (pic.busy && pic.total) box.replaceChildren(...bar('status.pictures', pic.done, pic.total));
  /* (a browser that lets the page keep nothing: app/native.mjs canKeep) */
  else if (!native.canKeep && !DEMO) box.replaceChildren(h('span', { text: t('status.nostore') }));
  else if (S.unsaved) box.replaceChildren(h('span', { text: t('status.unsaved') }));
  else if (!S.online) box.replaceChildren(h('span', { class: 'offline', text: t('status.offline') }));
  else if (S.note) box.replaceChildren(h('span', { text: t(S.note === 'offline' ? 'status.failed' : 'status.busy') }));
  else if (pending || dirty.now) box.replaceChildren(h('span', { text: t('status.fresh') }), h('button', { type: 'button', onclick: () => { dirty.now = false; showStatus(); route(true); } }, t('status.show')));
  else {
    const times = S.accounts.map(a => (S.cache[key(a.h)] || {}).at || 0).filter(Boolean);
    box.replaceChildren(times.length ? h('span', { class: 'num', text: t('status.last', W.stamp(Math.max(...times), S.today)) }) : '');
  }
  statusBox.hidden = DEMO || fresh() || !box.textContent;
  pullOver();
}

/* ---------- pulled down from the top of the screen: all the favourites are read again ----------
   The way to read them all again from any screen (refresh(true); the button at the top did the same, until it was
   taken away: for the button that shares the page, 2026-12-04, and again, put back on 2026-12-21, the same day:
   「やっぱり更新マークいらないけして。」): an account tried in the last quarter of a minute is
   left alone and reads stay two at a time, so pulling again and again asks nothing more. Only a finger
   does it, only from the very top, only straight down; any other touch is the screen's own to scroll. */
const PULL = 54, PULL_MOST = 90;   // how far the mark comes down before it counts, and at most
let pull = null, pullHeld = 0;
function pullPlace(y, back) {
  pullBox.classList.toggle('back', !!back);
  pullBox.classList.toggle('ready', y >= PULL);
  pullBox.style.opacity = y > 0 ? String(Math.min(1, y / 32)) : '';
  pullBox.style.transform = y > 0 ? `translateY(${Math.round(y) - 44}px)` : '';
  pullBox.style.setProperty('--turn', Math.round(y * 3) + 'deg');
}
/* The mark stays, turning, while the accounts are read (a moment at least, so that it is seen), then goes. */
function pullOver() {
  if (!pullHeld || run) return;
  const wait = Math.max(0, 700 - (Date.now() - pullHeld));
  pullHeld = 0;
  setTimeout(() => { if (pullHeld) return; pullBox.classList.remove('spin'); pullPlace(0, true); }, wait);
}
const scrolledInside = el => { for (; el && el !== document.body; el = el.parentElement) if (el.scrollTop > 0) return true; return false; };
document.addEventListener('touchstart', ev => {
  pull = null;
  if (DEMO || fresh() || pullHeld || !S.accounts.some(a => !a.own) || ev.touches.length !== 1 || window.scrollY > 0) return;
  if (/^(?:INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName || '') || scrolledInside(ev.target) || (ev.target.closest && ev.target.closest('dialog, .esheet'))) return;
  pull = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, ours: false, by: 0 };
}, { passive: true });
document.addEventListener('touchmove', ev => {
  if (!pull) return;
  const dx = ev.touches[0].clientX - pull.x, dy = ev.touches[0].clientY - pull.y;
  if (!pull.ours) {
    /* Decided early, since a scroll once begun cannot be taken back (its moves can no longer be
       stopped: then it is the screen's). A finger that only trembles is a tap, and is left alone: a move
       that is stopped would take the tap away with it. */
    if (ev.touches.length !== 1 || !ev.cancelable || window.scrollY > 0 || dy < -4 || Math.abs(dx) > Math.max(6, dy)) { pull = null; return; }
    if (dy < 6) return;
    pull.ours = true;
  }
  if (ev.cancelable) ev.preventDefault();
  pull.by = Math.max(0, Math.min(PULL_MOST, dy * 0.6));
  pullPlace(pull.by);
}, { passive: false });
const pullEnd = ev => {
  if (!pull) return;
  const go = pull.ours && pull.by >= PULL && ev.type === 'touchend';
  const ours = pull.ours;
  pull = null;
  if (!ours) return;
  if (!go) return pullPlace(0, true);
  pullHeld = Date.now();
  pullBox.classList.add('spin');
  pullPlace(50, true);
  refresh(true);
  pullOver();
};
document.addEventListener('touchend', pullEnd);
document.addEventListener('touchcancel', pullEnd);

/* ---------- which screen ---------- */
const PAGES = ['terms', 'privacy', 'how', 'licenses'];
/* (The tab 「さがす」 was taken away at the owner's word, 2026-12-20: 「下の真ん中のイベントを探すを無くして。下は四つの
   コマンドでいい」. The search is still the list of every event to come, opened from today's screen: it is today's.) */
const TABS = { weekend: 'home', calendar: 'calendar', search: 'home', favs: 'favs', account: 'favs', add: 'favs', settings: 'settings', edits: 'home', later: 'settings', terms: 'settings', privacy: 'settings', how: 'settings', licenses: 'settings' };
function route(keepPlace) {
  const [pathname, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const parts = pathname.split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } });
  const params = new URLSearchParams(query);
  let view = parts[0] || 'home';
  if (fresh() && !['terms', 'privacy'].includes(view)) view = 'welcome';
  const open = keepPlace ? [...main.querySelectorAll('details[open]')].map(d => d.dataset.id) : [];
  const y = window.scrollY;
  if (S.today !== todayIso()) { S.today = todayIso(); S.day = S.today; }
  rebuild();
  const kids = view === 'welcome' ? welcome() : view === 'weekend' ? weekend() : view === 'search' ? search(params) : view === 'calendar' ? calendar(params)
    : view === 'favs' ? favs() : view === 'account' && parts[1] ? account(parts[1]) : view === 'add' ? add(params)
      : view === 'settings' ? settings() : view === 'edits' ? edits() : view === 'later' ? later() : PAGES.includes(view) ? page(view) : home();
  main.replaceChildren(...kids.flat(Infinity).filter(Boolean));
  for (const d of main.querySelectorAll('details.ev')) if (open.includes(d.dataset.id) || (S.reopen && (d.dataset.keys || '').split(' ').includes(S.reopen))) { d.open = true; const box = d.querySelector('.edit'); if (box && box.fill) box.fill(); }
  S.reopen = '';
  const tab = TABS[view] || 'home';
  for (const a of document.querySelectorAll('.tabs a')) { const on = a.dataset.tab === tab; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  document.body.classList.toggle('fresh', fresh());
  document.body.classList.remove('starting');
  if (keepPlace) window.scrollTo(0, y); else if (nav.lastPath !== pathname) window.scrollTo(0, 0);
  nav.lastPath = pathname; nav.lastHash = location.hash;
  /* What was read is on the screen now. */
  dirty.now = false; showStatus();
  watchTurn();
  /* (a tab turned by a flick: the new screen comes in from the side the finger went to) */
  if (turnIn) {
    main.classList.remove('in-left', 'in-right'); void main.offsetWidth;
    main.classList.add(turnIn > 0 ? 'in-right' : 'in-left');
    turnIn = 0;
  }
}
main.addEventListener('animationend', ev => { if (ev.target === main) main.classList.remove('in-left', 'in-right'); });
/* Time passes while the app is open: an event that is over leaves today's screen, and at midnight in
   Japan today is another day (the owner, 2026-12-03: an event is not listed under today once its end
   has passed; a day gone by is faint in the calendar). The screen is drawn again at that moment, when
   nobody is reading an event or typing; else a little later. Set anew each time a screen is drawn. */
let turnTimer = 0;
function watchTurn() {
  clearTimeout(turnTimer);
  const turn = () => { if (busy()) turnTimer = setTimeout(turn, 30e3); else route(true); };
  /* (a wait of days is cut short: a timer does not count that far, and the phone may have slept) */
  turnTimer = setTimeout(turn, Math.min(Math.max(nextTurn() - Date.now(), 0) + 1000, 6 * 3600e3));
}
Object.assign(hooks, { status: showStatus, redraw, route, shell });
window.addEventListener('hashchange', () => route());
/* The tab "today" shows today (the owner, 2026-12-01): pressed, it chooses today's day again, whatever
   day was chosen in the strip. On today's screen itself the address does not change, so the screen is
   drawn again here, from its top. */
document.querySelector('.tabs a[data-tab="home"]').addEventListener('click', () => {
  S.day = S.today;
  if (/^#?\/?$/.test(location.hash)) { route(); window.scrollTo(0, 0); }
});
/* The button at the top hands the page's own address, with its name, to the device's share sheet, where the reader
   chooses where it goes (LINE, mail, …); where the browser has none, they are copied (the owner asked for it,
   2026-12-04: 「1番上の更新ボタンのところに、アプリ共有のボタン（⬆️）つくり、urlリンクをラインなどで送れるようにして。
   更新ボタンは、下にフリックできるので削除し、そこに⬆️をつけて」). Nothing else goes with it, and nobody is asked. */
shareBtn.addEventListener('click', async () => {
  const r = await native.shareLink({ title: t('app.name'), text: t('app.name'), url: native.pageAddress() });
  if (r === 'copied') toast(t('share.copied')); else if (r === 'failed') toast(t('share.failed'));
});

/* The tabs (four since 2026-12-20: 「さがす」 was taken away) are turned by a flick sideways across the screen too
   (the owner asked for it, 2026-12-03: 「5項目あるが、添付の白い空白の部分を左右にフリックすると、項目が切り替わるようにして」):
   to the left for the tab on the right (今日 → カレンダー → お気に入り → 設定), to the right for the tab on the left, as a
   page is turned; at either end, nothing. A flick is told by lib/dates.mjs pageFlick (far enough or quick,
   and much more sideways than up or down: the page scrolls up and down as ever, nothing is held back).
   It is not taken where a slide sideways is something else already: an event's box (put away), the
   month's calendar (turned), the strip of days and the row of large round pictures (moved sideways), a
   field, a box opened over the screen; nor from the very edge of the screen, where a phone's own gesture
   goes back; nor while a field is being written in or an event is being corrected. It is the touch of a
   finger only: with a mouse the tabs are pressed. The tab is pressed for it, so that 今日 chooses today
   again, as when it is pressed; the new screen comes in from the side the finger went to. */
const TAB_ORDER = ['home', 'calendar', 'favs', 'settings'];
const SLID_ELSEWHERE = '.swipe, details.ev, .cal, input, textarea, select, [contenteditable], dialog, .esheet';
/* (a row that moves sideways only when it does not fit: a row of one round picture is blank beside it) */
const ROWS = '.days, .dayfaces';
const slides = el => { const row = el.closest(ROWS); return !!row && row.scrollWidth > row.clientWidth + 1; };
let flick = null, turnIn = 0;
document.addEventListener('touchstart', ev => {
  flick = null;
  if (ev.touches.length !== 1 || fresh() || document.querySelector('dialog[open]')) return;
  const p = ev.touches[0];
  if (p.clientX < 24 || p.clientX > window.innerWidth - 24) return;
  if (ev.target instanceof Element && (ev.target.closest(SLID_ELSEWHERE) || slides(ev.target))) return;
  flick = { x: p.clientX, y: p.clientY, at: ev.timeStamp, id: p.identifier };
}, { passive: true });
document.addEventListener('touchmove', ev => { if (flick && ev.touches.length !== 1) flick = null; }, { passive: true });
document.addEventListener('touchcancel', () => { flick = null; }, { passive: true });
document.addEventListener('touchend', ev => {
  const f = flick;
  flick = null;
  if (!f || ev.touches.length) return;
  const p = [...ev.changedTouches].find(x => x.identifier === f.id);
  const on = p ? pageFlick(p.clientX - f.x, p.clientY - f.y, ev.timeStamp - f.at, window.innerWidth) : 0;
  if (!on || /^(?:INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') || main.querySelector('details[open] .edit[data-typed], .esheet:not([hidden])')) return;
  const at = TAB_ORDER.indexOf(((document.querySelector('.tabs a.on') || {}).dataset || {}).tab), to = at < 0 ? '' : TAB_ORDER[at + on];
  if (!to) return;
  turnIn = on;
  document.querySelector(`.tabs a[data-tab="${to}"]`).click();
}, { passive: true });

/* ---------- start ---------- */
try {
  S.online = await native.online();
  await restore();
  S.day = S.today;
  document.getElementById('demo').hidden = !DEMO;
  shell();
  route();
  showStatus();
  /* The connection comes and goes: when it comes back, what is due is read, and the pictures that waited. */
  native.onNetwork(on => {
    const was = S.online;
    S.online = on;
    if (on === was) return;
    if (on) { S.note = ''; refresh(false); picturesWaiting(); }
    showStatus();
    if (!busy()) route(true);
  });
  /* Back in front: the day may have changed, and the favourites may be due. Going to the back: what
     changed is on the device before the phone may put the app to sleep. */
  native.onResume(async () => {
    S.online = await native.online();
    /* (the day may have changed, or an event may be over, while the app was at the back) */
    if (S.today !== todayIso() || nextTurn(0) <= Date.now()) route(true);
    refresh(false); remindSoon(); showStatus();
  });
  native.onPause(() => { save(); saved(); });
  native.onBack();
  /* A reminder was touched: the calendar opens on that day. */
  native.reminders.onOpen(where => { if (/^#\/calendar\?d=\d{4}-\d{2}-\d{2}$/.test(where)) location.hash = where; });
  /* What is due is read; every favourite when the reader opened the page again with the browser's own button on a computer
     (native.reloaded: the page's, app/web.mjs; nothing in the app), as pulling the screen down does on a phone. */
  refresh(!!native.reloaded);
  picturesWaiting();
  remindSoon();
} catch (e) {
  /* What went wrong is shown, not hidden: nothing is sent anywhere, so it can only be read here. */
  main.replaceChildren(h('div', { class: 'empty' }, h('b', { text: '起動できませんでした / Could not start / Impossible de démarrer' }), String((e && e.stack) || e), h('div', null, h('a', { class: 'btn', href: './', text: '再読み込み / Reload / Recharger' }))));
  document.body.classList.remove('starting');
}
