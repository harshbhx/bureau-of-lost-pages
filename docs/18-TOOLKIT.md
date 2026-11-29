# 18-TOOLKIT.md — vetted parts: what to use, what to avoid

> Updated 29 Nov: per-component build notes, browser support and two new agent tools (Modern Web Guidance, Chrome DevTools MCP) are in `20-COMPONENT-RESEARCH.md`. GSAP is now free with all plugins, but its licence is proprietary and revocable, and it's ~27 KB, so the verdict stays AVOID. Kenney's CC0 interface sounds are an optional fallback to ZzFX.

Every outside part is checked for **licence**, **size** and **fit** with our rules (vanilla, fast, original). The rules allow libraries and open-source assets with credit ("Any language, framework or library. Open-source assets are fine with credit."), so the bar is quality and originality, not permission.

Verdicts: **USE** = adopt during the build · **OPTIONAL** = only if a gate is met early · **REFERENCE** = learn from it, don't paste it · **AVOID** = don't.

Checked 28 Nov 2026. Anything used goes in the README credits (template at the end).

---

## 1. Sound — biggest time saver

| Part | Licence | Size | Verdict | Why |
|---|---|---|---|---|
| **ZzFX** (Frank Force) — https://github.com/KilledByAPixel/ZzFX | MIT | Micro version < 1 KB | **USE** | One line of code per sound, no audio files, 20 parameters. Design every sound (bell, flutter, drawer, stamp, tile click, jar clink) in the **ZzFX Sound Designer** (https://zzfx.3d2k.com) and paste the parameter arrays. Replaces our hand-written Web Audio recipes in 02-DESIGN §12 (keep those as the *feel* we're aiming for). |
| Hand-rolled Web Audio | — | 0 | Fallback | Only the lamp hum, if ZzFX can't make a pleasant loop. |
| jsfxr / sfxr.me | Unclear licence on npm | — | **AVOID** | Licence field says "none"; ZzFX does the same job under MIT. |

Rules still apply: create/resume audio only inside the bell handler; one master mute.

## 2. Motion and animation

| Part | Licence | Size | Verdict | Why |
|---|---|---|---|---|
| **CSS transitions/keyframes + Web Animations API** (`element.animate`) | Native | 0 | **USE** (default) | Everything in 02-DESIGN §11 fits. Promises (`animation.finished`) make sequencing easy for agents. |
| **CSS `linear()` easing** for springs/bounces | Native (Chrome 113, Firefox 112, Safari 17.x) | 0 | **USE** | Real spring and bounce feel without a library. Generate curves with https://linear-easing-generator.netlify.app/ and store them as CSS variables (`--ease-spring`, `--ease-bounce`). Always give an `ease-out` fallback first. |
| **View Transitions API** (same-document, `document.startViewTransition`) | Native; Baseline since Oct 2025 (Chrome 111, Firefox 144, Safari 18) | 0 | **USE** for state swaps | Smooth swaps between ASLEEP → RESULT, opening the back room, switching language. Feature-detect: `if (document.startViewTransition) … else update()`. Skip when reduced motion is on. Don't rely on view-transition *types* (Firefox's first version lacks them). |
| **Motion** (motion.dev) `animate` from `motion/mini` | MIT | ~3 KB | **OPTIONAL** | Only if WAAPI sequencing gets messy. Mini = WAAPI-based, tiny. Self-host it (no CDN; our CSP is `'self'`). |
| **GSAP** | Free "no-charge" licence owned by Webflow (not OSI open source) | ~23–27 KB | **AVOID** | Free to use now, but heavy for one room and not MIT; native APIs cover our needs. |

## 3. Icons

| Part | Licence | Verdict | How |
|---|---|---|---|
| **Lucide** — https://lucide.dev | ISC | **USE** | Copy only the ~8 SVGs we need (house, arrow-left, search, volume-2, volume-x, message-circle, bell, pin) inline into the HTML. Don't load the library. Credit in README. |
| Drawing our own 8 icons | — | Alternative | Fine if A has time; Lucide saves ~30 min. |

## 4. UI component sources ("find components for us")

