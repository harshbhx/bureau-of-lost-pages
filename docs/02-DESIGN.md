# 02-DESIGN.md — Bureau of Lost Pages

Everything about how it looks, moves, sounds and reads. Agents: follow tokens and specs exactly; when unsure, choose the simpler, calmer option.

> Rule reminder: this file describes the design. The actual art (SVG), CSS and copy are made **after kickoff**.

---

## 1. Design principles

1. **One room, one light.** The whole experience is a single dark office lit by one lamp. No pages, no modals that leave the room. Everything happens on the desk.
2. **Bureaucracy, but kind.** Stamps, tickets, ledgers, numbered forms — used for comedy, never to block the user. The way home is never behind paperwork.
3. **The moth follows the light.** The cursor is a torch. Mothball's attention follows it. This is the one physical rule of the world; respect it everywhere (he looks at what you point at).
4. **Readable first, atmospheric second.** Every word is real text with strong contrast. Darkness is decoration around the text, never on the text.
5. **Small and fast.** Flat vector shapes, CSS + SVG transforms, synthesized sound. No images heavier than the HTML.

---

## 2. Brand

| | |
|---|---|
| Name | Bureau of Lost Pages |
| Clerk | Mothball (moth, night-shift clerk, nervous, polite, hoards things, terrified of being accused of eating pages) |
| Tagline | Every wrong turn gets a claim ticket. |
| Page `<title>` | `404 · Not on file — Bureau of Lost Pages` |
| Favicon | A tiny claim ticket with "404" (SVG favicon, inline data URI) |
| Voice | Formal clerk phrasing + small panic. See 06-COPY.md |

---

## 3. Art direction

**Style:** flat geometric vector, rounded corners, warm limited palette, soft radial light. Think a cosy night-time stationery shop drawn with basic shapes. No gradients except the lamp light and the torch. No drop shadows except one soft shadow under the ticket.

**Why this style:** fast to draw in SVG by hand or with an agent; scales to any screen; looks deliberate even if simple.

**Line:** 2 px strokes in `--ink-line` on objects that need edges (bell, tag string, drawer). Most shapes are fills only.

**Texture:** none, except an optional 2% noise overlay (CSS `background-image` with a tiny SVG turbulence, ≤ 1 KB) on the wall. Disable in reduced-data mode (`prefers-reduced-data`) if supported.

---

## 4. Colour tokens

Dark scene only (the office is always at night). Text colours meet WCAG AA on their backgrounds; checked pairs listed.

| Token | Hex | Use |
|---|---|---|
| `--night-900` | `#120F0D` | Page background, deepest shadow |
| `--night-800` | `#1C1814` | Wall |
| `--night-700` | `#2A231D` | Shelves, desk front |
| `--wood-500` | `#6B4A2F` | Desk top, drawer |
| `--wood-400` | `#8A6342` | Desk edge highlights |
| `--paper-100` | `#F4EAD7` | Ticket, tags, sign board text background |
| `--paper-200` | `#E6D7BA` | Parcel paper, secondary paper |
| `--ink-900` | `#1E1A16` | Text on paper |
| `--ink-line` | `#3A3029` | Strokes on paper objects |
| `--lamp-300` | `#FFD27A` | Lamp glow core, bell highlight |
| `--lamp-500` | `#F2A93B` | Brass bell, accent, focus ring |
| `--stamp-red` | `#B8322A` | "RECOVERED" / "NOT ON FILE" stamps (on paper only) |
| `--stamp-green` | `#2F6B4F` | "RECOVERED" alt stamp (choose one red or green per state, see §8) |
| `--moth-300` | `#CDBFA8` | Mothball body |
| `--moth-500` | `#9C8B73` | Mothball wing pattern |
| `--moth-eye` | `#FFF6E0` | Eyes (with `--ink-900` pupils) |
| `--text-on-night` | `#F4EAD7` | Body text on dark (same as paper-100) |
| `--text-muted-on-night` | `#BFB29C` | Secondary text on dark |
| `--focus` | `#FFD27A` | Focus ring (3 px solid + 2 px `--night-900` offset) |

