# 08-TESTING.md — how we know it works

---

## 1. Guesser test cases (`test/guesser.test.mjs`)

Expected values assume the ledger in 05-ARCHITECTURE §4. If a case fails, fix the algorithm or tune thresholds (05-ARCHITECTURE §5.5) — don't delete the case. "Kind" is the explanation kind (05-ARCHITECTURE §5.6).

| # | Input path | Expected status | Expected best | Kind |
|---|---|---|---|---|
| 1 | `/prcing` | found | `/pricing` | dropped (`i`) |
| 2 | `/pricng` | found | `/pricing` | dropped (`i`) |
| 3 | `/prcing-plans` | found | `/pricing` | alias or dropped |
| 4 | `/abuot` | found | `/about` | swapped (`u`,`o`) |
| 5 | `/abot` | found | `/about` | dropped (`u`) |
| 6 | `/about-us` | found | `/about` | alias |
| 7 | `/contcat` | found | `/contact` | swapped |
| 8 | `/contact-us` | found | `/contact` | alias |
| 9 | `/pricing.php` | found | `/pricing` | ext (`.php`) |
| 10 | `/PRICING` | found | `/pricing` | case |
| 11 | `/Pricing.HTML` | found | `/pricing` | ext |
| 12 | `/cost` | found | `/pricing` | alias (`cost`) |
| 13 | `/blog/moth-cair` | found | `/blog/moth-care` | several or alias |
| 14 | `/blog/moth-care/comments` | found | `/blog/moth-care` | extraSegment (`/comments`) |
| 15 | `/teem` | found | `/about/team` | alias |
| 16 | `/about/teem` | found | `/about/team` | wrong (`e`→`a`) |
| 17 | `/pr` | maybe | candidates ⊇ {`/pricing`,`/press`,`/privacy`} (≤ 3) | prefix |
| 18 | `/asdfghjk` | none | — | nonsense |
| 19 | `/this-does-not-exist` | none | — | nonsense |
| 20 | `/wp-admin` | bot | — | — |
| 21 | `/.env` | bot | — | — |
| 22 | `/🙂` | none | — | emoji |
| 23 | `/कीमत` | found | `/pricing` | alias |
| 24 | `/precios` | found | `/pricing` | alias |
| 25 | `/contcat?ref=x#top` | found | `/contact` | swapped (query/hash ignored) |
| 26 | `/lost-sock` | found | `/lost-socks` | dropped (`s`) or alias |
| 27 | `/lost-umbrela` | found | `/lost-umbrellas` | several |
| 28 | `/horus` | found | `/hours` | swapped |
| 29 | `/faqs` | found | `/faq` | alias or extra |
| 30 | `/a11y` | found | `/accessibility` | alias |
| 31 | `/privcy` | found | `/privacy` | dropped (`a`) |
| 32 | `/press-kit` | found or maybe | `/press` | extraSegment/several |
| 33 | `/index.html` | found | `/` | ext |
| 34 | `/mothbal` | found | `/about/mothball` | alias |
| 35 | `/howto` | found | `/claims/how-to-claim` | alias |
| 36 | `/a` | maybe or none | never found | prefix |
| 37 | 300-char random path | none | — | no crash, < 5 ms |
| 38 | `/%E0%A4` (malformed) | none | — | no throw |
| 39 | `//pricing//` | found | `/pricing` | (normalised) |
| 40 | `/blog` real page | found, score 1 | `/blog` | — (guesser must handle exact matches) |

Also test:
- `guess()` never returns a path outside the ledger (property test: 500 random strings).
- Determinism: same input → identical output object.
- `normalise()` records `ext` and `caseChanged`.

---

## 2. Other unit tests

| File | Checks |
|---|---|
| `test/sanitize.test.mjs` | Notes: rejects URLs, control chars, filtered words (EN/HI/ES), > 80 chars; letters: only one `[a-z0-9-]` char, kind `dropped`/`extra` |
| `test/letters.test.mjs` | Applying `edits` from `guess()` to the typed segment yields the page segment exactly, for every `found` case with 1–3 edits |
| `test/i18n.test.mjs` | Every key exists in `en`, `hi`, `es`; every `{var}` in EN exists in HI/ES |
| `test/seed.test.mjs` | Same slug → same mood and ticket number; ticket number is 4 digits |
| `test/ledger.test.mjs` | Unique paths; each has `title.en`; aliases lowercase; no alias shared by two pages |

---

## 3. QA matrix (manual, before G4 and before final submit)

Browsers: **Chrome desktop, Firefox desktop, Safari macOS, Android Chrome, iOS Safari.**

