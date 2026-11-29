# 03-COMPONENTS.md — component specs

Every UI piece, specified so an agent can build it in-window without guessing. This is a **spec**, not the design itself: the real markup, CSS and SVG are written after kickoff.

Each component lists: purpose · anatomy (DOM outline) · states · behaviour · accessibility · motion · tokens · acceptance. Tokens come from 02-DESIGN §4–5. Line keys come from 06-COPY. Wireframes are in 04-WIREFRAMES.

Component map:

```
<body>
 ├─ SkipLink
 ├─ TopBar ── LanguageSwitch · SoundToggle · VoiceToggle
 ├─ <main>
 │   ├─ Sign
 │   ├─ Scene ── Torch · Wall/Clock/HoursPlaque · Lamp · Desk · Drawer · LuggageTag · Bell(+BellCard) · Mothball
 │   ├─ ClerkLine (+ VoiceUnavailableNote)
 │   ├─ ClaimTicket ── Stamp · CandidateList
 │   ├─ LetterTiles (inside LuggageTag)
 │   ├─ SpareLettersJar · Noticeboard · RegularsShelf
 │   ├─ BackRoom (hidden until secret)
 │   └─ NoScriptSitemap
 ├─ OfflineBanner (conditional)
 └─ EscapeBar ── HomeLink · BackButton · SearchForm
Mini-site: FrontDesk (homepage) · SitePage (template)
```

---

## C01 SkipLink
- **Purpose:** let keyboard and screen-reader users jump to the ways out.
- **Anatomy:** `<a class="skip" href="#ways-out">` + `t('skip')`.
- **States:** hidden off-screen until focused; visible as a pill (paper-100 on night-900, focus ring).
- **Acceptance:** the first Tab on the page shows it; Enter moves focus into EscapeBar.

## C02 TopBar
- **Purpose:** hold the global controls without competing with the scene.
- **Anatomy:** `<header class="topbar">` → `LanguageSwitch` (left) · `SoundToggle` + `VoiceToggle` (right).
- **Layout:** 48 px tall, transparent over the scene, 16 px side padding; on < 360 px icons only, with `aria-label`s.
- **Acceptance:** never overlaps the Sign; all controls ≥ 44 px targets.

## C03 LanguageSwitch
- **Anatomy:** `<div role="group" aria-label="Language">` → 3 × `<button aria-pressed lang="en|hi|es">` labelled `EN`, `हिं`, `ES`.
- **Behaviour:** sets `i18n.setLang`, updates `<html lang>`, re-renders all text including the current ticket (no re-animation), saves the preference, then shows the language line (06-COPY §3.9).
- **Accessibility:** `aria-pressed` reflects the current language; each button has its own `lang`.
- **Acceptance:** switching three times leaves no mixed-language text anywhere.

## C04 SoundToggle / C05 VoiceToggle
- **Anatomy:** `<button aria-pressed="true|false">` + inline icon (speaker / speech bubble) + visible text (`Sound on`, `Voice off`…).
- **Behaviour:**
  - Sound: mutes the master gain, stops the ambient hum at once, and persists.
  - Voice: cancels speech at once and persists.
  - Turning Sound off shows Mothball's whisper line as text only.
  - VoiceToggle is hidden if `speechSynthesis` is missing.
- **Defaults:** Sound on (but silent until the bell). Voice on, unless reduced motion is set or the user turned it off before (02-DESIGN §10).
- **Acceptance:** state survives reload; no sound or speech ever plays while toggled off.

## C06 Sign
- **Purpose:** explain the error in plain words within the first second, with or without JS.
- **Anatomy:** `<section class="sign">` → `<h1>` (`sign.title`) + `<p>` (`sign.body`) + optional `<p class="sign__quick"><a href="/pricing">Looking for <strong>Pricing</strong>? →</a></p>` (16-DECISIONS D07: appears after 3 s idle when the guess is `found`, immediately on visit 2+).
- **Look:** a wooden board shape (CSS, `wood-500` border, `night-700` fill) with paper-coloured text; headline in the display stack, 40/30 px.
- **Acceptance:** present in static HTML; readable at 320 px; contrast ≥ 7:1.

