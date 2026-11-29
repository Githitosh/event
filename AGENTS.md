# For anyone changing this repository (people and coding agents)

## How X is read: the owner's decision

The owner decided (2026-11-29) that an account somebody named is read through FxTwitter, and through
vxTwitter when FxTwitter does not answer: for a named account they answer what X itself shows.
`lib/readers.mjs` is the only place that asks them.

- Only these two hosts: `api.fxtwitter.com` and `api.vxtwitter.com`. Adding another reader, or another
  outside service of any kind, is the owner's decision, not a coding agent's: ask first.
- Only accounts somebody named are read. Nothing is searched; there are no search suggestions.
- Gently: two reads at a time, half a second apart; a reader that says "too many" rests ten minutes; an
  account read within half an hour is not read again by itself. Do not make it faster.
- What cannot be read is said to be unread and what was read before stays. Nothing is made up.

## The page asks nobody else

`index.html` loads no script, font, picture or data from another site. Its Content-Security-Policy
allows connections to the two readers only: when a host is added, it is added there too, on purpose.
Accounts' pictures are drawn from their names, not fetched from X. The favourites (a hundred at most)
live in the visitor's browser (localStorage) and nowhere else; there is no server.

## Events are read here

`lib/extract.mjs` reads the events from the posts' words, with no outside service. Any kind of account
and event is read (idols, singers, actors, comedians, writers; concerts, plays, talks, signings,
exhibitions): do not narrow it to one genre. Whatever comes from a
post or an account's name is shown as text (`textContent`), and only `https:` links are followed.

## Before a change is pushed

`node --test test/*.test.mjs`. A change to what is read from a post's words comes with a post written
for the test in `test/extract.test.mjs`.
