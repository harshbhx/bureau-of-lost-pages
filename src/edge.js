// Fills the post office on Cloudflare's edge before it reaches the browser.
// The Worker already sees every unknown path; here it runs the same guesser the browser uses and
// streams the answer into 404.html with HTMLRewriter, so the "Looking for X?" link, the address and
// the title are in the first byte (with JavaScript off too). The status stays 404.
// request.cf adds a postmark: the visitor's city and the Cloudflare data centre ("sorting office")
// that handled the request. It is shown only to that visitor and never stored or logged.

import ledger from '../public/data/ledger.json';
import { guess } from '../public/assets/js/guesser.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// A few Cloudflare data centres by their airport code, so the postmark can name a city.
const OFFICES = {
  BOM: 'Mumbai', DEL: 'Delhi', MAA: 'Chennai', BLR: 'Bengaluru', HYD: 'Hyderabad', CCU: 'Kolkata', AMD: 'Ahmedabad',
  NAG: 'Nagpur', PAT: 'Patna', COK: 'Kochi', KNU: 'Kanpur', IXC: 'Chandigarh', BBI: 'Bhubaneswar', SIN: 'Singapore',
  DXB: 'Dubai', LHR: 'London', AMS: 'Amsterdam', FRA: 'Frankfurt', CDG: 'Paris', MAD: 'Madrid', BCN: 'Barcelona',
  IAD: 'Ashburn', EWR: 'Newark', ORD: 'Chicago', DFW: 'Dallas', SJC: 'San Jose', LAX: 'Los Angeles', SEA: 'Seattle',
  MEX: 'Mexico City', GRU: 'São Paulo', EZE: 'Buenos Aires', BOG: 'Bogotá', SCL: 'Santiago', LIM: 'Lima',
  NRT: 'Tokyo', HKG: 'Hong Kong', ICN: 'Seoul', SYD: 'Sydney', JNB: 'Johannesburg', CMB: 'Colombo', KTM: 'Kathmandu', DAC: 'Dhaka',
};

/** Only plain letters reach the page: no markup, no surprises. */
export function postmarkFrom(cf = {}) {
  const city = String(cf.city || '').replace(/[^\p{L}\p{M} .'-]/gu, '').trim().slice(0, 40);
  const country = /^[A-Z]{2}$/.test(cf.country || '') ? cf.country : '';
  const colo = /^[A-Z]{3}$/.test(cf.colo || '') ? cf.colo : '';
  return { city, country, colo, office: OFFICES[colo] || '' };
}

const title = (p) => p.title.en;

/** Rewrite a 404.html response for this request. */
export function fillCounter(response, request) {
  const url = new URL(request.url);
  const g = guess(url.pathname + url.search, ledger);
  const pm = postmarkFrom(request.cf);
  const shown = g.input && g.input !== '/' ? g.input : '/';

  let quick = '';
  if (g.status === 'found' && g.best) {
    quick = `<span>Looking for ${esc(title(g.best))}?</span> <a href="${esc(g.best.path)}">Go to ${esc(g.best.path)}</a>`;
  } else if (g.status === 'maybe' && g.candidates.length) {
    quick = `<span>Maybe you meant:</span> ${g.candidates.map((p) => `<a href="${esc(p.path)}">${esc(title(p))}</a>`).join(' ')}`;
  }

  const headers = new Headers(response.headers);
  headers.set('x-bolp-edge', g.status);
  headers.delete('content-length');
  headers.delete('etag'); // the body now differs per address
  headers.set('cache-control', 'no-store');

  return new HTMLRewriter()
    .on('title', { element: (el) => el.setInnerContent(`404 · ${shown.slice(0, 60)} — Bureau of Lost Pages`) })
    .on('#quick', {
      element(el) {
        if (!quick) return;
        el.removeAttribute('hidden');
        el.setInnerContent(quick, { html: true });
      },
    })
    .on('.address__text', { element: (el) => el.setInnerContent(shown.slice(0, 121)) })
    .on('#route', {
      element(el) {
        if (pm.city) el.setAttribute('data-city', pm.city);
        if (pm.country) el.setAttribute('data-country', pm.country);
        if (pm.colo) el.setAttribute('data-colo', pm.colo);
        if (pm.office) el.setAttribute('data-office', pm.office);
      },
    })
    .on('meta[property="og:image"], meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute('content', new URL('/assets/img/og.png', url).href);
      },
    })
    .transform(new Response(response.body, { status: response.status, statusText: response.statusText, headers }));
}

/** Real pages get absolute share-card URLs (scrapers ignore relative ones). */
export function absoluteCard(response, request) {
  const url = new URL(request.url);
  return new HTMLRewriter()
    .on('meta[property="og:image"], meta[name="twitter:image"]', {
      element: (el) => el.setAttribute('content', new URL('/assets/img/og.png', url).href),
    })
    .on('meta[property="og:url"]', { element: (el) => el.setAttribute('content', url.origin + url.pathname) })
    .transform(response);
}
