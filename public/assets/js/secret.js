// A secret for the curious: ring the bell four times, pause, then four more (4 · 0 · 4),
// or type 404 anywhere outside a text field. It opens the sorting room, where the rare stamp lives.

export function watchSecret(onFound) {
  let rings = [];
  let typed = '';
  let found = false;

  function check() {
    // Split rings into groups by pauses of 0.9 s or more.
    const groups = [];
    let cur = [];
    rings.forEach((t, i) => {
      if (i && t - rings[i - 1] >= 900) {
        groups.push(cur);
        cur = [];
      }
      cur.push(t);
    });
    groups.push(cur);
    const n = groups.length;
    if (n >= 2 && groups[n - 1].length === 4 && groups[n - 2].length === 4) {
      const gap = groups[n - 1][0] - groups[n - 2][3];
      if (gap >= 1300) fire('bell');
    }
  }

  function fire(how) {
    if (found) return;
    found = true;
    onFound(how);
    setTimeout(() => {
      found = false;
      rings = [];
    }, 1500);
  }

  document.addEventListener('bolp:ring', (e) => {
    rings.push(e.detail?.at ?? performance.now());
    rings = rings.slice(-12);
    check();
  });

  addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!/^[0-9]$/.test(e.key)) return;
    typed = (typed + e.key).slice(-3);
    if (typed === '404') {
      typed = '';
      fire('keys');
    }
  });
}
