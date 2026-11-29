# AGENTS.md — rules for coding agents

> Written before kickoff. The world changed at kickoff to **The Pocket Post Office** (`docs/01-DESIGN-THINKING.md` §12 wins over everything below), and sound ended up as plain Web Audio rather than ZzFX. The hard rules, conventions and git workflow below are what the build followed.

You are building **Bureau of Lost Pages**, a 404 page for the haX.baby 404 Hackathon (29 Nov 17:17 IST → 30 Nov 17:17 IST).

Read before writing any code:
1. `docs/01-DESIGN-THINKING.md` (the whole idea, mistakes to avoid; wins over other docs), `docs/02-DESIGN.md` + `docs/03-COMPONENTS.md` + `docs/04-WIREFRAMES.md` (look and behaviour), `docs/05-ARCHITECTURE.md` (how).
2. `docs/14-AGENT-KNOWLEDGE.md` (verified gotchas), `docs/16-DECISIONS.md` (don't re-debate these), `docs/15-COMMANDS.md` (exact commands), `docs/18-TOOLKIT.md` (the only outside parts allowed) `docs/19-AGENT-VERIFY.md` (how to check your own work) and `docs/20-COMPONENT-RESEARCH.md` (per-component techniques, browser support, what to avoid).
3. `docs/01-DESIGN-THINKING.md` §12 **Kickoff adaptation**. It overrides anything else in these docs.
4. Work on **one GitHub issue at a time** (issues are created from `docs/07-TASKS.md`).

---

## 1. Hard rules (breaking any of these can get the entry unranked)

1. **Unknown routes must return HTTP status 404** with the office page. After every deploy run `npm run check-404 -- <url>`. If any check fails, stop everything and fix it.
2. **The Worker must never answer a non-API path itself.** With `run_worker_first = ["/api/*"]`, a missing page can still reach the Worker script. For every path that isn't `/api/*`, the Worker returns `env.ASSETS.fetch(request)`, which applies `not_found_handling = "404-page"`. Never `return new Response(null, { status: 404 })` for pages: browsers would still get the office, but curl and other non-navigation requests would get an empty 404.
3. **Never invent a URL.** The guesser may only return paths in `public/data/ledger.json`.
4. **Home, back and search are always visible.** That means before the bell, after it, with JS off, and on phones.
5. **No runtime AI/LLM calls, no API keys in client code, no secrets in the repo.**
6. **Original work only, made during the window.** Do not copy code, art or text from existing 404 pages, templates, CodePens or packages. Open-source libraries and assets are allowed only with credit in the README; prefer none.
7. **Zero console errors and warnings** in Chrome, Firefox and Safari. Wrap optional APIs (`speechSynthesis`, `AudioContext`, `localStorage`, `serviceWorker`, `fetch('/api/…')`) in feature checks and try/catch. Fail silently: no `console.*` in production code.
8. **Absolute asset paths only** (`/assets/js/main.js`). `404.html` is served at any depth.
9. **No audio before a user gesture.** The bell is the gesture.
10. **All user-supplied text is rendered with `textContent`**, never `innerHTML`.
11. **Deadline freeze:** no commit, push, merge or tag change after **Mon 30 Nov 17:17 IST**. Last event, commits after the deadline got entries disqualified. Keep the repo public and the live URL up until results in December.
12. **`/404` must also return 404** (14-AGENT-KNOWLEDGE §B.8, 16-DECISIONS D02).
13. **Content rules:** nothing hateful, explicit, gory or harmful; no trackers, analytics, crypto miners or pop-up traps.

---

## 2. Stack and conventions

- Vanilla HTML, CSS, JavaScript (ES modules). **No frameworks, bundlers, TypeScript or CSS frameworks.** Outside parts only from 18-TOOLKIT (ZzFX for sound, inline Lucide SVGs, optionally Motion mini), self-hosted, credited in the README. Dev-only: Playwright + @axe-core/playwright.
- Cloudflare Workers static assets + D1. Config in `wrangler.toml` (05-ARCHITECTURE §3).
- Node ≥ 22.12 (Wrangler 4 requires it) for scripts and tests (`node --test`).
- Formatting: 2 spaces, single quotes, semicolons, max line 100.
- Files `kebab-case.js`; functions `camelCase`; CSS classes `kebab-case`, BEM-ish for components (`ticket__stamp`).
- Small single-purpose modules (05-ARCHITECTURE §6). Pure logic (`guesser.js`, `seed.js`, `sanitize.js`) never touches the DOM, so Node can test it.
- CSS custom properties from 02-DESIGN §4 in `:root`. Animate only `transform` and `opacity`.
- Every user-facing string comes from `i18n.js` via `t('key')`.
- Accessibility (02-DESIGN §10, 03-COMPONENTS) is part of every issue, not a later pass.
- Every animation respects `prefers-reduced-motion`.
- Each module starts with a 2–3 line header comment saying what it does. Other comments explain *why*.

---

## 3. Commands

| Command | What it does |
|---|---|
| `npm run dev` | `wrangler dev` |
| `npm test` | `node --test test/` |
| `npm run build-pages` | Generate mini-site pages + sitemap from the ledger; inline the ledger into `404.html` |
| `npm run deploy` | `wrangler deploy`, then `check-404` against the live URL |
| `npm run check-404 -- <url>` | Status-code checks (08-TESTING §4) |

---

## 4. Git workflow (Harsh's rules — follow exactly)

- **Author:** every commit is authored as `Harsh Bhanushali <bhanushaliharsh434@gmail.com>`.
  `git config user.name "Harsh Bhanushali"` · `git config user.email "bhanushaliharsh434@gmail.com"`
- **No AI co-author lines.** Never add `Co-Authored-By:` or any AI attribution trailer to commit messages.
- **Commits are verified.** Sign commits (`git config commit.gpgsign true` with Harsh's SSH or GPG key registered on GitHub), or merge through GitHub so the merge commit is verified. Check that the badge says **Verified** on GitHub.
- **Commit logically:** each commit is one coherent change (grouped files), not one file per commit and not one giant commit.
- **Message format:** Conventional Commits, `type(scope): summary`, imperative, ≤ 72 chars, plus a short body when useful. Examples: `feat(guesser): score candidates with Damerau-Levenshtein`, `fix(worker): pass non-API paths to assets`, `test(guesser): cover swapped-letter typos`.
- **Issues and PRs only for big changes.** Since the evening of 29 Nov, small changes go straight to `main` as logical commits; no issue or PR for them. If a PR is opened, it is squash-merged and never left open.
- No Dependabot config. Never commit `.env`, `.dev.vars`, `node_modules/` or `.wrangler/`.
- Never force-push `main`.
- During the hackathon, speed matters: one person may merge their own PR once checks pass.

---

## 5. Definition of done (every issue)

- [ ] Acceptance criteria in the issue are met
- [ ] Works at 360 px and 1440 px
- [ ] Keyboard-only path works; focus visible
- [ ] Reduced motion respected
- [ ] Zero console errors/warnings
- [ ] Visual changes: `npm run shots` reviewed at 360/1440 px, before/after screenshots in the PR
- [ ] `npm run verify` passes (axe, keyboard path, console, budgets)
- [ ] Pure logic has tests; `npm test` passes
- [ ] If deployed: `check-404` passes
- [ ] New strings exist in all three languages (English placeholder allowed until T33, marked `TODO(i18n)`)
- [ ] PR merged, branch deleted, issue closed

---

## 6. Don't

- Add features not in 01-DESIGN-THINKING without asking.
- Put text inside the SVG (use HTML overlays, 02-DESIGN §6).
- Block the page on the jar/noticeboard API.
- Send anything to the server before the bell is rung (the page request itself aside). Only single letters go to the jar; the museum keeps near misses of real pages only (`src/museum.js`), and the exhibit lookup stores nothing.
- Store IPs, query strings or token-like strings.
- Use `alert`, `confirm`, `prompt`, or external CDNs (CSP is `'self'`).
- Touch `not_found_handling`, `run_worker_first` or the Worker passthrough without re-running `check-404`.

When unsure, choose the simpler, smaller, more accessible, more honest option. If a choice affects the judges' first 5 seconds, the 404 status or the way home, stop and ask Harsh.
