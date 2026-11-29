# 04-WIREFRAMES.md — low-fidelity sketches

These are **sketches** (allowed before kickoff): boxes and positions only. The real art and styles are made in-window. Read alongside 03-COMPONENTS.

Legend: `[ ]` button · `( )` drawn object · `{ }` dynamic text · `▭` decorative parcel · `[i]` letter tile · `▓` darkness outside the torch.

---

## W1 Desktop — first load (ASLEEP)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [EN][हिं][ES]                                           [🔊 Sound on][💬 Voice on] │
│ ┌──────────── SIGN ─────────────┐   ▓▓▓▓▓▓ SHELVES ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓    (clock 12:41) │
│ │ 404 — This page isn't here.   │   ▓ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▓▓▓                  │
│ │ It may have moved, or the     │   ▓ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▓▓▓  "Open 24 hours.  │
│ │ address has a typo. Ring the  │   ▓ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▓▓▓   Clerk sometimes │
│ │ bell and the clerk will look. │   ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓     asleep."       │
│ └───────────────────────────────┘          ░░ torch circle ░░                     │
│                    (lamp)    z z                                                  │
│                              (Mothball asleep on desk)                            │
│   ┌──────────────────────────── DESK ─────────────────────────────┐              │
│   │ (tag: {/prcing-plans})     ( BELL )  "Ring for service"  [drawer]           │
│   └───────────────────────────────────────────────────────────────┘              │
│                                                                                    │
├────────────────────────────────────────────────────────────────────────────────────┤
│  [⌂ Home]  [← Back]   [ Search the Bureau…                        ] [Find]         │
└────────────────────────────────────────────────────────────────────────────────────┘
```
- The eye path is Sign → glowing Bell → Mothball → tag.
- The torch circle follows the pointer; the shelves stay half-dark.

## W2 Desktop — after the bell (READING)

```
│                    (lamp)  ╭──────────────────────────────────────╮
│                            │ Item handed in: prcing-plans.        │
│                            │ Let's have a look.                   │
│                            ╰──────────────╮───────────────────────╯
│                              (Mothball awake, head tilted → tag)
│   │ (tag: {/prcing-plans})     ( BELL )  "Ring again?"   [drawer]
```

## W3 Desktop — SEARCHING

```
│   ▓ ▭ ▭ ▭ ▭ (Mothball flying along shelf) ▭ ▭ ▭ ▓
│   clerk: "Checking under P… under Q… why is there a sock under Q?"
│   │ (tag)   ( BELL )   [drawer ▼ sliding out]
```

## W4 Desktop — RESULT: found

```
│                 ┌──────────────────────────────────────────────┐
│                 │ BUREAU OF LOST PAGES            No. 404-0173 │
│                 │ ──────────────────────────────────────────── │
│                 │ ITEM HANDED IN   /prcing-plans               │
│                 │ FILED UNDER      Pricing  (/pricing)         │
│                 │ CLERK'S NOTE     You dropped an "i".         │
│                 │ TAG  / p r [i] c i n g   ← tile put back     │
│                 │                  I kept it safe.   ╔════════╗│
│                 │                                    ║RECOVERED║│ (−8°)
│                 │ [ Take me there → ]  [ Not this one ]        │
│                 │ - - - - - - - - - - - - - - - - - - - - - -  │
│                 │ Keep this stub. The Bureau never closes.     │
│                 └──────────────────────────────────────────────┘
│   clerk: "Found it! You dropped an "i" — I kept it safe."   (Mothball: proud)
```
- The ticket rises from the drawer and overlaps the desk front.
- Focus lands on "Take me there".


## W4b Desktop — putting the letter back (before the ticket)

```
│                         (Mothball holds a tile)  ┌───┐
│                                                  │ i │  ← [Put the letter i back]
│                                                  └───┘
│   (tag:  / p r ▢ c i n g )      ( BELL )     [Fix it all]
│   clerk: "You dropped this."
│   ticket below already shows [ Take me there → ]  (never blocked)
│   (jar) Tonight the internet dropped 1,204 letters. Most dropped: e.
```
- Extra letter: `/ p r i c i n g [g]` with the g wiggling → [Remove the extra g].
- Swap: `/ a b [u o] t` glowing → [Swap u and o].

## W5 RESULT: maybe

```
│ FILED UNDER   Could be one of these:
│               [ Pricing  /pricing ]
│               [ Press    /press   ]
│               [ Privacy  /privacy ]
│                                         ║POSSIBLY YOURS║
```

## W6 RESULT: none

```
│ FILED UNDER   — nothing on file —
│ CLERK'S NOTE  Not on my shelves… and I definitely didn't eat it.
│                                         ║NOT ON FILE║
│ [ ⌂ Front desk ]  [ Search the Bureau ]
│ A note for the next lost visitor: [__________________] 80 left [Pin it]
│ (Mothball: nervous, one wing over mouth)
```

## W7 Returning visitor (visit 3+)

```
│   ▓ SHELVES (everyone) ▭ ▭ ▭ ▭ ▭ ▭ ▓
│   ┌ Regulars' shelf — reserved for you ┐
│   │ ▭ /prcing  ▭ /asdf  ▭ /abuot        │
│   └────────────────────────────────────┘
│   clerk: "Ah, my regular. I've started a shelf for you. Today it's /cost."
```

## W8 Back room (secret)

```
│ (lamp dimmed)  The Archive of Pages That Never Existed
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ │ The Prcing   │ │ The Plans    │ │ The Prcing   │
│ │ Annex        │ │ Gazette      │ │ Committee    │
│ │ Planned in   │ │ Existed for  │ │ Still under  │
│ │ 2003…        │ │ eleven min…  │ │ construction │
│ └──────────────┘ └──────────────┘ └──────────────┘
│ [ Back to the front desk ]
```

## W9 Mobile (360 × 740) — result: found

```
┌────────────────────────────┐
│ [EN][हिं][ES]      [🔊][💬] │
│ 404 — This page isn't here.│
│ It may have moved, or the  │
│ address has a typo…        │
│ ┌────────── scene ───────┐ │
│ │ (Mothball) (lamp)      │ │
│ │ (tag) ( BELL ) [drawer]│ │
│ └────────────────────────┘ │
│ ╭ Found it! You dropped… ╮ │
│ ┌──── CLAIM TICKET ──────┐ │
│ │ No. 404-0173           │ │
│ │ ITEM  /prcing-plans    │ │
│ │ FILED Pricing          │ │
│ │ NOTE  You dropped "i". │ │
│ │          ║RECOVERED║   │ │
│ │ [ Take me there → ]    │ │
│ └────────────────────────┘ │
│ (jar) 1,204 letters · e    │
│ ▭ ▭ ▭ ▭ ▭ ▭ ▭ ▭ (scroll)   │
├────────────────────────────┤
│ [⌂][←][Search…     ][Find] │  ← fixed, safe-area aware
└────────────────────────────┘
```

## W10 No JavaScript

```
┌──────────────────────────────────────┐
│ 404 — This page isn't here.          │
│ It may have moved, or the address…   │
│ (static scene: Mothball asleep)      │
│ Every page we have:                  │
│  • Front desk  • About  • Pricing …  │
├──────────────────────────────────────┤
│ [⌂ Home]  [Search…] [Find]           │  (Back hidden: needs JS)
└──────────────────────────────────────┘
```

## W11 Offline

```
│ ┌ The phones are down tonight. I can still check the shelves I remember. ┐
│ (scene normal; jar shows only your own letters; noticeboard closed)
```

## W12 FrontDesk (homepage)

```
┌──────────────────────────────────────────────┐
│ (small Mothball mark) Bureau of Lost Pages    │
│ We find what the internet misplaced.          │
│ Try getting lost:                             │
│  /prcing  /abuot  /cost  /कीमत  /asdfghjk     │
│  /wp-admin                                     │
│ Departments: About · Pricing · Claims · Blog  │
│ Repo · Made in 24 hours for haX.baby          │
└──────────────────────────────────────────────┘
```

---

## Sketch checklist for Person A (paper, before kickoff)

- [ ] Mothball in 6 expressions, thumbnail size (the face must read at 200 px)
- [ ] The office from W1 in 3 compositions; pick the one where the bell is easiest to find
- [ ] The ticket at real size on paper; check it reads in 2 seconds
- [ ] The mobile crop (W9): what can you drop from the scene?
