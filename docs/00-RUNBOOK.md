# 00-RUNBOOK.md — step by step, from now to submission

**Clock (IST):** registration closes **Sun 29 Nov 17:16** · kickoff **Sun 29 Nov 17:17** · submission window opens **Mon 30 Nov 05:17** · hard deadline **Mon 30 Nov 17:17** (late = 410 Gone).

**The line you must not cross before kickoff:** "You can plan, sketch and set up your tools." / "The code and design you submit must be made after the problem statement is released." Everything in Phase 0 respects that line. If a step makes something that would end up *in the submission* (code, CSS, SVG art, final copy), it belongs after 17:17 on Sunday.

**Status at Sun 29 Nov, 00:30 IST**
- ✅ GitHub repo created: https://github.com/harshbhx/bureau-of-lost-pages (public, empty, squash-merge only, branches auto-delete)
- ✅ D1 `bolp-shelf` created (APAC); real `database_id` is in `wrangler.toml`
- ✅ `npm install` works; `package-lock.json` exists
- ⬜ **Register on hax.baby before 17:16** and create your (solo) team in the dashboard
- ⬜ Decide: setup commits before kickoff (tools/COMMIT-PLAN.md Phase A) or first commit at 17:17
- ⬜ Laptop: `wrangler login`, `gh auth login`, global git name/email + signing, `npx playwright install chromium`
- ⬜ Laptop: install Modern Web Guidance + Chrome DevTools MCP for the agent (20-COMPONENT-RESEARCH §6)
- ⬜ Review Hindi and Spanish lines in 06-COPY

**Roles**
- **A — Art & Voice:** scene, Mothball, motion, sound, copy, Hindi/Spanish, recording.
- **B — Logic & Infra:** Worker, 404 status, ledger + mini-site, guesser + edit script + tests, jar/noticeboard API, memory, offline, accessibility plumbing, README, submission.
- Solo? Do B's column first in each block, then A's, and use the cut list (§5) earlier.

---

## Phase 0 — Before kickoff (Sat 28 → Sun 29, 16:30)

Tick these off in order.

### 0.1 Registration (do first, takes 10 minutes)
- [ ] Every member creates their own haX.baby account and registers at https://hax.baby/hack404
- [ ] One person creates the team; others join with the join code (max 3 people; each person on one team only)
- [ ] Join the event Discord and WhatsApp groups (announcements go there and on the Unstop listing)

### 0.2 Decide (30 minutes, together)
- [ ] Read README.md and `12-WINNING.md`
- [ ] Confirm the name (default: **Bureau of Lost Pages**, clerk **Mothball**)
- [ ] Confirm roles A and B
- [ ] Read `10-ADAPT.md` together so you both know the three kickoff options

