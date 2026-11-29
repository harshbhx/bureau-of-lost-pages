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

async function write(rel, html) {
  const file = join(pub, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

let count = 0;
for (const p of ledger.pages) {
  if (['/', '/sitemap', '/search'].includes(p.path)) continue;
  const body = `    <p class="page__kicker">Filed under <code>${esc(p.path)}</code></p>
    <h1>${esc(p.title.en)}</h1>
    <p class="page__blurb">${esc(p.blurb.en)}</p>
    <p class="page__note" lang="hi">${esc(p.title.hi)} — ${esc(p.blurb.hi)}</p>
    <p class="page__note" lang="es">${esc(p.title.es)} — ${esc(p.blurb.es)}</p>
    <p><a class="btn" href="/">Back to the front counter</a></p>`;
  await write(`${p.path.slice(1)}.html`, shell({ title: p.title.en, description: p.blurb.en, body, current: p.path }));
  count++;
}

await write('sitemap.html', shell({
  title: 'Every page we have',
  description: 'Every real page of the Bureau of Lost Pages.',
  current: '/sitemap',
  body: `    <h1>Every page we have</h1>\n    <p>The full list, in the order Mothball filed them.</p>\n    ${list(ledger.pages)}`,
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
swap('LEDGER-LIST', `    <h2>Every page we have</h2>\n    ${list(ledger.pages)}`);
swap('LEDGER-JSON', `  <script type="application/json" id="ledger-data">${JSON.stringify(ledger).replace(/</g, '\\u003c')}</script>`);
await writeFile(f404, html);

console.log(`built ${count} pages + sitemap + search + counter.svg; 404.html blocks updated`);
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
