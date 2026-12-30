/* ==========================================================
   Jesse Becker - Personal Site  |  site.js
   Shared behaviour for every page, split into small modules
   that each guard their own markup. Page-specific behaviour
   stays in that page's own script.

   Note: the theme is applied by a tiny inline script in each
   <head> so there is no flash before this file loads. This
   file only owns the toggle button and the system-preference
   listener.
   ========================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'theme';

  /* -- Footer year ---------------------------------------- */

  function initYear() {
    var year = String(new Date().getFullYear());
    document.querySelectorAll('.year').forEach(function (el) {
      el.textContent = year;
    });
  }

  /* -- Theme ---------------------------------------------- */

  function initTheme() {
    var root = document.documentElement;
    var btn = document.querySelector('.theme-toggle');
    var media = window.matchMedia('(prefers-color-scheme: dark)');

    function stored() {
      try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
    }

    function isDark() { return root.getAttribute('data-theme') === 'dark'; }

    function apply(dark) {
      if (dark) root.setAttribute('data-theme', 'dark');
      else root.removeAttribute('data-theme');
      syncLabel();
    }

    function syncLabel() {
      if (!btn) return;
      var dark = isDark();
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('aria-pressed', String(dark));
    }

    if (btn) {
      syncLabel();
      btn.addEventListener('click', function () {
        var next = !isDark();
        apply(next);
        try { localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light'); } catch (e) {}
      });
    }

    // Follow the OS only while the visitor has not chosen for themselves
    var onSystemChange = function (e) { if (!stored()) apply(e.matches); };
    if (typeof media.addEventListener === 'function') media.addEventListener('change', onSystemChange);
    else if (typeof media.addListener === 'function') media.addListener(onSystemChange);
  }

  /* -- Back to top ---------------------------------------- */

  function initToTop() {

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
                    '<path d="M12 5.6l7.4 7.4-1.6 1.6-4.7-4.7V20h-2.2V9.9l-4.7 4.7L4.6 13z"/></svg>';
    document.body.appendChild(btn);

    // Shown only on the way back up, a screen or more down the page, so
    // it never sits on top of something being read. The listener does
    // two comparisons and touches one class, so it needs no throttle.
    var last = window.scrollY;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      btn.classList.toggle('is-visible', y < last && y > window.innerHeight);
      last = y;
    }, { passive: true });

    btn.addEventListener('click', function () {
      var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });

      // Hand focus back to the top of the page so keyboard users are
      // not stranded at the end of the document after the jump.
      var first = document.querySelector('.skip-link') || document.querySelector('.site-logo');
      if (first) first.focus({ preventScroll: true });
    });
  }

  /* -- Boot ------------------------------------------------ */

  initYear();
  initTheme();
  initToTop();
})();
