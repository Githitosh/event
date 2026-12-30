/* web.mjs: what only the web page has (the app has no file of this name).

   1. What the page kept before it shared its code with the app is taken over, once.
   2. The words of the terms and the other pages (app/legal.mjs, the app's own text, kept word for word)
      say a few things that are true of the app and not of a web page: where the data is kept, that it
      starts with no connection, that it gives reminders. Those passages, and only those, are said here
      as they are true of the page. Every one is listed below, so that the owner can see what differs.
   3. The page notices that it was published anew, and loads itself again at a quiet moment.
   4. The page opens with no connection, as the app does: the browser keeps a copy of its files (sw.js).
   5. A favourite is there from the start (the owner's: FIRST).
   6. What the page kept under its former name (eventbook.) is kept under its name (eventx.), once. */
import { PAGES, updatedOn } from './legal.mjs';

/* ---------- 1. what the page kept before ----------
   event.accounts.v1 / event.cache.v1 / event.pictures.v1 / event.edits.v1 (one piece each) become the
   app's pieces: accounts, cache/<name>, seen, edits. The small pieces first; the old bulky pieces are
   taken away before the new ones are written, so that both never fill the browser's room together.
   (What was read can be read again; the favourites and the corrections cannot.) */
export function carryOver(PREFIX, store = localStorage, today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)) {
  try {
    if (store.getItem(PREFIX + 'accounts') != null) return false;
    const old = k => { try { return JSON.parse(store.getItem(k) || 'null'); } catch (e) { return null; } };
    const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
    const accounts = old('event.accounts.v1');
    if (!Array.isArray(accounts)) return false;
    const kept = accounts.filter(a => a && /^[A-Za-z0-9_]{1,15}$/.test(a.h)).slice(0, 100);
    const cache = obj(old('event.cache.v1')) || {}, seen = obj(old('event.pictures.v1')), edits = obj(old('event.edits.v1'));
    const put = (k, v) => { try { store.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* no room: read again later */ } };
    put('accounts', kept.map(a => ({ h: a.h, name: typeof a.name === 'string' ? a.name : '', added: today })));
    if (edits) put('edits', edits);
    for (const k of ['event.cache.v1', 'event.pictures.v1']) store.removeItem(k);
    for (const a of kept) { const c = obj(cache[a.h.toLowerCase()]); if (c) put('cache/' + a.h.toLowerCase(), c); }
    if (seen) put('seen', seen);
    for (const k of ['event.accounts.v1', 'event.edits.v1', 'event.pictures.on']) store.removeItem(k);
    return true;
  } catch (e) { return false; }
}

/* ---------- 6. the page's former name ----------
   What the page keeps was written under names that begin with "eventbook." until 2026-12-21, when the owner had every
   such name become "eventx" (「全部eventbookはeventxにして」, the app's ID being io.github.githitosh.eventx). So that
   nothing of a reader's is lost (the favourites, the corrections, the reader's own events), each piece is moved once
   to its new name: one at a time, the old one taken away before the new one is written, so that the two never fill
   the browser's room together; a piece already kept under the new name is the newer, and the old one is let go.
   Run before carryOver and startWith. → how many pieces were moved */
export const FORMER = 'eventbook.';
export function renamed(PREFIX, store = localStorage, former = FORMER) {
  let moved = 0;
  try {
    const old = [];
    for (let i = 0; i < store.length; i++) { const k = store.key(i); if (k && k.startsWith(former)) old.push(k); }
    for (const k of old) {
      const to = PREFIX + k.slice(former.length), v = store.getItem(k);
      store.removeItem(k);
      if (v == null || store.getItem(to) != null) continue;
      try { store.setItem(to, v); moved++; } catch (e) { try { store.setItem(k, v); } catch (e2) { /* no room even for the old one */ } }
    }
  } catch (e) { /* nothing could be reached */ }
  return moved;
}

