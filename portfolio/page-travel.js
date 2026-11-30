const returnKey = 'portfolio-scene-return';
const motion = matchMedia('(prefers-reduced-motion: reduce)');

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
