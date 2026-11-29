// JSON API for the shared layer (Dead Letter Jar, postcards).
// Endpoints are added in their own change; until then every /api/* path is a JSON 404.

export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'x-content-type-options': 'nosniff',
      'cache-control': 'no-store',
      ...extra,
    },
  });
}

export async function handleApi(request) {
  const { pathname } = new URL(request.url);
  return json({ error: 'not found', path: pathname }, 404);
}
