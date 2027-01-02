# For anyone changing this repository (people and coding agents)

## The page is its app's code: the owner's decision (2026-12-01)

> **The owner's decision (2026-12-03): 「今後はevent/だけ修正して」.** From now on changes are made in this
> repository only, not in the app's (Githitosh/app_event). The shared files below may therefore differ
> from the app's; do not try to keep them in step, and do not change the app's repository without asking.
> (The first such change: a stream about to begin is a plan, `streamIn` in `lib/extract.mjs`, `RULES` 10; 11 with streams going on; 12 with 今から配信ありがとう; 13 with something to eat named alone; 14 with the minute of the post and もぐもぐタイム; 15 with もぐもぐたいむ; 16 with lessons and rehearsals; 17 with greetings; 18 with a greeting and a plan as one; 19 with shops; 20 with replies; 21 with the snacks, dishes and drinks the owner named; 22 with the emoji on plans' names; 23 with the faces drawn in marks; 24 with not sleeping; 25 with faces alone; 26 with coming to eat; 27 with the names of entertainers; 28 with a greeting's line as written; 29 with the morning post of the favourite from the start; 30 with a greeting's time said with no word; 31 with that morning post's end as 00:00, in the field of the end time; 32 with a plan's end written as a range; 33 with an announcement's end, and each time word on the side of its own time; 34 with being full; 35 with being hungry; 36 with what is eaten one after another, and at a shop; 37 with a slip told as it happens; 38 with the weather, and the late night as 23:00; 39 with whatever is eaten, posted: the fish, the meat, the noodles, what a place is known for, and shops well known; 40 with a slip with what was meant before it, and dots at a sentence's end; 41 with 赤から, a shop's food alone, the fillings of a rice ball and the choice said with でいく; 42 with a plan of doing named with what is said after it; 43 with whom it is eaten with, and 麻辣湯; 44 with the faces with ɞ and marks drawn over a letter; 45 with はいしん, TikTokライブ and a stream chosen or said to be going on; 46 with おは and a name; 47 with なう, 〜中 and 〜してる; 48 with why before not sleeping; 49 with hairstyles and what is worn; 50 with a long sentence named by its last part, attending, and the first sentence of a long post; 51 with @reply_news123's news, named by their first line; 52 with what is eaten and もぐもぐ after it, shrimp, コンパル, a sentence said on into こんにちは, and a mark after が as no end of a sentence; 53 with on the way to a practice, 向かってる and むかう, and the face ^ᴗ.ᴗ^; 54 with ます written まｽ, and a stream's name that begins with は, の, も or に.)
>
> **The owner's word (2026-12-21): 「.aab ファイルつくって。出して。androidアプリの内部テスト進める。」**, and, asked, 「今のページに合わせる」
> and 「ここで作る」: Githitosh/app_event was brought up to the page (its shared files are again the page's, as of commit
> dd10b65) and the bundle for Google Play was built from it, its upload key made in that session and handed to the owner
> (see "What is handed to Google Play" below). Changes are still made here first. A second bundle (1.0.1, versionCode 2) was
> made the same day, with the same key, after the round button at the top that read again was taken away (「やっぱり更新マーク
> いらないけして。」, with 「変えたら、またaabもだして。gitの方も更新しておいて」). The app's ID is `io.github.githitosh.eventx`
> (the owner, the same day: 「eventxにしてeventbookではなく」; nothing was uploaded yet), and 1.0.1 was built again under it as
> `eventx-1.0.1-2.aab`: see app_event's `AGENTS.md`. Then every other name "eventbook" became "eventx" (the owner, the same day:
> 「全部eventbookはeventxにして」): what the page keeps is under `eventx.` (what it kept under `eventbook.` is moved there once:
> `renamed` in `app/web.mjs`), its copy of its files is `eventx-page-v1` (sw.js lets the `eventbook-page-` one go), a backup is
> `eventx-backup` (one written as `eventbook-backup` is read back in: `FORMER` in `lib/backup.mjs`), a calendar file's events are
> `…@eventx.githitosh.github.io` (a calendar that imported a file before may take the same events again as new), and in the app its
> folder, its key's file and alias and `EVENTX_*`; the bundle was built again, signed with the same key under the alias `eventx`.
> The app's name in English and French became EventX too (the owner, the same day: 「画面に出る名前「イベント予定帳」「EventX」にして。
> event bookすべてをeventxにして」): the screens' words (`lib/i18n.mjs`), the terms and the privacy policy (`app/legal.mjs`, their day
> 2026-12-21, their pages written again), a calendar's description and file (`lib/calendar.mjs`, `lib/ics.mjs`), the page's own words
> (`app/web.mjs`), the store's listing and its English and French pictures (made again). Then in Japanese too (the owner, the same
> day, with the English wide picture: 「日本語も表示されるところ、EvnetXにして この書体で統一でいい。フランス語版もEventXで統一させて
> githubも、上に表示されるところ、EventXにして、ホーム画面登録でもEventXとデフォルトで出るようにして。」): the app's name is EventX in the
> three languages, イベント予定帳 nowhere on the screens (`lib/i18n.mjs`; the page's `<title>`, `apple-mobile-web-app-title` and
> `manifest.webmanifest`, so that a home screen is offered EventX; the README's heading), the terms and the privacy policy say
> 「EventX」 alone, and the wide pictures say EventX in one face and size in the three languages (`tools/store-listing.cjs`). An
> icon put on a home screen before keeps the name it was given.
> The key's certificate says `CN=Event Book` inside, as it was made (nobody sees it; a key made anew says `CN=EventX`).
>
> **The owner's decision (2026-12-08): 「app_event作らなくていい。アプリにしない」.** There will be no app: the page is
> the only thing made. Githitosh/app_event is not worked on and is left as it is (its commit 4d74009 too, the
> hour-long events put there by mistake on 2026-12-03). What is said below of the app tells where the page's code
> came from; it is no reason to change anything there.

The owner asked that the page do what its app does ([Githitosh/app_event](https://github.com/Githitosh/app_event)).
So the page is the app's own screens and code, opened in a browser, and no longer a program of its own:

| here | in the app | |
|---|---|---|
| `lib/*.mjs` | `src/lib/*.mjs` | the same files, letter for letter |
| `app/compat.mjs`, `dom.mjs`, `legal.mjs`, `main.mjs`, `settings.mjs`, `views.mjs` | `src/app/…` | the same files, letter for letter |
| `app/core.mjs` | `src/app/core.mjs` | the same but for one line (`...native.engine`: the engine that reads pictures finds its Japanese data packed on the site) |
| `test/*.test.mjs`, `test/e2e/run.cjs` | `test/…` | the app's tests, but for where the files are; `run.cjs` serves the page's files as they are |
| `index.html` | `src/index.html` | the app's page; its head is the page's (the policy, the page's one script `app/main.mjs`, the icons and the manifest) |
| `app/native.mjs` | `src/app/native.mjs` | **the page's own**: the same names, answered by the browser instead of the phone |
| `app/web.mjs`, `sw.js`, `test/web.test.mjs`, `test/policy.test.mjs`, `test/e2e/web.cjs` | (none) | **the page's own** |

- A change to what the page or the app does is made in the app's files, in both repositories, the same
  letters in both (there first or here first). Do not let a shared file differ: when one must, ask the
  owner, as the app's notes say ("Where the two differ, ask the owner: do not pick one").
- What only a browser needs goes into the page's own files, not into a shared one.

### What a browser is not, and what the page does about it

- **Where things are kept.** The app writes to the phone's own storage. The page has only the browser's
  storage for this site (localStorage, through `lib/store.mjs` and `app/native.mjs`, under names that
  begin with `eventx.`; `eventbook.` until 2026-12-21, moved once by `renamed` in `app/web.mjs`). It is on the device and nowhere else, but a browser may clear it (an
  iPhone's Safari after seven days without a visit, unless the page is on the home screen). The terms
  and the page "アプリ" say so; a backup file is the way to keep things. Do not add a server to mend
  this: there is none, and that is a rule.
- **Storage refused.** A browser may refuse that storage to a page altogether (reaching it throws, as it may
  where a browser blocks what sites keep). The page then keeps what it has in memory while it is open, starts
  with its favourite from the start as ever, and the line under the top bar says that nothing can be kept and
  that what is put in is gone when it is closed (`canKeep` in `app/native.mjs`, `status.nostore`). Before
  (2026-12-14) it stood blank under its top bar there: the owner saw a page that blank in an app's own browser
  (LINE's, it seems: 「サーバーダウンした？でないぞ」), the site answering all the while. That this was the cause
  there was not seen: it is one cause that gives that page, found here.
- **A page that cannot start.** When a file of the page cannot be had, or the browser stops it before the first
  screen, nothing of the app runs to say so. So the page itself holds, where the first screen comes, the words
  「起動できませんでした / Could not start / Impossible de démarrer」 and a button that loads the page again, hidden
  for twelve seconds (`.stuck` in `index.html`, CSS alone); the first screen takes their place. An error once
  the app runs is shown in the same words, with what went wrong and the same button (`app/main.mjs`).
- **Reminders.** A web page cannot ask the phone for a notice at a later time by itself, and no push
  service is used. `app/native.mjs` answers "not here", and the settings say so. Do not add a push
  service, or anybody's notification service, without asking.
- **No connection.** The app starts in flight mode because its files are inside it. So that the page
  does too, the browser is asked to keep a copy of the page's own files (`sw.js`): with a connection
  the site is always asked first and the copy only renewed; with none, the copy answers. Only this
  site's files are kept; what is asked of the readers and the picture host is not touched there.
- **A newer page.** The page stays open on a phone for days, and pulling it down reads the accounts
  instead of asking the browser for the page. It asks its own site, and only its own site, when it was
  published (Last-Modified of its own address), and loads itself again at a quiet moment (`app/web.mjs`).
- **The browser's own button that loads the page again, on a computer.** There is no finger to pull the
  screen down there: that button (F5, Ctrl+R, ⌘R) is the reader asking for the latest, and every favourite
  is read now, as pulling the screen down does (below: "Sharing the page", the owner's word of 2026-12-21).
- **What the page kept before** it shared its code with the app (`event.*.v1` in localStorage) is taken
  over once, under the app's names (`app/web.mjs` carryOver). A list shared as a link by the page as it
  was (`?add=name,name`) still opens the adding screen.
- **The version** the settings show is "Web": the page has no numbered versions.

### Sharing the page: the owner's decision (2026-12-04)

The owner asked for it: 「1番上の更新ボタンのところに、アプリ共有のボタン（⬆️）つくり、urlリンクをラインなどで送れるように
して。更新ボタンは、下にフリックできるので削除し、そこに⬆️をつけて」. The top bar has no button that reads everything again since (it
was put back on 2026-12-21 and taken away the same day: see below); in its place, before 「@追加」, stands the button that shares the page (`#share` in `index.html`, 「アプリを共有」 /
"Share this app" to a screen reader). It is drawn as the owner's picture of the mark shows it (the same day: 「上マークは、
添付のような感じで、アイコンの水色と同じ色にして」): a thick arrow with round ends drawn up out of an open box with round
corners, in the green of the owner's picture of the colour (#42DC5B, the same in the dark: the owner, the same day,
「みどり色にして」, then 「この色にして」 and 「これにして」 with the picture). The picture is an iPhone's, in Display P3: a
colour taken from such a picture is turned into sRGB, the page's colours, before it is used (its numbers as they stand,
#77E270, were paler than the picture). Before: #16A34A, and the light blue of the app's own icon, #8FCDF7. The button's
ground and frame are as the others': the button painted in the green with the mark white was tried, and the owner had it
taken back the same day (「元に戻して。前のままでいい」). Beside it, 「@追加」 is written in the red of another picture of the
owner's (#E83949, its colour turned from Display P3 into sRGB, the same in the dark), a little bolder (700; 600
before), in a Gothic face of the device's own (`#add-pill`: Hiragino Sans first, as on an iPhone; no font is loaded),
on one line: the owner, the same day, 「@追加 をこの色でかいて。少し文字サイズ大きくして、少し太字で、ゴシック体」. Its size
is the other buttons' (14px): made larger (16px), it was taken back the same day (「文字サイズ元に戻して、少し小さく」). Pressed (`app/main.mjs`), the page's own address
(`pageAddress` in `app/native.mjs`: nothing after it, no `#/…`, no `?demo`) and the app's name are handed to the
device's share sheet (`shareLink`, the browser's own `navigator.share`), where the reader chooses where they go: LINE,
mail, … No service of anybody's is asked, and no link of LINE's or anybody's is put in: the device's own sheet lists
the apps. Where the browser has no share sheet they are copied, and that is said (「コピーしました。」: something copied
where nothing else shows it); nothing is said when they went. The terms' risk about being seen by others says what it
hands over (`WEB_WORDS`). The sheet is the device's, not Safari's: it has no 「ホーム画面に追加」, no 「ブックマークの追加先」 and
no 「ページを検索」 (those are on Safari's own ⬆ only), and its heading shows a compass, not the app's icon (the browser
hands it the address and the name, nothing more). The owner asked for Safari's sheet (2026-12-05, with two pictures of an
iPhone's), was told that a page has no official way to open it, to add itself to the home screen, or to set that icon
(only an image file shared beside the link would show one, and LINE and the like may send the image and lose the link),
and chose to leave it as it is (「このまま」). Do not add a box of the page's own with directions, or share an image,
without asking. The favourites are read again by pulling the screen down, by the browser's own button that loads the page again on a
computer (below), and with 「すべて更新」 on the favourites' screen, 「更新（データ取得）」 and 「全更新」 in the settings' part 「更新」; while
they are read, the line under the top bar says how far (`aria-busy` on it). `test/e2e/web.cjs` looks at it. The app has the same button
that shares (since 2026-12-21: see "What is handed to Google Play").

A round button that read the favourites again stood to the left of the one that shares for a few hours of 2026-12-21 (the owner, with
a picture of a round button with a circular arrow: 「更新ボタンを共有ボタン（↑マーク）の左につけておいて。添付のような感じで」; its ground
then to be the others' light grey, 「更新の〇の色、矢印の外は、@追加などと同じく、薄い灰色にして回転の矢印の色はそのままでいい」), and was
taken away the same day: 「やっぱり更新マークいらないけして。」. Do not put a button that reads again in the top bar without asking. Of it
stays only that the bar keeps its buttons' size (`flex: none`) and its name on one line (a little smaller below 375 dots, 15px, while
it was 「イベント予定帳」: at 320 dots it stood on two lines, 「イベント予定 ⏎ 帳」). Seen in Chrome at 390, 375, 360 and 320 dots, light and dark.

The mark at the left of the top bar is as large as the button that shares (38 dots; 30 before), and the name beside it is 19px (17px
before): the owner, 2026-12-21, 「一番上のところ、共有の↑のマークと同じサイズになるように、左のEventXのロゴを大きくし、@追加と同じ文字の
サイズになるように、EventXの文字サイズも大きくして」. 「@追加」 is 14px in a Japanese Gothic face, whose letters fill their square; at 19px
the capitals of EventX stand as tall as they (measured in Chromium: 14 dots against 14; on an iPhone, San Francisco's capitals against
Hiragino's letters, about the same, not seen). The same size at every width: EventX stands on one line at 320 dots.
`test/e2e/web.cjs` looks at it.

On a computer the browser's own button that loads the page again reads every favourite (the owner asked for it, as the round button was
taken away: 「パソコンで開くとき、パソコンの更新ボタンで、更新されるようにしておいて」; `reloadedByReader` in `app/web.mjs`, `reloaded` in
`app/native.mjs`, `refresh(!!native.reloaded)` at the start in `app/main.mjs`; the app's `native.mjs` has no such answer, and reads what
is due, as before). The page is then had from the site as it is (`sw.js` asks the site first; a newer page is loaded once more, as ever),
and every favourite is read now, as pulling the screen down does (`refresh(true)`: an account tried in the last quarter of a minute is
left alone, and reads stay two at a time, so pressing again and again asks nothing more). Only where the reader points with a mouse or a
pad (`(hover: hover) and (pointer: fine)`): a phone's browser may load a page again by itself, for a tab it had put to sleep, and an
account read within half an hour is not read again by itself; on a phone the screen is pulled down. Not when the page loaded itself
again for a newer page (`eventx.renewing` in the tab's session, set by `renew`), nor for a tab the browser had put away
(`document.wasDiscarded`). The page opened anew (its address, a link, a bookmark) reads what is due, as before. `test/e2e/web.cjs` looks at
it on a computer's browser and a phone's (its last step). Whether a computer's browser that opens its tabs again when it starts again
says that they were loaded again was not seen.

### Comments and doing the same: the owner's decision (2026-12-12)

The owner told what the page is for (2026-12-12, with a post 「パン持ってこようと思ってたのに忘れた…😑」): 「それを見た人から
コメントなどできる仕組みになる。また、予定を共有だけでなく出来事も予定に入れ、リアルタイムで同じことするファンが増える
インフルエンサー予定帳になるように」. Asked the same day, the owner chose to leave the page as it is (「いまのままでよい」),
for both:

- Comments are made on X: an event's day has the link to its post beside it, and the reader replies there. The page has no
  comments of its own (they would need a server, accounts and keeping watch over what is written: there is none, and that
  is a rule) and no button that opens X's reply. Do not add either without asking.
- Doing the same in real time is seeing a favourite's plan at the minute of its post, as the page does. There is no
  button that copies a favourite's plan into the reader's own events (「わたしも」). Do not add one without asking.

### A favourite from the start: the owner's decision (2026-12-04)

The owner asked for it: 「@reply_news123のアカウントはお気に入り、デフォルトに入れておいて」. The page opens
with @reply_news123 among the favourites (`startWith`, `FIRST` in `app/web.mjs`, called by `app/native.mjs`
after `carryOver`). The app has no such favourite: it is the page's own (the owner, 2026-12-21, of the app: 「アプリの方、
初めから@reply_news123入れないで。デフォルトではお気に入りなしで」: the app opens with no favourite; `test/e2e/run.cjs`, the
app's journey, looks at it after the terms are agreed to).

- It is put in once: `eventx.firsts` says which were. Taken out of the favourites, it is not put back; a
  reader who kept favourites already finds it after them; a reader who has it already is not changed.
  Erasing everything on the device (as on the first day) puts it in again.
- It is a favourite like any other: read only after the reader has agreed to the terms, read gently as
  every favourite is, muted, renamed and taken out as they are. The owner named it: it is an account
  somebody named. The sample (`?demo`) keeps nothing, and has none.
- The terms, the privacy policy and the page "アプリ" say that it is read beside the accounts the reader
  names (`WEB_WORDS`). Another account from the start is the owner's word.
- `test/e2e/run.cjs` is the app's journey: it tells the page that the favourite was put in already, so
  that the journey goes as in the app. `test/e2e/web.cjs` looks at the favourite itself (its last step).
- Its morning post lasts until midnight (the owner asked for it, 2026-12-04: 「はじめからお気に入りに入っている
  @reply_news123 は毎朝６時に自動投稿している。この投稿のみ限定で、特別に、完了時刻を夜の24時にして。そうすることで、
  はじめてアプリを見る人が、おはよう！かわいい！を見れる。」). The plan read from @reply_news123's post that begins
  「おはよう！かわいい！」 ends at 24:00 of its day (`TILL_MIDNIGHT`, `allDay` in `lib/merge.mjs`: `end` is
  '00:00', the midnight after, as `when` in `lib/calendar.mjs` reads an end before the start), so that it
  stays on today's screen all day; its editing and a calendar's description say 24:00 (`endShown`: an end at
  midnight is said as 24:00), and Google Calendar and a calendar file get it until midnight. Its row does not say it:
  it is a greeting, and a greeting's row says no end but the reader's (the owner, the same day: 「@reply_news123 の
  「おはよう！かわいい！」はあいさつなので、終了時刻消して。この投稿のみ、終了時刻を24時と読み込むという特別の設定」; 「〜24:00」
  on the row before). Only that
  account and those words, and only a plan with a time: its news posts, its other posts and the same words of
  another account are an hour long, as every event is. An end time written by the reader still wins. The end
  stands in the field of the end time and can be changed there, so that the morning post shows a new reader
  how an event is corrected (the owner, the same day: 「この中に24時終了を入れて、時刻は編集可能にして。編集できる形に
  しておかないと、例として機能を示せない」): the field holds it as 00:00 (a phone's time field has no 24:00, and
  shows 0:00). `test/e2e/web.cjs` changes it to 21:00 (its last step): an end the reader wrote is said on the row (in the list of
  what is to come; among the day's events a row says its start alone, beside it, since 2026-12-30).
  The terms' risk about the length of events says so (`WEB_WORDS`). Another such post is the owner's word.
- Its news posts are an event each, named by their first line (the owner asked for it, 2026-12-17, with a picture of a post of
  the account's whose first line is 「おはようニュース速報」, and under it whose post it tells of: 「@reply_news123は、リプライにした。
  動画読み込んでイベント予定にしなくていい。タイトルに〇〇ニュース速報と書くので、イベント予定の題目は○○と書くだけでいい 添付の場合は、
  おはようだけでいい。メモには、おはようニュース速報だけにして。書きすぎるとXの意味がなくなる。」; `NEWS`, `newsOf` in `lib/merge.mjs`).
  A post of that account whose first line ends in 「ニュース速報」 is one plan: its name is what stands before 「ニュース速報」, as written
  (おはよう; 繋がる瞬間初めて見た‼️‼️‼️, marks and emoji as in the line; none of the post's emoji is put after it), at the minute of the
  post, on its day, as long as the length chosen in the settings; its memo is that first line alone (おはようニュース速報). Its row says
  its time alone, as any plan's; a calendar's description says 「開始 12:58 ／ 終了 13:58」. Nothing else is read from such a post: not the
  greeting its first word may be (おはよう is no greeting there), no plan in the lines after the first (19時から配信します), no picture,
  no notice of a change (`picturePosts`, `noticesOf`). Each is an event of its own, two of the same name on one day too (`news` on the
  plan and on the event: `addEvent`; the same name of one account's plans of a day is the same plan told twice, but not here). A post
  with a line of 「ニュース速報」 alone (its videos of the days before, under the day) tells nothing. Its videos are not looked at any
  more (`FIRST_CUT` is empty): no still is fetched, `cuts.json` is not asked for, a still left waiting to be read is let go (`pictures`
  in `app/core.mjs`), and what was read off a cut before is gone when the account is read again (`RULES` 51). The code that read the
  cuts stays, unused (`cutSays`, `CUT_WAYS`, `CUT_LINES` and the rest in `lib/ocr.mjs`, `lib/cuts.mjs`, `cuts.json`, `cut` in
  `lib/readers.mjs`; the made-up stills `test/e2e/cut*.jpg` are gone with the step that read them): reading the videos again is the
  owner's word. The morning post 「おはよう！かわいい！」 lasts until midnight as before. Only that account: another account's
  「…ニュース速報」 is read as any post is; another account here is the owner's word. The news is a post of the account's own, quoting
  the post it tells of: the readers leave out a reply to somebody else, as ever, so news written as replies would not be read. Seen on
  the account's twenty latest posts as vxTwitter gave them that day (FxTwitter answered nothing; kept outside the repository): thirteen
  events, the morning post and twelve news from 12:00 サーモン to 13:00 まーらーたん, two of them 12:54 まーらーたん！ and 13:00 まーらーたん;
  its videos of the days before, nothing. What an iPhone shows was not seen. The terms' risk (9) names it (`WEB_WORDS`): a plan
  written after the first line is not read, and the name may be words that are no plan. `test/e2e/web.cjs` reads made-up news posts in
  its last step, and lets go a cut kept from before and a still left waiting.
- (From 2026-12-07 until 2026-12-17, as was done then: no longer, see above.) The first cut of its videos is an event (the owner asked for it, 2026-12-07, with a picture of its post of 19:34:
  「@reply_news123の投稿のショート動画の1カット目を、イベントに入れて。時間は設定のデフォルト通りで、変更してないなら1時間。
  例えばこの投稿なら、19:34 ドバイチョコもち と表示される。題目だけでいい メモなど書かなくていい 開始時間は19:34で、終わりは
  デフォルトで1時間後。挨拶と同じく、タブには開始時刻のみ表示」). Its news posts are a short video each, whose words say only the
  day and 「ニュース速報」, and whose first cut says the news in large white letters on a photograph. The readers tell
  that still (`cut` on a post: the still X shows before the video plays, `thumbnail_url` in both readers' answers;
  `cut` in `lib/readers.mjs` lets nothing through but X's picture host's stills, `amplify_video_thumb/…` and
  `ext_tw_video_thumb/…`); it is fetched from `pbs.twimg.com` and its letters read on the device, as a post's picture
  is (`pictures` in `app/core.mjs`, `FIRST_CUT` and `cutPosts` in `lib/merge.mjs`: every such post read, the newest
  first, before the pictures; each once, `S.seen`). The video itself is never asked for (`video.twimg.com` is not
  allowed by the policy, and stays so), and nothing is shown. What it says is a plan (`cutSays` in `lib/ocr.mjs`):
  its name is the largest letters the engine was sure of, line after line as written (「ドバイ ⏎ チョコもち」 is
  ドバイチョコもち; thirty letters at most, else none), at the minute of the post, on its day; no end of its own,
  so the length chosen in the settings (an hour until chosen), in the editing's end field as for any plan; its row
  says its time alone, as a greeting's does (it is a plan); its memo says its name and nothing more (the owner, the same
  day: 「メモは、題目と同じもの書いておいて」; empty before: no words of the post, none read off the picture; a cut read
  before is read once more for it, `whole` in `read`), and it is not marked as read from a picture; a calendar's description says 「開始 19:34 ／ 終了 20:34」.
  It is kept under a key of its own (`<post id>_cut:<day>`), so that the post's words may tell a plan beside it. Such
  letters are larger than the engine reads well: read as they are, or twice as large as a flyer's, it puts in letters
  that are not there (seen: チョコもるもち, びぴびっく). So a cut is read drawn small, 420 and 300 dots high, in the
  white letters' way, black and white and greys (`CUT_WAYS`), and each line is kept as two readings agree on it, else
  as the surest reads it (`mergeReadings`, which now tells each kept line's sureness and height: `lines`). Seen on the
  account's seventeen real cuts (kept outside the repository), read in the page itself: sixteen right, one with a
  letter more (あにゃゎ as あにゃもゎ), and the ！！ under あつー not read. Only that account: another account's videos are
  not looked at, and another account here is the owner's word. The terms' risk about misreading pictures, the
  terms' and the privacy policy's lines about X's picture host and the page "アプリ" say so (`WEB_WORDS`).
  `test/e2e/web.cjs` reads a made-up cut (`test/e2e/cut.jpg`) in its last step.
- (Until 2026-12-17.) A cut's yellow letters are read too (the owner asked for it, 2026-12-08, with a picture of a post of its, whose
  cut says 「いつも」 in yellow with a thick black edge: 「この文字も読み込んでイベントに入れて。」). The white letters' ways
  read none of them (white is what the first two keep, and the other two cannot tell the letters from their edge), so
  a cut is made ready in one way more, that keeps the yellow alone (`'yellow'` in `prepare`, `lib/ocr.mjs`: red and
  green high, blue low; nothing of a white cut is yellow). It is a cut's only: a flyer is read in its four ways as
  before, and a fifth for flyers is still the owner's word. The yellow's lines (`inkLines`) are read one by one, each
  cut out with white around it, drawn with its letters 28 to 40 dots high, and read as one line (the engine's page
  mode 7; 6, its own, again after it: `byLines` in `app/core.mjs`). The account presses three letters or more
  together to fit the picture's width, and so pressed the engine misreads them (いつも as いうも, ブンモジャ as
  アルモメキャ): a line that fills more than seven tenths of the width is read drawn wider by four tenths too, three
  times beside its own width's two, and kept as most of the readings agree (`CUT_LINES`, `cutWays`,
  `mergeReadings`); a line that does not was read at its own width only (傘 drawn wider came out as ビビ), until its
  letters told it (2026-12-13: below). The white
  and the yellow readings are one (`together`), and the name is the largest letters, as before. Seen on the
  account's five real yellow cuts, read in the page itself: いつも, 傘, 大好き, ブンモジャ, 日曜日, all right; its
  seventeen white cuts have no yellow and are read as before (the same day's white ones: five right, おはよー read as
  おはェー). A cut read before this that gave nothing is read once more (`cut` on what was read of a post,
  `CUT_READS`; `again` in `read`). The terms' risk about misreading a cut's words covers them. `test/e2e/web.cjs`
  reads a made-up yellow cut (`test/e2e/cut-yellow.jpg`) in its last step, as a cut read before that gave nothing.
- (Until 2026-12-17.) A cut's wave dash and its smaller lines (the owner, 2026-12-09, with three pictures of today's screen: 「文字間違って
  読み込んでいる。精度上げて」: 「ぎゅ〜」 was read as ぎゅへ, 「大阪 ⏎ イルミネーション」 as 大阪, 「1kgの ⏎ うどん」 as 「1kg のうどん」).
  Drawn that large, the engine reads a wave dash as へ, as ー, as dots or not at all, so it is told by its shape
  (`waveAtEnd` in `lib/ocr.mjs`): the last letter of a yellow line (inkLines), wider than high by four tenths at least,
  lower than six tenths of the line, whose middle, column by column, turns twice (へ turns once, ー not at all); what the
  engine read for it is written 〜, or 〜 is put at the line's end when it read nothing there (`waved`; `byLines` in
  `app/core.mjs`). Only at a line's end, and only in the yellow letters: in the white ones none was seen. The name keeps
  the lines a third as tall as the largest at least, as inkLines keeps a line (half before: イルミネーション stood at
  0.45 of 大阪), and leaves no space beside a Japanese letter (`cutTitle`). Seen on the account's thirty-four real cuts
  (kept outside the repository), read in the page itself: those three now right (ぎゅ〜, 大阪イルミネーション, 1kgのうどん),
  the other thirty-one as before (おはよー still おはェー). Cuts made up for the check keep their へ and ー (どこへ, へへへ,
  ヘヘ, うへ, カレー, あつー) and end in 〜 when drawn so (ぎゅ〜, おはよ〜, ねむ～, ん〜, わ〜, まって〜). A cut read before
  stays as it was read (a picture is read once): 「表示のみ全更新」 and 「全更新」 read it again. `test/e2e/web.cjs` reads a made-up cut of
  two lines (`test/e2e/cut-two.jpg`, 「きら〜 ⏎ イルミネーション」: the engine reads its 〜 as ー) in its last step.
- (Until 2026-12-17.) What a cut says may be told by the owner's list instead (the owner, 2026-12-12, with a picture of the morning's post, whose
  cut says 「おはよう」 in yellow with a white sun beside it, and of today's screen, where it was 「おはよう ※※。おはょう」:
  「正しく、表示されていない。おはよう☼ になる。」, then: 「動画の日付・速報テロップ削除のチャットで動画作るから、そこから読み込んで」).
  The videos are made in a chat of the owner's that this page cannot see; no repository here has what their cuts say. So
  what they say is written in a list on the page's own site, `cuts.json` beside `index.html`, kept in this repository (by
  the owner, or by that chat, or by whoever the owner asks), and the page reads it from there (`lib/cuts.mjs`; `cutsNow`
  in `app/core.mjs`, the policy's connect-src 'self': from no other site, and only when the account is read, after the
  terms). An entry names its post (its number or its address on X) or the minute it was posted (Japan's time,
  「2026-12-12 07:00」: the account's video post nearest to it within ten minutes, when no other is as near), and the cut's
  words as they are to stand (`text`, forty letters at most, lines joined). A cut the list names is that name: it is not
  read off its still (the still is not asked for), and the list has the last word over a reading kept from before (it
  is kept as a cut read, `given` in `S.seen`, so that it stays when the list cannot be had, and is not read again by
  「全更新」). A cut the list does not name is read off its still as before. The list was begun with the day's three cuts
  (おはよう☼, 12月, パン: パン was read as 7パン). The terms' risk about misreading a cut's words names the list. The
  reading of the stills was not mended for that cut (the white ways read the yellow おはよう through its edge as おははう,
  and the sun as ※; the yellow way read おははう too): it is as it was (since 2026-12-13 the yellow way reads おはよう; the
  white ways still read おははう ※, and the list stands). `test/e2e/web.cjs` serves a list made up for the test in its last
  step.
- (Until 2026-12-17.) A line of letters as wide as they are high (the owner, 2026-12-13, with a picture of today's screen, where the cut of
  10:42, 「今日」 in yellow, stood as 今白: 「今日ではなく今白になっている。きちんと読み込んで」). Two letters as large as 今日
  fill the width as pressed ones do, and were read drawn wider too: there they came out as 今御, 今邊, 今白, and drawn
  smaller with the canvas's lower quality (a phone's browser draws a picture smaller in its own way) two of the three
  said 今白, as many as the two of its own width that said 今日, and the surer of them won. Which line is pressed is now
  told by its letters, not by how much of the width it fills: `inkLines` tells each line's `widest`, the most columns
  with ink one after another (a letter, or a part of one). Pressed letters are narrower than they are high (in the
  account's real cuts the widest run is at most 0.72 of the line's height); letters of their own width are not (0.93 at
  least: 今日, パン, 大阪, 12月, 傘). A line whose widest run is 0.85 of its height or more is read at its own width (32,
  36 and 40 dots high) and drawn wider (28, 32 and 36), and the readings the engine was the surer of, on the whole, are
  kept, the one way's or the other's (`CUT_LINES.square`, `squareLine`, `keptReadings` in `lib/ocr.mjs`; `byLines` in
  `app/core.mjs` merges each line's readings by themselves): 今日 is 91 to 96 at its own width, 0 to 49 drawn wider;
  letters made up wide by nature (へへへ, うへ) are surer drawn wider, and are kept so. Any other line is pressed, as
  before, also one that does not fill the width (the cut of 06:19, 「おはよう」 beside a ribbon, came out as 8はょう at its
  own width, and is read right drawn wider). Seen on the account's forty-three real cuts (kept outside the repository;
  the day's four among them), read in the page as Chrome draws and with the lower quality: all as before but for three
  now right (パン for 7パン, the morning's おはよう for 8はょう, and the yellow おはよう of 2026-12-12 07:00, which the list
  names anyway); 今日 was read right here before too (the iPhone's 今白 could not be made here), and now its wider
  readings are let go. The cuts made up for the checks are read as before. What an iPhone makes of it was not seen. A
  cut read before stays as it was read: 「表示のみ全更新」 and 「全更新」 read it again.

### What is handed to Google Play: the owner's word (2026-12-20)

After 「アプリにした方がいいな」, the owner asked for it (2026-12-20: 「Androidアプリ登録申請用のデータ出しておいて」).
`store/google-play/` holds what goes into Play Console beside the app, made from the page as it is now
(its `README.md` says where each goes, in Japanese, with the answers to the store's questions):

- The listing's words in Japanese, English and French (`ja-JP/`, `en-US/`, `fr-FR/`: the app's name, 30 characters at
  most; the short description, 80; the full one, 4000), in the owner's wording (「この端末に保存されます」, nothing said of
  sending; « conservés sur cet appareil »; not affiliated with X Corp. or Google). `test/listing.test.mjs` holds them.
- The icon (512 × 512, the mark of `tools/make-icon.js`), the wide picture (1024 × 500, a language each) and eight
  phone screens a language (1080 × 1920, 9:16), made by `tools/store-listing.cjs` from the page's own files as they
  lie here: the readers stood in for with made-up accounts and posts (no real account's post or picture), the page's
  favourite from the start told it was put in already, the clock at noon of Tuesday 22 December 2026 in Japan. When a
  screen or a feature changes, they are made again. Their Japanese letters are a Japanese Gothic face, Noto Sans CJK JP
  (the owner, the same day: 「jpgの画像の日本語の文字が特殊文字の書体になっている。ゴシック体か明朝体にして」; they were drawn in a
  Chinese face, WenQuanYi Zen Hei, the only one the machine that made them had): the machine that makes them again has
  that face and draws no Japanese letter in a Chinese one, in every language's pictures (the names of the made-up accounts
  are Japanese there too). Nothing in the tool or the page was changed for it.
- The privacy policy and the terms as web pages (`privacy.html`, `terms.html`), the app's own text from `app/legal.mjs`
  in the three languages (not the page's own words, `WEB_WORDS`), written by `tools/legal-pages.mjs`:
  https://githitosh.github.io/event/store/google-play/privacy.html is the address given to the store. The test fails
  until they are written again after the text changes.
- The day the terms say they were last updated (`UPDATED` in `app/legal.mjs`) is the day the app's terms or privacy
  policy last changed (2026-12-21, the app's name EventX; 2026-12-13 before; 2026-12-02 was said until 2026-12-20). The page's own words of them changed later
  (`WEB_DATED` in `app/web.mjs`, 2026-12-17), and the page says the later day (`updatedOn`). `test/web.test.mjs` holds
  each day to its words: a change of the text comes with its day.
- The notes for the reviewers (`review-notes-ja.txt`, `-en.txt`).

The file handed to the store (`.aab`) is made in Githitosh/app_event. Until 2026-12-21 that repository was left as it
was (2026-12-08: see above), some fifty changes behind the page. On 2026-12-21 the owner asked for the file for an
internal test (「.aab ファイルつくって。出して。androidアプリの内部テスト進める。」) and chose, when asked, that app_event be
brought up to the page first (「今のページに合わせる」) and that the upload key be made where the file was built, in a cloud
session of Claude Code, and handed over in its chat (「ここで作る」). So app_event's `src/lib` and `src/app` are the page's
files as of commit dd10b65, its tests the page's (its own `native.mjs`, the head and the colours of its `index.html` and
its `policy` test stay its own: its `AGENTS.md` says how), and the first bundle (1.0.0, versionCode 1) was built from it
and handed over with its key and password, which are in no repository. What only the page has (`app/web.mjs`: the
favourite from the start, a newer page, the words true of a page, the copy for no connection, a computer's own button that loads
the page again) is not in the app; the button that shares is (the round one that read again was there in the first bundle, and taken
away with the page's: the second bundle, 1.0.1, versionCode 2, of the same day, has it no more). The third, 1.0.2, versionCode 3, of the same day, has the larger mark and name at the top (the owner: 「左のEventXのロゴを大きくし」); it is the one to upload. `store/google-play/README.md` lists what is typed into Play Console, its package name `io.github.githitosh.eventx` first, read from that bundle (the owner, the same day: 「Package nameなども書いてandroid投稿用」), with the upload certificate's fingerprints and the release notes in the three languages. The app is again the page's code: a change to a shared file
here is brought there when the next bundle is made (until the owner says otherwise, changes are made here first, as
2026-12-03 said). The store's notes say so, and say that reading X through FxTwitter and vxTwitter may be questioned in
the store's review (its policy on using a service against its terms).

## How X is read: the owner's decision

The owner decided (2026-11-29) that an account somebody named is read through FxTwitter, and through
vxTwitter when FxTwitter does not answer: for a named account they answer what X itself shows.
`lib/readers.mjs` is the only place that asks them.

- Only these two hosts read posts: `api.fxtwitter.com` and `api.vxtwitter.com`. Adding another reader,
  or another outside service of any kind, is the owner's decision, not a coding agent's: ask first.
- The pictures attached to the posts are fetched from X's own picture host `pbs.twimg.com`, only to have
  their letters read on the device: many announcements have their day and place only in the picture.
  They are never shown. A favourite's own picture on X is fetched from the same host too (the owner asked
  for it, 2026-12-02; before, never): once, to keep a small copy of it on the device as the favourite's
  round picture (see "An event on the screen"). The first cut of a video of @reply_news123's, a still, was
  fetched from the same host too, to have its letters read on the device (from 2026-12-07 until 2026-12-17: see
  "A favourite from the start" above); it is not any more, and the video never was. Nothing else is fetched there:
  pictures of posts (`https://pbs.twimg.com/media/…`) and accounts' own pictures (`https://pbs.twimg.com/profile_images/…`),
  as `lib/readers.mjs` tells them (`picture`, `portrait`; `cut`, the stills of videos, `…/amplify_video_thumb/…` and
  `…/ext_tw_video_thumb/…`, is told and not used).
- Only accounts somebody named are read (@reply_news123, a favourite from the start, was named by the
  owner: see "A favourite from the start" above). Nothing is searched outside the device; there are no search
  suggestions from anybody. (A word typed where an account is added is looked for among what the device
  knows, and for all of X the reader is handed to X's own search page by a link: see "Where an account
  is added" below. The app asks no service to search: X's own search needs X's API, which the owner has
  decided not to use as long as it costs money (2026-12-02: 「有料の限り、使用しない」, 「無料で、可能な限り、進める」),
  and nothing unofficial is ever used for a search.)
- Gently: two reads at a time, half a second apart; a reader that says "too many" rests ten minutes; an
  account read within half an hour is not read again by itself. Do not make it faster.
- What cannot be read is said to be unread and what was read before stays. Nothing is made up.
- These two readers are not X's own API. The owner knows; it is said in the terms. `lib/readers.mjs`
  is where another way of reading would go, if the owner decides on one. X's own API is not that way
  while it costs money: the owner decided (2026-12-02) that it is not used as long as it is paid for,
  and that the app goes as far as it can with what is free (「有料の限り、使用しない」, 「無料で、可能な限り、進める」).

## The page asks nobody else

- Everything the page runs is on its own site: `index.html`, `app/`, `lib/`, `vendor/tesseract`, `sw.js` (and the
  owner's list of what @reply_news123's first cuts say, `cuts.json`, not asked for since 2026-12-17: see "A favourite from the
  start").
  No script, font, style or data comes from another site. The Content-Security-Policy in `index.html`
  allows the page's own site, the two readers and the picture host only (the picture host for fetching,
  not for showing: nothing is shown from another site's address), and no script written in the page itself:
  when a host is added, it is added there too, on purpose. `test/policy.test.mjs` holds this.
- With no connection the page opens from the browser's copy, shows what it keeps, and lets the reader
  correct it: do not make a screen that needs the network to open. While the browser says it has no
  connection, nothing is asked.
- Nothing is read from outside before the reader has agreed to the terms on the first screen.
- The letters in a picture are read on the device (`vendor/tesseract`). A picture is never sent to an
  outside service to be read. Pictures are read sparingly (`lib/merge.mjs` picturePosts: only posts
  that name no day in words and either talk about an event or say next to nothing; ten posts for an
  account, the owner's number; each once; always, with no switch: the owner's choice, 2026-11-30), and
  what is read off a picture is kept only with a time or a place beside the day, marked as read from a
  picture.
- The pictures of a post that names its day are read too, for the time (the owner asked for it,
  2026-12-02: 「イベントの投稿は、画像貼ってあること多く、画像読み取りで、日時など読んで入力するように
  して」): a post with a picture whose words name a day that is not over, and no time; ten of them for
  an account, beside the ten above; the nearest day first; each once. The picture only adds to the
  post's events what the words leave open (`lib/ocr.mjs` picturesSay): the time it gives with its word
  (OPEN, START, 開場, 開演: a time with no word is a timetable's, and is not taken), and the place when
  the words name none and the picture names the day. Whose a picture is, is told before anything is
  taken from it: it names the event's day; or it names no day and the place of one event of the post
  alone; or one event is left that no picture was taken for, and the pictures nobody claimed name no
  other day and no other place, and all say the same time. Anything else adds nothing: an empty answer
  is better than a wrong one (seen on a real post: two days, a flyer for each). What was added is
  marked on the row (「時刻などは画像から」, until the row is corrected by hand), and the words it was
  read from stand under the post's in the memo, short. The terms' risk about misreading says so.
- A picture is read once (the owner, 2026-12-02: 「一度読み取り掲載したものは、更新の時、再度同じ投稿を
  こうしんしなくていい。かなり重くなる。未掲載のものだけ更新するようにして」). Which posts' pictures
  were read is remembered (`S.seen`, four thousand posts), and an update reads only the pictures of
  posts that were not read yet: also after the rules have changed (`RULES`: what was kept of an
  account's words is read anew then, its pictures are not). A picture that could not be had is tried
  again a day later. Everything is read again only when the reader asks for it: the settings have the
  button 「全更新」 (the owner asked for it the same day: 「設定のところに、全更新ボタン作って。そのボタン
  押すと全て改めて更新するようにして」; `refreshAnew` in `app/core.mjs`): every favourite now, as far
  back as a first read, and every picture again. Do not make an update read pictures again by itself.
  It stands in the settings' part 「更新」, beside two more (the owner asked for them, 2026-12-09, with a picture of
  「データ」, where 「全更新」 stood until then: 「更新のタブ作り、そこに、更新（データ取得）、表示のみ全更新、全更新の３つ
  作って」; `updateCard` in `app/settings.mjs`, with no line explaining them): 「更新（データ取得）」 reads every
  favourite now, as pulling the screen down does (`refresh(true)`: the newest posts, no picture read before);
  「表示のみ全更新」 reads again the posts of what is shown (`refreshShown`): the events of today and the days to come,
  today's that are over too, as the screens show them (not an event put away, nor a favourite or an area out of sight),
  each from its post; only the accounts behind them are read, as far back as a first read, and the pictures and first
  cuts of those posts are read again, also those read before (a cut read before a better way of reading it); the
  other posts' pictures are not. Their order, from the top: 「更新（データ取得）」, 「表示のみ全更新」, 「全更新」.
- A flyer's letters are white on photographs and colours, and the three ways a picture was made ready
  read next to nothing of them (seen on real flyers). A fourth way keeps the white letters alone, as
  ink on white, and is read twice as large (`bright`, `LARGER`). A post that names its day is read in
  that way first, and no further once a time with its word was read (`waysFor`, `enoughFor`); any
  other post in all four. It costs time and battery on a phone: do not add a fifth without asking.
  What it cannot read (small letters, letters in colours, a day drawn large) stays unread.
- The public holidays (Japan, the United States) are worked out on the device (`lib/holidays.mjs`),
  not fetched: no holiday service, no calendar service.
- Accounts' pictures: a favourite of X has, at first, a small copy of the account's own picture on X,
  fetched once and kept on the device (the owner asked for it, 2026-12-02); else they are drawn from
  their names, or are a photo the reader chose on the device (see "An event on the screen"). Nothing is
  shown from X's address itself.

## Everything is kept on the device

The favourites (as many as the reader keeps: they have no limit, the owner's word, 2026-12-02; a hundred
at most before), what was read, the reader's corrections and notes, the reader's own
events and the settings live in the visitor's browser and nowhere else; there is no server, no account,
no analytics, no advertising, no tracking. Do not add any.

- A backup is a file the reader writes and puts where they like (`lib/backup.mjs`); the app reads the
  page's backups and the page the app's. A file read back in is looked at piece by piece: only what has
  the right shape comes in.

## Google Calendar

An opened event has a link that opens Google Calendar with the event filled in (`lib/calendar.mjs`,
the link Google's own guide gives). The owner chose this link over the Calendar API (2026-11-29): the page
loads no script of Google's, signs in nowhere and asks Google nothing. Do not add the API or a sign-in
without asking. What the app adds works on the device alone: it remembers that an event was handed over
(and says when the event has changed since), keeps a list of events to hand over later when the link was
pressed with no connection, and writes calendar files (`lib/ics.mjs`).

At the foot of the calendar's screen is a box that hands many events over at once (the owner asked for
it, 2026-12-01: 「まとめてGoogleカレンダーに追加」). A period is chosen (from today to thirty days on,
until the reader chooses), and its events are written as one calendar file, which Google Calendar's own
import reads in at once (on a computer: Settings, Import & export). Under the file's button every event
of the period has its link to Google's page, one by one: that is the way on a phone. What is handed over
is marked, as with the link, and is left out of the next file unless the reader asks for it. The app
still signs in nowhere and asks Google nothing: it does not write into a calendar itself, and it does
not read one (the owner asked about reading and about a sync the same day, and put them aside when told
what they need). Either needs Google's API and a sign-in: the owner's decision, as said above.

## A day's events beside their start times, and an event written in as Google Calendar does: the owner's word (2026-12-30)

The owner asked for it (2026-12-30, with a picture of Google Calendar's new event on an iPhone and one of an event of the
reader's own opened here, 「印刷」 07:00–07:30): 「自分で予定追加する時、Googleカレンダーのようにして。また終了時刻はデフォルトで
1hにして、開始を入れると自動で1時間後になるようにして。また最初に時間を入力すると、落ちる。修正しておいて タブではなく、
Googleカレンダーのように時間テーブルにして」; asked, the end's length 「設定のイベント時間に合わせる」.

- **What fell.** A time put in first, on an iPhone, leaves its field when its wheel is closed, and the box that wrote an event in
  stood open on the screen outside any opened event: nothing told the page that somebody was writing. The screen is drawn again
  by itself while the favourites are read (every two seconds then), when the connection comes back, at the end of an event or at
  midnight, and when a newer page loads itself; the box and what was typed in it were gone with it. Seen here (Chrome as an
  iPhone: the start put in, the field left, the connection back, the box gone). Now whatever stands open counts as somebody
  reading or writing (`busy` in `app/main.mjs`: an opened event or part of the settings, a sheet, a box with a question, a field
  being written in; `quiet` in `app/web.mjs` too), and nothing is drawn again by itself meanwhile. `test/e2e/run.cjs` puts the
  start in first and brings the connection back: the sheet and its words stay. What an iPhone does was not seen.
- **The sheet.** 「＋ 予定を追加」 (today's screen, the calendar's) opens a sheet over the whole screen, as Google Calendar opens a
  new event (`ownAdder` in `app/views.mjs`, `.esheet` in `index.html`): its bar has × at the left (「戻る」 to a screen reader:
  nothing is kept; the key Escape too) and 「保存」 at the right; under it the title, large (「タイトルを追加」), then rows parted
  by a line, each with its mark: when (「開始」 its day and time, 「終了」 its day and time), where (「場所を追加」 and the
  prefecture), whose (「アカウント」, a name typed under it), the memo (「メモを追加」) (`ownFields`). No field is typed in by
  itself (a phone's keys would stand over it): the × has the focus. On a wide screen it is a box in the middle. A passing message
  stands over it. Gone with the box: its bar that closed it, its 「保存」 and 「戻る」 under the fields, and its following the day
  chosen on its screen (no other day is chosen while the sheet stands). An event of the reader's own, opened, has the same
  fields, the memo at their top as any event's.
- **The end follows the start.** A start put in with no end gives the end an hour after it, whatever the length chosen in the
  settings (the owner, 2026-12-31, with a picture of an iPhone's sheet, 12/31 10:00 to 1/1 4:00: 「開始時刻入れたら、自動で1時間後終了
  時刻表示されるようにして」; the length chosen there was eighteen hours, and the end followed it: seen here, the length set so. The
  day before, asked, the owner had chosen 「設定のイベント時間に合わせる」; `HOUR`, `after` in `ownFields`); a start moved takes the end
  with it, the event as long as it was, as Google Calendar does (the end follows when the browser tells the time chosen as it is
  turned, `input`, and when its wheel is closed, `change`); an end at or before the start is in the night after, and the end's day is the next one (it is the start's or the day
  after, unless the reader chose a later one: a run of days). An end that is the length chosen in the settings after the start
  when saved is no end written, as before (with that length an hour, the hour put in is none; with another, it is kept as
  written). Kept, the sheet is gone and the event stands among its day's events, closed, in sight (the page is moved
  when it is not: `inSight`), its row focused, as Google Calendar comes back to the day (before, it was opened).
- **A day's events beside their start times.** The time table asked for was made first as Google Calendar's day: the chosen day's
  events drawn small on its hours from 0:00 to 24:00, side by side when they met, in a table scrolled by itself, an hour pressed
  to write an event in, a red line for the time now, 「終日」 above it, an event opened on a sheet over the screen. The owner had it
  taken back the same day (「前の方が良かった。元に戻して」, 「新規追加の変更はそのままにして。タイムテーブルは戻して」; then 「タイム
  テーブルだけど、たくさん増えたときは、えー横にもスライドできるようにして」, and of the table scrolled inside the screen, 「タイム
  テーブルの一番上行ったときに、ストップしちゃうから、…一番上行ったら、…ちゃんと画面も上に行くようにしといて」), and said what is
  wanted, with a picture of the list of a day's events to be made one with an opened event (a row each: 00:19 ・ its name ・ its
  account): 「こんな感じで、時間全部バーっと開始時刻だけでタイムテーブル並べて、で、これに対して、このアイコンとか全部つけて、今まで
  みたいに。で、リンク飛ぶところもつける。」, 「全部終了時刻まで全部書くと細かくなっちゃうし、えー横に並べたりしなきゃいけないから、横に
  並べるのも全部なしで、で、なんか埋め込みのこうタイムテーブルで回転するみたいな、そういうのもなし。で、こんな、今まで通りに近い形で、
  少しシンプル、同じものはなしにして、開始時刻だけ並べるみたいな」, and last 「文字小さいとあんまり面白くないから、文字大きくなってる状態
  がいいかな。…開始時刻だけ並べた、前と同じような形にして、かつ、左横には、やっぱタイムテーブル、時間の横にタイムテーブルはつけとく。
  だけど、開始時刻だけこう並べるっていう感じにしといて」. So on today's screen and the calendar's the chosen day's events stand one
  under another, in the order of their times, as boxes as large as before (`timeLine`, `dayBox` in `app/views.mjs`; `.tline` in
  `index.html`), beside a column of their start times (60 dots wide, 82 in English for 12:00 PM), its line drawn down the column
  with a dot at each time: a time as large as a row's time was (17px; 14px in English), and under it 「開場」 or 「出番」 when it is
  the doors' or the act's own; 「時間未定」 for an event with no time. A time is written once: an event at the same time as the one
  above it has none beside it. Under the time stands the round picture of the event's first account, large (48 dots; the owner, 2026-12-31:
  「タイムラインのところ、時刻の下に大きいアイコンつけて」; `.av.tl`): each event's, also where its time is not written again, the same
  picture as the first in its box (the account's own on X, a photo or a colour the reader chose, else its letter); none for an event that
  is nobody's. It says nothing to a screen reader (the box names the accounts) and is no button. The box has no round picture of its own any more,
  only the accounts' names (the owner, the same day: 「タブの中の小さいアイコン削除して」; up to four small ones beside the names before): an
  event of several accounts shows the first one's picture alone, under its time. Each box has no bar of its day over it (the day is the one chosen above), no time column of its own
  (its time is said to a screen reader in its row) and no end: what it says is its marks, its name, its place, the accounts'
  names (their round pictures until 2026-12-31: below), and the link to its post (「Xの投稿を見る ↗」, under the names; followed, it does not open the event). Opened, it
  is its editing in place, as before; saved, it closes where it stood (`shut`). A large round picture or a place pressed moves the
  page to the first such event, as before (`toCard`). A day with no event has its box 「この日のイベントは見つかっていません」 again.
  Nothing stands side by side and nothing is scrolled inside the screen, so nothing is slid sideways to be seen and a flick up goes
  to the top of the screen. Gone with the table: its words (「時間の表」, 「から予定を追加」, 「終日」), the hours pressed, the red line,
  the event's sheet. The search, the weekend, an account's own screen and the list of events changed by hand keep their boxes as
  they were (the day's bar with the link to the post, the end under the start).
- **Slid sideways, a box is still put away.** The owner asked, for the table, that this stop so that a crowded table could be slid
  sideways to be seen (「各コマンドは、横にスライドして、非表示にするっていう機能あったけど、それは、やめて、そして横にスライドして、
  こう、見れるように」). With nothing side by side there is nothing to slide to, and it was left as it was; the owner is to be asked.
- `test/e2e/run.cjs` looks at the column (its steps in Japanese, English and French, a time written once on 23 December) and at
  the sheet (the steps of events of the reader's own); `test/e2e/web.cjs` reads the morning post's start in the column and its end
  in the list of what is to come. The store's pictures were made again (`tools/store-listing.cjs`). What an iPhone shows (its time
  wheel, the sheet scrolled, the keys) was not seen.

## An event on the screen: the owner's choices (2026-11-30)

As in the app, and to be kept in step with it. Each event has a box of its own: its day as the
heading, with the link to the post on X beside the day (the owner asked for it there, a line above the
row), and under it the row, which says what, when, where and who. Opened, an event is its editing at once, with
its memo as the first field (the owner, 2026-12-04: 「タブを開いたら編集画面が出るようにして、トップにメモが来るようにして」;
before, the memo was shown as words and the editing opened with a button 「編集」): the memo, with the https links in it
under the field to be followed, the name, the days, the times, the place, 「保存」 and 「戻る」 (which keeps nothing and
closes the event); 「保存」 keeps what was changed and closes the event too (the owner, 2026-12-07: 「イベントのタブを開き、
保存を押すとタブが閉じるようにして」; it was drawn again open before): its box stays where it stood on the screen, or comes
down under the bar at the top when it stood above it, and the keys are on its row (`shut` in `app/views.mjs`; an event
of the reader's own as any event; 「元に戻す」 and what is made one with it keep it open; an event written in with
「＋ 予定を追加」 was opened when it was kept, and stands closed among its day's events since 2026-12-30: see "A day's events
beside their start times" above);
under them the day's other events to be made one with it (below), the link to Google Calendar,
「非表示」, and 「元に戻す」 when it was corrected; and nothing else: the post's picture is not shown. The editing is drawn
when the event is opened (`opening` in `app/views.mjs`), so that a long list stays light; no field is typed in by
itself (a phone's keys would stand over the screen), and the screens are turned by a flick unless a field was typed
in (`data-typed`). The memo starts as the whole words of the post (`wholeText` in
`lib/extract.mjs`, `memoOf` in `lib/merge.mjs`) and, for an event read from a picture, the words
read off the picture under them. It can be rewritten by hand like the name or the day, and travels to
Google Calendar and into a calendar file at the top of the event's description (`lib/calendar.mjs`
cuts a memo too long for a link's address, and says so). When the name, day, times or place are
corrected by hand, the same words in the memo are corrected with them (`lib/memo.mjs`): the row and
the memo must not say different things. It goes one way only: the memo rewritten changes the memo alone,
leaves the row as it was read and does not mark the row as corrected. Only what was really changed is
kept as a correction. What was corrected and what was put away are taken back apart (in the opened
event, and in the list of events changed by hand): a correction made before an event was put away
stays under it. The button that puts an event away stands beside the link to Google Calendar, under the editing,
not among its fields (the owner asked for it beside the button that opened the editing, 2026-12-01; that button is
gone since the editing stands open): 「非表示」, with a question first.

A box says what its post on X carries beside its words (the owner asked for it, 2026-12-31: 「xの投稿に写真や動画、リンクあれば、
写真 とかタブの中につけて」): 「写真」, 「動画」 and 「リンク」 ("Photo", "Video", "Link"; « Photo », « Vidéo », « Lien »), in that order, at the
end of the marks above its name, quiet (grey letters in a grey frame: `.tags .media` in `index.html`). They are of the post the box's
link opens (the first of its accounts with a post: `told` in `eventCard`, `app/views.mjs`), as the readers tell it (`carried` in
`lib/extract.mjs`, `hasOf` and `act.has` in `lib/merge.mjs`): its pictures (`pics`); a video or a moving picture (GIF) (`video` on a
post, `lib/readers.mjs`: from the same answers, its media, as before; nothing of it is fetched); a link written in it to anywhere but X
itself (a post it quotes, its own pictures and X's short links t.co are none). They are words only, no button: nothing of them is shown
or asked for (the policy is as it was), and the link to the post is the way to them. Every list's boxes have them, an event of the
reader's own none. An announcement kept before this is told from what was kept of it (its pictures, its link); its video is told when
the account is read again (`RULES` is as it was: nothing kept is let go for it). A backup carries them (`has` on a post's source,
`lib/backup.mjs`: only the three words). `test/e2e/run.cjs` looks at a link and a moving picture (its step of Japan's calendar); the
store's pictures show 「リンク」 on a made-up announcement with a ticket link. What an iPhone shows was not seen. They were put beside
the link to the post (「Xの投稿を見る ↗」) the same day and taken back at once (the owner: 「「写真」「動画」「リンク」などは、Xの投稿を見るのリンクの
横につけて」, then 「「写真」「動画」「リンク」などの位置、初めのままでいい。戻して」): do not move them without asking.

An event is also put away by sliding its box sideways (the owner asked for it, 2026-12-01: quickly, one
after another, and as putting away, not as deleting; `slideAway` and `putAway` in `app/views.mjs`). Let
go past a third of its width, the event is put away at once, with no question and no message (it is
brought back at the foot of today's screen). Let go sooner, it comes back; a slide
is not a press, and may begin on the link or a button of the box; with the keys, Delete on the event's
row does the same. An event of the reader's own is put away like any other, by the button or the slide,
under the key its marks are kept under (`edits`; `rebuild` in `app/core.mjs` leaves it out). No button on
an event deletes it: an own event put away is deleted for good in the list of events changed by hand, with a question
first. Do not put a delete button back on the events without asking.

The day is said once (the owner, 2026-12-01). Where the events of one chosen day are listed (today's
strip of days, the calendar), there is no line with the day above the boxes: each event's own bar says
it, in letters as large as a section's heading. (Since 2026-12-30 no bar stands over them: the day is the one chosen, and each
event stands beside its start time: see "A day's events beside their start times" above.) Only a day with no event has a line of its own (the day
and "0件") above what is said about it. Above a day's events stands the day at a glance instead (the
owner asked for it): how many events, where (the places by their names, without the prefecture) and
whose (the favourites that announced them). It is made from the events as they are shown, so that a
place corrected by hand, an event put away or a favourite put out of sight is followed there at once:
keep it so, and keep nothing of it apart.

Where is a row of buttons, each with how many of the day's events are there, and pressed, the page moves
down to the first of the day's events there (the owner asked for it, 2026-12-20, when the tab 「さがす」 was
taken away: 「今日のところで、探すのところの場所がタッチするとその場所の最初の予定のところに移動するようにして。
場所の横の件数もつける事。カレンダーのところでもそのようにして」; asked which, 「カレンダーは地域、今日は場所を
表示にして」; `daySummary` in `app/views.mjs`, its `by`). Today's screen names the places, by their names
(新宿BLAZE 2F 1); the calendar names the areas, the prefectures as the search names them (東京 3, 大阪 1); in the
order the day's events stand in; an event with no place, or no prefecture, is in no button. Pressed, the
first of the day's events there stands at the top of the screen, under the bar at the top, its row the place
of the keys, room made under the last thing on the screen when the page ends too soon, as a large round
picture of the day's does (`toCard`). A screen reader hears 「新宿BLAZE 2F の予定へ（1件）」 and the group
「場所」 or 「地域」.

On today's screen the events come first (the owner, 2026-12-01): under the heading come the day's round
pictures (below), the strip of days and the day's events. (Under the heading stood the field where an
account is named, with 「イベントを見る」, until the owner had it taken away, 2026-12-03: 「今日の項目の、
この部分削除。そこには、カレンダーのように、選択された日の予定に入っているアイコンを表示させて」. An account
is named where accounts are added: 「@追加」 at the top, the favourites' screen. Do not put the field back
without asking.) The numbers (favourites, shows, venues) and the
favourites' chips are the last thing on the screen: above the events they pushed them out of sight as
the favourites grew. Do not put anything that grows with the favourites above the events. After them,
as the very last thing, stands the way to the events changed by hand (「手で直した予定」: the owner had it
moved there from the settings, 2026-12-01; its screen goes back to today's) and, when something was put
away, the button that brings all of it back at once (「非表示をクリア」), so that what was slid away is
cleared where it was slid.

The heading of today's screen is the chosen day's (the owner, 2026-12-01): with another day chosen in
the strip it does not say "today". It says 「今日のイベント」, 「明日のイベント」, 「明後日のイベント」
("Today's events", "Tomorrow's events", "Events in two days") and, for any later day, 「イベント予定」
("Events") and no more. The date above it and the number beside it are the chosen day's too. The tab
「今日」 at the foot goes back to today (the owner, 2026-12-01): pressed, it chooses today's day again,
also when today's screen is the one already open.

The tabs at the foot are four (the owner, 2026-12-20, with a picture of the search's screen: 「下の真ん中の
イベントを探すを無くして。下は四つのコマンドでいい」): 今日, カレンダー, お気に入り, 設定. 「さがす」 is no tab any more;
its place is the places and the areas of the day at a glance (above). The search's screen itself stays, as the
list of every event to come with its field and its areas: it is opened by 「今後のイベント一覧（N件）›」 on today's
screen (and the sample's areas), and is today's tab's (`TABS` in `app/main.mjs`). Do not put the tab back
without asking.

The tabs are turned by a flick sideways across the screen too (the owner asked for it, 2026-12-03:
「5項目あるが、添付の白い空白の部分を左右にフリックすると、項目が切り替わるようにして」; `pageFlick` in
`lib/dates.mjs`, the touch handlers in `app/main.mjs`): to the left for the tab on the right (今日 →
カレンダー → お気に入り → 設定), to the right for the tab on the left, as a page is turned; at
either end, nothing; the new screen comes in from the side the finger went to. A flick is much more
sideways than up or down (twice as far: the page scrolls up and down as ever, nothing is held back), and
far enough (a quarter of the screen's width, 90 dots at most) or quick. It is not taken where a slide
sideways is something else already: an event's box (put away), the month's calendar (turned), the strip
of days and the row of large round pictures when they do not fit (moved sideways; a row of one picture is
blank beside it, and is flicked there), a field, a box opened over the screen; nor from the very edge of
the screen, where a phone's own gesture goes back; nor while a field is being written in or an event is
being corrected. Only a finger's touch turns them: with a mouse the tabs are pressed. The tab is pressed
for it, so that 今日 chooses today again, as when it is pressed.

Every favourite is in that last list, each with a button that puts its events out of sight or brings
them back (the owner asked for it, 2026-12-01; the button says 「ミュート」 and 「表示」, "Mute" and "Show",
the owner's words for a favourite the same day, and a favourite out of sight is said to be 「ミュート中」; `hidden` on the account, `rebuild` in
`app/core.mjs`). A favourite out of sight stays a favourite and is still read; its events are left
out of every list, of the calendar and of the reminders. This is another thing than an event put away
by hand (`edits`), and is taken back by its own button. In that list a favourite out of sight has its
name in white on grey; it is not struck through (the owner, 2026-12-01). The grey is a light one
(`--off`): the darker one stood out too much (the owner, the same day). The favourites' screen has the
same button beside each favourite, under its number of events (the owner asked for it, 2026-12-01):
one press puts its events out of sight or brings them back, with no question asked. There the word
「ミュート」 is a light grey, about the frame's (the owner, 2026-12-01: the list is to be quiet); 「表示」,
which brings a favourite's events back, keeps the colour of a link.

An area has the same button (the owner asked for it, 2026-12-01), which says 「非表示」 and 「表示」 (only
a favourite's says "mute"). On today's screen each area
(prefecture) of the coming events is a chip with the button that puts its events out of sight or brings
them back; it is pressed there, and its name is no link to the search any more. An area out of sight is
kept with the settings (`areasOut`, `rebuild` and `showArea` in `app/core.mjs`), stays on today's screen in
white on grey with the button that brings it back, and its events are left out as a favourite's are: of
every list, of the calendar and of the reminders. The sample keeps nothing, so there the areas stay
links to the search.

A favourite's name can be rewritten by the reader, emoji and all (the owner asked for it, 2026-12-01):
on the favourites' screen (the pen beside each) and on the account's own screen. The name written
(`label` on the account, `lib/names.mjs`: one line, forty letters as the eye sees them, an emoji never
cut in two) is the one shown everywhere: whatever shows a favourite's name asks `nameOf` / `shownName`
(`app/core.mjs`), never `name` itself. The name X gives stays beside it (`name`, read again with
the posts, never written over the reader's), an event is still found by it, and it is had back with
「Xから取得」 (below) or by leaving the name empty.

An event can be written in by hand (the owner asked for it, 2026-12-01): on the calendar's screen is a button
that adds one for the day chosen (pressed, it opens a box with the fields; the bar at the top of that
box closed it again, as the button 「戻る」 under the fields did: the owner asked for it, 2026-12-02,
「1番上のタブのところを押すと閉じるように」; since 2026-12-30 a sheet over the screen as Google Calendar's, with × and 「保存」
on its bar: see "A day's events beside their start times" above), and in its fields whose it is, is chosen among the favourites (or
left open). It stands above the day's events, under the day at a glance, whose accounts' names are its last
line (the owner, 2026-12-20, with a picture of the calendar's screen: 「カレンダーの予定を追加のタブは、イベントの上に
移動して（アカウント名一覧表示の下）」; under the calendar and its line about the holidays before); a day with no
event has it under its line of the day and 「0件」. Today's screen has the same button and fields under the last of
the day's events, for the day chosen in its strip (the owner asked for it there the same day). The box, open,
followed the day chosen on its screen, until it became a sheet over the screen (2026-12-30): no other day is chosen
while it stands. Such an event is the reader's own (`lib/own.mjs`, `S.own`): no post is behind it, it is
not merged with the events read, and changed by rewriting (its box says nothing of it: the owner, 2026-12-31, 「タブの中に
自分で追加 は書かなくていい。」; marked 「自分で追加」 before, a word its accounts still say in the favourites; `data-own` on its row
tells it to the tests). It is put away as
any event is, and deleted for good only in the list of events changed by hand (see above; the owner,
2026-12-01). It is with the others everywhere
(the lists, the day at a glance, the search, Google Calendar, the calendar file, the reminders, the
backup), and goes out of sight with its favourite. `lib/merge.mjs` is not touched for it: it stays
the web's file.

Whose such an event is, can be typed too (the owner asked for it, 2026-12-01, in place of 「（選ばない）」,
on today's screen and on the calendar's). The field 「アカウント」 is the choice among the favourites,
whose first line is 「新しく入力」, with a field for a name under it; left empty, the event is nobody's. An event written in is
the reader's own account's until another is chosen (see "The reader's own account" below), unless that account is muted (the
event would be out of sight as soon as it is kept); with none set, 「新しく入力」 is chosen, as before.
A name typed becomes an account of the reader's own (`lib/own.mjs` newAccount, `whose` in
`app/core.mjs`): it is kept among the favourites, is chosen like them
from then on, and is put out of sight, renamed and taken out as they are. It is no account of X. It is
kept under a name of the favourites' shape that nobody types (`me_…`, with `own: true`), and nothing is
ever read for it: `refresh` and `read` in `app/core.mjs` leave it out, and it must never reach
`lib/readers.mjs`. It has no @name on the screens and no link to X, and is left out of the list of
favourites that is shared. A name typed that a favourite is shown under already (or its @name) is that
favourite, not a new account; a name typed here is never taken for an account of X to be read (that
is what 「@追加」 is for). In the favourites it says 「自分で追加」; its name and its round picture are
changed as any favourite's are (below). Taken out of the favourites, its events stay, as nobody's.

Every favourite's round picture is the reader's to change (the owner asked for it, 2026-12-01: first the
colour of the accounts typed by hand, then the colour of the accounts of X too, and a photo for every
favourite). The pen in the favourites and the button on the account's own screen open one box for every
favourite, 「名前とアイコンを編集」: the name, twelve colours (`hue`, one of `HUES` in `lib/own.mjs`; a
chosen colour pressed again is let go, and the colour the name gives is back) and the photo (「写真を選ぶ」,
「写真を外す」). Nothing is kept until the box is saved, and the name is not asked for at once when the
box opens: a phone's keys would stand over the rest. A photo is chosen with the device's own chooser
(or pasted into the box) and stays on the device: it is opened in `app/dom.mjs` photoOpen (the one
place where a picture is opened; it is never put on the page as a picture element). A photo just chosen
is fitted into the round frame before it is kept (the owner asked for it, 2026-12-01: its place and its
size): it is drawn into a round frame in the box, moved with a finger and enlarged with two fingers or
with the slider 「拡大」 under it (`fitPhoto` in `lib/own.mjs`: up to five times, never past the
photo's edge). While there is a photo the colours are put away. What the frame holds when the box is
saved is drawn 128 dots wide and written as a JPEG in a data: address (photoCut); only that small
picture is kept, so a photo is fitted when it is chosen, not afterwards. The chooser is asked for
through a field of its own each time 「写真を選ぶ」 is pressed, so that it begins afresh (the owner,
2026-12-01: on an iPhone, opened again, it stayed with the photo chosen before); what the chooser
itself shows is the phone's own screen, which the app cannot change. It is kept apart from the favourites (`S.pics`, the piece `pics`: with the bulky pieces,
a file in the app's own folder in the app), goes into a backup, and is shown as the round's own ground
(`round` in `app/views.mjs`), where nothing but such an address can stand (`photoOf`). No picture
element is put on a screen and nothing is shown from another site's address: `test/policy.test.mjs` holds this.
The field that opens the chooser has no `capture`: with it the camera would be asked for, which needs a
permission, and a permission is the owner's decision. The privacy policy says that a photo is read only
when the reader chooses one; the terms name the photo among what is kept, and among the risks.

A favourite of X has, at first, the account's own picture on X as its round picture (the owner asked
for it, 2026-12-02: 「デフォルトのアイコンはXのアイコン」; until then no account's picture was ever
fetched, and the notes said so). Its address comes with the account's posts from the readers (`portrait`
in `lib/readers.mjs` lets nothing through but X's picture host for such pictures; an account that has
set no picture has none). `app/core.mjs` (`wantFace`, `fetchFaces`) fetches it from `pbs.twimg.com`
once the account is a favourite, one at a time, makes it small as a photo the reader chose is made, and
keeps it on the device (`S.faces`, the piece `faces`, with the bulky pieces; not in a backup: it comes
again with the posts). It is fetched again only when the account has another picture on X, and a day
later when it could not be had. An account that is only looked at is not asked for its picture, nor is
an account of the reader's own. It is shown as the round's own ground, as a photo is: no picture
element, nothing from another site's address (the policy's `img-src` is as it was), and it is there
with no connection. The reader's own photo stands in its place; so does a colour the reader chose (the
letter on that colour: let go again, the account's picture is back). The terms and the privacy policy
say that the icon is fetched and shown, and whose it is; the store's notes say it too. No real
account's picture is in the store's pictures: the accounts there are made up, and have none.

In the box 「名前とアイコンを編集」 of an account of X stands the button 「Xから取得」 (the owner asked for it,
2026-12-02), beside the two that close the box, in the place of the one that had X's name back
(「X の名前に戻す」). Pressed, the account is read again, now (`read` and `keep` in `app/core.mjs`, as
「最新の情報に更新」 does: one read, through the readers, of an account the reader named), its picture is
fetched if X has another one (`faceNow`), and the box is set to what X has: the account's name there and
its own picture; the reader's own name, photo and colour are let go. Like all else in the box that is
kept when the box is saved; what was read of the account is kept as it is read. With no connection, or
when the account cannot be read, the box says so (in the box itself: a passing message would stand
behind it) and nothing in it changes. An account of the reader's own has no such button.

Under a day's number of events stand the round pictures of the favourites whose events are on it, small
(the owner asked for it, 2026-12-01: in today's strip of days, and in the month's calendar). Each
favourite once, in the order of the favourites (the reader's first favourite first: see below); three at
most (`dayMarks` in `app/views.mjs`, `fewOf` in `lib/own.mjs`): when there are more, the first three,
and nothing stands for the others (the owner, 2026-12-02: 「カレンダーの日付の中のアイコンは最大三つまで
表示にして、…はなしにして」; before, two and three dots). Every account of a day is seen large under the
calendar when the day is chosen (below). Do not put the dots back. Like the day at a
glance they are made from the events as they are shown; they say nothing to a screen reader (the day's
own words say how many events it has).

Under the month's calendar stand the round pictures of the day chosen, large (the owner asked for it,
2026-12-02: 「カレンダーの日選択したら、その予定に入っているアカウントのアイコンがカレンダーの下に大きく
（6倍くらい）、並べて表示されるようにして。スマホで…スクロールしなくても、どのアカウントのイベントあるか
見えるようにして」): every account in that day's events, once, in the order of the favourites, six times
the size of the small ones in the days (72 dots), side by side, each with its name under it; more than
fit are reached by moving the row sideways (`faces` in `calendar`, `app/views.mjs`; `.dayfaces`). They
stand right under the calendar, above the line about the holidays: do
not put anything between the calendar and them. A day pressed, the page moves up just enough when they
would stand below the bar at the foot (a small phone, a browser with its bars). A day with no event has
none; a day gone by has them faint. They are made from the events as they are shown, like the small ones.
Today's screen has the same row, for the day chosen in its strip, right under its heading, where the
field that named an account stood (the owner, 2026-12-03: 「今日の項目の、この部分削除。そこには、カレンダー
のように、選択された日の予定に入っているアイコンを表示させて」; `dayFaces` in `app/views.mjs`, one row for
both screens). Each is a button (the owner asked for it, 2026-12-03: 「カレンダーの画面で、カレンダーの下のアイコンを
クリックすると、そのアカウントの予定まで、下にスライドして…画面の1番上に予定が見える位置にスライドして来る
ようにして」; `toEvents` in `calendar`, `app/views.mjs`): pressed, the page moves down to the first of
that account's events of the day chosen, until its box stands at the top of the screen, under the bar at
the top, and the keys are on its row. When the page ends too soon for that (the day's last events), room
is made under the last thing on the screen (the calendar-file box at the calendar's foot), as much as is
wanting, until another day is chosen: that box stays the last thing on the screen. An event's row tells whose it is
(`data-who`) for it.

The month is turned by a flick sideways on the calendar too (the owner asked for it, 2026-12-02:
「カレンダーは横にフリックしたら次の月や前の月が、表示されるように」): to the left for the month after, to
the right for the month before, as a page is turned. The weeks move with the finger inside the
calendar's frame, and the days' names stay; let go after a fifth of the calendar's width, or after a
quick flick (`monthFlick` in `lib/dates.mjs`), the month is turned and the new month's weeks come in
from the side they were drawn from; let go sooner, they go back (`flickMonth` in `app/views.mjs`). The
page scrolls up and down as before (`touch-action: pan-y`), a flick is not a press (no day is chosen at
its end, and the day chosen stays the day it was), and the two buttons above the calendar turn the month
as before: they are the way with the keys and for a screen reader. Only the month's calendar is turned
so: today's strip of days is not, and an event's box under the calendar is slid to be put away, as before.

The calendar keeps the days gone by (the owner asked for it, 2026-12-02: an event that is over is not
taken away there, and the days gone by are all faint). In the month, a day that is over has its number
of events and its round pictures as any day has, faint; chosen, its events are listed under it, faint
too, with what was corrected in them, and can still be opened, corrected and put away (an event of the
reader's own that is over can be rewritten, and stays under its day; none is written in for a day gone
by). Only the calendar has them: today's screen, the weekend, the lists, the search, the account's own
screen, the reminders and the calendar files are of what is to come, as before (`S.events`;
`pastEvents` in `app/core.mjs` is what is over, made when the calendar asks). They are not kept
without end, on a device with little room: an account's announcements stay for a year after their day
(`PAST_DAYS` in `lib/merge.mjs`), four hundred of them at most for an account, the ones longest over
going first (`trimPast`); the reader's own events stay a year too, and when there is no room for a new
one, the one longest over makes room. A correction, an event put away and a calendar mark are kept as
long as their event is. What was let go before this (a day after its day) is not had back.

An event is over when its end has passed, and an event with no end time is an hour long (the owner,
2026-12-03, with a picture of today's screen at 7:40 that still listed what was eaten at 0:30:
「ラーメン食べるとかの投稿、終了時刻書いてない場合に記載され続けるが、長時間食べ続けるのはおかしい。
どのような予定でも、終了時刻ないものは、デフォルトで1時間にして。配信や他の予定も。終了時刻過ぎたら
今日のところには掲載しないで。カレンダーのところでは、時間関係なく今日の日では、文字は薄くせず全て記載
しておいて。日を跨いだら、昨日は薄くしておいて」).

- The length: an hour, whatever the event is: a meal, a stream, a concert (`LENGTH`, `when`, `endOf`,
  `over` in `lib/calendar.mjs`): from its start, else the doors, else the only act's own time. With an
  end time written by the reader it ends then. With no time at all, or over several days, it is over
  when its last day is. Google Calendar and a calendar file get an hour too (two hours before; what was
  handed over before has not "changed since": `signature` has no length in it).
- The length is the reader's to choose (the owner, 2026-12-04: 「設定で、終了時刻なしの投稿の場合の、イベントの時間を
  設定できるようにしておいて。デフォルト1時間」): in the settings' own part 「イベント時間」, after 「カレンダー」 (the owner, the
  same day: 「設定のところで、タブを追加して、デフォルトの終了時刻（イベント時間）を変更設定できるようにしておいて」; in
  「カレンダー」 before; `lengthCard` in `app/settings.mjs`, with no line explaining it), 「終了時刻のない予定の長さ」, one of
  15分 to 24時間 (`LENGTHS`, `setLength` in `lib/calendar.mjs`; 18時間 and 24時間 since the owner's word, 2026-12-07:
  「設定のイベント時間は、18時間、24時間も設定できるようにしておいて」, 12時間 at most before: such an end is in the day after,
  said as its time, as any end before the start is, and 24 hours on is the time of the start; `length` in the settings, minutes, kept as the
  other settings are and checked by `settingsFrom` in `lib/backup.mjs`), an hour until chosen. It is the same for
  every event, whatever it is: everything that says "an hour" here and below is that length (what leaves today's
  screen, the end under an event's time and in its editing, what Google Calendar and a calendar file are given).
  Chosen, the screens follow at once (`rebuild`). The terms say "the length chosen in the settings (one hour
  until chosen)".
- What is over is not among what is to come (`S.events`: `rebuild` in `app/core.mjs`): today's screen
  with its heading's number, its strip of days and the day at a glance, the weekend, the lists, the
  search, the account's own screen, the favourites' numbers, the reminders and the calendar files.
- The calendar has it (`pastEvents`): today has all its events, in the order of their times, and
  nothing of today is faint, whatever the hour. A day is faint from the day after on, as before
  (「23:59 夜食」 is yesterday's from midnight on, though its hour is not over yet).
- The screens follow by themselves (`watchTurn` in `app/main.mjs`, `nextTurn` in `app/core.mjs`): at
  the moment the next event to come is over, and at midnight in Japan, the screen is drawn again, when
  nobody is reading an event or typing, else a little later; and when the app comes back to the front.
- One post is the owner's own exception: the morning post of @reply_news123 lasts until midnight (see "A
  favourite from the start" above).
- A concert that lasts three hours leaves today's screen an hour after it began, unless the reader
  writes its end time: the owner's word is "whatever the event". The terms' risk (9) says so. Do not
  make the length depend on the kind of event, or bring the two hours back, without asking.

The same event told by several accounts is one event, with all of them in it (the owner, 2026-12-02: the
members of a group, each with an account of their own, announce the group's event; kept as favourites
they stood apart). `addEvent` in `lib/merge.mjs` makes one of what is on the same day at the same
place at about the same time, as before, and now also of what is on the same day under the same name of
its own at about the same time, when the posts do not name two different places (`ownName`: a name any
event may have, ライブ, ワンマン, 定期公演 vol.8, 生誕祭, is no reason: a wrong joining is worse than none).
What it does not see as one, the reader makes one by hand (the owner asked for it the same day): in the
opened event, under the editing (whose first field is the memo), the other events of its day are listed, each with
a box to tick (「この予定に統合」); ticked, it is made one with that event, at once. (The owner, 2026-12-02: 「この予定に
統合のボタンは、編集画面開いたら表示ではなく、タブ開いたら、メモの下につけて」; since 2026-12-04 the editing stands
open, the memo at its top, and the list under it. Before, the list stood among the fields of the editing, and was
kept when the editing was saved: do not put it among the fields.) Its
name, day, times and place stay;
the others' accounts are in it, each with its own words in the memo. It is kept as a mark on the
announcements made one with it (`join` in `edits`: the key of one of the event's own announcements;
`mergeAll` lets them join after everything else has found its place). What was made one is listed in
the same place, ticked, and in the list of events changed by hand (「統合した予定」, 「統合を解除」): unticked or
parted, it is an event of its own again, as it was read. Corrections are kept with the event's own
announcements only; a merged event put away is put away whole; when the event something was made one
with is not there (put away, gone, its favourite out of sight), it stands by itself again. An event of
the reader's own is not made one with others.

What the rules joined (the same place, the same name, a group: below) is parted there too, under the
memo of the opened event (2026-12-02, with the groups): every announcement in an event that is not its
first account's is listed there, ticked, like what was made one by hand. Unticked, it is an event of its own from then on,
whatever the rules would make of it (`apart` in `edits`; `mergeAll` puts it down after the rules have
had their say, and nothing joins it but what is made one with it by hand). It is had back in the list of
events changed by hand (「分けた予定」, 「元に戻す」), and goes into a backup.

The favourites have groups (the owner asked for them, 2026-12-02: 「お気に入りのところで、グループ設定
できるように」; a group has an account of X of its own, which is its main account, and members, who are
favourites too). The button 「グループ設定」 on the favourites' screen (at the right end of the line of the heading
「グループ」: the owner, 2026-12-02, 「グループ設定ボタンは、グループの文字の行の右端につけて」; among the
buttons at the foot before) opens a box: the group's account is
chosen among the favourites, and its members are ticked among the other favourites (`group` on a
member: the name of the group's own account; `groupsOf` in `lib/merge.mjs`, `groupsNow` and `setGroups`
in `app/core.mjs`, `editGroups` in `app/views.mjs`). A member is in one group; a group's own account is
no member. In the favourites
a row says whose member an account is, and how many members a group has. What a group does to the events
(`mergeAll`, `addEvent`):

- The group's own account speaks first, so that its events are the ones the others join.
- What an account of the group announces for the same day at about the same time, naming no other place,
  is the group's event, whatever its words: the group is told to the app beforehand so that the same
  day's announcements are one event.
- Another time of that day, or another place, is the member's own event, and stands by itself (the owner:
  「個別の予定は、個別に表示されるように識別すること」).
- An event the group's own account announced shows all the members, also those who said nothing of it
  (`member` on such an act: shown only, no words in the memo, no announcement of its own to correct).
- A member's event taken for the group's by mistake is parted in the editing, as above.

A favourite out of sight is in no group while it is so, and a group whose own account is out of sight is
none; when the group's own account is taken out of the favourites its members are members of nothing.
Groups go into a backup with the favourites; the list of favourites that is shared does not carry them.
Nothing more is read for a group: every account in it is a favourite the reader named. The terms name the
risk (9: events joined or left apart, members shown who do not appear).

A favourite's group is set by itself (the owner asked for it, 2026-12-02: 「xアカウントにグループ名など
書いてあるので、お気に入り入れると自動でグループ設定されるようにして。後から編集もできるようにして」).
An account's own words about itself (its profile on X) come with its posts from the readers (`about` in
`lib/readers.mjs`: the same answers as before, nothing more is asked) and are kept with what was read
of the account (not in a backup: they come again with the posts). `lib/groups.mjs` (`guessGroups`)
tells a group and its members from the favourites' names and words, one against another: a member's name
carries its group's whole name beside a name of its own (「花子（グループA）」 beside 「グループA」); or its
words name the group's account (@name); or the group's words are a list of accounts with the member's in
it. A group is found only when its own account is a favourite too: nothing is searched, and no account
is read because another one names it. An empty answer is better than a wrong one: when two accounts say
as much of each other, or an account could be in two groups alike, nothing is set. `autoGroups` in
`app/core.mjs` sets it when an account becomes a favourite and whenever a favourite is read, and only
for an account that is in no group: nothing is taken out of a group by itself, what the reader set
stays, and an account the reader took out of its group in 「グループ設定」 is marked (`nogroup`, kept in
a backup) and is not put back. It is the reader's to change afterwards, in that same box. No word on the
screens says that a group was set by itself (no explaining lines, no passing message): the favourites'
rows show whose member an account is. The terms' risk (9) says that accounts may be set as a group by
mistake; the privacy policy names the profile's words among what is kept.

A group is made by the reader too (the owner asked for it, 2026-12-02: 「グループも、Xアカウントだけでなく、
こちらで作れるようにして」): the group's own account need not be an account of X. In the box an account
of the reader's own is chosen like the others (it has no @name there), and the last choice, 「新しく入力」,
makes a group by its name, typed in the field under it (「グループ名」): saved, the name is an account of
the reader's own, kept among the favourites as a name typed for an event
is (`whose` and `setGroups` in `app/core.mjs`; a name a favourite is shown under already is that
favourite). Members ticked and no name typed: the box says so, in the box, and stays open (`check` of
`formBox` in `app/dom.mjs`). Nothing is read for such a group: it is no account of X. What it does:
its members' announcements for the same day at about the same time, naming no other place, are one
event among themselves (`groupsOf`, `addEvent`); and an event the reader writes in for a group's own
account has the group's members in it (`withOwn` in `lib/own.mjs`; so has one written in for a
group's account of X). The group's own account is not put into an event it did not announce, and an
event of the reader's own is still not made one with the events read. Such a group is found by itself
too, by its name alone (`guessGroups`: an account whose name on X carries the group's whole name beside
its own). The button 「グループ設定」 is there as soon as there is a favourite: so is the heading 「グループ」 that
carries it, also before there is a group.

A group's own screen shows its members (the owner asked for it, 2026-12-10, with a picture of the screen of a group
of the reader's own: 「グループを見たら、そのグループに所属のアカウントのアイコンが並ぶようにして。またその下には、グループの
アカウント一覧を表示して」; `membersOf` in `app/views.mjs`). Under the button that edits its name and icon (and the line
that says when it was read, for an account of X), the members' round pictures stand side by side, large, each with its
name under it, as the row of a day's accounts under the calendar (`.dayfaces`, 72 dots; more than fit are reached by
moving the row sideways); under them the heading 「メンバー」 with how many, and the list of the members, each row with
its round picture, its name, its @name (or 「自分で追加」, and 「ミュート中」 when it is muted) and its number of events, as on
the favourites' screen. They are in the order of the favourites, a muted member too; a picture and a row are each a way
to that account's own screen, and nothing else (no button that mutes, renames or takes out: that is the favourites'
screen). Then its events, as before. An account of X that is a group's own account has them too; an account with no
members has none of it. Nothing is read for it: it is made from the favourites as they are kept.

The reader's own account is one of the favourites (the owner asked for it, 2026-12-31: 「アカウントは、デフォルトは、自分のアカウントに
して。お気に入りで自分のアカウント設定できるようにしておいて」, of the sheet that writes an event in, whose 「アカウント」 stood at
「新しく入力」). On the favourites' screen, above the groups, stands the heading 「自分のアカウント」 with the button 「設定」 at the right end
of its line, as the groups' (「自分のアカウントを設定」 to a screen reader; `.favsec.mine`, `editMine` in `app/views.mjs`); none set,
the heading stands alone with its button, also before there is a favourite; set, the account's row stands under it in a box of its
own (`.minelist`), as on the rest of the screen (its round picture, its name, its number of events, 「ミュート」, the pen, ×), and not
again under the groups or the accounts. The button opens a box: the account is chosen among the favourites, or none
(「設定しない」), or a name is typed (「新しく入力」, 「アカウント名」), which is a favourite shown under it (or its @name), else an account
of the reader's own made for it, as a group typed in is (`setMine`, `whose` in `app/core.mjs`); a name left empty is asked for in the
box, which stays (「アカウント名を入れてください。」). It is kept as a mark on the account (`mine`: one at most; `listed` in
`lib/groups.mjs` keeps the first, `restore` lets the others go), in a backup too (`lib/backup.mjs`: one at most; read back in, the one
here stays). It stands first where the favourites stand together (`listed().all`, `inOrder`: an event's round pictures and names, a
day's, today's list of the favourites), as it stands first on the favourites' screen, and an event written in is its own until another
is chosen (`ownFields`: not when it is muted). Taken out of the favourites, there is none. Nothing is read for it but what is read for
any favourite (an account of X is read, one of the reader's own never). The sample has none, and no button. `test/e2e/run.cjs` sets
one, mutes it, types a name and lets it go (its step of the groups); the store's picture of the favourites shows the heading.

The favourites are in the reader's order, and the groups are listed apart from them (the owner asked for
it, 2026-12-02: 「グループと分けて表示して、お気に入りは表示順変えられるようにして。その順番が、優先して
カレンダーやイベントのアイコンの最初に表示されるように紐付けしておいて」). On the favourites' screen the
groups' own accounts (an account another favourite is a member of) stand in one box, under the heading
「グループ」, and the accounts in a second one under it, under the heading 「アカウント」: the groups above
(the owner, the same day: 「お気に入りは、グループを上にして」); with no group yet the heading 「グループ」 stands alone, with its button, above the accounts
(`listed` in `lib/groups.mjs`; in the sample, which has no such button, there is one list and no heading). At the top of that screen, above the groups, stand the way
to add an account (「＋ アカウントを追加」, under the heading) and a small button with three lines and no
word, at the right end of the heading's own line (the owner, the same day: 「三ボタンは、お気に入りと
同じ行の右端にして」)
(the owner asked for it, 2026-12-02: 「アカウントを追加のボタンは、お気に入りグループタブの上において。
増えると下に行ってスクロールする必要が出る並べ替えのボタンも、上において。三のような、線を3本かいた
小さいボタンをつけるだけでいい」; before, both stood at the foot, under the lists: do not put them back
there). That small button (「並べ替え」 to a screen reader)
turns the rows into rows to be put in order: each has three buttons in the place of its others (to the
top, up, down), is no way to the account's screen, and moves among its like (`moved`; `moveAccount` in
`app/core.mjs`); pressed again (「完了」 to a screen reader; it is shown as pressed meanwhile) it turns them back, and so does opening another screen. They are buttons, not
a drag: they are sure to work on any phone and with the keys; a row that was moved stays under the
finger where the page can follow it. The order is the order the favourites are kept in (`S.accounts`; a
backup keeps it). It says who stands first where several favourites stand together (`inOrder` in
`app/core.mjs`): an event's round pictures and names, the names of the day at a glance, a day's
round pictures in the strip of days and in the calendar, and today's list of the favourites: the
groups' own accounts in the reader's order, then the accounts in theirs (the order of the favourites'
screen, from its top to its foot: keep the two the same). So a group's own account stands before the
accounts in an event. It
is also the order in which the favourites' announcements are put together (`rebuild`): of two wordings
of one event the first favourite's leads, as before; a group's own account still speaks before its
members (`mergeAll`).

The favourites have no limit (the owner, 2026-12-02: 「お気に入りの数制限なしにして。登録したお気に入りの数
つけるだけでいい」; a hundred at most before). The favourites' screen and today's say how many there
are, and no more; nothing says "full" any more: an account is kept, a name typed becomes an account, and
a backup brings every account in. With many favourites reading them all takes longer (two at a time,
half a second apart, as before: do not make it faster), and what is kept grows: in a browser the page's
storage may fill (the line under the top bar says when something could not be kept; the README says
so). A group is looked for only around the account that was read (`guessGroups(…, about)`): every
favourite against every other, each time one is read, would be slow with many.

Where an account is added is the favourites' screen with a box open at its top (the owner asked for
it, 2026-12-02: 「お気に入りのアカウントを追加のボタンを押すと、タブが開くように表示して。つまり、追加の
検索画面の下にはスクロールすると、お気に入りのグループやアカウントが見れるようにして。そうすると確認
しながら検索できる」; before, it was a screen of its own, with no favourites on it). 「＋ アカウントを
追加」 opens the box in its own place, under the heading 「お気に入り」: the fields, and what was found,
stand in it; under it the groups and the accounts are listed as on the favourites' screen, so that what
is added is seen there at once. The bar at the top of the open box (「アカウントを追加」) closes it again,
as the bar of any box that is opened to be used does. It is the same screen under the address of the
adding (`add` hands its fields to `favs` in `app/views.mjs`), so that the button at the top bar
(「@追加」), a list shared as a link and a search that is gone back to open it too. Do not make the
adding a screen of its own again without asking.

Where an account is added (the owner asked for it, 2026-12-02: 「アカウント検索は、アカウント名だけで
なく、通常のキーワード検索ができ、検索結果が下に表示されるようにして。検索欄をもう一個つくり、お気に入りに
登録されているものを選ぶと、そのアカウントのグループやグループのアカウントが表示され、表示全てに追加ボタン
が表示され、ボタンを押すとお気に入りに追加されるようにして」). The first field takes an account's name as
before (@name, its address on X, or its name alone), and a word too: what is not written as an account's
name is looked for among what the device knows (`findAccounts` in `lib/groups.mjs`, `foundFor` in
`app/core.mjs`): the favourites (their names on X, the names the reader gave them, their @names,
their own words, their group's name), and the accounts a favourite's own words name. What is listed
under the fields is what can be added: the accounts that are no favourites yet, each with the button
「追加」 (a favourite is not listed: the owner, the same day, 「お気に入りのものを表示しても意味ない」; one
added from the list just now stays, and says 「登録済み」). X itself is not searched from the app: no
service is asked (above). The owner then asked that what X finds be shown here (「Xから検索してヒットした
アカウントを表示して」): that needs X's own API (a paid key, a sign-in, and somewhere to keep the key),
and the owner decided against it as long as it costs money (2026-12-02: 「有料の限り、使用しない」, 「無料で、可能な限り、進める」):
the app goes as far as it can with what is free, and nothing that is paid for is put into it or
proposed for it. So the button 「X からさがす ↗」 stands
under the first field from the start (the owner: 「はじめからxから探すというボタンは表示しておいて」) and
opens X's own search in the browser, for the word that stands in the field as it is typed, and that is
all the app does for a search of X. Do not put another service's search in its place. A name that turns out to be no account's has what the device knows of the
word listed under the reader's answer. The second field (「お気に入りからさがす」) looks through the
favourites as it is typed in and shows them to be chosen; one chosen, its group, the group's members,
and the accounts its own words and its group's words name are looked up (`relatedTo`, `relatedOf`), and
the ones that are no favourites yet are listed, each with 「追加」. An account listed is read when the reader adds it, not
before: nothing is read because another account names it. Added, it is read with the accounts that are
due, and its group is found as any favourite's is.

The accounts a favourite's posts point to are listed there too (the owner asked for it, 2026-12-02:
「お気に入りから選択して、そのアカウントが所属しているグループユニットのアカウントやそのユニットのメンバーの
アカウントを表示し、その表示されたアカウントの横に追加ボタンを作って簡単に追加できるようにして」; few
profiles name accounts with an @, and little was listed). The answer that brings an account's posts also
tells whose posts it passed on or quoted (their author's @name, name and profile words) and whom its own
posts name with an @: `near` in `lib/readers.mjs` (FxTwitter's answer only; the same answers as before,
nothing more is asked, and no account is read for it). It is kept with what was read of the account
(`nearOf` in `lib/groups.mjs`: twenty accounts at most, a name and a little of the words of each; not in
a backup: it comes again with the posts). `relatedTo` tells each account listed as the favourite's group
(「グループ」: the favourite says it is of it, by the rules by which groups are set; a favourite that has
members of its own is of none, and one that could be of two alike is told of neither), as a member
(「メンバー」: it says it is of the favourite, or of the favourite's group), or as neither: the group first,
then the members, then the rest, the most pointed to first. A row has the account's name on X when that
is known, its @name, and that word beside it; added, it is a favourite at once under that name. A word
typed in the first field is looked for among these accounts too (`findAccounts`). An account listed is
still read only when the reader adds it. The terms' risk (9) says that an account may be listed that has
nothing to do with the favourite, or be told wrongly as its group or a member; the privacy policy names
these accounts' names and profile words among what is kept.

A group's members, all at once, and X's own search for the account (the owner asked for it, 2026-12-02,
with a picture of a real group: 「xから探すはお気に入りでも実行できるようにして。検索ヒットしなかった時も。
そのアカウント名を検索してユーザー検索できるようにして」, 「グループ名を検索した時、そのグループに所属して
いるメンバ全員を検索ヒットさせ表示して…複数同時に表示させて。クリックしていき、追加をサクサクできるように
して」, 「メンバーがうまく表示できない時があるので、xから検索を押すと、現在検索しているアカウントをxで検索して
ユーザー表示しているところに飛ぶ」). That group's own account passes on nobody's posts and names nobody,
so nothing was listed for it. What was done, with what the device has and nothing more asked:

- A member is told by its name too when the group's name is one name written twice, in full and in short
  (「ほしぞらパレット【ほしパレ】」): the members carry the short one beside their own (「そら【ほしパレ】」;
  `goesBy` in `lib/groups.mjs`: the short one has three letters at least, begins as the full one does and
  has its letters in the full one's order). The favourites' groups are set by themselves by this rule too.
- Whoever, in the posts of any other favourite, says it is of the favourite chosen or of its group is
  listed as a member (`relatedTo`): the members pass on and quote one another's posts.
- A favourite's name typed in the first field (its name on X, the name the reader gave it, its @name)
  brings who goes with it: its group's account and that group's members, before the rest (`findAccounts`;
  a favourite found by its own words only brings nobody).
- The list keeps its rows where they are while it is added from (`taken.order` in `app/views.mjs`): a row
  must not move under the finger; what is found meanwhile comes after them, until the list is opened anew.
- What was found stands right under the field that asked for it (the owner, 2026-12-10: 「お気に入りアカウントの検索結果は、
  すぐ下つまり、既存のアカウントの上に表示させて」; `below` in `add`, `app/views.mjs`): a favourite chosen in the second field,
  its list stands between that field and the favourites' buttons (they grow with the favourites, and pushed the list out of
  sight); a word or a name typed in the first field, its answer stands under that field, above the second. Before, both stood
  under the favourites' buttons.
- A name in 【 】 is what members are looked for by (the owner, 2026-12-02: 「メンバーの検索には、【】の
  ところだけ検索して。アカウント名に【】をつけて、その【】にグループの略称をかくことが、そのメンバで共通
  していることが多い」, 「【】付きの検索では、【記載のグループ名】で検索し、一覧表示させて」; `bracketOf` in
  `lib/groups.mjs`: 【公式】 and its like say nothing). Whoever the device has seen that carries the
  same 【 】 as the favourite chosen, or as its group, is listed as a member (`relatedTo`); words typed
  with a name in 【 】 are looked for by that name alone (`findAccounts`); and X is searched for
  「【…】」 alone, brackets and all, when the favourite's name on X or the words typed have one.
- 「X からさがす ↗」, with a favourite chosen and nothing typed, opens X's own search for that account's
  name on X (for its 【 】 alone when it has one), where X lists the accounts it finds (`f=user`); the same button stands under what was listed
  and under the line that says nothing was found, for the word or the account that was looked for. It is
  a link, as before: the app asks nobody to search.

The members are looked for further back, and what was met is kept (the owner, 2026-12-02, with a picture
of X's own search listing every member: 「【】付きの検索だけでなく、アカウント名やプロフィールから、同じ
グループを検知して、検索結果にメンバーを、表示して」). Telling a member is not what is missing (its name
in 【 】, its profile's words): who can be listed is who the device has seen, and it sees the accounts
that the favourites' posts point to. So:

- When a favourite is chosen where an account is added, or a favourite is found by its name there, its
  posts, its group's and the posts of that group's members among the favourites are read further back
  (`lookFurther` in `app/core.mjs`: five answers each, about a hundred posts), only for the accounts
  they point to: no event and no picture is read from them. Gently: one account at a time, six at
  most, each once a day, not while the favourites are being read, stopped when a reader says "too
  many". Nobody is read but favourites the reader named. (Seen on a real member's posts: the latest
  twenty point to one fellow member, a hundred to three.)
- The accounts a favourite's posts point to are kept as the account is read again (`moreNear` in
  `lib/groups.mjs`: forty at most, twenty before; an answer that tells fewer does not take away what
  was met before).

Who is listed is still only who the device has seen: a member that neither the group nor a favourite has
passed on, quoted or named is not known, and X's own list of whom an account follows is not read (that
would be another way of reading: the owner's decision). The button to X is the way then; the README says so.

An event has a time at which it ends (the owner asked for it, 2026-12-02, with the words above: a start
time and an end time). It is written in by hand: in an event of the reader's own, and as a correction of
an event read (`end` in `lib/own.mjs`, among the corrections in `lib/merge.mjs` and
`lib/backup.mjs`); and it is read: an announcement's (below), how long a stream is (2026-12-03: see "A plan told
in passing") and a plan's range (below). Under the event's time the row then says when it ends
(below); Google Calendar and a calendar file get the event from its start to
its end (`when` in `lib/calendar.mjs`: an end at or before the start is in the night after; with no
end time it is an hour long, whatever the event is: the owner, 2026-12-03, see "An event is over when its end
has passed" above; two hours before; a run of days is whole days), and the description says it
(「開始 18:30 ／ 終了 21:00」). An event with no end time is told to a calendar as before (`signature`):
what was handed over before has not "changed since". The time the doors open is not asked for in an
event of the reader's own any more (what was written for one before is kept); in the editing of an
event read, its field is there when the event has such a time.

The end stands under the start (the owner, 2026-12-04: 「開始時刻 - 終了時刻のように、基本的に終了時刻の記載あれば、
つけておいて。たべもの投稿の1時間も、編集画面に1時間後の時間を書き」; and the same day: 「終了時刻も、読み取り、編集画面に
記載して」, 「食べ物や挨拶のイベントについては、開始時刻の下の終了時刻は記載なしでいい」, 「イベントなどは終了時刻も表示
しておいて。終了時刻は一行あけて下に書き、サイズは同じで、文字の色はもう少し濃くして」; and the same day: 「終了時刻の表示は、
開始時刻から0.5行あけて」, 「終了時刻の表示は、左に〜ではなく、時刻の上に縦の棒をつけて」, 「-ではなく、縦の棒」):

- (Among the events of the day chosen, on today's screen and the calendar's, a row says its start alone, beside it, and no end, since
  2026-12-30: see "A day's events beside their start times". What follows is the row of the other lists.)
- The row's time column is the start, a word under it only when the time is no start (「開場」, 「出番」), then half a line (12 dots) with a short upright bar
  in its middle (2 by 8 dots, `.to::before`), then the end, as large as the start (17px; 14px in English) in the grey
  of the words beside (`--sub`, light and dark; the bar too), a little out of its column when it must (`.to` in
  `index.html`). No 「〜」 is seen before it: 〜 ("to" in English) is said to a screen reader only (`.sr`). A blank
  line lower after 「〜」 before; small and faint under the start before that, and in the place of the word before
  that.
- What end: the end time written (an announcement's, below; the reader's; a stream's length; a plan's range; the
  morning post's midnight); else the hour after the start, else after the doors, else after the only act's own
  time (`endTime` in `lib/calendar.mjs`: the length chosen, as `when` counts it). Over several days, or with no
  time, none.
- A plan told in passing (something to eat, a greeting, a lesson, a stream …) says on its row only an end that was
  written: its hour is not said there (`to` in `eventCard`, `app/views.mjs`). A greeting's row says only an end the
  reader wrote: the morning post's midnight is its end, and is not said there (the owner, 2026-12-04: 「あいさつなので、
  終了時刻消して」).
- The editing has the end in its field, the hour too: it follows the start (or the doors) while the reader has not
  changed it (a start moved from 12:01 to 22:15 moves the end to 23:15), and an end that is the hour after the start
  when saved is no end written: no correction (an event's), nothing kept (one of the reader's own). In an event of the
  reader's own a start put in with no end gives the end an hour after it, whatever the length chosen (2026-12-31), and the end
  keeps its distance when the start moves, also after it was changed (2026-12-30: "A day's events beside their start times" above). A calendar's
  description says the end (「開始 18:00 ／ 終了 19:00」, 「推測 07:40 ／ 終了 08:40」).
- An announcement's end is read (`endIn` in `lib/extract.mjs`): a time with its word (終演 21:00, 終了予定 21時, END 5:00,
  21:00終演; not 受付終了, 特典会終了, 終了後), or the range its start was read from (日時：12月4日15:00-17:00, 時間：11:00〜19:00,
  11時〜19時) when it is the only range in its words (13:00-13:20 ⏎ 13:25-13:45 is a timetable; OPEN/START 18:00-18:30
  is the doors and the start; 出番 13:55-14:15 is an act's). It comes after the start or the doors, within sixteen
  hours (an end before the start is in the night after: OPEN 23:00 / END 5:00). Seen on the real posts kept for the
  checks: none of them writes an end, and nothing they give changed.
- With it, each word of the times goes with its own time, before or after it, as its line is written (`timeFirst`):
  17:30開場／18:00開演 had its doors at 18:00 before, and 18:30開演 / 21:00終演 started at 21:00.
- A plan's end is read when it is written as a range right after its start: 19時〜21時, 18:00-20:00,
  19時半〜20時半 (`RANGE_TO` in `lib/extract.mjs`). It is of the same half of the day as the start (7時〜9時
  in the evening is 19時〜21時, 夜8時〜10時 is 20時〜22時), and an end before the start is in the night after
  (23時〜1時). 19:00〜 alone has none written.

Nothing is said in a passing message when something worked (the owner, 2026-12-01: the black box stood
over the foot of the screen, and the next press had to wait for it; no explaining either). The screen
shows what was done. A passing message is only for what could not be done (a field left empty, a file
that cannot be read, no connection for Google's page, a share that failed) and for a list copied where
nothing else shows it (`toast` in `app/views.mjs` and the settings). Do not add one for a success.
A passing message stands on grey, in the screen's own ink (`--said` in `index.html`; the owner, 2026-12-01:
nothing on the screens is to have a black ground). Do not give anything a black ground.

The same day the owner had five explaining lines taken out of the screens: under the areas and under the
favourites on today's screen (what "hide" and "mute" do), in the form of an event of the reader's own,
in the box that says no events were found, and at the head of the favourites' screen. Do not put
explaining lines back, or add new ones, without asking.

The settings' parts (the language, the calendar, the length of an event, reminders, the update, the data, about the
app) are boxes that are
opened to be used (the owner asked for it, 2026-12-01): closed at first, each with its name on its bar.
Which are open is kept while the app is open, so that a part stays open when the screen is drawn again
after a choice made in it. The field for a reminder's time keeps to its half of the row (on an iPhone
it stood out of the box).

