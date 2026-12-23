// Keep native scrolling. The track only grows by the distance used during the reveal.
(function () {
  const panes = document.getElementById('dusk-panes');
  const track = panes && panes.closest('.demo-track');
  if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const duration = 2000;
  let start, until = 0, travel = 0;
  panes.style.setProperty('--reveal-duration', duration + 'ms');
  panes.classList.add('is-live');

  let width;
  function measure(event) {
    // Mobile browser bars can resize the viewport in the middle of a swipe.
    if (event && event.type === 'resize' && event.timeStamp < until && width === window.innerWidth) return;
    width = window.innerWidth;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const center = (window.innerHeight - track.firstElementChild.offsetHeight) / 2;
    start = Math.max(24, Math.round(top - Math.max(8, center)));
    track.style.setProperty('--pin-top', (top - start) + 'px');
  }

  function onScroll(event) {
    if (!panes.classList.contains('is-live')) return;
    const distance = window.scrollY - start;
    if (distance < 0) {
      if (window.scrollY === 0 || distance < -48) {
        if (panes.classList.contains('play')) measure();
        panes.classList.remove('play');
        travel = until = 0;
        track.style.setProperty('--travel', '0px');
      }
      return;
    }
    if (!panes.classList.contains('play')) {
      panes.classList.add('play');
      // A deep link or a scene taller than the screen must remain freely scrollable.
      if (window.location.hash || track.firstElementChild.offsetHeight > window.innerHeight) return;
      until = event.timeStamp + duration;
    }
    if (window.location.hash) until = 0;
    if (event.timeStamp >= until || distance < travel) return;
    // Leave an escape for a deliberate long swipe. Never add unused space after release.
    travel = Math.min(distance, window.innerHeight * 1.5);
    track.style.setProperty('--travel', travel + 'px');
  }

  measure();
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure, { once: true });
  window.addEventListener('scroll', onScroll, { passive: true });
})();
