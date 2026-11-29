# 05-ARCHITECTURE.md — Bureau of Lost Pages

How it's built. Read with 01-DESIGN-THINKING.md (what) and 02-DESIGN.md (look). Snippets here are **specifications / pseudocode**, not code to paste; real code is written in-window.

---

## 1. Overview

```
Browser
  │  GET /prcing
  ▼
Cloudflare Worker (static assets + tiny API)
  ├─ /api/*  ──────────────▶ Worker script ──▶ D1 (letters jar + noticeboard)
  └─ everything else ─────▶ env.ASSETS.fetch(request)
                               ├─ real file  → 200
                               └─ no file    → nearest 404.html with status 404
                                                (assets.not_found_handling = "404-page")
404.html (inline critical CSS + inline SVG scene)
  └─ /assets/js/main.js (ES modules, deferred)
        ├─ guesser.js   ← /data/ledger.json
        ├─ clerk.js     (state machine, lines)
        ├─ scene.js     (torch, Mothball animation)
        ├─ voice.js     (speechSynthesis)
        ├─ sound.js     (Web Audio synth)
        ├─ letters.js   (letter tiles: put back / pluck / swap)
        ├─ jar.js       (Spare Letters Jar client)
        ├─ notes.js     (noticeboard client)
        ├─ memory.js    (localStorage)
        ├─ i18n.js      (strings EN/HI/ES)
        ├─ secret.js    (4·0·4 detector + back room)
        └─ sw-register.js → /sw.js (offline)
```

No framework. No build step required (optional tiny Node script to generate the mini-site pages from the ledger).

---

## 2. Repository layout

```
/
├─ AGENTS.md                 # agent rules (CLAUDE.md points here)
├─ README.md                 # judge-facing README (how to run, story, AI disclosure)
├─ LICENSE                   # MIT
├─ wrangler.toml             # Worker + assets + D1 config
├─ package.json              # scripts only: dev, deploy, test, check-404, build-pages
├─ public/                   # static assets served by the Worker
│  ├─ index.html             # front desk / homepage with demo broken links
│  ├─ 404.html               # THE office (self-contained critical path)
│  ├─ search.html            # no-JS search fallback (lists all pages; JS enhances)
│  ├─ sitemap.html           # all pages list
│  ├─ <path>.html            # ~25 generated pages, e.g. pricing.html, about/team.html (D03)
│  ├─ sw.js                  # service worker (must be at root for scope)
│  ├─ manifest.webmanifest   # optional
│  ├─ data/ledger.json       # list of real pages (source of truth)
│  └─ assets/
│     ├─ css/office.css      # non-critical styles
│     ├─ css/site.css        # mini-site pages styles
│     ├─ js/*.js             # modules listed in §1
│     └─ fonts/*.woff2       # optional, subset, OFL
├─ src/
│  └─ worker.js              # API + asset passthrough
├─ migrations/
│  └─ 0001_init.sql          # D1 schema (letters, notes)
├─ scripts/
│  └─ build-pages.mjs        # ledger.json → public/<path>.html (D03)
├─ test/
│  ├─ guesser.test.mjs       # node --test
│  ├─ sanitize.test.mjs
│  └─ i18n.test.mjs          # every key present in all 3 languages
├─ tools/                    # setup tooling (pre-kickoff): preflight.sh, create-issues.sh, check-404.sh
├─ .github/                  # PR + issue templates
└─ docs/                     # this planning pack
```

**All asset URLs are absolute** (`/assets/js/main.js`), because `404.html` is served at arbitrary depths (`/a/b/c`) and relative URLs would break.

---

## 3. Cloudflare configuration

`wrangler.toml` (specification):

```toml
name = "bureau-of-lost-pages"
main = "src/worker.js"
compatibility_date = "<kickoff date>"

[assets]
directory = "./public"
binding = "ASSETS"
not_found_handling = "404-page"
html_handling = "auto-trailing-slash"
run_worker_first = ["/api/*", "/404", "/404.html"]

[[d1_databases]]
binding = "DB"
database_name = "bolp-shelf"
database_id = "<created during setup>"

[[ratelimits]]
name = "SHELF_LIMITER"
namespace_id = "1404"
  [ratelimits.simple]
  limit = 10
  period = 60

[vars]
SHELF_READONLY = "false"
```

