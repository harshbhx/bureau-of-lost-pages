// Builds the real pages of the site from public/data/ledger.json (the single source of truth):
// one HTML file per ledger path, the sitemap, the search page, and two blocks inside 404.html
// (a no-JS list of every page, and an inline copy of the ledger for offline use).
// Run: npm run build-pages

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const ledger = JSON.parse(await readFile(join(pub, 'data/ledger.json'), 'utf8'));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'";
const BRAND = '<svg aria-hidden="true" viewBox="0 0 64 64"><path fill="#fff3c4" stroke="currentColor" stroke-width="4" d="M6 16h52v34H6z"/><path fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" d="M6 16l26 20 26-20"/></svg>';

function shell({ title, description, body, current, scripts = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <title>${esc(title)} — Bureau of Lost Pages</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#fff3c4">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Bureau of Lost Pages">
  <meta property="og:url" content="${esc(current)}">
  <meta property="og:title" content="${esc(title)} — Bureau of Lost Pages">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="/assets/img/og.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="/assets/img/og.png">
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/css/base.css">
  <link rel="stylesheet" href="/assets/css/site.css">
  <link rel="stylesheet" href="/assets/css/landing.css">
  <script type="module" src="/assets/js/site.js"></script>${scripts}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="wrap topbar">
    <a class="brand" href="/">${BRAND} Bureau of Lost Pages</a>
    <nav aria-label="Site"><a href="/sitemap"${current === '/sitemap' ? ' aria-current="page"' : ''}>Every page</a> · <a href="/search"${current === '/search' ? ' aria-current="page"' : ''}>Search</a></nav>
  </header>
  <main id="main" class="wrap page">
${body}
  </main>
  <footer class="wrap page-footer">
    <p><a href="/">Back to the front counter</a> · Bureau of Lost Pages, a pocket post office for links that went astray.</p>
  </footer>
</body>
</html>
`;
}

const list = (pages) =>
  `<ul class="page-list">\n${pages
    .map((p) => `      <li><a href="${esc(p.path)}">${esc(p.title.en)}</a> <code>${esc(p.path)}</code></li>`)
    .join('\n')}\n    </ul>`;

// The building, floor by floor. A page not named here lands on the last floor, so a new ledger
// entry is never lost from the sitemap.
const FLOORS = [
  ['Ground floor: the counter', 'Send a letter, track it, see what it costs.', ['/', '/send', '/track', '/pricing', '/forwarding', '/parcels', '/po-boxes']],
  ['First floor: play', 'The toys, the museum and the machines.', ['/stamps', '/postcards', '/dead-letters', '/engine-room', '/search']],
  ['Second floor: the Bureau', 'Who we are, where we are, when we are open.', ['/about', '/about/team', '/about/mothball', '/careers', '/locations', '/hours', '/press', '/contact']],
  ['Reading room', 'Advice from the counter staff, and your questions answered.', ['/blog', '/blog/how-to-address-a-letter', '/blog/moth-care', '/blog/lamp-safety', '/faq']],
  ['The small print', 'Privacy, terms and access.', ['/privacy', '/terms', '/accessibility']],
];
const byPath = new Map(ledger.pages.map((p) => [p.path, p]));
const floorOf = (path) => {
  const f = FLOORS.find((fl) => fl[2].includes(path));
  return f ? f[0] : FLOORS[FLOORS.length - 1][0];
};
const card = (p) => `<li><a href="${esc(p.path)}">${esc(p.title.en)}</a> <code>${esc(p.path)}</code><span>${esc(p.blurb.en)}</span></li>`;
function floorsHtml() {
  const listed = new Set(FLOORS.flatMap((f) => f[2]));
  return FLOORS.map(([name, sub, paths], i) => {
    const pages = paths.map((x) => byPath.get(x)).filter(Boolean);
    if (i === FLOORS.length - 1) for (const p of ledger.pages) if (!listed.has(p.path) && !['/sitemap'].includes(p.path)) pages.push(p);
    return `    <section class="floor"><h2>${esc(name)} <small>${pages.length} pages</small></h2><p>${esc(sub)}</p>\n    <ul class="page-list">\n      ${pages.map(card).join('\n      ')}\n    </ul></section>`;
  }).join('\n');
}
// Three neighbours from the same floor, for the foot of an inner page.
function moreHtml(path) {
  const floor = FLOORS.find((f) => f[0] === floorOf(path));
  const near = floor[2].filter((x) => x !== path && byPath.has(x)).slice(0, 3).map((x) => byPath.get(x));
  if (!near.length) return '';
  return `    <aside class="more" aria-labelledby="more-title"><h2 id="more-title">More from this floor</h2><ul>\n      ${near.map((p) => `<li><a href="${esc(p.path)}"><b>${esc(p.title.en)}</b><span>${esc(p.blurb.en)}</span></a></li>`).join('\n      ')}\n    </ul></aside>\n`;
}

async function write(rel, html) {
  const file = join(pub, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

// Two rooms have more in them than a placard. The Worker fills their [data-*] slots on the edge
// (src/edge.js fillMuseum / fillEngine), so they work with JavaScript off.
const ROOMS = {
  '/dead-letters': {
    scripts: '',
    body: `    <div class="museum__plaque">
      <p class="museum__count"><b data-museum="total">0</b> exhibits · <b data-museum="visits">0</b> lost visits recovered</p>
      <p data-museum="star" hidden></p>
      <p class="museum__rules">Only near misses of real pages hang here: at most three letters out, or one of our own names for a page. Nothing else anyone types is kept.</p>
    </div>
    <ol class="exhibits" id="exhibits">
      <li class="exhibit exhibit--empty"><p>The curator is hanging tonight's letters.</p></li>
    </ol>
    <p class="room__try"><a class="btn btn--ink" href="/dead-leters">Lose a letter on purpose</a></p>`,
  },
  '/engine-room': {
    scripts: '\n  <script type="module" src="/assets/js/engine.js"></script>',
    body: `    <ol class="engine">
      <li class="machine"><h2>The sorting office <span class="machine__part">Cloudflare Workers + static assets</span></h2>
        <p>Your request was sorted at <b data-engine="office">a Cloudflare data centre near you</b>. Every real page is a file served from there; every unknown address goes to the counter with a real <code>404</code> status.</p></li>
      <li class="machine"><h2>The address reader <span class="machine__part">HTMLRewriter</span></h2>
        <p>Before a 404 page reaches you, the Worker reads the address, runs Mothball's guesser and writes the answer into the page while it streams, postmarked <b data-engine="city">your city</b>. That is why the "Looking for…" link works with JavaScript off.</p></li>
      <li class="machine"><h2>The live counter <span class="machine__part">Durable Objects + WebSocket hibernation</span></h2>
        <p><b data-engine="here" id="engine-here">0</b> <span data-engine="herePeople" id="engine-people">people are</span> connected to the counter right now. <b data-engine="today" id="engine-today">0</b> letters came back from around the world today. The latest: <span data-engine="last" id="engine-last">none yet today</span>.</p></li>
      <li class="machine"><h2>The filing cabinets <span class="machine__part">D1</span></h2>
        <p><b data-engine="lettersTonight">0</b> single letters in the Dead Letter Jar tonight (<b data-engine="lettersAll">0</b> in all), <b data-engine="exhibits">0</b> exhibits in <a href="/dead-letters">the museum</a>, and <b data-engine="postcards">0</b> <span data-engine="postcardsWord">postcards</span> on the wall.</p></li>
      <li class="machine"><h2>The doorman <span class="machine__part">Rate Limiting binding</span></h2>
        <p>Each visitor can post ten letters or postcards a minute. The key is a salted hash that changes every night, so nobody's address is kept.</p></li>
      <li class="machine"><h2>The night cleaner <span class="machine__part">Cron Triggers</span></h2>
        <p>Last tidy-up: <span data-engine="tidy">it runs at 00:17 UTC every night</span>. It throws out hidden postcards, old jar nights and the oldest exhibits.</p></li>
      <li class="machine"><h2>The letterbox <span class="machine__part">Email Routing + Email Workers</span></h2>
        <p>The Bureau's email address: <b data-engine="mail">not connected yet</b>. Send it a lost address as the subject and Mothball writes back with a returned letter. Letters by email today: <b data-engine="mailToday">0</b>.</p></li>
      <li class="machine"><h2>The quick courier <span class="machine__part">Speculation Rules</span></h2>
        <p>The moment Mothball finds your page, the browser starts loading it in the background, so delivery feels instant.</p></li>
      <li class="machine"><h2>The spare key <span class="machine__part">Service worker</span></h2>
        <p>The counter still opens when you are offline, and a cached 404 still answers with a 404.</p></li>
    </ol>`,
  },
};

let count = 0;
for (const p of ledger.pages) {
  if (['/', '/sitemap', '/search'].includes(p.path)) continue;
  const room = ROOMS[p.path];
  const floor = floorOf(p.path);
  const body = `    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Front counter</a> <span aria-hidden="true">›</span> <a href="/sitemap">${esc(floor)}</a> <span aria-hidden="true">›</span> <span aria-current="page">${esc(p.title.en)}</span></nav>
    <header class="pagehead">
      <div class="pagehead__text">
        <p class="page__kicker">Filed under <code>${esc(p.path)}</code></p>
        <h1>${esc(p.title.en)}</h1>
        <p class="page__blurb">${esc(p.blurb.en)}</p>
        <p class="cta"><a class="btn btn--ink" href="/${esc(p.path.slice(1))}x">Lose a letter to this page</a> <a class="btn" href="/">Back to the front counter</a></p>
      </div>
      <img class="pagehead__art" src="/assets/img/counter.svg" width="400" height="300" alt="" loading="lazy">
    </header>
${room ? `${room.body}\n` : ''}    <section class="tongues" aria-labelledby="tongues-title">
      <h2 id="tongues-title">In your language</h2>
      <ul>
        <li lang="hi"><b>${esc(p.title.hi)}</b><span>${esc(p.blurb.hi)}</span><small>हिन्दी</small></li>
        <li lang="es"><b>${esc(p.title.es)}</b><span>${esc(p.blurb.es)}</span><small>Español</small></li>
      </ul>
    </section>
${moreHtml(p.path)}`;
  await write(`${p.path.slice(1)}.html`, shell({ title: p.title.en, description: p.blurb.en, body, current: p.path, scripts: room?.scripts || '' }));
  count++;
}

await write('sitemap.html', shell({
  title: 'Every page we have',
  description: 'Every real page of the Bureau of Lost Pages.',
  current: '/sitemap',
  body: `    <p class="page__kicker">The whole building</p>\n    <h1>Every page we have</h1>\n    <p class="page__blurb">${ledger.pages.length - 1} rooms on five floors, filed by Mothball. Pick a floor, or <a href="/search">search</a>.</p>\n    <div class="floors">\n${floorsHtml()}\n    </div>`,
}));

await write('search.html', shell({
  title: 'Search',
  description: 'Search every page of the Bureau of Lost Pages.',
  current: '/search',
  scripts: '\n  <script type="module" src="/assets/js/search.js"></script>',
  body: `    <h1>Search</h1>
    <form class="ways-out" role="search" action="/search" method="get">
      <label class="visually-hidden" for="q">Search pages</label>
      <input id="q" name="q" type="search" placeholder="Try: rates, moth, contact" autocomplete="off">
      <button class="btn" type="submit">Search</button>
    </form>
    <p id="search-status" role="status"></p>
    ${list(ledger.pages).replace('<ul class="page-list">', '<ul class="page-list" id="search-results">')}`,
}));

// The counter illustration for the home page is cut out of 404.html, so the art has one source.
{
  const page = await readFile(join(pub, '404.html'), 'utf8');
  const m = page.match(/<svg class="scene__art"[^>]*>([\s\S]*?)<\/svg>/);
  if (!m) throw new Error('scene SVG not found in 404.html');
  // As a plain image there is no stylesheet to hide the alternate expressions, so drop them here.
  const still = m[1]
    .replace(/<g class="mb__lids"[\s\S]*?<\/g>/, '')
    .replace(/<ellipse class="mb__mouth mb__mouth--o"[^>]*\/>/, '')
    .replace(/<path class="mb__mouth mb__mouth--wavy"[^>]*\/>/, '')
    .replace(/\n\s+/g, '\n');
  await write('assets/img/counter.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${still}</svg>\n`);
}

