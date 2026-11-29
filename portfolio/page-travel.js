const returnKey = 'portfolio-scene-return';
const motion = matchMedia('(prefers-reduced-motion: reduce)');

export function consumeSceneReturn() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(returnKey));
    sessionStorage.removeItem(returnKey);
    if (!motion.matches && saved && Date.now() - saved.time < 8000) return saved.from;
  } catch {
    // The homepage can still open normally when storage is unavailable.
  }
  return null;
}

if (!document.body.classList.contains('home')) {
  let leaving = false;

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-travel]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
      || event.altKey || event.shiftKey || motion.matches) return;

    event.preventDefault();
    if (leaving) return;
    leaving = true;
    document.body.dataset.departure = link.dataset.travel;
    setTimeout(() => {
      if (link.dataset.travel === 'scene') {
        try {
          sessionStorage.setItem(returnKey, JSON.stringify({ from: location.pathname, time: Date.now() }));
        } catch {
          // The departure animation still works without storage.
        }
      }
      location.assign(link.href);
    }, 360);
  });

  window.addEventListener('pageshow', () => {
    leaving = false;
    delete document.body.dataset.departure;
  });
}