Worker routing (pseudocode):

```
fetch(request, env):
  url = new URL(request.url)
  if url.pathname starts with "/api/":
      return handleApi(request, env)          # §7
  if url.pathname in ["/404", "/404.html"]:   # the file exists, so assets would answer 200
      return env.ASSETS.fetch(new Request(new URL("/__not_a_page__", url), request))  # → office, 404
  return env.ASSETS.fetch(request)             # keeps 404-page handling → status 404
```

**Verify immediately after first deploy, and after every deploy:**
- `curl -sI https://<host>/this-does-not-exist` → `404`
- `curl -sI https://<host>/` → `200`
- `curl -sI https://<host>/pricing` → `200` (pages are `public/pricing.html`, so no redirect; 16-DECISIONS D03)
- `curl -sI https://<host>/404` → `404` (see the `/404` rule above; 14-AGENT-KNOWLEDGE §B.8)
- `curl -sI https://<host>/deep/nested/nope` → `404`

**Why the passthrough matters (checked in Cloudflare docs, 28 Nov 2026):**
- Without a Worker script, a missing path gets `not_found_handling` directly. With a Worker script, a missing path that is *not* a browser navigation goes to the Worker. A browser navigation (`Sec-Fetch-Mode: navigate`) normally goes straight to asset serving.
- Setting `run_worker_first` to an array **opts out of the `Sec-Fetch-Mode` shortcut**. Then missing paths of every kind can reach the Worker.
- So the Worker's only correct answer for non-API paths is `env.ASSETS.fetch(request)`. That call applies the `404-page` handling and returns `404.html` with status 404. A bare `new Response(null, {status: 404})` would give curl an empty page while browsers look fine, and that is exactly the kind of mismatch a judge's checker can catch.
- `curl -I` sends no `Sec-Fetch-Mode` header, so it exercises the Worker path. Test with both curl **and** a real browser (DevTools → Network).

Do not ship until all four checks pass in both curl and the browser.

**Headers:** the asset-served 404 never passes through the Worker, so put the CSP in a `<meta http-equiv="Content-Security-Policy">` tag in every HTML file (16-DECISIONS D14; `frame-ancestors` is not allowed in meta, so omit it). Policy:
- `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'`
- `Referrer-Policy: no-referrer`
- `X-Content-Type-Options: nosniff`
- `Cache-Control` for `/assets/*`: `public, max-age=31536000, immutable` with versioned filenames, or `max-age=300` if not versioning during the hackathon (simpler; recommended).

---

## 4. The ledger (`/data/ledger.json`)

Single source of truth for real pages (used by build-pages script, guesser, sitemap, no-JS search).

Schema:

```json
{
  "version": 1,
  "pages": [
    {
      "path": "/pricing",
      "title": { "en": "Pricing", "hi": "कीमतें", "es": "Precios" },
      "aliases": ["price", "prices", "cost", "costs", "fees", "plans", "pricing-plans"],
      "keywords": { "hi": ["कीमत", "दाम", "शुल्क"], "es": ["precio", "precios", "tarifas", "coste"] },
      "blurb": { "en": "Claim fees for lost things. (Spoiler: free.)", "hi": "…", "es": "…" }
    }
  ]
}
```

Proposed pages (≈ 28; chosen to create realistic near-collisions):

| Path | Title | Typical typos/aliases it should catch |
|---|---|---|
| `/` | Front desk | home, index, main |
| `/about` | About the Bureau | abuot, abot, about-us, aboutus |
| `/about/team` | The night staff | teem, staff, people |
| `/about/mothball` | Meet Mothball | moth, clerk, mothbal |
| `/contact` | Contact | contcat, contact-us, kontakt, support |
| `/hours` | Opening hours | horus, timings, open |
| `/locations` | Branches | location, branch, branches |
| `/pricing` | Pricing | prcing, pricng, price, cost, plans |
| `/privacy` | Privacy | privacy-policy, privcy |
| `/press` | Press | pres, media, news |
| `/terms` | Terms | tos, terms-of-service |
| `/faq` | Questions | faqs, help, questions |
| `/claims` | Make a claim | claim, claims-form |
| `/claims/how-to-claim` | How to claim | howto, how-to |
| `/shelves` | The shelves | shelf, archive |
| `/guestbook` | Guestbook | guest-book, notes |
| `/donate` | Donate a lost thing | donation, give |
| `/careers` | Work the night shift | jobs, career, hiring |
| `/blog` | Bureau bulletin | blogs, bulletin, posts |
| `/blog/how-to-lose-things` | How to lose things (a guide) | lose, losing |
| `/blog/moth-care` | Caring for your office moth | moth-cair, mothcare |
| `/blog/lamp-safety` | Lamp safety for moths | lamp, light |
| `/lost-umbrellas` | Lost umbrellas | umbrella, umbrela |
| `/lost-socks` | Lost socks | sock, socks |
| `/lost-keys` | Lost keys | key, keys |
| `/accessibility` | Accessibility | a11y, accesibility |
| `/search` | Search | find |
| `/sitemap` | Every page we have | site-map, map |

