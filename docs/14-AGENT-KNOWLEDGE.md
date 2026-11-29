# 14-AGENT-KNOWLEDGE.md — verified facts and gotchas

Read this **before** writing code. Each item is something an agent would otherwise lose 20–90 minutes discovering mid-build. Facts were checked against the linked sources on **28 Nov 2026**. Where something is a judgement call, it says so.

Legend: ⚠️ = can get the entry unranked or break the demo · ⏱ = common time sink · ✅ = what to do

---

## A. haX.baby judging (from the previous event's published results)

Source: https://hax.baby/baby-results

1. ⚠️ **Disqualification reasons last time:** commits made after the deadline, no working live link (missing, private or not loading), and a broken or inaccessible repo (empty, deleted, private). About 68 entries were disqualified.
   ✅ **No commit, push or merge after 17:17 IST Monday**, not even a README typo. The repo must be public, and the live URL must keep working for weeks after (results come in December).
2. **Four judge types** commented on top entries: a human, plus three AI judges with different focuses. One gave numeric criterion scores (Web Audio, WebGL, modular architecture, component hierarchy, original character, toy interaction). One wrote story-focused descriptions. One focused on interaction (hover states, cursor tracking, usability).
   ✅ The repo **will be read**. Clean module boundaries and a clear README score points. Code structure was the *lowest*-scored area for several top-10 entries.
3. **Valued:** playful toy interactions, audio and sound design, original characters with charm, small surprises and hidden details, and working well with both mouse and touch.
4. **Penalised or flagged:**
   - **Intro or wake-up screens that slow return visits.** One judge wanted a quicker way past a wake-up screen.
   - Unclear hints for hidden features.
   - Pacing problems (fast scrolling effects made one judge dizzy).
   - Weak code structure.
   ✅ Our bell is a wake-up screen. So: **visit 2+ skips the sleep** (Mothball is already awake and the ticket comes fast), and on **any** visit the sign shows a quick "Looking for *Pricing*?" link after 3 s of no interaction. See 16-DECISIONS D07.
5. Eyes that follow the cursor and a playful mute switch were praised specifically. We have both; make sure they're obvious.

## B. Cloudflare Workers static assets (the 404 itself)

Sources: https://developers.cloudflare.com/workers/static-assets/ · https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/ · https://developers.cloudflare.com/workers/static-assets/binding/ · https://developers.cloudflare.com/workers/configuration/compatibility-flags/

6. `not_found_handling = "404-page"` serves the **nearest** `404.html` with status **404** for any request that doesn't match an asset.
   ✅ Keep one `404.html` at the root. Never put another `404.html` in a subfolder, or that subtree gets a different page.
7. ⚠️ **With a Worker script present:** a missing path that isn't a browser navigation goes to the Worker. Browser navigations (`Sec-Fetch-Mode: navigate`) prefer asset serving by default. **Setting `run_worker_first` to an array opts out of that header shortcut.**
   ✅ The Worker must return `env.ASSETS.fetch(request)` for every non-`/api/*` path. That call keeps the `404-page` handling.
8. ⚠️ **`/404` (and maybe `/404.html`) will return 200,** because the file `404.html` exists and `html_handling = "auto-trailing-slash"` serves files without their extension. Judges may type `/404` to test.
   ✅ Add `"/404"` and `"/404.html"` to `run_worker_first`. For those, the Worker returns `env.ASSETS.fetch(new Request(new URL('/__not_a_page__', request.url), request))`, which yields the office with status 404. Verify with curl. (Our inference from the routing docs: **test it at G1**.)
9. `html_handling = "auto-trailing-slash"` (the default) serves `foo.html` at `/foo` (no slash) and `foo/index.html` at `/foo/` (with slash; `/foo` redirects).
   ✅ Generate mini-site pages as **`public/<path>.html`** (e.g. `public/pricing.html`, `public/about/team.html`) so `/pricing` returns 200 directly with no redirect. The root stays `public/index.html`.
10. `curl -I` sends a HEAD request with no `Sec-Fetch-Mode`, so it exercises the Worker path. A browser exercises the navigation path. ✅ Test both (08-TESTING §4).
11. Assets are matched before the Worker for non-listed paths, so the Worker can't add headers to the asset-served 404. ✅ Put the CSP in a `<meta http-equiv="Content-Security-Policy">` tag inside the HTML (`frame-ancestors` isn't supported in meta; skip it).

