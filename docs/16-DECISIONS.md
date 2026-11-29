# 16-DECISIONS.md — decisions already made

So agents don't re-debate them during the 24 hours. Change one only if the kickoff brief forces it (record that in 01-DESIGN-THINKING §12).

| ID | Decision | Chosen | Rejected (and why) |
|---|---|---|---|
| D01 | Hosting | Cloudflare Workers with static assets, `not_found_handling = "404-page"` | Pages (Cloudflare now steers new projects to Workers); Vercel/Netlify (no edge DB in the same deploy) |
| D02 | Worker routing | `run_worker_first = ["/api/*", "/404", "/404.html"]`; the Worker returns `env.ASSETS.fetch(request)` for everything else | `run_worker_first = true` (every request costs a Worker call); bare `Response(null,{status:404})` (empty body for curl) |
| D03 | Page files | `public/<path>.html` (e.g. `pricing.html`) so `/pricing` returns 200 with no redirect | `public/<path>/index.html` (forces a 307 to the slash version) |
| D04 | Front end | Vanilla HTML, CSS, ES modules; no bundler | React/Next/Vite (bigger, slower, judges read more code) |
| D05 | Storage | D1 (`letters`, `notes`) | KV (counter writes per key are awkward); Durable Objects (overkill) |
| D06 | Rate limiting | Workers rate-limit binding, 10 POSTs/60 s per hashed IP | In-memory maps only (reset per isolate) |
| D07 | Return visits and impatience | Visit 2+: Mothball starts awake and the flight is shortened to 400 ms. Any visit: after 3 s with no interaction, the sign shows "Looking for **Pricing**? →" as a plain link (only when the guess is `found`) | Forcing the bell every time (judges penalised slow wake-up screens last event) |
| D08 | Guessing | Deterministic: OSA Damerau–Levenshtein + aliases + token overlap; thresholds in 05-ARCH §5.5 | LLM/embedding calls (latency, keys, live failure) |
| D09 | Voice | Built-in `speechSynthesis`, one sentence per utterance, cancel before speak, first call inside the bell handler | Cloud TTS (keys, cost, latency) |
| D10 | Sound | ZzFX (MIT, < 1 KB micro) with sounds designed in the ZzFX Sound Designer; no audio files | Hand-written Web Audio for every sound (slow); audio files (size, licensing) |
| D11 | iPhone silent switch | Leave the audio session alone (Web Audio is silent when the phone is on silent); README tells iPhone users to turn silent off | `navigator.audioSession.type = 'playback'` (would pause the visitor's music) |
| D12 | Torch | Large overlay with a transparent hole, moved by `transform` | Animated `mask-image` / moving gradient (repaints every frame) |
| D13 | Text in the scene | All text is HTML over the SVG; the SVG is `aria-hidden` | `<text>` in SVG (no wrapping, translation or screen-reader support) |
| D14 | CSP | `<meta http-equiv="Content-Security-Policy">` in each HTML file | Response headers (the asset-served 404 bypasses the Worker) |
| D15 | Languages | EN, HI, ES (national + global reach); Western digits for ticket numbers | Gujarati (too regional for a national/global audience); more languages (no review) |
| D16 | Fonts | System stacks first; optional self-hosted OFL subsets ≤ 60 KB total | Google Fonts CDN (blocked by our CSP; privacy) |
| D17 | Shared layer | Spare Letters Jar (single letters) + filtered noticeboard, both only after the bell; typed paths never leave the device | A public shelf of everyone's URLs (free text: rude words, private tokens, spam) |
| D25 | Signature mechanic | Letter tiles: put back / pluck / swap / replace, plus "Fix it all"; buttons first, drag as a bonus | A plain "did you mean" link only (every entry will have one) |
| D26 | Clock and moods | Visitor's local time; jar night = UTC date | IST everywhere (we're targeting a national + global audience) |
| D18 | Moods | Seeded by the slug (same URL → same mood), night hours bias sleepy | Random each load (inconsistent; feels buggy to judges revisiting) |
| D19 | Secret | Bell rhythm 4·0·4, or type `404`; visible pencil hint on the bell card | Konami code (overdone; no visible hint) |
| D20 | Offline | Service worker: network-first for navigations, cache-first for assets | Cache-first navigations (stale pages, risk of wrong status) |
| D21 | Merges | `gh pr merge --squash --delete-branch` (GitHub-signed → Verified) | Rebase-merge (drops signatures); merge commits (noisy history) |
| D22 | Deadline | Final submit 16:30 IST; tag `submission-final`; no git activity after 17:17 | Pushing fixes after 17:17 (disqualification risk) |
| D23 | Analytics | None | Any tracker (banned by the content rules; privacy) |
| D24 | Character | Original moth clerk drawn in-window | Any existing mascot or traced art (originality rule) |
| D27 | Animation | CSS + Web Animations API + same-document View Transitions (feature-detected) + `linear()` spring curves; Motion mini only if sequencing gets messy | GSAP (heavier, not MIT); big animation libraries |
| D28 | Icons | ~8 Lucide SVGs (ISC) pasted inline | Icon fonts or the whole library |
| D29 | Verification | Playwright screenshots + @axe-core/playwright + console check + check-404 on every visual PR (19-AGENT-VERIFY) | Eyeballing only |
| D30 | Outside parts | Only what 18-TOOLKIT marks USE/OPTIONAL, credited in the README | Pasting showy snippets from component sites (looks like a template) |