What the app has beside these stays (the owner, 2026-11-30: "the calendar and the two languages as they
are"): the month calendar with its holidays, a holiday named beside an event's day, the languages (three since 2026-12-12),
the marks that an event was handed to a calendar (and has changed since, or waits to be handed over),
reminders, the backup and the calendar file of every event (in the settings).

## A notice changes the event it is about

The owner asked for it (2026-12-02: 「変更のお知らせなどあれば、その投稿から対応させて修正かけて」). A post
that says that something of an event has changed, that it is put off or called off (`noticeIn` in
`lib/extract.mjs`: 変更, 訂正, 正しくは, 延期, 振替, 中止) changes the event it is about (`amended` in
`lib/merge.mjs`). Seen on real posts: such a notice quotes the announcement.

- Whose it is: the events of the account's own post that it quotes or answers (`re` on a post:
  `lib/readers.mjs`; the post quoted comes whole with the same answer and is read as one of the account's
  posts, also when it has moved down the account's page); of several days of that post, the one the
  notice names. With no such post: the account's event on the day the notice names, announced before
  it, when there is one such day. Else nobody's, and nothing changes.
- What it changes is only what it says: the times with their words (a time with no word is none), the
  act's own time (🎤, 出番), the place an event is moved to (会場が…に変更), the day it is moved to
  (正しくは…, …に延期, 振替公演：…; a day on a line about tickets is none). What it changed has the last
  word over the other announcements of the event; what the reader corrected by hand has the last word
  over it. An event moved to another day keeps the reader's corrections (`day0`: the day as first read).
- The event is marked (「変更あり」, 「延期」, 「中止」: `changed`), and the notice's words stand under
  the announcement's in the memo (【変更のお知らせ】). An event called off is marked, not taken away:
  the reader puts it away.
- The notices of an account are kept with what was read of it (`notes`), for what a picture adds later.
- The terms' risks name it (a notice not followed, followed for another event, misread).

## A plan told in passing is an event too

The owner asked for it (2026-12-03, with three posts of the owner's own: 「23:59 夜食（テスト）」,
「0時30分にラーメン（テスト8）」, 「お腹すいた。カップ麺食べる（テスト9）」): 「こんな感じで、時間と予定など
書くだけで、イベントに記入されるようにして。文章読み取り、何かする予定あれば、それをカレンダーに記載する
ようにして」, 「テスト9のように時間がなくても、おおよその時間をつけて、カップ麺食べるという予定が入るように
して。時間はその投稿の日時から推定して。だいたいでよくて、今回なら、0時30分という風に、推測の場合は、
開始と書かず、推測とかいて」, 「このように、時間なしでも、お気に入りアカウントなどの何気ない投稿の予定も
入るようにして」.

A post that announces nothing (as before) may still say what its writer is going to do. Such a plan is
read from the post's words (`plansIn` in `lib/extract.mjs`), marked `plan`, and is an event like the
others: in the lists, the calendar, the search, Google Calendar, the calendar files and the reminders.

- Its day: the day written, 明日 / 明後日 / 今日, else the day of the post; the day after, when the time
  it gives was over more than an hour before the post (「0時30分にラーメン」 posted at 23:50).
- Its time: the time written. 7時 written after noon, with 19時 still to come, is 19時; 夜8時 is 20時;
  午後 and pm as everywhere. A time that says until when (23:59まで) is none.
- No time written (the owner: 「時間はその投稿の日時から推定して。だいたいでよくて」): the time is told
  from when the post was written: its minute (the owner, 2026-12-03: 「時間は分刻みで書いて。投稿時刻に
  対してでいい」, with a picture of 「うどん」 at 08:00 posted at 7:39; the next half hour, a quarter of an
  hour on at least, before: 0:02 → 0:30), not before the part of the day the words name (朝 7時, 昼 12時,
  夕方 17時, 夜 19時: 「今夜ラーメン食べる」 at 10:00 is 19:00; the late night, 夜更け, 深夜, 夜中, 23時, and said after
  midnight, before 5:00, the time then: the owner, 2026-12-10, with 「夜更けには雨は雪に変わるだろう」; 19時 before,
  `notBefore` in `lib/extract.mjs`). It is
  marked `guess`: a calendar's description says 「推測 00:02」 ("Guess" in English); a greeting's says no word (below).
  On the row it said 「推測」 under the time, in the place of 「開始」, until the owner had both taken away (2026-12-06,
  with a picture of 「お腹すいた」 at 11:38: 「時間のところに、推測などつけなくていい。開始なども書く必要はない。情報量多いと
  わかりづらくなる」): the row's time stands alone, whatever the event; only 「開場」 and 「出番」 stay under a time that
  is no start (`said` in `eventCard`, `app/views.mjs`). Where 「推測」 is said of a plan below, it is this mark. A start
  time written by the reader is no guess any more. A plan for another day (明日ラーメン食べる) has no time, but for such a word.
- What a plan is: with a time, what stands beside the time, whatever word it is (夜食, ラーメン, 歯医者).
  With no time, a sentence that ends in doing something: the verbs of doing and the things done that
  are listed in `lib/extract.mjs`, in the forms that say what is to come (食べる, 食べます,
  食べてくる, 食べよう, 食べに行く, 行ってきます, 散歩する, 配信します, …の予定). So 「眠い」,
  「ありがとうございます」, 「元気出る」 are no plans. Nor is what is over (食べた), only wanted (食べたい),
  asked (食べる？), said to the reader (来てね), a habit (毎日), for some day (今度, 来週, 次は), or hung
  on a reason or a condition (明日早いから寝る, 暇なら行く). The time said of the moment itself (もう3時か)
  is no plan either. A remark that only says the post is a test (「（テスト9）」) is no part of the name.
- Such a plan is named as written, with what is said after the verb (the owner, 2026-12-12, with a post 「そろそろ、ツナマヨで
  行くぞ」 that was named ツナマヨで行く: 「題目は、ツナマヨで行くぞ と、ぞまでつけて。中途半端に切らないように」; `doing`, `SAID` in
  `lib/extract.mjs`): ラーメン食べるぞ, 散歩行ってくるね, カラオケ行くよー, カレー作るぞ (ぞ, よ, ね, わ, か and ー were cut before). So is
  a choice of what is eaten (`CHOSEN`: うどんにする, ツナマヨで行くぞ: うどん and ツナマヨ before), and what is eaten with eating after it
  (ケンタッキーで鶏肉食べるぞ). What only says it is (うどんです, ケンタッキーで鶏肉だな) and …の予定 (散歩する予定だよ is 散歩) are still
  no part of the name; the words at the head that are none (そろそろ, みんな、, 今日は) neither: 「そろそろ、ツナマヨで行くぞ」 is ツナマヨで
  行くぞ. The plans named by a word of their own stay so (レッスン行ってきます is レッスン, ちょっとだけ配信します is ちょっとだけ配信, マック
  行ってくる is マック, リプ返します is リプ返). Seen on the real posts kept for the checks: the same twenty plans, two of them named
  with their ね (お弁当2個食べるね😭, …ご飯食べるね⭐💤).
- An empty answer is better than a wrong one. Nothing is read from a post that looks back, from a
  notice of a change, from a line about tickets or goods (21時からチケ発), from a post of many words
  (120 letters; but for its first sentence when that begins with setting out now: below), or from an announcement whose day is not in its words (OPEN / START, タイムテーブル; an
  event named with 決定, 解禁, 詳細: the picture has the day). A post that names an event (ライブ …)
  tells a plan with no time only with a word of now (今から, 行ってきます).
- Each sentence with a time of its own is a plan (「18時 美容院 ⏎ 20時 ごはん」: two; eight at most for a
  post). The second and the later ones are kept under a key of their own (`<post id>_<n>:<day>`:
  `editKey` in `lib/merge.mjs`), so that each is corrected and put away by itself. With no time
  written, a post tells one plan.
- A plan is an event of its own (`addEvent`): no rule joins it to the day's other events (the account's
  concert at the same hour, a group's event at about the same time) or to another plan; only the same
  account's plan of the same day under the same name is the same plan, told twice. By hand it is made
  one with another event as any event is. A plan of a group's own account has no members in it.
- The picture of such a post is read as before (a post of few words with a flyer: 「遊びに行く！」), and
  when it gives an event, the plan is let go (`amended`). The words of a picture tell no plan, and a
  picture adds nothing to one (`announcedIn`: the announcements only).
- `RULES` is 54: what was kept of the accounts' words is read anew (their pictures are not).
- The terms' risk (9) names it: a sentence that is no plan read as one, a plan put on another day, a
  guessed time that is not the real one.

A stream about to begin is a plan with a time of its own (the owner asked for it, 2026-12-03, with a
real post: 「こんな時間なんだけどちょっとだけ配信しようかな🥺」; 「配信するという内容の投稿も予定に入れて。
ちょっとだけ配信とか題目つけて、推定時刻は、投稿した時間の3分後くらいにつけて」, 「推定つけた上で、今から
配信、とかあれば、その投稿時刻でいい。少し配信しますなどあれば、３分後くらいに設定して」; `streamIn` in
`lib/extract.mjs`). With no time written and no other day named, a sentence whose part ends in streaming
(配信, 生配信, 歌枠, ツイキャス, インスタライブ … with する, します, しよう, しようかな, やります, 始めます;
or the word alone after a word of now: 今から配信！) is a plan:

- Its name is what comes up to the streaming word (ちょっとだけ配信, 少し配信, 歌枠): what leads into it
  (こんな時間なんだけど, 暇だから) and what follows it (から来てね) are no part of it.
- Its time is the minute of the post when a word of now says it begins at once (今から, これから, このあと,
  まもなく, もうすぐ), else three minutes after the post; not before the part of the day named (今夜 19時).
  It is a guess: the row says 「推測」.
- No stream: what is over, not done or wished (配信した, 配信しない, 配信したい), asked (配信する？,
  何時から配信しよう), on a condition (暇なら配信する), or only named (今日の配信).
- A time written (21時から配信します) or another day (明日配信します) is read as before.
- A stream going on (「○○ 配信中!!」, as the streaming sites share it) is a plan at the minute of the post
  (the owner, 2026-12-03: 「配信中の投稿は投稿時間つけて予定に入れて。15分など記載あれば、終了時刻もつけて」;
  `STREAM_LIVE`). A name in brackets or a long one is the streamer's own, and the plan is named by the
  streaming word alone (配信).
- How long a stream is, written anywhere in the post (15分だけ, 30分, 1時間半), gives its end time
  (`STREAM_FOR`; `end` on the plan, kept by `addEvent` like the start); 15分後に moves its start.
- A post that thanks for a stream or says it is over is about a stream gone by, and tells none (the owner,
  the same day: 「配信ありがとうなど、感謝の言葉付けた投稿は終わった投稿なので、無視でいい」; `STREAM_OVER`:
  ありがとう, お疲れ, 楽しかった, 終わり, またね, 来てくれて …).
- But a word of now with it (今から配信ありがとう, 今から配信！ありがとう) says the stream is to come: it is a
  plan, at the minute of the post, and the thanks is let go (the owner, the same day: 「今から配信ありがとうの
  場合、今から配信するということが分かるので、予定に入れて」). Only 終わり, 終了, おしまい still say it is over.
- 配信 written in hiragana, はいしん, and a live stream of TikTok's are streams too (the owner asked for it, 2026-12-12, with two
  real posts, 「TikTokはいしんにしまつ」 and 「てぃっくとっくらいぶしてます」: 「これも予定に入るようにして」; `STREAM`, `DONE`): TikTokライブ,
  TikTok LIVE, TikTokらいぶ, ティックトックライブ, てぃっくとっくらいぶ, as written; TikTok alone is none (a video is made there too), and
  so is はいしん alone, as 配信 alone is. A stream chosen (配信にします, はいしんにしまつ) and said in baby talk (しまつ, やりまつ, しまーす)
  is a stream to come, three minutes after the post (「TikTokはいしんにしまつ」 at 14:57 is TikTokはいしん at 15:00); a stream said to be
  going on (配信してます, してる, やってます: `STREAM_LIVE`) is at the minute of the post, as 配信中 is (「てぃっくとっくらいぶしてます」 at
  19:06 is てぃっくとっくらいぶ at 19:06). はいしん at the head of a sentence is no はい ("yes") with しん after it (`FILLER`, `noDays`:
  はいしんします was read as しんします, and told nothing). None: what is over (配信してた, してました), a habit (毎日配信してます), asked
  (配信してますか？), said of somebody (配信してる人), thanked for, and はいしんどい (はい、しんどい). Seen on the real posts kept for the
  checks: nothing changed (twenty plans); on the account's posts as FxTwitter gave them that day, those two posts, and nothing else
  changed. The terms' risk (9) names the streams and says that a stream written another way may not be read.