Each page body: title, one-paragraph themed blurb, header/footer, link back to front desk. Keep tiny.

---

## 5. Guesser (`guesser.js`) — algorithm spec

Pure functions; no DOM; importable in Node for tests.

### 5.1 API

```
guess(rawPath: string, ledger: Ledger, lang: 'en'|'hi'|'es') → {
  status: 'found' | 'maybe' | 'none' | 'bot',
  input: string,            // normalised display form
  best?: Page,
  candidates: Page[],       // ≤ 3, sorted by score desc
  score: number,            // 0..1 for best
  explanation: Explanation  // see 5.6
}
```

### 5.2 Normalisation

1. Strip query and hash.
2. `decodeURIComponent` inside try/catch (on failure keep raw).
3. NFC normalise; lowercase (Latin only; leave Devanagari as is); also produce an accent-folded copy (NFD, strip combining marks) so `/precíos` matches `precios`.
4. Remove trailing slash (except root), collapse repeated slashes.
5. Strip known extensions: `.html .htm .php .asp .aspx .jsp` → record `ext` for explanation.
6. Remove leading `index`/`www` segments.
7. Replace separators `_ + . %20 space` with `-`; collapse `--`.
8. Split into segments; also produce `tokens` = segment split on `-`.
9. Truncate to 120 chars for matching.

Record each transformation (for the explanation), e.g. `{ caseChanged: true, ext: '.php' }`.

### 5.3 Bot / junk detection (status `bot`)

If any segment matches: `wp-admin|wp-login|xmlrpc|\.env|\.git|phpmyadmin|cgi-bin|admin\.php|config\.` → status `bot` (special line; never counted in the jar).

### 5.4 Candidate scoring

For each page `p` with segments `ps` and tokens, compute:

- `dPath` = **Damerau–Levenshtein** (optimal string alignment variant: insert, delete, substitute, adjacent transposition) between input path string and `p.path` (both without leading `/`).
- `simPath = 1 - dPath / max(len(a), len(b))`.
- `simLast` = same similarity between the input's **last segment** and `p`'s last segment.
- `simPrefix` = if input has ≥ 2 segments: similarity of input's segments trimmed to `p`'s segment count (catches `/blog/moth-cair/comments` → `/blog/moth-care`).
- `alias` = 1 if any input token or the whole last segment equals one of `p.aliases` or `p.keywords[lang]` (or any language) after normalisation; 0.9 if within distance 1 of an alias (length ≥ 4).
- `tokenOverlap` = Jaccard overlap of token sets, where tokens within distance 1 (length ≥ 4) count as equal.

`score = max( 0.55*simPath + 0.30*simLast + 0.15*tokenOverlap , simPrefix*0.95 , alias )`

Tie-break: shorter path, then ledger order.

### 5.5 Thresholds

- `best.score ≥ 0.78` **and** (`second.score ≤ best.score − 0.08` or only one candidate ≥ 0.6) → **found**
- `best.score ≥ 0.55` → **maybe** with candidates scoring ≥ 0.55 (max 3)
- else → **none**
- Very short inputs (≤ 2 chars after normalisation) → never `found`; at most `maybe` with prefix matches (`/pr` → pricing, press, privacy).

Tune thresholds against `08-TESTING.md` §1; record final values in this file.

### 5.6 Explanation

Back-trace the edit script between the input's differing segment and the matched page's segment to classify the **main** error:

