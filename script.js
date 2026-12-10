/* alexandremeldem.com — small progressive enhancement only.
   The page works fully without this file. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function behavior() { return reduceMotion && reduceMotion.matches ? 'auto' : 'smooth'; }

  /* ---- Photo strip: one photo per step, looping at both ends ---- */
  var strip = document.getElementById('photo-strip');
  if (strip) {
    /* Stops are the scroll positions the strip can rest at, one per photo,
       capped at the end of the strip. Prev/Next walk through them in a circle. */
    var at = 0, busy = null;
    var stops = function () {
      var f = strip.querySelectorAll('figure'), m = Math.max(0, strip.scrollWidth - strip.clientWidth), out = [], i, v;
      for (i = 0; i < f.length; i++) {
        v = Math.min(f[i].offsetLeft - f[0].offsetLeft, m);
        if (!out.length || v > out[out.length - 1] + 2) out.push(v);
      }
      return out.length ? out : [0];
    };
    var nearest = function (list, x) {
      var best = 0, i;
      for (i = 1; i < list.length; i++) { if (Math.abs(list[i] - x) < Math.abs(list[best] - x)) best = i; }
      return best;
    };
    var step = function (dir) {
      var list = stops();
      if (busy === null) at = nearest(list, strip.scrollLeft);   /* pick up from a swipe */
      at = (at + dir + list.length) % list.length;
      clearTimeout(busy); busy = setTimeout(function () { busy = null; }, 700);
      strip.scrollTo({ left: list[at], behavior: behavior() });
    };
    var buttons = document.querySelectorAll('[data-photos]');
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].addEventListener('click', function (e) {
        step(e.currentTarget.getAttribute('data-photos') === 'next' ? 1 : -1);
      });
    }
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
  }

  /* ---- E-mail button: still a mailto link, also copies the address ---- */
  var mail = document.querySelector('[data-copy]');
  if (mail && navigator.clipboard && navigator.clipboard.writeText) {
    var label = mail.querySelector('.copy__label') || mail;
    var original = label.textContent, timer = null;
    mail.addEventListener('click', function () {
      try {
        navigator.clipboard.writeText(mail.getAttribute('data-copy')).then(function () {
          /* keep the link's width so nothing jumps */
          if (!mail.style.minWidth) mail.style.minWidth = mail.offsetWidth + 'px';
          label.textContent = 'Copied';
          clearTimeout(timer);
          timer = setTimeout(function () { label.textContent = original; mail.style.minWidth = ''; }, 1800);
        }).catch(function () {});
      } catch (err) {}
    });
  }

})();
