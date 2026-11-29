# 12-WINNING.md — how to stand out in a big field

There may be well over a thousand registrations (only a fraction will submit valid entries; at the last haX.baby event, 224 of ~290 submissions were ranked). Judges "will open, test, and try to break every eligible entry." Assume each judge gives you **1–3 minutes**, and that most of them decide in the **first 5 seconds**.

---

## 0. What the same organisers' judges rewarded last time

From https://hax.baby/baby-results (details in 14-AGENT-KNOWLEDGE §A): one human judge plus three AI judges (one scoring criteria like Web Audio and modular architecture, one story-focused, one interaction-focused). They praised toys, sound, original characters, small surprises, eyes that follow the cursor, and a playful mute switch. They marked down weak code structure, slow wake-up screens on return visits, unclear hints for hidden features, and dizzying pacing. Places 5–10 were all small, charming, character-led pages.

## 1. What most entries will look like (avoid all of these)

- A big "404" with a joke, an astronaut, a glitch effect, or "Oops!"
- A canvas mini-game (Snake, Dino, Pong) with a Home button
- A "did you mean" box bolted on for the side quest
- An AI chatbot that "helps you find your way" (slow, generic, and can fail live)
- Templates from CodePen with the colours changed

The rubric calls these out directly: "a template with a joke added" scores low.

## 2. Our three differentiators (say them in this order everywhere)

1. **A world with one rule:** a night-shift lost-property office where your cursor is the lamp and the moth clerk follows the light.
2. **Help you can hold:** Mothball hands you the exact letter you dropped and you put it back; he never invents a page.
3. **It's shared and it remembers:** a jar of every letter the internet dropped tonight, plus a clerk who recognises regulars on their third visit.

## 3. The judge's 2-minute walkthrough (design for it, rehearse it)

| Second | Judge does | Must happen |
|---|---|---|
| 0–5 | Opens the broken link | Office reads instantly; sign explains in plain words; bell is the brightest thing; Mothball's antennae follow the cursor |
| 5–15 | Rings the bell | Ding, wake, tag read aloud, flight, drawer, ticket with stamp. **This is the screenshot.** |
| 15–30 | Types 3 nonsense URLs | Each gets a different, consistent reaction (moods); `/wp-admin` gets a joke; `/🙂` gets a joke |
| 30–45 | Opens DevTools → Network | **404** status; zero console errors |
| 45–60 | Resizes to phone width / opens on phone | Stacked layout, fixed escape bar, nothing broken |
| 60–90 | Tabs with the keyboard, maybe turns on reduced motion | Focus order makes sense; still charming when static |
| 90–120 | Reloads twice; reads the README | "Back again?" → regulars' shelf; README first screen sells it |

## 4. Rubric checklist (score yourself at G4 and before submitting)

**Weirdness & originality (30)**
- [ ] Could a stranger describe it in one sentence after 10 seconds? ("A moth runs a lost-property office for broken links.")
- [ ] Does the world follow its rules everywhere (light, paper, stamps, night shift)?
- [ ] Is the third visit different from the first?
- [ ] Is there anything a judge hasn't seen before? (Putting the dropped letter back + the shared letters jar.)

**Helpfulness (20)**
- [ ] Way home/back/search visible in every state, at every width, without JS
- [ ] Plain-language explanation before any interaction
- [ ] The guess is right on all 40 test cases; "none" is honest
- [ ] 404 status (curl and browser)

**Craft (20)**
- [ ] README: pitch + screenshot + try-links + run steps in the first screen
- [ ] Clean modules, tests pass, no dead code, no commented-out blocks
- [ ] Zero console errors and broken assets on 5 browsers
- [ ] Commits tell a clean story (issue → PR → merge)

**Delight (15)**
- [ ] Bell, torch, letter tiles, stamp, jar, secret: at least 3 things to play with
- [ ] Sound with a visible mute that has personality
- [ ] Copy has timing (short lines, one joke per line, never mean)

**Accessibility & performance (15)**
- [ ] Every spoken line is also text; voice can be turned off
- [ ] Keyboard and screen reader tested by a human
- [ ] Reduced motion fully supported
- [ ] Lighthouse mobile ≥ 95 performance, 100 accessibility

## 5. Tie-breakers

Ties go to **Weirdness**, then **Helpfulness**. If you must choose between polishing a delight detail and making the world stranger or the help clearer, choose strange or clear.

## 5a. Before → after

Use the before/after table in 19-AGENT-VERIFY §4 in the README and the write-up, with real screenshots (a plain default 404 at G1, ours at G5).

## 5b. Break it before they do

Run all 35 attacks in 17-BREAK-TESTS.md at G4 and at 15:30.

## 6. Last-hour rules

- No new features after 15:17.
- Final submit at 16:30, not 17:16. Late = 410 Gone.
- If something breaks after 16:30, roll back to the last green deploy. Don't hot-fix.

## 7. Honest risks

- The art decides a lot. If Mothball doesn't look charming by H6, simplify him (fewer shapes, bigger eyes) rather than adding detail.
- Browser voices can sound robotic. The character must work muted.
- A bad brief fit happens. Use 10-ADAPT.md fast; don't mourn the moth.