### 0.3 Accounts and tools (allowed: "set up your tools")
- [ ] Run `bash tools/preflight.sh` on every laptop until it shows 0 failures
- [ ] Node 22.12+ installed (Wrangler 4 requires it); `npm i -g wrangler`; `wrangler login` works on both laptops
- [ ] GitHub CLI `gh auth login` works
- [ ] Commit signing set up so commits show **Verified** (SSH signing key added to GitHub as a *Signing key*; `git config --global gpg.format ssh`, `user.signingkey`, `commit.gpgsign true`)
- [ ] `git config --global user.name "Harsh Bhanushali"` and `user.email "bhanushaliharsh434@gmail.com"`
- [ ] Screen readers ready: NVDA (Windows) and/or VoiceOver (Mac/iPhone). Know how to turn them on and off
- [ ] A phone for testing (Android Chrome and/or iPhone Safari)
- [ ] Screen recorder ready (OBS or the OS recorder) with system audio
- [ ] Browser extensions: axe DevTools (accessibility), a contrast checker
- [ ] `npm install` then `npx playwright install chromium` (test browser for screenshots)
- [ ] Install Cloudflare skills for your coding agent: `npx wrangler whoami --install-skills` (see https://developers.cloudflare.com/agent-setup/)
- [ ] Install Modern Web Guidance for the agent: in your coding agent `/plugin marketplace add GoogleChrome/modern-web-guidance` → `/plugin install modern-web-guidance@googlechrome` → `/reload-plugins` (or `npx modern-web-guidance@latest install`)
- [ ] Add Chrome DevTools MCP so the agent can see the page, console and network: add the MCP server `npx chrome-devtools-mcp@latest` to your coding agent
- [ ] Bookmark the ZzFX Sound Designer and the linear() easing generator (18-TOOLKIT §8). Design the actual sounds and curves **after** kickoff

### 0.4 Cloudflare dry run (tooling test only, then delete)
- [ ] In a **scratch folder outside the project repo**, deploy a 2-file hello Worker: `public/404.html` with one word, `not_found_handling = "404-page"`
- [ ] `curl -sI https://<scratch>.workers.dev/nope` → `404`; also check a browser's DevTools → Network
- [ ] Check `/404` on the scratch Worker: if it returns 200, you've confirmed why D02 routes `/404` through the Worker
- [ ] Add a one-line Worker script with `run_worker_first = ["/api/*"]` that returns `env.ASSETS.fetch(request)` for non-API paths; re-check both
- [ ] **Delete the scratch Worker and folder.** You were learning the tool, not building the entry
- [x] Create the D1 database: `wrangler d1 create bolp-shelf` and note the `database_id` (done 28 Nov; id in `wrangler.toml`; **don't delete it with the scratch Worker**)

### 0.5 Repo (setup and planning only, committed **before** kickoff)
The repo folder is prepared: docs, AGENTS.md, tools (preflight, create-issues, check-404), `package.json` scripts, `wrangler.toml`, `.gitignore`, `.editorconfig`, `.nvmrc`, LICENSE, PR/issue templates and empty folders. It contains **no entry code, design or copy**.
- [ ] `npm install` (installs wrangler locally); put the real D1 `database_id` into `wrangler.toml`
- [x] Create the public GitHub repo `bureau-of-lost-pages` (empty, no README) — done 28 Nov
- [ ] Commit the setup **now, before kickoff**, in logical commits (e.g. `chore: repo setup and tooling`, `docs: add planning pack`, `docs(agents): add agent rules`) and push. Setup before kickoff is allowed; honest timestamps protect you
- [ ] Do **not** prepare entry files (HTML/CSS/JS/SVG/ledger) to commit later. Everything in `public/`, `src/`, `scripts/`, `test/`, `migrations/` is written during the window
- [ ] Turn off Dependabot (Settings → Code security). Don't add a Dependabot file
- [x] Settings → General → "Automatically delete head branches" ON (also: squash-merge only)
- [ ] Create labels and issues: `bash tools/create-issues.sh <owner/repo>` (see `tools/README.md`). Issues are plans, so they're fine before kickoff

### 0.6 Practice and sketch (allowed: "plan, sketch")
- [ ] A: paper sketches of the office and Mothball from `04-WIREFRAMES.md` and `02-DESIGN.md` §7.1. Photograph them for yourself (they're sketches; the real art is drawn in-window)
- [ ] A: in a scratch file you then **delete**, try `speechSynthesis` on your phone and laptop (voices, `voiceschanged`, iOS behaviour) and one Web Audio beep
- [ ] B: read `05-ARCHITECTURE.md` §3, §5, §7 twice. Write the guesser on paper as pseudocode if it helps; write the real code in-window
- [ ] Both: skim `11-REFERENCES.md` for the techniques you haven't used before (CSS masks, live regions, Web Audio envelopes)
- [ ] Download the optional OFL fonts (Hind, Courier Prime) to a local folder so you don't depend on a CDN. Adding them to the repo happens in-window, with credit

### 0.7 Sunday before kickoff
- [ ] Sleep properly on Saturday night; eat before 17:00 on Sunday
- [ ] 15:00: check Discord/WhatsApp for announcements
- [ ] 16:30: laptops charged, chargers, water, phone on Do Not Disturb, `wrangler whoami` and `gh auth status` both OK
- [ ] 17:10: both on a call, the hack404 page open, this runbook open

---

## Phase 1 — Kickoff (17:17–17:47, 30 minutes)

1. **17:17** Read the full problem statement together. Paste it into `01-DESIGN-THINKING.md` §12.
2. **17:25** List every new mandatory requirement (theme, character, required feature, banned tech, size limit, language).
3. **17:30** Open `10-ADAPT.md`. Pick **Go**, **Adapt** or **Switch** by 17:40, using its decision table. No debate after 17:45.
4. **17:40** Update issue priorities/labels if needed. Close issues that no longer apply; open new ones for new requirements.
5. **17:47** Start building. Paste the first prompt from `13-PROMPTS.md` into each agent.

---

## Phase 2 — Build (Sun 17:47 → Mon 15:17)

| Block | IST | A | B | Gate at end |
|---|---|---|---|---|
| H0–H2 | 17:17–19:17 | T10 scene base | T01 repo + Worker + 404 skeleton deployed; T02 check-404; T03 ledger | **G1** live URL returns 404 with sign + escape bar (curl *and* browser) |
| H2–H6 | 19:17–23:17 | T11 Mothball; T12 torch; T13 bell; T14 clerk box; T19 quick path | T05 verify harness; T04 build-pages; T20 guesser + edit script; T21 tests; T22 explanations | **G2** `/prcing`, `/abuot`, `/this-does-not-exist` → bell → correct ticket text on the live URL |
| H6–H10 | 23:17–03:17 | T15 states + animation; T16 ticket; **T18 letter tiles (with B)**; T30 sound; T31 voice | T23 search; T40 jar/notes API + D1; T41 jar client | **G3** all P0 live (incl. T18 letter tiles, T19 quick path); jar syncs between 2 browsers |
| H10–H14 | 03:17–07:17 | T32 moods; T17 regulars' shelf | T42 memory; T43 notes + filter; T50 offline | **Insurance submission 05:17–06:00** (09-SUBMISSION §1) |
| H14–H18 | 07:17–11:17 | T33 HI/ES; T34 secret | T51 accessibility; T52 performance | **G4** Lighthouse mobile ≥ 95 / 100 / 95; QA matrix green |
| H18–H22 | 11:17–15:17 | T60 recording; copy polish; ticket screenshot | T61 README; T62 submission text; bug bash with 3 friends on phones | **G5** everything final |
| H22–H24 | 15:17–17:17 | Freeze | Final `check-404`; **final submit by 16:30** | Submitted ✔ |

**Sleep:** B sleeps 01:30–04:00 (after the jar is live). A sleeps 04:00–06:30 (B handles the 05:17 insurance submit). No sleep after 13:00.

**Every 2 hours:** a 3-minute sync: done / doing / blocked / cut?

**Rule:** stuck for more than 30 minutes → ask the other person, or cut it.

---

## Phase 3 — Submit

- [ ] 05:17–06:00: insurance submission (live URL, broken link `/prcing`, repo, short write-up, AI disclosure)
- [ ] 15:17: final README, write-up, AI disclosure, recording (09-SUBMISSION)
- [ ] 16:15: `npm run check-404 -- <live>`; open the broken link on a phone in a private window
- [ ] 16:30: **final update submitted**. After this, fix only true emergencies
- [ ] 16:30: `git tag submission-final && git push origin submission-final`
- [ ] 17:17: done. No PRs left open; all issues closed or labelled `post-hackathon`
- [ ] **After 17:17: no commits, pushes, merges or tag changes at all** (last event disqualified post-deadline commits). Keep the Worker deployed and the repo public until results in December

---

## 5. Gates and cut rules

| Gate missed by > 45 min | Cut |
|---|---|
| G1 (H2) | Torch mask until G3; static scene |
| G2 (H6) | Stamp animation; moods |
| G3 (H10) | Spanish voice (keep Spanish text); secret room |
| G4 (H18) | Offline; mic (never started) |
| **Never cut** | 404 status · escape bar · guesser accuracy · text for every spoken line · keyboard access |
