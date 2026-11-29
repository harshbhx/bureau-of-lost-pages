# 10-ADAPT.md — kickoff adaptation playbook

The exact brief is sealed until **Sun 29 Nov 17:17 IST**. The page says "The problem statement released at kickoff sets the exact brief." The core (an error page, real 404, way home, rubric) is already public. This file decides in under 20 minutes what changes.

**Principle:** the *engine* survives any brief: the 404 setup, guesser + letter tiles, jar/noticeboard, memory, voice/sound, i18n, accessibility and tests. The *skin* (office, moth, copy) is what we adapt.

---

## 1. Decision table (17:30–17:40)

Answer these in order. The first "yes" decides.

| # | Question | If yes |
|---|---|---|
| 1 | Does the brief **ban** something core to us (JS, sound, external storage, Cloudflare, server code)? | Go to §3 **Constraint mode** for that ban |
| 2 | Does the brief **give us a character** or mascot we must use? | §2.B **Given character** |
| 3 | Does it set a **theme/setting** (space, festival, museum, time, ocean…)? | §2.A **Theme reskin** |
| 4 | Does it require a **format** (a game, a story, an art piece, an interactive tool)? | §2.C **Format layer** |
| 5 | Does it add a **required feature** (e.g. a leaderboard, a share card, a specific API)? | Add an issue; keep the plan; cut a P1 to make time |
| 6 | None of the above (an open "make a great 404") | **Go**: build exactly as planned |

Write the decision and the reason in `01-DESIGN-THINKING.md` §12, with the time.

---

## 2. Adapt variants

### 2.A Theme reskin (keep the lost-property idea, change the world)

Every theme has a "lost and found". Map it:

| Theme | Office becomes | Clerk becomes | Torch rule becomes | Parcels become |
|---|---|---|---|---|
| Space / sci-fi | Lost Cargo Bay on a space station | A tired maintenance drone | Its sensor beam follows your cursor | Crates floating in zero-g |
| Festival (Diwali etc.) | The lost-and-found tent at a mela | A diya-carrying volunteer moth | Diya flame leans toward your light | Gift boxes and lanterns |
| Museum / history | Lost Exhibits Archive | A night guard | Flashlight sweep | Labelled artefacts with catalogue numbers |
| Ocean | Shipwreck salvage desk | A hermit crab clerk | Bioluminescent lure | Bottles with messages |
| Railways / travel | Lost Property Office at a station | A station master owl | Lantern | Suitcases with luggage tags |
| Time | Department of Lost Moments | A clock-keeper | A pendulum swings toward you | Hourglasses labelled with URLs |
| Horror / haunted | The haunted museum of broken links | A ghost archivist | Candle | Jars with trapped pages |

**Keep:** the bell, putting the letter back, the claim ticket, the shared jar, memory, the escape bar. **Change:** art, copy, sound recipes, name.

### 2.B Given character

- The given character **runs the desk**; Mothball is dropped (don't use two characters).
- Find the character's one trait and turn it into the world's physical rule (the moth's was "flies to light"). Examples: a skull → collects things in its eye sockets; a baby → grabs whatever you point at; a robot → scans with a beam.
- Keep everything else. Rewrite 06-COPY lines in the character's voice within the first 2 hours.
- Check the brief's usage rules for the character (colours, poses, licence) and credit it in the README.

### 2.C Format layer

| Required format | Add on top of the plan |
|---|---|
| **Game** | "Filing frenzy": the visitor helps the clerk sort the shelf by dragging/keyboard-moving parcels to the right drawer before the lamp flickers out (60 s). Score = parcels filed. The guesser decides the right drawer. The way home stays visible during play. |
| **Story** | Each broken URL opens a short seeded "case file": who lost it, where, and a 3-line mystery that ends with the claim ticket. The back-room generator already does half of this. |
| **Art piece** | Lean into the scene: the shelf becomes a generative wall of everyone's lost URLs (typographic art), slowly rearranging; the ticket stays as the helpful layer. |
| **Tool** | Expose the guesser: "Paste any broken link from any site" → a ticket explaining the typo (for our own ledger only; never claim to know other sites). |

---

## 3. Constraint mode (if the brief bans something)

| Banned | What to do |
|---|---|
| **JavaScript** | Run the guesser **in the Worker**: fetch `404.html` via `env.ASSETS.fetch`, keep status 404, and fill the ticket server-side with `HTMLRewriter`. Bell = `<details>`/`<summary>` or a `:target` link; sound/voice dropped; the shelf becomes a server-rendered list; forms do the notes. |
| **Server code / Workers** | Static-only: `404-page` handling with no `main`. Jar becomes local-only (localStorage), noticeboard dropped or replaced with a static "notes from the night staff". |
| **Audio** | Drop the voice and sound; the copy and typewriter carry the character. |
| **Size limit** (e.g. 14 KB / 50 KB) | Drop fonts, inline everything, simplify the SVG (fewer shapes), single JS file minified by hand, ledger inlined. |
| **Single file** | Everything inline in `404.html`; the Worker still serves it with 404. |
| **A specific host** (e.g. GitHub Pages) | GitHub Pages serves `404.html` with a 404 status; drop the jar/notes API (local-only) and keep everything else. Re-check with curl. |

---

## 4. Switch (fallback concept, only if the office can't fit)

**"The Wrong Turn Railway."** Every broken URL is the name of a station that doesn't exist. A tiny train arrives at the platform; the station master reads your ticket (the URL) and says which real station you meant (the guesser), and the departures board shows other passengers' wrong stations (the shelf). It's the same engine and module structure, with a new skin. Decide this by 17:40 at the latest.

---

## 5. After deciding

1. Update `01-DESIGN-THINKING.md` §12 and the README pitch.
2. Edit/close/open GitHub issues to match (`07-TASKS.md` IDs stay the same where possible).
3. Tell both agents the decision with the first prompt in `13-PROMPTS.md` (it has a slot for the adaptation).
4. Start the clock: G1 is still due at 19:17.
