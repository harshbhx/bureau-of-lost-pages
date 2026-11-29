# 19-AGENT-VERIFY.md — let the agent see and check its own work

Coding agents write UI blind. The fix is a loop: **build → screenshot → look → fix**, plus automatic checks for accessibility, console errors and the 404 status. Set this up in the first hours (it's part of the build, so it's written in-window), then every PR uses it.

---

## 1. The loop for every visual PR

1. `npm run dev` (or use the deployed preview URL).
2. `npm run shots` → Playwright saves screenshots of each state at 360, 768 and 1440 px into `shots/<branch>/` (git-ignored).
3. The agent opens the screenshots and compares them against 04-WIREFRAMES and 02-DESIGN. It lists what's off (spacing, contrast, overlap, cut-off text) and fixes it.
4. `npm run verify` → keyboard-path tests + axe + console-error check + `check-404` against the URL.
5. The PR description gets **before/after screenshots** of the changed state (the "before" from `main`, the "after" from the branch). Judges reading the repo see a careful process; you see regressions immediately.

## 2. What the screenshot script covers (`test/shots.spec.mjs`, written in-window)

| State | How to reach it | Widths |
|---|---|---|
| First load, asleep | `/prcing` | 360, 768, 1440 |
| Quick-link shown | `/prcing`, wait 3.5 s | 360, 1440 |
| Tiles offered | `/prcing`, press `B`, wait for tiles | 360, 1440 |
| Ticket found | `/prcing`, `B`, click "Fix it all" | 360, 1440 |
| Ticket maybe | `/pr`, `B` | 360, 1440 |
| Ticket none | `/asdfghjk`, `B` | 360, 1440 |
| Bot | `/wp-admin`, `B` | 360 |
| Hindi / Spanish | `/prcing`, switch language, `B` | 360, 1440 |
| Returning (visit 3) | set localStorage `visits: 3`, load `/prcing` | 1440 |
| Reduced motion | `page.emulateMedia({ reducedMotion: 'reduce' })` | 1440 |
| No JS | `javaScriptEnabled: false` | 360 |
| Offline | `context.setOffline(true)` after first load, reload `/nope` | 1440 |
| Back room | `/prcing`, `B` ×4, wait 1.2 s, `B` ×4 | 1440 |

Use `page.clock` or explicit waits for animations; disable the torch idle drift in tests via a `?test=1` flag so screenshots are stable.

## 3. Automatic checks (`npm run verify`)

- **Accessibility:** `@axe-core/playwright` on each state above; fail on any `serious` or `critical` violation (WCAG 2.x A/AA tags).
- **Keyboard path:** Tab from the top; assert the focus order (skip link → language → sound → voice → bell → tiles → ticket → jar → noticeboard → escape bar) and that Enter on "Put the letter back" completes the fix.
- **Console:** collect `page.on('console')` errors and warnings and `page.on('pageerror')`; fail on any.
- **Status:** `tools/check-404.sh` against the URL (plain and navigation headers).
- **Budgets:** read the network log for `/nope`; fail if transferred JS > 40 KB gz or total > 150 KB (05-ARCHITECTURE §14).

## 4. Before/after references (for judges and for us)

Use these as the README's "before → after" block and in the write-up.

| | A typical 404 (before) | Bureau of Lost Pages (after) |
|---|---|---|
| First second | "404 Not Found", maybe a joke illustration | A dark office, a sleeping clerk, a plain sentence explaining what happened, and the way out already visible |
| The mistake | Ignored | The exact letter you dropped, handed back to you as a tile |
| Getting home | One "Home" button | Home, Back, Search, plus "Looking for Pricing? →" after 3 seconds |
| Second visit | Identical | Mothball remembers you; by the third visit you have your own shelf |
| Other people | Invisible | A jar filling with every letter the internet dropped tonight |
| Languages | English | English, Hindi, Spanish |
| Without JS / offline / reduced motion | Often broken | Still a working, helpful 404 |

Capture a real "before": screenshot a plain default 404 (e.g. the platform's default page before our `404.html` exists, at G1) and an "after" at G5. Put both in the README.

## 5. Prompt snippet to add to any visual task

```
After implementing, run `npm run shots` and look at every screenshot for this state at 360 and
1440 px. List anything that differs from docs/04-WIREFRAMES.md and docs/02-DESIGN.md
(spacing, alignment, contrast, cut-off or overlapping text, focus rings). Fix them, re-shoot,
then run `npm run verify`. Put before/after screenshots in the PR description.
```