**Contrast pairs (verify with a checker during build):**
- `--text-on-night` on `--night-900` → 16.0:1 ✅
- `--text-muted-on-night` on `--night-900` → 9.2:1 ✅
- `--ink-900` on `--paper-100` → 14.5:1 ✅
- `--stamp-red` on `--paper-100` → 5.0:1 ✅ (stamps are also text, so they must pass)
- `--stamp-green` on `--paper-100` → 5.3:1 ✅
- `--night-900` text on `--lamp-500` button → 9.6:1 ✅
- `--focus` on `--night-900` → 13.4:1 ✅
- ❌ `--lamp-500` text on `--paper-100` is only 1.7:1 — never use amber text on paper.

**Never:** text placed on the torch gradient or on the lamp glow without a solid backing.

---

## 5. Typography

Fonts are optional; system stacks must look fine alone.

| Role | Stack | Size (desktop / mobile) | Weight |
|---|---|---|---|
| Sign headline ("404 — This page isn't here.") | `"Bureau Display", Georgia, "Times New Roman", serif` | 40 / 30 px | 700 |
| Body, clerk lines | `system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif` | 18 / 17 px, line-height 1.5 | 400 |
| Ticket fields, parcel labels, ticket number | `"Courier Prime", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace` | 16 / 15 px | 400 / 700 |
| Stamps | Display stack, uppercase, letter-spacing 0.08em | 22 / 18 px | 800 |
| Hindi | `"Hind", "Noto Sans Devanagari", system-ui, sans-serif` | +1 px vs English | 400/600 |
| Spanish | Same stacks as English (Latin script) | same as English | same |

- Optional web fonts (all SIL OFL, credit in README): Courier Prime (ticket), Hind (HI). Subset to used glyphs, `font-display: swap`, self-host, total ≤ 60 KB. If time is short: **system fonts only**.
- "Bureau Display" = placeholder name for any OFL serif you pick in-window; or just Georgia.
- Minimum text size anywhere: 14 px. Clerk lines never below 16 px.

---

## 6. Layout

### 6.1 Desktop (≥ 900 px)

```
┌───────────────────────────────────────────────────────────────┐
│ [lang EN·हिं·ES]                         [Sound ◉] [Voice ◉]  │  ← top bar (transparent)
│                                                               │
│   ┌──── SIGN ────────────┐         SHELVES (decorative)       │
│   │ 404 — This page      │   ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭             │
│   │ isn't here.          │   ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭             │
│   │ plain explanation    │   ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭             │
│   └──────────────────────┘                                    │
│                                                               │
│            (lamp)        MOTHBALL                             │
│   ┌──────────────── DESK ────────────────────────┐            │
│   │ [luggage tag: /prcing]   (bell)   [drawer]   │  CLERK     │
│   └──────────────────────────────────────────────┘  LINE BOX  │
│                                                               │
│               ┌──── CLAIM TICKET (appears) ────┐              │
│               └────────────────────────────────┘              │
├───────────────────────────────────────────────────────────────┤
│  ⌂ Home     ← Back     [ Search the Bureau…        ] [Find]   │  ← escape bar (fixed)
└───────────────────────────────────────────────────────────────┘
```

- Scene is an inline SVG with `viewBox="0 0 1600 900"`, `preserveAspectRatio="xMidYMid slice"` as the **background layer** only.
- **All text and controls are HTML** positioned over the scene in a CSS grid, not SVG text. (Accessibility, translation, wrapping.)
- Max content width 1280 px; scene can bleed.
- Clerk line box: max 46 ch, sits near Mothball's head with a small tail pointer.

### 6.2 Mobile (< 900 px)

Single column, top to bottom:
1. Top bar (language, sound, voice) — 48 px.
2. Sign (headline + one-sentence explanation).
3. Scene (SVG, `viewBox` cropped to desk + Mothball + bell; aspect 4:3; max-height 42vh).
4. Clerk line box (full width).
5. Claim ticket (full width when shown; replaces nothing, pushes down).
6. Jar line + noticeboard (stacked); Regulars' shelf strip on visit 3+.
7. Escape bar (fixed bottom, 64 px, safe-area inset aware: `padding-bottom: env(safe-area-inset-bottom)`).

### 6.3 Breakpoints
- `≥ 1200`: full scene, shelves 4 rows.
- `900–1199`: scene slightly zoomed, shelves 3 rows.
- `600–899`: mobile layout, larger scene.
- `< 600`: mobile layout.
- `< 360`: hide decorative wall items; ticket fields stack.

