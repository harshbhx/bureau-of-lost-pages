// Fills the post office on Cloudflare's edge before it reaches the browser.
// The Worker already sees every unknown path; here it runs the same guesser the browser uses and
// streams the answer into 404.html with HTMLRewriter, so the "Looking for X?" link, the address,
// the postmark and the title are in the first byte (with JavaScript off too). The status stays 404.
// request.cf adds a postmark: the visitor's city and the Cloudflare data centre ("sorting office")
// that handled the request. It is shown only to that visitor and never stored or logged.
// The museum and engine-room pages are filled here too, from D1 and the live counter.

import { STRINGS } from '../public/assets/js/strings.js';
import { seedFrom } from '../public/assets/js/seed.js';
import { placard } from './museum.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const en = (key, vars = {}) => STRINGS.en[key].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

// A few Cloudflare data centres by their airport code, so the postmark can name a city.
const OFFICES = {
  BOM: 'Mumbai', DEL: 'Delhi', MAA: 'Chennai', BLR: 'Bengaluru', HYD: 'Hyderabad', CCU: 'Kolkata', AMD: 'Ahmedabad',
  NAG: 'Nagpur', PAT: 'Patna', COK: 'Kochi', KNU: 'Kanpur', IXC: 'Chandigarh', BBI: 'Bhubaneswar', SIN: 'Singapore',
  DXB: 'Dubai', LHR: 'London', AMS: 'Amsterdam', FRA: 'Frankfurt', CDG: 'Paris', MAD: 'Madrid', BCN: 'Barcelona',
  IAD: 'Ashburn', EWR: 'Newark', ORD: 'Chicago', DFW: 'Dallas', SJC: 'San Jose', LAX: 'Los Angeles', SEA: 'Seattle',
  MEX: 'Mexico City', GRU: 'São Paulo', EZE: 'Buenos Aires', BOG: 'Bogotá', SCL: 'Santiago', LIM: 'Lima',
  NRT: 'Tokyo', HKG: 'Hong Kong', ICN: 'Seoul', SYD: 'Sydney', JNB: 'Johannesburg', CMB: 'Colombo', KTM: 'Kathmandu', DAC: 'Dhaka',
  ATL: 'Atlanta', MIA: 'Miami', YYZ: 'Toronto', WAW: 'Warsaw', MXP: 'Milan', ARN: 'Stockholm', DOH: 'Doha', KUL: 'Kuala Lumpur',
};