| Check | Chr | FF | Saf | And | iOS |
|---|---|---|---|---|---|
| `/prcing` → bell → correct ticket → Take me there → `/pricing` | | | | | |
| `/asdf` → honest none → Home works | | | | | |
| Escape bar visible before bell, during, after | | | | | |
| Back button works (and shows "Front desk" in a fresh tab) | | | | | |
| Search "cost" → Pricing ticket | | | | | |
| Sound plays after bell; Sound off silences everything | | | | | |
| Voice speaks (where available); Voice off stops it | | | | | |
| Language HI and ES: all text switches, nothing overflows | | | | | |
| Letter tiles: put back / pluck / swap / Fix it all, by mouse, touch and keyboard | | | | | |
| Jar count updates; my letters fly in; a note pins on the noticeboard | | | | | |
| Return visit 2 and 3 greetings differ | | | | | |
| Secret 4·0·4 opens and closes back room | | | | | |
| Offline reload shows office | | | | | |
| Zero console errors/warnings | | | | | |
| JS disabled: sign + escape bar + sitemap list | | | | | |

---

## 4. Status-code check (`tools/check-404.sh`, prepared before kickoff)

Spec: takes a base URL, runs `curl -s -o /dev/null -w "%{http_code}"` (no `-L`: pages are `.html` files, so no redirects; D03) against each path **twice**: once plain, once with `-H "Sec-Fetch-Mode: navigate"`. Also checks that the body of `/nope` contains `Bureau of Lost Pages`. Compares, prints a table, exits 1 on any mismatch.

| Path | Expected |
|---|---|
| `/` | 200 |
| `/pricing` | 200 |
| `/about/team` | 200 |
| `/this-does-not-exist` | **404** |
| `/prcing` | **404** |
| `/deep/nested/path/nope` | **404** |
| `/assets/nope.png` | **404** |
| `/api/nope` | **404** |
| `/api/jar` | 200 |
| `/404` | **404** |
| `/404.html` | **404** |
| `/sitemap` | 200 |
| `/%F0%9F%99%82` | **404** |

Run after **every** deploy (`npm run deploy` does it automatically).

---

## 5. Accessibility checks

- [ ] Keyboard only: Tab order = skip link → language → sound → voice → bell → letter tiles → ticket buttons → jar → noticeboard → escape bar. No traps. Focus always visible.
- [ ] `B` shortcut rings the bell; ignored while typing in inputs.
- [ ] Screen reader (NVDA + Chrome on Windows, or VoiceOver + Safari on iOS/Mac): hears the h1 and explanation on load; the bell is announced as a button with a clear name; the result is announced once; the ticket is navigable by headings.
- [ ] Voice + screen reader: turning Voice off is easy to find; no double speech when Voice is off.
- [ ] Reduced motion (OS setting): no torch mask, no flutter, no typewriter, no bouncing.
- [ ] Contrast: every pair in 02-DESIGN §4 checked with a contrast tool.
- [ ] 200% zoom and 320 px width: no horizontal page scroll; everything readable.
- [ ] Forced colours (Windows high contrast): controls visible, torch hidden.
- [ ] `<html lang>` changes with language; language buttons carry their own `lang`.
- [ ] Lighthouse Accessibility = 100; axe DevTools no serious issues.

---

## 6. Performance checks

- [ ] Lighthouse mobile (default throttling): Performance ≥ 95, Best Practices ≥ 95.
- [ ] Network tab, "Slow 4G", cache disabled: office readable within ~2 s.
- [ ] Transfer size ≤ 150 KB (excluding optional fonts); JS ≤ 40 KB gz.
- [ ] Performance panel: no long tasks > 50 ms after load; rAF loop paused when tab hidden.
- [ ] No layout shift when the ticket appears (space reserved or below the fold flow).

---

## 7. Judge simulation (do this 3 times, with someone who hasn't seen it)

1. Give them only the live URL. Say nothing.
2. Watch: do they find the bell within 5 seconds? Do they understand it's a 404?
3. Ask them to "get lost on purpose" — they type 5 nonsense URLs. Count how many surprised them.
4. Ask them to find the pricing page from `/prcing` — time it (target < 10 s).
5. Close and reopen twice. Did the third visit surprise them?
6. Open DevTools → Network: is the status 404?
7. Ask: "What would you screenshot?" If they don't pick the ticket, improve the ticket.

---

## 8. Jar and noticeboard abuse tests

- [ ] Post 20 jar updates or notes in a minute → 429, Mothball's "two hands" line, no crash.
- [ ] `POST /api/jar` with `ch: "<script>"`, `ch: "ab"`, `kind: "x"`, 50 edits → 422, nothing stored.
- [ ] Note with a URL → blocked with Mothball's line.
- [ ] Note with a filtered word → hidden, polite line.
- [ ] Typed paths are never sent to the server (only single letters).
- [ ] `SHELF_READONLY=true` → read-only line, GET still works.
- [ ] API returns 500 → page fully usable, no console errors.
