# 20-COMPONENT-RESEARCH.md — how to build each component well (researched 29 Nov 2026)

This doc is **reference only**: techniques, browser support, licences and links. It contains no entry code or design. Every line of real CSS, JS and SVG is written **after kickoff** (rule: "The code and design you submit must be made after the problem statement is released"). Read it together with `03-COMPONENTS.md` (what each part is) and `18-TOOLKIT.md` (which libraries are allowed).

Sources were checked on 29 Nov 2026. "Baseline" means it works in current Chrome, Edge, Firefox and Safari.

---

## 1. What the event page says (re-checked 29 Nov, 00:30 IST)

Nothing important changed. The things to keep in front of the agent:

| Item | Current wording / value | Where we cover it |
|---|---|---|
| Scoring | Weirdness 30 · Helpfulness 20 · Craft & code 20 · Delight 15 · Accessibility & performance 15. Ties: Weirdness, then Helpfulness | 12-WINNING |
| Pass/fail | Missing route shows the page · status 404 · original work made in the window · AI disclosed | check-404.sh, 09-SUBMISSION |
| Judges | Visit the live site, type nonsense URLs, check status codes | 17-BREAK-TESTS |
| Submit | Live URL · one broken link · public repo with README · short write-up · AI tools and purpose · optional 60 s recording | 09-SUBMISSION |
| Extras (not scored alone) | Guestbook · suggest the intended URL · ambient sound with visible mute · offline · hidden secret · help in 3 languages | All six are in the plan (C16, C13/C18, C04, C22, C21, C03) |
| Prohibited | Malware, trackers, crypto miners, pop-up traps; unkind content | AGENTS.md (no analytics, no pop-ups) |
| New detail | A pool of `.cv` domains for all participants (partner: ola.cv) | Optional. **Don't** depend on a custom domain; submit the `workers.dev` URL |

---

## 2. Browser support cheat sheet (what the agent may use, Nov 2026)

| Feature | Status | Use it for | Rule |
|---|---|---|---|
| `@starting-style` + `transition-behavior: allow-discrete` | Baseline (since Firefox 129, Aug 2024) | Ticket, BellCard, CandidateList and `<dialog>`/popover entry animations from `display:none` | **USE.** Put `allow-discrete` inside the `transition` shorthand; a standalone `transition-behavior` placed *before* the shorthand is ignored |
| View Transitions (same-document) | Baseline (18-TOOLKIT §2) | Asleep → awake → searching → result scene changes | **USE** with a plain fallback |
| View Transitions (cross-document, `@view-transition { navigation: auto; }`) | Chrome 126+, Safari 18.2+; Firefox partial | "Take me there" → the real page | **OPTIONAL, 2 lines.** Both pages must opt in. Navigations over ~4 s skip the transition. No-support browsers just navigate |
| CSS anchor positioning | Baseline Newly available (Firefox 147, Jan 2026); some details still partial | Placing the BellCard or tile hints next to their anchor | **OPTIONAL.** Keep a plain absolute-position fallback |
| Scroll-driven animations | Baseline Newly available (Firefox 159, Oct 2026) | Little; the 404 is one screen. Maybe Noticeboard slips on small phones | **SKIP** unless free |
| `@property` (typed custom properties) | Baseline | Animating gradient stops (torch radius *size* only), stamp ink spread | **USE** sparingly |
| `linear()` easing | Baseline | Springs and bounces without a library | **USE** |
| `sibling-index()` / `sibling-count()` | Chrome 138+ only; Firefox ❌ | Stagger for tiles, slips, jar bars | **Progressive only:** set `--i` from JS and use `sibling-index()` inside `@supports` |
| `interpolate-size: allow-keywords` / `calc-size()` | Chrome 129+ only | Jar chart / Noticeboard expand to `height:auto` | **Progressive only;** other browsers jump instantly, which is fine |
| `corner-shape: scoop / notch` | Chrome 139+ only | Ticket notches and stub edge | **Progressive only.** Baseline look = `radial-gradient` mask notches; `corner-shape` is the upgrade |
| `speechSynthesis` | Everywhere, but uneven | Mothball's voice | Wait for `voiceschanged`; Android may be slow to speak the first line (very slow on some devices) and lists voices unfiltered; every iOS browser uses Safari's engine. Text is always shown, so voice is a bonus |

**Agent shortcut:** before using any feature not in this table, run `npx modern-web-guidance@latest search "<what you want>"` (see §6) or check https://caniuse.com.