/** Only plain letters reach the page: no markup, no surprises. */
export function postmarkFrom(cf = {}) {
  const city = String(cf.city || '').replace(/[^\p{L}\p{M} .'-]/gu, '').trim().slice(0, 40);
  const country = /^[A-Z]{2}$/.test(cf.country || '') ? cf.country : '';
  const colo = /^[A-Z]{3}$/.test(cf.colo || '') ? cf.colo : '';
  return { city, country, colo, office: OFFICES[colo] || '' };
}

export function routeLine({ city, office, colo }) {
  if (city && office) return en('letter.routeFull', { city, office, colo });
  if (city) return en('letter.routeCity', { city });
  if (office) return en('letter.routeOffice', { office, colo });
  if (colo) return en('letter.routeColo', { colo });
  return '';
}

const dayStamp = (d = new Date()) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d).toUpperCase();

const title = (p) => p.title.en;

function noStore(response) {
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag'); // the body now differs per request
  headers.set('cache-control', 'no-store');
  return headers;
}

/** Rewrite a 404.html response for this request. */
export function fillCounter(response, request, { g, pm, mail = '' }) {
  const url = new URL(request.url);
  const shown = g.input && g.input !== '/' ? g.input : '/';

  let quick = '';
  if (g.status === 'found' && g.best) {
    quick = `<span>Looking for ${esc(title(g.best))}?</span> <a href="${esc(g.best.path)}">Go to ${esc(g.best.path)}</a>`;
  } else if (g.status === 'maybe' && g.candidates.length) {
    quick = `<span>Maybe you meant:</span> ${g.candidates.map((p) => `<a href="${esc(p.path)}">${esc(title(p))}</a>`).join(' ')}`;
  }
  const route = routeLine(pm);
  const mailAddress = /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(mail) ? mail.toLowerCase() : '';

  const headers = noStore(response);
  headers.set('x-bolp-edge', g.status);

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
        if (route) {
          el.removeAttribute('hidden');
          el.setInnerContent(route);
        }
      },
    })
    .on('#letter-no', { element: (el) => el.setInnerContent(en('letter.no', { no: `404-${seedFrom(g.input).letterNo}` })) })
    .on('#postmark-date', { element: (el) => el.setInnerContent(dayStamp()) })
    .on('#pm-date', { element: (el) => el.setInnerContent(dayStamp()) })
    .on('#pm-office', { element: (el) => el.setInnerContent((pm.office || pm.colo || 'Lost Pages').toUpperCase()) })
    .on('#mailslot', {
      element(el) {
        if (!mailAddress) return;
        el.setAttribute('data-address', mailAddress);
        el.removeAttribute('hidden');
      },
    })
    .on('#mailslot-link', {
      element(el) {
        if (!mailAddress) return;
        el.setAttribute('href', `mailto:${mailAddress}?subject=${encodeURIComponent(shown.slice(0, 80))}`);
        el.setInnerContent(mailAddress);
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
export function absoluteCard(rewriter, request) {
  const url = new URL(request.url);
  return rewriter
    .on('meta[property="og:image"], meta[name="twitter:image"]', {
      element: (el) => el.setAttribute('content', new URL('/assets/img/og.png', url).href),
    })
    .on('meta[property="og:url"]', { element: (el) => el.setAttribute('content', url.origin + url.pathname) });
}

const ago = (ms) => {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
};

/** The exhibits of the Dead Letter Office, as escaped HTML. */
export function exhibitsHtml(museum) {
  if (!museum.exhibits.length) {
    return '<li class="exhibit exhibit--empty"><p>The hall is empty tonight. Mistype an address on this site and your letter will hang here.</p></li>';
  }
  return museum.exhibits
    .map((x) => {
      const no = String(x.id).padStart(4, '0');
      return `<li class="exhibit exhibit--${esc(x.kind)}" id="exhibit-${x.id}">
        <p class="exhibit__no">Exhibit No. ${no}</p>
        <p class="exhibit__addr"><s>${esc(x.path)}</s></p>
        <p class="exhibit__note">${esc(placard(x))}</p>
        <p class="exhibit__to">Forwarded to <a href="${esc(x.target)}">${esc(x.target)}</a></p>
        <p class="exhibit__meta">Seen ${x.seen} ${x.seen === 1 ? 'time' : 'times'} · last ${esc(ago(x.last))}${x.office ? ` · first sorted in ${esc(x.office)}` : ''}</p>
      </li>`;
    })
    .join('\n');
}

export function fillMuseum(response, request, museum) {
  const rewriter = new HTMLRewriter()
    .on('#exhibits', { element: (el) => el.setInnerContent(exhibitsHtml(museum), { html: true }) })
    .on('[data-museum="total"]', { element: (el) => el.setInnerContent(String(museum.total)) })
    .on('[data-museum="visits"]', { element: (el) => el.setInnerContent(String(museum.visits)) })
    .on('[data-museum="star"]', {
      element(el) {
        if (!museum.star) return;
        el.removeAttribute('hidden');
        el.setInnerContent(`The most-lost address so far is <s>${esc(museum.star.path)}</s>, seen ${museum.star.seen} ${museum.star.seen === 1 ? 'time' : 'times'}, always on its way to <a href="${esc(museum.star.target)}">${esc(museum.star.target)}</a>.`, { html: true });
      },
    });
  return absoluteCard(rewriter, request).transform(new Response(response.body, { status: response.status, headers: noStore(response) }));
}

/** The engine room: each Cloudflare part, showing what it is doing for this very request. */
export function fillEngine(response, request, data) {
  const pm = postmarkFrom(request.cf);
  const values = {
    office: pm.office ? `${pm.office} (${pm.colo})` : pm.colo || 'a Cloudflare data centre near you',
    city: pm.city || 'your city',
    here: String(data.live?.here ?? 0),
    herePeople: data.live?.here === 1 ? 'person is' : 'people are',
    postcardsWord: data.postcards === 1 ? 'postcard' : 'postcards',
    today: String(data.live?.today ?? 0),
    mailToday: String(data.live?.mail ?? 0),
    lettersTonight: String(data.jar?.total ?? 0),
    lettersAll: String(data.jar?.allTime ?? 0),
    exhibits: String(data.museum?.total ?? 0),
    postcards: String(data.postcards ?? 0),
    tidy: data.tidy ? `${ago(Number(data.tidy))} (00:17 UTC every night)` : 'not yet: it runs at 00:17 UTC every night',
    mail: data.mail || 'not connected yet',
    last: data.live?.last ? `${data.live.last.via === 'mail' ? 'by email' : 'on the web'}, sorted in ${data.live.last.office || 'an office we have no name for'}, ${ago(data.live.last.at)}` : 'none yet today',
  };
  const rewriter = new HTMLRewriter().on('[data-engine]', {
    element(el) {
      const key = el.getAttribute('data-engine');
      if (key in values) el.setInnerContent(values[key]);
    },
  });
  return absoluteCard(rewriter, request).transform(new Response(response.body, { status: response.status, headers: noStore(response) }));
}
