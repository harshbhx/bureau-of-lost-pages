// The commemorative issue: every lost address is printed as its own postage stamp, in colours
// picked from the address itself, with the page it was forwarded to. The visitor can keep it as
// a PNG (or share it, where the browser can). The stamp is drawn here as SVG; nothing is sent anywhere.

import { seedFrom } from './seed.js';

const NS = 'http://www.w3.org/2000/svg';
const W = 200;
const H = 250;
const PALETTES = [
  { face: '#fbd3d3', ink: '#b5122e', wing: '#f7c9cf' },
  { face: '#d6e8f7', ink: '#1f5f9e', wing: '#fbd3d3' },
  { face: '#dff1e6', ink: '#2f6e4f', wing: '#fbe59a' },
  { face: '#fbe59a', ink: '#8a4b0f', wing: '#f7c9cf' },
  { face: '#eadcf5', ink: '#5b3a8a', wing: '#d6e8f7' },
];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Shrink long addresses so they always fit across the stamp. */
function fit(text, max) {
  const n = [...text].length;
  return n <= 9 ? max : Math.max(11, Math.round((max * 9) / n));
}

/** The stamp as an SVG string. Pure (no DOM), so the same markup is shown and exported. */
export function stampSvg({ address, target = '', status = 'found', date = new Date(), font = '' }) {
  const { seed, letterNo } = seedFrom(address);
  const pal = PALETTES[seed % PALETTES.length];
  const tilt = ((seed >> 3) % 7) - 3;
  const shown = address.length > 26 ? `${address.slice(0, 25)}…` : address;
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date).toUpperCase();
  const holes = [];
  for (let x = 6; x <= W - 6; x += 12.4) holes.push(`<circle cx="${x.toFixed(1)}" cy="0" r="5"/><circle cx="${x.toFixed(1)}" cy="${H}" r="5"/>`);
  for (let y = 6; y <= H - 6; y += 12.4) holes.push(`<circle cx="0" cy="${y.toFixed(1)}" r="5"/><circle cx="${W}" cy="${y.toFixed(1)}" r="5"/>`);
  const line2 = status === 'found' && target ? `forwarded to ${target}` : status === 'maybe' ? 'forwarding address unclear' : 'return to sender';
  const hand = "'Patrick Hand', 'Comic Neue', cursive";
  const mono = "'Courier Prime', ui-monospace, monospace";
  return `<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">
  ${font ? `<style>@font-face{font-family:'Patrick Hand';src:url(${font}) format('woff2')}</style>` : ''}
  <defs><mask id="perf"><rect width="${W}" height="${H}" fill="#fff"/><g fill="#000">${holes.join('')}</g></mask></defs>
  <g mask="url(#perf)">
    <rect width="${W}" height="${H}" fill="#fffdf4"/>
    <rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="3" fill="${pal.face}" stroke="${pal.ink}" stroke-width="2"/>
    <text x="24" y="34" font-family="${mono}" font-weight="700" font-size="10" letter-spacing="1.5" fill="${pal.ink}">MOTH POST</text>
    <text x="${W - 24}" y="40" text-anchor="end" font-family="${mono}" font-weight="700" font-size="22" fill="${pal.ink}">404</text>
    <g transform="translate(${W / 2} 92) rotate(${tilt}) scale(0.62)" stroke="#36323f" stroke-width="3" stroke-linejoin="round">
      <path d="M-6 0C-46-48-96-38-90-2c6 30 48 34 84 18z" fill="${pal.wing}"/>
      <path d="M6 0C46-48 96-38 90-2c-6 30-48 34-84 18z" fill="${pal.wing}"/>
      <ellipse cx="0" cy="26" rx="20" ry="24" fill="#fff8e1"/>
      <circle cx="0" cy="-22" r="27" fill="#fff8e1"/>
      <path d="M-24-40c2-20 46-20 48 0z" fill="${pal.ink}"/>
      <circle cx="-9" cy="-22" r="7" fill="#fff"/><circle cx="9" cy="-22" r="7" fill="#fff"/>
      <circle cx="-8" cy="-21" r="3.6" fill="#36323f" stroke="none"/><circle cx="10" cy="-21" r="3.6" fill="#36323f" stroke="none"/>
      <path d="M-5-8q5 5 10 0" fill="none"/>
      <path d="M-10-46c-6-14-14-20-22-24M10-46c6-14 14-20 22-24" fill="none"/>
    </g>
    <text x="${W / 2}" y="${H - 72}" text-anchor="middle" font-family="${hand}" font-size="${fit(shown, 30)}" fill="#36323f">${esc(shown)}</text>
    <text x="${W / 2}" y="${H - 54}" text-anchor="middle" font-family="${hand}" font-size="13" fill="${pal.ink}">${esc(line2)}</text>
    <text x="${W / 2}" y="${H - 34}" text-anchor="middle" font-family="${mono}" font-weight="700" font-size="6.3" letter-spacing="0.5" fill="${pal.ink}">COMMEMORATIVE ISSUE · ${esc(day)}</text>
    <text x="${W / 2}" y="${H - 23}" text-anchor="middle" font-family="${mono}" font-weight="700" font-size="5.9" letter-spacing="0.5" fill="#36323f" opacity=".7">BUREAU OF LOST PAGES · No. 404-${letterNo}</text>
    <g fill="none" stroke="#36323f" stroke-width="1.6" opacity=".35"><path d="M112 56q8-5 16 0t16 0 16 0 16 0"/><path d="M112 65q8-5 16 0t16 0 16 0 16 0"/><path d="M112 74q8-5 16 0t16 0 16 0 16 0"/></g>
  </g>
</svg>`;
}

let fontP = null;
function fontDataUrl() {
  fontP ||= loadFont();
  return fontP;
}
async function loadFont() {
  try {
    const r = await fetch('/assets/fonts/patrick-hand-latin-400.woff2');
    const buf = new Uint8Array(await r.arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return `data:font/woff2;base64,${btoa(bin)}`;
  } catch {
    return '';
  }
}

/** Draw the stamp to a PNG blob (the handwriting font is embedded so the picture matches the page). */
async function toPng(opts) {
  const svg = stampSvg({ ...opts, font: await fontDataUrl() });
  const img = new Image();
  img.decoding = 'async';
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = W * 3;
  canvas.height = H * 3;
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export function createIssue({ box, art, keep, status, t }) {
  if (!box || !art || !keep) return { show() {}, render() {} };
  let opts = null;

  // Shown as an <img> of the SVG: no markup is parsed into the page, and the handwriting font is
  // embedded once it has loaded (it is already in the browser cache from the page itself).
  let font = '';
  const img = document.createElement('img');
  img.width = W;
  img.height = H;
  img.decoding = 'async';
  function render() {
    if (!opts) return;
    img.alt = t('issue.alt', { address: opts.address, target: opts.target || '' });
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stampSvg({ ...opts, font }))}`;
    if (!img.isConnected) art.replaceChildren(img);
    box.hidden = false;
  }
  fontDataUrl().then((f) => {
    font = f;
    render();
  });

  keep.addEventListener('click', async () => {
    if (!opts) return;
    keep.disabled = true;
    status.textContent = '';
    try {
      const blob = await toPng(opts);
      if (!blob) throw new Error('no picture');
      const name = `moth-post-${opts.address.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'stamp'}.png`;
      const file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
      if (file && navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ files: [file], title: t('issue.title') }).catch(() => {});
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
      status.textContent = t('issue.kept');
    } catch {
      status.textContent = t('issue.failed');
    } finally {
      keep.disabled = false;
    }
  });

  return {
    show(next) {
      opts = next;
      render();
    },
    render,
  };
}