// 404.html blocks between markers.
const f404 = join(pub, '404.html');
let html = await readFile(f404, 'utf8');
const swap = (name, content) => {
  const re = new RegExp(`(<!-- ${name}:START -->)[\\s\\S]*?(<!-- ${name}:END -->)`);
  if (!re.test(html)) throw new Error(`marker ${name} missing in 404.html`);
  html = html.replace(re, `$1\n${content}\n$2`);
};
// Preload every module main.js needs, so the browser fetches them in one round trip instead of
// discovering them import by import.
{
  const seen = new Set();
  const walk = async (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    const src = await readFile(join(pub, 'assets/js', name), 'utf8');
    for (const m of src.matchAll(/from '\.\/([\w-]+\.js)'/g)) await walk(m[1]);
  };
  await walk('main.js');
  seen.delete('main.js');
  swap('MODULES', [...seen].sort().map((n) => `  <link rel="modulepreload" href="/assets/js/${n}">`).join('\n'));
}
// Inline the counter's CSS (comments and indentation stripped; nothing else is changed).
{
  const css = (await Promise.all(['base.css', 'office.css'].map((n) => readFile(join(pub, 'assets/css', n), 'utf8'))))
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\n\s*\n+/g, '\n')
    .replace(/^\s+/gm, '')
    .replace(/[ \t]+$/gm, '')
    .trim();
  swap('CSS', `  <style>\n${css}\n  </style>`);
}
swap('LEDGER-LIST', `    <h2>Every page we have</h2>\n    ${list(ledger.pages)}`);
swap('LEDGER-JSON', `  <script type="application/json" id="ledger-data">${JSON.stringify(ledger).replace(/</g, '\\u003c')}</script>`);
await writeFile(f404, html);

console.log(`built ${count} pages + sitemap + search + counter.svg; 404.html blocks updated`);
