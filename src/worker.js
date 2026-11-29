// Worker entry: serves the static post office, fills pages on the edge, runs the JSON API,
// answers letters that arrive by email, and tidies up every night.
// run_worker_first sends every page through here (static files under /assets and /data skip it).
// Every non-API path goes to the asset binding, so unknown paths get 404.html with status 404.
// /404 and /404.html are rerouted because that file exists and would otherwise answer 200.

import ledger from '../public/data/ledger.json';
import { guess } from '../public/assets/js/guesser.js';
import { handleApi, prune, engineData } from './api.js';
import { fillCounter, absoluteCard, postmarkFrom, fillMuseum, fillEngine } from './edge.js';
import { exhibitFrom, recordExhibit, getMuseum } from './museum.js';
import { isNavigation } from './wall.js';
import { handleMail } from './mail.js';

export { LiveCounter } from './live.js';

const isHtml = (res) => (res.headers.get('content-type') || '').includes('text/html');

/** A real person landed on a 404: drop their letter on the sorting wall and, if it was a near miss, hang it in the museum. */
async function recordVisit(env, g, pm) {
  const jobs = [];
  if (env.LIVE) {
    const status = g.status === 'found' || g.status === 'maybe' ? g.status : 'none';
    jobs.push(env.LIVE.get(env.LIVE.idFromName('counter')).arrive({ country: pm.country, office: pm.office || pm.colo, status, via: 'web' }));
  }
  const ex = exhibitFrom(g);
  if (ex) jobs.push(recordExhibit(env, ex, pm.office || pm.colo));
  await Promise.allSettled(jobs);
}

async function servePage(request, env, ctx) {
  const url = new URL(request.url);
  const target = url.pathname === '/404' || url.pathname === '/404.html'
    // Ask the asset layer for a path that can never exist, so it applies 404-page handling.
    ? new Request(new URL('/__not_a_page__', url), request)
    : request;
  const res = await env.ASSETS.fetch(target);
  if (request.method !== 'GET' || !isHtml(res)) return res;

  if (res.status === 404) {
    try {
      const g = guess(url.pathname + url.search, ledger);
      const pm = postmarkFrom(request.cf);
      if (isNavigation(request) && g.status !== 'bot') ctx.waitUntil(recordVisit(env, g, pm).catch(() => {}));
      return fillCounter(res, request, { g, pm, mail: env.MAIL_ADDRESS || '' });
    } catch {
      return env.ASSETS.fetch(target); // never let the edge fill cost anyone the page
    }
  }
  if (res.status !== 200) return res;
  const page = url.pathname.replace(/\/$/, '');
  try {
    if (page === '/dead-letters') return fillMuseum(res, request, await getMuseum(env));
    if (page === '/engine-room') return fillEngine(res, request, await engineData(env));
  } catch {
    return env.ASSETS.fetch(request); // the plain page still says what the room is for
  }
  return absoluteCard(new HTMLRewriter(), request).transform(res);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return handleApi(request, env, ctx);
    return servePage(request, env, ctx);
  },

  // Letters by email (Cloudflare Email Routing → this Worker): Mothball writes back.
  async email(message, env, ctx) {
    await handleMail(message, env, ctx, ledger);
  },

  // 00:17 UTC every night: forget hidden postcards after a week, jar nights after two months.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(prune(env));
  },
};