- A stream's name keeps its first letter (the owner, 2027-01-02, with a picture of a plan named 「ーそろ配信」 read from 「もーそろ配信するー」:
  「最初の一文字欠けている。直しておいて。」; `LEFT_OVER` in `lib/extract.mjs`). What was left at the head of the name when the words before it
  were let go (a は, の, も or に, a comma) was taken off whatever followed it, and so the も of もーそろ, the の of のんびり, the は of はりきって.
  It is taken off now only when it stands alone (…、は 配信: the particle before a space, a comma or nothing): もーそろ配信, のんびり配信,
  もくもく配信, はりきって配信, にぎやかに配信. 今日も配信する is still 配信, and 暇だから、配信する is 配信. What the words of now take (もうすぐ配信する
  is すぐ配信, as before: `FILLER`) is as it was. Seen on the real posts kept here (21 posts): nothing changed.

Something to eat, named and nothing more said, is a plan (the owner asked for it, 2026-12-03, with two
posts of the owner's own, 「朝ラー」 at 7:38 and 「うどん」 at 7:39: 「食べ物を、何も説明せず、言う場合も、
予定に入れて。この場合も1時間掲載のみ」; `eating` in `lib/extract.mjs`). A sentence that is the name of a
food or of a meal and no more is a plan under that name:

