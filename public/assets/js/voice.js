// Mothball's voice through the browser's built-in speech (no network, no keys).
// Off by default; the text bubble always shows every line, so the voice is only a bonus.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let enabled = false;
let voices = [];

function load() {
  try {
    voices = synth ? synth.getVoices() : [];
  } catch {
    voices = [];
  }
}
if (synth) {
  load();
  synth.addEventListener?.('voiceschanged', load);
}

function pick(lang) {
  const want = { en: 'en', hi: 'hi', es: 'es' }[lang] || 'en';
  return voices.find((v) => v.lang?.toLowerCase().startsWith(want) && /female|zira|samantha|google/i.test(v.name))
    || voices.find((v) => v.lang?.toLowerCase().startsWith(want))
    || null;
}

export const voice = {
  available: () => !!synth && typeof window.SpeechSynthesisUtterance === 'function',
  hasLang: (lang) => !!pick(lang),
  setEnabled(v) {
    enabled = !!v && voice.available();
    if (!enabled) synth?.cancel();
  },
  isEnabled: () => enabled,
  speak(text, lang) {
    if (!enabled || !text) return;
    try {
      synth.cancel();
      const v = pick(lang);
      // One sentence per utterance keeps long lines from being cut off on some engines.
      for (const part of String(text).match(/[^.!?।¡¿]+[.!?।]*/g) || [text]) {
        const u = new SpeechSynthesisUtterance(part.trim());
        if (v) u.voice = v;
        u.lang = v?.lang || { en: 'en-GB', hi: 'hi-IN', es: 'es-ES' }[lang] || 'en-GB';
        u.rate = 1.04;
        u.pitch = 1.45;
        synth.speak(u);
      }
    } catch {
      /* speech is a bonus */
    }
  },
};
