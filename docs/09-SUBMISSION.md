# 09-SUBMISSION.md — what we hand in

Submit through the haX.baby dashboard. Any teammate can submit and update until **Mon 30 Nov 17:17 IST**. Plan: **insurance submit 05:17–06:00**, **final update by 16:30**.

---

## 1. Form fields (from hax.baby/hack404)

| Field | Our answer |
|---|---|
| Live URL | `https://<final-host>/` |
| One broken link | `https://<final-host>/prcing` (shows the typo recovery; better than a nonsense link) |
| Public repository | `https://github.com/<user>/bureau-of-lost-pages` |
| Short story of the idea and how we built it | §3 below (fill in-window) |
| AI tools used and what for | §5 below |
| Optional 60-second recording | §4 below |

**Last event's disqualification reasons** (https://hax.baby/baby-results): commits after the deadline, no working live link, broken/private/empty repo. So: freeze git at 16:30, keep the Worker deployed for weeks, check the repo opens in a logged-out browser.

Pre-submit checks: run `npm run check-404 -- <live url>`; open the broken link in a private window on a phone; confirm the repo is public and the README renders.

---

## 2. README structure (judge-facing, in the repo root)

1. **One-line pitch** (06-COPY §6) + a screenshot of the claim ticket.
2. **Try it:** live link · broken links to try: `/prcing`, `/abuot`, `/cost`, `/कीमत`, `/asdfghjk`, `/wp-admin` · tip: "Come back three times."
3. **How it works** (5 bullets): real 404 via Cloudflare `not_found_handling`; guesser (Damerau–Levenshtein + aliases, never invents URLs); letter tiles from the edit script; shared letters jar + noticeboard (Worker + D1, sanitised); memory (localStorage); voice + synthesized sound after the bell.
4. **Run locally:**
   ```
   npm install
   npx wrangler d1 migrations apply bolp-shelf --local
   npm run build-pages
   npm run dev
   npm test
   ```
5. **Notes for judges:** "iPhone: turn off silent mode to hear Mothball (we don't override your audio so your music keeps playing)." "Come back three times."
6. **Accessibility & performance:** what we did (text for every spoken line, keyboard bell, reduced motion, Lighthouse scores).
7. **Side quests covered:** guestbook ✔ · guesses the way back ✔ · sound with mute ✔ · works offline ✔ · secret ✔ · three languages ✔ (adjust to what shipped).
8. **AI disclosure** (§5).
9. **Credits:** use the template in 18-TOOLKIT §10; fonts (OFL) if used; team; licence (MIT).

Keep sections 1–2 within the first screen.

---

## 3. Story (outline — write the final text in-window, ~150–250 words)

- **The spark:** most 404s say "nothing here". We asked: what if a lost page were treated like a lost umbrella — handed in, logged, searched for, returned?
- **The world:** a night-shift lost-property office; a moth clerk because moths live among stored things and fly to light — so your cursor is his lamp.
- **The helpful core:** he works out exactly which letter you dropped, and never invents a page.
- **The weird core:** every wrong turn anyone makes becomes a parcel on a shared shelf; the office fills up as the internet gets lost; he remembers regulars.
- **How we built it in 24 hours:** vanilla JS, inline SVG, Web Audio synthesis (no audio files), browser speech, Cloudflare Worker + D1, two people splitting art and logic.
- **What we'd do next:** (one line, honest).

---

## 4. 60-second recording script

| Time | Shot | On screen |
|---|---|---|
| 0–5 s | Type `/prcing` in the address bar, Enter | Dark office, sleeping Mothball, torch following cursor |
| 5–12 s | Ring the bell | Ding, wake, "Item handed in: prcing" (voice) |
| 12–20 s | Flight to shelves, drawer, ticket slides up, stamp | "You dropped an *i* — I kept it safe." |
| 20–25 s | Click "Take me there" | Real Pricing page |
| 25–32 s | Type `/asdfghjk` | "…and I definitely didn't eat it." NOT ON FILE |
| 32–40 s | Put the letter back; pan to the jar; pin a note | Tile flies in, jar fills, "Most dropped: e", note pinned |
| 40–46 s | Switch to हिं | Hindi line + ticket |
| 46–52 s | Reload twice | "Ah, my regular. I've started a shelf for you." |
| 52–57 s | Ring 4·0·4 | Back room glimpse |
| 57–60 s | DevTools Network | Status **404** highlighted |

Record at 1080p, system audio on, cursor visible. Chrome (best voice support). No music. Caption the voice lines in the video in case judges watch muted.

---

## 5. AI disclosure (template — make it accurate to what you actually used)

> **AI tools used**
> - **Claude (Anthropic)** — before the hackathon window, for research and planning: idea comparison, rubric analysis, and these planning documents (design-thinking doc, design spec, architecture plan, task list). No code, art or final copy was produced before kickoff.
> - **<Coding agent name>** — during the window, for writing code from our specs (guesser, Worker API, service worker, tests) under our review. Every file was reviewed and committed by us.
> - **<Any other tool>** — <what for>.
> All character art, the concept, and the final copy were made by the team during the window (adjust if AI helped with any of these — say exactly what).

Undisclosed AI use can disqualify an entry. When in doubt, disclose more.

---

## 6. Screenshot list (for README and socials)

1. The claim ticket with RECOVERED stamp (hero image).
2. The office at first load (asleep, torch).
3. Putting the letter back (the tile mid-flight) and the jar.
4. Hindi ticket.
5. DevTools showing 404.
