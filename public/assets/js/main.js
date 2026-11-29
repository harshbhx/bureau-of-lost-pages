// Boots the post office: reads the broken address, asks the guesser where the page went,
// and runs the counter: ring the bell → fix the address → stamp → lift the flap → deliver.
// The sign, the ways out and the quick "Looking for X?" link work before any interaction.

import { guess } from './guesser.js';
import { t, applyStatic, setLang, detectLang, lang } from './i18n.js';
import { createMothball } from './mothball.js';
import { createTiles } from './letters.js';
import { createJar } from './jar.js';
import { createPostcards } from './postcards.js';

const $ = (id) => document.getElementById(id);
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion() ? 0 : ms));
const emit = (name, detail) => document.dispatchEvent(new CustomEvent(`bolp:${name}`, { detail }));

function readLedger() {
  try {
    const inline = $('ledger-data');
    if (inline) return JSON.parse(inline.textContent);
  } catch {
    /* fall through to fetch */
  }
  return fetch('/data/ledger.json').then((r) => r.json());
}

function link(href, text, cls = '') {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  if (cls) a.className = cls;
  return a;
}

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

const title = (page) => page.title[lang()] || page.title.en;

async function boot() {
  setLang(detectLang());
  applyStatic();

  const ledger = await readLedger();
  const g = guess(location.pathname + location.search, ledger);
  const state = { g, ledger, step: 'idle', fixed: false };
  window.__bolp = state; // handy for tests and curious people

  const scene = $('scene');
  const mothball = createMothball(scene);
  const address = $('address');
  const line = $('clerk-line');
  const stamp = $('stamp');
  const envelope = $('envelope');
  const note = $('note');
  const lift = $('lift');
  const fixAll = $('fix-all');
  const readdress = $('readdress');
  const bell = $('bell');

  const say = (text) => {
    line.textContent = text;
  };

  // Postmark date in the visitor's own calendar.
  try {
    $('postmark-date').textContent = new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'short' }).format(new Date());
  } catch {
    /* keep the dash */
  }

  // The address as typed (normalised so tiles line up with it).
  const shown = g.input && g.input !== '/' ? g.input : decodeURIComponentSafe(location.pathname);
  address.replaceChildren(el('span', shown, 'address__text'));
  address.setAttribute('aria-label', t('letter.addressLabel', { address: shown }));

  // Quick path for people who skip everything.
  const quick = $('quick');
  if (g.status === 'found' && g.best) {
    quick.replaceChildren(el('span', t('quick.found', { title: title(g.best) })), link(g.best.path, t('quick.go', { path: g.best.path })));
    quick.hidden = false;
  } else if (g.status === 'maybe' && g.candidates.length) {
    quick.replaceChildren(el('span', t('quick.maybe')));
    g.candidates.forEach((p) => quick.append(link(p.path, title(p))));
    quick.hidden = false;
  }

  // Back only makes sense when there is somewhere to go back to.
  const back = $('back-btn');
  if (history.length > 1) {
    back.hidden = false;
    back.addEventListener('click', () => history.back());
  }

  say(g.status === 'bot' ? t('clerk.idleBot') : t('clerk.idle'));

  // Shared layer: loads in the background and never blocks the counter.
  const jar = createJar({ t, lang, reducedMotion });
  const postcards = createPostcards({ t, lang });
  jar.load();
  postcards.load();
  document.addEventListener('bolp:ring', () => postcards.unlock(), { once: true });
  document.addEventListener('bolp:fixed', () => {
    if (g.status !== 'found' || !g.edits?.length) return;
    const letters = g.edits
      .filter((e) => e.op === 'insert' || e.op === 'delete')
      .map((e) => ({ kind: e.op === 'insert' ? 'dropped' : 'extra', ch: e.ch }))
      .filter((l) => /^[a-z0-9-]$/.test(l.ch));
    jar.add(letters, address);
  });

  function landStamp(kind) {
    stamp.dataset.kind = kind;
    stamp.textContent = t(`stamp.${kind}`);
    stamp.hidden = false;
    if (!reducedMotion()) {
      stamp.classList.remove('is-landing');
      void stamp.offsetWidth;
      stamp.classList.add('is-landing');
      setTimeout(() => {
        envelope.classList.remove('is-bumped');
        void envelope.offsetWidth;
        envelope.classList.add('is-bumped');
      }, 180);
    }
    emit('stamp', { kind });
  }

  function offerLift() {
    lift.hidden = false;
    lift.focus({ preventScroll: true });
  }

  async function delivered() {
    state.fixed = true;
    fixAll.hidden = true;
    readdress.hidden = true;
    address.classList.add('is-done');
    await wait(150);
    landStamp('found');
    mothball.setMood('proud', 1600);
    say(t('clerk.done'));
    emit('fixed', { edits: g.edits, best: g.best });
    offerLift();
  }

  function startTiles() {
    const segs = g.input.slice(1).split('/');
    const i = g.segIndex;
    const prefix = '/' + segs.slice(0, i).map((s) => s + '/').join('');
    const suffix = segs.slice(i + 1).map((s) => '/' + s).join('');
    const tiles = createTiles({
      el: address,
      prefix,
      typedSeg: g.typedSeg,
      targetSeg: g.targetSeg,
      suffix,
      t,
      onStep: (edit, left) => {
        emit('tile', { edit });
        if (left) say(`${t('clerk.fixedOne')} ${t('tiles.left', { n: left })}`);
      },
      onDone: delivered,
    });
    if (tiles.count() > 1) fixAll.hidden = false;
    fixAll.onclick = () => tiles.fixAll();
    tiles.focusFirst();
  }

  function startReaddress() {
    readdress.hidden = false;
    readdress.focus({ preventScroll: true });
    readdress.onclick = () => {
      const old = el('span', address.textContent, 'address__old');
      address.replaceChildren(old, el('span', g.best.path, 'address__text ch is-new'));
      address.setAttribute('aria-label', t('letter.addressLabel', { address: g.best.path }));
      delivered();
    };
  }

  function buildNote() {
    note.replaceChildren();
    if (g.status === 'found') {
      const p = g.best;
      note.append(
        el('p', t('note.dear')),
        el('p', t('note.moved', { path: p.path })),
        el('p', p.blurb[lang()] || p.blurb.en),
        el('p', t('note.sign', { title: title(p) }), 'sig'),
      );
      const go = el('p', null, 'note__go');
      go.append(link(p.path, t('note.go'), 'btn btn--ink'));
      note.append(go);
      return;
    }
    if (g.status === 'maybe') {
      note.append(el('p', t('note.dear')), el('p', t('note.maybeLead')));
      const ul = el('ul');
      g.candidates.forEach((p) => {
        const li = el('li');
        li.append(link(p.path, `${title(p)} (${p.path})`));
        ul.append(li);
      });
      note.append(ul, el('p', '— Mothball', 'sig'));
      return;
    }
    const lead = g.status === 'bot' ? t('note.botLead') : t('note.noneLead');
    note.append(el('p', t('note.dear')), el('p', lead));
    const ul = el('ul');
    for (const [href, key] of [['/', 'note.noneHome'], ['/sitemap', 'note.noneMap'], ['/search', 'note.noneSearch']]) {
      if (g.status === 'bot' && href !== '/') continue;
      const li = el('li');
      li.append(link(href, t(key)));
      ul.append(li);
    }
    note.append(ul, el('p', '— Mothball', 'sig'));
  }

  lift.addEventListener('click', async () => {
    lift.hidden = true;
    buildNote();
    envelope.classList.add('is-open');
    note.hidden = false;
    if (!reducedMotion()) {
      note.classList.remove('is-rising');
      void note.offsetWidth;
      note.classList.add('is-rising');
    }
    note.focus({ preventScroll: true });
    note.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
    say(g.status === 'found' ? t('clerk.opened') : g.status === 'maybe' ? t('clerk.openedMaybe') : t('clerk.openedNone'));
    emit('opened', { status: g.status });
  });

  async function read() {
    state.step = 'reading';
    mothball.setMood('reading');
    const ex = g.explanation || {};
    const vars = { ...ex, title: ex.title ? title({ title: ex.title }) : '' };
    if (g.status === 'found') {
      say(t(`clerk.${ex.kind}`, vars));
      if (g.edits?.length) startTiles();
      else startReaddress();
      return;
    }
    const kind = g.status === 'bot' ? 'bot' : ex.kind === 'emoji' ? 'emoji' : ex.kind === 'prefix' ? 'prefix' : g.status;
    say(t(`clerk.${kind}`, vars));
    mothball.setMood(g.status === 'maybe' ? 'reading' : 'nervous', 2400);
    await wait(500);
    landStamp(g.status === 'maybe' ? 'maybe' : g.status === 'bot' ? 'bot' : 'none');
    offerLift();
  }

  bell.addEventListener('click', async () => {
    bell.classList.remove('is-ringing');
    void bell.offsetWidth;
    bell.classList.add('is-ringing');
    emit('ring', { step: state.step });
    if (state.step !== 'idle') return;
    state.step = 'ringing';
    bell.querySelector('.bell__label').textContent = t('bell.again');
    mothball.setMood('startled', 600);
    say(t('clerk.ringing'));
    await wait(750);
    read();
  });
}

function decodeURIComponentSafe(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

boot();