/* ---------- 5. a favourite from the start ----------
   The owner asked for it (2026-12-04: 「@reply_news123のアカウントはお気に入り、デフォルトに入れておいて」):
   the page opens with @reply_news123 among the favourites. It is put in once (eventx.firsts says
   which were): a reader who takes it out of the favourites does not have it put back, and a reader who
   kept favourites already finds it after them. It is a favourite like any other, and is read only after
   the reader has agreed to the terms, as every favourite is. The sample keeps nothing and has none
   (app/native.mjs). Run after carryOver: what the page kept before comes first. Its morning post
   (「おはよう！かわいい！」, posted every morning at six) is an event until midnight, so that a reader who
   opens the page for the first time sees it all day (the owner, 2026-12-04): lib/merge.mjs TILL_MIDNIGHT. */
export const FIRST = ['reply_news123'];
export function startWith(PREFIX, store = localStorage, today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), first = FIRST) {
  try {
    const read = (k, otherwise) => { try { const v = JSON.parse(store.getItem(PREFIX + k) || 'null'); return Array.isArray(v) ? v : otherwise; } catch (e) { return otherwise; } };
    const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
    const given = read('firsts', []).filter(x => typeof x === 'string');
    const due = first.filter(f => !given.some(g => same(g, f)));
    if (!due.length) return false;
    const accounts = read('accounts', []);
    const add = due.filter(f => !accounts.some(a => a && same(a.h, f)));
    if (add.length) store.setItem(PREFIX + 'accounts', JSON.stringify([...accounts, ...add.map(h => ({ h, name: '', added: today }))]));
    store.setItem(PREFIX + 'firsts', JSON.stringify([...given, ...due]));
    return add.length > 0;
  } catch (e) { return false; /* no room: put in another time */ }
}

/* ---------- 2. the words that are true of the page ----------
   [page, language, the app's words (found once in that page), the page's words]. `whole` says that the
   paragraph the words are found in is replaced whole; '' takes a list's item, or a section, away. */