## C. Cloudflare D1 and rate limiting

Sources: https://developers.cloudflare.com/workers/wrangler/commands/d1/ · https://developers.cloudflare.com/d1/reference/migrations/ · https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/

12. ⏱ `wrangler d1 execute` and `wrangler d1 migrations apply` **default to the local database**. ✅ Always pass `--remote` for production and `--local` for dev. Say which one, every time.
13. Migrations: `npx wrangler d1 migrations create bolp-shelf init` creates `migrations/0001_init.sql`. Apply with `npx wrangler d1 migrations apply bolp-shelf --remote`. Applied migrations are recorded in a `d1_migrations` table. Use the **database name**, not the binding, to avoid hitting the wrong database.
14. Rate limiting is a GA binding:
    ```toml
    [[ratelimits]]
    name = "SHELF_LIMITER"
    namespace_id = "1404"      # a string containing an integer, unique in the account
      [ratelimits.simple]
      limit = 10
      period = 60              # must be 10 or 60
    ```
    `const { success } = await env.SHELF_LIMITER.limit({ key })` → return 429 when `!success`. Limits are **approximate and per Cloudflare location**, which is fine for a guestbook. In local dev, rate limits are simulated. Requires Wrangler ≥ 4.36.
    ✅ Key = SHA-256 of (`CF-Connecting-IP` + a daily salt), computed in memory, never stored.

## D. Web Speech (Mothball's voice)

Sources: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis · https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/voiceschanged_event · https://groups.google.com/a/chromium.org/g/blink-dev/c/WsnBm53M4Pc · https://readium.org/speech/docs/WebSpeech.html

15. ⚠️ Chrome blocks `speak()` without user activation (since Chrome 71), and iOS Safari rejects it unless it runs inside a user gesture. A `setTimeout` or page-load call goes silent.
    ✅ The **first** `speak()` happens synchronously inside the bell's click handler. Later lines can follow.
16. ⏱ `getVoices()` often returns `[]` at first; voices load asynchronously and fire `voiceschanged`. **Never busy-wait on it** (an infinite loop hangs the page).
    ✅ Call `getVoices()` at boot, listen for `voiceschanged` (`{ once: false }`), and cache the list.
17. ⏱ On Windows Chromium, utterances longer than ~15 s get cut with no `end` event. Some Windows 11 Chrome setups also stop Google voices after the first sentence (reported 2025).
    ✅ **One short sentence per utterance** (our 120-character cap). Call `speechSynthesis.cancel()` before each `speak()`. Keep a reference to the current utterance object (some browsers garbage-collect it mid-speech).
18. Chrome **desktop** ships ~19 Google voices in ~15 languages, and they need network access. Hindi and Spanish are commonly among them, but availability varies by OS and device. Android's Google TTS covers many languages. iOS Chrome uses Safari's voices.
    ✅ Choose by `voice.lang.startsWith(lang)`. If no voice for the current language exists, show the "reading only" note (06-COPY §2 `voice.unavailable`). Never speak Hindi or Spanish text with an English voice.
19. Speaking an empty string has broken later speech in some browsers. ✅ Never call `speak('')`.

## E. Web Audio (bell, drawer, stamp, hum)

Sources: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Basic_concepts_behind_Web_Audio_API · https://developer.mozilla.org/en-US/docs/Web/API/Audio_Session_API · https://bugs.webkit.org/show_bug.cgi?id=237322

20. `AudioContext` starts `suspended` until a user gesture. ✅ Create it (or call `resume()`) **inside** the bell handler, then play the ding in the same handler.
21. ⚠️ **iPhone silent switch:** Web Audio is muted when the ringer switch is on silent, because Safari's default audio session behaves like `ambient`. `navigator.audioSession.type = 'playback'` (iOS 17+) makes it play, **but `playback` doesn't mix with other audio**, so it would pause the visitor's music.
    ✅ **Decision (16-DECISIONS D11): don't change the audio session.** A 404 page shouldn't stop someone's Spotify. The README says "iPhone: turn off silent mode to hear Mothball", and the 60-second recording shows the sound.
