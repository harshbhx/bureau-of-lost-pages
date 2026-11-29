// The stamp album: stamps this browser has collected at the counter (stored locally only).
// Delivering, returning, a third visit and the sorting room each give a different stamp.

export const STAMPS = ['first', 'forwarded', 'try', 'returned', 'regular', 'rare'];

export function createAlbum({ t, memory }) {
  const section = document.getElementById('album');
  const list = document.getElementById('album-stamps');
  const count = document.getElementById('album-count');

  function render(fresh) {
    const have = memory.get().stamps || [];
    section.hidden = have.length === 0;
    count.textContent = t('album.count', { n: have.length, total: STAMPS.length });
    list.replaceChildren();
    for (const id of STAMPS) {
      const li = document.createElement('li');
      const got = have.includes(id);
      li.className = `mini-stamp mini-stamp--${id}${got ? '' : ' is-missing'}${fresh === id ? ' is-new' : ''}`;
      li.textContent = got ? t(`album.${id}`) : '?';
      li.setAttribute('aria-label', got ? t(`album.${id}`) : t('album.missing'));
      list.append(li);
    }
  }

  function give(id) {
    const added = memory.addStamp(id);
    render(added ? id : undefined);
    return added;
  }

  render();
  return { give, render };
}
