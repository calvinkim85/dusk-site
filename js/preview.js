// Native sticky positioning gets a fixed runway. Scrolling never resizes the page.
(function () {
  const panes = document.getElementById('dusk-panes');
  const track = panes && panes.closest('.demo-track');
  if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const layer = panes.querySelector('.layer-night, .mac-night, .chrome-light-pane');
  if (!layer) return;
  // Settle the initial Light frame without animating from the static comparison.
  layer.style.transitionProperty = 'none';
  const figure = track.firstElementChild;
  let travel, timer;
  let start, width, height, sampleY = window.scrollY, sampleTime = 0;
  let speed = 0, initialRate = 1, rate = 1;
  panes.classList.add('is-live');

  // A fling can exhaust the sticky distance in a fraction of a second.
  // Keep the same figure on screen for the balance, without stopping the scroll.
  function release(ease = false) {
    window.clearTimeout(timer);
    timer = undefined;
    if (!track.classList.contains('holding')) return;
    track.classList.remove('holding');
    const over = window.scrollY - start - travel;
    if (ease && over > 0) {
      const shift = px => 'translateY(' + px + 'px)';
      const exit = over > height ? {transform: shift(over - 48), opacity: 0} : {transform: 'none'};
      figure.animate?.([{transform: shift(over)}, exit], {duration: 240, easing: 'ease-out'});
    }
  }

  function measure(event) {
    // Ignore small height changes from mobile browser controls during a swipe.
    if (event?.type === 'resize' && width === window.innerWidth &&
        Math.abs(height - window.innerHeight) < 120) return;
    if (event?.type === 'resize') release();
    width = window.innerWidth;
    height = window.innerHeight;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const center = (height - track.firstElementChild.offsetHeight) / 2;
    start = Math.max(24, Math.round(top - Math.max(8, center)));
    track.style.setProperty('--pin-top', (top - start) + 'px');
    travel = center < 8 ? 0 : Math.min(680, Math.round(height * .75));
    track.style.setProperty('--travel', travel + 'px');
  }

  function onScroll(event) {
    if (!panes.classList.contains('is-live')) return release();
    const y = window.scrollY;
    const delta = y - sampleY;
    const elapsed = event.timeStamp - sampleTime;
    // Measure a short stretch instead of reacting to one noisy trackpad frame.
    if (delta >= 72 || delta < 0 || elapsed > 180) {
      speed = delta / Math.max(40, Math.min(elapsed, 180));
      sampleY = y;
      sampleTime = event.timeStamp;
    }
    if (y < start) {
      if (y <= 0 || y < start - 48) {
        release();
        panes.classList.remove('play');
      }
      return;
    }
    const desired = speed >= .8 ? 2 : 1;
    if (!panes.classList.contains('play')) {
      layer.style.transitionProperty = '';
      initialRate = rate = desired;
      panes.style.setProperty('--reveal-duration', (2000 / rate) + 'ms');
      panes.classList.add('play');
      if (travel && !window.location.hash) timer = window.setTimeout(() => release(true), 1000);
    } else if (desired > rate) {
      // Accelerate in place, preserving the portion already revealed.
      rate = desired;
      for (const animation of layer.getAnimations?.() || []) {
        animation.updatePlaybackRate?.(rate / initialRate);
      }
    }
    if (timer === undefined) return;
    if (window.location.hash) return release();
    if (y < start + travel) {
      track.classList.remove('holding');
    } else if (!track.classList.contains('holding')) {
      const box = figure.getBoundingClientRect();
      track.style.setProperty('--scene-width', box.width + 'px');
      track.style.setProperty('--scene-height', box.height + 'px');
      track.classList.add('holding');
    }
  }

  measure();
  window.addEventListener('focusin', event => {
    if (timer !== undefined && !figure.contains(event.target)) release();
  });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure, { once: true });
  window.addEventListener('scroll', onScroll, { passive: true });
})();
