# 01-DESIGN-THINKING.md — the whole idea, thought through

This is the main document. It replaces the PRD (a one-page site doesn't need one). Where any other doc disagrees with this one, **this one wins**, except §12 (the kickoff brief), which beats everything.

---

## 0. The idea in one line

**A 404 page that is a lost-property office: a night-shift moth clerk finds the letter you dropped from the address and lets you put it back.**

Name: **Bureau of Lost Pages**. Clerk: **Mothball**. Tagline: *"Every wrong turn gets a claim ticket."*

---

## 1. Why this can win (and where it can lose)

The rubric: Weirdness 30 · Helpfulness 20 · Craft 20 · Delight 15 · Accessibility & performance 15. Ties go to Weirdness, then Helpfulness.

**Why it can win**
- **The helpful part *is* the toy.** Most entries will bolt a "did you mean" box onto a joke. Here, fixing your URL is the game: the clerk hands you the exact letter you dropped and you put it back. Helpfulness and Delight come from the same act, and that's rare.
- **A world with rules.** Lost property office, night shift, a moth that flies toward your cursor because your cursor is the only light. Rules are what "commits to its own strange logic" means in the rubric.
- **It's shared.** A jar on the desk fills with every letter anyone on the internet dropped tonight. That makes the page different on every visit (the rubric asks for a surprise on the third visit), and it's abuse-proof because it's single letters, not free text.
- **What the last haX.baby judges rewarded:** original characters, toys, sound, small surprises, eyes that follow the cursor, a playful mute. We have all of them.

**Where it can lose (be honest)**
- If Mothball isn't charming, the whole thing is a cartoon with a spellchecker. **Art and copy decide the result.**
- Browser voices can sound robotic. The character must work with the voice off.
- If anything stands between a judge and the help (a sleeping clerk, a forced bell), we lose points. Last time, judges penalised wake-up screens.
- Scope. Too many extras means nothing gets polished.

---

## 2. Who we design for

**The lost visitor** wants out in seconds. They may be on a phone, a slow connection, a keyboard, or a screen reader, and may not read English.

**The judge** (design for this person first):
- Opens the broken link, gives it ~5 seconds to make sense and 1–3 minutes total.
- Types nonsense URLs, checks the status code in DevTools, tries a phone and a keyboard, comes back two or three times.
- Reads the README; one of the judges may be an AI that reads the code.

**Design principles that follow**
1. **Help first, magic second.** The way out and the best guess are visible without any interaction. The magic is optional and on top.
2. **One room, one light.** Everything happens on one desk. No pages, no modal tours.
3. **Every joke is kind.** The visitor is a customer, not a fool. "You dropped an *i*", never "you misspelled".
4. **Small and fast.** Flat shapes, synthesized sound, no framework, no 3D.
5. **Still works when everything fails:** no JS, no sound, no network, no motion.

---

## 3. The world and its rules

These are the strange logic. Never break them.

| Rule | Shows up as |
|---|---|
| Every broken link is a **lost item** handed in at the desk | The URL hangs on a luggage tag; the result is a claim ticket |
| The office is **dark**; your cursor is the **only light** | A torch circle follows the pointer; Mothball drifts and looks toward it (moths fly to light) |
| Typos are **physical**: a dropped letter is an object | Mothball hands you the missing letter as a little tile; extra letters get plucked out with tweezers |
| Nothing is ever thrown away | Extra letters go into the **Spare Letters Jar**, which everyone shares |
| The clerk **fears being accused of eating pages** | When nothing matches: "Not on my shelves… and I definitely didn't eat it." |
| It's always the **night shift** | Wall clock shows the visitor's local time; late at night he's sleepier |
| Bureaucracy, but kind | Stamps, ticket numbers, forms — never blocking the way out |

---

## 4. The experience, second by second

### 4.1 First visit (a typo, e.g. `/prcing`)

| Time | What happens | Why |
|---|---|---|
| 0 s | Dark office, lamp, Mothball dozing, the tag reads `/prcing`. The sign says in plain words: "404 — This page isn't here. It may have moved, or the address has a typo." **The escape bar (Home · Back · Search) is already visible.** | Helpfulness from frame one |
| 0–3 s | Moving the mouse moves the light; Mothball's antennae twitch toward it, even asleep. The bell glints. | Delight before any click |
| 3 s, no interaction | Mothball mumbles in his sleep (text bubble): "…pricing…?" A plain link appears on the sign: **"Looking for Pricing? →"** | Never make help wait (judges' feedback) |
| Ring the bell (click, tap, Enter, or the `B` key) | Ding (sound unlocks here). Mothball wakes, reads the tag: "Item handed in: prcing." | The gesture that unlocks sound and voice |
| +1.2 s | He flutters to the shelf, the drawer slides out, he holds up a small letter tile **"i"**: "You dropped this." The tag shows a gap: `/pr▢cing`. | The signature moment |
| Visitor puts it back | Drag the tile into the gap, or press **"Put the i back"** (keyboard/screen reader). The tile flies in; the tag now reads `/pricing`; stamp: **RECOVERED**. The claim ticket slides up with **"Take me there →"** focused. | Toy + help in one act |
| Any time | "Take me there" is already on the ticket even if they never touch the tile | The toy is never a gate |

### 4.2 Returning visitor (visit 2+)
- Mothball is **already awake**: "Back again? People do lose things in pairs."
- Ringing goes straight to a 400 ms search; the letter is offered at once.
- Visit 3+: a small **Regulars' shelf** appears with *your own* past lost addresses (stored only on your device) and a name tag: "Reserved for you."

### 4.3 Other results

| Result | What Mothball does |
|---|---|
| **Extra letter** (`/pricingg`) | One letter on the tag wiggles. He plucks it out with tweezers and drops it in the **Spare Letters Jar**: "There was an extra g. I'll keep it, in case someone needs one." |
| **Swapped letters** (`/abuot`) | Two letters glow; click either and they hop over each other: "Your u and o swapped seats." |
| **Wrong letter** (`/contakt`) | The wrong letter is crossed out; he offers the right tile. |
| **Two or three mistakes** | He fixes them one by one with little stamps (fast), then the ticket. |
| **A word we file elsewhere** (`/cost`) | He pulls an index card: "**cost** — see **Pricing**." |
| **Extra path bits** (`/blog/moth-care/comments`) | Scissors snip the tag at the slash: "The page is Moth care. The /comments part was never here." |
| **Close to several pages** (`/pr`) | Three small tickets fanned out: Pricing · Press · Privacy. |
| **Nothing close** (`/asdfghjk`) | He checks his mouth, nervous: "Not on my shelves… and I definitely didn't eat it." Ticket stamped **NOT ON FILE** with Home and Search. |
| **Bot paths** (`/wp-admin`, `/.env`) | "We don't keep those here. Nobody keeps those here." Not counted anywhere. |
| **Emoji** (`/🙂`) | "A little picture? Lovely. Not a page, though." |

### 4.4 Without JavaScript
Sign, escape bar, and a plain list of every real page. Mothball is drawn asleep. Nothing broken.

---

## 5. The signature mechanic: putting the letter back

**Why it's the heart of the entry:** it turns the most boring part of a 404 (the error) into the most memorable part, and it's genuinely helpful (it shows exactly what went wrong and fixes it).

**How it works**
1. The guesser (05-ARCHITECTURE §5) finds the best real page and the **edit script** between what was typed and that page: which letters were dropped, added, swapped or changed.
2. If there are **1–3 edits**, each edit becomes an object:
   - dropped → a **letter tile** to put back
   - extra → a **wiggling letter** to pluck out (goes to the jar)
   - swapped → **two glowing letters** to swap
   - wrong → a **crossed-out letter** plus the right tile
3. More than 3 edits, an alias match, or a segment match → no tiles; the ticket explains in words (index card, scissors).
4. When all edits are applied, the tag reads the real path, the stamp lands, the ticket appears.

**Accessibility of the mechanic**
- Every tile is a real `<button>` with a plain name: "Put the letter i back", "Remove the extra g", "Swap u and o".
- One "Fix it all" button does every edit at once.
- Drag is a bonus for mouse and touch; buttons are the main path.
- The live region announces the outcome once: "Recovered: Pricing. You dropped an i."
- Reduced motion: tiles move instantly; no flying.

**Rules**
- Never invent a page. Tiles only appear for a match from the site's own list.
- Never block navigation: "Take me there" is there from the start.
- The tag shows at most 40 characters of the address around the fix; the full path is in the ticket.

---

## 6. The shared layer: the Spare Letters Jar and the noticeboard

### 6.1 The Spare Letters Jar (everyone, every night)
- A glass jar on the desk filling with tiny letter tiles.
- Every time any visitor **drops** or **adds** a letter (and has rung the bell), that one letter is counted for tonight.
- The jar shows how full it is, plus one line: "**Tonight the internet dropped 1,204 letters. Most dropped: e.**"
- Click the jar: a tiny chart of the top 10 letters, and "your letter" highlighted.
- It resets at 00:00 UTC (one "night shift" for the world); older nights roll into an all-time total.
- **Why it's better than a shelf of everyone's URLs:** URLs are free text. They can be rude, contain private tokens, or be spam. Single letters can't. The jar gives the "the whole internet is lost with you" feeling with no moderation risk.

### 6.2 The noticeboard (the guestbook side quest)
- A small corkboard by the desk: "Notes for the next lost visitor."
- Anyone can pin one note (≤ 80 characters) after ringing the bell. The latest 12 show, on pinned paper slips.
- Notes are text-only, filtered (no URLs, a word list in English/Hindi/Spanish), and rate-limited, with a read-only switch if abuse starts. If a note is filtered: "I can't pin that one. The Bureau has standards. Small ones, but standards."

### 6.3 Your own shelf (private)
- Only on your device (localStorage): your last 10 lost addresses, shown on the Regulars' shelf from visit 3.

---

## 7. Mothball

- **Who:** night-shift clerk of the Bureau, polite, formal, a little anxious; hoards everything; drawn to light; terrified of being accused of eating pages (he once did — a very small page).
- **Look:** a pale, fluffy moth with big eyes, feathery antennae, a green clerk's visor, a pencil tucked behind one antenna. Flat shapes, readable at 200 px.
- **Behaviour:** pupils and antennae follow the light; dozes when idle; startles at the bell; proud when a page is recovered; nervous when nothing matches.
- **Voice (optional):** browser speech, one short sentence at a time, slightly high and slow. Everything he says is also on screen.
- **Moods:** the same address always gets the same mood (sleepy, fussy, cheerful, poetic) — consistent, not random. Late at night (visitor's local time) he's more often sleepy.
- **Original:** drawn in-window. No resemblance to any existing mascot.

Full spec: 02-DESIGN §7.1; lines: 06-COPY.

---

## 8. Look, motion, sound (summary)

- **Look:** a cosy night office in flat vector shapes; one warm lamp; paper, brass and wood colours; high-contrast text on solid backgrounds (02-DESIGN §3–5).
- **Motion:** only the torch and Mothball move at rest. Everything else moves when you act. Animate `transform` and `opacity` only. Reduced motion = fully lit, static, instant (02-DESIGN §11).
- **Sound:** all synthesized (no files): bell, flutter, drawer, stamp, tile click, a soft lamp hum. A visible **Sound** toggle and a **Voice** toggle; turning sound off makes Mothball whisper "…I'll be quiet." (02-DESIGN §12–13).

---

## 9. Languages: English, Hindi, Spanish

- **Why these three:** English for everyone; Hindi for the largest group of Indian visitors (national reach); Spanish for global reach (one of the world's most spoken languages). Together they cover the "Lost in three languages" side quest for a national and a global audience.
- **How:** a switch `EN · हिं · ES`; default from the browser language; the choice is remembered. Every string, the ticket, the stamps and Mothball's lines change. `<html lang>` updates.
- **Search in any of them:** keywords in Hindi and Spanish find pages too (`/कीमत` → Pricing, `/precios` → Pricing).
- **Voice:** uses a voice in that language if the device has one; otherwise text only, with a small note.
- **Quality rule:** no machine-translated jokes shipped unreviewed. Hindi checked by Harsh; Spanish checked by a fluent speaker if possible, otherwise keep Spanish lines short and literal.
- **No regional or in-joke references** in any language. The humour is about lost things, paper and moths — universal.

---

## 10. Features (IDs used across the docs)

**P0** must ship · **P1** differentiator · **P2** stretch.

| ID | Feature | Pri | Done when |
|---|---|---|---|
| F0 | Real 404 + escape bar | P0 | Every unknown path (and `/404`) returns 404 with the office; Home/Back/Search visible always, even without JS |
| F1 | Office scene + Mothball + torch | P0 | Readable in 5 s; 60 fps on a mid-range phone; reduced motion = static |
| F2 | Guesser with edit script | P0 | All 40 cases in 08-TESTING pass; never returns a page that doesn't exist |
| F3 | Claim ticket | P0 | Found / maybe / none / bot variants; focus to the main action; looks good as a screenshot |
| F4 | Plain-language explanation | P0 | Sign explains 404 at load; ticket explains the exact mistake |
| F5 | **Put the letter back** (tiles, tweezers, swap, Fix it all) | P0 | Works by drag, click, keyboard and screen reader; never blocks "Take me there" |
| F6 | Quick path (3 s idle link; returning visitors start awake) | P0 | Help is visible without ringing the bell |
| F7 | Spare Letters Jar (shared) | P1 | Two browsers see the count change within 10 s; page works if the API is down |
| F8 | Noticeboard (guestbook) | P1 | Filtered, rate-limited, text-only notes; read-only switch |
| F9 | Memory + Regulars' shelf (local) | P1 | Visit 1/2/3+ differ; works when storage is blocked |
| F10 | Moods | P1 | Same address → same mood |
| F11 | Sound + voice with visible toggles | P1 | Nothing plays before the bell; everything spoken is on screen |
| F12 | EN · हिं · ES | P1 | No mixed-language screen; HI/ES keywords find pages |
| F13 | Secret back room (bell 4·0·4 or type `404`) | P1 | Visible pencil hint; never traps focus |
| F14 | Offline | P1 | Offline reload of `/nope` shows the office |
| F15 | Shareable claim ticket (download as PNG) | P2 | One button, generated in the browser, no server |
| F16 | Mini-site (~28 real pages) + homepage with demo broken links | P0 | Every page returns 200; demo links land on the office |

Side quests covered: guestbook (F8), knows the way back (F2/F5), sound with mute (F11), offline (F14), secret (F13), three languages (F12). That's all six.

---

## 11. What we cut, and why

| Cut | Why |
|---|---|
| A public shelf of everyone's typed URLs | Free text from strangers: rude words, private tokens, spam. Replaced by the letters jar (safe) and the private Regulars' shelf |
| Gujarati | Kept the languages national (Hindi) and global (Spanish) |
| Microphone input | Flaky across browsers; low value for the time |
| An AI chatbot clerk | Slow, needs keys, fails live, and judges have seen hundreds |
| WebGL / 3D | Scored lowest last time; hurts speed and accessibility |
| Forcing the bell before help | Judges penalised wake-up screens |
| Big intro animations | The first 5 seconds must read instantly |

---

## 12. Kickoff adaptation (filled in at 17:25 IST, Sun 29 Nov)

**This section beats every other doc.**

- **Official problem statement (summary, https://hax.baby/hack404/problem):** "Build the page people find when their link goes nowhere. Choose one world, give the visitor something to discover, and leave a clear way home." Three worlds: **Haunted** ("The Last Transmission"), **Cute** ("The Pocket Post Office"), **Old computer** ("Insert Disk 404").
- **Cute brief:** "A tiny postal worker has a letter addressed to a page that moved. Design a friendly lost-and-found counter where the visitor can help with one delivery and get directions home." Style: "Strawberry ink, butter-yellow paper, scalloped stamps and pencilled addresses. Give your guide a little job and a voice of its own." (The brief's examples, a snail at /clover-lane and a field mouse with seed packets, are examples only; we don't use them.)
- **Bench test (new detail):** judges reload **two invented URLs** and check the document status in the Network panel; try the recovery link **from a fresh tab with no history**; test on a phone, keyboard-only and with reduced motion; sound must be optional; "someone who skips the entire interaction should still understand what happened and know where to go."
- **Rubric:** unchanged (30 / 20 / 20 / 15 / 15). Side quests unchanged and carry no points.
- **New mandatory requirements:** pick one world; something to discover; clear way home. Nothing banned.
- **Decision (10-ADAPT §2.A, theme reskin): Adapt → Cute, "The Pocket Post Office".** Our lost-and-found desk with a clerk who has a job and a voice *is* this brief. Haunted and Old computer would throw away the letter-tiles mechanic and the clerk.

**What changes**

| Before | Now |
|---|---|
| Night office, lamp, dark room, torch overlay | A bright pocket post office counter on butter-yellow paper. **No dark torch overlay.** Mothball still turns toward your pointer (gaze + antennae), because moths follow light and your pointer is the brightest thing in the room |
| Luggage tag with the path | **The envelope.** Your broken URL is the address, written in pencil. Postmark: "RETURNED · ADDRESS NOT FOUND · 404" |
| Claim ticket + stamp FOUND / POSSIBLY YOURS / NOT ON FILE | Scalloped postage stamps: **FORWARDED** / **TRY THESE** / **RETURN TO SENDER**, in strawberry ink |
| Letter tiles on the tag | Letter tiles on the envelope: put the dropped letter back, pluck the extra one, swap two. Mothball holds the spare letters in his satchel |
| (new) | **The discovery: lift the envelope flap.** Inside is a forwarding note handwritten by the page that moved ("I moved to /pricing! The rates are on the wall. — Pricing"). For no match: "No forwarding address. Try the front counter." |
| Spare Letters Jar | **Dead Letter Jar**: every letter the internet dropped or added tonight (still single letters only) |
| Noticeboard | **Postcards for the next lost visitor** (guestbook) |
| Back room secret | **The sorting room** (ring the bell 4 · 0 · 4, or type 404): a rare stamp |
| Palette: ink + lamp amber | Strawberry ink, butter-yellow paper, pencil grey, a little sky-blue airmail trim (02-DESIGN tokens are replaced by the ones in `public/assets/css/office.css`) |

**Kept exactly:** real 404 on every unknown path, the escape bar (Home · Back · Search) visible before any interaction and with JS off, the quick "Looking for X?" link, the guesser + edit script, shared jar + filtered notes via the Worker and D1, memory for returning visitors, EN/HI/ES, sound + voice off by default until the bell, offline, reduced motion.

- **Time and who decided:** 17:25 IST, Harsh ("follow that and make the greatest").

---

## 13. Mistakes to avoid

### Disqualification and rules
1. **Committing after 17:17 IST Monday**, even a README typo. Last event disqualified late commits.
2. Live link down, repo private, empty or broken at judging time (also a disqualification reason last time). Keep both up until results in December.
3. Entry code, art or copy made before kickoff, or faked commit times.
4. Forgetting the AI disclosure, or understating it.
5. Copying a CodePen, template, existing 404 page, or any known character or mascot.
6. Trackers, analytics, pop-ups, or anything that breaks the content rules.

### The 404 itself
7. The Worker returning a bare `404` for pages: browsers look fine, curl gets an empty body.
8. `/404` returning **200** because `404.html` exists (route it through the Worker; 14-AGENT-KNOWLEDGE §B.8).
9. Relative asset paths: they break at `/a/b/c`. Use absolute paths.
10. A second `404.html` in a subfolder (that subtree gets a different page).
11. The service worker turning a 404 into a 200 when online.
12. Only testing in a browser, or only with curl. Test both.

### Helpfulness
13. Any gate before help: a bell you must ring, a game you must play, an animation you must wait for.
14. The way out hidden, low-contrast, or scrolled away on phones.
15. Guessing a page that doesn't exist, or a confident wrong guess. When unsure, say so.
16. Jargon ("HTTP", "URL", "route") in the main explanation.
17. Back button that does nothing when the page was opened in a new tab.

### Weirdness and story
18. A template with a joke on top (the rubric's own warning).
19. Breaking the world's rules (e.g. a modern toast notification in a 1950s office).
20. Too many jokes. One per line, and let the help line be plain.
21. Mean humour about the visitor's mistake.
22. Regional in-jokes or references only some judges get.
23. Random behaviour that feels like a bug. Use seeded variety: same address, same mood.

### Delight and interaction
24. Interactions with no feedback (every click gets a sound or movement or a word).
25. Hidden features with no hint (judges asked for clearer cues last time).
26. Dizzying motion or fast pacing (flagged last time).
27. Sound that plays on load, or no visible mute.
28. Stacking sounds or speech when someone clicks the bell 30 times.

### Accessibility
29. Text inside the SVG (unreadable for screen readers, can't wrap or translate).
30. A live region added to the page at the same moment as its text (not announced).
31. Announcing the same thing twice (live region plus focus), or announcing every animation step.
32. Drag-only interactions (tiles must be buttons too).
33. Focus traps in the back room or the note form; invisible focus rings.
34. Ignoring reduced motion in JavaScript (the rAF loop, the flight).
35. Contrast failures: amber text on paper, text over the torch gradient.

### Performance and craft
36. A framework or a big library for a one-room page.
37. Animating masks or gradients every frame (repaints). Move layers with `transform`.
38. Web fonts from a CDN (blocked by our CSP, slower). System fonts or small self-hosted subsets.
39. Console errors from missing APIs (speech, audio, storage). Feature-detect and fail silently.
40. One giant `main.js`. Last time, code structure scored lowest; AI judges read the repo.
41. A README that doesn't run, or doesn't sell the idea in its first screen.

### Shared features
42. Logging anything before the visitor rings the bell (bots and crawlers would fill the jar).
43. Showing strangers' free text without a filter, a rate limit and a kill switch.
44. Storing IP addresses, query strings or anything that looks like a token.
45. Letting the page wait on the API. The jar and noticeboard are decoration; the 404 never depends on them.

### Voice and sound
46. Calling `speak()` outside the bell's click handler (silent on iOS and Chrome).
47. Long utterances (Chrome on Windows cuts them after ~15 s). One short sentence each.
48. Speaking Hindi or Spanish text with an English voice. Fall back to text.
49. Forcing playback on iPhones (it would pause the visitor's music).

### Languages
50. Mixed-language screens after switching mid-animation.
51. Unreviewed machine translations of jokes.
52. Hindi/Spanish text overflowing the ticket and stamps (they run longer).

### Team and time
53. Polishing extras before the 404 status, the escape bar and the guesser are rock solid.
54. Skipping the gates (G1 at 19:17, G2 at 23:17, G3 at 03:17) and finding out at 15:00 that P0 isn't done.
55. Missing the insurance submission (05:17–06:00).
56. No sleep plan; both people exhausted at 12:00.
57. Submitting at 17:15. Submit by 16:30.
58. Leaving PRs open, or rebase-merging (drops verified signatures).

---

## 14. How we'll know it works

- **Status and safety:** `tools/check-404.sh` after every deploy (08-TESTING §4).
- **Guesser:** 40 cases + property tests (08-TESTING §1).
- **Break it like a judge:** 35 attacks (17-BREAK-TESTS) at G4 and at 15:30.
- **Real people:** three people who haven't seen it get only the link (08-TESTING §7). We watch: do they understand in 5 s, do they put the letter back, what would they screenshot?
- **Rubric self-check:** 12-WINNING §4.