- うどん, ラーメン！, 寿司, ランチ, 夜食; several of them (ラーメンと餃子); when it is eaten before what is
  eaten (朝ラー, 夜カレー, 〆のラーメン: ラー is ラーメン there); お昼はうどん; a choice made (うどんにする: named as written since
  2026-12-12, うどん before).
- Its time is told as for any plan with no time written: the minute of the post, not before the part
  of the day named (朝ラー at 7:38 → 7:38; ランチ at 11:00 → 12:00); 「推測」. For another day
  (明日はカレー) it has no time.
- It is an hour long, as any event with no end time (above: "An event is over when its end has passed"),
  and leaves today's screen then.
- The foods and the meals are listed by hand (`FOODS`, `MEALS`), as the verbs are. What is said of a
  food is no plan (うどん美味しい, ラーメン屋, カレーの日, 好きな食べ物はラーメン), nor a food in a post
  that says it was eaten (美味しかった, 食べた, ごちそうさま, でした), nor a tag alone (#ラーメン). Drinks
  are not in the list, but for the ones the owner named (`DRINKS`), and adding more is the owner's word.
- The owner named more (2026-12-03: 「ポテチ、じゃがりこ、ポテトチップ、硬いプリン、味噌ラーメン、豚骨ラーメン、
  豚骨醤油ラーメン、塩ラーメン、天ぷら、天ぷらうどん、天ぷらそば、ざる蕎麦、麦茶、緑茶、カフェ、コーヒー、
  エスプレッソ、ケーキ、クリスマスケーキ　これらも予定に入るように」): they are in `FOODS` (a ラーメン of
  味噌, 醤油, 塩, 豚骨 or 豚骨醤油, in kanji or in kana; 硬い, 固い, 硬め before プリン), in `DRINKS` (麦茶, 緑茶,
  コーヒー, 珈琲, エスプレッソ: a post that says it was drunk, 飲んだ, tells none), and カフェ is among the shops
  (カフェなう, カフェ☕; not カフェラテ, 猫カフェ, カフェ巡り). 天ぷら and ケーキ were there already. Only these:
  not アイスコーヒー, お茶, ジュース, nor other kinds of ケーキ. (じゃ at the head of a sentence, as in じゃ、寝る,
  is no part of it, but for じゃがりこ.)
- Whatever is eaten, posted, is a plan (the owner asked for it, 2026-12-10, with posts of the owner's own: 「マグロ」,
  「トロ、中トロ、サーモン、トロサーモン、サバ」, 「のどぐろ、カニ、ブリ、イカ、タコ、鯛、アジ、サンマ」, 「焼肉、鶏肉、豚肉、鴨、そば、うどん、素麺」,
  「チャンポン麺」, 「ゴーゴーカレー」, 「8番ラーメン」: 「食べ物投稿したらイベントに入れて。地元の名産品や有名店などもイベントに入るようにして」).
  `FOODS` has the fish and what is from the sea (マグロ, 中トロ, のどぐろ, ブリ, イカ, 鯛, 甘エビ, 香箱ガニ, 明太子 …), the meat (鴨,
  馬刺し, カルビ, 手羽先, 地鶏 …), the noodles (チャンポン麺, 皿うどん, 味噌煮込みうどん, 富山ブラック …), what places are known for (治部煮,
  ハントンライス, ます寿司, ひつまぶし, 牛タン, ずんだ餅, 赤福, もみじ饅頭, 鯛めし, とり天, ゴーヤチャンプルー, ちんすこう …), and fruit (桃,
  梨, 柿, シャインマスカット …). A food may have the place before it (`LOCAL`: the prefectures, and the towns and old names of lands
  foods are called by: 金沢カレー, 博多ラーメン, 讃岐うどん, 広島風お好み焼き, 大阪のたこ焼き, 地元のラーメン; and 神戸牛, 松阪牛), how
  it is (`FOOD_HOW`: 本マグロ, 炙りサーモン, 寒ブリ, 生しらす) and what it is made into (`DISH`: マグロ丼, カニ鍋, 鯛めし, イカ焼き).
  A list of foods is one plan named as written, twelve at most (four before). `SHOPS` has shops well known, all over and
  where they are from (一風堂, 餃子の王将, 叙々苑, リンガーハット, スガキヤ, 崎陽軒, ゴーゴーカレー, 8番ラーメン, チャンピオンカレー …); a name that
  is a word, a person's or a place's too is listed only as the shop writes itself in full (蒙古タンメン中本, not 中本). Still none:
  a word that only begins as one (ブリジストン, マグロ漁船, サバゲー, 桃太郎), what is said of it (マグロ好き), eaten (カニ食べた), wished,
  asked, of another day; and what is no food (ANAホテルとフォーラス、鼓門、…: hotels and places). Drinks are still only the owner's
  (`DRINKS`): a place's drink (加賀棒茶, 地酒) is not added. With it, a food that begins with a letter that joins words (もつ鍋,
  もんじゃ, はま寿司, にしんそば, のどぐろ) is read: `noDays` took such a letter off the head of every sentence, and now takes it only
  after a day it takes away (今日はマグロ is マグロ). Seen on the real posts kept for the checks: nothing changed (twenty plans). The
  terms' risk (9) says that a food or a shop not listed is not read, and a word written the same way that means something else may be.
- 赤から, a shop's food alone, and the fillings of a rice ball (the owner asked for it, 2026-12-12, with a real post 「昨日久しぶりに
  赤からを食べて幸せ感じた ⏎ またすぐにでも食べたいです」: 「これは予定ではないが、一風堂の赤からなど、イベントに入るようにして。呪術廻戦の合言葉で、
  おにぎりの具を言うけど、それを意識して、「みんな、そろそろツナマヨでいくよ」とか言う発言もイベントに入れるようにして」). That post stays none, as
  the owner said (昨日, and 食べたい). 赤から is a shop (`SHOPS`, with 赤から鍋) and a food (`FOODS`: 赤から鍋 by `DISH`), and so are 一風堂's
  bowls in full (赤丸新味, 白丸元味, からか麺; 赤丸 alone is a word too). A shop and its food alone, joined by の, is a plan named as
  written, as with で (`SHOP_FOOD`: 一風堂の赤から, ケンタッキーの鶏肉🍗); said of it, it is still none (一風堂の赤から美味しい,
  マックのポテト値上がり), and so is what is no food (スタバの新作). `FOODS` has what goes into a rice ball, as the cartoon's watchwords say
  them (ツナマヨ, ツナ, シーチキン, おかか, こんぶ, 昆布, すじこ, 筋子, 高菜, いくら; しゃけ, 明太子 and イクラ were read before; 梅 alone is
  a flower too, and is not), and a rice ball is what a food is made into (`DISH`: ツナマヨおにぎり). The choice is said with でいく as with
  にする (`CHOSEN`: ツナマヨでいく, でいくよ, で行こう, で行こうかな, でいきます; にするよ too), and the plan is named as written, with what
  is said after it (ツナマヨでいくよ: ツナマヨ, as for にする, until the owner's word the same day, 「題目は、ツナマヨで行くぞ と、ぞまでつけて。
  中途半端に切らないように」: above). Those it is said to, at the head of the sentence (みんな、, 皆さん、, みんな before そろそろ), are no part
  of it (`CALLING`): 「みんな、そろそろツナマヨでいくよ」 is ツナマヨでいくよ at the minute of the post. A food alone with such an ending is read
  before the verbs of doing (`tellsPlan`), as ツナマヨで行こう is. None: asked (いくら？), red that is a colour
  (赤から青に変わった, 信号が赤から青: the sentence must be the shop or the food), going by train (電車でいくよ), and みんなの赤から. With it, a
  food drawn with the mark that makes it a picture (🌶️) is taken once, as drawn (`IN_NAME`, `BARE_FOOD` in `withEmoji`): 赤から🌶️
  and マック🌶️ were named 赤から🌶🌶️. Seen on the real posts kept for the checks: nothing changed (twenty plans). The terms' risk (9)
  names the fillings, the choice and a shop's food, and says that a word such as いくら, which asks a price, may be read as one.
- Who it is eaten with, and 麻辣湯 (the owner asked for it, 2026-12-12, with a real post 「ねるちまと麻辣湯꒰ᐡ⸝⸝ᴗ ̫ ᴗ⸝⸝ᐡ꒱」: 「これも、
  予定に入るようにして。麻辣湯ブームきてるから、麻辣湯はヒットするように」). `FOODS` has 麻辣湯 as it is written (麻辣湯, 麻辣烫, マーラータン,
  まーらーたん, マーラー湯) and the pot that goes with it (麻辣香鍋, マーラーシャングオ); `SHOPS` its shops as they write themselves in full
  (七宝麻辣湯, 楊國福麻辣湯, 張亮麻辣湯: 七宝 is a word, the others a person's name). Before a food, a shop or a shop's food, a name or a word
  for somebody and と is whom it is eaten with (`WITH`, `withWhom` in `lib/extract.mjs`, in `eating`, `courses` and `atShop`): ten
  letters at most, several (ママとさやちゃんと, ねるちま、さやと), with 一緒に; the plan is named as written, with the emoji and faces of the
  post (ねるちまと麻辣湯꒰ᐡ⸝⸝ᴗ ̫ ᴗ⸝⸝ᐡ꒱, 友達とスタバ☕, 推しと一風堂の赤から), at the minute of the post, 「推測」, an hour long, as a food is.
  It is tried last: ラーメンと餃子 is two foods, as before. None: a word before と that says how (ちょっと, ちゃんと, ゆっくりと, もぐもぐと),
  when (すると, 帰ると, 寒いと, 雨だと, 仕事の後、), what follows (あと, それと, なんと), a day or a part of it (今日と明日は), a question
  (誰と), a condition (暇なら), another day, a habit (いつも), and what is over, wished or asked (ねるちまと麻辣湯食べた, …食べたい, …？),
  said of it (麻辣湯好き, 麻辣湯ブーム), との (ねるちまとの麻辣湯), or in a post that names an event with no word of now. Seen on the real
  posts kept for the checks: nothing changed (twenty plans). The terms' risk (9) says that a plan may carry words before と that are no
  person, and that a plan with somebody may not be read.

Eating now, said and no more, is a plan too (the owner asked for it, 2026-12-03: 「もぐもぐタイムの投稿も、
食べているので、予定に、もぐもぐタイムなど記載の通り書き、正確な投稿時間から1時間予定をいれるようにして」;
`eatingNow`, `NOW_EATING` in `lib/extract.mjs`): もぐもぐタイム, もぐもぐ, a meal's word with タイム
(ごはんタイム, おやつタイム, ランチタイム, 朝ごはんタイム), いただきます; タイム in hiragana too (もぐもぐたいむ,
おやつたいむ: the owner, 2026-12-03, 「もぐもぐタイムは、もぐもぐたいむとひらがなでも認識するようにして」).
It is named as it is written, and is
at the minute of the post, whatever the part of the day (it is happening now: ランチタイム at 11:47 is
11:47); 「推測」, an hour long. Not in a post that says it was eaten (美味しかった, でした), not asked, not of
another day (昨日のもぐもぐタイム), and いただきます only alone (参加させていただきます is none).

What is eaten, and もぐもぐ after it, is a plan too (the owner asked for it, 2026-12-21, with a picture of four real posts of an
account's, the first 「コンパルのエビフライサンドをもぐもぐ🍤」: 「もぐもぐや、食べ物、エビとか イベント予定に入るようにしておいて」; `MOGU`,
`eatingNow` in `lib/extract.mjs`). A food (as `eating` reads it: ラーメン, 友達とラーメン, 夜ごはん), a shop and what is eaten there
(as `courses` reads it: コンパルのエビフライサンド, スタバでケーキ) or a shop alone (スタバ), then を, で or nothing, then もぐもぐ, alone or
with 中, タイム, してる, します, しよう, なう, is a plan named as written, with the emoji of the post (コンパルのエビフライサンドをもぐもぐ🍤,
ラーメンもぐもぐ中, スタバでもぐもぐ), at the minute of the post whatever the part of the day, as もぐもぐ alone. None: what is no food
(仕事をもぐもぐ), over or wished (もぐもぐした, もぐもぐしてた, もぐもぐしたい), asked, unsure, of another day, a habit, a shop eaten
(スタバをもぐもぐ), in a post that says it was eaten, and もぐもぐ not at the end (もぐもぐ動画を作っていたところに！). With it:

- Shrimp as it is eaten is listed (`FOODS`: エビマヨ, えびかつ, エビフィレオ, ガーリックシュリンプ, かっぱえびせん, えびせん, ロブスター,
  オマール海老 …; エビ, エビフライ, エビチリ, 甘エビ were there), and so are the dishes a food is made into (`DISH`: グラタン, ドリア,
  ピラフ, リゾット, パエリア, 餃子, 焼売, 春巻き: エビグラタン, 海老焼売), with の before a dish that says how it is made (`DISH_OF`:
  エビの天ぷら, マグロのお刺身, 鯛の塩焼き; うどんの汁, エビの殻 are none). コンパル, Nagoya's coffee house, is among the shops (`SHOPS`;
  コンパルソリー is none).
- The rest of those posts tell nothing: 「エビがこぼれ落ちそう〜🍤」 and 「なお、肝心のエビには辿り着けていない模様」 are the same eating told
  on (one event is enough for one sandwich), and 「もぐもぐ動画を作っていたところに！」 is no eating. A food said of (エビが…) is still none.
  Their making into plans too is the owner's word.
- The account's post a few minutes later, 「そういえば、どこかのSAで買ったエアリアル コクうましょうゆマヨ結局今食べていますこんにちは🥴ｳﾏｲ!」,
  is eating now (`goingOn`), named by its sentence after its comma, as written (どこかのSAで買ったエアリアル コクうましょうゆマヨ結局今食べています🥴),
  at the minute of the post. Three things kept it out: a sentence written on into a greeting of the day ends before it (`SENTENCE_END`:
  after ます, です, ました, でした, before こんにちは, こんばんは); うましょうゆ (うま and しょうゆ) is no ましょう said to the reader (`TO_YOU`);
  どこかの asks nothing (`ASKED`; どこか alone still does).
- A mark after が, は, も, を or に is no end of a sentence (`SENTENCE_END`): the same account's 「雪が！降ってる！☃️」 was named 雪が☃️,
  and is 雪が降ってる☃️ (`weather` reads 雪が！降ってる as 雪が降ってる).
- Seen on the account's twenty latest posts as FxTwitter gave them that day (kept outside the repository): those three plans, and the snow
  named whole; and on the real posts kept for the checks (373 posts): nothing else changed. What an iPhone shows was not seen. The terms'
  risk (9) already names a food or a shop not listed, and a sentence read as a plan that is none.

A lesson, a practice, a rehearsal is a plan too (the owner asked for it, 2026-12-03: 「レッスン、練習、
リハーサル、リハ、ボイストレーニング、ボイトレ、ダンスレッスンなども予定に入るようにして。レッスンがんばる！、
レッスン行ってくるなどの投稿で、その投稿の時刻から1時間予定に入るようにして」; `practicing`, `PRACTICES`,
`PRACTICING` in `lib/extract.mjs`). A sentence that names one (レッスン, 練習, 自主練, 朝練, 稽古, リハーサル,
リハ, ゲネプロ, ボイトレ, ボイストレーニング, トレーニング; with what kind before it: ダンスレッスン, 歌の練習,
ライブのリハ), alone or with going to it, being at it or meaning to do it well (がんばる, 頑張ります,
行ってくる, 行ってきます, 受けてくる, する, やる, 中, なう, スタート), is a plan under the practice's own name
(レッスン行ってきます is レッスン), at the minute of the post, an hour long; also in a post that names an
event (ライブのリハがんばる). A part of the day before it says when (夜からレッスン at 10:00 is 19:00; 明日は朝から
リハ is 7:00 tomorrow); 朝練 names none. Not what is over (レッスン終わり, 練習した, リハでした), wished
(レッスン受けたい), off (レッスン休み), said of it (レッスン楽しかった, レッスンの動画), of another day (次の
レッスン, 昨日のリハ), a habit (毎日練習), asked (リハ？), or offered (レッスン生募集): the sentence must be the
practice and one of the words listed.

On the way to it is going to it, in kanji or in kana (the owner, 2026-12-21, with a real post of an account's,
「ボイトレへむかっています^ᴗ.ᴗ^」: 「これもイベントにはいるようにして。ボイトレなど予定に入るように」; `PRACTICE_AT`): 向かってる,
向かってます, 向かっています, 向かい中 beside 向かう and 向かいます, which were read, and むかう, むかいます, むかってる, むかってます,
むかっています, むかい中 in kana. That post told nothing, and is ボイトレ^ᴗ.ᴗ^ at 16:33, the minute of the post. A practice on the way
written in kanji was a plan of going on, named as written (ボイトレへ向かっています: `goingOn`), and is the practice now, as
レッスン行ってきます is レッスン; somewhere else on the way is going on, as before (会場向かってる). None: what was (むかってた,
向かってました), asked, hung on more. むかう is not among the verbs of doing (`WHAT_FIVE`): only a practice is read with it. Seen
on the account's twenty latest posts as vxTwitter gave them that day (FxTwitter answered nothing; kept outside the repository) and
on the real posts kept for the checks (391 posts): that post, and nothing else changed (the greeting おはよ> ̫ <♪♪レッスン向かってる
stays as it was named). What an iPhone shows was not seen.

Replying to the replies is a plan too (the owner asked for it, 2026-12-03: 「リプ返信 / リプへん、りぷへん、
リプ返 なども予定に入るようにして」; `replying`, `REPLIES`, `REPLYING` in `lib/extract.mjs`). A sentence that names
it (リプ返信, リプ返, リプ返し, リプ返事, リプへん, りぷへん, りぷ返), alone or with doing it (する, します, していく,
しまーす, しよ, がんばる, 中, なう), is a plan named as it is written (リプ返します is リプ返; りぷへん stays in
hiragana), with how it is done before it (ちょっとだけリプ返, まとめて) and タイム after it (リプ返タイム), at the
minute of the post, an hour long, as a lesson is; also in a post that names an event. みんなに before it is no part
of the name. A part of the day before it says when (夜リプ返します at 10:00 is 19:00); another day has no time
(明日リプ返します). Not what is over (リプ返した, リプ返終わり), thanked for (リプ返ありがとう), not done or wished
(リプ返できない, リプ返したい), late (リプ返遅れてごめん), asked (リプ返する？), of another day (昨日のリプ返), or
said of it (リプ返全部見てる); 返信 alone is none (返信遅れます): the sentence must be the reply and one of the
words listed.

A greeting of the morning or of the night is a plan too (the owner asked for it, 2026-12-03: 「おはよう、
おはよー、起きた、おやすみ、寝るでー なども予定に入れて。同じく1時間。題目は、その挨拶そのままつけて。
おはようござらしなどの変化形も、題目、そのまま」, and 「おはちゅ」, 「おやすみちゅー」 as they are; `greeting`,
`greetingIn` in `lib/extract.mjs`). A sentence that begins with one is a plan named by the greeting as it
is written (おはようござらし, おはちゅ, おやすみちゅー, 寝るでー, おはよう〜), at the minute of the post, on
the day of the post, an hour long:

- Its time has no word under it on the row: not 「推測」, and not 「開始」 (the owner, 2026-12-04: 「おはようなどの
  挨拶の投稿は、時刻のところ、推測と書かないで。何も記載なしでいい」; since 2026-12-06 no event's time has either). It is
  marked (`greet` on the plan, from `extractEvents` to `addEvent`) so that a calendar's description says the time alone
  (07:38), not 「推測 07:38」. So
  for every plan of a greeting: alone, not sleeping, and a greeting and a plan as one (おはよう！レッスン); a
  plan at another time in the same post (19時から配信します) is no greeting's. Its hour is not said under it, as no
  plan's is (the owner, 2026-12-04: 「食べ物や挨拶のイベントについては、開始時刻の下の終了時刻は記載なしでいい」); the
  morning post's midnight is not said either (it is a greeting: "A favourite from the start" above), only an end the
  reader wrote; its editing has the hour in the end's field.

- おは and おやす followed by the sounds a greeting goes on with (おはよう, おはよー, おはちゅ; おやすみ,
  おやすー), and what follows in kana (ございます, ござらし, なさい, ちゅー); おはなし, おはぎ are none. お早う,
  ぐっもー, グッナイ, good morning / good night too; みんな, みなさん before it are no part of the name.
- おは and a name, the greeting the writer says to the fans by the writer's own name, is one of them (the owner asked for it,
  2026-12-12, with a real post 「おはあず💙」: 「おはあずとか、おはようではなく、おはの後に名前とか入れる挨拶も予定に入るようにして」;
  `OHA_NAME`, `OHA_NOT` in `lib/extract.mjs`): a name of one to four letters in hiragana, one to six in katakana or one to three in
  kanji, with ちゃん, さん, くん, たん, さま after it, and nothing after it in its sentence but a greeting's sounds and marks (ー, 〜, ！):
  おはあず💙, おはあずちゃん〜, おはりな, おはリナ！, おは杏, named as written with the post's emoji, at the minute of the post, as every
  greeting. A word that begins with おは is no name (`OHA_NOT`, by hand: おはし, おはな, おはなし, おはなみ, おはか, おはこ, おはつ,
  おはじき, おはさみ, おはずかしい, おはやく …), nor are more words after the name (おはしを使う, おはあず配信, おはあずの日); おはぎ is a
  food, as before. Seen on the real posts kept for the checks: nothing changed (twenty plans). The terms' risk (9) says that a word
  not on the list may be read as a greeting.
- 起きた, 寝る, 寝ます, 就寝, 起床 only when the sentence is the greeting, with its sentence-final sounds
  (寝るでー, 起きたよ) or another greeting after it (寝るね〜おやすみ is 寝るね〜): 寝る前に, 起きたら,
  ねるねるねるね are none. 今, もう, そろそろ before it are no part of the name (そろそろ寝る is 寝る). Dots after
  it (寝るね…, as tidy writes …) are no more words.
- Not sleeping, said so, is one of them (the owner asked for it, 2026-12-03: 「寝れない なども予定に入るようにして」;
  `SLEEPLESS`, `SLEEP_LEAD`, `SLEEP_END`): 寝れない, 眠れない, 寝られない, 寝付けない, 寝れん, 寝れねぇ, in kanji or in
  kana, named as written, with how much before it (全然寝れない) and its sentence-final sounds after it (寝れないよー,
  寝れないんだけど, 寝れないし); 今日も, 今夜も, また, もう before it are no part of the name (今日も寝れない is
  寝れない). At the minute of the post, an hour long, as a greeting. Not what is over (寝れなかった), unsure
  (寝れないかも, 寝れないかな), said of a time or of somebody (寝れない夜, 寝れない時は, 寝れない人), hung on more
  (寝れないから起きてる, 寝れなくて), asked, of another day (昨日は寝れない), or a habit (いつも, 毎日, 最近). 眠い is
  none (it says nothing is to be done).
