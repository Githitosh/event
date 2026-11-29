# For anyone changing this repository (people and coding agents)

## X is read through its official APIs only

- `lib/xapi.mjs`: `https://api.x.com/2` with the secret `X_BEARER_TOKEN` (billed by X for what it returns).
- `lib/oembed.mjs`: `https://publish.x.com/oembed` (X's embed API: free, no key), for posts sent by their links.

Never add another way to read X: no FxTwitter, vxTwitter, FixupX, Nitter, `syndication.twitter.com`,
`cdn.syndication.twimg.com`, no reading of x.com's pages, no private or reverse-engineered endpoint. Not
as a fallback either, and not because it works or is free. What the official APIs do not give is left out
and said to be unsupported. There are no search suggestions (no official endpoint for them).

## The page asks nobody else

`index.html` loads no script, font, picture or data from another site: only this repository's own files
in `data/`. Accounts' pictures are drawn from their names, not fetched from X.

## Reads are billed

- No `expansions` (X bills the objects they return). Accounts are looked up once, when registered.
- Announcements are searched for (`/2/tweets/search/recent` with the accounts and the words of
  `config.json` "x.keywords"); whole timelines are never read.
- `config.json` "x.monthlyPosts" is the owner's limit for a month. Do not raise it or work around it.
- Requests are taken from the owner's issues only (others' wait for the label `ok`).

## Before a change is pushed

`node --test test/*.test.mjs`. A change to what is read from a post's words (`lib/extract.mjs`) comes
with a post written for the test in `test/extract.test.mjs`.
