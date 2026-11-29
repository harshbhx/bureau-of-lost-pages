// Mothball's body language: eyes and antennae follow the pointer (moths follow light),
// random blinks, and moods set as data-mood on the scene. Everything pauses when the tab is hidden.

export function createMothball(scene) {
  const mb = scene.querySelector('#mb');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  let target = { x: 0, y: 0 };
  let blinkTimer = 0;
  let moodTimer = 0;

  function setMood(mood, ms = 0) {
    clearTimeout(moodTimer);
    // Restart CSS animations tied to the mood by toggling the attribute off for one frame.
    scene.removeAttribute('data-mood');
    void scene.offsetWidth;
    scene.dataset.mood = mood;
    if (ms) moodTimer = setTimeout(() => scene.removeAttribute('data-mood'), ms);
  }

  function look() {
    raf = 0;
    if (!mb) return;
    const r = scene.getBoundingClientRect();
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.4;
    const dx = target.x - cx;
    const dy = target.y - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, dist / 260);
    mb.style.setProperty('--px', `${((dx / dist) * 3.2 * reach).toFixed(2)}px`);
    mb.style.setProperty('--py', `${((dy / dist) * 2.6 * reach).toFixed(2)}px`);
    const tilt = Math.max(-14, Math.min(14, (dx / 30) | 0));
    mb.style.setProperty('--ant-l', `${tilt - 4}deg`);
    mb.style.setProperty('--ant-r', `${tilt + 4}deg`);
  }

  function onPointer(e) {
    target = { x: e.clientX, y: e.clientY };
    if (!raf) raf = requestAnimationFrame(look);
  }

  function blink() {
    if (!mb || document.hidden || reduced.matches) return schedule();
    mb.classList.remove('is-blinking');
    void mb.getBoundingClientRect();
    mb.classList.add('is-blinking');
    schedule();
  }
  function schedule() {
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(blink, 2600 + Math.random() * 3600);
  }

  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('pointerdown', onPointer, { passive: true });
  // Keyboard users: look at whatever has focus.
  addEventListener('focusin', (e) => {
    const r = e.target.getBoundingClientRect?.();
    if (r) onPointer({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(blinkTimer) : schedule()));
  schedule();

  return { setMood };
}
