// Worker entry: serves the static post office, fills the 404 page on the edge and runs the JSON API.
// run_worker_first sends every page through here (static files under /assets and /data skip it).
// Every non-API path goes to the asset binding, so unknown paths get 404.html with status 404.
// /404 and /404.html are rerouted because that file exists and would otherwise answer 200.

import { handleApi, prune } from './api.js';
import { fillCounter, absoluteCard } from './edge.js';

export { LiveCounter } from './live.js';

const isHtml = (res) => (res.headers.get('content-type') || '').includes('text/html');

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, ctx);
    }
    const target = url.pathname === '/404' || url.pathname === '/404.html'
      // Ask the asset layer for a path that can never exist, so it applies 404-page handling.
      ? new Request(new URL('/__not_a_page__', url), request)
      : request;
    const res = await env.ASSETS.fetch(target);
    if (request.method !== 'GET' || !isHtml(res)) return res;
    if (res.status === 404) {
      try {
        return fillCounter(res, request);
      } catch {
        return env.ASSETS.fetch(target); // never let the edge fill cost anyone the page
      }
    }
    if (res.status === 200) return absoluteCard(res, request);
    return res;
  },


  // 00:17 UTC every night: forget hidden postcards after a week and jar nights after two months.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(prune(env));
  },
};
