// Search page: filters the server-rendered list of pages by the ?q= words (titles, paths, aliases).
// Without JavaScript the full list stays visible, so search never blocks anyone.

const params = new URLSearchParams(location.search);
const q = (params.get('q') || '').trim().toLowerCase();
const input = document.getElementById('q');
const status = document.getElementById('search-status');
const items = [...document.querySelectorAll('#search-results li')];

async function run(query) {
  let ledger = { pages: [] };
  try {
    ledger = await (await fetch('/data/ledger.json')).json();
  } catch {
    /* offline: fall back to visible text only */
  }
  const byPath = new Map(ledger.pages.map((p) => [p.path, p]));
  const words = query.split(/[\s/_-]+/).filter(Boolean);
  let shown = 0;
  for (const li of items) {
    const path = li.querySelector('a').getAttribute('href');
    const p = byPath.get(path);
    const hay = [li.textContent, ...(p ? [...p.aliases, ...Object.values(p.title), ...Object.values(p.keywords).flat()] : [])]
      .join(' ')
      .toLowerCase();
    const hit = !words.length || words.every((w) => hay.includes(w));
    li.hidden = !hit;
    if (hit) shown++;
  }
  status.textContent = words.length
    ? `${shown} ${shown === 1 ? 'page matches' : 'pages match'} “${query}”.`
    : '';
}

if (input) {
  input.value = q;
  input.addEventListener('input', () => run(input.value.trim().toLowerCase()));
}
run(q);
