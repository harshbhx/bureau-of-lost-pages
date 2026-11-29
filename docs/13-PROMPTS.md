# 13-PROMPTS.md — copy-paste prompts for your coding agents

One prompt per phase. Each assumes the repo has `AGENTS.md` at the root and this pack in `docs/`, plus GitHub issues created from `07-TASKS.md`. Paste only **after kickoff (17:17 IST Sunday)**.

Fill `<…>` before pasting. Every prompt ends with the same workflow line, so the agent follows Harsh's git rules.

> **Workflow line (already included below):** Follow AGENTS.md §4: one issue at a time, branch `T<id>-<slug>`, logical commits authored as Harsh Bhanushali <bhanushaliharsh434@gmail.com>, signed, no Co-Authored-By or AI trailers, PR with "Closes #<n>", squash-merge, delete branch, never leave a PR open.

---

## P0 — Kickoff briefing (paste into both agents at ~17:45)

```
Read AGENTS.md and docs/01-DESIGN-THINKING.md. The official problem statement is:
<paste it>
Our kickoff decision (docs/10-ADAPT.md): <Go | Adapt: … | Switch: …>.
I have written it into docs/01-DESIGN-THINKING.md §12. Summarise in 5 bullets what changes for the
build compared to the docs, list any issues to add/close, then wait for my go.
```

## P1 — B: foundation (T01, T02, T03) — target 19:17

```
Read AGENTS.md, docs/14-AGENT-KNOWLEDGE.md §B, docs/16-DECISIONS.md, docs/05-ARCHITECTURE.md §2–4 and §12, docs/03-COMPONENTS.md C01, C06,
C23, C24, and docs/02-DESIGN.md §4–6. Work issues T01, T02, T03 in order.
- Scaffold the repo exactly as 05-ARCHITECTURE §2 (package.json scripts, wrangler.toml with
  [assets] not_found_handling="404-page", run_worker_first=["/api/*","/404","/404.html"],
  D1 binding using database_id <id>, SHELF_LIMITER rate-limit binding).
- src/worker.js: /api/* returns JSON 404 for now; /404 and /404.html return
  env.ASSETS.fetch(new Request(new URL('/__not_a_page__', url), request)); EVERY other path
  returns env.ASSETS.fetch(request). Never return a bare 404 for pages.
- CSP as a <meta> tag (D14).
- public/404.html: skip link, Sign, EscapeBar, noscript sitemap placeholder, critical CSS
  tokens. Absolute asset paths only.
- tools/check-404.sh already exists (pre-kickoff tooling); run it with SITE_URL set.
- public/data/ledger.json per 05-ARCHITECTURE §4 with EN titles; HI/ES titles may be
  TODO(i18n) for now.
Deploy, then run check-404 and show me the table. Also tell me the live URL.
Follow AGENTS.md §4 (issue → branch → logical signed commits as Harsh, no AI trailers →
PR "Closes #n" → squash-merge → delete branch).
```

## P2 — A: scene and character (T10–T14) — target 23:17

```
Read AGENTS.md, docs/14-AGENT-KNOWLEDGE.md §F–G, docs/02-DESIGN.md §3–7, §10–11, docs/03-COMPONENTS.md C07–C12 and
docs/04-WIREFRAMES.md W1–W3, W9. Work T10 → T14 in order.
- Draw the office as inline SVG in public/404.html with the exact layer ids. No text in SVG;
  overlays are HTML. aria-hidden on the SVG.
- Draw Mothball as an ORIGINAL character with the listed groups and 6 expression classes.
  <Optional: my paper sketch notes: …>
- scene.js: torch (overlay with a hole moved by transform, D12; one rAF loop, paused when hidden), pupils/antennae lerp,
  asleep breathing, reduced-motion = fully lit static scene, forced-colors = no torch.
- Bell button (C11) and ClerkLine (C12) wired to placeholder lines from i18n.js.
Check at 360 px and 1440 px, keyboard, reduced motion, zero console errors. Deploy and run
check-404.
Follow AGENTS.md §4.
```

## P3 — B: guesser and mini-site (T04, T20–T23) — target 23:17

```
Read docs/05-ARCHITECTURE.md §4–5 and docs/08-TESTING.md §1–2. Work T20, T21, T22, then
T04 and T23.
- guesser.js exactly as specified: normalisation, bot detection, OSA Damerau–Levenshtein,
  scoring formula, thresholds, explanation kinds, and the `edits` script for 1–3 edits
  (05-ARCHITECTURE §5.6). Pure, no DOM. Add test/letters.test.mjs: applying edits yields the
  page path.
- test/guesser.test.mjs with ALL 40 cases + the property test (500 random strings never
  return a path outside the ledger) + determinism. Tune thresholds only if a case fails;
  record final values in 05-ARCHITECTURE §5.5.
- scripts/build-pages.mjs: generate every ledger page as public/<path>.html (D03), sitemap.html, search.html (no-JS list),
  inline the ledger into 404.html between markers, fill the noscript sitemap.
- EscapeBar search: with JS run guess() and hand the result to the clerk; without JS go to
  /search?q=.
Run npm test and show the results table. Deploy; run check-404.
Follow AGENTS.md §4.
```

## P4 — A+B: the clerk, the ticket and the letter tiles (T15, T16, T18, T19) — target 03:17

