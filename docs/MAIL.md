# Letters by email

Mothball answers real email. Send the Bureau's address a lost address as the subject (`/prcing`, or a whole link) and a returned letter comes back: where the page went, a forwarding link, a letter number and a postmark.

## How it works

1. Cloudflare **Email Routing** receives mail for an address on a domain in the same Cloudflare account and sends it to the Worker `bureau-of-lost-pages`.
2. The Worker's `email()` handler (`src/mail.js`) reads the subject, runs the same guesser as the 404 page and replies with `message.reply()`.
3. The arrival drops an envelope (with a little red stamp) onto the sorting wall for everyone at the counter.

It never answers auto-replies or mailing lists, rejects anything over 200 KB, is rate-limited per sender (salted hash, `SHELF_LIMITER`), and stores no addresses. Cloudflare only allows a reply when the incoming mail passes DMARC, which ordinary Gmail/Outlook mail does.

## Turn it on (about five minutes)

1. Put a domain on Cloudflare (for example `harshbhx.cv`) and wait until it is **Active**.
2. Dashboard → the domain → **Email** → **Email Routing** → enable it (Cloudflare adds the MX and SPF records).
3. **Routing rules** → **Custom address** `lost@<domain>` → action **Send to a Worker** → `bureau-of-lost-pages`.
4. In `wrangler.toml` set `MAIL_ADDRESS = "lost@<domain>"` and deploy. The 404 page then shows *Rather write? Email lost@<domain>…*, and the engine room shows the address.
5. Test: email `lost@<domain>` with subject `/prcing`. The reply should arrive within a minute.

Local test without a domain:

```bash
npm run dev
curl -X POST 'http://localhost:8787/cdn-cgi/handler/email?from=you@example.com&to=lost@example.com' \
  --data-binary $'From: you@example.com\r\nTo: lost@example.com\r\nSubject: /prcing\r\nMessage-ID: <1@example.com>\r\n\r\nhello\r\n'
# Wrangler prints the path of the reply it would have sent (.eml).
```
