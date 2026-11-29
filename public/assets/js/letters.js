// Letter tiles on the envelope: the visitor puts the dropped letter back, plucks the extra one,
// swaps two, or changes a wrong one. Every edit is a real <button>; "Fix it all" does the rest.
// The remaining edits are recomputed after each step, so tiles can be used in any order.

import { editScript, applyEdits } from './guesser.js';

const span = (cls, text) => {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  return s;
};

export function createTiles({ el, prefix, typedSeg, targetSeg, suffix, t, onStep, onDone }) {
  let current = typedSeg;
  let fresh = new Set();
  let busy = false;

  const remaining = () => editScript(current, targetSeg);

  function label(e) {
    if (e.op === 'insert') return t('tiles.insert', { ch: e.ch });
    if (e.op === 'delete') return t('tiles.delete', { ch: e.ch });
    if (e.op === 'swap') return t('tiles.swap', { a: e.ch, b: e.ch2 });
    return t('tiles.replace', { was: e.was, ch: e.ch });
  }

  function tile(e, i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.edit = String(i);
    b.setAttribute('aria-label', label(e));
    if (e.op === 'insert') {
      b.className = 'tile tile--offer';
      b.textContent = e.ch;
    } else if (e.op === 'delete') {
      b.className = 'tile tile--extra';
      b.textContent = e.ch;
    } else if (e.op === 'swap') {
      b.className = 'tile tile--swap';
      b.textContent = e.ch + e.ch2;
    } else {
      b.className = 'tile tile--wrong';
      b.append(Object.assign(document.createElement('s'), { textContent: e.was }), Object.assign(document.createElement('b'), { textContent: e.ch }));
    }
    b.addEventListener('click', () => apply(i));
    return b;
  }

  function render() {
    const edits = remaining();
    el.replaceChildren();
    el.setAttribute('aria-label', t('letter.addressLabel', { address: prefix + current + suffix }));
    el.append(span('ch ch--fixed', prefix));
    const chars = [...current];
    const at = new Map();
    edits.forEach((e, i) => {
      const list = at.get(e.index) || [];
      list.push([e, i]);
      at.set(e.index, list);
    });
    for (let i = 0; i <= chars.length; i++) {
      const here = at.get(i) || [];
      for (const [e, k] of here) if (e.op === 'insert') el.append(tile(e, k));
      if (i === chars.length) break;
      const cover = here.find(([e]) => e.op !== 'insert');
      if (cover) {
        el.append(tile(cover[0], cover[1]));
        if (cover[0].op === 'swap') i++;
      } else {
        el.append(span(`ch${fresh.has(i) ? ' is-new' : ''}`, chars[i]));
      }
    }
    el.append(span('ch ch--fixed', suffix));
    return edits;
  }

  function apply(i, { focusNext = true } = {}) {
    const edits = remaining();
    const e = edits[i];
    if (!e) return;
    current = applyEdits(current, [e]);
    fresh = new Set(e.op === 'insert' || e.op === 'replace' ? [e.index] : e.op === 'swap' ? [e.index, e.index + 1] : []);
    const left = render();
    onStep?.(e, left.length);
    if (!left.length) {
      el.classList.add('is-done');
      onDone?.();
    } else if (focusNext) {
      el.querySelector('.tile')?.focus();
    }
  }

  async function fixAll(stepMs = 260) {
    if (busy) return;
    busy = true;
    while (remaining().length) {
      apply(0, { focusNext: false });
      if (remaining().length) await new Promise((r) => setTimeout(r, stepMs));
    }
    busy = false;
  }

  render();
  return {
    fixAll,
    render,
    count: () => remaining().length,
    focusFirst: () => el.querySelector('.tile')?.focus(),
    address: () => prefix + current + suffix, // the address as it stands right now
  };
}
