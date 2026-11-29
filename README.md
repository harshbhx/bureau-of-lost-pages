<div align="center">

# 📮 Bureau of Lost Pages

**A pocket post office for links that went astray.**

[![Live](https://img.shields.io/badge/live-try%20%2Fprcing-d6336c?style=for-the-badge)](https://bureau-of-lost-pages.creharsh.workers.dev/prcing)
[![haX.baby 404](https://img.shields.io/badge/haX.baby-404%20Hackathon-f4a261?style=for-the-badge)](https://hax.baby/hack404)
[![World](https://img.shields.io/badge/world-Cute-ffb4c8?style=for-the-badge)](#the-story)

[![ci](https://github.com/harshbhx/bureau-of-lost-pages/actions/workflows/ci.yml/badge.svg)](https://github.com/harshbhx/bureau-of-lost-pages/actions/workflows/ci.yml)
[![deploy](https://github.com/harshbhx/bureau-of-lost-pages/actions/workflows/deploy.yml/badge.svg)](https://github.com/harshbhx/bureau-of-lost-pages/actions/workflows/deploy.yml)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%C2%B7%20D1%20%C2%B7%20Durable%20Objects-f38020?logo=cloudflare&logoColor=white)
![No framework](https://img.shields.io/badge/framework-none-2a9d8f)
![a11y](https://img.shields.io/badge/axe-0%20violations-264653)
![License](https://img.shields.io/github/license/harshbhx/bureau-of-lost-pages)

<img src="docs/media/demo.gif" alt="Typing /prcing: ring the bell, put the missing i back, lift the flap, deliver. The page lands on Postage rates." width="720">

<sub>The whole game in ten seconds: ring the bell, put the letter back, lift the flap, get delivered.</sub>

</div>

**Our entry for the [haX.baby 404 Hackathon](https://hax.baby/hack404), in the *Cute* world: *The Pocket Post Office*.**

When you type an address that doesn't exist, your letter comes back to the counter. Mothball, a very small postal moth, reads the pencilled address with you, finds the letter that fell out, and lets you put it back. He stamps it **FORWARDED**, you lift the flap, and the page that moved has left you a note.

![An airmail envelope addressed to /prcing with a dashed slot for the missing i, stamped FORWARDED, next to Mothball the postal moth at the counter](public/assets/img/og.png)

- **Live:** https://bureau-of-lost-pages.creharsh.workers.dev
- **A broken link to try:** `/prcing` (also `/abuot`, `/contactt`, `/blog/moth-cair`, `/pr`, `/this-does-not-exist`)
- Every unknown path returns **HTTP 404** with the post office, including `/404`, `/404.html` and deep paths.

---

## The story

The brief asked for "a tiny postal worker with a letter addressed to a page that moved". Most broken links aren't mysteries: a letter fell out (`/prcing`), two swapped (`/abuot`), one key was pressed twice (`/contactt`). So in our post office, **the URL is the address on an envelope**, and fixing it is the game.

1. **You arrive.** The sign says, in plain words, what happened. If the guesser is confident, a line under it already says *Looking for Postage rates? Go to /pricing*. Home, Back, every page and search are visible before you touch anything. Someone who skips all of it still knows where to go.
2. **You ring for Mothball.** He reads your address out loud (in the bubble, and with his voice if you turn it on).
3. **Letter tiles.** The missing letter waits in a dashed slot; the extra one wiggles; swapped letters glow. Tap them, or **Fix it all**.
4. **The stamp lands.** FORWARDED, TRY THESE, or RETURN TO SENDER, on a scalloped stamp in strawberry ink.
5. **Lift the flap.** Inside is a forwarding note written by the page itself, with **Deliver me there →**.
6. **Arrive.** The page you land on says *Delivered by Mothball*.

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
  L -->|WebSocket| B2([Everyone else at the counter])
  B -->|Deliver me there| P
```


| Part | What it does |
|---|---|
| `src/worker.js` | Cloudflare Worker. Every page goes through it (`run_worker_first`, static files skip it) and on to `env.ASSETS.fetch(request)`, so `not_found_handling = "404-page"` answers unknown paths with `404.html` and **status 404**, for browsers and curl alike. `/404` and `/404.html` are rerouted so they're 404s too. |
| `src/edge.js` | **Fills the counter on the edge.** `HTMLRewriter` runs the same guesser as the browser and streams the answer into the 404 page: the *Looking for X?* link, the address and the title arrive in the first byte, even with JavaScript off. `request.cf` postmarks the envelope with your city and the Cloudflare data centre that sorted it (*Postmarked Vadodara · sorted at the Mumbai office (BOM)*). |
| `src/api.js` | `GET/POST /api/jar` and `/api/notes` on **D1**. Same-origin only, rate-limited, size-capped, validated by the same rules the browser uses (`public/assets/js/sanitize.js`). Postcards are public only after review. |
| `public/404.html` | The post office. Semantic HTML first: the sign, the ways out and a full list of pages work with JavaScript off. The scene and Mothball are inline SVG drawn for this entry. |
| `src/live.js` | **The live counter**: one Durable Object holding every open WebSocket (hibernation API, so an idle counter costs nothing). It broadcasts how many visitors are here and the single letters that pass validation in `POST /api/jar`. Visitors only listen. |
| `public/assets/js/guesser.js` | Pure function: normalises the address, scores every real page (OSA Damerau–Levenshtein, aliases in three languages, token overlap) and returns *found / maybe / none / bot*, an explanation and the **edit script** that becomes the letter tiles. It can only ever suggest pages from the ledger. |
| `public/data/ledger.json` | The 28 real pages. `scripts/build-pages.mjs` turns it into the pages, the sitemap, the search page and the no-JS list inside the 404. |
| `public/sw.js` | Network first (a 404 stays a 404 online); offline, unknown addresses get the cached 404 with status 404. |

No framework and no build step for the site. Vanilla HTML, CSS and ES modules.

## Run it

Needs Node 22.12 or newer (Wrangler 4 requires it).

```bash
npm install
npm run build-pages                      # pages + sitemap + search from the ledger
npx wrangler d1 migrations apply bolp-shelf --local
npm run dev                              # http://localhost:8787/prcing
npm test                                 # 94 unit tests (guesser, filter, ledger, languages, memory)
npx playwright install chromium && npx playwright test   # 43 browser checks: judge-style, red-team, screenshots, axe
```

Deploy: `npx wrangler deploy` (or push to `main`: `.github/workflows/deploy.yml` deploys and then runs `tools/check-404.sh` against the live URL). Check any deployment with `bash tools/check-404.sh https://<host>`.

## Accessibility and performance

- Every interaction is a real button with a spoken label. The whole flow (bell → tiles → lift → deliver) works by keyboard; focus moves to the next step.
- Mothball's lines go to one polite live region; nothing is only spoken.
- Reduced motion: no flying, wiggling or slamming. Every step still works.
- axe: zero violations in 15 states at 360, 768 and 1440 px (`test/shots.spec.mjs`), and on the home page and real pages.
- No sideways scroll at 320 px in any language, with text at 200%, or with a 100-character address.
- With JavaScript off there are no dead controls: you get the sign, the ways out and every page.
- Lighthouse mobile on the 404 page: Performance 97, Accessibility 100, Best practices 96, SEO 100 (local, uncompressed).

## Privacy and safety

- No analytics, trackers, cookies or request logs (Worker observability is switched off in `wrangler.toml`).
- Like any web page, the address you typed is part of the request your browser makes. Our Worker reads it once to fill in the suggestion and the browser works it out again; it is never sent to our API, never logged and never stored.
- The postmark (your city and the Cloudflare data centre) comes from Cloudflare's `request.cf` for that one response, is shown only to you, and is never stored.
- The jar receives single letters only, and only after you fix your address.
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

## AI disclosure

We used **Claude (Anthropic)** throughout, and we want to be precise about it:

- **Before kickoff (planning only):** helped research the event, the rules and the 404 pitfalls on Cloudflare, and wrote the planning docs in `docs/` (design thinking, architecture, tests, checklists). No entry code, art or copy was made before 17:17 IST on 29 Nov.
- **During the event:** Claude, directed by Harsh, wrote the code (Worker, API, guesser, front end, tests), drew the SVG scene and Mothball, wrote the copy and the Hindi and Spanish translations, and opened the issues and pull requests. Harsh chose the idea and the world, made the calls, and deployed.
- Mothball does **not** use AI at runtime: the guesser is plain deterministic code, and his voice is the browser's built-in speech.

Made by Harsh Bhanushali.

---

<div align="center">

### Lost something? Ring the bell.

[**Open the post office →**](https://bureau-of-lost-pages.creharsh.workers.dev/prcing)

<sub>Every unknown address gets a real <b>HTTP 404</b>. Mothball is just very polite about it. 🪽</sub>

</div>