const CLEARED_JA = 'ブラウザによっては、しばらく開かなかったサイトの保存内容を自動で消すことがあります（iPhone の Safari では、7日間開かなかった場合。ホーム画面に追加したページは対象外とされています）。';
const CLEARED_EN = 'Some browsers clear by themselves what a site kept when it has not been opened for a while (Safari on an iPhone: after seven days without a visit; a page added to the home screen is said to be exempt).';
const CLEARED_FR = "Certains navigateurs effacent d'eux-mêmes ce qu'un site a gardé quand il n'a pas été ouvert depuis un moment (Safari sur iPhone : après sept jours sans visite ; une page ajoutée à l'écran d'accueil en serait exemptée).";
export const WEB_WORDS = [
  /* Terms: what erases the data */
  ['terms', 'ja', '本アプリを削除すると、端末の中のデータは消えます。', 'ブラウザでこのサイトのデータを消すと、保存した内容は消えます。' + CLEARED_JA],
  ['terms', 'en', 'Deleting the App erases the data on the device.', "Clearing this site's data in your browser erases what is kept. " + CLEARED_EN],
  ['terms', 'fr', "Supprimer l'Application efface les données de l'appareil.", "Si vous effacez les données de ce site dans votre navigateur, ce qui est conservé est effacé. " + CLEARED_FR],
  /* Privacy: where it is kept, no connection, the engine, reminders, erasing */
  ['privacy', 'ja', '次の情報は、この端末（本アプリ専用の保存領域）に保存されます。', '次の情報は、この端末のブラウザの保存領域（このサイト用）に保存されます。'],
  ['privacy', 'en', "The following is kept on this device (in the App's own storage).", "The following is kept on this device, in your browser's storage for this site."],
  ['privacy', 'fr', "Les informations suivantes sont conservées sur cet appareil (dans l'espace de stockage propre à l'Application).", "Les informations suivantes sont conservées sur cet appareil, dans le stockage de votre navigateur pour ce site."],
  ['privacy', 'ja', '端末自体のバックアップ（iCloud や Google のバックアップ）を使っている場合', 'ブラウザの保存領域は、ブラウザでこのサイトのデータを消すと消えます。' + CLEARED_JA + '残しておきたい場合は、設定の「バックアップを書き出す」でファイルにしてください。', 'whole'],
  ['privacy', 'en', "If you use your device's own backup (iCloud or Google backup)", "Your browser's storage for this site is erased when you clear the site's data in the browser. " + CLEARED_EN + ' To keep your data, write a backup file from Settings.', 'whole'],
  ['privacy', 'fr', "Si vous utilisez la sauvegarde propre à votre appareil (sauvegarde iCloud ou Google)", "Le stockage de votre navigateur pour ce site est effacé quand vous effacez les données du site dans le navigateur. " + CLEARED_FR + " Pour garder vos données, exportez un fichier de sauvegarde depuis les Réglages.", 'whole'],
  ['privacy', 'ja', '機内モードなど通信できないときは、端末に保存済みの予定を表示します。', '機内モードなど通信できないときは、ブラウザが控えているこのページを開き、端末に保存済みの予定を表示します（この端末で一度も開いたことがないとき、ブラウザが控えを消したあとは、開けません）。'],
  ['privacy', 'en', 'Without a connection (in flight mode, for one), the App shows the events already kept on your device.', "Without a connection (in flight mode, for one), the page opens from the copy your browser keeps of it and shows the events already kept on your device (not when it was never opened on this device, or after the browser has cleared that copy)."],
  ['privacy', 'fr', "Sans connexion (en mode avion, par exemple), l'Application affiche les événements déjà conservés sur votre appareil.", "Sans connexion (en mode avion, par exemple), la page s'ouvre à partir de la copie qu'en garde votre navigateur et affiche les événements déjà conservés sur votre appareil (pas si elle n'a jamais été ouverte sur cet appareil, ni une fois que le navigateur a effacé cette copie)."],
  ['privacy', 'ja', '本アプリに同梱した読み取りエンジンが', 'このサイトに置いてある読み取りエンジンが'],
  ['privacy', 'en', 'by an engine that is part of the App.', 'by an engine that is kept on this site.'],
  ['privacy', 'fr', "par un moteur qui fait partie de l'Application.", "par un moteur gardé sur ce site."],
  ['privacy', 'ja', 'リマインダーは、端末が自分で出す通知（ローカル通知）です。', 'Web版では、通知（リマインダー）は使えません。通知の許可を求めることもありません。', 'whole'],
  ['privacy', 'en', 'Reminders are local notifications given by your device itself.', 'On the web there are no reminders (notifications), and permission for notifications is never asked.', 'whole'],
  ['privacy', 'fr', "Les rappels sont des notifications locales données par votre appareil lui-même.", "Sur le Web, il n'y a pas de rappels (notifications), et l'autorisation des notifications n'est jamais demandée.", 'whole'],
  ['privacy', 'ja', 'または本アプリの削除で、端末の中のデータは消えます。', 'またはブラウザでこのサイトのデータを消すことで、端末の中のデータは消えます。'],
  ['privacy', 'en', 'or deleting the App, erases the data on the device.', "or clearing this site's data in your browser, erases the data on the device."],
  ['privacy', 'fr', "ou supprimer l'Application, efface les données de l'appareil.", "ou effacer les données de ce site dans votre navigateur, efface les données de l'appareil."],
  /* "アプリ": how it works */
  ['how', 'ja', 'このアプリは、アプリ本体に画面とプログラムをすべて入れてあります。', 'このページは、アプリ「EventX」の Web版です。アプリ版と同じ画面・同じプログラムで動きます。ブラウザで開くページですが、一度開くと、ブラウザがページの控えを持つので、機内モードでも開いて、保存済みの予定を見たり、直したりできます。控えはブラウザが消すことがあります。そのときは、通信できるところで開き直してください。', 'whole'],
  ['how', 'en', 'Every screen and all the code of this app are inside the app itself.', 'This page is the web version of the app "EventX". It runs the same screens and the same code as the app. It is a page opened in a browser, but once it has been opened the browser keeps a copy of it, so it opens in flight mode, and what is kept can be seen and corrected there. A browser may clear that copy; open the page again where there is a connection then.', 'whole'],
  ['how', 'fr', "Tous les écrans et tout le code de cette application se trouvent dans l'application elle-même.", "Cette page est la version Web de l'application « EventX ». Elle fait fonctionner les mêmes écrans et le même code que l'application. C'est une page ouverte dans un navigateur, mais une fois qu'elle a été ouverte, le navigateur en garde une copie, elle s'ouvre donc en mode avion, et ce qui est conservé peut y être consulté et corrigé. Un navigateur peut effacer cette copie ; ouvrez alors de nouveau la page là où il y a une connexion.", 'whole'],
  ['how', 'ja', 'リマインダーの通知を受け取る（お知らせする日と時刻は、設定で選べます）', '（通知（リマインダー）は、Web版では使えません）', 'whole'],
  ['how', 'en', 'Getting reminders (you choose the day and the time in Settings)', '(Reminders are not available on the web.)', 'whole'],
  ['how', 'fr', "Recevoir des rappels (vous choisissez le jour et l'heure dans les Réglages)", "(Les rappels ne sont pas disponibles sur le Web.)", 'whole'],
  ['how', 'ja', 'データは、端末のアプリ専用の保存領域に書き込みます。', 'データは、このブラウザの保存領域（このサイト用）に書き込みます。ブラウザでこのサイトのデータを消すと消えます。' + CLEARED_JA, 'whole'],
  ['how', 'en', "Data is written to the app's own storage on the device", "Data is written to this browser's storage for this site. It is erased when you clear the site's data in the browser. " + CLEARED_EN, 'whole'],
  ['how', 'fr', "Les données sont écrites dans l'espace de stockage propre à l'application, sur l'appareil", "Les données sont écrites dans le stockage de ce navigateur pour ce site. Elles sont effacées quand vous effacez les données du site dans le navigateur. " + CLEARED_FR, 'whole'],
  /* Licences: what the page carries (no Capacitor), and where it is kept */
  ['licenses', 'ja', 'このアプリには、次のオープンソースソフトウェアが入っています。', 'このページには、次のオープンソースソフトウェアが入っています。どれもこのサイト自身に置いてあり、よそのサイトから読み込むことはありません。', 'whole'],
  ['licenses', 'en', 'This app includes the following open-source software.', 'This page includes the following open-source software. All of it is kept on this site itself; nothing is loaded from another site.', 'whole'],
  ['licenses', 'fr', "Cette application comprend les logiciels open source suivants.", "Cette page comprend les logiciels open source suivants. Tous sont gardés sur ce site même ; rien n'est chargé depuis un autre site.", 'whole'],
  ['licenses', 'ja', 'Capacitor 8 と公式プラグイン', ''],
  ['licenses', 'en', 'Capacitor 8 and its official plugins', ''],
  ['licenses', 'fr', "Capacitor 8 et ses extensions officielles", ''],
  ['licenses', 'ja', 'Apache License 2.0 / MIT License の全文', 'Apache License 2.0 の全文'],
  ['licenses', 'en', 'Full text of the Apache License 2.0 and the MIT License', 'Full text of the Apache License 2.0'],
  ['licenses', 'fr', "Texte intégral de l'Apache License 2.0 et de la MIT License", "Texte intégral de l'Apache License 2.0"],
  ['licenses', 'ja', '各ライセンスの全文は、このアプリのソースコード', '全文は、このページのソースコード（https://github.com/Githitosh/event）の vendor/tesseract に入っています。', 'whole'],
  ['licenses', 'en', "The full texts are in this app's source code", "The full text is in this page's source code (https://github.com/Githitosh/event), under vendor/tesseract.", 'whole'],
  ['licenses', 'fr', "Les textes intégraux se trouvent dans le code source de cette application", "Le texte intégral se trouve dans le code source de cette page (https://github.com/Githitosh/event), dans vendor/tesseract.", 'whole'],
  /* What is read: the accounts the reader names, and the favourite the page has from the start (5. below) */
  ['terms', 'ja', '本アプリが読むのは、利用者が名前を指定したアカウントだけです。', '本アプリが読むのは、利用者が名前を指定したアカウントと、はじめからお気に入りに入っている @reply_news123（お気に入りから外せます）だけです。'],
  ['terms', 'en', 'The App reads only the accounts you name.', 'The App reads only the accounts you name, and @reply_news123, which is among your favorites from the start (you can take it out).'],
  ['terms', 'fr', "L'Application ne lit que les comptes que vous indiquez.", "L'Application ne lit que les comptes que vous indiquez, et @reply_news123, qui figure parmi vos favoris dès le départ (vous pouvez le retirer)."],
  ['privacy', 'ja', '利用者が指定したアカウントの公開投稿を読むとき', '利用者が指定したアカウントと、はじめからお気に入りに入っている @reply_news123 の公開投稿を読むとき'],
  ['privacy', 'en', 'when the public posts of an account you named are read', 'when the public posts of an account you named, or of @reply_news123, which is among your favorites from the start, are read'],
  ['privacy', 'fr', "quand les publications publiques d'un compte que vous avez indiqué sont lues", "quand les publications publiques d'un compte que vous avez indiqué, ou de @reply_news123, qui figure parmi vos favoris dès le départ, sont lues"],
  ['how', 'ja', '読むのは、名前を入力したアカウントだけです。', '読むのは、名前を入力したアカウントと、はじめからお気に入りに入っている @reply_news123 だけです。'],
  ['how', 'en', 'Only the accounts you name are read.', 'Only the accounts you name are read, and @reply_news123, which is among the favorites from the start.'],
  ['how', 'fr', "Seuls les comptes que vous indiquez sont lus.", "Seuls les comptes que vous indiquez sont lus, ainsi que @reply_news123, qui figure parmi les favoris dès le départ."],
  /* Its morning post lasts until midnight (5. below): the terms' risk about the length of events says so */
  ['terms', 'ja', 'Googleカレンダーやカレンダーファイルに渡す予定の長さも、終了時刻がなければその長さです。', 'Googleカレンダーやカレンダーファイルに渡す予定の長さも、終了時刻がなければその長さです。ただし、はじめからお気に入りに入っている @reply_news123 の「おはよう！かわいい！」で始まる投稿の予定だけは、その日の24時まで続くものとして扱います（実際とは限りません）。'],
  ['terms', 'en', 'The length handed to Google Calendar or written into a calendar file is that length too when there is no end time.', 'The length handed to Google Calendar or written into a calendar file is that length too when there is no end time. Only the plan of the post of @reply_news123, which is among your favorites from the start, that begins 「おはよう！かわいい！」 is treated as lasting until midnight of its day (which may not be so).'],
  ['terms', 'fr', "La durée remise à Google Agenda ou écrite dans un fichier d'agenda est elle aussi cette durée quand il n'y a pas d'heure de fin.", "La durée remise à Google Agenda ou écrite dans un fichier d'agenda est elle aussi cette durée quand il n'y a pas d'heure de fin. Seul l'événement de la publication de @reply_news123, qui figure parmi vos favoris dès le départ, qui commence par 「おはよう！かわいい！」 est considéré comme durant jusqu'à minuit de son jour (ce qui n'est pas forcément le cas)."],
  /* Its news posts (the owner, 2026-12-17; lib/merge.mjs newsOf): one plan named by the first line's 〇〇, its memo that line alone; the risk, beside the plans told in passing. (Its videos' first cuts were read until then: nothing of them is fetched any more.) */
  ['terms', 'ja', "芸能人や芸人の名前・コンビ名は、手で書いた一覧にあるものだけを予定にしないため、一覧にない名前が予定として入ることや、一覧の名前と同じ言葉の入った予定が読み取られないことがあります。", "芸能人や芸人の名前・コンビ名は、手で書いた一覧にあるものだけを予定にしないため、一覧にない名前が予定として入ることや、一覧の名前と同じ言葉の入った予定が読み取られないことがあります。また、はじめからお気に入りに入っている @reply_news123 の投稿のうち、1行目が「〇〇ニュース速報」のものは、「ニュース速報」の前の言葉（〇〇）を書かれたとおりに題目にして、投稿の時刻に始まる予定として入れます（メモにはその1行目だけを書きます）。その投稿の2行目からは読まないため、そこに書かれた予定は入らず、題目が予定とはいえない言葉になることがあります。"],
  ['terms', 'en', "Only the names of entertainers and comedy duos on a list written by hand are kept from being read as plans: a name that is not on it may be read as a plan, and a plan with a word that is also such a name may not be read.", "Only the names of entertainers and comedy duos on a list written by hand are kept from being read as plans: a name that is not on it may be read as a plan, and a plan with a word that is also such a name may not be read. For @reply_news123, which is among your favorites from the start, a post whose first line is \"〇〇ニュース速報\" (\"〇〇 news flash\") is put in as a plan that begins at the time of the post, named by the words before \"ニュース速報\" as they are written (its memo is that first line alone). The lines after the first are not read: a plan written there is not put in, and the name may be words that are no plan."],
  ['terms', 'fr', "Seuls les noms d'artistes et de duos comiques figurant sur une liste écrite à la main sont écartés de la lecture des projets : un nom qui n'y figure pas peut être lu comme un projet, et un projet contenant un mot qui est aussi un tel nom peut ne pas être lu.", "Seuls les noms d'artistes et de duos comiques figurant sur une liste écrite à la main sont écartés de la lecture des projets : un nom qui n'y figure pas peut être lu comme un projet, et un projet contenant un mot qui est aussi un tel nom peut ne pas être lu. Pour @reply_news123, qui figure parmi vos favoris dès le départ, une publication dont la première ligne est « 〇〇ニュース速報 » (« flash info 〇〇 ») est ajoutée comme un projet qui commence à l'heure de la publication, nommé par les mots placés avant « ニュース速報 », tels qu'ils sont écrits (son mémo n'est que cette première ligne). Les lignes suivantes ne sont pas lues : un projet qui y est écrit n'est pas ajouté, et le nom peut être des mots qui ne sont pas un projet."],
  /* The button at the top that shares the page (the owner, 2026-12-04): the terms' risk about being seen by others says what it hands over */
  ['terms', 'ja', 'Googleカレンダーの共有の設定によっては、内容を他の人に見られることがあります。', 'Googleカレンダーの共有の設定によっては、内容を他の人に見られることがあります。画面のいちばん上の共有のボタン（⬆）は、このページのアドレスとアプリの名前を、端末の共有の機能に渡すか、コピーするだけです。どこへ送るか（LINE など）は利用者が選ぶもので、送り先を間違えることや、送り先のアプリでの扱いは、利用者と送り先のアプリとの間のことです。'],
  ['terms', 'en', 'and on how your Google Calendar is shared.', "and on how your Google Calendar is shared. The share button at the very top (⬆) only hands this page's address and the app's name to your device's share function, or copies them. Where they go (LINE, for one) is your choice; sending them to the wrong person, and how the app you chose handles them, are between you and that app."],
  ['terms', 'fr', "et selon la façon dont votre Google Agenda est partagé.", "et selon la façon dont votre Google Agenda est partagé. Le bouton de partage tout en haut (⬆) ne fait que remettre l'adresse de cette page et le nom de l'application à la fonction de partage de votre appareil, ou que les copier. Leur destination (LINE, par exemple) est votre choix ; les adresser à la mauvaise personne, et la façon dont l'application choisie les traite, ne concernent que vous et cette application."],
];
/* The pages with the page's words in them. → the entries that were not found exactly once (none, if the
   app's text has not moved from under them: test/web.test.mjs holds that). */
