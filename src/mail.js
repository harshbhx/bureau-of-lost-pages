// Letters by real email. Cloudflare Email Routing sends mail for the Bureau's address to this
// Worker; Mothball reads the lost address from the subject, runs the same guesser as the page,
// and writes back with a returned letter. The sender's address is never stored or logged.

import { guess } from '../public/assets/js/guesser.js';
import { seedFrom } from '../public/assets/js/seed.js';

export const DEFAULT_SITE = 'https://bureau-of-lost-pages.creharsh.workers.dev';
const MAX_RAW = 200_000;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** "Re: https://site/prcing" → "/prcing"; "pricing page" → "/pricing-page". */
export function addressFromSubject(subject) {
  let s = String(subject || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/^\s*((re|fwd?|aw|wg)\s*:\s*)+/i, '').trim();
  const link = s.match(/https?:\/\/\S+/i);
  if (link) {
    try {
      s = new URL(link[0]).pathname;
    } catch {
      s = '/';
    }
  } else {
    const path = s.match(/\/\S*/);
    s = path ? path[0] : `/${s.split(/\s+/).filter(Boolean).join('-')}`;
  }
  return s.slice(0, 120) || '/';
}

export function siteUrl(env = {}) {
  return /^https:\/\/[a-z0-9.-]+\/?$/i.test(env.SITE_URL || '') ? env.SITE_URL.replace(/\/$/, '') : DEFAULT_SITE;
}

/** The returned letter, as plain text and simple HTML. Pure, so Node can test it. */
export function composeReply({ subject, address, g, site, date = new Date() }) {
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
  const no = `404-${seedFrom(g.input || address).letterNo}`;
  const lines = ['Dear sender,', '', `Your letter to ${address} came back to the Bureau of Lost Pages: there is no page at that address.`, ''];
  const links = [];
  if (g.status === 'found' && g.best) {
    const p = g.best;
    lines.push(`Mothball, our postal moth, found where it went astray. It should say ${p.path}.`, '', `The page that moved left you a note: "${p.blurb.en}" — ${p.title.en}`, '', `Deliver it here: ${site}${p.path}`);
    links.push([p.title.en, `${site}${p.path}`]);
  } else if (g.status === 'maybe' && g.candidates.length) {
    lines.push('Mothball found pigeonholes with a similar name:', ...g.candidates.map((p) => `  - ${p.title.en}: ${site}${p.path}`));
    g.candidates.forEach((p) => links.push([p.title.en, `${site}${p.path}`]));
  } else {
    lines.push(`There is no forwarding address for this one. The way home: ${site}/`);
    links.push(['The front counter', `${site}/`]);
  }
  lines.push('', `Or come to the counter and fix it by hand: ${site}${encodeURI(address).replace(/%25/g, '%')}`, '', `Postmarked ${day} · Letter No. ${no}`, '— Mothball, postal moth (night shift and day shift)', '', 'P.S. A small program wrote this reply, not a person. Your email address is not kept.');
  const text = lines.join('\n');
  const html = `<div style="font:16px/1.5 Georgia,serif;color:#36323f;background:#fff3c4;padding:20px;border:3px solid #b5122e;border-radius:12px;max-width:560px">${lines
    .map((l) => (l ? `<p style="margin:0 0 6px">${esc(l)}</p>` : '<br>'))
    .join('')}<p style="margin:12px 0 0">${links.map(([t, u]) => `<a href="${esc(u)}" style="color:#b5122e;font-weight:bold">${esc(t)}</a>`).join(' · ')}</p></div>`;
  return { subject: `Returned to sender: ${String(subject || address).slice(0, 80)}`, text, html, status: g.status };
}

async function limited(env, from) {
  if (!env.SHELF_LIMITER) return false;
  const bytes = new TextEncoder().encode(`${String(from).toLowerCase()}|mail|bolp`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const key = [...new Uint8Array(digest).slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const { success } = await env.SHELF_LIMITER.limit({ key });
  return !success;
}

/** The ledger comes from the Worker (JSON imports differ between Wrangler and Node). */
export async function handleMail(message, env, ctx, ledger) {
  if (message.rawSize > MAX_RAW) {
    message.setReject('The Bureau of Lost Pages only takes letters, not parcels.');
    return;
  }
  // Never answer other robots (auto-replies, mailing lists), so two machines can't write forever.
  const auto = (message.headers.get('auto-submitted') || 'no').toLowerCase();
  const precedence = (message.headers.get('precedence') || '').toLowerCase();
  if (auto !== 'no' || /bulk|list|junk/.test(precedence) || message.headers.has('list-id')) return;
  if (await limited(env, message.from)) return;

  const subject = message.headers.get('subject') || '';
  const address = addressFromSubject(subject);
  const g = guess(address, ledger);
  const reply = composeReply({ subject, address, g, site: siteUrl(env) });
  try {
    await message.reply({ from: message.to, subject: reply.subject, text: reply.text, html: reply.html });
  } catch {
    /* no valid DMARC on the incoming mail, or a reply already sent: nothing more to do */
  }
  if (env.LIVE) {
    const stub = env.LIVE.get(env.LIVE.idFromName('counter'));
    ctx.waitUntil(stub.arrive({ status: g.status === 'bot' ? 'none' : g.status, via: 'mail' }).catch(() => {}));
  }
}
