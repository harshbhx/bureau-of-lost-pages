// Worker entry: serves the static post office and a tiny JSON API.
// Every non-API path goes to the asset binding, so unknown paths get 404.html with status 404.
// /404 and /404.html are rerouted because that file exists and would otherwise answer 200.

import { handleApi } from './api.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, ctx);
    }
    if (url.pathname === '/404' || url.pathname === '/404.html') {
      // Ask the asset layer for a path that can never exist, so it applies 404-page handling.
      return env.ASSETS.fetch(new Request(new URL('/__not_a_page__', url), request));
    }
    return env.ASSETS.fetch(request);
  },
};