/* The day the page's own words in the terms and the privacy policy last changed (the news of @reply_news123,
   2026-12-17): the settings say it, as the day the terms were last updated, when it is later than the app's
   (UPDATED in app/legal.mjs). test/web.test.mjs holds the day to the words. */
export const WEB_DATED = '2026-12-17';

export function webWords(pages = PAGES, table = WEB_WORDS) {
  const missed = [];
  for (const entry of table) {
    const [name, lang, find, to, whole] = entry, pg = pages[name] && pages[name][lang];
    let hits = 0;
    const say = s => { if (typeof s !== 'string' || !s.includes(find)) return s; hits++; return whole ? to : s.replace(find, to); };
    if (pg) {
      pg.intro = say(pg.intro);
      for (const sec of pg.sections) {
        sec.h = say(sec.h);
        sec.p = sec.p.map(x => (Array.isArray(x) ? x.map(say).filter(Boolean) : say(x))).filter(x => (Array.isArray(x) ? x.length : x));
      }
      pg.sections = pg.sections.filter(sec => sec.h);
    }
    if (hits !== 1) missed.push(entry);
  }
  return missed;
}

/* ---------- 3. a newer page ----------
   The page stays open on a phone for days, and pulling it down reads the accounts instead of asking the
   browser for the page. So the page asks its own site whether it has been published anew: one small
   request to its own address, for the time it was last published (Last-Modified). Nobody else is asked.
   When it has been, the page's own files are fetched afresh and the page loads itself again: at once
   when nothing is being written and no event is open, else at the next quiet moment. Once for one
   publishing. Asked when the page is opened or comes back to the front (a minute apart at least), and
   when the reader asks for the latest (pulling the screen down; the button at the top too, until it was taken away:
   for the one that shares the page on 2026-12-04, and again the day it was put back to its left, 2026-12-21). On a
   computer the browser's own button that loads the page again asks the site for it as it is (below: 6). */