## C07 Scene
- **Purpose:** the room. Pure decoration; all meaning lives in HTML.
- **Anatomy:** `<div class="scene">` → inline `<svg aria-hidden="true" focusable="false" viewBox="0 0 1600 900">` with the layer ids from 02-DESIGN §7. HTML overlays (LuggageTag text, Bell button, BellCard, clock-free plaque text) are absolutely positioned using CSS custom properties set from the SVG's layout percentages.
- **States (class on `.scene`):** `is-asleep`, `is-awake`, `is-searching`, `is-result`, `is-backroom`, `is-offline`, `is-reduced` (reduced motion).
- **Behaviour:** the wall clock shows the visitor's local time (minute hand updates each minute). The rAF loop pauses on `visibilitychange`.
- **Acceptance:** no CLS on load; total inline SVG ≤ 25 KB gz; looks complete with JS off (asleep pose).

## C08 Torch
- **Purpose:** your cursor is a light; the moth follows it. This is the world's one physical rule.
- **Anatomy:** `<div class="torch" aria-hidden="true">` covering the scene only (not the Sign, ticket or EscapeBar).
- **Behaviour:** a ~300vmax square overlay with a transparent radial hole, moved with `transform: translate3d(x, y, 0)` in a single rAF from `pointermove` (compositor-only; no mask or gradient repaint). `.scene` has `overflow: hidden`. On touch, follows the last tap and drifts back to centre after 3 s. With no pointer, it idles in an 8 s drift.
- **Off when:** reduced motion, forced colours, or a coarse pointer with low battery saver (optional).
- **Acceptance:** 60 fps on a mid-range Android; text outside the scene is never darkened.

## C09 Mothball
- **Purpose:** the character. Reacts to light, state and mood.
- **Anatomy:** SVG `<g id="mothball">` with sub-groups listed in 02-DESIGN §7.1.
- **Expressions (class on `#mothball`):** `asleep`, `startled`, `reading`, `searching`, `proud`, `nervous`, plus mood modifiers `mood-sleepy`, `mood-fussy`, `mood-cheerful`, `mood-poetic`.
- **Behaviour:** pupils move up to 4 px toward the torch; antennae rotate up to 12° toward it; flight path to the shelves during `searching`.
- **Acceptance:** each expression is recognisable in a 200 px wide screenshot; the character is drawn originally in-window.

## C10 LuggageTag
- **Anatomy:** SVG tag shape + HTML `<p class="tag__path">` showing the normalised path in monospace (max 60 chars + "…"); full path in `title`.
- **Behaviour:** swings on load (2 damped swings). With no JS, the static HTML shows "(the address you typed)".
- **Acceptance:** emoji, Devanagari and accented Spanish paths render without breaking the tag.

## C11 Bell (+ BellCard)
- **Anatomy:** `<button class="bell" aria-label="{bell.aria}">` over the SVG bell (72×72 hit area). BellCard: `<p class="bell-card">` with `bell.card`, plus a tiny pencil note "4 · 0 · 4?" (the secret hint, `aria-hidden` because the secret has a keyboard route too).
- **States:** idle (glint every 6 s) · hover (lift 2 px) · pressed (squash) · focus (ring) · rung (card reads `bell.again`).
- **Behaviour:** Enter / Space / `B` key (ignored when typing in an input). The first press calls `sound.unlock()` then plays the bell. Each press timestamps go to `secret.watchBell()`.
- **Acceptance:** works with mouse, touch, keyboard, and a screen reader's activation.

## C12 ClerkLine (+ VoiceUnavailableNote)
- **Anatomy:** `<div class="clerk" role="status" aria-live="polite">` → `<p id="clerk-line">`, plus an optional `<p class="clerk__note">` for `voice.unavailable`.
- **Behaviour:** the text is placed in the DOM all at once; a visual typewriter reveal uses a CSS clip/mask (25 ms/char, max 1.2 s). Announcements are debounced to 1 per 1.5 s; only reading/result/greeting lines announce.
- **Look:** speech-bubble card (paper-100, ink-900, 12 px radius), tail pointing at Mothball, max 46 ch.
- **Acceptance:** screen readers hear each result exactly once; nothing is spoken that isn't also shown.

