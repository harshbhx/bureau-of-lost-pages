// The sorting wall behind Mothball: every time someone, anywhere, lands on a missing page here,
// a small envelope drops into one of the pigeonholes, and the label under the counter says where
// it came from (country and Cloudflare sorting office only). Decoration plus one quiet line of text.

const NS = 'http://www.w3.org/2000/svg';
// Free pigeonholes around Mothball (top-left corner of a 22×15 envelope, in scene coordinates).
const SLOTS = [
  [58, 52], [334, 96], [58, 132], [104, 52], [334, 136], [58, 92], [284, 52], [22, 92], [334, 176], [22, 132], [58, 172], [104, 92],
];
const FILL = { found: '#d6e8f7', maybe: '#fbd3d3', none: '#fffbea' };

export function createWall({ group, box, text, t, lang, reducedMotion }) {
  if (!group || !box || !text) return { recent() {}, arrive() {}, render() {} };
  let next = 0;
  let today = 0;
  let latest = null;
  const used = [];

  function country(code) {
    if (!code) return '';
    try {
      return new Intl.DisplayNames([lang()], { type: 'region' }).of(code) || code;
    } catch {
      return code;
    }
  }

  function envelope(item, fresh) {
    const [x, y] = SLOTS[next % SLOTS.length];
    next++;
    if (used.length >= SLOTS.length) used.shift().remove(); // the oldest letter makes room
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', `arrival arrival--${item.status}${item.via === 'mail' ? ' arrival--mail' : ''}${fresh && !reducedMotion() ? ' is-new' : ''}`);
    g.setAttribute('transform', `translate(${x} ${y})`);
    const env = document.createElementNS(NS, 'g');
    env.setAttribute('class', 'arrival__env');
    const rect = document.createElementNS(NS, 'rect');
    for (const [k, v] of Object.entries({ width: 22, height: 15, rx: 2, fill: FILL[item.status] || FILL.none })) rect.setAttribute(k, v);
    const flap = document.createElementNS(NS, 'path');
    flap.setAttribute('d', 'M0 0l11 8 11-8');
    flap.setAttribute('fill', 'none');
    env.append(rect, flap);
    if (item.via === 'mail') {
      const stamp = document.createElementNS(NS, 'rect');
      for (const [k, v] of Object.entries({ x: 15, y: 2, width: 5, height: 6, fill: '#b5122e', stroke: 'none' })) stamp.setAttribute(k, v);
      env.append(stamp);
    }
    g.append(env);
    group.append(g);
    used.push(g);
  }

  function render() {
    if (!latest) {
      box.hidden = true;
      return;
    }
    const where = { country: country(latest.country), office: latest.office };
    const key = where.country && where.office ? 'full' : where.country ? 'country' : where.office ? 'office' : 'plain';
    const line = t(`wall.${latest.via === 'mail' ? 'mail' : 'web'}.${key}`, where);
    text.textContent = today > 1 ? `${line} ${t('wall.today', { n: today })}` : line;
    box.hidden = false;
  }

  return {
    /** The wall as it was when we arrived: the last few letters, oldest first so the newest lands last. */
    recent(items, n) {
      today = n;
      items.slice().reverse().forEach((item) => envelope(item, false));
      latest = items[0] || null;
      render();
    },
    arrive(item, n) {
      today = n || today + 1;
      latest = item;
      envelope(item, true);
      render();
    },
    render,
  };
}
