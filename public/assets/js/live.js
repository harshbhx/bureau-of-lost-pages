// Listens to the live counter (a Durable Object on Cloudflare): how many lost visitors are at the
// counter right now, the single letters other people fix as they fix them, and every letter that
// comes back to the post office from anywhere in the world (country + sorting office only). Listen-only.
// If WebSockets or the network are missing, nothing happens and the page works as before.

import { cleanEdits } from './sanitize.js';

const STATUSES = new Set(['found', 'maybe', 'none']);

/** Same shape the server sends (src/wall.js); anything else is dropped. */
export function cleanItem(a) {
  if (!a || typeof a !== 'object') return null;
  return {
    country: /^[A-Z]{2}$/.test(a.country || '') ? a.country : '',
    office: String(a.office || '').replace(/[^\p{L}\p{M} .'-]/gu, '').trim().slice(0, 30),
    status: STATUSES.has(a.status) ? a.status : 'none',
    via: a.via === 'mail' ? 'mail' : 'web',
    at: Number.isFinite(a.at) ? a.at : Date.now(),
  };
}
const count = (n) => (Number.isFinite(n) ? Math.max(0, Math.min(1e7, Math.floor(n))) : 0);

export function connectLive({ id = '', onPresence = () => {}, onLetters = () => {}, onArrival = () => {}, onRecent = () => {} }) {
  if (!('WebSocket' in window) || !/^https?:$/.test(location.protocol)) return;
  const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/live`;
  let ws = null;
  let ping = 0;
  let tries = 0;

  function open() {
    if (navigator.onLine === false || document.hidden) return;
    try {
      ws = new WebSocket(url);
    } catch {
      return;
    }
    ws.addEventListener('open', () => {
      tries = 0;
      ping = setInterval(() => ws.readyState === 1 && ws.send('ping'), 45000);
    });
    ws.addEventListener('message', (e) => {
      if (e.data === 'pong') return;
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (m && m.type === 'presence' && Number.isFinite(m.n)) onPresence(Math.max(0, Math.min(9999, Math.floor(m.n))));
      if (m && m.type === 'arrival') {
        const item = cleanItem(m.item);
        if (item) onArrival(item, count(m.today));
      }
      if (m && m.type === 'recent' && Array.isArray(m.items)) {
        onRecent(m.items.slice(0, 16).map(cleanItem).filter(Boolean), count(m.today));
      }
      if (m && m.type === 'letters' && m.from !== id) {
        const letters = cleanEdits(m.letters);
        if (letters.length) onLetters(letters);
      }
    });
    ws.addEventListener('close', () => {
      clearInterval(ping);
      ws = null;
      if (++tries <= 4) setTimeout(open, 1500 * 2 ** tries);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !ws) {
      tries = 0;
      open();
    }
  });
  addEventListener('online', () => {
    if (!ws) {
      tries = 0;
      open();
    }
  });
  open();
}
