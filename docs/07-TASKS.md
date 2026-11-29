# 07-TASKS.md — tickets

Owner: **A** = Art & Voice, **B** = Logic & Infra. Priority: **P0** must ship · **P1** differentiator · **P2** stretch. Est = hours. Hand an agent one ticket plus the referenced doc sections.

---

## Infrastructure and site

### T01 — Repo, Worker and 404 skeleton · B · P0 · 1.5h
Refs: 05-ARCHITECTURE §2–3, 02-DESIGN §6, §8.6
- Repo structure per 05-ARCHITECTURE §2; `wrangler.toml`; `src/worker.js` with `/api/*` stub (JSON 404) and `env.ASSETS.fetch` passthrough.
- `public/404.html` with skip link, sign (`<h1>`), escape bar (Home, Back, Search form → `/search`), critical CSS tokens.
- `public/index.html` minimal front desk with demo broken links.
**Acceptance:** deployed; `/nope` and `/404` return 404 with the sign (plain curl **and** with `Sec-Fetch-Mode: navigate`); `/` returns 200; CSP meta tag present; escape bar works with JS disabled.

### T02 — Status-code check script · B · P0 · 0.5h
Refs: 08-TESTING §4
**Already prepared before kickoff as tooling** (`tools/check-404.sh`, wired into `npm run deploy` via `SITE_URL`). In-window: run it against the live URL at G1 and close this issue.
**Acceptance:** `npm run check-404 -- <url>` exits non-zero if any expected status differs; all rows pass at G1.

### T03 — Ledger · B · P0 · 1h
Refs: 05-ARCHITECTURE §4
- `public/data/ledger.json` with ~28 pages, titles in EN/HI/ES, aliases, HI/ES keywords, blurbs.
**Acceptance:** valid JSON; every path unique; every page has `title.en`; test asserts schema.

### T05 — Verification harness (screenshots + checks) · B · P0 · 1h
Refs: 19-AGENT-VERIFY, 18-TOOLKIT §7
**Acceptance:** `npm run shots` saves every state in 19-AGENT-VERIFY §2 at 360/768/1440 px; `npm run verify` runs axe (fail on serious/critical), keyboard path, console check, budgets and check-404; both run in < 2 minutes.

### T04 — Mini-site generator · B · P0 · 1h
Refs: 05-ARCHITECTURE §4, §13
- `scripts/build-pages.mjs` writes `public/<path>.html` for each page (D03) + `sitemap.html` + `search.html` (no-JS list), and inlines the ledger into `404.html` between `<!-- LEDGER:START -->` / `<!-- LEDGER:END -->`.
**Acceptance:** all ledger paths return 200 live; `404.html` contains inline ledger JSON; `<noscript>` sitemap present.

---

## Scene and clerk (visual)

### T10 — Office scene base · A · P0 · 2h
Refs: 02-DESIGN §3, §4, §6, §7
- Inline SVG: wall, shelves, clock, lamp + glow, desk, drawer, tag, bell. Layer ids as listed. `aria-hidden="true"`.
- Mobile crop via a second `viewBox` or CSS positioning.
**Acceptance:** looks intentional at 360 px and 1440 px; no text inside SVG; HTML file ≤ 45 KB gz.

### T11 — Mothball · A · P0 · 2h
Refs: 02-DESIGN §7.1
- Character with all named groups; expressions asleep, startled, reading, searching, proud, nervous.
**Acceptance:** each expression switchable by a class on `#mothball`; original design (no tracing).

### T12 — Torch and gaze · A · P0 · 1h
Refs: 02-DESIGN §11, §15
- CSS vars `--x --y`; mask overlay on scene only; pupils/antennae lerp; touch support; idle drift.
**Acceptance:** overlay moved by `transform` only (D12); 60 fps on a mid-range phone; disabled in reduced motion and forced-colors; loop paused when tab hidden.

### T13 — Bell button · A · P0 · 0.5h
Refs: 02-DESIGN §8.1
**Acceptance:** real `<button>`, ≥ 44 px, Enter/Space/B key; press animation; card text changes after first ring.

### T14 — Clerk line box · A · P0 · 0.5h
Refs: 02-DESIGN §8.3, §10
**Acceptance:** live region announces result lines only, max one per 1.5 s; typewriter reveal is visual only (full text in DOM).

### T15 — State machine + animations · A+B · P0 · 2h
Refs: 02-DESIGN §9, §11; 05-ARCHITECTURE §6 (`clerk.js`)
**Acceptance:** ASLEEP → WAKING → READING → SEARCHING → RESULT works by bell and by escape-bar search; repeated rings don't break state; reduced motion = instant transitions; D07 quick link after 3 s idle; visit 2+ starts awake with a 400 ms search.

### T16 — Claim ticket · A · P0 · 1.5h
Refs: 02-DESIGN §8.4
**Acceptance:** three variants (found/maybe/none) with stamps; ticket number seeded; focus moves to primary button; perforation + shadow; screenshot-worthy.

### T18 — Put the letter back (letter tiles) · A+B · P0 · 2.5h
Refs: 01-DESIGN-THINKING §5, 03-COMPONENTS C18, 05-ARCHITECTURE §5.6 (edit script)
**Acceptance:** insert/delete/swap/replace tiles + "Fix it all" work by click, keyboard, screen reader and drag; applying all edits yields exactly the page path (unit-tested); "Take me there" is never blocked; reduced motion = instant.

