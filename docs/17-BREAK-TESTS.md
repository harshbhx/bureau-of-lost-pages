# 17-BREAK-TESTS.md — try to break it like a judge

The organisers say judges "will open, test, and try to break every eligible entry." Run this whole list at **G4** (11:17) and again at **15:30**. Every row needs a ✅ before the final submit.

| # | Attack | How | Expected |
|---|---|---|---|
| 1 | Plain nonsense | `/asdfghjk` | Office, 404, honest "not on file" |
| 2 | The 404 page by name | `/404`, `/404.html` | Office with **404** (not 200) — see 14 §B.8 |
| 3 | Deep path | `/a/b/c/d/e/f/g` | Office, 404, assets load (absolute paths) |
| 4 | Trailing junk | `/pricing/.`, `/pricing//`, `/pricing/?` | Real page or office; never a blank page |
| 5 | Case | `/PRICING` | 404 from the server (case-sensitive), ticket explains capitals |
| 6 | Extensions | `/pricing.php`, `/index.php`, `/about.aspx` | Ticket explains the ending |
| 7 | Query and hash | `/prcing?utm_source=x#top` | Same ticket as `/prcing`; query never shown or stored |
| 8 | Encoded / malformed | `/%E0%A4`, `/%%%`, `/%00` | No JS error; office shows |
| 9 | Unicode | `/कीमत`, `/precios`, `/こんにちは` | HI/ES → Pricing; Japanese → honest none; tag renders |
| 10 | Emoji | `/🙂`, `/🙂🙂🙂` | Emoji line; no crash |
| 11 | Very long | 2,000-character path | Tag truncates; guesser < 5 ms; nothing overflows |
| 12 | Bot paths | `/wp-admin`, `/.env`, `/.git/config`, `/phpmyadmin` | Bot line; **not** counted in the jar |
| 13 | XSS in path | `/<script>alert(1)</script>`, `/"><img src=x onerror=alert(1)>` | Shown as text; nothing executes |
| 14 | XSS in note | Note `<b>hi</b><script>…` | Shown as text or filtered; nothing executes |
| 15 | Note spam | Pin 20 notes in a minute | 429 handled with Mothball's line |
| 16 | Rude note | A slur or a URL | Blocked with the polite line |
| 17 | Missing asset | `/assets/js/nope.js` | 404 (no page breakage) |
| 18 | API probing | `/api`, `/api/nope`, `POST /api/jar` and `POST /api/notes` with junk JSON | JSON 404 / 422; never a 500 |
| 19 | HEAD and curl | `curl -I`, `curl -s -o /dev/null -w "%{http_code}"` on `/nope` | 404 both |
| 20 | Navigation header | `curl -H "Sec-Fetch-Mode: navigate"` on `/nope` | 404, body is the office |
| 21 | JS disabled | Browser setting | Sign, escape bar, sitemap list |
| 22 | Keyboard only | Tab through everything | Logical order, visible focus, no traps |
| 23 | Screen reader | NVDA/VoiceOver on `/prcing` | Hears the h1, the bell button, the result once |
| 24 | Reduced motion | OS setting on | Static, lit, still charming |
| 25 | Zoom 200% | Ctrl/Cmd + | No horizontal scroll; escape bar usable |
| 26 | Tiny phone | 320 px wide | Nothing cut off |
| 27 | Rapid bell | Click the bell 30 times fast | No stacked sounds/speech; no broken state; secret only on 4·0·4 |
| 28 | Language spam | Switch EN/HI/ES 10 times during the search animation | Consistent language; no mixed ticket |
| 29 | Back button | Open `/nope` in a new tab | "Front desk" instead of a dead Back |
| 30 | Offline | DevTools offline, reload `/nope` | Office from cache with the offline line |
| 31 | Slow network | DevTools "Slow 4G", cache off | Readable in ~2 s; no layout jump |
| 32 | Third visit | Reload 3 times | Regulars' shelf; quick path (no long wake-up) |
| 33 | Private window | Incognito / Safari private | Works; memory may reset; no errors |
| 34 | Console | All of the above | Zero errors, zero warnings |
| 35 | Live link after deadline | Check the URL again Monday night and the next week | Still up (results come in December) |
