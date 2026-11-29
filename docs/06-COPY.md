# 06-COPY.md — Mothball's voice and lines

> These are **direction and samples**, written before kickoff as planning. Final lines are written (or rewritten) **inside the 24-hour window**. Hindi lines are checked by Harsh before shipping; Spanish lines by a fluent speaker if possible, otherwise kept short and literal.

---

## 1. Character bible: Mothball

| | |
|---|---|
| Who | Night-shift clerk at the Bureau of Lost Pages. A moth. Has worked here "since the first broken link." |
| Look | Pale, fluffy, big eyes, feathery antennae, green clerk's visor, pencil behind one antenna |
| Wants | To return every lost thing to its owner. To be trusted. A slightly brighter lamp. |
| Fears | Being accused of **eating** the pages. (He has, once. It was a very small page. He doesn't talk about it.) |
| Habits | Speaks like a polite government clerk ("Item handed in", "filed under", "for your records"). Stamps things with great seriousness. Drifts toward any light, including your cursor, then apologises. |
| Humour | Dry, formal, small panic underneath. Never mean to the visitor. Never sarcastic about the user's mistake — the user is a customer, not a fool. |
| Catchphrases (use sparingly) | "Let's have a look." · "For your records." · "I definitely didn't eat it." · "Mind the lamp." |

### Voice rules

1. **Lines are short.** ≤ 120 characters spoken; ticket notes ≤ 70 characters.
2. **Helpful first, joke second.** Every result line states the outcome in its first clause.
3. **Plain words.** No technical jargon except "404" once on the sign. Say "address", not "URL", in body copy (the tag can show the path).
4. **Never blame.** "You dropped an *i*" (a thing that happens), never "you misspelled".
5. **The moth logic stays consistent:** light, paper, shelves, stamps, eating worries, night shift.
6. **No invented facts about real sites or people.**
7. **One emoji maximum on the whole page** (none in spoken lines).

---

## 2. Fixed UI strings (EN / HI / ES)

| Key | EN | HI | ES |
|---|---|---|---|
| `sign.title` | 404 — This page isn't here. | 404 — यह पेज यहाँ नहीं है। | 404 — Esta página no está aquí. |
| `sign.body` | It may have moved, or the address has a typo. Ring the bell and the clerk will look for it. | हो सकता है यह कहीं और चला गया हो, या पते में कोई गलती हो। घंटी बजाइए, क्लर्क ढूँढ देगा। | Puede que se haya movido, o que la dirección tenga un error. Toca el timbre y el empleado la buscará. |
| `bell.card` | Ring for service | सेवा के लिए घंटी बजाएँ | Toque para ser atendido |
| `bell.aria` | Ring the bell for the clerk | क्लर्क के लिए घंटी बजाएँ | Tocar el timbre para llamar al empleado |
| `bell.again` | Ring again? | फिर से बजाएँ? | ¿Tocar otra vez? |
| `nav.home` | Home | होम | Inicio |
| `nav.back` | Back | वापस | Atrás |
| `nav.frontdesk` | Front desk | फ्रंट डेस्क | Recepción |
| `nav.searchLabel` | Search the Bureau | ब्यूरो में खोजें | Buscar en la Oficina |
| `nav.find` | Find | खोजें | Buscar |
| `skip` | Skip to ways out | बाहर जाने के रास्तों पर जाएँ | Saltar a las salidas |
| `ctl.soundOn` / `ctl.soundOff` | Sound on / Sound off | आवाज़ चालू / बंद | Sonido sí / Sonido no |
| `ctl.voiceOn` / `ctl.voiceOff` | Voice on / Voice off | बोली चालू / बंद | Voz sí / Voz no |
| `ticket.org` | BUREAU OF LOST PAGES | खोए पन्नों का ब्यूरो | OFICINA DE PÁGINAS PERDIDAS |
| `ticket.item` | ITEM HANDED IN | जमा किया गया सामान | OBJETO ENTREGADO |
| `ticket.filed` | FILED UNDER | किस खाने में मिला | ARCHIVADO EN |
| `ticket.note` | CLERK'S NOTE | क्लर्क की टिप्पणी | NOTA DEL EMPLEADO |
| `ticket.go` | Take me there → | मुझे वहाँ ले चलो → | Llévame allí → |
| `ticket.notThis` | Not this one | यह नहीं | No es esta |
| `ticket.stub` | Keep this stub. The Bureau never closes. | यह पर्ची संभालकर रखें। ब्यूरो कभी बंद नहीं होता। | Guarda este resguardo. La Oficina nunca cierra. |
| `stamp.found` | RECOVERED | मिल गया | RECUPERADO |
| `stamp.maybe` | POSSIBLY YOURS | शायद आपका | QUIZÁS TUYO |
| `stamp.none` | NOT ON FILE | रिकॉर्ड में नहीं | NO ARCHIVADO |
| `note.label` | A note for the next lost visitor | अगले भटके हुए मेहमान के लिए एक संदेश | Una nota para el próximo visitante perdido |
| `note.pin` | Pin it | लगा दें | Clavarla |
| `quick.link` | Looking for {title}? → | क्या आप {title} ढूँढ रहे हैं? → | ¿Buscabas {title}? → |
| `tiles.put` | Put the letter {ch} back | अक्षर {ch} वापस रखें | Devolver la letra {ch} |
| `tiles.remove` | Remove the extra {ch} | फालतू {ch} हटाएँ | Quitar la {ch} de más |
| `tiles.swap` | Swap {a} and {b} | {a} और {b} की जगह बदलें | Cambiar {a} y {b} de sitio |
| `tiles.all` | Fix it all | सब ठीक करें | Arreglarlo todo |
| `jar.line` | Tonight the internet dropped {n} letters. Most dropped: {ch}. | आज रात इंटरनेट से {n} अक्षर गिरे। सबसे ज़्यादा: {ch}। | Esta noche internet perdió {n} letras. La que más: {ch}. |
| `nb.title` | Notes for the next lost visitor | अगले भटके मेहमान के लिए संदेश | Notas para el próximo visitante perdido |
| `voice.unavailable` | Mothball's voice doesn't speak this language on your device — reading only. | आपके डिवाइस पर इस भाषा की आवाज़ नहीं है — सिर्फ़ पढ़कर। | La voz de Mothball no habla este idioma en tu dispositivo: solo lectura. |

---

## 3. State lines (EN, with variants by mood)

`{path}` = display path, `{title}` = matched page title, `{n}` = count.

### 3.1 Asleep (text only, shown before the bell; not spoken)
- "Zzz… (the clerk is asleep. The bell usually works.)"

### 3.2 Waking (on ring)
- sleepy: "Mm? Oh! A customer. Sorry — night shift."
- fussy: "Yes, yes, I'm awake. I was *filing*. With my eyes closed."
- cheerful: "Ah, a visitor! Lovely. Mind the lamp."
- poetic: "A bell in the dark. Someone has lost something."

### 3.3 Reading the tag (spoken)
- "Item handed in: {path}. Let's have a look."
- "{path}… I'll check the shelves."
- Returning, visit 2: "Back again? Things do get lost in pairs. Now — {path}."
- Returning, visit 3+: "Ah, my regular. I've started a shelf for you. Today it's {path}."  (private Regulars' shelf, this device only)

### 3.4 Searching (text only, during flight)
- "Checking under P… under Q… why is there a sock under Q?"
- "One moment. The shelves are tall and I am small."

### 3.5 Result — found (by explanation kind)

| Kind | Spoken line | Ticket note |
|---|---|---|
| `dropped` | "Found it! You dropped an \"{char}\" — I kept it safe." | You dropped an "{char}". I kept it safe. |
| `extra` | "Found it. There was an extra \"{char}\" — I've put it in the spare-letters jar." | An extra "{char}" crept in. Removed for your records. |
| `swapped` | "Found it! Your \"{a}\" and \"{b}\" swapped seats. Happens on the night bus." | "{a}" and "{b}" swapped places. |
| `wrong` | "Found it. You wrote \"{typed}\" where a \"{meant}\" lives." | "{typed}" should be "{meant}". |
| `several` | "Found it — a few letters wandered off, but it's definitely {title}." | {n} letters had wandered. Recovered. |
| `alias` | "We file \"{word}\" under {title}. Here you are." | Filed under {title}, not "{word}". |
| `extraSegment` | "The page is {title}. The \"{extra}\" bit isn't on file — maybe it never was." | The page exists; "{extra}" does not. |
| `ext` | "Found it. We don't use \"{ext}\" endings here — just the plain address." | No "{ext}" needed. |
| `case` | "Found it. No need to shout — lowercase works fine here." | Capital letters not required. |

### 3.6 Result — maybe
- "It could be one of these. I'm a moth, not a mind reader."
- "Possibly yours — pick the one that looks familiar."

### 3.7 Result — none
- "Not on my shelves… and I definitely didn't eat it." *(checks mouth)*
- "Nothing filed under {path}. I looked twice. Once with the lamp on."
- "I've never seen this one. Here's the front door, and the search box — they're very reliable."

### 3.8 Special inputs
- `bot` (wp-admin, .env…): "We don't keep those here. Nobody keeps those here. Shoo."
- `emoji`: "A little picture? Lovely. Not a page, though."
- very long path: "That's a long address. I've read it twice and my antennae are tired."
- `/404` itself: "You came looking for the lost-and-found itself. Well — here we are."

### 3.9 After result
- Letters into the jar: "Into the jar it goes. Someone else might need an {ch}."
- Letter put back: "There. Good as new." · Extra plucked: "I'll keep this one. Nothing is thrown away here."
- Rate limited: "One at a time, please. I only have two hands. Well, six."
- Note pinned: "Pinned. Someone will need that."
- Note filtered: "I can't pin that one. The Bureau has standards. Small ones, but standards."
- Jar/noticeboard read-only: "The jar is being dusted. Look, don't touch."
- Jar/noticeboard offline: "The noticeboard is closed for the night, but your shelf is right here."
- Sound off: "…I'll be quiet." (text only)
- Language switch (HI): "ठीक है, अब हिंदी में।" · (ES): "Muy bien, ahora en español."

### 3.10 Offline
- "The phones are down tonight. I can still check the shelves I remember."

### 3.11 Secret back room
- Entry: "Four, nothing, four. You know the code. Come in — mind the cobwebs."
- Card intro: "The Archive of Pages That Never Existed. Every one was almost real."
- Exit: "Back to the front desk. Don't tell the day shift."

**Generated card pattern** (seeded from slug tokens; 5 cards):
- Title: `The {Token} {Noun}` — nouns: Annex, Department, Ledger, Wing, Gazette, Registry, Bureau, Almanac, Index, Committee.
- History templates:
  - "Planned in {year}. Cancelled when someone lost the plans."
  - "Existed for eleven minutes in {year}. Nobody visited."
  - "Was going to be a page about {token}. Became a page about lunch."
  - "Still under construction. The builders were also moths."
- `{year}` from seeded range 1994–2025.

---

## 4. HI / ES core spoken lines (samples)

| Key | HI | ES |
|---|---|---|
| reading | जमा किया गया सामान: {path}. देखते हैं… | Objeto entregado: {path}. Vamos a ver… |
| found.dropped | मिल गया! आपसे एक "{char}" गिर गया था — मैंने संभालकर रखा। | ¡Aquí está! Se te cayó una "{char}". La guardé. |
| found.swapped | मिल गया! "{a}" और "{b}" ने जगह बदल ली थी। | ¡Aquí está! La "{a}" y la "{b}" cambiaron de asiento. |
| found.alias | "{word}" हम {title} में रखते हैं। लीजिए। | "{word}" lo archivamos en {title}. Aquí tienes. |
| maybe | इनमें से कोई एक हो सकता है। मैं पतंगा हूँ, ज्योतिषी नहीं। | Puede ser una de estas. Soy una polilla, no un adivino. |
| none | मेरी अलमारियों में नहीं है… और मैंने इसे खाया नहीं, सच में। | No está en mis estantes… y no me la comí, de verdad. |
| return2 | फिर से आ गए? चीज़ें अक्सर जोड़ी में खोती हैं। | ¿Otra vez por aquí? Las cosas se pierden de dos en dos. |
| mute | …मैं चुप रहूँगा। | …Me quedo callado. |
| offline | आज फ़ोन बंद हैं, पर जो अलमारियाँ याद हैं, वो देख सकता हूँ। | Esta noche no hay línea, pero reviso los estantes que recuerdo. |

Notes:
- "पतंगा" = moth (Hindi); "polilla" = moth (Spanish). Mothball keeps his English name in every language.
- Keep stamps short in HI/ES; check they fit the stamp box.
- No regional in-jokes in any language.

---

## 5. Sign & page metadata

- `<title>`: "404 · Not on file — Bureau of Lost Pages"
- Meta description: "This page isn't here. Ring the bell — the night clerk will find what you meant."
- Homepage hero: "The Bureau of Lost Pages. We find what the internet misplaced." Below: "Try getting lost:" + the demo broken links.

---

## 6. README tone (judge-facing)

First line of the repo README: "**A 404 page that is a lost-property office.** Ring the bell; Mothball, the night clerk, finds the page you meant — or admits it isn't here." Then: live link, one broken link, 3-line how-to-run, the story, AI disclosure. Keep it under one screen before the details.