| Source | Licence | Verdict | How to use it honestly |
|---|---|---|---|
| **Uiverse.io / Galaxy** — https://uiverse.io · https://github.com/uiverse-io/galaxy | MIT (all elements); attribution appreciated | **REFERENCE** (small parts **OPTIONAL**) | Good for *techniques*: toggle switches (Sound/Voice), loaders, button press effects, input focus styles. Restyle into our world; never paste a whole showy element as-is (judges: "a template with a joke added" scores low). Credit creator + Uiverse for anything adapted. |
| W3C ARIA Authoring Practices — https://www.w3.org/WAI/ARIA/apg/patterns/ | W3C | **USE** (patterns) | Disclosure (jar chart), button, switch (sound/voice toggles). Accessible behaviour without libraries. |
| Open UI / MDN examples | Various / CC0 for MDN code samples | REFERENCE | Look up patterns, write our own. |
| React/Tailwind component kits (Magic UI, Aceternity, shadcn) | Various | **AVOID** | Wrong stack (we're vanilla) and the "seen it 100 times" look. |

**Our components are specified in 03-COMPONENTS.** These sources only speed up individual techniques inside them.

## 5. Game-type parts (only if the kickoff brief demands a game — 10-ADAPT §2.C)

| Part | Licence | Size | Verdict | Use for |
|---|---|---|---|---|
| **Native DOM + pointer events** | — | 0 | **USE** first | "Filing frenzy" sorting game with letter tiles as buttons: accessible by default |
| **Kontra.js** — https://straker.github.io/kontra/ | MIT | Modular, a few KB per feature | **OPTIONAL** | A canvas game loop, sprites and input if the brief demands a real canvas game. Built for js13k, so it stays small. |
| **Matter.js** — https://brm.io/matter-js/ | MIT | Tens of KB | **OPTIONAL (lazy-load)** | Letters physically tumbling into the jar. Only load it when the jar is opened, never on first paint; skip it entirely in reduced motion. A 40-line custom "drop and settle" is usually enough. |
| Phaser / KAPLAY | MIT | Large | **AVOID** | Too big for a 404 page; hurts Performance points. |

## 6. Fonts (unchanged)

Hind (Devanagari, OFL) for Hindi, Courier Prime (OFL) for tickets and tiles, system stacks for everything else. Spanish uses the Latin stacks. Self-host subsets only (11-REFERENCES §4).

## 7. Testing and verification tools (dev-only, never shipped)

| Tool | Licence | Verdict | Use |
|---|---|---|---|
| **Playwright** — https://playwright.dev | Apache-2.0 | **USE** | Screenshots of every state at 360/768/1440 px, keyboard-path tests, offline test, console-error check (19-AGENT-VERIFY) |
| **@axe-core/playwright** — https://playwright.dev/docs/accessibility-testing | MPL-2.0 | **USE** | Automated WCAG A/AA checks inside the Playwright tests |
| **Lighthouse** (Chrome DevTools or `npx lighthouse`) | Apache-2.0 | **USE** | Performance/accessibility scores at G4 |
| `node --test` | Built in | **USE** | Guesser, letters, sanitize, i18n unit tests |

## 8. Agent helpers (make AI coding faster and more accurate)

| Helper | What it gives the agent | How |
|---|---|---|
| **Cloudflare agent docs** | Token-efficient docs: every page as markdown (append `/index.md`), plus `llms.txt` indexes | Point agents at https://developers.cloudflare.com/workers/llms.txt and https://developers.cloudflare.com/d1/llms.txt instead of guessing APIs |
| **Cloudflare Skills via Wrangler** | Wrangler's `--install-skills` flag installs Cloudflare skills for detected AI coding agents | Run once before kickoff: `npx wrangler whoami --install-skills` (tool setup) |
| **Cloudflare "Agent setup" pages** | MCP servers + skills per agent (Claude Code, Cursor, Codex, Copilot…) | https://developers.cloudflare.com/agent-setup/ |
| **MDN as markdown** | Accurate web API behaviour | Link the exact MDN pages from 14-AGENT-KNOWLEDGE in prompts |
| **ZzFX Sound Designer** | Sounds as copy-paste arrays | https://zzfx.3d2k.com (a human picks, the agent pastes) |
| **Linear easing generator** | Spring/bounce curves as CSS | https://linear-easing-generator.netlify.app/ |
| **Playwright screenshots** | The agent can *see* its output | 19-AGENT-VERIFY |

## 9. Budget check (stay inside 05-ARCHITECTURE §14)

| Part | Added JS (gz) |
|---|---|
| ZzFX micro | < 1 KB |
| Lucide icons inline | ~0 (SVG in HTML, < 2 KB total) |
| Motion mini (if used) | ~3 KB |
| Matter.js (if used, lazy) | not on first load |
| **Total extra on first load** | **≤ 4 KB** |

## 10. README credits template

```
## Credits
- Sound effects: ZzFX by Frank Force (MIT) — https://github.com/KilledByAPixel/ZzFX
- Icons: Lucide (ISC) — https://lucide.dev
- Fonts: Hind (Indian Type Foundry, OFL), Courier Prime (OFL)
- <If used> Motion mini by Matt Perry (MIT) — https://motion.dev
- <If adapted> "<element name>" by <creator> on Uiverse.io (MIT)
- Testing: Playwright (Apache-2.0), axe-core (MPL-2.0)
Everything else — the Bureau, Mothball, the art, the copy, the code — was made by us during the hackathon.
```
