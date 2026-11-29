// Runs on the real pages: shows "Delivered by Mothball" when the visitor arrives through a
// forwarding note from the 404 counter, and registers the service worker for offline use.

import { t, setLang, detectLang } from './i18n.js';
import { memory } from './memory.js';
import { swUrl } from './sw-url.js';

function delivered() {
  let d = null;
  try {
    d = JSON.parse(sessionStorage.getItem('bolp:delivered') || 'null');
    sessionStorage.removeItem('bolp:delivered');
  } catch {
    return;
  }
  const here = location.pathname.replace(/\/+$/, '') || '/';
  if (!d || d.to !== here || typeof d.from !== 'string' || Date.now() - d.at > 120000) return;
  setLang(detectLang(memory.pref('lang')));
  document.documentElement.lang = 'en'; // the page itself is in English; only the banner is translated

  const box = document.createElement('aside');
  box.className = 'delivered';
  box.setAttribute('role', 'status');
  const title = document.createElement('strong');
  title.textContent = t('delivered.title');
  const body = document.createElement('span');
  body.textContent = t('delivered.body', { from: d.from });
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'btn btn--small';
  close.textContent = t('delivered.close');
  close.addEventListener('click', () => box.remove());
  box.append(title, body, close);
  document.getElementById('main')?.prepend(box);
}

// A prerendered page runs before the visitor arrives; wait for the real arrival to read the note.
if (document.prerendering) document.addEventListener('prerenderingchange', delivered, { once: true });
else delivered();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register(swUrl()).catch(() => {}));
}
