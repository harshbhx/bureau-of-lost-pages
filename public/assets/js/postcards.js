// Postcards for the next lost visitor: short, filtered notes shared through the Worker.
// Notes are always rendered with textContent. The form unlocks after the bell (a human gesture).

import { api } from './api.js';
import { cleanNote, NOTE_MAX } from './sanitize.js';
import { cyrb53 } from './seed.js';

export function createPostcards({ t, lang, memory }) {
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
    li.className = `postcard${isNew ? ' is-new' : ''}${n.mine ? ' postcard--mine' : ''}${n.house ? ' postcard--house' : ''}`;
    li.style.setProperty('--r', `${(cyrb53(String(n.id ?? n.text)) % 7) - 3}deg`);
    if (n.lang && n.lang !== lang()) li.lang = n.lang;
    const p = document.createElement('p');
    p.textContent = n.text;
    const from = document.createElement('small');
    from.textContent = n.mine ? t('pc.mine') : `— ${n.house ? t('pc.fromMothball') : t('pc.from')}`;
    li.append(p, from);
    return li;
  }

  /** The visitor's own waiting postcards first, then everyone's, then Mothball's own notes so the board is never bare. */
  function board() {
    const pub = new Set(notes.map((n) => n.text));
    const mine = memory.get().notes.filter((x) => !pub.has(x)).map((text) => ({ id: `mine:${text}`, text, mine: true }));
    const house = ['pc.house1', 'pc.house2', 'pc.house3'].map((k) => ({ id: k, text: t(k), house: true, lang: lang() }));
    const all = [...mine, ...notes];
    return [...all, ...house.slice(0, Math.max(0, 3 - all.length))].slice(0, 6);
  }

  function render() {
    list.replaceChildren(...board().map((n) => slip(n)));
  }

  async function load() {
    const res = await api('/api/notes');
    const raw = res.ok && res.data && Array.isArray(res.data.notes) ? res.data.notes : [];
    notes = raw
      .filter((n) => n && typeof n.text === 'string' && n.text.trim())
      .map((n) => ({ id: n.id, text: n.text.slice(0, NOTE_MAX), lang: ['en', 'hi', 'es'].includes(n.lang) ? n.lang : 'en' }));
    render();
  }

  function unlock() {
    input.disabled = false;
    send.disabled = false;
    hint.textContent = t('pc.open');
  }

  const showLeft = () => {
    left.value = t('pc.left', { n: NOTE_MAX - [...input.value].length });
  };
  input.addEventListener('input', showLeft);
  showLeft();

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
    send.classList.add('is-sending');
    const res = await api('/api/notes', { text: clean.text, lang: lang() });
    send.disabled = false;
    send.classList.remove('is-sending');
    if (res.ok) {
      send.classList.add('is-sent');
      setTimeout(() => send.classList.remove('is-sent'), 1600);
      const review = !res.data || res.data.review !== false;
      if (review) memory.addNote(clean.text);
      else notes.unshift({ id: Date.now(), text: clean.text, lang: lang() });
      render();
      list.firstElementChild?.classList.add('is-new');
      input.value = '';
      showLeft();
      status.textContent = t(review ? 'pc.postedReview' : 'pc.posted');
    } else if (res.status === 422) status.textContent = t('pc.filtered');
    else if (res.status === 429) status.textContent = t('pc.slow');
    else if (res.status === 503 && res.data && res.data.readonly) status.textContent = t('pc.readonly');
    else status.textContent = t('pc.closed');
  });

  return { load, unlock, render: () => { render(); showLeft(); } };
}
