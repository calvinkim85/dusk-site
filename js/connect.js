/* The "One switch, two parts" illustration on the home page. Without this file it is a still picture in Dark and its
   buttons stay hidden. With it, the Light and Dark buttons change the illustration only (never the visitor's own
   appearance), at once. Nothing plays by itself. */
(function () {
  var figure = document.getElementById('connect');
  if (!figure) return;
  var buttons = figure.querySelectorAll('[data-set]');

  function show(mode) {
    figure.setAttribute('data-mode', mode);
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-set') === mode));
    }
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function (event) { show(event.currentTarget.getAttribute('data-set')); });
  }
  figure.classList.add('is-live');
})();
