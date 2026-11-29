// Boots the post office: reads the broken address, asks the guesser where the page went,
// and runs the counter: ring the bell → fix the address → stamp → lift the flap → deliver.
// The sign, the ways out and the quick "Looking for X?" link work before any interaction.

import { guess } from './guesser.js';
import { t, has, applyStatic, setLang, detectLang, lang } from './i18n.js';
import { createMothball } from './mothball.js';
import { createTiles } from './letters.js';
import { createJar } from './jar.js';
import { createPostcards } from './postcards.js';
import { memory } from './memory.js';
import { sound, wireSounds } from './sound.js';
import { voice } from './voice.js';
import { createAlbum } from './album.js';
import { watchSecret } from './secret.js';
import { seedFrom } from './seed.js';
import { connectLive } from './live.js';
import { createWall } from './wall.js';
import { createIssue } from './issue.js';
import { swUrl } from './sw-url.js';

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

function decodeSafe(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

const title = (page) => page.title[lang()] || page.title.en;

async function boot() {
  setLang(detectLang(memory.pref('lang')));
  applyStatic();
  sound.setMuted(memory.pref('muted', false));
  wireSounds();

  const ledger = await readLedger();
  const g = guess(location.pathname + location.search, ledger);
  const before = memory.get();
  const lastLost = before.lost.find((p) => p !== g.input);
  const visit = memory.recordVisit(g.input).visits;
  const state = { g, step: 'idle', fixed: false, opened: false, visit };
  window.__bolp = state; // handy for tests and for curious people with the console open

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
  const quick = $('quick');

  const idleLine = () => {
    if (g.status === 'bot') return ['clerk.idleBot'];
    if (visit >= 3) return ['clerk.idleRegular', { n: visit }];
    if (visit === 2 && lastLost) return ['clerk.idleBack', { last: lastLost }];
    const hour = new Date().getHours(); // the visitor's own clock
    if (hour >= 23 || hour < 5) return ['clerk.idleNight'];
    return ['clerk.idle'];
  };
  let lastLine = [];
  const say = (...parts) => {
    lastLine = parts;
    line.textContent = parts.map(([k, v]) => t(k, v)).join(' ');
    voice.speak(line.textContent, lang());
  };

  const shown = g.input && g.input !== '/' ? g.input : decodeSafe(location.pathname);
  address.replaceChildren(el('span', shown, 'address__text'));
  address.setAttribute('aria-label', t('letter.addressLabel', { address: shown }));

  const letterNo = seedFrom(g.input).letterNo;

  // The commemorative issue: this lost address printed as its own stamp (not for robots).
  const issue = createIssue({ box: $('issue'), art: $('issue-art'), keep: $('issue-keep'), status: $('issue-status'), t });
  if (g.status !== 'bot') issue.show({ address: shown, target: g.best?.path || '', status: g.status });

  // As letters go back in, Mothball corrects the address in the browser's own address bar too.
  function rewriteBar(path, done) {
    try {
      if (/^\/[^\s]*$/.test(path)) history.replaceState(history.state, '', path);
    } catch {
      /* some embedded browsers refuse; the counter works the same */
    }
    document.title = done ? t('title.forwarded', { path }) : `404 · ${path.slice(0, 60)} — Bureau of Lost Pages`;
  }
  function stampFavicon() {
    const icon = document.querySelector('link[rel="icon"]');
    if (!icon) return;
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><path fill='#fff3c4' stroke='#36323f' stroke-width='4' d='M6 16h52v34H6z'/><path fill='none' stroke='#36323f' stroke-width='4' stroke-linejoin='round' d='M6 16l26 20 26-20'/><circle cx='48' cy='46' r='14' fill='#2f6e4f'/><path d='M41 46l5 5 9-10' fill='none' stroke='#fff' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/></svg>";
    icon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  // Filled on Cloudflare's edge from request.cf (see src/edge.js); missing when served without the Worker.
  const route = $('route');
  function renderRoute() {
    const { city, office, colo } = route.dataset;
    const key = city && office ? 'letter.routeFull' : city ? 'letter.routeCity' : office ? 'letter.routeOffice' : colo ? 'letter.routeColo' : '';
    route.hidden = !key;
    if (key) route.textContent = t(key, { city, office, colo });
  }
  function renderPostmark() {
    renderRoute();
    $('letter-no').textContent = t('letter.no', { no: `404-${letterNo}` });
    try {
      $('postmark-date').textContent = new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'short' }).format(new Date());
      // The big franking mark on the 404 keeps the post office's own (English, upper-case) lettering.
      $('pm-date').textContent = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date()).toUpperCase();
    } catch {
      /* keep the edge's date */
    }
    if (route.dataset.office || route.dataset.colo) $('pm-office').textContent = (route.dataset.office || route.dataset.colo).toUpperCase();
  }

  // Quick path for people who skip everything.
  function renderQuick() {
    if (g.status === 'found' && g.best) {
      quick.replaceChildren(el('span', t('quick.found', { title: title(g.best) })), link(g.best.path, t('quick.go', { path: g.best.path })));
      quick.hidden = false;
    } else if (g.status === 'maybe' && g.candidates.length) {
      quick.replaceChildren(el('span', t('quick.maybe')));
      g.candidates.forEach((p) => quick.append(link(p.path, title(p))));
      quick.hidden = false;
    }
  }

  // Back only makes sense when the visitor came from somewhere (not a fresh tab or a typed address).
  const back = $('back-btn');
  if (history.length > 1 && document.referrer) {
    back.hidden = false;
    back.addEventListener('click', () => history.back());
  }

  // Shared layer: loads in the background and never blocks the counter.
  // A random id for this tab, so the live counter can skip echoing our own letters back to us.
  const senderId = Math.random().toString(36).slice(2, 12).padEnd(8, '0');
  const jar = createJar({ t, lang, reducedMotion, senderId });
  const postcards = createPostcards({ t, lang, memory });
  jar.load();
  postcards.load();
  document.addEventListener('bolp:ring', () => postcards.unlock(), { once: true });

  // Live: other lost visitors at the counter right now, and their letters as they fix them.
  const liveBox = $('jar-live');
  let others = 0;
  const renderLive = () => {
    liveBox.hidden = others < 1;
    $('jar-live-text').textContent = others === 1 ? t('live.one') : t('live.many', { n: others });
  };
  // The sorting wall: letters coming back to the post office from everywhere, as they arrive.
  const wall = createWall({ group: $('arrivals'), box: $('wall'), text: $('wall-text'), t, lang, reducedMotion });
  connectLive({
    id: senderId,
    onPresence: (n) => {
      others = Math.max(0, n - 1);
      renderLive();
    },
    onLetters: (letters) => jar.receive(letters),
    onRecent: (items, n) => wall.recent(items, n),
    onArrival: (item, n) => {
      wall.arrive(item, n);
      emit('arrival', { item });
    },
  });
  document.addEventListener('bolp:lang', () => {
    renderLive();
    wall.render();
  });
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
    if (reducedMotion()) return emit('stamp', { kind });
    // The rubber stamp comes down, the ink lands a beat later, and the envelope takes the knock.
    for (const [node, cls] of [[envelope, 'is-stamping'], [stamp, 'is-landing']]) {
      node.classList.remove(cls);
      void node.offsetWidth;
      node.classList.add(cls);
    }
    setTimeout(() => {
      envelope.classList.remove('is-bumped');
      void envelope.offsetWidth;
      envelope.classList.add('is-bumped');
      emit('stamp', { kind });
      if (kind === 'found') burst(stamp, g.best.path.replace(/[^a-z]/g, ''));
    }, 200);
  }

  /** A few letters of the right address pop out of the fresh stamp. Decoration only. */
  function burst(from, letters) {
    if (!from.animate || !letters) return;
    const r = from.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    [...letters].slice(0, 8).forEach((ch, i, all) => {
      const s = el('span', ch, 'burst');
      s.setAttribute('aria-hidden', 'true');
      document.body.append(s);
      const angle = (i / all.length) * Math.PI * 2 - Math.PI / 2;
      const dx = Math.cos(angle) * (60 + (i % 3) * 18);
      const dy = Math.sin(angle) * (50 + (i % 2) * 22);
      s.animate([
        { transform: `translate(${x}px, ${y}px) scale(0.4)`, opacity: 0 },
        { transform: `translate(${x + dx * 0.7}px, ${y + dy * 0.7}px) scale(1.2) rotate(${(i % 2 ? 1 : -1) * 25}deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${x + dx}px, ${y + dy + 26}px) scale(0.9) rotate(${(i % 2 ? 1 : -1) * 60}deg)`, opacity: 0 },
      ], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => s.remove(), () => s.remove());
    });
  }

  function offerLift() {
    lift.hidden = false;
    lift.focus();
  }

  async function delivered() {
    state.fixed = true;
    fixAll.hidden = true;
    readdress.hidden = true;
    address.classList.add('is-done');
    if (g.best) rewriteBar(g.best.path, true);
    stampFavicon();
    await wait(150);
    landStamp('found');
    mothball.setMood('proud', 1600);
    say(['clerk.done']);
    emit('fixed', { edits: g.edits, best: g.best });
    offerLift();
  }

  let tiles = null;
  function startTiles() {
    const segs = g.input.slice(1).split('/');
    const i = g.segIndex;
    tiles = createTiles({
      el: address,
      prefix: '/' + segs.slice(0, i).map((s) => s + '/').join(''),
      typedSeg: g.typedSeg,
      targetSeg: g.targetSeg,
      suffix: segs.slice(i + 1).map((s) => '/' + s).join(''),
      t,
      onStep: (edit, left) => {
        emit('tile', { edit });
        if (left && tiles) rewriteBar(tiles.address(), false);
        if (left) say(['clerk.fixedOne'], ['tiles.left', { n: left }]);
      },
      onDone: delivered,
    });
    if (tiles.count() > 1) fixAll.hidden = false;
    fixAll.onclick = () => tiles.fixAll();
    tiles.focusFirst();
  }

  function startReaddress() {
    readdress.hidden = false;
    readdress.focus();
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
      const deliver = link(p.path, t('note.go'), 'btn btn--ink');
      // Tell the destination page (this tab only) that Mothball delivered this letter.
      deliver.addEventListener('click', () => {
        try {
          sessionStorage.setItem('bolp:delivered', JSON.stringify({ from: g.input.slice(0, 60), to: p.path, at: Date.now() }));
        } catch {
          /* no storage, no banner; the link still works */
        }
      });
      go.append(deliver);
      note.append(go);
      // P.S. from the museum: near misses hang in the Dead Letter Office (src/museum.js decides which).
      const ps = el('p', null, 'note__ps');
      ps.hidden = true;
      note.append(ps);
      showExhibit(ps);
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
    note.append(el('p', t('note.dear')), el('p', g.status === 'bot' ? t('note.botLead') : t('note.noneLead')));
    const ul = el('ul');
    for (const [href, key] of [['/', 'note.noneHome'], ['/sitemap', 'note.noneMap'], ['/search', 'note.noneSearch']]) {
      if (g.status === 'bot' && href !== '/') continue;
      const li = el('li');
      li.append(link(href, t(key)));
      ul.append(li);
    }
    note.append(ul, el('p', '— Mothball', 'sig'));
  }

  let exhibit = null;
  async function showExhibit(ps) {
    try {
      if (!exhibit) {
        const r = await fetch(`/api/exhibit?path=${encodeURIComponent(g.input)}`, { headers: { accept: 'application/json' } });
        if (!r.ok) return;
        const x = await r.json();
        if (!Number.isInteger(x.id)) return;
        exhibit = { id: x.id, seen: Number(x.seen) || 1 };
      }
      const no = String(exhibit.id).padStart(4, '0');
      ps.replaceChildren(
        el('span', t('note.ps', { no, n: exhibit.seen })),
        ' ',
        link(`/dead-letters#exhibit-${exhibit.id}`, t('note.psLink')),
      );
      ps.hidden = false;
    } catch {
      /* offline or no museum: the note is complete without a P.S. */
    }
  }

  lift.addEventListener('click', () => {
    lift.hidden = true;
    state.opened = true;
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
    say([g.status === 'found' ? 'clerk.opened' : g.status === 'maybe' ? 'clerk.openedMaybe' : 'clerk.openedNone']);
    emit('opened', { status: g.status });
  });

  async function read() {
    state.step = 'reading';
    mothball.setMood('reading');
    const ex = g.explanation || {};
    const vars = { ...ex, title: ex.title ? title({ title: ex.title }) : '' };
    if (g.status === 'found') {
      say([`clerk.${ex.kind}`, vars]);
      if (g.edits?.length) startTiles();
      else startReaddress();
      return;
    }
    // Special answers (emoji, prefix, meta, bot) have their own line; otherwise speak for the status.
    const kind = has(`clerk.${ex.kind}`) ? ex.kind : g.status;
    say([`clerk.${kind}`, vars]);
    mothball.setMood(g.status === 'maybe' ? 'reading' : 'nervous', 2400);
    await wait(500);
    landStamp(g.status === 'maybe' ? 'maybe' : g.status === 'bot' ? 'bot' : 'none');
    offerLift();
  }

  bell.addEventListener('click', async () => {
    bell.classList.remove('is-ringing');
    void bell.offsetWidth;
    bell.classList.add('is-ringing');
    bell.classList.add('is-rung'); // the bell stops calling once it has been rung
    emit('ring', { step: state.step, at: performance.now() });
    if (state.step !== 'idle') return;
    state.step = 'ringing';
    bell.querySelector('.bell__label').textContent = t('bell.again');
    mothball.setMood('startled', 600);
    say(['clerk.ringing']);
    await wait(750);
    read();
  });

  // ---------- Top bar: language, sound, voice ----------
  const soundBtn = $('sound-toggle');
  const voiceBtn = $('voice-toggle');
  // A toggle keeps one name ("Sound") and reports its state with aria-pressed; the on/off text is visual only.
  function renderToggle(btn, key, on) {
    btn.querySelector('.switch__label').textContent = t(key);
    btn.querySelector('.switch__state').textContent = t(on ? 'controls.on' : 'controls.off');
    btn.setAttribute('aria-pressed', String(on));
  }
  function renderControls() {
    const opts = [...document.querySelectorAll('#langs [data-lang]')];
    opts.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang())));
    $('langs').style.setProperty('--i', String(Math.max(0, opts.findIndex((b) => b.dataset.lang === lang()))));
    $('langs').setAttribute('aria-label', t('controls.lang'));
    renderToggle(soundBtn, 'controls.sound', !sound.isMuted());
    renderToggle(voiceBtn, 'controls.voice', voice.isEnabled());
  }
  if (voice.available()) voice.setEnabled(memory.pref('voice', false));
  else voiceBtn.hidden = true;
  soundBtn.addEventListener('click', () => {
    const mute = !sound.isMuted();
    sound.setMuted(mute);
    memory.setPref('muted', mute);
    if (mute) say(['clerk.quiet']);
    else {
      sound.unlock();
      sound.play('tile');
    }
    renderControls();
  });
  voiceBtn.addEventListener('click', () => {
    voice.setEnabled(!voice.isEnabled());
    memory.setPref('voice', voice.isEnabled());
    renderControls();
    if (voice.isEnabled()) voice.speak(t('clerk.voiceHello'), lang());
  });

  function rerender() {
    applyStatic();
    renderControls();
    renderPostmark();
    renderQuick();
    if (state.step !== 'idle') bell.querySelector('.bell__label').textContent = t('bell.again');
    if (lastLine.length) line.textContent = lastLine.map(([k, v]) => t(k, v)).join(' ');
    else line.textContent = t(...idleLine());
    if (!stamp.hidden) stamp.textContent = t(`stamp.${stamp.dataset.kind}`);
    if (state.opened) buildNote();
    if (tiles && !state.fixed) tiles.render();
    else if (!tiles) address.setAttribute('aria-label', t('letter.addressLabel', { address: address.textContent }));
    jar.render();
    postcards.render();
    issue.render();
    if (state.step !== 'idle' && !$('pc-text').disabled) postcards.unlock();
    emit('lang', { lang: lang() });
  }
  for (const b of document.querySelectorAll('#langs [data-lang]')) {
    b.addEventListener('click', () => {
      setLang(b.dataset.lang);
      memory.setPref('lang', lang());
      rerender();
    });
  }

  renderControls();
  renderPostmark();
  renderQuick();
  say(idleLine());

  // ---------- Stamp album, the sorting room, offline ----------
  const album = createAlbum({ t, memory });
  const giveStamp = (id) => {
    if (album.give(id)) $('album-status').textContent = t('album.got', { name: t(`album.${id}`) });
  };
  if (visit >= 3) giveStamp('regular');
  document.addEventListener('bolp:ring', () => giveStamp('first'), { once: true });
  document.addEventListener('bolp:stamp', (e) => giveStamp({ found: 'forwarded', maybe: 'try', none: 'returned', bot: 'returned' }[e.detail.kind]));
  document.addEventListener('bolp:lang', () => album.render());

  const room = $('sorting-room');
  watchSecret(() => {
    emit('secret');
    sound.unlock();
    const pile = $('sr-pile');
    pile.replaceChildren();
    const lost = memory.get().lost;
    if (lost.length) lost.forEach((p) => pile.append(el('li', p)));
    else pile.append(el('li', t('secret.pileEmpty')));
    giveStamp('rare');
    say(['clerk.secret']);
    if (typeof room.showModal === 'function' && !room.open) room.showModal();
    else room.setAttribute('open', '');
  });

  const banner = $('offline-banner');
  const net = () => (banner.hidden = navigator.onLine !== false);
  addEventListener('online', net);
  addEventListener('offline', net);
  net();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => navigator.serviceWorker.register(swUrl()).catch(() => {}));
  }
  emit('ready', { g });
}

boot();