### 6.4 Spacing scale
`4, 8, 12, 16, 24, 32, 48, 64` px. Corners: `8` (buttons, tags), `12` (ticket), `999` (pills).

---

## 7. The scene (SVG layer spec)

Draw order (back to front). Each item has an `id` for animation.

| Layer | id | Notes |
|---|---|---|
| Wall | `#wall` | `--night-800` rect, optional noise |
| Shelves | `#shelves` | 3–4 horizontal planks `--night-700`; decorative parcels are drawn; nothing on them is text or data |
| Clock | `#clock` | Small wall clock showing **real IST time** (hands rotate; updates each minute). Weird detail judges notice |
| "Office hours" plaque | `#hours` | "Open 24 hours. Clerk sometimes asleep." (HTML text) |
| Lamp | `#lamp` | Desk lamp; glow = radial gradient `--lamp-300` → transparent, 35% opacity |
| Desk | `#desk` | `--wood-500` top, `--night-700` front |
| Drawer | `#drawer` | Slides out 40 px on "search" |
| Luggage tag | `#tag` | Paper tag on string; **the path text is HTML** positioned on it |
| Bell | `#bell` | Brass dome + base; glint path `#bell-glint` |
| Bell card | `#bell-card` | "Ring for service" (HTML), tiny "4 · 0 · 4?" pencil note on the back corner (the secret hint) |
| Mothball | `#mothball` | See §7.1 |
| Torch mask | `#torch` | CSS overlay, not SVG (see §11) |

### 7.1 Mothball (character spec)

- **Body:** rounded teardrop, `--moth-300`, about 140 px tall at desktop scene scale.
- **Wings:** two pairs, `--moth-500` with 2–3 simple spot shapes; folded when asleep, half-open when awake, flutter when flying.
- **Head:** round; two big eyes (`--moth-eye`, pupils `--ink-900`); **feathery antennae** (two curved strokes with 3–4 short side ticks each).
- **Accessories:** a tiny clerk's visor (green-tinted band, `#3E6B57` at 80%) and a pencil tucked behind one antenna. Optional: a name badge "MOTHBALL — NIGHT CLERK".
- **Expressions** (swap eye/mouth paths or use transforms): `asleep` (eyes closed lines, "z"), `startled` (eyes wide, antennae straight up), `reading` (eyes narrowed, head tilted toward tag), `searching` (eyes darting, at shelves), `proud` (eyes closed happy arcs), `nervous` (eyes looking side to side, a wing covering mouth), `sleepy` mood (half-lids).
- **Pupils track the torch** (max 4 px offset). Antennae tilt toward the torch (max 12°).
- **Groups for animation:** `#mb-body`, `#mb-wing-l`, `#mb-wing-r`, `#mb-head`, `#mb-eye-l`, `#mb-eye-r`, `#mb-pupil-l`, `#mb-pupil-r`, `#mb-antenna-l`, `#mb-antenna-r`, `#mb-mouth`, `#mb-z`.
- `transform-box: fill-box; transform-origin: center;` on every animated group.

Originality: Mothball must be an original character drawn in-window. Do not trace or imitate any existing moth character or mascot.

---

## 8. Components

### 8.1 Bell (`<button class="bell">`)
- Real `<button>` over the SVG bell; 72×72 px hit area (≥ 44 px on mobile).
- Label: "Ring the bell for the clerk" (visually: the card says "Ring for service").
- States: idle (glint every 6 s), hover (lift 2 px), pressed (squash 0.92 scale 80 ms), focus (ring), after first ring: card changes to "Ring again?"
- Keyboard: Enter/Space; global shortcut **B** (only when focus is not in an input).

### 8.2 Luggage tag
- Shows the broken path in monospace, truncated to 60 chars with "…". Full path in `title` and in the ticket.
- Swings slightly on load (2 oscillations, then still).

### 8.3 Clerk line box
- `<p>` inside `<div role="status" aria-live="polite">` (see §10 for screen-reader rules).
- Text appears with a typewriter reveal (25 ms/char, max 1.2 s total; instant in reduced motion; full text present in DOM immediately for screen readers — reveal via CSS mask, not by adding characters).
- Tail pointer toward Mothball's head.

