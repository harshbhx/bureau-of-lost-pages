// Local memory for this browser only (never sent anywhere): preferences, visit count,
// the last few lost addresses, and the stamps collected. Every access is wrapped, because
// storage can be missing or throw (private modes, blocked cookies).

const KEY = 'bolp:v1';
let cache = null;

function read() {
  if (cache) return cache;
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    data = {};
  }
  cache = { visits: 0, lost: [], stamps: [], prefs: {}, ...data };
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