- Why, said before not sleeping, is a part of its name (the owner asked for it, 2026-12-12, with a real post 「太ももの上に猫が
  のってて寝れない ⏎ 重い、、、暖かいけど、、、」: 「寝れない という投稿も予定に入れること 猫がのってて寝れない と題目に入れて」; `SLEEP_WHY`,
  `sleepWhy` in `lib/extract.mjs`): a reason in its て or で form right before it (猫がのってて, 寒くて, うるさくて, 飲みすぎて, 雷で,
  緊張で). The name begins with what is so (…が) when a place or a time stands before it (太ももの上に, 部屋で: 太ももの上に猫がのってて寝れない
  is 猫がのってて寝れない, 部屋で猫が鳴いてて寝れない is 猫が鳴いてて寝れない); what says whose or which stays (隣の部屋がうるさくて寝れない);
  今日も, また before it are no part of it, as before. A name longer than thirty letters is the part after the reason's last comma,
  else 寝れない alone. At the minute of the post, as a greeting (no word under its time); with a greeting, one plan
  (おはよう！猫がのってて寝れない). Where or how it is slept is no reason (ひとりで, ここで, ソファで, 布団で: 子供がひとりで寝れない says what
  somebody cannot do), and none as before: unsure, over, on a condition (猫がのってたら寝れない), of a time, asked, a habit, another
  day. お腹すいて寝れない was a plan of being hungry, and is this since (the same name). Seen on the real posts kept for the checks
  (315 posts): nothing changed; that post, read once from FxTwitter that day, is 猫がのってて寝れない at 01:50, the minute of the post.
- Not asked (起きた？), not of another day (昨日は…), not a day off or a break (今日はおやすみ, おやすみの日,
  おやすみ中), not in a post that announces an event or tells a change.