const site = { loaded: 0, asked: 0, newer: 0, going: false };
const HERE = typeof location === 'object' ? location.pathname + location.search : '';
const stampOf = res => (res && res.ok ? Date.parse(res.headers.get('last-modified') || '') || 0 : 0);
/* When the page that is running was published: the copy of it the browser keeps says so. */
const loadedAt = typeof fetch === 'function' && HERE ? fetch(HERE, { cache: 'force-cache' }).then(stampOf, () => 0) : Promise.resolve(0);
/* (a sheet over the screen is somebody writing or reading too: an event of the reader's own being written in, 2026-12-30) */
const quiet = () => !document.querySelector('details[open], dialog[open], .esheet:not([hidden])') && !/^(?:INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
async function renew() {
  if (!site.newer || site.going || !quiet()) return;
  /* Once for one publishing: were the page still the old one after loading again, it would not go round. */
  try { if (sessionStorage.getItem('eventx.renewed') === String(site.newer)) return; sessionStorage.setItem('eventx.renewed', String(site.newer)); } catch (e) { return; }
  site.going = true;
  /* The page's own files, as the browser lists what it loaded from this site. */
  const own = new Set([HERE]);
  try { for (const r of performance.getEntriesByType('resource')) if (r.name.startsWith(location.origin + '/') && !r.name.includes('/vendor/')) own.add(r.name); } catch (e) { /* the page itself, then */ }
  await Promise.all([...own].map(u => fetch(u, { cache: 'reload' }).catch(() => null)));
  /* (the page loads itself again: that is no reader asking for the latest, 6) */
  try { sessionStorage.setItem('eventx.renewing', '1'); } catch (e) { /* then it may read the favourites, as asked */ }
  location.reload();
}
export async function checkNewer(asked) {
  if (!HERE) return;
  if (site.newer) return renew();
  if (!site.loaded) site.loaded = await loadedAt;
  if (!site.loaded || (!asked && Date.now() - site.asked < 60e3)) return;
  site.asked = Date.now();
  try {
    const at = stampOf(await fetch(HERE, { method: 'HEAD', cache: 'no-store' }));
    if (at > site.loaded + 1000) { site.newer = at; renew(); }
  } catch (e) { /* no connection: asked another time */ }
}
/* ---------- 4. the page with no connection ----------
   The browser is asked to keep a copy of the page's own files and to answer with it when the site cannot
   be reached (sw.js says how; with a connection the site is always asked, as before). The files this
   page loaded before the worker stood in between (the first visit) are told to it, so that the very
   next opening already needs no connection. Where a browser has no such worker, the page is as it was. */
function keepForLater() {
  if (!('serviceWorker' in navigator)) return;
  /* (a page the worker already stands before has had its files kept as they were fetched) */
  const first = !navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(reg => {
    if (!first) return;
    const urls = new Set([location.origin + location.pathname]);
    try { for (const r of performance.getEntriesByType('resource')) if (r.name.startsWith(location.origin + '/')) urls.add(r.name.split('#')[0]); } catch (e) { /* the page itself, then */ }
    if (reg.active) reg.active.postMessage({ type: 'keep', urls: [...urls] });
  }).catch(() => { /* no worker here: the page needs a connection to open */ });
}

/* ---------- 5. a list shared from the page as it was before ----------
   "一覧を共有" used to give a link (…?add=name,name). Such a link still opens the adding screen with its
   names in the field; the app's own way since (a text to paste into "追加") is read there as well. */
function sharedList() {
  const m = /[?&]add=([A-Za-z0-9_,]{1,2000})(?:&|$)/.exec(location.search);
  if (!m || location.hash) return;
  const names = m[1].split(',').filter(x => /^[A-Za-z0-9_]{1,15}$/.test(x)).slice(0, 100);
  if (names.length) history.replaceState(null, '', location.pathname + '#/add?q=' + encodeURIComponent(names.map(x => '@' + x).join(' ')));
}

/* ---------- 6. the browser's own button that loads the page again, on a computer ----------
   The owner asked for it (2026-12-21, as the round button at the top was taken away again: 「パソコンで開くとき、パソコンの更新
   ボタンで、更新されるようにしておいて」). On a computer there is no finger to pull the screen down: the browser's own button
   (or F5, Ctrl+R, ⌘R) that loads the page again is the reader asking for the latest. The page is then fetched from the
   site as it is (sw.js asks the site first; a newer page is loaded once more: 3), and every favourite is read now, as pulling
   the screen down does on a phone (refresh(true) in app/main.mjs: an account tried in the last quarter of a minute is left
   alone, and reads stay two at a time). Only where the reader points with a mouse or a pad (a computer: `hover` and a `fine`
   pointer); on a phone the browser may load a page again by itself, when it comes back to a tab it had put to sleep, and
   an account read within half an hour is not read again by itself. Not when the page loaded itself again (3), nor when the
   browser had put the tab away (`wasDiscarded`). → whether this opening is the reader's loading again */
export function reloadedByReader(win = typeof window === 'object' ? window : null) {
  try {
    if (!win) return false;
    let renewing = false;
    try { renewing = win.sessionStorage.getItem('eventx.renewing') === '1'; win.sessionStorage.removeItem('eventx.renewing'); } catch (e) { /* none kept */ }
    const nav = win.performance.getEntriesByType('navigation')[0];
    if (!nav || nav.type !== 'reload' || renewing || win.document.wasDiscarded) return false;
    return win.matchMedia('(hover: hover) and (pointer: fine)').matches;
  } catch (e) { return false; }
}

if (typeof document === 'object') {
  sharedList();
  webWords();
  updatedOn(WEB_DATED);
  if (document.readyState === 'complete') keepForLater(); else window.addEventListener('load', keepForLater);
  window.addEventListener('hashchange', () => { if (site.newer) setTimeout(renew, 50); });
  /* (pulled down from the top: the mark turns while the favourites are read) */
  document.addEventListener('touchend', () => setTimeout(() => { if (document.querySelector('#pull.spin')) checkNewer(true); }, 0));
  checkNewer();
}