### 8.4 Claim ticket (the screenshot moment)

```
┌───────────────────────────────────────────┐
│ BUREAU OF LOST PAGES        No. 404-0173  │
│ ─────────────────────────────────────────  │
│ ITEM HANDED IN   /prcing-plans            │
│ FILED UNDER      Pricing  (/pricing)      │
│ CLERK'S NOTE     You dropped an "i".       │
│                  I kept it safe.          │
│                              ╔══════════╗ │
│                              ║RECOVERED ║ │ ← stamp, rotated -8°
│ [  Take me there →  ]  [ Not this one ]   │
│ ─ ─ ─ ─ ─ ─ ─ ─ ─ (perforation) ─ ─ ─ ─  │
│ Keep this stub. The Bureau is never closed.│
└───────────────────────────────────────────┘
```

- `<section aria-labelledby="ticket-title">`; heading is visually the "BUREAU OF LOST PAGES" line.
- Paper `--paper-100`, text `--ink-900`, 12 px radius, perforated edge (CSS radial-gradient circles), soft shadow `0 12px 32px rgba(0,0,0,.45)`.
- Stamp variants: **RECOVERED** (`--stamp-green`), **POSSIBLY YOURS** (`--ink-900` text on a `--lamp-300` stamp fill, ink outline), **NOT ON FILE** (`--stamp-red`).
- Primary button: `--lamp-500` background, `--night-900` text, 48 px tall. Secondary: outline.
- "Maybe" state: replace "FILED UNDER" row with a list of up to 3 buttons.
- "None" state: "FILED UNDER — nothing on file", buttons Home + Search, plus "Leave a note for the next lost visitor".
- Ticket number: `No. 404-` + 4 digits from slug hash.

### 8.5 Letter tiles, the jar and the noticeboard
- **Letter tile:** a small square of `--paper-100` with an ink letter in the ticket monospace (28 px, 700), 6 px radius, a 2 px `--ink-line` border, a soft shadow. Offered tiles sit in Mothball's hand; the gap in the tag is a dashed square. Extra letters wiggle (±4°, 600 ms loop; none in reduced motion). Swapped pairs glow `--lamp-300`.
- **Spare Letters Jar:** a glass jar outline on the desk; tiny tiles fill it to a level based on tonight's total (log scale, capped). One line under it in `--text-on-night`. On activation, a 10-bar chart (HTML) appears above it: bars in `--paper-200`, the visitor's letter in `--lamp-500` with a text label.
- **Noticeboard:** a cork board (`--wood-400`) beside the desk with up to 12 paper slips (`--paper-100`, ink text, 13–15 px, seeded rotation ±3°). The pin form sits below it.
- **Regulars' shelf (visit 3+, private):** a small plank with up to 10 parcels (`--paper-200`, string tie, monospace path ≤ 24 chars) and a name tag "Reserved for you".
- **Decorative parcels** on the big shelves are drawn (no text, no data).

### 8.6 Escape bar
- `<nav aria-label="Ways out">`. Always visible, fixed bottom, `--night-900` at 92% with a 1 px top border `--night-700`.
- Items: **Home** (house icon + text), **Back** (arrow + text; becomes "Front desk" if no history), **Search** (`<form role="search">` with label "Search the Bureau" and a submit button "Find").
- Search submit runs the guesser on the query and shows a ticket (same component). With JS off, form submits `GET /search?q=` → static search page listing all pages.

### 8.7 Top bar controls
- Language: three buttons `EN`, `हिं`, `ES` with `aria-pressed`. Each has `lang` attribute set on itself.
- Sound toggle: speaker icon + "Sound on/off". Voice toggle: speech-bubble icon + "Voice on/off". Both `aria-pressed`.
- When sound is turned off, Mothball whispers (text only): "…I'll be quiet." (personality in the mute).

### 8.8 Note form (noticeboard, P1)
- Single input, `maxlength=80`, label "A note for the next lost visitor", button "Pin it", counter "80 left". Enabled after the bell.
- After submit: a new slip appears on the board; Mothball: "Pinned. Someone will need that."