- A greeting and a plan of the same post at the same minute are one plan, named by both: the greeting,
  what was written between them (！, 〜, 。 as written; a space for an emoji or a space; nothing when
  nothing was), then the plan (the owner, 2026-12-03, with 「おはよう！れっすんいってきます٩(`•ω•´)۶」:
  「おはよう！レッスンでまとめて一つの予定でいい。挨拶の中に予定あれば、挨拶つけて、予定つけて。おはよーおにぎり
  だと、題目、おはよーおにぎり」; `extractEvents`, the `told` of `greeting`). The plan may stand in the
  greeting's own sentence (おはよーおにぎり: the shortest greeting that leaves a plan; おはよう 今日もレッスン
  頑張る) or in another (おはよう！れっすんいってきます is おはよう！レッスン). A plan at another time
  (おはよう！19時から配信します) stands by itself, and so does the greeting, after it (`n`), so that the other
  keeps its key.
- A lesson written in hiragana is named as it is usually written (れっすん is レッスン: `KANA_PRACTICE`), and a
  face drawn in marks (٩(`•ω•´)۶, (^^): `FACE`) ends a sentence as an emoji does, and goes after the name with
  the emoji (below: おはよう！レッスン٩(`•ω•´)۶, since the faces, the same day).
- An emoji ends a sentence as a stop does (`SENTENCE_END`), for the greetings and for every plan told in
  passing: 「眠たいけど起きれた🔥レッスン頑張ってくるね」 tells レッスン (seen on a real post).
- A greeting by itself is named by its line as written (the owner, 2026-12-04, with a post of the owner's own
  「おはよう！かわいい！☀️」: 「おはようの予定とりこみは、おはよう！かわいい！☀️になるようにして」; it was 「おはよう☀️」;
  `goesOn` in `lib/extract.mjs`): the greeting, then what follows it on its line, its marks and its sentences, as
  they were written (not as tidy writes them: ✩.ᐟ˖⁺‧₊˚☪︎ stays), while the name stays short (`GOES_ON`, thirty
  letters: whole sentences, else the greeting and its marks alone: おはよう！), then the emoji and faces of the post
  (three at most, as on every plan's name). An emoji between words leaves a space (おはよう☀️かわいい is
  おはよう かわいい☀️), none beside a mark (おはよう！☀️今日も is おはよう！今日も☀️). A tag, an @name, a link, an
  entertainer's name and a remark that only says the post is a test end it or are no part of it. Only its own
  line (おはよう！かわいい！⏎今日は雨 is おはよう！かわいい！). With a plan at the same minute it is the greeting and the
  plan, as before (おはよう！かわいい！ラーメン食べる is おはよう！ラーメン食べる); with a plan of another time on its
  line, the greeting alone (おはよう！19時から配信します: おはよう, beside 配信します). The words before the greeting
  are no part of it. Seen on the real posts kept for the checks: the same twenty plans, eleven greetings named
  longer (おはよう！厚着しすぎちゃった☀️🙂‍↕️, おやすみなさい✩.ᐟ˖⁺‧₊˚☪︎). The terms' risk (9) says that a greeting's name
  may carry words that say nothing of a plan.

A shop of food or drink, named, is a plan too (the owner asked for it, 2026-12-03, with a post
「マックうまあああ…‼️🤩🍔⭐️」: 「マック、マクド、ミスド、スタバ、ドトール、サンマルク、鎌倉パスタ、星乃珈琲店、
なども予定に入れて。…絵文字もあるのでマック🍔など絵文字も入れて題目つけて」; `atShop`, `SHOPS`, `foodMarks`
in `lib/extract.mjs`). A sentence that names one, alone, with being there or going there (なう, 来た,
行ってくる, 寄ってく, で作業中), or with how good it is (うまあああ, 美味しい, 最高), is a plan under the shop's
name as written, with the food and drink drawn in the post after it (マック🍔; 🍔🍟; three at most, each once,
in their order; then the post's other emoji, as on every plan's name: below), at the minute of the post, an hour long; with a greeting, one
plan (おはよう！スタバ☕). The shops are listed by hand, as the foods are (chains of burgers, doughnuts,
coffee, pasta, beef bowls, sushi, family restaurants, udon, ramen, curry, tea, ice cream). Not what is over
(マック美味しかった, 行ってきた), wished (スタバ行きたい), asked, of another day (昨日マック, 今度), said of it
(マックのポテト値上がり, マック好き), or a word that only begins as one (マックス, モスクワ, ビッグマック). A letter
written over and over (うまああああ…) counts once where a post of many words is told.

What is eaten one after another, or at a shop, is a plan too (the owner asked for it, 2026-12-09, with a post
「ロウリーズプライムリブの後、ケンタッキーで鶏肉」: 「これも食べる予定になる。イベントになるようにして。クリスマスシーズンは、
ケンタッキーやステーキなど増える」; `courses`, `COURSE` in `lib/extract.mjs`). A sentence made of what is eaten, one after
another (の後, のあと, の後に, からの, →; four parts at most), each a food (with what it is eaten with: ステーキとケーキ), a
shop, or a shop and what is eaten there (ケンタッキーで鶏肉), is a plan named as written (ロウリーズプライムリブの後、
ケンタッキーで鶏肉), at the minute of the post, 「推測」, an hour long, with the post's food drawn first when a shop is
in it, as a shop's; so is a shop and what is eaten there alone (ケンタッキーで鶏肉, スタバでコーヒー☕: the shop's name
alone before), and either with eating after it (ケンタッキーでフライドチキン食べる, …食べに行く). A shop alone and a food
alone are told as before, and so is a shop with anything else (ドトールで作業中 is ドトール). In a post that says it was
eaten (美味しかった, 食べた) it tells nothing, nor the shop alone then. None: wished, asked, of another day, said of it
(ケンタッキーの鶏肉美味しい; ケンタッキーの鶏肉 alone was none too, and is a plan since 2026-12-12: below), or after something that is not eaten (仕事の後、ステーキ: an empty answer is better than a wrong
one). With it, what is eaten at Christmas is listed (`FOODS`: プライムリブ, ローストチキン, クリスマスチキン, 骨付きチキン,
骨付き肉, ターキー, 七面鳥, ブッシュドノエル, シュトーレン, サーロイン and ヒレ before ステーキ; and meat, 鶏肉, 牛肉, 豚肉, お肉,
肉), and so are the steak houses and the chicken (`SHOPS`: ロウリーズ・ザ・プライムリブ as it is written, ロウリーズ,
いきなりステーキ, いきステ, ステーキガスト, ブロンコビリー, ペッパーランチ; ケンタッキーフライドチキン, KFC beside ケンタッキー).
Adding more is the owner's word, as before. Seen on the real posts kept for the checks: nothing changed (twenty plans).
The terms' risk (9) names it.

A plan's name carries the emoji of its post (the owner asked for it, 2026-12-03: 「絵文字付きの投稿はその絵文字を
題目にもつけて。長くならない程度に、最大3個まで」; `withEmoji`, `EMOJI` in `lib/extract.mjs`, at the end of
`extractEvents`). After the name, each once, in the order they stand in the post, three at most: うどん🍜,
寿司🍣 (🍣寿司), おはよう！！レッスン☀️🔥🙂‍↕️, ちょっとだけ配信😸. A shop's food comes first and counts among the
three (スタバ☕😊🥰). They are taken from the post as it was written, before its letters are made plain (which
takes away what ☀️ and 🙂‍↕️ are made of). An emoji is a picture drawn as one (☀️, 🍔, 👍🏻, 🇯🇵, 🙂‍↕️); a ！ or a
？ drawn large (‼️, ❕, ❓) is none, and nor are ♡, ✩ and ☪︎, which are letters. A post that tells several plans
gives each the emoji of its own line (「18時 美容院💇 ⏎ 20時 ごはん🍚」); one plan, or a greeting and a plan as
one, the post's. An announcement's name carries none. When a name is corrected by hand, the memo is corrected
as before: a name with emoji after it that the memo does not have as it is, is looked for without them
(`syncMemo` in `lib/memo.mjs`: レッスン💪 → ボイトレ💪 is レッスン行ってきます💪 → ボイトレ行ってきます💪). The terms'
risk (9) says that an emoji may have nothing to do with the plan (seen on a real post: 🍑 of a juice only wished
for, beside おはよう〜！レッスン).

The faces drawn in marks go with the emoji (the owner asked for it, 2026-12-03: 「顔文字も入るようにして」; `FACE`
in `lib/extract.mjs`): ٩(`•ω•´)۶, (^^), (*´ω`*), (´・ω・`), (T_T), m(_ _)m, ＼(^o^)／, ヽ(*´∀｀)ノ, (๑•̀ㅂ•́)و✧, ^^. They
stand among the three, in the order they are written, each once (うどん(^^)(T_T)😋), and are taken as written
(tidy makes ´ a space and a mark). A face is two to fifteen marks between brackets with an eye or a mouth
among them (´ ・ ω ∀ ^ _ ; • ˘ …), its arms outside them (٩ ۶, ヽ ノ, ＼ ／, و✧), and no kanji, kana or word in
it: (笑), (テスト9), (土), (OPEN 18:00), (VIP), (※) are none. A face ends a sentence as an emoji does
(おはよう(^^)レッスン行ってくる is おはよう レッスン(^^)). The memo finds a name without its faces as without its emoji
(`unmarked`). The terms' risk (9) names the faces with the emoji.
A face between two ^ with no brackets has a mouth and eyes between them too (the owner, 2026-12-21, with 「ボイトレへむかっています^ᴗ.ᴗ^」;
^^ and ^_^ alone before): ^ᴗ.ᴗ^, ^ω^, ^o^, ^▽^, five marks at most between them, no letter but o (2^3^4 is none).

A post of faces alone is a plan too (the owner asked for it, 2026-12-03, with a real post 「(ˆ.  ̫ . ˆ)」:
「顔文字だけでも予定にいれて」; `facesOnly`, `atPost` in `lib/extract.mjs`). It is named by its faces as written
(`withEmoji`: three at most, each once, with the post's emoji among them: (^^)(T_T)😋), at the minute of the post,
an hour long, 「推測」. Marks may stand beside them (♡, ！, …) and a link, but no word, letter or number ((^^)w,
(^^)おいしい, #tag (^^) are read as before), and no question mark; emoji with no face are none (🍜, 😭😭). With it
the faces were taken wider, as seen on real posts: ꒰ ꒱ are brackets as ( ) are (꒰՞ ܸ. .ܸ՞꒱, ꒰ ᐢ. ̫ .ᐢ ꒱); ˆ, ᐢ,
ᐡ, ՞, ˶ ˵, ⩊ and the marks drawn under a letter (̫ ̮) are eyes and mouths ((ˆ.  ̫ . ˆ), ( ˶ˆ꒳ˆ˵ ), ( ›⩊‹ )); and the
eyes are marks of a face whatever letters they are (ᴗ and ᵕ are Latin: (ᵕᴗᵕ), (ᐡ ̳ᴗ  ̫ ᴗ ̳ᐡ) were none before).
Faces drawn without brackets (T ^ T, ; ⩊ ;, т · т) are still none. A face lying down keeps its arms, _ and ＿, as written
(_(   _ᵕ_ᵕ)_, うどん_(^^)_: since being full, 2026-12-04; (   _ᵕ_ᵕ) before).
ʚ ɞ, ʘ, ᵔ and ʖ are eyes too, whatever letters they are, and ʚ ɞ are arms outside the brackets (ʚ(｡˃ ᵕ ˂ )ɞ); a mark drawn
over or under a letter goes with it and is not counted among the fifteen (ɞ̴̶̷ is one). (The owner, 2026-12-12, of the real post
「ねるちまと麻辣湯꒰ᐡ⸝ɞ̴̶̷ ·̮ ɞ̴̶̷⸝ᐡ꒱」: 「入ってない。確認して修正して」. Its face was none: ɞ is Latin, and with the marks drawn over it the
face was sixteen signs long; what was left of the sentence was no food, and the post told nothing. Read from the account's posts as the
readers gave them that day, FxTwitter answering nothing and vxTwitter answering, it is ねるちまと麻辣湯꒰ᐡ⸝ɞ̴̶̷ ·̮ ɞ̴̶̷⸝ᐡ꒱ at 13:34, the
minute of the post. Seen on the real posts kept for the checks: nothing changed.)

ます written with a katakana ス is ます (the owner, 2027-01-02, with a real post of @TORIKO_yuhi's, 「代わりに唐揚げを食べまｽ！！！！！」, which
quotes the same account's 「チョコを食べすぎてしまうので、封印しました」: 「urlの唐揚げの投稿が予定に入るようにして」, then 「食べます を 食べまｽ にするのも
確実に拾うように設定しておいて」; `CUTE_MASU` in `masked`, `lib/extract.mjs`). まｽ and まス (and まーｽ, まっｽ; ー or 〜 after them, and
a post's marks) are read as ます while plans are read, and a plan's name says it as the post wrote it, each ます of the name that the post
wrote so (代わりに唐揚げを食べまス at the minute of the post, 22:13, 「推測」, as long as the length chosen; 唐揚げ食べまス🍗, 食べまスー; in a post
that writes ます too, 唐揚げ食べまｽ！寝ます, each as it was written). Not the head of a katakana word: あまスイーツ, いまスーパー (いま and
スーパー), クリスマス. With it: まーす and まっす are ます in the verbs' forms (食べまーす, 行きまっす: `forms`), and ♡ and ♥ at a sentence's end
are let go as ♪ is (`plainly`: 食べます♡ and 食べまｽ♡ were none). None as before: asked (唐揚げ食べまｽ？), over. Seen on that post, read once from
FxTwitter that day (kept outside the repository), through the readers and `announcements`: 代わりに唐揚げを食べまス at 22:13; the post it quotes,
read with it, tells nothing (食べすぎてしまう is no plan). On the real posts kept here (21 posts): nothing changed. What an iPhone shows was
not seen.

Come to eat, and eating to come, are plans too (the owner asked for it, 2026-12-03, with a real post
「友達と麻辣湯食べきた💜」: 「これも予定入れるようにして。食べに来た。食べきた 食べる 食べるぞ 食べぞ！ などは予定に
なる」; `EAT_NOW` among `WITH_WHAT` in `lib/extract.mjs`). 食べに来た, 食べにきた, 食べに来ました, 食べきた (as it is
said) say the writer is where they eat, now: a plan named as written (友達と麻辣湯食べきた💜), at the minute of the
post, an hour long. 食べぞ is 食べるぞ as it is said, and named as written (ラーメン食べぞ). 食べる alone is a plan
now (食べる, 食べるぞ, 食べます, 食べよう: the owner's word), though 見る, 行く alone are still none. Over and none
as before: 食べた, 食べてきた, 食べに行ってきた, 食べきった; nor wished (また食べに来たい, 食べに来たかった), hung on
more (食べに来たけど…, 食べに来た人), asked, said to the reader (食べに来てね), or of another day (昨日…).
Drinking (飲みに来た) and the other verbs are not widened so: that is the owner's word.

Being full, said so, is a plan too (the owner asked for it, 2026-12-04, with a real post 「お腹いっぱいすぎて、今これ_(   _ᵕ_ᵕ)_」:
「お腹いっぱいなど満腹状態の投稿も、予定に入れて」; `full`, `FULL` in `lib/extract.mjs`). A sentence that begins with it
(お腹いっぱい, おなかいっぱい, 腹いっぱい, お腹がいっぱい, お腹パンパン, 満腹, まんぷく), with how much before it (めっちゃ, 超;
もう is no part of the name, as before a greeting) and after it (すぎ, すぎる), having become so (お腹いっぱいになった) and
its sentence-final sounds (お腹いっぱい〜, 満腹です), is a plan named as written, with the emoji and faces of the post
(お腹いっぱいすぎ_(   _ᵕ_ᵕ)_), at the minute of the post whatever the part of the day (it is so now), 「推測」, an hour
long. Nothing may follow it in its sentence but what goes on from it (すぎて、今これ, で動けない, 、幸せ). A post that says
something was eaten (ごちそうさま！お腹いっぱい) still tells it; with a greeting it is one plan (おはよう！お腹いっぱい). None:
how much is eaten (お腹いっぱい食べたい; お腹いっぱい食べる is a plan of eating, as before, named as written), what was
(お腹いっぱいでした, 昨日は…), what is not (じゃない, ではない, にならない), unsure (かも), on a condition (になったら), asked,
said of something or of somebody (お腹いっぱいの幸せ, お腹いっぱいって言ってた: って is no sentence-final sound), for the
reader (お腹いっぱいにしてね), and of another day (明日は…: it is a state now). (Hungry was none here; it is a plan of its own
since 2026-12-06: below.) Seen on the real posts kept for the checks: no post says it is full (お腹すいちゃった is none), and
nothing changed there.

Being hungry, said so, is a plan too (the owner asked for it, 2026-12-06: 「お腹すいた などの投稿もイベントに入るようにして」;
`hungry`, `HUNGRY` in `lib/extract.mjs`), as being full is. A sentence that begins with it (お腹すいた, お腹空いた, おなかすいた,
お腹が空いた, 腹減った, はらへった, お腹ぺこぺこ, 腹ペコ, はらぺこ, 空腹; お腹すいてる, お腹すいちゃった, お腹すいてきた, お腹すきすぎ),
with how much before it (めっちゃ, 死ぬほど; もう is no part of the name) and its sentence-final sounds (お腹空いた〜,
おなかすいたなぁ, お腹すいたんだけど), is a plan named as written, with the emoji and faces of the post (お腹すいちゃった🥺), at the
minute of the post whatever the part of the day (it is so now), 「推測」, an hour long. Nothing may follow it in its sentence
but what goes on from it (すきすぎて死ぬ is お腹すきすぎ, ぺこぺこで動けない is お腹ぺこぺこ, 、つらい); お腹すいて with more after it
is named by its sentence as written when that is short, twenty letters at most (お腹すいて眠れない). With a greeting it is one
plan (おはよう！お腹すいた). Another plan of the post comes first: 「お腹すいた。カップ麺食べる（テスト9）」, the owner's own test,
is カップ麺食べる, as it was (`tellsPlan` tells it last, and `plansIn` looks for every other plan first). None: what is not
(お腹すいてない, すかない, 空いてません), was (お腹すいてた, 昨日は…), unsure (かも), on a condition (お腹すいたら), asked
(みんなお腹すいた？), said of a time or of somebody (お腹すいた時, お腹すいた人, お腹すいたって言ってた), hung on more
(お腹すいたけど, のに, から), of another day (明日は…), and what is no hunger (腹立つ, はらはら, はらぺこあおむし). Nor in a post that
names an event with no word of now, as for every plan (ライブ楽しみ！お腹すいた). Not at the head of its sentence it tells
nothing: the real post 「やらなきゃな事してたよーーお腹すいちゃった🙂‍↕️おやすみー♡」 is its greeting alone, as before. Seen on the
real posts kept for the checks: nothing changed (twenty plans). The terms' risk (9) names it.

A slip, told as it happens, is a plan too (the owner asked for it, 2026-12-09, with a post 「傘忘れた」: 「忘れたなどの
うっかりの報告もイベントに入るようにして」; `slipped`, `SLIPS`, `SLIP` in `lib/extract.mjs`), as being hungry is: what was let slip goes on, and that is the plan (the
owner, the same day: 「忘れた状態が続くというのがポイント。電車に乗り遅れた。傘を持ってない状態が続くという予定になっている」:
without the umbrella, the train missed, for the length chosen in the settings). A part of a
sentence that ends in a slip (忘れた, 忘れてきた, 忘れちゃった, 忘れてしまいました, 忘れてもうた, 忘れ物した; 落とした, なくした,
失くした, 間違えた, 寝坊した, 寝坊, 寝過ごした, 乗り過ごした, 乗り遅れた (電車に乗り遅れた), 逃した (終電逃した), 遅刻した, 紛失した, こぼした, やらかした, ミスった,
うっかりしてた), with what it is of before it (傘忘れた, 鍵閉め忘れた, 家に財布忘れてきた, 何しに来たか忘れた) and its
sentence-final sounds (傘忘れたー, 傘忘れたんだけど), is a plan named as written, with the emoji and faces of the post
(さっき財布落とした😭 is 財布落とした😭), at the minute of the post whatever the part of the day (it is told now), 「推測」, an hour
long. さっき and 今朝 before it are no part of the name, and do not make it another day's (the sentence is kept for it:
`slippedSince`); the rest of its sentence after a comma (傘忘れた、最悪) or before one (どうしよう、財布落とした) neither. 忘れて,
落として and the like with more after it are named by the part as written when it is short, twenty letters at most
(傘忘れて濡れた). With a greeting it is one plan (おはよう！傘忘れた). Another plan of the post comes first, as with being
hungry (傘忘れた。コンビニで傘買う is コンビニで傘買う). The slips are listed by hand, as the foods are: adding more is the owner's
word. None: what did not happen or is wished (忘れてない, 忘れたい, 忘れないで, 忘れられない, 寝坊しないように, 遅刻しそう),
asked (傘忘れた？, 忘れ物ない？; a question inside it, 何しに来たか忘れた, is told, and so is どうしよう), of another day (昨日傘忘れた,
明日…), a habit (いつも), unsure (かも), on a condition (忘れたら), hung on more (忘れたけど, から), said of a time or of
somebody (忘れた頃に, 宿題忘れた人, 忘れたって言ってた), said to the reader (忘れてください), the loss of somebody (亡くした), or in
a post that names an event with no word of now, as for every plan (ライブのチケット忘れた). 寝坊した is still no greeting: it is
a slip. A post that tells what happened is a plan only when something may follow from it (the owner, the same day:
「このように過去の出来事でも、ある出来事により、何かアクションがあり得るという予定になってある。アイス食べたなどは終わっているので、
イベントには入らない。」): a slip is so (the umbrella is missing, the next train is waited for); what is only over is not
(アイス食べた, ケーキ食べちゃった, ラーメン食べてきた, 映画見た: none, as before).
Seen on the real posts kept for the checks: no post among them tells a slip, and nothing changed (twenty plans). The
terms' risk (9) names it.
What was meant, or why it slipped, before a slip is told with it (the owner asked for it, 2026-12-12, with a real post
「パン持ってこようと思ってたのに忘れた…😑」: 「これ、イベントに入るようにして。忘れたなどは、食べ物と同じく予定に入る」; it was none, as hung on
のに; `SLIP_BEFORE` in `lib/extract.mjs`). Joined to the slip by のに, けど, ので or から (パン持ってこようと思ってたのに忘れた,
買おうと思ってたけど忘れた, 急いでたから財布忘れた, 寝坊したから遅刻した), with a comma too (…のに、忘れた), it is no condition and no reason that hangs
the slip on more: the whole is named as written (パン持ってこようと思ってたのに忘れた😑), and when it is longer than thirty letters, by
what follows the joining word (…のに家に忘れてきた is 家に忘れてきた). A wish before it is told too (買いたかったのに財布忘れた). Still none:
the same words after the slip (忘れたけど大丈夫, 財布忘れたので取りに帰る), unsure or on a condition before it (もし…なら, かも), another day
(明日…, 昨日…). With it, dots at the end of a sentence (…, which tidy writes ..., and ‥) end it as a stop does, for every plan
(`plainly`): 傘忘れた…, お腹すいた…, ラーメン食べる…, うどん... were none before (a greeting kept them, おやすみ…, and still does). Seen
on the real posts kept for the checks: nothing changed (twenty plans).

The weather, told, is a plan too (the owner asked for it, 2026-12-10, with a post 「小雨降ってる」: 「また小雨降ってるなど、
天気の投稿もイベントに入れて。晴れだとか、雨ふりそうとかも。夜更けには雨は雪に変わるだろうなどの投稿も、イベントに入れること」;
`weather`, `WEATHER` in `lib/extract.mjs`). A sentence that is the weather, now or to come, is a plan named as written, with
the emoji and faces of the post: what falls (雨, 小雨, 大雨, 霧雨, 雪, 粉雪, みぞれ, 雹, 吹雪 …), alone or with falling,
beginning to fall, stopping, being heavy or lying (小雨降ってる, 雪降ってきた, 雨止んだ, 雨すごいね, 雪積もってる); the sky
(晴れ, 晴れてきた, 快晴, 青空, 曇り, 曇ってきた); thunder, fog, a rainbow, a typhoon, a storm, a strong wind; the weather good
or bad (いい天気, 天気悪い); one turning into another (雨は雪に変わるだろう); each also as it is said to come (雨ふりそう,
雪らしい, 雨みたい, だろう, でしょう, 雪の予報). Where and how may stand before it, kept in the name (外は雨, こっちは雪,
急に雨降ってきた, しとしと雨), and its sentence-final sounds after it (雨降ってるんだけど, 晴れだー); the days and the words of
now are no part of the name (今日も雨 is 雨, まだ雨降ってる is 雨降ってる), and さっきから before it says it goes on (it is told,
as a slip told a little after it is). Its time: the minute of the post, not before the part of the day named, as for any
plan with no time (朝から雨 at 10:01 is 10:01; 夜から雪の予報 is 19:00; 夜更けには雨は雪に変わるだろう is 23:00, the late night:
above); 「推測」, an hour long. Of another day, that day, with no time (明日は雨). With a greeting it is one plan (おはよう！雨降ってる);
another plan of the post comes first, as with being hungry (雨。カップ麺食べる is カップ麺食べる). The words are listed by hand,
as the foods are; adding more is the owner's word. None: what was (雨だった, 雨降ってた, 昨日は雨), is not (降ってない, 晴れない),
is wished (晴れてほしい, 晴れますように), unsure (雨かも), on a condition (雨なら, 晴れたら), asked (雨降ってる？), hung on more
(雨だけど, 雨だから), said of something (雨の日, 雨女, 晴れ舞台, 気分が晴れた, 雨宮さん), a habit (いつも, 毎日), a place not
listed before it (東京は雨: an empty answer is better than a wrong one), a word in kana that is something else too (あめ, ゆき),
a tag alone (#雨), or in a post that names an event with no word of now, as for every plan (ライブの日、雨降りそう). The weather
is read from the words alone: no weather service is asked, and the real weather is not known (the terms' risk (9) says so).
Seen on the real posts kept for the checks: none of them names the weather, and nothing changed (twenty plans).

What goes on now, said so, is a plan too (the owner asked for it, 2026-12-12, with a real post 「ねこに進化なう🐱」: 「これも予定に
入るようにして。 なう など現在から未来が見える内容は予定に入れること」; `goingOn`, `NAU`, `ON_ENDS` in `lib/extract.mjs`). It is so now,
and goes on from now, as being hungry does:

- なう (ナウ) at the end of a sentence, after anything (ねこに進化なう, 渋谷なう, おうちなう, 帰宅中なう; です, だよ and the like after it), is a
  plan named as written. A verb that ends in なう is none (`NAU_VERB`: かなう, おこなう, ともなう, うしなう, になう, そこなう, つぐなう, いざなう,
  あきなう, まかなう, in kanji too: 夢がかなう), and so is now in Latin letters: at a sentence's end it cannot be told from the w of a
  laugh, which goes (渋谷now was read as 渋谷no).
- A doing of the list (`DONE`, but for 開店, 営業, 出店 and 参加, which are a shop's or an event's; and 運転, 待機, 通勤, 通学, 充電, 電話,
  授業, 講義, 試験, 遠征) with 中, してる, してます or やってる after it (移動中, 作業中🔥, 電車移動中です, 撮影中, ゲームしてる), and the bath
  (お風呂入ってる), is a plan named as written; so is a verb of the list (`WHAT_ONE`, `WHAT_FIVE`, but for 行く) said as going on, with
  what is done before it (ラーメン食べてる, YouTube見てる, 映画観てる, 会場向かってる, 友達と遊んでる; 見てる alone is none, as 見る alone is).
- At the minute of the post whatever the part of the day, 「推測」, as long as the length chosen in the settings, as being hungry. 今,
  いま, ただいま, 現在 before it and those it is said to (みんな、) are no part of the name; a name of more than thirty letters is the part
  after its last comma. With a greeting it is one plan (おはよう！電車移動中); in a post that names an event it is told, as a lesson is
  (ライブ楽しみ！会場向かってる). A shop and a lesson keep their names, as before (スタバなう is スタバ, レッスンなう is レッスン, ドトールで作業中
  is ドトール).
- None: what is offered or sold (募集中, 発売中, 販売中, 受付中, 公開中, 開催中, 営業中: not in the list), a state that is no doing
  (ダイエット中, 入院中, 片思い中), what is not or was (作業してない, 作業してた, 作業中でした), asked, a habit or what is always so (毎日, 最近,
  いつも, 全部, ちゃんと: リプ返全部見てる), unsure (かも), on a condition (暇なら渋谷なう), hung on more (作業してるけど眠い), said of somebody
  (勉強してる人), another day (明日は撮影中, 昨日渋谷なう), なう alone (今なう).
- Eating and watching now were none before (ラーメン食べてる, もぐもぐ食べてる, TikTok見てます): they are plans since. The lists are kept by
  hand, as the foods are: adding more is the owner's word. Seen on the real posts kept for the checks (315 posts): that post, read once
  from vxTwitter that day (FxTwitter answered nothing), is ねこに進化なう🐱 at 14:05, the minute of the post; one greeting with a plan
  lost its ！！ (おはよ> ̫ <♪♪レッスン向かってる！！ is おはよ> ̫ <♪♪レッスン向かってる, as a greeting and a plan as one are named); nothing
  else changed. The terms' risk (9) names it.

What is worn, and how the hair is, told, is a plan too (the owner asked for it, 2026-12-12: 「髪型、ポニーテールやツインテール、ちょんまげ、
ボブなども予定に入るようにして 服装も、コーデ、ワンピース、ジーンズ、セーター、手編みのセーター、パジャマ、スウェット、クロックス、マーチン靴など
着てますとか、コーデにしましたとか、過去だけど、身につけているものは未来も続くので予定に入れて」, 「前髪切ったも入れて」; `wearing`, `WEAR_HAIR`,
`WEAR_CLOTHES`, `WEAR_HOW` in `lib/extract.mjs`). What is worn goes on from now, even when it is said as done:

- A sentence that names a hairstyle or a thing worn (listed by hand, as the foods are: ポニーテール, ツインテール, ちょんまげ, ボブ, お団子,
  三つ編み, 巻き髪, 黒髪 …; コーデ, ワンピース, ジーンズ, セーター, パジャマ, スウェット, パーカー, 制服, 浴衣, 着物, 衣装, コート, ブーツ,
  クロックス, マーチン靴, メガネ, カチューシャ …), alone or with its being worn or done (着てる, 着てます, 着ました, 着てきた, 履いてる,
  被ってる, つけてる, してる, にした, にしました, 結んだ, 切った, 切りすぎた, 染めた, なう, 中, です, だよ, はこちら), is a plan named as written,
  with the emoji and faces of the post (ツインテール🎀, 手編みのセーター着てます🧶, 前髪切った), at the minute of the post whatever the part
  of the day, 「推測」, as long as the length chosen in the settings, as being hungry.
- What it is before it is a part of the name (手編みの, 黒の, 白い, もこもこ, 新しい; a kind in katakana: ニット, ロング, ミニ, デニム, ダウン,
  サンタ, ハイ: ニットワンピース, ハイヒール); any word before コーデ (サンタコーデ, 冬コーデ, 双子コーデ). Another katakana word before it is
  another word (`WEAR_KIND` and the item's lookbehind: ユニット, アドレス, テニスコート, ハンディキャップ, スーパーマーケット are none). Some words
  say nothing alone and are read only with their doing (`WEAR_NEEDS`: 髪, 前髪, 靴, ツイン, ストレート, ウルフ, パーマ, メッシュ, 衣装, 帽子:
  前髪切った, 髪染めました, 新しい靴履いてる).
- 今日は, みんな、 before it are no part of the name, and さっき or 今朝 before it say it was just done (it is told: `wearingSince`); 今日のコーデ
  is コーデ, as the day is taken out of every plan. With a greeting it is one plan (おはよう！ポニーテール); in a post that names an event it is
  told (it is now).
- None: wished (ポニーテールにしたい), asked (似合う？), not (着てない), was (でした, だった), on a condition or a reason (寒いからコート着た),
  maybe (ボブにしようかな), a habit (いつも, 毎日), said to the reader (ツインテールにしてね), another day (明日はツインテール), said of it or of
  somebody (ポニーテール好き, ポニーテールの子, 妹がツインテール, ワンピース買った, パジャマパーティー, ワンピース最新話), a tag alone (#今日のコーデ).
- Seen on the real posts kept for the checks (335 posts): one more plan, 「…今日はばあばのお着物を着てるよ👘♡」 is ばあばのお着物を着てるよ at the
  minute of the post (with the post's first emoji, as one plan of a post has them); nothing else changed. Adding words to the lists is the
  owner's word. The terms' risk (9) names it: a word not listed is not read, and the same word meaning something else (ワンピース the comic,
  ボブ a name) or a thing no longer worn may be read as a plan.

A long sentence is named short, attending is named by what is attended, and a post of many words tells a plan by its first sentence (the
owner, 2026-12-13, with two real posts: 「G20サミットに出席するため、高市総理は、雨の降る羽田空港を発ち、米国マイアミへと向かいます。」, a plan named by
that whole sentence: 「コンパクトに題目に入るように これなら マイアミへと向かいます。 くらいでいい」; and a long post that began 「これより、米国を訪問し、
G20マイアミ・サミットに出席してまいります。」, which told nothing: 「この内容も予定に入るようにして G20マイアミ・サミット くらいで土地名と出席内容が
わかるところ切り出すだけでいい」; `lastPart`, `attending`, `ATTEND`, `SETTING_OUT` in `lib/extract.mjs`):

- A plan of doing whose sentence is longer than thirty letters is named by its last part, after its last comma, when that part says what is
  done or where to (two letters at least before its verb): 米国マイアミへと向かいます. A last part that is the verb alone (…を買って、食べる)
  takes the parts before it while they are thirty letters at most, else the whole sentence is the name, as before. A sentence of thirty
  letters or fewer is named whole, as before (駅前で友達と待ち合わせて、ラーメン食べに行く). The other kinds of plan keep their own ways.
  Seen: the owner's wish was マイアミへと向かいます; the name is 米国マイアミへと向かいます, the country kept (no list of countries is kept here).
- Attending is a plan (…に出席します, 出席する, 出席してきます, 出席してまいります, 出席いたします, 出席する予定です), named by what is attended, cut out
  (G20マイアミ・サミット, 首脳会談, 友人の結婚式); a place visited on the way (米国を訪問し、) is no part of the name. At the minute of the post, 「推測」,
  as long as the length chosen; another day (明日、首脳会談に出席します) has no time, as for any plan. None: over (出席した), not done, wished,
  asked, on a condition, said to the reader (ご出席ください), another day gone by, and a purpose (サミットに出席するため、…: the sentence must
  end in attending; such a sentence is read as before, by its own verb). 出席 alone; 参加 is named as written, as before, and other words
  for attending (参列, 列席, 訪問 alone) are the owner's word.
- A post of many words (more than 120 letters) tells a plan only by its first sentence (up to its first 。, ! or ?), and only when that
  begins with setting out now: これより, これから, 今から, いまから (これからも is none). What follows it is not read for a plan, and its
  notices of a change, its OPEN / START still keep the whole post from telling one. The sentence is read as any plan is (attending, doing,
  …), and its name carries the emoji of its own line. これより is a word of now beside これから (`NOW`, `FILLER`).
- Seen on the real posts kept for the checks (360 posts, with twenty of that account's as vxTwitter gave them that day): that post is
  G20マイアミ・サミット at 19:22, the minute of the post; nothing else changed. The first post, read from the owner's picture (the account was
  not read here), is 米国マイアミへと向かいます at 18:10. The terms' risk (9) names it: a word that matters may be left out of a name, and a
  plan written after a long post's first sentence is not read.

The names of entertainers are no plan (the owner, 2026-12-03: 「サンドウィッチマンや、バナナマン、ドーナツ•ピーナツ、など、
芸能人や芸人の名前、コンビ名は、予定に入れないこと。」; `PEOPLE`, `masked` in `lib/extract.mjs`). Before, a name was read
as what it looks like: 「3時のヒロイン」 was 「ヒロイン」 at 15:00, 「19時〜 ドーナツ・ピーナツ」 a plan by that name,
「ドーナツ🍩ピーナツ」 「ドーナツ🍩」 (a food), 「おはようバナナマン」 a greeting by that name. The names are listed by
hand, as the foods are: the owner's three, comedians, duos and trios whose names hold a food, a time or a number, the
best known duos and trios, and a few by themselves (タモリ, マツコ). Names that are common words too (コットン, ピース,
ニューヨーク, 見取り図, ミキ, ナイツ, 和牛) are not listed: a plan of those words would be lost. While plans are read,
each listed name is one sign of Unicode's private area, which is no letter (`masked`): nothing is read inside it, and
a name alone, or beside a time, is no plan; after a greeting it is no part of the greeting's name (おはようバナナマン is
おはよう; a greeting's own sounds stay as written, in katakana too: おはようッ, おやすみンゴ). A plan that names one as what
is done keeps it, written back (`back`): サンドウィッチマンのライブ行ってきます, バナナマン見る (a name counts as a word
before a verb, as a katakana word does). A name in a longer word is no name (バナナマンゴー, チョコプラネタリウム). An
announcement is read as before: the names are signs for the plans only. Adding a name is the owner's word too. The
terms' risk (9) says that a name not listed may still be read as a plan, and a plan with a listed name's word may be
lost.

Do not widen this without asking: any other noun alone with no time (歯医者, 映画) is no plan, and the
lists of words are not every verb (する, ある, なる, 思う): every post would become an event. Seen on the real
posts of two accounts kept for the checks (96 posts): two plans (「今からちょっとだけ配信する」: since
2026-12-03 「ちょっとだけ配信」 at the minute of the post; and a post with 「レッスン！がんばる〜！」 in it: レッスン
at the minute of the post, since the lessons, the same day); with the greetings and an emoji as the end of a
sentence, twenty-one (sixteen of them greetings: おはよう, おはよう〜, おはようー, おやすみなさい, おやすみー; and
レッスン, お弁当2個食べる); nineteen since a greeting and a plan of the same minute are one. The replies added
none: no post among them names one; nor did the snacks, dishes and drinks. With the emoji, the same nineteen,
each with the emoji of its post (おはよう☀️🔥, ちょっとだけ配信😸; おやすみなさい✩.ᐟ˖⁺‧₊˚☪︎ has none). The faces
changed nothing there: none of them has a face in brackets. Coming to eat added one, twenty since:
「茶室終わりにとろろご飯食べにきた🍚美味しい😽😽」 is 茶室終わりにとろろご飯食べにきた🍚😽 at the minute of the post. The names of
entertainers changed nothing there.

## Events are read here

`lib/extract.mjs` reads the events from the posts' words, with no outside service. Any kind of account
and event is read (idols, singers, actors, comedians, writers; concerts, plays, talks, signings,
exhibitions): do not narrow it to one genre. Whatever comes from a post or an account's name is shown as
text (`textContent`), and only `https:` links are followed.

The prefecture of a place is told from lists kept here (`lib/places.mjs`, `lib/towns.mjs`: the
cities of Japan, the wards of Tokyo, places known by a name of their own), written by hand; no outside
service is asked where a place is. An empty answer is better than a wrong one. The reader can choose the
prefecture by hand in the editing. On the screen a prefecture is shown without 都, 府 or 県 (東京, 神奈川;
北海道 as it is; in English by its English name): the owner's choice (2026-11-30). It is kept whole in
what is stored and in the place sent to a calendar.

Every file in `lib/` is the same file as in the app (`src/lib/`), letter for letter, and so are their
tests (but for where the files are): see "The page is its app's code" above.

## Three languages, two calendars

Every word the app shows is in `lib/i18n.mjs`, in Japanese, in English and in French (French since the owner's
word, 2026-12-12: 「フランス語も対応させて　日本語、英語、フランス語の３つにして」); `test/i18n.test.mjs` holds the three
to the same words. A word added to the screens is added in the three languages.

French is the same app in French, nothing more and nothing less:

- The reader chooses it in 「言語」 beside 日本語 and English (`LANGS` in `lib/i18n.mjs`), on the first screen too:
  the three in one line, each named in its own words whatever the language in use (日本語, English, Français).
- The screens' words (`WORDS.fr`; the singular for none and one, `pluriel`: 0 événement), the kinds of events
  (`KINDS_FR`), and the prefectures by their names in Latin letters, as in English (Tokyo). Google Calendar is
  called by its French name, « Google Agenda ». The app's name is EventX, as in English (Event Book until 2026-12-21). French writes a
  no-break space before « : ; ? ! » and inside « », in the screens' words and in the terms alike.
- A date as French writes it (`writer` in `lib/dates.mjs`): sam. 5 déc., samedi 1er décembre 2026, Décembre 2026,
  the days of a week from lun. or dim. as the reader chose; the clock of 24 hours (a Japanese notice's 25:00 is
  01:00 (+1), as it is 1:00 AM (+1) in English); a length as 1 h 30. The month's title is a little smaller in
  French (16 dots: `html:lang(fr)` in `index.html`), so that « Septembre 2026 » stands on one line beside
  « Aujourd'hui » on a phone 375 dots wide.
- The holidays' names (`FR` in `lib/holidays.mjs`, with a short one for a calendar's day: Nouvel An, Noël; a
  holiday kept on another day is « (reporté) »), and what a calendar's description says (`LABELS.fr` in
  `lib/calendar.mjs`: Avec, Ouverture, Début, Estimation, Fin).
- The terms, the privacy policy, the page "Application" and the licences (`app/legal.mjs`, `fr`), the same
  sections, paragraphs and lists as the other two, and each passage of the page's own (WEB_WORDS) in French too.
  A name of the screens they quote is the screens' own (« Masquer cet événement », « Heure lue sur une image »,
  « Changement », « Estimation », « Rechercher »). The terms say that they are written in Japanese, with an
  English and a French translation, and that the Japanese prevails (14, in the three languages).
- Only the app's own words change. What a post says is read as before (`lib/extract.mjs`): French posts are not
  read for events, and the names of events, places and memos stay as the posts wrote them.

The owner's wording (2026-12-01), in the three languages, in the app and the page and their terms (in French:
« conservé sur cet appareil », nothing of a server or of sending, « n'assume aucune responsabilité, de quelque
nature que ce soit »):

- Where things are kept is said plainly and no more: 「この端末に保存されます」 ("kept on this device").
  The app does not say 「どこにも送信されません」 or 「サーバーには送りません」 ("sent nowhere", "not
  sent to a server"), nor words to that effect. (That there is no server is still the rule above: it is
  only not said to the reader as a promise.)
- The disclaimer of the terms (`app/legal.mjs`, 10) says that the developer bears no responsibility
  whatsoever for anything (「開発者は、本アプリに関して、いかなることに対しても、一切の責任を負いま
  せん。」: said once, the owner's last word on it, 2026-12-01). Do not soften it, or add exceptions,
  without asking.
- The terms follow the order of X's own Terms of Service (the owner's model; the version effective
  2026-10-09 was read): who may use the app, privacy, the content, using it, the risks and the
  disclaimer, general. Their words are the app's own, not X's. The risks are named one by one (9), and
  of every one of them, as of anything else, the terms say that no responsibility is borne: a risk that
  comes with a new feature is added to that list. Among them, at the owner's word (2026-12-01): changes,
  fixes and updates of the app, bugs and behaviour the developer did not intend, cyberattacks, and leaks
  of personal information; and the user holds the developer responsible for nothing whatsoever to do
  with the app (10). The privacy policy says the same of a leak (its 10) and points to the terms.
- The page that tells how the app works is called 「アプリ」 ("App"), and the button that writes the
  calendar file 「カレンダー書き出し（.ics）」 ("Calendar export (.ics)").
- The button that leaves a form with nothing kept (an event being corrected or written in, a
  favourite's name) says 「戻る」 ("Back"), not 「やめる」. The button at the top that adds an account
  says 「@追加」 ("@ Add"), not 「＋ 追加」: a plus did not say what is added (the owner, 2026-12-01).
- The setting that chooses between Japanese, English and French is called 「言語」 ("Language", « Langue »), not
  「ことば」, in the settings and wherever the terms and the notes name it (the owner, 2026-12-01).
- The button that brings back an event put away (in the list of events changed by hand) says 「表示する」 ("Show"), not
  「また表示する」 (the owner, 2026-12-01).
- The screens use the words anybody uses, not a show's (the owner, 2026-12-02: 「開演と書かなくていい。
  開始として、時刻設定では、開始時刻、終了時刻とかいて。会場ではなく、場所でいい。一般的な表現を用いた
  利用にして」): the app is used for any plan, a morning's run as well as a concert. An event's time said
  「開始」 ("Start") under it, not 「開演」 (since 2026-12-06 it says nothing: see "The end stands under the start"); the fields are 「開始時刻」 and 「終了時刻」 ("Start time",
  "End time"), and 「場所」 ("Place"), not 「会場」 ("Venue"); the numbers on today's screen count
  「予定」 and 「場所」, not 「公演」 and 「会場」; a calendar's description says 「アカウント：」, 「開始」,
  「終了」. What a post itself says stays as the post says it (the memo, 「出番」), and the time the doors
  open keeps its own word (「開場」, 「開場時刻」): it is a show's own matter. Do not put the show's words
  back on the screens.
 Japanese is the first language. The calendar is the reader's choice, not the language's (the owner,
2026-12-01): weeks begin on Monday and Japan's holidays are marked until the reader chooses otherwise in
the settings (Monday or Sunday; Japan, the United States, none: `lib/dates.mjs`). There is no "auto"
among the choices, and the three choices of holidays stand in one line; what was kept as 'auto' before
reads as Monday and Japan. The words, the order of a date and the clock (AM and PM in English; 24 hours in Japanese and
in French) follow the language. The terms and the
privacy policy (`app/legal.mjs`) are in the three languages too. They are the app's text, word for word; the
few passages that are true of the app and not of a web page (where the data is kept, what erases it,
reminders, the licences) are said for the page in `app/web.mjs` (WEB_WORDS), each in the three languages.
`test/web.test.mjs` holds that every such passage is still found in the app's text: when the app's terms
change, bring `legal.mjs` over and run the tests. The owner's words on responsibility are not among them
and are not to be touched there.

## Before a change is pushed

`node --test test/*.test.mjs`, and `node test/e2e/run.cjs` and `node test/e2e/web.cjs` when a screen or
one of the page's own files changed (they need Playwright; the readers are stood in for, so they ask
nobody). A change to what is read from a post's words comes with a post written for the test in
`test/extract.test.mjs`. What could only be seen on a phone is said so in the README
("確かめたこと・まだのこと"), not passed off as seen.
