# Bureau of Lost Pages — planning pack

> **Read this first.** Everything in this folder is the *planning pack*, written before kickoff (the rules allow planning and tool setup). It describes a night-time lost property office. At kickoff the brief offered three worlds and we chose **Cute: The Pocket Post Office**; `01-DESIGN-THINKING.md` §12 records that decision and what changed. For what was actually built, read the [README](../README.md) at the repo root and the code.

> A 404 page that is a lost-property office. A moth named **Mothball** works the night desk, logs every broken link as a lost item, searches the shelves, and hands back the page you meant — or admits, honestly, that it isn't here.

**Event:** haX.baby 404 Hackathon · kickoff **Sun 29 Nov 2026, 17:17 IST** · deadline **Mon 30 Nov 2026, 17:17 IST**
**Team:** Harsh Bhanushali (+ up to 2) + coding agents
**This pack is planning only.** The rules say: "You can plan, sketch and set up your tools" and "The code and design you submit must be made after the problem statement is released." So nothing here is code, final art or final copy. All of that is made in the window, from these docs.

---

## Start here

1. **Today:** `00-RUNBOOK.md` Phase 0 (register, `bash tools/preflight.sh`, repo, issues). Every agent reads `14-AGENT-KNOWLEDGE.md` and `16-DECISIONS.md` first.
2. **At kickoff:** `00-RUNBOOK.md` Phase 1 + `10-ADAPT.md` (decide Go / Adapt / Switch in 20 minutes).
3. **During the build:** paste the prompts from `13-PROMPTS.md`; work the GitHub issues in order.
4. **Submit:** `09-SUBMISSION.md`.

---

## Files

| File | What it is |
|---|---|
| `../AGENTS.md` | Rules for coding agents: hard constraints, stack, commands, git workflow, definition of done |
| `00-RUNBOOK.md` | Step-by-step from now to submission: pre-kickoff checklist, kickoff script, hour-by-hour build table, gates, cut list |
| `01-DESIGN-THINKING.md` | **The main doc.** The idea, why it wins, the world's rules, second-by-second experience, the letter-tiles mechanic, the jar, Mothball, languages, features F0–F16, what we cut, **§12 kickoff adaptation**, 58 mistakes to avoid |
| `02-DESIGN.md` | Design spec: principles, colour tokens (contrast-checked), typography, layout, scene layers, Mothball spec, motion, sound, voice, accessibility |
| `03-COMPONENTS.md` | 26 component specs (anatomy, states, behaviour, a11y, acceptance) + build order |
| `04-WIREFRAMES.md` | Low-fi sketches of every state, desktop and mobile, + a paper-sketch checklist |
| `05-ARCHITECTURE.md` | Repo layout, Cloudflare config (and the Worker passthrough trap), ledger, guesser algorithm + edit script, jar/noticeboard API + D1, memory, seeding, i18n, service worker, budgets |
| `06-COPY.md` | Mothball's character bible, voice rules, all UI strings in EN/HI/ES, state lines |
| `07-TASKS.md` | 35 tickets (T01–T70) with owner, priority, estimate, refs, acceptance |
| `08-TESTING.md` | 40 guesser cases, unit tests, QA matrix, status-code script spec, accessibility, performance, judge simulation, abuse tests |
| `09-SUBMISSION.md` | Form answers, README structure, story outline, 60-second recording script, AI disclosure template |
| `10-ADAPT.md` | Kickoff playbook: decision table, theme reskins, given-character mode, format layers, constraint mode, fallback concept |
| `11-REFERENCES.md` | Event sources, moodboard, per-component technique references, fonts, Cloudflare docs, algorithms, a11y tools |
| `12-WINNING.md` | How to stand out: what to avoid, our 3 differentiators, the judge's 2-minute walkthrough, rubric self-check |
| `13-PROMPTS.md` | Copy-paste prompts for each build phase + emergency prompts |
| `14-AGENT-KNOWLEDGE.md` | 46 verified facts and gotchas (judging, Cloudflare routing, `/404` trap, D1, rate limits, speech, audio, iOS, CSS, a11y, service worker, GitHub signing), with sources |
| `15-COMMANDS.md` | Exact commands: git signing, issue → PR → merge, dev, deploy, verify, D1, rollback, Lighthouse, freeze |
| `16-DECISIONS.md` | 24 decisions already made (with rejected options), so agents don't re-debate |
| `17-BREAK-TESTS.md` | 35 ways judges will try to break it, each with the expected result |
| `18-TOOLKIT.md` | Vetted outside parts with licence, size and verdict: ZzFX sound, native animation + View Transitions + `linear()` springs, Lucide icons, Uiverse (reference), game libraries for a game brief, Playwright + axe, Cloudflare agent docs/skills, credits template |
| `19-AGENT-VERIFY.md` | Build → screenshot → look → fix loop, state list for screenshots, automatic checks, before/after table for the README |
| `20-COMPONENT-RESEARCH.md` | Researched 29 Nov: event-page re-check, Nov 2026 browser-support cheat sheet, build notes per component (torch, Mothball, tiles, ticket/stamp, jar…), game-feel checklist, CC0/MIT assets, Modern Web Guidance + Chrome DevTools MCP for agents |
| `../tools/preflight.sh` | Checks a laptop is ready: node, wrangler, gh, jq, git identity, signing |
| `../tools/create-issues.sh` | Creates labels + 35 GitHub issues from the tasks |

---

## Name

**Bureau of Lost Pages**, clerk **Mothball**. Tagline: *"Every wrong turn gets a claim ticket."*
Alternatives: Claim Ticket #404 · The Lost Link Office · Shelf No. 404 · Mothball's Night Desk · Department of Wrong Turns.

## Pitch (for judges)

> Most 404 pages say "nothing here." Ours says "someone lost this — let's look for it." The Bureau of Lost Pages is a night-shift lost-property office run by Mothball, a nervous moth clerk who follows your torch-light cursor, reads your broken URL off a luggage tag, and works out exactly which letter you dropped — and hands it back so you can put it in yourself. Every letter anyone drops lands in a shared jar on the desk, so the office fills up as the internet gets lost. Come back three times and Mothball starts a shelf in your name.

## Honesty notes

- The guessing alone isn't original (many entries will do it). The office, the moth's light rule, putting the letter back and the shared letters jar are.
- Browser voices can sound robotic. The character must work with the voice off.
- Art and writing decide most of the score. The code is the easy part.
- The brief can change things at kickoff. The engine survives any brief; the skin may not (`10-ADAPT.md`).
