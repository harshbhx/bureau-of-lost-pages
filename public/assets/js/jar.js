// The Dead Letter Jar: every single letter visitors dropped or added by mistake tonight, worldwide.
// Only single letters are ever sent (never the address), and only after the visitor fixed theirs.

import { api } from './api.js';
import { isLetter } from './sanitize.js';

const SVGNS = 'http://www.w3.org/2000/svg';

export function createJar({ t, lang, reducedMotion, senderId }) {
  const btn = document.getElementById('jar');
  const count = document.getElementById('jar-count');
  const line = document.getElementById('jar-line');
  const chart = document.getElementById('jar-chart');
  const bars = document.getElementById('jar-bars');
  const fill = document.getElementById('jar-fill');
  const lettersG = document.getElementById('jar-letters');
  let data = { total: 0, top: [] };
  let online = true;
  const fmt = (n) => {
    try {
      return new Intl.NumberFormat(lang()).format(n);
    } catch {
      return String(n);
    }
  };

  // The count rolls up to its new number, like a counter on a franking machine.
  let shown = null;
  function rollTo(n) {
    const from = shown;
    shown = n;
    if (from === null || from === n || reducedMotion() || typeof requestAnimationFrame !== 'function') {
      count.textContent = fmt(n);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      if (shown !== n) return; // a newer number took over
      const k = Math.min(1, (now - start) / 650);
      count.textContent = fmt(Math.round(from + (n - from) * (1 - (1 - k) ** 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function render() {
    rollTo(data.total);
    const level = Math.min(1, Math.log10(data.total + 1) / 3.2);
    // Moved with transform (composited) rather than the y attribute; the rect starts at y=40.
    fill.style.transform = `translateY(${100 - 100 * level}px)`;
    lettersG.replaceChildren();
    const pool = data.top.flatMap((r) => Array(Math.min(4, r.dropped + r.extra)).fill(r.ch)).slice(0, 18);
    pool.forEach((ch, i) => {
      const tx = document.createElementNS(SVGNS, 'text');
      tx.setAttribute('x', String(32 + ((i * 23) % 56)));
      tx.setAttribute('y', String(134 - Math.floor(i / 3) * 13));
      tx.setAttribute('transform', `rotate(${((i * 37) % 50) - 25} ${32 + ((i * 23) % 56)} ${134 - Math.floor(i / 3) * 13})`);
      tx.textContent = ch;
      lettersG.append(tx);
    });
    if (!online) line.textContent = t('jar.lineOffline');
    else if (data.top.length) {
      const most = [...data.top].sort((a, b) => b.dropped - a.dropped)[0];
      line.textContent = t('jar.lineTop', { total: fmt(data.total), ch: most.ch });
    } else line.textContent = t('jar.empty');
    bars.replaceChildren();
    const max = Math.max(1, ...data.top.map((r) => r.dropped + r.extra));
    for (const r of data.top) {
      const li = document.createElement('li');
      li.style.setProperty('--w', String((r.dropped + r.extra) / max));
      li.textContent = t('jar.bar', { ch: r.ch, dropped: fmt(r.dropped), extra: fmt(r.extra) });
      bars.append(li);
    }
  }

  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    chart.hidden = !open;
  });

  // Never trust the wire: keep only real single letters and whole, non-negative counts.
  const count0 = (n) => (Number.isFinite(Number(n)) && Number(n) > 0 ? Math.floor(Number(n)) : 0);
  function clean(raw) {
    const top = (Array.isArray(raw.top) ? raw.top : [])
      .filter((r) => r && isLetter(r.ch))
      .slice(0, 10)
      .map((r) => ({ ch: r.ch, dropped: count0(r.dropped), extra: count0(r.extra) }));
    return { total: count0(raw.total), top };
  }

  async function load() {
    const res = await api('/api/jar');
    if (res.ok && res.data) data = clean(res.data);
    else online = false;
    render();
  }

  /** Fly letters from the envelope into the jar, then count them. */
  async function add(letters, fromEl) {
    if (!letters.length) return;
    if (!reducedMotion() && fromEl && btn.animate) {
      const a = fromEl.getBoundingClientRect();
      const b = btn.querySelector('svg').getBoundingClientRect();
      await Promise.all(letters.map((l, i) => {
        const s = document.createElement('span');
        s.className = 'flying-letter';
        s.textContent = l.ch;
        s.setAttribute('aria-hidden', 'true');
        document.body.append(s);
        const x0 = a.left + a.width / 2;
        const y0 = a.top + a.height / 2;
        const x1 = b.left + b.width / 2;
        const y1 = b.top + b.height * 0.55;
        const anim = s.animate([
          { transform: `translate(${x0}px, ${y0}px) scale(1)`, opacity: 1 },
          { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 120}px) scale(1.4) rotate(160deg)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${x1}px, ${y1}px) scale(0.6) rotate(320deg)`, opacity: 0.2 },
        ], { duration: 900, delay: i * 140, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
        return anim.finished.then(() => s.remove(), () => s.remove());
      }));
    }
    for (const l of letters) {
      const row = data.top.find((r) => r.ch === l.ch) || (data.top.push({ ch: l.ch, dropped: 0, extra: 0 }), data.top[data.top.length - 1]);
      row[l.kind] += 1;
      data.total += 1;
    }
    render();
    line.textContent = t('jar.lineYours', { ch: letters.map((l) => l.ch).join('”, “') });
    const res = await api('/api/jar', { edits: letters, from: senderId });
    if (res.ok && res.data && typeof res.data.total === 'number') {
      data.total = Math.max(data.total, count0(res.data.total));
      rollTo(data.total);
    }
  }

  /** Letters fixed by someone else, somewhere, right now: drop them in from the top of the jar. */
  function receive(letters) {
    const svg = btn.querySelector('svg');
    if (!reducedMotion() && svg.animate) {
      const b = svg.getBoundingClientRect();
      if (b.bottom > 0 && b.top < innerHeight) {
        letters.forEach((l, i) => {
          const s = document.createElement('span');
          s.className = 'flying-letter flying-letter--live';
          s.textContent = l.ch;
          s.setAttribute('aria-hidden', 'true');
          document.body.append(s);
          const x = b.left + b.width * (0.35 + 0.3 * Math.random());
          s.animate([
            { transform: `translate(${x}px, ${b.top - 40}px) rotate(-30deg)`, opacity: 0 },
            { transform: `translate(${x}px, ${b.top + b.height * 0.2}px) rotate(10deg)`, opacity: 1, offset: 0.4 },
            { transform: `translate(${x}px, ${b.top + b.height * 0.7}px) rotate(40deg) scale(0.7)`, opacity: 0 },
          ], { duration: 1100, delay: i * 160, easing: 'ease-in' }).finished.then(() => s.remove(), () => s.remove());
        });
      }
    }
    for (const l of letters) {
      let row = data.top.find((r) => r.ch === l.ch);
      if (!row) data.top.push((row = { ch: l.ch, dropped: 0, extra: 0 }));
      row[l.kind] += 1;
      data.total += 1;
    }
    data.top.sort((a, b) => b.dropped + b.extra - (a.dropped + a.extra));
    data.top = data.top.slice(0, 10);
    render();
    const l = letters[0];
    line.textContent = t(l.kind === 'dropped' ? 'live.dropped' : 'live.extra', { ch: l.ch });
  }

  return { load, add, render, receive };
}