| Kind | Rule | Example data for the line |
|---|---|---|
| `dropped` | exactly one deletion | `{ char: 'i' }` |
| `extra` | exactly one insertion | `{ char: 's' }` |
| `swapped` | one adjacent transposition | `{ a: 'u', b: 'o' }` |
| `wrong` | one substitution | `{ typed: 'k', meant: 'c' }` |
| `several` | 2–3 edits | `{ count: 2 }` |
| `alias` | matched by alias/keyword | `{ word: 'cost', title: 'Pricing' }` |
| `extraSegment` | prefix match, extra trailing segments | `{ extra: '/comments' }` |
| `ext` | only an extension was stripped | `{ ext: '.php' }` |
| `case` | only case differed | `{}` |
| `prefix` | short input prefix | `{ typed: 'pr' }` |
| `nonsense` | status none | `{}` |
| `emoji` | input contains emoji only | `{}` |

06-COPY.md turns these into Mothball lines (all three languages).

**Edit script for the letter tiles (01-DESIGN-THINKING §5):** alongside `explanation`, `guess()` returns `edits: [{ op: 'insert'|'delete'|'swap'|'replace', index, ch, ch2? }]` from the OSA back-trace on the differing segment, **only when 1–3 edits** turn the typed segment into the page's segment. `index` is a position in the typed segment. Otherwise `edits: []` and the ticket explains in words. Test that applying `edits` to the typed segment yields the page's segment exactly.

### 5.7 Performance

28 pages × short strings → well under 1 ms. Use a single reusable `Uint16Array` row buffer for the DP. Cap string length at 120.

---

## 6. Client modules

| Module | Responsibility | Key exports |
|---|---|---|
| `main.js` | Boot: read path, load ledger (inline JSON fallback), init modules, wire events | — |
| `clerk.js` | UI state machine (`ASLEEP → WAKING → READING → SEARCHING → RESULT`, `BACK_ROOM`), chooses lines, renders clerk box + ticket | `createClerk({ i18n, voice, sound, scene })` |
| `scene.js` | Torch (CSS vars), Mothball expressions, pupils/antennae lerp, rAF loop, reduced-motion handling, wall clock | `createScene(svgRoot)` |
| `voice.js` | Voice pick, mood params, speak/cancel, availability | `speak(text, {lang, mood})`, `isAvailable(lang)` |
| `sound.js` | AudioContext lifecycle (created on first bell), synth recipes, master mute | `unlock()`, `play(name)`, `setMuted(bool)` |
| `guesser.js` | §5 | `guess`, `normalise` |
| `seed.js` | `cyrb53(str)` hash, `mulberry32(seed)` PRNG, `pick(arr, rng)`, mood + ticket number from slug | `seedFrom(slug)` |
| `jar.js` | Fetch/post jar counts (2 s timeout), render the jar and its chart | `loadJar()`, `addLetters(edits)` |
| `notes.js` | Fetch/post noticeboard notes (2 s timeout), render slips via `textContent` | `loadNotes()`, `pinNote(text, lang)` |
| `letters.js` | Turns the guesser's edit script into tiles (put back / pluck / swap / replace), applies edits, "Fix it all" | `createLetterTiles({ guess, onDone })` |
| `memory.js` | Safe localStorage wrapper (try/catch), visit counting, own paths, prefs | `getMemory()`, `recordVisit(path)`, `setPref(k,v)` |
| `i18n.js` | String tables EN/HI/ES, `t(key, vars)`, `setLang`, updates `<html lang>` | `t`, `setLang`, `lang` |
| `secret.js` | Detect bell rhythm 4·0·4 (timestamps; groups split by ≥ 1000 ms gap), keyboard "404", render back room with seeded fake pages | `watchBell()`, `openBackRoom()` |
| `sanitize.js` | Note filtering and letter validation (same rules duplicated in the Worker) | `cleanNote`, `isLetter` |
| `sw-register.js` | Register `/sw.js` after load, only on https | — |

Boot order in `main.js`:
1. Read prefs (memory) → set language, mute, voice.
2. Render initial text (sign, tag path) — these also exist in static HTML for no-JS.
3. Start scene (asleep).
4. Load ledger (fetch `/data/ledger.json`; fallback to `<script type="application/json" id="ledger">` inlined at build if fetch fails/offline).
5. Precompute guess (so the result is instant after the search animation).
6. Load the jar and noticeboard in the background (non-blocking).
7. Record visit (memory) → choose greeting variant for READING state.

---

## 7. Shared API: Spare Letters Jar + Noticeboard (Worker + D1)

Why not a public shelf of URLs: free text from strangers (rude words, private tokens, spam). Single letters can't be abused; notes are short, filtered and rate-limited (01-DESIGN-THINKING §6, §11).

### 7.1 Schema (`migrations/0001_init.sql`, spec)

```
letters(
  night TEXT NOT NULL,            -- 'YYYY-MM-DD' in UTC (one night shift for the world)
  ch TEXT NOT NULL,               -- one character, lowercase; letters/digits/'-' only
  kind TEXT NOT NULL,             -- 'dropped' | 'extra'
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (night, ch, kind)
)
notes(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,             -- ≤ 80 chars, filtered
  lang TEXT NOT NULL,             -- en | hi | es
  created INTEGER NOT NULL,       -- unix ms
  hidden INTEGER NOT NULL DEFAULT 0
)
INDEX on notes(hidden, created DESC)
```

### 7.2 Endpoints

| Method + path | Body | Response | Notes |
|---|---|---|---|
| `GET /api/jar` | — | `200 { night, total, top: [{ ch, dropped, extra }] (≤ 10), allTime }` | Edge-cache 10 s |
| `POST /api/jar` | `{ edits: [{ kind: 'dropped'|'extra', ch }] }` (≤ 3) | `201 { total }` | Upsert `count = count + 1` per edit; ignore anything else |
| `GET /api/notes` | — | `200 { notes: [{ id, text, lang, created }] }` (latest 12 visible) | Edge-cache 10 s |
| `POST /api/notes` | `{ text, lang }` | `201 { ok: true }` or `422 { filtered: true }` | Filtered notes are stored hidden and the client shows Mothball's line |
| any other `/api/*` | — | `404 { error }` | |

All JSON. `Cache-Control: no-store` on POST responses. Same-origin only (no CORS headers).

### 7.3 Validation and safety

- **Only after the bell:** the client posts to the jar/notes only after the visitor rings (a user gesture), so crawlers can't fill them.
- Jar: `ch` must match `/^[a-z0-9-]$/` after lowercasing; `kind` must be `dropped` or `extra`; max 3 edits per request; bot paths are never counted.
- Notes: ≤ 80 chars; strip control characters; reject URLs (`http`, `www.`, `.com`, `.in`, etc.); a small word filter in English, Hindi (Devanagari and romanised) and Spanish; on filter → store `hidden=1`, return `422 { filtered: true }`.
- **Rate limit:** binding `SHELF_LIMITER` (10 per 60 s per location, approximate). Key = SHA-256(`CF-Connecting-IP` + daily salt), computed per request, never stored. On `!success` → `429`; the client shows "One at a time, please. I only have two hands. Well, six."
- `SHELF_READONLY="true"` → all POSTs return `503 { readonly: true }`; the client shows "The jar is being dusted. Look, don't touch."
- Client timeout 2 s; on failure, the jar shows only this visitor's letters and the noticeboard says it's closed for the night. Catch silently: no `console.*`.

## 8. Memory (`localStorage`)

Key `bolp:v1`:

```json
{
  "visits": 3,
  "firstSeen": 1764420000000,
  "lastSeen": 1764423600000,
  "lost": ["/prcing", "/asdf"],
  "prefs": { "lang": "en", "muted": false, "voice": true }
}
```

- All access in try/catch; if unavailable, behave as first visit and keep prefs in memory.
- `lost` keeps the last 10 unique paths.
- Visit counted once per page load.

---

## 9. Seeding

- `seed = cyrb53(normalisedPath)`.
- `mood = ['sleepy','fussy','cheerful','poetic'][seed % 4]`; if the **visitor's local hour** is 0–4 → `sleepy` with 70% (use `mulberry32(seed)` for determinism within that window).
- `ticketNo = String(seed % 10000).padStart(4,'0')`.
- Line variant selection: `pick(lines, mulberry32(seed + stateIndex))` so the same URL always gets the same lines (judges revisiting the same URL get consistency; new URLs get variety).

---

## 10. i18n