## C13 ClaimTicket (+ C14 Stamp, C15 CandidateList)
- **Purpose:** the screenshot moment and the answer.
- **Anatomy:**
  ```
  <section class="ticket" aria-labelledby="ticket-title" data-variant="found|maybe|none|bot">
    <header> <h2 id="ticket-title">{ticket.org}</h2> <p class="ticket__no">No. 404-0173</p> </header>
    <dl>
      <dt>{ticket.item}</dt>  <dd class="mono">/prcing-plans</dd>
      <dt>{ticket.filed}</dt> <dd>Pricing <span class="mono">(/pricing)</span></dd>   ← found
      <dt>{ticket.note}</dt>  <dd>{explanation line}</dd>
    </dl>
    <p class="stamp stamp--found" aria-hidden="false">{stamp.found}</p>
    <div class="ticket__actions"> [Take me there →] [Not this one] </div>
    <p class="ticket__stub">{ticket.stub}</p>
  </section>
  ```
- **Variants:**
  - `found`: one primary link to the page; secondary "Not this one" switches to `maybe` using the next candidates.
  - `maybe`: CandidateList, up to 3 `<a>` buttons (title + path).
  - `none`: Home + Search buttons, and a pointer to the Noticeboard.
  - `bot`: a single Home button and the bot line; the path is not logged.
- **Stamp:** text element rotated −8°, 3 px border, colours per 02-DESIGN §8.4; it's real text (it must meet contrast).
- **Behaviour:** appears after SEARCHING; focus moves to the first action; the ticket number is seeded.
- **Acceptance:** looks good as a 1080×1350 crop (social post); readable at 320 px; Hindi/Spanish fit without overflow.

## C16 Noticeboard (guestbook)
- **Purpose:** notes for the next lost visitor (side quest). Shared, short, filtered.
- **Anatomy:** `<section class="noticeboard" aria-labelledby="nb-title">` → `<h2 id="nb-title">Notes for the next lost visitor</h2>` → `<ul>` of up to 12 paper slips (`<li>` text via `textContent`, seeded slight rotation) → `<form>` with `<label for="note">`, `<input id="note" maxlength="80">`, `<output>` (characters left), `<button>Pin it</button>`.
- **Behaviour:** the form is enabled only after the bell. POST `/api/notes`; success → slip appears + "Pinned. Someone will need that."; 422 → the filtered line; 429 → the "two hands" line; failure → "The noticeboard is closed for the night."
- **Acceptance:** no HTML ever rendered from notes; Enter submits; errors announced politely.

## C17 Spare Letters Jar
- **Purpose:** the shared, abuse-proof layer: every letter the internet dropped or added tonight.
- **Anatomy:** `<button class="jar" aria-expanded="false" aria-controls="jar-chart">` showing the jar fill (SVG level by `total`, visually capped) + one line `<p>` "Tonight the internet dropped {total} letters. Most dropped: {ch}." → `<div id="jar-chart" hidden>` with a 10-bar chart (HTML/CSS bars with text labels, not canvas), highlighting the visitor's own letter.
- **Behaviour:** loads in the background; after the visitor fixes their address, their letters fly into the jar and `POST /api/jar`.
- **Acceptance:** works with 0 and 100,000 letters; chart readable by screen readers (each bar has text); API down → shows only this visitor's letters, no errors.

## C18 LetterTiles (the signature mechanic)
- **Purpose:** put the dropped letter back (01-DESIGN-THINKING §5).
- **Anatomy:** inside the LuggageTag, the typed segment rendered as a row of `<span>`s; each edit gets a control:
  - insert → `<button class="tile tile--offer" aria-label="Put the letter {ch} back">{ch}</button>` held by Mothball, plus a visible gap `▢` at `index` in the tag
  - delete → the extra letter becomes `<button class="tile tile--extra" aria-label="Remove the extra {ch}">`, wiggling
  - swap → the two letters become one `<button aria-label="Swap {a} and {b}">` with a glow
  - replace → the wrong letter crossed out + an offered tile for the right one
  - plus `<button class="tiles__all">Fix it all</button>`