22. iOS speech ducks other audio while speaking. That's expected; nothing to fix.
23. ✅ Envelopes: always ramp gain (`setValueAtTime` then `exponentialRampToValueAtTime` to 0.0001, never to 0) to avoid clicks. Stop and disconnect nodes after use.

## F. CSS and animation

24. **Torch performance:** animating a `mask-image` or a full-screen gradient's position repaints the whole layer every frame.
    ✅ Use a **pre-rendered dark overlay with a transparent hole that moves by `transform`**: one large element (about 300vmax square) with `background: radial-gradient(circle at center, transparent 0 140px, rgba(18,15,13,.85) 300px)`, centred on the pointer with `translate3d`. That runs on the compositor. Clip it to the scene with `overflow: hidden` on `.scene`.
25. `transform-box: fill-box; transform-origin: center;` on SVG groups you rotate (antennae, wings), otherwise they rotate around the SVG origin.
26. ✅ One `requestAnimationFrame` loop for everything; pause it on `document.hidden`. Read pointer positions in the event handler, write styles in rAF.
27. Respect `prefers-reduced-motion: reduce` **in CSS and JS** (the JS check matters for the rAF loop and the flight).
28. `env(safe-area-inset-bottom)` needs `viewport-fit=cover` in the viewport meta, or it returns 0.

## G. Accessibility

29. ⏱ A live region must **exist in the DOM before** its content changes. Text that's inserted together with the region often isn't announced.
    ✅ Put `<div role="status" aria-live="polite">` in the static HTML and change only its text.
30. Moving focus to the ticket's first button announces that button. Keep the result line in the live region **and** the ticket heading clear; don't announce the same sentence twice (debounce).
31. An SVG with `aria-hidden="true"` must contain no focusable elements. The bell is an HTML `<button>` *over* the SVG, not inside it.
32. Any scrollable strip (Regulars' shelf on phones): `tabindex="0"`, `role="region"` and an `aria-label` so keyboard users can scroll it.

## H. Service worker

33. The SW can return `new Response(cachedBody, { status: 404, headers })` for offline navigations. **Online, return the network response untouched**, otherwise you risk turning the 404 into a 200.
34. Scope: `sw.js` must live at the root (`public/sw.js`) to control `/`. Register only on `https:` (and localhost).
35. ⏱ During development the SW caches stale files. ✅ Version the cache name and bump it on each deploy. Use DevTools → Application → "Update on reload" while building.

## I. Strings, paths and i18n

36. `decodeURIComponent` throws on malformed input (`/%E0%A4`). ✅ Wrap it in try/catch and fall back to the raw path.
37. `toLowerCase()` is safe for Devanagari (no case) and handles Spanish accents, but normalise to **NFC** first so the same word typed two ways matches.
38. The wall clock and moods use the **visitor's local time** (`new Date().getHours()` / `Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })`). The jar's "night" is a UTC date so the whole world shares one jar.
39. Emoji paths: `/🙂` arrives percent-encoded. After decoding, use `Intl.Segmenter` or a `\p{Extended_Pictographic}` regex (with the `u` flag) to detect emoji-only input.

## J. GitHub workflow

Sources: https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification · https://blog.mergify.com/un-signed-commits-how-we-found-a-non-security-bug-in-github

40. **Squash-merging on GitHub creates a commit signed by GitHub**, which shows as Verified. **Rebase-merging rewrites commits without signatures.**
    ✅ Merge with `gh pr merge <n> --squash --delete-branch`, never with rebase. Also sign local commits (SSH signing) so branch commits show Verified too.
41. `Closes #<n>` in the PR body closes the issue on merge. `gh issue develop <n> --checkout` creates a linked branch.
42. ⚠️ Don't push to the repo after the deadline. GitHub timestamps are what organisers check.

## K. Things that look like good ideas but aren't (judgement calls)

43. **No LLM in the page.** It's slow, it can fail live, it needs keys, and judges have seen 100 chatbots.
44. **No framework.** Vanilla is smaller, faster, and easier for a judge (or an AI judge) to read. Last time, structure, not framework choice, was what got marked down.
45. **No 3D/WebGL.** It scored lowest last time, and it hurts performance and accessibility.
46. **Don't animate the whole page on load.** A judge's first 5 seconds should read instantly: the sign is static, and only the torch and Mothball move.