- `i18n.js` holds `{ en: {...}, hi: {...}, es: {...} }` with identical keys. Test asserts key parity.
- Template variables: `t('ticket.dropped', { char: 'i' })`.
- Language detection: stored pref → `navigator.language` starts with `hi` → `hi`; starts with `es` → `es`; else `en`.
- Switching language re-renders all text and the current ticket; does not re-run animations.
- Numbers stay in Western digits for ticket numbers (stable screenshots); counts may use `Intl.NumberFormat(lang)`.

---

## 11. Service worker (`/sw.js`)

- Precache on install: `/404.html`, `/assets/css/*.css`, `/assets/js/*.js`, `/data/ledger.json`, fonts, `/` .
- Fetch strategy:
  - **Navigations:** network-first. If network fails → if path is in ledger and cached → cached page; else → cached `/404.html` wrapped as `new Response(body, { status: 404, headers })`, with `?offline` flag readable by the client (or the client checks `navigator.onLine`).
  - **Online navigations must pass the network response through unchanged** (status 404 preserved).
  - Assets: cache-first. `/api/*`: network only (never cache POST).
- Versioned cache name `bolp-v<N>`; delete old caches on activate.
- Register only on `https:` and only after `load`.

---

## 12. HTML skeleton of `404.html` (structure spec)

```
<!doctype html>
<html lang="en">
<head>
  meta charset, viewport (width=device-width, initial-scale=1, viewport-fit=cover)
  <title>404 · Not on file — Bureau of Lost Pages</title>
  meta description, theme-color #120F0D, SVG favicon (data URI)
  <style> critical CSS: tokens, layout, sign, escape bar, noscript list </style>
  <link rel="preload" href="/data/ledger.json" as="fetch" crossorigin>
  <script type="module" src="/assets/js/main.js"></script>
</head>
<body>
  <a class="skip" href="#ways-out">Skip to ways out</a>
  <header> language buttons · sound · voice </header>
  <main>
    <section class="sign"><h1>404 — This page isn't here.</h1><p>plain explanation</p></section>
    <div class="scene"> inline <svg aria-hidden="true"> … </svg>
       <div class="tag"><span class="tag-path">(path filled by JS; noscript shows generic)</span></div>
       <button class="bell">…</button>
    </div>
    <div class="clerk" role="status" aria-live="polite"><p id="clerk-line"></p></div>
    <section class="ticket" hidden aria-labelledby="ticket-title">…</section>
    <section class="jar-area"> Spare Letters Jar (C17) · Noticeboard (C16) · Regulars' shelf (C20, visit 3+) </section>
    <noscript> sitemap list of all real pages </noscript>
  </main>
  <nav id="ways-out" aria-label="Ways out"> Home · Back · <form role="search" action="/search"> </nav>
</body>
</html>
```

---

## 13. Build & deploy

- `npm run build-pages` → reads ledger, writes `public/<path>.html`, `public/sitemap.html` and `public/search.html`, injects the ledger JSON inline into `404.html` (between markers) for offline fallback.
- `npm run dev` → `wrangler dev`.
- `npm test` → `node --test test/`.
- `npm run check-404 -- https://<host>` → 08-TESTING.md §4 script.
- `npm run deploy` → `wrangler deploy` then auto-run `check-404`.
- D1: `wrangler d1 create bolp-shelf` (pre-kickoff allowed as tool setup? It's infrastructure setup → yes, allowed), migrations applied in-window.

---

## 14. Performance budget

| Item | Budget |
|---|---|
| `404.html` (with inline SVG + critical CSS) | ≤ 45 KB gz |
| JS total | ≤ 40 KB gz |
| CSS non-critical | ≤ 10 KB gz |
| Ledger | ≤ 6 KB gz |
| Fonts (optional) | ≤ 60 KB total |
| Requests before interactive | ≤ 6 |

---

## 15. Decisions log

| Decision | Choice | Why |
|---|---|---|
| Hosting | Cloudflare Workers static assets | Real 404 via `not_found_handling`; API in same deploy; free tier |
| Shared storage | D1 | Upserts and counts are simple SQL; KV per-key write limits make counters awkward |
| Framework | None | Speed, small repo, judges read it easily |
| Runtime AI | None | No keys, no failures live, deterministic |
| Text in SVG | No — HTML overlays | Accessibility, i18n, wrapping |
| Voice | Built-in speechSynthesis, opt-out | Free, offline-capable; quality varies so it is a bonus |
