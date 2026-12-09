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
    var step = function (dir) {
      var f = strip.querySelectorAll('figure');
      if (!f.length) return;
      var x = strip.scrollLeft, o = f[0].offsetLeft, t = null, i;
      if (dir > 0) { for (i = 0; i < f.length; i++) { if (f[i].offsetLeft - o > x + 2) { t = f[i]; break; } } }
      else { for (i = f.length - 1; i >= 0; i--) { if (f[i].offsetLeft - o < x - 2) { t = f[i]; break; } } }
      var m = strip.scrollWidth - strip.clientWidth, left;
      if (dir > 0 && (x >= m - 2 || !t)) left = 0;
      else if (dir < 0 && x <= 2) left = m;
      else if (t) left = t.offsetLeft - o;
      else return;
      strip.scrollTo({ left: left, behavior: behavior() });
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
