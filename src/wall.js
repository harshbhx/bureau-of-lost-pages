// The sorting wall's rules, kept free of Cloudflare imports so Node can test them.
// An arrival is one returned letter: which country it came from and which Cloudflare office
// sorted it. Never the address, never the city, never a time finer than "just now".

const STATUSES = new Set(['found', 'maybe', 'none']);

/** Only these fields, in these shapes, ever reach other visitors. */
export function cleanArrival(a = {}) {
  return {
    country: /^[A-Z]{2}$/.test(a.country || '') ? a.country : '',
    office: String(a.office || '').replace(/[^\p{L}\p{M} .'-]/gu, '').trim().slice(0, 30),
    status: STATUSES.has(a.status) ? a.status : 'none',
    via: a.via === 'mail' ? 'mail' : 'web',
    at: Date.now(),
  };
}

/** A person in a browser opening the page, not a crawler, a prefetch or curl. */
export function isNavigation(request) {
  const h = request.headers;
  if (request.method !== 'GET') return false;
  if (h.get('sec-fetch-mode') !== 'navigate' || h.get('sec-fetch-dest') !== 'document') return false;
  // Speculative prerenders and prefetches are not visits.
  const purpose = `${h.get('sec-purpose') || ''} ${h.get('purpose') || ''}`;
  return !/prefetch|prerender/i.test(purpose);
}
