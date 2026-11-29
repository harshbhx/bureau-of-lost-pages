# 11-REFERENCES.md — design and tech references

Use these to **learn techniques and set taste**. Do not copy code, art or text from any of them into the entry (rule: original work made in the window). Credit any open-source asset you actually use in the README.

---

## 1. Event sources (re-read before kickoff)

| What | Link |
|---|---|
| 404 Hackathon page (rubric, rules, side quests, FAQ) | https://hax.baby/hack404 |
| haX.baby home | https://hax.baby/ |
| Previous event results with judge comments (what scored well) | https://hax.baby/baby-results |
| Previous event brief | https://hax.baby/first-website |

Key lines to remember:
- "You can plan, sketch and set up your tools." / "The code and design you submit must be made after the problem statement is released."
- "Any language, framework or library. Open-source assets are fine with credit."
- "Say which tools you used and for what in your submission."

---

## 2. Moodboard (look, don't copy)

**Goal of the look:** a cosy night-shift stationery office, flat shapes, one warm lamp, paper and brass. See 02-DESIGN §3.

Inspiration galleries (to see what's been done, and avoid it):
- Speckyboy, 40+ creative 404 pages: https://speckyboy.com/creative-website-404-pages/
- Hongkiat, 60 creative 404 pages: https://www.hongkiat.com/blog/60-really-cool-and-creative-error-404/
- Hongkiat, 50 funny 404 pages, vol. 2: https://www.hongkiat.com/blog/funny-creative-error-404/
- Webflow, 19 creative 404 pages: https://webflow.com/blog/best-404-pages
- 404 inspiration gallery repo: https://github.com/lnfnunes/404-PageNotFound

**What we learned from them:** milk cartons, astronauts, lost robots, glitch effects and "Oops!" illustrations are everywhere. Nobody in these lists runs a **working** lost-property office that explains your exact typo and keeps a shared shelf. Stay away from astronauts, glitch text and "Oops".

Search terms for your own moodboard (Pinterest / Dribbble / Behance), **for mood only**:
- "flat vector night office illustration warm lamp"
- "lost property office vintage claim ticket"
- "luggage tag design string"
- "rubber stamp typography RECEIVED"
- "moth character flat illustration cute" (to make sure our Mothball doesn't look like an existing one)
- "brass service bell flat icon"
- "perforated ticket stub UI"

---

## 3. Per-component technique references

| Component (03-COMPONENTS) | Technique | Reference |
|---|---|---|
| C08 Torch | CSS `mask-image` with `radial-gradient`, custom properties updated from JS | https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image · https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/radial-gradient |
| C08/C09 animation loop | `requestAnimationFrame`, pause on `visibilitychange` | https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame · https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event |
| C09 Mothball | SVG groups, `transform-box: fill-box` for rotating parts | https://developer.mozilla.org/en-US/docs/Web/CSS/transform-box |
| C11 Bell, sounds | Web Audio: oscillators, gain envelopes, noise buffers | https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Basic_concepts_behind_Web_Audio_API · https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques |
| C11 Bell, unlock | Autoplay rules: audio only after a user gesture | https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay |
| C05 Voice | `speechSynthesis`, `getVoices()`, the `voiceschanged` event | https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis · https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices · https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/voiceschanged_event |
| C05 Voice, gesture rule | Chrome blocks `speak()` without user activation (since Chrome 71) | https://groups.google.com/a/chromium.org/g/blink-dev/c/WsnBm53M4Pc |
| C12 ClerkLine | ARIA live regions, `role="status"` | https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions |
| All motion | `prefers-reduced-motion` | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion |
| C13 Ticket perforation | `radial-gradient` circles on an edge; `mask` for the notch | https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/radial-gradient |
| C20 Regulars' shelf strip | Scrollable region made keyboard-focusable (`tabindex="0"` + label) | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/tabindex |
| C19 NotePopover | Disclosure pattern (`aria-expanded`) | https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ |
| C21 BackRoom | Focus management on open/close | https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ |
| C22 Offline | Service Worker API, cache strategies | https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API |
| C24 EscapeBar | `role="search"`, safe-area insets | https://developer.mozilla.org/en-US/docs/Web/CSS/env |
| Forced colours | `@media (forced-colors: active)` | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors |

---

## 4. Typography (all open-source; credit in README if used)

| Font | Use | Link |
|---|---|---|
| Hind (ITF, OFL) | Hindi (Devanagari) + Latin | https://fonts.google.com/specimen/Hind |
| Courier Prime (OFL) | Ticket, tags, letter tiles | https://fonts.google.com/specimen/Courier+Prime |
| Noto Sans Devanagari | System fallback for Hindi | https://fonts.google.com/noto/specimen/Noto+Sans+Devanagari |


---

## 5. Platform and backend

| What | Link |
|---|---|
| Workers static assets: routing behaviour | https://developers.cloudflare.com/workers/static-assets/ |
| Custom 404 pages (`not_found_handling = "404-page"`) | https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/ |
| Assets binding (`env.ASSETS.fetch`) and `run_worker_first` | https://developers.cloudflare.com/workers/static-assets/binding/ |
| Wrangler configuration (`[assets]`) | https://developers.cloudflare.com/workers/wrangler/configuration/ |
| Compatibility flag: navigation requests prefer asset serving | https://developers.cloudflare.com/workers/configuration/compatibility-flags/ |
| D1 | https://developers.cloudflare.com/d1/ |
| HTMLRewriter (constraint mode, server-side ticket) | https://developers.cloudflare.com/workers/runtime-apis/html-rewriter/ |

---

## 6. Algorithms

| What | Link |
|---|---|
| Damerau–Levenshtein distance (optimal string alignment) | https://en.wikipedia.org/wiki/Damerau%E2%80%93Levenshtein_distance |
| Jaccard index (token overlap) | https://en.wikipedia.org/wiki/Jaccard_index |

Write the implementations yourselves in-window; they're short.

---

## 7. Accessibility and quality checks

| What | Link |
|---|---|
| WCAG 2.2 quick reference | https://www.w3.org/WAI/WCAG22/quickref/ |
| WebAIM contrast checker | https://webaim.org/resources/contrastchecker/ |
| NVDA screen reader (Windows) | https://www.nvaccess.org/download/ |
| axe DevTools | https://www.deque.com/axe/devtools/ |
| Lighthouse | https://developer.chrome.com/docs/lighthouse/overview |

---

## 8. GitHub workflow

| What | Link |
|---|---|
| Commit signature verification | https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification |
| Signing commits with SSH keys | https://docs.github.com/en/authentication/managing-commit-signature-verification/telling-git-about-your-signing-key |
| Linking a PR to an issue (`Closes #n`) | https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue |
