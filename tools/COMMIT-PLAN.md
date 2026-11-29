# COMMIT-PLAN.md — what to commit, and when

Every commit is made at the real moment the work happens. Author: `Harsh Bhanushali <bhanushaliharsh434@gmail.com>`, signed, no AI co-author lines (AGENTS.md §4).

```
Now ──── Sun 17:16 ─┬─ 17:17 kickoff ─────────────── Mon 16:30 ─ 17:17 deadline ── after
 Phase A: setup     │  Phase B: the build (in-window)   Phase C: freeze      NOTHING
 (allowed, honest   │  every entry file is born here    tag + submit         (no commits,
  timestamps)       │                                                         pushes, tags)
```

---

## Phase A — setup (before kickoff, at the real time you do each step)

| # | When | Files | Message |
|---|---|---|---|
| A1 | After `npm install` works | `.gitignore` `.editorconfig` `.nvmrc` `LICENSE` `package.json` `package-lock.json` | `chore: initial repo configuration` |
| A2 | After `wrangler d1 create bolp-shelf` (real `database_id` pasted) | `wrangler.toml` | `chore(cloudflare): add Worker config with assets, D1 and rate limiter` |
| A3 | After `bash tools/preflight.sh` passes | `tools/` | `chore(tools): add preflight, issue creation and 404 check scripts` |
| A4 | After reviewing the docs (name, Hindi/Spanish lines) | `docs/` | `docs: add planning pack` |
| A5 | Sunday afternoon, before 17:00 | `AGENTS.md` `CLAUDE.md` `README.md` `.github/` `public/` `src/` `scripts/` `test/` `migrations/` (empty folders with `.gitkeep`) | `docs(agents): add agent rules, GitHub templates and project folders` |
| — | Right after A5 | `git push -u origin main` · `bash tools/create-issues.sh harshbhx/bureau-of-lost-pages` | — |
| — | ~17:10 Sunday | `git tag pre-kickoff-setup && git push origin pre-kickoff-setup` | — |

**Never in Phase A:** anything inside `public/` (except `.gitkeep`), `src/`, `scripts/`, `test/`, `migrations/` with real content. No HTML, CSS, JS, SVG, ledger or copy.

---

## Phase B — the build (Sun 17:17 → Mon 16:30)

Every change: **issue → branch `T<id>-<slug>` → logical commits → PR "Closes #n" → squash-merge → delete branch.** These are the commits you'll make (or ask me / your agent to make) as each piece is built.

| Block (IST) | Issues | Typical commits on the branch |
|---|---|---|
| 17:17–19:17 | T01, T03, (T02 run) | `feat(worker): pass non-API paths and /404 to assets` · `feat(404): add sign, escape bar and noscript sitemap` · `feat(data): add page ledger` |
| | T10 | `feat(scene): draw office base in inline SVG` |
| 19:17–23:17 | T05 | `test: add screenshot and verify harness` |
| | T04 | `feat(build): generate pages, sitemap and search from ledger` |
| | T20–T22 | `feat(guesser): normalise and score with Damerau-Levenshtein` · `feat(guesser): add edit script and explanations` · `test(guesser): cover 40 cases and property tests` |
| | T11–T14, T19 | `feat(scene): add Mothball and expressions` · `feat(scene): add torch and gaze` · `feat(bell): add bell button` · `feat(clerk): add clerk line box` · `feat(sign): add quick link after idle` |
| 23:17–03:17 | T15, T16, T18 | `feat(clerk): add state machine` · `feat(ticket): add claim ticket and stamps` · `feat(letters): add put-back, pluck and swap tiles` |
| | T30, T31 | `feat(sound): add ZzFX sounds and mute` · `feat(voice): add speech with language fallback` |
| | T23, T40, T41 | `feat(search): run guesser from escape bar` · `feat(api): add jar and notes endpoints with D1` · `feat(jar): add spare letters jar` |
| 03:17–07:17 | T32, T17, T42, T43, T50 | `feat(clerk): add seeded moods` · `feat(memory): add visits and regulars shelf` · `feat(notes): add noticeboard with filter` · `feat(offline): add service worker` |
| **05:17–06:00** | — | **Insurance submission** (no commit needed) |
| 07:17–11:17 | T33, T34, T51, T52 | `feat(i18n): add Hindi and Spanish` · `feat(secret): add back room` · `fix(a11y): …` · `perf: …` |
| 11:17–15:17 | T61, T62 | `docs(readme): write judge-facing README` · `docs: add credits and AI disclosure` |

Before every merge: `npm test`, `npm run verify`, and after deploy `npm run check-404 -- <url>`.

---

## Phase C — freeze (Mon 15:17 → 17:17)

| When | Action |
|---|---|
| 15:17 | No new features. Fixes only. |
| 16:15 | Final `check-404`, phone test, `gh pr list --state open` must be empty |
| 16:30 | `git tag submission-final && git push origin submission-final` → **final submission** |
| 16:30–17:17 | Only a true emergency fix (then re-tag); otherwise touch nothing |
| **After 17:17** | **No commits, pushes, merges or tag changes. Keep the Worker deployed and the repo public until results in December.** |

---

## What git ignores (`.gitignore`)

`node_modules/` · `.wrangler/` · `.dev.vars*` · `.env*` · `.DS_Store` · editor folders · logs · Lighthouse reports · `coverage/` · `shots/` · `test-results/` · `playwright-report/`. Secrets never go in the repo.