### T19 — Quick path for impatient and returning visitors · A · P0 · 0.5h
Refs: 01-DESIGN-THINKING §4.1–4.2, 16-DECISIONS D07
**Acceptance:** after 3 s idle with a `found` guess, the sign shows "Looking for {title}? →"; visit 2+ starts awake with a 400 ms search.

### T17 — Returning visitor visuals · A · P1 · 1h
Refs: 01-DESIGN-THINKING F9, 02-DESIGN §8.5
**Acceptance:** visit 3+ shows Regulars' shelf with the visitor's own lost paths.

---

## Guessing and search

### T20 — Guesser · B · P0 · 2h
Refs: 05-ARCHITECTURE §5
**Acceptance:** pure module; `guess()` returns the shape in §5.1; never returns paths outside the ledger; < 5 ms for 30 pages.

### T21 — Guesser tests · B · P0 · 1h
Refs: 08-TESTING §1
**Acceptance:** ≥ 30 cases pass via `npm test`; thresholds recorded in 05-ARCHITECTURE §5.5.

### T22 — Explanations · B · P0 · 1h
Refs: 05-ARCHITECTURE §5.6, 06-COPY §3.5
**Acceptance:** each explanation kind produced for its test case; lines rendered in all languages.

### T23 — Escape-bar search · B · P0 · 0.5h
Refs: 02-DESIGN §8.6
**Acceptance:** typing "cost" + Find → ticket for Pricing; no-JS form goes to `/search?q=` listing pages.

---

## Sound, voice, language, moods, secret

### T30 — Sound · A · P1 · 1.5h
Refs: 02-DESIGN §12, 18-TOOLKIT §1 (ZzFX)
**Acceptance:** all listed sounds synthesized; nothing plays before the bell; Sound toggle persists and stops ambient instantly; no errors where Web Audio is missing.

### T31 — Voice · A · P1 · 1h
Refs: 02-DESIGN §13
**Acceptance:** speaks only listed lines after bell; voice picked by language; HI/ES fall back to text-only note; Voice toggle persists; no errors where unsupported.

### T32 — Moods and variants · A · P1 · 1h
Refs: 05-ARCHITECTURE §9, 06-COPY §3
**Acceptance:** same slug → same mood + same lines (outside 00:00–05:00 IST); mood affects voice params and one animation.

### T33 — i18n (EN/HI/ES) · A · P1 · 2h
Refs: 05-ARCHITECTURE §10, 06-COPY §2, §4
**Acceptance:** `test/i18n.test.mjs` asserts key parity; `<html lang>` updates; no overflow in ticket/stamps; Hindi reviewed by Harsh; Spanish by a fluent speaker if possible.

### T34 — Secret back room · A · P1 · 1.5h
Refs: 01-DESIGN-THINKING F13, 02-DESIGN §8.9, 06-COPY §3.11
**Acceptance:** bell 4·0·4 and typing "404" open it; 5 seeded cards; focus returns to bell on exit; hint note on bell card.

---

## Jar and noticeboard (shared)

### T40 — D1 schema + jar/notes API · B · P1 · 2h
Refs: 05-ARCHITECTURE §7
**Acceptance:** `GET/POST /api/jar` and `GET/POST /api/notes` per §7.2; validation + filter tests pass; rate limit returns 429; `SHELF_READONLY` works; bot paths never counted.

### T41 — Spare Letters Jar client · B · P1 · 1.5h
Refs: 05-ARCHITECTURE §7, 03-COMPONENTS C17
**Acceptance:** posts only after the bell; two browsers see the count change within 10 s; chart is text-based and accessible; API down → local-only, no console errors.

### T42 — Memory · B · P1 · 0.5h
Refs: 05-ARCHITECTURE §8
**Acceptance:** visits/lost/prefs persist; works when storage throws (private mode).

### T43 — Noticeboard + moderation · B · P1 · 1h
Refs: 05-ARCHITECTURE §7.3, 03-COMPONENTS C16
**Acceptance:** 80-char limit; URLs and filtered words blocked with Mothball's line; notes rendered via `textContent`; enabled only after the bell.

---

## Offline, accessibility, performance

### T50 — Service worker · B · P1 · 1.5h
Refs: 05-ARCHITECTURE §11
**Acceptance:** offline reload of `/nope` shows office; online responses unchanged (404 stays 404); old caches cleaned.

### T51 — Accessibility pass · B+A · P0 · 2h
Refs: 02-DESIGN §10, 08-TESTING §5
**Acceptance:** all 08-TESTING §5 checks pass; Lighthouse Accessibility 100.

### T52 — Performance pass · B · P0 · 1h
Refs: 05-ARCHITECTURE §14, 08-TESTING §6
**Acceptance:** budgets met; Lighthouse mobile Performance ≥ 95.

---

## Ship

### T60 — 60-second recording · A · P1 · 1h
Refs: 09-SUBMISSION §4
**Acceptance:** ≤ 60 s, shows bell, voice, putting the letter back, ticket, jar, return visit, DevTools 404.

### T61 — README · B · P0 · 1h
Refs: 09-SUBMISSION §2, 06-COPY §6
**Acceptance:** live link, broken link, how to run in ≤ 5 commands, story, AI disclosure, credits, licence.

### T62 — Submission · B · P0 · 0.5h
Refs: 09-SUBMISSION §1
**Acceptance:** insurance submit by 06:00 IST; final submit by 16:30 IST; all fields complete.

---

## Stretch

### T70 — Microphone input · A · P2 · 1.5h
Refs: 01-DESIGN-THINKING §11 (cut: microphone)
**Acceptance:** only after G4; hidden where `SpeechRecognition` is missing; typed path still default.