- **Behaviour:** click/Enter applies that edit; dragging an offered tile onto its gap also applies it (a bonus). After the last edit: the tag shows the real path, the stamp lands, focus goes to "Take me there". Plucked letters animate into the jar.
- **Never** hide or disable "Take me there" while tiles are pending.
- **Reduced motion:** edits apply instantly; no flight or wiggle.
- **Acceptance:** keyboard-only and screen-reader-only users can complete every edit; applying all edits yields exactly the page's path (tested); works on touch.

## C19 (reserved)

## C20 RegularsShelf (private)
- **Purpose:** a visit-3+ surprise without sharing anyone's data.
- **Anatomy:** `<section>` titled "Regulars' shelf — reserved for you" with up to 10 parcels (`<li>` + monospace path) from localStorage, and a name tag.
- **Acceptance:** never sent to the server; hidden when storage is unavailable.

## C21 BackRoom
- **Anatomy:** `<section class="backroom" hidden aria-labelledby="backroom-title">` → `<h2>` → 5 filing cards (`<article>` with `<h3>` title + `<p>` history) → `<button>` "Back to the front desk".
- **Behaviour:** opened by the 4·0·4 bell rhythm or typing `404`; the lamp dims and the door crossfades; focus goes to the heading; on close, focus returns to the Bell.
- **Acceptance:** never traps focus; reduced motion = instant swap.

## C22 OfflineBanner
- **Anatomy:** `<p class="offline" role="status">` with the offline line; appears at the top of `<main>` when `!navigator.onLine` or the SW served the page offline.
- **Acceptance:** disappears on `online` without reload.

## C23 NoScriptSitemap
- **Anatomy:** `<noscript>` → `<h2>Every page we have</h2>` + `<ul>` of ledger links (generated by `build-pages`).
- **Acceptance:** with JS disabled, every real page is one click away.

## C24 EscapeBar (HomeLink · BackButton · SearchForm)
- **Anatomy:**
  ```
  <nav id="ways-out" aria-label="Ways out" class="escape">
    <a href="/">⌂ {nav.home}</a>
    <button type="button" class="escape__back">← {nav.back}</button>   ← becomes <a href="/">{nav.frontdesk}</a> if no history
    <form role="search" action="/search" method="get">
      <label for="q" class="visually-hidden">{nav.searchLabel}</label>
      <input id="q" name="q" type="search" placeholder="{nav.searchLabel}…" autocomplete="off">
      <button type="submit">{nav.find}</button>
    </form>
  </nav>
  ```
- **Behaviour:** with JS, submitting runs the guesser on the query and shows a ClaimTicket (no navigation); without JS, it goes to `/search?q=`.
- **Look:** fixed bottom, night-900 at 92%, 1 px top border, 64 px tall, safe-area padding; on desktop, centred, max 960 px.
- **Acceptance:** visible in every state, at every width, with JS off; never covered by the ticket (body gets bottom padding equal to the bar's height).

## C25 FrontDesk (homepage, mini-site)
- **Anatomy:** a header (Bureau name + small Mothball mark), a hero line, a "Try getting lost" list of demo broken links (`/prcing`, `/abuot`, `/cost`, `/कीमत`, `/asdfghjk`, `/wp-admin`), links to a few real pages, and a footer link to the repo.
- **Acceptance:** loads in < 1 s; every demo link lands on the office with a 404.

## C26 SitePage (template for ~28 real pages)
- **Anatomy:** shared header/footer, `<h1>` title, one themed paragraph (`blurb`), "Back to the front desk" link.
- **Acceptance:** every ledger path returns 200 with this template; same tokens as the office, but fully lit (daytime).

---

## Build order (matches 07-TASKS)

C06 Sign + C24 EscapeBar + C23 NoScriptSitemap (T01) → C07 Scene (T10) → C09 Mothball (T11) → C08 Torch (T12) → C11 Bell (T13) → C12 ClerkLine (T14) → C13 ClaimTicket (T16) → C18 LetterTiles (T18) → C02–C05 TopBar controls (T30/T31/T33) → C17 Jar (T41) → C16 Noticeboard (T43) → C20 RegularsShelf (T17) → C21 BackRoom (T34) → C22 OfflineBanner (T50) → C25/C26 mini-site (T04).
