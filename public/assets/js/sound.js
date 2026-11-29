// Small synthesised sounds (no audio files): bell, tile click, stamp, flap and jar clink.
// The audio context is only created inside the first bell press (a user gesture), and a visible
// toggle mutes everything. Sounds follow the counter's bolp:* events.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone({ freq, type = 'sine', at = 0, attack = 0.005, decay = 0.4, gain = 0.3, slide = 0 }) {
  const c = ctx;
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + decay);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + attack + decay + 0.05);
}

function noise({ at = 0, decay = 0.15, gain = 0.2, freq = 1200, q = 0.8 }) {
  const c = ctx;
  const t0 = c.currentTime + at;
  const len = Math.ceil(c.sampleRate * (decay + 0.05));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
  src.connect(f).connect(g).connect(master);
  src.start(t0);
}

const vary = (x) => x * (0.97 + Math.random() * 0.06);

const RECIPES = {
  bell() {
    const f = vary(1568);
    tone({ freq: f, decay: 1.4, gain: 0.28 });
    tone({ freq: f * 2.76, decay: 0.6, gain: 0.08 });
    tone({ freq: f * 5.4, decay: 0.25, gain: 0.04 });
  },
  tile() {
    tone({ freq: vary(880), type: 'triangle', decay: 0.09, gain: 0.25, slide: 1.5 });
  },
  pluck() {
    tone({ freq: vary(660), type: 'triangle', decay: 0.12, gain: 0.22, slide: 0.5 });
  },
  stamp() {
    tone({ freq: 120, type: 'sine', decay: 0.18, gain: 0.5, slide: 0.5 });
    noise({ decay: 0.08, gain: 0.25, freq: 900 });
  },
  flap() {
    noise({ decay: 0.35, gain: 0.12, freq: 2400, q: 0.5 });
    tone({ freq: 520, decay: 0.3, gain: 0.05, slide: 1.6, at: 0.05 });
  },
  clink() {
    [2093, 2637, 3136].forEach((f, i) => tone({ freq: vary(f), decay: 0.25, gain: 0.08, at: i * 0.07 }));
  },
  sorry() {
    tone({ freq: 392, type: 'triangle', decay: 0.18, gain: 0.15 });
    tone({ freq: 330, type: 'triangle', decay: 0.3, gain: 0.15, at: 0.16 });
  },
  secret() {
    [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', decay: 0.35, gain: 0.12, at: i * 0.11 }));
  },
};

export const sound = {
  unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume().catch(() => {});
  },
  play(name) {
    if (muted || !ctx || !RECIPES[name]) return;
    try {
      RECIPES[name]();
    } catch {
      /* never let audio break the page */
    }
  },
  setMuted(v) {
    muted = !!v;
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.02);
  },
  isMuted: () => muted,
};

export function wireSounds() {
  document.addEventListener('bolp:ring', () => {
    sound.unlock();
    sound.play('bell');
  });
  document.addEventListener('bolp:tile', (e) => sound.play(e.detail?.edit?.op === 'delete' ? 'pluck' : 'tile'));
  document.addEventListener('bolp:stamp', (e) => sound.play(e.detail?.kind === 'found' ? 'stamp' : 'sorry'));
  document.addEventListener('bolp:opened', () => sound.play('flap'));
  document.addEventListener('bolp:fixed', () => setTimeout(() => sound.play('clink'), 1000));
  document.addEventListener('bolp:secret', () => sound.play('secret'));
}