### 8.9 Back room (secret)
- Same room, lamp dimmed, a second door opens behind the shelves (crossfade 400 ms).
- Shows 5 "pages that never existed" as filing cards in a grid; each has a title and a one-line history.
- "Back to the front desk" button returns focus to the bell.

---

## 9. States (UI state machine)

```
ASLEEP ──ring──▶ WAKING ──(600ms)──▶ READING ──(line done | 1.5s)──▶ SEARCHING ──(1.2s)──▶ RESULT(found|maybe|none)
   ▲                                                                                          │
   └────────────────────────────── ring again / new search ◀────────────────────────────────┘
RESULT ──note submitted──▶ RESULT (note pinned)
ANY ──bell 4·0·4──▶ BACK_ROOM ──door──▶ previous state
OFFLINE flag modifies lines; REDUCED_MOTION modifies transitions; MUTED/VOICE_OFF modify audio only
```

- Search via the escape bar jumps straight to SEARCHING (Mothball wakes instantly if asleep).
- Every state has a line in 06-COPY.md.

---

## 10. Accessibility spec

- **Structure:** `<header>` (top bar), `<main>` (sign, scene, clerk box, letter tiles, ticket, jar, noticeboard), `<nav>` (escape bar). One `<h1>`: "404 — This page isn't here." Ticket uses `<h2>`. Shelf `<h2>` "The shelf of lost things".
- **Skip link** first in DOM: "Skip to ways out" → escape bar.
- **Scene SVG:** `aria-hidden="true"` (it's decoration; all meaning is in HTML text).
- **Live region:** one polite live region for clerk lines. Announce only the *result* line and important state changes (not every animation beat). Debounce: max one announcement per 1.5 s.
- **Voice vs screen readers:** voice is **off by default if** `matchMedia('(prefers-reduced-motion: reduce)')` matches *or* the user has toggled it off before; otherwise it starts only after the bell. The Voice toggle is always visible. Every spoken line is identical to the visible text.
- **Focus:** after RESULT, move focus to the ticket's primary button. After closing the back room, return focus to the bell. Never trap focus.
- **Keyboard:** all controls reachable in logical order: skip link → language → sound → voice → bell → letter tiles → ticket buttons → jar → noticeboard → escape bar.
- **Reduced motion:** no torch mask (fully lit room), no flutter, no typewriter, no tile flight or wiggle, no tag swing; state changes are instant crossfades ≤ 150 ms.
- **Contrast:** see §4. Focus ring visible on all backgrounds.
- **Zoom/reflow:** works at 200% zoom and 320 px width without horizontal scroll (except the Regulars' shelf strip on phones, which has visible scroll affordance and is keyboard scrollable).
- **Language:** `<html lang>` updates; each language button carries its own `lang`.
- **Motion safety:** no flashing > 3 times per second. The bell glint is a slow 1.2 s sweep.
- **Touch targets:** ≥ 44×44 px.

---

## 11. Motion spec

| Element | Trigger | Animation | Duration / easing |
|---|---|---|---|
| Torch | pointer move | A ~300vmax square overlay with `background: radial-gradient(circle at center, transparent 0 140px, rgba(18,15,13,.85) 300px)`, centred on the pointer via `transform: translate3d()` in rAF; `.scene { overflow: hidden }` clips it (16-DECISIONS D12, compositor-only) | follows instantly; idle drift 8 s loop when no pointer (desktop) |
| Mothball pupils | torch | translate toward torch, max 4 px | lerp 0.15 per frame |
| Antennae | torch | rotate toward torch, max 12° | lerp 0.1 |
| Breathing (asleep) | idle | body scaleY 1 → 1.03 | 3.2 s ease-in-out infinite |
| "z" | asleep | rise 20 px + fade | 2.4 s loop |
| Bell press | click | scale 0.92 → 1 | 80 ms down, 220 ms spring back (`cubic-bezier(.34,1.56,.64,1)`) |
| Wake | ring | jump 12 px + wings snap open | 600 ms |
| Read | state | head tilt 10° toward tag | 300 ms ease-out |
| Search flight | state | Mothball path to shelves and back (CSS offset-path or keyframes), wing flutter 12 Hz | 1.2 s ease-in-out |
| Drawer | search end | translateY 40 px | 280 ms ease-out |
| Ticket | result | slide up 24 px + fade in, then stamp | 320 ms ease-out |
| Stamp | ticket +200 ms | scale 1.6 → 1, rotate −8°, opacity 0 → 1, tiny ticket shake 2 px | 180 ms ease-in |
| Tile flight | put back / pluck | tile flies along a short arc into the tag gap or the jar | 380 ms ease-out |
| Tile wiggle | extra letter waiting | rotate ±4° | 600 ms loop |
| Tag swing | load | rotate ±6° damped, 2 swings | 1.4 s |
| Back room | secret | lamp dim + door crossfade | 400 ms |

Performance rules: animate only `transform` and `opacity` (and the torch CSS vars). One rAF loop, paused when the tab is hidden (`visibilitychange`). No JS animation libraries.

---

## 12. Sound design (ZzFX, synthesized, no files)

Build these with **ZzFX** (18-TOOLKIT §1): design each one in the ZzFX Sound Designer during the build and paste the parameter array. The recipes below describe the *feel* to aim for.

Master gain 0.5. All sounds start only after the first bell press (which creates/resumes the `AudioContext`).

| Sound | When | Recipe (direction for the agent) | Length |
|---|---|---|---|
| Bell "ding" | ring | Sine 1320 Hz + sine 2640 Hz (gain 0.3) + slight detune; exponential decay | 1.2 s |
| Wing flutter | flight | Filtered noise bursts at ~12 Hz, band-pass 800 Hz, low gain | 1.2 s |
| Drawer | search end | Brown-noise burst, low-pass 600 Hz, quick fade | 300 ms |
| Stamp | ticket | Low thump (sine 90 Hz, fast decay) + click (noise 5 ms) | 200 ms |
| Tile click | letter placed / plucked | Short high-pass noise + tiny sine tick 1.8 kHz | 120 ms |
| Jar clink | letters land in the jar | Sine 2.4 kHz + 3.1 kHz, fast decay | 200 ms |
| Lamp hum | ambient after first ring | Sine 100 Hz + 50 Hz, gain 0.02, gentle tremolo | loop |
| Back-room door | secret | Slow creak: saw 120→80 Hz through low-pass, short | 700 ms |

- **Sound toggle** stops ambient immediately and mutes all; persists in localStorage.
- No sound ever plays before user interaction.

## 13. Voice (speechSynthesis)

- Start only after the bell. Cancel any current utterance before speaking a new one.
- Default params: `pitch 1.4`, `rate 0.95`, `volume 0.9`. Moods: sleepy `rate 0.85 pitch 1.25`; fussy `rate 1.05 pitch 1.5`; cheerful `rate 1.0 pitch 1.55`; poetic `rate 0.9 pitch 1.35`.
- Voice choice: prefer a voice whose `lang` starts with the current language (`en-IN` > `en-GB` > `en-US`; `hi-IN`; `es-ES` / `es-US` / `es-MX`). If none for HI/ES → do not speak; show a tiny note under the clerk box: "Mothball's voice doesn't speak this language on your device — reading only."
- Speak only: the tag reading line, the result line, the not-found line, returning-visitor greeting. Never speak jar counts, notes or UI labels.

---

## 14. Iconography

Simple 24 px line icons drawn inline (no icon library): house, arrow-left, magnifier, speaker, speaker-off, speech-bubble, bell, note. 2 px stroke, round caps, `currentColor`.

---

## 15. Responsive and device notes

- Touch: torch follows the last touch point and slowly drifts back to centre after 3 s.
- iOS Safari: `AudioContext` must be created/resumed inside the bell handler; speech voices may load late (`voiceschanged`).
- Landscape phones: treat as mobile layout but scene max-height 60vh.
- High-contrast / forced-colors mode: hide torch mask; ensure buttons have borders (`@media (forced-colors: active)`).

---

## 16. Design QA checklist

- [ ] Screenshot of the ticket looks good enough to post (the "money shot")
- [ ] Office reads clearly in 5 seconds with no interaction
- [ ] Escape bar visible in every state and every viewport
- [ ] No text on gradients without solid backing
- [ ] Every colour pair in §4 checked
- [ ] Reduced motion fully static and still charming
- [ ] Hindi and Spanish lines fit their boxes (they run longer)
