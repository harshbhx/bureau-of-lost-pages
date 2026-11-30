<div align="center">

# 📮 Bureau of Lost Pages

**A pocket post office for links that went astray.**

**Live: [404.byharsh.cv](https://404.byharsh.cv)** · broken link to try: [/prcing](https://404.byharsh.cv/prcing)

[![Live](https://img.shields.io/badge/live-404.byharsh.cv-d6336c?style=for-the-badge)](https://404.byharsh.cv/prcing)
[![haX.baby 404](https://img.shields.io/badge/haX.baby-404%20Hackathon-f4a261?style=for-the-badge)](https://hax.baby/hack404)
[![World](https://img.shields.io/badge/world-Cute-ffb4c8?style=for-the-badge)](#the-story)

[![ci](https://github.com/harshbhx/bureau-of-lost-pages/actions/workflows/ci.yml/badge.svg)](https://github.com/harshbhx/bureau-of-lost-pages/actions/workflows/ci.yml)
[![deploy](https://github.com/harshbhx/bureau-of-lost-pages/actions/workflows/deploy.yml/badge.svg)](https://github.com/harshbhx/bureau-of-lost-pages/actions/workflows/deploy.yml)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%C2%B7%20D1%20%C2%B7%20Durable%20Objects-f38020?logo=cloudflare&logoColor=white)
![No framework](https://img.shields.io/badge/framework-none-2a9d8f)
![a11y](https://img.shields.io/badge/axe-0%20violations-264653)
![PageSpeed performance](https://img.shields.io/badge/PageSpeed%20performance-100-0cce6b?logo=lighthouse&logoColor=white)
![PageSpeed accessibility](https://img.shields.io/badge/PageSpeed%20accessibility-100-0cce6b?logo=lighthouse&logoColor=white)
![Best practices](https://img.shields.io/badge/best%20practices-96-0cce6b?logo=lighthouse&logoColor=white)
![License](https://img.shields.io/github/license/harshbhx/bureau-of-lost-pages)

<img src="docs/media/demo.gif" alt="Typing /prcing: ring the bell, put the missing i back, lift the flap, deliver. The page lands on Postage rates." width="720">

<sub>The whole game in ten seconds: ring the bell, put the letter back, lift the flap, get delivered.</sub>

</div>

**Our entry for the [haX.baby 404 Hackathon](https://hax.baby/hack404), in the *Cute* world: *The Pocket Post Office*.**

When you type an address that doesn't exist, your letter comes back to the counter. Mothball, a very small postal moth, reads the pencilled address with you, finds the letter that fell out, and lets you put it back. He stamps it **FORWARDED**, you lift the flap, and the page that moved has left you a note.

![An airmail envelope addressed to /prcing with a dashed slot for the missing i, stamped FORWARDED, next to Mothball the postal moth at the counter](public/assets/img/og.png)

- **Live:** https://404.byharsh.cv · try [/prcing](https://404.byharsh.cv/prcing) (also served at https://404.harshbhx.cv)
- **A broken link to try:** `/prcing` (also `/abuot`, `/contactt`, `/blog/moth-cair`, `/pr`, `/this-does-not-exist`)
- Every unknown path returns **HTTP 404** with the post office, including `/404`, `/404.html` and deep paths.
- **The front door:** [the landing page](https://404.byharsh.cv/) tells the whole story with the demo, every feature, the stack and all the links, and [the sitemap](https://404.byharsh.cv/sitemap) lists the 29 pages floor by floor.

---

## The story

**World:** *Cute*, the Pocket Post Office. **The lost destination** is the page you meant to reach: the URL is the address on an envelope, a 404 is that letter coming back to the counter marked *return to sender*, and Mothball's job is to put the missing letter back so it can be delivered. **How we built it:** one Cloudflare Worker in front of static files (no framework), with the same address guesser running on the edge and in the browser, plus D1, a Durable Object and Email Workers for the parts that are shared between visitors.

The brief asked for "a tiny postal worker with a letter addressed to a page that moved". Most broken links aren't mysteries: a letter fell out (`/prcing`), two swapped (`/abuot`), one key was pressed twice (`/contactt`). So in our post office, **the URL is the address on an envelope**, and fixing it is the game.

1. **You arrive.** The sign says, in plain words, what happened. If the guesser is confident, a line under it already says *Looking for Postage rates? Go to /pricing*. Home, Back, every page and search are visible before you touch anything. Someone who skips all of it still knows where to go.
2. **You ring for Mothball.** He reads your address out loud (in the bubble, and with his voice if you turn it on).
3. **Letter tiles.** The missing letter waits in a dashed slot; the extra one wiggles; swapped letters glow. Tap them, or **Fix it all**.
4. **The stamp lands.** FORWARDED, TRY THESE, or RETURN TO SENDER, on a scalloped stamp in strawberry ink.
5. **Lift the flap.** Inside is a forwarding note written by the page itself, with **Deliver me there →**.
6. **Arrive.** The page you land on says *Delivered by Mothball*.

**A post office for the whole world.** The counter isn't one visitor's page; it's a real place everyone is standing in at once:

- **The sorting wall.** Whenever someone, anywhere, lands on a missing page here, a small envelope drops into a pigeonhole behind Mothball for everyone at the counter to see: *Just in: a letter from Germany, sorted in Frankfurt. 37 letters came back today.* (Country and Cloudflare office only, never the address.)
- **The Dead Letter Office, a 404 museum.** Near misses hang in [a museum](https://404.byharsh.cv/dead-letters), framed, numbered and labelled by the curator: *Exhibit No. 0012, /abuot: the "u" and "o" swapped places. Forwarded to /about. Seen 7 times, first sorted in Mumbai.* When Mothball forwards your letter, the note adds a P.S.: *your letter now hangs in the Dead Letter Office as Exhibit No. 0012.*
- **A real letterbox.** Email the Bureau with a lost address as the subject and Mothball writes back by email with a returned letter, a forwarding link and a letter number (Cloudflare Email Routing → the same Worker, the same guesser). See `docs/MAIL.md`.
- **The engine room.** [Every machine behind the counter](https://404.byharsh.cv/engine-room), each one showing what it is doing for you right now: which data centre sorted your request, how many people are at the counter, what is in the filing cabinets, when the night cleaner last came.
- **Your lost address, issued as a stamp.** Every lost address is printed as its own commemorative postage stamp (colours picked from the address, Mothball in the middle, where it was forwarded), shown beside the 404. *Keep this stamp* saves it as a PNG, or shares it on a phone.
- **The address bar fixes itself.** As you put letters back, Mothball corrects the address in the browser's own address bar, letter by letter, and the tab title changes to *Forwarded · /pricing*.
- **Print it** and the counter comes out as a letter you could post.
- **The 404 itself is franked.** A giant 404 with a postal cancellation mark postmarked by the Cloudflare office that served you, a rubber RETURN TO SENDER stamp, and your envelope dropping out of the mail slot.

Around the counter:

- **The Dead Letter Jar, live.** Every letter the internet dropped or added by mistake tonight, worldwide. Your fixed letter flies in, and you see how many other lost visitors are at the counter right now and their letters dropping in as they fix them (a Durable Object holding WebSockets). Only single letters ever travel or get stored, so nothing in it can be rude or private.
- **Postcards for the next lost visitor:** a guestbook that is filtered, rate-limited and reviewed before a postcard goes public.
- **Your stamp album:** stamps for your first letter, each kind of delivery, becoming a regular on your third visit, and one rare stamp.
- **A secret for the curious:** the night staff's knock (the footer gives it away).
- **Three languages:** English, हिन्दी, Español, switched in place.
- **Sound with a mute** (synthesised, no files) and an **optional voice** for Mothball.
- **Works offline:** the 404 still shows up, with status 404.

## How it's built

```mermaid
flowchart LR
  V([Visitor types /prcing]) --> W{Cloudflare Worker}
  W -->|/assets, /data| S[(Static files)]
  W -->|any page| A[ASSETS binding]
  A -->|real page| P[200 page]
  A -->|no such page| N[404.html, status 404]
  N --> E[HTMLRewriter on the edge:<br/>guesser fills the quick link,<br/>request.cf fills the postmark]
  E --> B[Browser: bell, letter tiles,<br/>stamp, lift the flap]
  B -->|single letters| J[/POST /api/jar/]
  J --> D[(D1: jar + postcards)]
  J --> L[[Durable Object: live counter]]
  E -->|real visit: country + office| L
  E -->|near miss| M[(D1: museum exhibits)]
  L -->|WebSocket: letters, arrivals| B2([Everyone else at the counter])
  X([Email to the Bureau]) -->|Email Routing| W
  W -->|returned letter by email| X
  B -->|Deliver me there| P
```


| Part | What it does |
|---|---|
| `src/worker.js` | Cloudflare Worker. Every page goes through it (`run_worker_first`, static files skip it) and on to `env.ASSETS.fetch(request)`, so `not_found_handling = "404-page"` answers unknown paths with `404.html` and **status 404**, for browsers and curl alike. `/404` and `/404.html` are rerouted so they're 404s too. |
| `src/edge.js` | **Fills the counter on the edge.** `HTMLRewriter` runs the same guesser as the browser and streams the answer into the 404 page: the *Looking for X?* link, the address and the title arrive in the first byte, even with JavaScript off. `request.cf` postmarks the envelope with your city and the Cloudflare data centre that sorted it (*Postmarked Vadodara · sorted at the Mumbai office (BOM)*). |
| `src/api.js` | `GET/POST /api/jar` and `/api/notes` on **D1**. Same-origin only, rate-limited, size-capped, validated by the same rules the browser uses (`public/assets/js/sanitize.js`). Postcards are public only after review. |
| `public/404.html` | The post office. Semantic HTML first: the sign, the ways out and a full list of pages work with JavaScript off. The scene and Mothball are inline SVG drawn for this entry. |
| `src/live.js` | **The live counter**: one Durable Object holding every open WebSocket (hibernation API, so an idle counter costs nothing). It broadcasts how many visitors are here, the single letters that pass validation in `POST /api/jar`, and every returned letter for the sorting wall; it keeps the last 16 arrivals in its own storage so a newcomer sees a full wall. Visitors only listen. |
| `src/museum.js` | **The Dead Letter Office.** Decides what may hang (only paths within three letters of a real page, or our own alias words; filtered; ≤ 40 characters) and reads/writes the `exhibits` table. The edge records an exhibit only for real browser navigations (`src/wall.js`), never for curl, prefetch or prerender. |
| `src/mail.js` | **Letters by email.** The Worker's `email()` handler reads the lost address from the subject, runs the guesser and replies with `message.reply()`. It never answers auto-replies or mailing lists, is rate-limited per sender, and keeps no addresses. |
| `public/assets/js/guesser.js` | Pure function: normalises the address, scores every real page (OSA Damerau–Levenshtein, aliases in three languages, token overlap) and returns *found / maybe / none / bot*, an explanation and the **edit script** that becomes the letter tiles. It can only ever suggest pages from the ledger. |
| `public/data/ledger.json` | The 29 real pages. `scripts/build-pages.mjs` turns it into the pages, the sitemap, the search page and the no-JS list inside the 404. |
| `public/sw.js` | Network first (a 404 stays a 404 online); offline, unknown addresses get the cached 404 with status 404. |

No framework and no build step for the site. Vanilla HTML, CSS and ES modules.

## Run it

Needs Node 22.12 or newer (Wrangler 4 requires it).

```bash
npm install
npm run build-pages                      # pages + sitemap + search from the ledger
npx wrangler d1 migrations apply bolp-shelf --local
npm run dev                              # http://localhost:8787/prcing
npm test                                 # unit tests (guesser, filter, ledger, languages, memory, museum, wall, mail)
npx playwright install chromium && npx playwright test   # browser checks: judge-style, red-team, live wall, museum, screenshots, axe
```

Deploy: `npx wrangler deploy`. A fresh account first needs `npx wrangler d1 create bolp-shelf` (put the new `database_id` in `wrangler.toml`) and `npm run db:migrate:remote`. Pushing to `main` also deploys: `.github/workflows/deploy.yml` needs the repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, applies the D1 migrations, deploys and then runs `tools/check-404.sh` against the live URL. Check any deployment with `bash tools/check-404.sh https://<host>`.

## Accessibility and performance

### PageSpeed Insights, on the live 404

Desktop report for [`/prcing`](https://404.byharsh.cv/prcing), run on 29 Nov 2026 with Lighthouse 13.6.0.

| Performance | Accessibility | Best Practices | SEO | Agentic browsing |
|:-:|:-:|:-:|:-:|:-:|
| **100** | **100** | **96** | **92** | **2/2** |

| First Contentful Paint | Largest Contentful Paint | Total Blocking Time | Cumulative Layout Shift | Speed Index |
|:-:|:-:|:-:|:-:|:-:|
| 0.3 s | 0.4 s | 0 ms | 0.002 | 0.4 s |

The points we did not get are the point of the page. SEO loses 8 for *"Page has unsuccessful HTTP status code 404"*, and Best Practices loses part of its score for the browser's console line about the same 404. A 404 page has to answer 404, so we left both. Everything else on the report passes (Accessibility: 27 audits passed, 0 failed).

### Details

- Every interaction is a real button with a spoken label. The whole flow (bell → tiles → lift → deliver) works by keyboard; focus moves to the next step.
- Mothball's lines go to one polite live region; nothing is only spoken.
- Reduced motion: no flying, wiggling or slamming. Every step still works.
- axe: zero violations in 15 states at 360, 768 and 1440 px (`test/shots.spec.mjs`), and on the home page and real pages.
- No sideways scroll at 320 px in any language, with text at 200%, or with a 100-character address.
- With JavaScript off there are no dead controls: you get the sign, the ways out and every page.
- PageSpeed Insights (mobile) on the live 404: Performance 100, Accessibility 100 (full desktop report below). The counter's CSS is inlined at build time (no render-blocking request), fonts are cached for a year, the live dot pulses with transform only, and nothing shifts after the first paint.
- The only two PageSpeed remarks left are the point of the page: *"Page has unsuccessful HTTP status code 404"* and the browser's console line *"Failed to load resource: 404"*. A real 404 page must answer 404, and the judges check exactly that.
- Security headers on every response: a CSP with `frame-ancestors 'none'` and **Trusted Types** (the only policy lets `/sw.js` through), HSTS, `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`.

## Privacy and safety

- No analytics, trackers, cookies or request logs (Worker observability is switched off in `wrangler.toml`).
- Like any web page, the address you typed is part of the request your browser makes. Our Worker reads it once to fill in the suggestion and the browser works it out again; it is never logged, and the only time any of it is stored is the museum rule below.
- The postmark (your city and the Cloudflare data centre) comes from Cloudflare's `request.cf` for that one response, is shown only to you, and is never stored.
- The jar receives single letters only, and only after you fix your address.
- **The museum keeps near misses only:** an address is hung only if it is within three letters of one of our own pages (or is one of our own names for a page), passes the word filter and is at most 40 characters, so it can never hold a token, a name or anything rude. Anything else you type is never stored.
- **The sorting wall shares country and Cloudflare office only** (*a letter from India, sorted in Mumbai*), never your address, city or time.
- **Email replies:** the sender's address is used once to reply and is never stored or logged.
- Your stamps, visits, settings and your own postcards stay in your browser.
- **Postcards are reviewed before everyone sees them.** A new postcard shows on your own board straight away; it becomes public only when approved. Links, markup and unkind words are refused before they are even sent (`public/assets/js/sanitize.js`, the same rules run again on the server). Until there are approved postcards, the board shows a few notes signed by Mothball.

Moderating:

```bash
bash tools/postcards.sh pending          # what is waiting
bash tools/postcards.sh approve 12 15    # make these public
bash tools/postcards.sh hide 12          # take one down
```

`NOTES_MODE = "open"` in `wrangler.toml` publishes clean postcards at once; `SHELF_READONLY = "true"` freezes the jar and the postcards.

## We tried to break it

Before submitting we attacked our own page: about 90 hostile and ordinary addresses through the guesser, markup in the path and query, corrupted and blocked storage, a dead and a lying API, oversized and cross-site POSTs, l33t-speak in postcards, 320 px, 200% text and no JavaScript. What we found is in issues #21–#25 and fixed in the pull requests that close them; each fix has a test (`test/verify.spec.mjs`, `test/guesser.test.mjs`, `test/sanitize.test.mjs`, `test/memory.test.mjs`). CI runs them on every pull request.

## Credits

- Fonts: [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) by Patrick Wagesreiter and [Courier Prime](https://quoteunquoteapps.com/courierprime/) by Alan Dague-Greene, both SIL Open Font License (licences in `public/assets/fonts/`), via Fontsource.
- Testing: Playwright (Apache-2.0), axe-core (MPL-2.0). Hosting: Cloudflare Workers + D1.
- Everything else (the Bureau, Mothball, the art, the copy, the sounds, the code) was made during the hackathon window.

## Inspiration

Most broken links aren't mysteries. A letter fell out, two swapped, one key was pressed twice. Real post offices handle that every day without making anyone feel stupid: someone reads the smudged address, fixes it and sends the letter on. We wanted a 404 that does exactly that, with a moth in a postal cap, and that tells the truth with a real 404 status.

**What it does.** Turns a broken URL into a returned letter you fix by hand, then forwards you to the page you meant. Every lost address is franked, printed as a stamp, hung in a museum if it was a near miss, and shown live on a sorting wall to everyone else at the counter. You can even email the Bureau.

**Challenges.** Keeping the status a real 404 while the Worker fills the page on the edge; making a museum of typed addresses that can never store anything private (only near misses of our own pages); and keeping it fast and accessible with a lot of motion (PageSpeed 100/100, axe 0 violations, everything still under reduced motion).

**What's next.** The email letterbox on its own domain, more languages, and a Bureau for other people's sites.

## Walkthrough video

[`docs/media/walkthrough.mp4`](docs/media/walkthrough.mp4) (1:28, voiced and captioned): the counter on the live site, the keyboard-only path, and the real status codes (`/this-does-not-exist` → 404, `/blog/a/b/c` → 404, `/` → 200).

## AI disclosure

- **Claude Code** helped write the code, tests and docs.
- **Sarvam Bulbul** (text-to-speech) voiced the walkthrough video.
- No AI runs on the site.

Made by Harsh Bhanushali.

---

<div align="center">

### Lost something? Ring the bell.

[**Open the post office →**](https://404.byharsh.cv/prcing)

<sub>Every unknown address gets a real <b>HTTP 404</b>. Mothball is just very polite about it. 🪽</sub>

</div>
