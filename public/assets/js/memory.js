// Local memory for this browser only (never sent anywhere): preferences, visit count,
// the last few lost addresses, and the stamps collected. Every access is wrapped, because
// storage can be missing or throw (private modes, blocked cookies).

const KEY = 'bolp:v1';
let cache = null;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const strings = (v, max) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, max) : []);

/** Stored data can be missing, corrupted or edited by hand, so every field is checked on the way in. */
function read() {
  if (cache) return cache;
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    data = {};
  }
  if (!isObject(data)) data = {};
  cache = {
    visits: Number.isFinite(data.visits) && data.visits > 0 ? Math.floor(data.visits) : 0,
    firstSeen: Number.isFinite(data.firstSeen) ? data.firstSeen : 0,
    lastSeen: Number.isFinite(data.lastSeen) ? data.lastSeen : 0,
    lost: strings(data.lost, 10).map((p) => p.slice(0, 121)),
    stamps: strings(data.stamps, 12),
    notes: strings(data.notes, 3).map((n) => n.slice(0, 80)),
    prefs: isObject(data.prefs) ? data.prefs : {},
  };
  return cache;
}

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* storage unavailable: keep it in memory for this visit */
  }
}

export const memory = {
  get: () => read(),
  pref(key, fallback) {
    const v = read().prefs[key];
    return v === undefined ? fallback : v;
  },
  setPref(key, value) {
    read().prefs[key] = value;
    write();
  },
  /** Count this visit once per page load and remember the address (last 10, unique). */
  recordVisit(path) {
    const m = read();
    m.visits += 1;
    m.lastSeen = Date.now();
    m.firstSeen = m.firstSeen || m.lastSeen;
    m.lost = [path, ...m.lost.filter((p) => p !== path)].slice(0, 10);
    write();
    return m;
  },
  /** Remember the visitor's own postcards (last 3) so they can see them while they wait for review. */
  addNote(text) {
    const m = read();
    m.notes = [text, ...m.notes.filter((n) => n !== text)].slice(0, 3);
    write();
  },
  addStamp(id) {
    const m = read();
    if (!m.stamps.includes(id)) {
      m.stamps.push(id);
      write();
      return true;
    }
    return false;
  },
};
