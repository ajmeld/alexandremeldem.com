/* alexandremeldem.com — small progressive enhancement only.
   The page works fully without this file. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function behavior() { return reduceMotion && reduceMotion.matches ? 'auto' : 'smooth'; }

  /* ---- Photo band: an endless strip of photos ----
     Scroll, swipe or drag sideways and the first photo follows the last.
     How: the set of photos is repeated on both sides. Whenever scrolling comes to rest,
     the strip jumps back by exactly one set, which cannot be seen because the sets are
     identical. Without this script the strip simply ends at the last photo. */
  var strip = document.getElementById('photo-strip');
  if (strip && strip.querySelector('figure')) {
    var originals = Array.prototype.slice.call(strip.querySelectorAll('figure'));
    var COPIES = 2;   /* repeated sets on each side of the real one */
    var makeCopy = function () {
      var frag = document.createDocumentFragment();
      originals.forEach(function (f) {
        var c = f.cloneNode(true), img = c.querySelector('img');
        c.classList.add('photo--clone');
        c.setAttribute('aria-hidden', 'true');   /* screen readers meet each photo once */
        if (img) img.alt = '';
        frag.appendChild(c);
      });
      return frag;
    };
    for (var k = 0; k < COPIES; k++) {
      strip.insertBefore(makeCopy(), strip.firstChild);
      strip.appendChild(makeCopy());
    }

    var all = strip.querySelectorAll('figure'), count = originals.length;
    var period = 0, home = 0;                 /* width of one set; position of the real first photo */
    var drag = null, touching = false, settleTimer = null, resizeTimer = null;
    var stop = function (i) { return all[i].offsetLeft - all[0].offsetLeft; };   /* resting position of photo i */

    /* Put the position back inside the real set, a whole set at a time. */
    var wrap = function () {
      if (!period) return 0;
      var x = strip.scrollLeft, shift = 0;
      while (x + shift < home - period / 2) shift += period;
      while (x + shift >= home + period / 2) shift -= period;
      if (shift) strip.scrollLeft = x + shift;
      return shift;
    };
    var place = function () {
      var rel = period ? (strip.scrollLeft - home) / period : 0;
      period = stop(count);
      home = COPIES * period;
      strip.scrollLeft = home + rel * period;
    };
    var settled = function () {
      if (drag || touching) return;
      strip.classList.remove('is-dragging');
      wrap();
    };
    var settleSoon = function (ms) { clearTimeout(settleTimer); settleTimer = setTimeout(settled, ms); };

    place();
    var hasScrollEnd = 'onscrollend' in window;
    if (hasScrollEnd) strip.addEventListener('scrollend', settled);
    strip.addEventListener('scroll', function () {
      var x = strip.scrollLeft, max = strip.scrollWidth - strip.clientWidth;
      if (x < period / 2 || x > max - period / 2) {       /* about to run out of photos: jump now */
        var shift = wrap();
        if (drag && shift) drag.left += shift;
      }
      if (!hasScrollEnd) settleSoon(140);
    }, { passive: true });
    strip.addEventListener('touchstart', function () { touching = true; }, { passive: true });
    var touchDone = function () { touching = false; settleSoon(160); };
    strip.addEventListener('touchend', touchDone, { passive: true });
    strip.addEventListener('touchcancel', touchDone, { passive: true });
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(place, 120); });

    /* Mouse: drag the band sideways. On release it comes to rest on the nearest photo. */
    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });
    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: strip.scrollLeft, moved: false };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 4) return;
        drag.moved = true;
        strip.classList.add('is-dragging');
      }
      strip.scrollLeft = drag.left - dx;
    });
    var release = function () {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      if (!moved) return;
      var x = strip.scrollLeft, best = x, gap = Infinity, i, v;
      for (i = 0; i < all.length; i++) { v = stop(i); if (Math.abs(v - x) < gap) { gap = Math.abs(v - x); best = v; } }
      if (gap < 1) { settled(); return; }
      strip.scrollTo({ left: best, behavior: behavior() });
      settleSoon(700);                                     /* in case no scroll-end event arrives */
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);

    /* Keyboard: with the band focused, the arrow keys move one photo at a time. */
    strip.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      wrap();
      var x = strip.scrollLeft, forward = e.key === 'ArrowRight', target = null, i, v;
      for (i = 0; i < all.length; i++) {
        v = stop(i);
        if (forward && v > x + 2) { target = v; break; }
        if (!forward && v < x - 2) target = v;
      }
      if (target !== null) strip.scrollTo({ left: target, behavior: behavior() });
    });

    /* Load every photo shortly before the band comes into view, so a fast swipe never shows a gap. */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        Array.prototype.forEach.call(strip.querySelectorAll('img'), function (img) { img.loading = 'eager'; });
      }, { rootMargin: '600px 0px' });
      io.observe(strip);
    }
  }

  /* ---- Terrain: the map slides on a diagonal while the page scrolls ----
     Browsers that can tie an animation to scrolling do this in styles.css alone.
     This gives the same movement to the browsers that cannot. */
  var map = document.querySelector('.terrain__map');
  var cssCanSlide = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
  if (map && !cssCanSlide && !(reduceMotion && reduceMotion.matches)) {
    var roomX = 0, roomY = 0, queued = false;
    var measure = function () {            /* the spare terrain past each edge, set in styles.css */
      var cs = window.getComputedStyle(map);
      roomX = -parseFloat(cs.left) || 0;
      roomY = -parseFloat(cs.top) || 0;
    };
    var slide = function () {
      queued = false;
      var max = root.scrollHeight - root.clientHeight;
      var y = window.pageYOffset || root.scrollTop || 0;
      var t = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;      /* 0 at the top of the page, 1 at the bottom */
      var k = 1 - 2 * t;
      map.style.transform = 'translate3d(' + (roomX * k).toFixed(2) + 'px,' + (roomY * k).toFixed(2) + 'px,0)';
    };
    var slideSoon = function () { if (!queued) { queued = true; window.requestAnimationFrame(slide); } };
    measure(); slide();
    window.addEventListener('scroll', slideSoon, { passive: true });
    window.addEventListener('resize', function () { measure(); slideSoon(); });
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
