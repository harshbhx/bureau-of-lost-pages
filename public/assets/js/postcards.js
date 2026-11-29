// Postcards for the next lost visitor: short, filtered notes shared through the Worker.
// Notes are always rendered with textContent. The form unlocks after the bell (a human gesture).

import { api } from './api.js';
import { cleanNote, NOTE_MAX } from './sanitize.js';
import { cyrb53 } from './seed.js';

export function createPostcards({ t, lang }) {
  const list = document.getElementById('postcards');
  const form = document.getElementById('pc-form');
  const input = document.getElementById('pc-text');
  const send = document.getElementById('pc-send');
  const hint = document.getElementById('pc-hint');
  const left = document.getElementById('pc-left');
  const status = document.getElementById('pc-status');
  let notes = [];

  function slip(n, isNew = false) {
    const li = document.createElement('li');
    li.className = `postcard${isNew ? ' is-new' : ''}`;
    li.style.setProperty('--r', `${(cyrb53(String(n.id ?? n.text)) % 7) - 3}deg`);
    if (n.lang && n.lang !== 'en') li.lang = n.lang;
    const p = document.createElement('p');
    p.textContent = n.text;
    const from = document.createElement('small');
    from.textContent = `— ${t('pc.from')}`;
    li.append(p, from);
    return li;
  }

  function render() {
    list.replaceChildren();
    if (!notes.length) {
      const li = document.createElement('li');
      li.className = 'postcard postcard--empty';
      li.textContent = t('pc.empty');
      list.append(li);
      return;
    }
    notes.slice(0, 6).forEach((n) => list.append(slip(n)));
  }

  async function load() {
    const res = await api('/api/notes');
    notes = res.ok && res.data ? res.data.notes || [] : [];
    render();
  }

  function unlock() {
    input.disabled = false;
    send.disabled = false;
    hint.textContent = t('pc.open');
  }

  input.addEventListener('input', () => {
    left.value = String(NOTE_MAX - [...input.value].length);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (input.disabled) return;
    const clean = cleanNote(input.value);
    if (!clean.text) return;
    if (!clean.ok) {
      status.textContent = t('pc.filtered');
      return;
    }
    send.disabled = true;
    const res = await api('/api/notes', { text: clean.text, lang: lang() });
    send.disabled = false;
    if (res.ok) {
      notes.unshift({ id: Date.now(), text: clean.text, lang: lang() });
      list.querySelector('.postcard--empty')?.remove();
      list.prepend(slip(notes[0], true));
      input.value = '';
      left.value = String(NOTE_MAX);
      status.textContent = t('pc.posted');
    } else if (res.status === 422) status.textContent = t('pc.filtered');
    else if (res.status === 429) status.textContent = t('pc.slow');
    else if (res.status === 503 && res.data && res.data.readonly) status.textContent = t('pc.readonly');
    else status.textContent = t('pc.closed');
  });

  return { load, unlock, render };
}