```
Read docs/01-DESIGN-THINKING.md §4–5, docs/02-DESIGN.md §8.4–8.5, §9, §11,
docs/03-COMPONENTS.md C12–C15 and C18, and docs/04-WIREFRAMES.md W2–W6 (incl. W4b).
Also build letters.js (C18): tiles for insert/delete/swap/replace + "Fix it all", buttons first,
drag as a bonus, never blocking "Take me there"; and the T19 quick path. Implement clerk.js (state machine ASLEEP → WAKING →
READING → SEARCHING → RESULT, plus BACK_ROOM hook) and the ClaimTicket with variants
found/maybe/none/bot, the seeded ticket number, and the stamp.
- Precompute the guess on load so the result is instant after the 1.2 s search animation.
- Focus moves to the first ticket action; the live region announces the result once.
- Lines come from i18n.js keys in docs/06-COPY.md §3 (English now).
Test /prcing, /abuot, /pr, /asdfghjk, /wp-admin, /🙂 live. Deploy; run check-404.
Follow AGENTS.md §4.
```

## P5 — A: sound and voice (T30, T31)

```
Read docs/14-AGENT-KNOWLEDGE.md §D–E, docs/16-DECISIONS.md D09–D11, docs/18-TOOLKIT.md §1, docs/02-DESIGN.md §12–13 and docs/03-COMPONENTS.md C04, C05, C11. Implement sound.js
with ZzFX micro (self-hosted, MIT credit) using these parameter arrays from the designer: <paste>.
(Audio unlocked inside the first bell press; master mute;
ambient hum after the first ring) and voice.js (voice picked by language; mood params;
cancel before speak; HI/ES fallback note; hidden toggle if unsupported). Both toggles
persist. Nothing may play before the bell. Zero console errors in Firefox and Safari where
APIs differ. Follow AGENTS.md §4.
```

## P6 — B: the jar and noticeboard (T40–T43)

```
Read docs/14-AGENT-KNOWLEDGE.md §C, docs/15-COMMANDS.md §6, docs/05-ARCHITECTURE.md §7–8 and docs/03-COMPONENTS.md C16–C20. Write the D1
migration, the /api/jar and /api/notes GET/POST endpoints with validation
(sanitize.js + tests), rate limiting, the SHELF_READONLY switch, memory.js, and shelf.js
(2 s timeout, local-only fallback, log ONLY after the bell, render via textContent).
Apply the migration remotely. Test two browsers syncing and the abuse list in
docs/08-TESTING.md §8. Deploy; run check-404 (it must still pass with the Worker in front).
Follow AGENTS.md §4.
```

## P7 — A: moods, regulars, languages, secret (T32, T17, T33, T34)

```
Read docs/05-ARCHITECTURE.md §9–10, docs/06-COPY.md (all), docs/03-COMPONENTS.md C03,
C20, C21 and docs/04-WIREFRAMES.md W7–W8. Implement seeded moods and line variants,
the regulars' shelf for visit 3+, full EN/HI/ES strings (Hindi and Spanish text from
06-COPY, I will review Hindi), the language switch, and the 4·0·4 back room with 5
seeded cards. Add test/i18n.test.mjs (key parity). Follow AGENTS.md §4.
```

## P8 — B: offline (T50)

```
Read docs/05-ARCHITECTURE.md §11. Implement /sw.js and sw-register.js. Online responses
must pass through unchanged (404 stays 404). Offline: cached office for unknown paths with
the offline line; cached pages for known ones. Test in DevTools offline mode and show me.
Follow AGENTS.md §4.
```

## P9 — both: accessibility and performance (T51, T52)

```
Run every check in docs/08-TESTING.md §3, §5 and §6, all 35 attacks in docs/17-BREAK-TESTS.md, `npm run shots` + `npm run verify` (docs/19-AGENT-VERIFY.md), and docs/12-WINNING.md §4. Fix every
failure. Report: Lighthouse mobile scores, total transfer size, JS size, the QA matrix
filled in, and anything you could not fix. Follow AGENTS.md §4.
```

## P10 — B: README and submission (T61, T62)

```
Read docs/09-SUBMISSION.md and docs/06-COPY.md §6. Write the root README.md for judges
(pitch, screenshot placeholder path, try-links, how it works, run steps, accessibility,
side quests actually shipped, AI disclosure using our real tools, credits, licence).
Draft the write-up (150–250 words) from §3. Give me the exact text for each form field.
Follow AGENTS.md §4.
```

---

## Add to every visual prompt

```
After implementing, run `npm run shots` and look at every screenshot for this state at 360 and
1440 px. List anything that differs from docs/04-WIREFRAMES.md and docs/02-DESIGN.md
(spacing, alignment, contrast, cut-off or overlapping text, focus rings). Fix them, re-shoot,
then run `npm run verify`. Put before/after screenshots in the PR description.
```

## Emergency prompts

**404 status broke**
```
STOP all other work. Run npm run check-404 -- <url> and curl -sI on /nope with and without
the header "Sec-Fetch-Mode: navigate". Find why any unknown path doesn't return 404 with
the office HTML. The Worker must return env.ASSETS.fetch(request) for every non-/api path.
Fix, deploy, re-run check-404, show me the table.
```

**Console errors**
```
Open the live site in Chrome, Firefox and Safari (or list what you can't test). Collect every
console error and warning on /, /pricing, /nope, after ringing the bell, after switching
language, offline. Fix each one at its source (feature-detect, try/catch); no console.*
calls left in production code.
```

**Lighthouse dropped**
```
Run Lighthouse mobile on /nope. List the top 5 opportunities with KB/ms impact and fix them
in order, staying within docs/05-ARCHITECTURE.md §14 budgets. Don't remove features
without asking me.
```
