# For anyone changing this repository (people and coding agents)

## How X is read: the owner's decision

The owner decided (2026-11-29) that an account somebody named is read through FxTwitter, and through
vxTwitter when FxTwitter does not answer: for a named account they answer what X itself shows.
`lib/readers.mjs` is the only place that asks them.

- Only these two hosts read posts: `api.fxtwitter.com` and `api.vxtwitter.com`. Adding another reader,
  or another outside service of any kind, is the owner's decision, not a coding agent's: ask first.
- The owner also decided (2026-11-29) that the pictures attached to the posts are loaded, from X's own
  picture host `pbs.twimg.com`, by the visitor's browser: many announcements have their day and place
  only in the picture. Only pictures of posts (`https://pbs.twimg.com/media/…`), never profile pictures.
- Only accounts somebody named are read. Nothing is searched; there are no search suggestions.
- Gently: two reads at a time, half a second apart; a reader that says "too many" rests ten minutes; an
  account read within half an hour is not read again by itself. Do not make it faster.
- What cannot be read is said to be unread and what was read before stays. Nothing is made up.

## The page asks nobody else

`index.html` loads no script, font or data from another site, and shows no picture from another site:
the posts' pictures are fetched only to have their letters read. Its Content-Security-Policy allows the
two readers and the picture host only (the picture host for fetching, not for showing): when a host is
added, it is added there too, on purpose. Accounts' pictures are drawn from their names, not fetched from X.

The page asks its own site, and only its own site, whether it has been published anew (the time in
Last-Modified of its own address), and then loads itself again at a quiet moment: it stays open on a
phone for days, and pulling it down reads the accounts instead of asking the browser for the page.

The letters in a picture are read on the visitor's device by the engine kept in this repository
(`vendor/tesseract`: tesseract.js, its WebAssembly core and the Japanese data). A picture is never sent
to an outside service to be read. Pictures are read sparingly (`lib/merge.mjs` picturePosts: only posts
that name no day in words and either talk about an event or say next to nothing; ten posts for an
account, the owner's number; each once; always, with no switch: the owner's choice) and what is read off a picture is kept
only with a time or a place beside the day, marked as read from a picture. The favourites (a hundred at most)
live in the visitor's browser (localStorage) and nowhere else; there is no server.

## Google Calendar

An opened event has a link that opens Google Calendar with the event filled in (`lib/calendar.mjs`,
the link Google's own guide gives). The owner chose this link over the Calendar API (2026-11-29): the
page loads no script of Google's and asks Google nothing. Do not add the API or a sign-in without asking.

## An event on the page: the owner's choices (2026-11-30)

Each event has a box of its own: its day as the heading, with the link to the post on X beside the day
(the owner asked for it there, a line above the row), and under it the row, which says what, when, where
and who. Opened, an event shows its memo, the link to Google Calendar and the editing, and nothing else:
what the row says is not said again, and the post's picture is not shown. The memo starts as the whole words of the post
(`wholeText` in `lib/extract.mjs`, `memoOf` in `lib/merge.mjs`) and, for an event read from a picture,
the words read off the picture under them. It can be rewritten by hand like the name or the day, and
travels to Google Calendar at the top of the event's description (`lib/calendar.mjs` cuts a memo too
long for a link's address, and says so). When the name, day, times or place are corrected by hand, the
same words in the memo are corrected with them (`lib/memo.mjs`): the row and the memo must not say
different things. It goes one way only (the owner's choice): the memo rewritten changes the memo alone,
leaves the row as it was read and does not mark the row as corrected. Only what was really changed is
kept as a correction. What was corrected and what was put away are taken back apart (the owner's
choice): a correction made before an event was put away stays under it.

## The calendar: the owner's choice (2026-12-01)

The month as a calendar stands where the weekend's screen stood. It is the calendar of the page's app
([Githitosh/app_event](https://github.com/Githitosh/app_event), `src/app/views.mjs` calendar), to be
kept in step with it: weeks from Monday, on each day the number of its events, a day touched shows its
events under the month. The public holidays (Japan's) are worked out on the device from the rules of
the law (`lib/holidays.mjs`, the app's own file, with its test): no holiday service and no calendar
service is asked. A link to `#/weekend` kept from before opens the calendar.

## Events are read here

`lib/extract.mjs` reads the events from the posts' words, with no outside service. Any kind of account
and event is read (idols, singers, actors, comedians, writers; concerts, plays, talks, signings,
exhibitions): do not narrow it to one genre. Whatever comes from a
post or an account's name is shown as text (`textContent`), and only `https:` links are followed.

The prefecture of a place is told from lists kept here (`lib/places.mjs`, `lib/towns.mjs`: the cities of
Japan, the wards of Tokyo, places known by a name of their own), written by hand; no outside service is
asked where a place is. An empty answer is better than a wrong one: a name that is also a family name, a
common word or a place elsewhere is known only with 市 after it, or not at all. The wide list only says
where a place already found is (`prefOfPlace`); what is taken for a place in a sentence stays with the
short list of districts (`prefOf`). The reader can choose the prefecture by hand in the editing.
On the page a prefecture is shown without 都, 府 or 県 (東京, 神奈川; 北海道 as it is): the owner's choice
(2026-11-30). It is kept whole in what is stored and in the place sent to Google Calendar.

## Before a change is pushed

`node --test test/*.test.mjs`. A change to what is read from a post's words comes with a post written
for the test in `test/extract.test.mjs`.
