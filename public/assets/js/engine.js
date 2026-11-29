// The engine room, live: the Worker fills every gauge when the page is served (src/edge.js);
// this keeps the live-counter gauges moving while you watch. Without JavaScript the numbers just stay put.

import { connectLive } from './live.js';

const $ = (id) => document.getElementById(id);
const here = $('engine-here');
const today = $('engine-today');
const last = $('engine-last');
const people = $('engine-people');

function region(code) {
  try {
    return code ? new Intl.DisplayNames(['en'], { type: 'region' }).of(code) : '';
  } catch {
    return code;
  }
}

if (here && today && last) {
  connectLive({
    onPresence: (n) => {
      here.textContent = String(n);
      if (people) people.textContent = n === 1 ? 'person is' : 'people are';
    },
    onArrival: (item, n) => {
      today.textContent = String(n);
      const from = region(item.country);
      last.textContent = `${item.via === 'mail' ? 'by email' : 'on the web'}${from ? ` from ${from}` : ''}, sorted in ${item.office || 'an office we have no name for'}, just now`;
      for (const node of [today, last]) {
        node.classList.remove('is-tick');
        void node.offsetWidth;
        node.classList.add('is-tick');
      }
    },
  });
}