---

## 3. Component by component

Each card: **build it with** → **watch out** → **reference**. Budgets stay as in 05-ARCHITECTURE §14.

### C06 Sign (the giant 404 lettering)
- **Build with:** real `<h1>` text, styled; one decorative SVG flourish. A one-off "flicker" (the sign's tube catching) with `@keyframes` on `opacity`, under 600 ms, played once.
- **Watch out:** never make the 404 an image; flicker must stop under reduced motion; no flashing over 3 per second (WCAG 2.3.1).
- **Reference:** WCAG 2.3.1 Three Flashes — https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold

### C07 Scene (the room)
- **Build with:** one inline SVG, layered groups, `viewBox` scaling; paper grain from a *tiny* tiled PNG/WebP or an SVG `feTurbulence` rendered **once** into a background (not live on the whole scene).
- **Watch out:** a live `feTurbulence` filter over a full-screen SVG repaints every frame on phones; that kills the 60 fps target. Pause the rAF loop on `visibilitychange`.
- **Reference:** MDN `<feTurbulence>` — https://developer.mozilla.org/docs/Web/SVG/Element/feTurbulence

### C08 Torch (cursor is a light)
- **Build with:** our decision stands: a big overlay with a transparent radial hole, **moved with `transform`** (compositor-only).
- **Why not the popular mask method:** Chrome's own guide builds a spotlight from `mask-image: radial-gradient(circle at var(--mouse-x) var(--mouse-y) …)` with `@property` for smooth radius changes. It looks great but changes the mask on every `pointermove`, which repaints. Use that technique **only** for the radius "breathing" (a registered `--r` transition), never for position.
- **Watch out:** cover the scene only, never the Sign, ticket or EscapeBar (contrast); turn off under reduced motion and forced colours.
- **Reference:** Chrome "Interactive content reveal" guide — https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/interactive-content-reveal · Frontend Masters "CSS Spotlight Effect" — https://frontendmasters.com/blog/css-spotlight-effect/

### C09 Mothball (the character)
- **Build with:** SVG groups + CSS classes per expression; WAAPI for one-off reactions. Character animation principles that read well at 200 px:
  - **Idle life:** blink every 3–6 s at random (scale-Y on the eyelid group, 120 ms), slow breathing (body `scale` 1 → 1.02, 3 s), antennae with a 0.3 s lag behind the head (follow-through).
  - **Anticipation → action → settle:** before flying, crouch 80 ms; land with a squash (scale-Y 0.9) and a small overshoot (a `linear()` spring).
  - **Gaze:** pupils move ≤ 4 px toward the torch (already specced). Clamp and ease, don't snap.
- **Watch out:** `transform-box: fill-box; transform-origin: center` on SVG groups, or rotations swing around the SVG's top-left corner. Keep every expression readable without motion.
- **Reference:** MDN `transform-box` — https://developer.mozilla.org/docs/Web/CSS/transform-box

### C10 LuggageTag + C18 LetterTiles (signature mechanic)
- **Build with:** native **pointer events** + `setPointerCapture` for the optional drag; every edit is a `<button>` first. Tiles get `touch-action: none` only while a drag is active.
- **Library check:** Pragmatic drag and drop (Atlassian, Apache-2.0) is framework-agnostic and built on the browser's native drag and drop, but its core ships **no** accessible controls; you add those yourself. For 1–6 tiles it's more than we need. **Verdict: don't add it.**
- **Accessibility rule:** WCAG 2.2 SC 2.5.7 (Dragging Movements, AA) requires a single-pointer alternative to any drag. Our buttons *are* that alternative, so drag stays a bonus.
- **Juice:** offered tile bobs (2 px, 1.6 s loop); on drop, a 60 ms "hit-stop" pause, then the letter snaps in with a spring; plucked letters arc into the jar (WAAPI with an offset path or a 3-keyframe arc).
- **Stagger:** `--i` from JS; `@supports (animation-delay: calc(sibling-index() * 1ms))` upgrades it.
- **Reference:** WCAG 2.5.7 — https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements · Pragmatic DnD accessibility guidance — https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines/ · Chrome stagger guide — https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/dynamic-sibling-animations

### C11 Bell
- **Build with:** `<button>`; press = `scale(0.94)` squash in 60 ms + release spring; one ZzFX "ding" whose pitch varies ±3 % per press so repeats don't grate.
- **Watch out:** first sound only after the user's gesture (autoplay rules); the `B` shortcut must ignore keypresses inside inputs.
- **Reference:** MDN "Autoplay guide for media and Web Audio APIs" (search MDN for the title)

### C12 ClerkLine (text + voice)
- **Build with:** the whole line in the DOM at once (screen readers), visual typewriter via a `clip-path`/mask reveal; `speechSynthesis` one sentence per utterance; `cancel()` before `speak()`.
- **Watch out:** Android may delay the first spoken line a lot, so never block the UI on `onend`. Pick a voice by `lang` prefix (`hi`, `es`, `en`) after `voiceschanged`; if none, show the "voice unavailable" note.
- **Reference:** MDN Web Speech API — https://developer.mozilla.org/docs/Web/API/Web_Speech_API · Readium's notes on voices across OSes — https://readium.org/speech/docs/WebSpeech.html

### C13 ClaimTicket + C14 Stamp + C15 CandidateList
- **Build with:**
  - Ticket entry from `display:none` with `@starting-style` (slide up 24 px + fade, 280 ms).
  - Notches: two `radial-gradient` holes in a `mask` (works everywhere) → `corner-shape: scoop` as an upgrade in Chrome.
  - Perforated stub: `repeating-linear-gradient` dashed border or a dotted `border-top`.
  - **Stamp:** real text, rotated −8°; lands with a 3-keyframe slam (scale 1.6 → 0.95 → 1, 220 ms), plus a 1-frame 2 px "camera bump" on the ticket. An ink-spread can come from a registered `--ink` transitioning a `box-shadow` or `text-shadow`.
- **Watch out:** stamp colours must keep contrast (D-decisions: ink on `--lamp-300`). Focus moves to the first action after the slam, not before.
- **Reference:** web.dev "Animating entry effects" — https://web.dev/blog/baseline-entry-animations · Smashing "Beyond border-radius: corner-shape" — https://www.smashingmagazine.com/2026/03/beyond-border-radius-css-corner-shape-property-ui/

### C16 Noticeboard
- **Build with:** `<ul>` of slips, seeded rotation (−3°…3°) via `--r`; new slip pinned with `@starting-style` (drop from −20 px + slight swing). `<output>` for the character count.
- **Watch out:** text only via `textContent`; never `innerHTML`. Keep 12 slips max for layout and DOM size.

### C17 Spare Letters Jar
- **Build with:** SVG jar + fill level as a `transform: scaleY()` on a clipped rect; letters flying in via WAAPI. The chart is HTML bars (`<li>` with width from a custom property) with text labels.
- **Physics?** Matter.js is MIT (latest 0.20.0, last release mid-2024). Only lazy-load it for a "shake the jar" Easter egg if there's spare time; otherwise fake it with 3–5 keyframed tumbles.
- **Expand:** `<button aria-expanded>` + `hidden` panel; `interpolate-size` upgrade for a smooth open in Chrome.

### C20 RegularsShelf, C21 BackRoom, C22 OfflineBanner
- **RegularsShelf:** `localStorage` in `try/catch` (it can throw in private modes); never sent to the server.
- **BackRoom (secret):** a View Transition into a darker palette; the reveal must also have a keyboard route (already specced).
- **Offline:** a tiny service worker that precaches the 404 and assets; the banner uses `navigator.onLine` + `online`/`offline` events.
- **Reference:** web.dev offline cookbook — https://web.dev/articles/offline-cookbook

### C24 EscapeBar (Home · Back · Search)
- **Build with:** plain links/buttons and a `<form role="search">` with a real `<label>`. Back = `history.back()` only if `history.length > 1` and the referrer is same-origin; otherwise it's a link home.
- **Watch out:** must work with JS off (it's how "Helpfulness" is judged first).

---

## 4. Game feel ("juice") checklist for Delight (15 pts)

Apply to bell, tiles, stamp and jar only. Everything has a reduced-motion version (instant state change, no travel).

| Principle | Where | Detail |
|---|---|---|
| Anticipation | Mothball take-off, bell | 60–80 ms wind-up before the main move |
| Squash & stretch | Bell press, Mothball landing | Keep volume: scale-X up when scale-Y down |
| Follow-through | Antennae, luggage-tag string | Lag the parent by 100–300 ms |
| Hit-stop | Tile snaps in, stamp lands | Hold 40–60 ms at impact |
| Tiny shake | Ticket on stamp | 2 px, 1–2 frames; never on text the user is reading |
| Sound sync | Every impact | Start the sound on the same frame as the visual impact |
| Variety | Repeated actions | ±3 % pitch, 2–3 alternate lines |

---

## 5. Assets we may use (credit in the README even when not required)

| Asset | Licence | Use | Verdict |
|---|---|---|---|
| ZzFX (sounds as code) | MIT | All sounds | **USE** (18-TOOLKIT §1) |
| Kenney "Interface Sounds" (100 files) and "UI Audio" (50 files) — https://kenney.nl/assets/interface-sounds · https://kenney.nl/assets/ui-audio | CC0 | Fallback if a ZzFX sound feels thin (a paper rustle, a drawer) | **OPTIONAL.** Use 1–3 OGGs max, ≤ 20 KB each, lazy-loaded after the bell |
| Lucide icons | ISC | 8 UI icons | **USE** (copy SVGs) |
| Hind, Courier Prime | OFL | Hindi, tickets/tiles | **USE** (self-host subsets) |
| Motion `motion/mini` (`animate`, 2.3 KB) + `spring` (+~1.5 KB) | MIT | Only if WAAPI sequencing gets messy | **OPTIONAL** |
| GSAP (all plugins now free, incl. SplitText/MorphSVG) | Proprietary "no charge" licence; Webflow may terminate it; banned in no-code tools that compete with Webflow | — | **AVOID:** our budget, not the licence, is the reason (~27 KB minimum vs ~3 KB) |
| Matter.js | MIT | Jar Easter egg | **OPTIONAL, lazy** |
| Pragmatic drag and drop | Apache-2.0 | — | **AVOID** (not needed) |

---

## 6. New agent accelerators (install **before kickoff**: this is tool setup, not entry work)

| Tool | What it does for us | Install (Claude Code) |
|---|---|---|
| **Modern Web Guidance** (Chrome team; also supported by Microsoft Edge) | Skills with 100+ expert-checked guides plus browser-support data, so the agent writes modern code with fallbacks instead of 2015 patterns. Google reports agent accuracy rising from about 50–57 % to 78–88 % with it | `/plugin marketplace add GoogleChrome/modern-web-guidance` → `/plugin install modern-web-guidance@googlechrome` → `/reload-plugins` (or `npx modern-web-guidance@latest install`) |
| **Chrome DevTools MCP** ("DevTools for agents") | The agent opens Chrome, takes screenshots, reads console errors, inspects network (our 404 status!), runs performance traces and Lighthouse | `claude mcp add chrome-devtools npx chrome-devtools-mcp@latest` |
| Cloudflare skills | Workers/D1/assets guidance | `npx wrangler whoami --install-skills` (already in 00-RUNBOOK 0.3) |

Useful guide IDs to pull in-window with `npx modern-web-guidance@latest retrieve "<id>"` (search first if an ID has changed): `animate-to-from-top-layer` (ticket/dialog entry), `interactive-content-reveal` (torch radius), `dynamic-sibling-animations` (stagger).

Use them **inside** the verify loop in 19-AGENT-VERIFY: build → screenshot (Playwright or DevTools MCP) → check console + 404 status → fix.

---

## 7. Inspiration (patterns only, never copy)

What the best-known interactive 404s have in common: they **play** (Dribbble lets you toy with the text; Codecademy offers a game; Bitly's pufferfish leaves ripples under the cursor), they sound like the brand, and the way forward is always visible. Our version of each: the torch (play), Mothball's voice (brand), the EscapeBar and ticket (way forward).

Lists to skim for 10 minutes, not more: Speckyboy's 40+ creative 404s (updated Jan 2026) — https://speckyboy.com/creative-website-404-pages/ · Webflow's 19 creative 404s — https://webflow.com/blog/best-404-pages

**Don't** borrow a look from any one page; judges score Weirdness & originality at 30.

---

## 8. Mistakes this research says to avoid

1. Shipping a feature that only works in Chrome as if it were core (`sibling-index`, `interpolate-size`, `corner-shape`). Always `@supports`.
2. Animating the torch's mask position per pointer move (repaints). Move a layer with `transform`.
3. Live SVG filters on the whole scene.
4. Waiting on `speechSynthesis` events to advance the UI.
5. Adding a drag-and-drop library for six tiles.
6. Pulling in GSAP or Matter.js on first load (Performance points).
7. Depending on a `.cv` domain or any DNS change during the 24 hours.
