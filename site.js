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

  /* -- Tabs ----------------------------------------------- */
  /* One amber marker slides to whichever tab is picked. The page's
     own script decides that; this only watches the ARIA state. */

  function initTabs() {
    document.querySelectorAll('.tabs').forEach(function (group) {
      var marker = document.createElement('span');
      marker.className = 'tab-marker';
      marker.setAttribute('aria-hidden', 'true');

      function mark() {
        var on = group.querySelector('.tab[aria-pressed="true"], .tab[aria-selected="true"]');
        if (!on || !on.offsetWidth) return;
        if (!marker.parentNode) group.prepend(marker);
        marker.style.width = on.offsetWidth + 'px';
        marker.style.height = on.offsetHeight + 'px';
        marker.style.transform = 'translate(' + on.offsetLeft + 'px,' + on.offsetTop + 'px)';
      }

      new MutationObserver(function () {
        group.classList.add('is-moving');
        mark();
      }).observe(group, { subtree: true, attributeFilter: ['aria-pressed', 'aria-selected'] });

      // Layout moved the tabs, so the marker goes with them at once
      if ('ResizeObserver' in window) {
        new ResizeObserver(function () { group.classList.remove('is-moving'); mark(); }).observe(group);
      }
      if (document.fonts) document.fonts.ready.then(mark);
      mark();
    });
  }

  /* -- Marks ----------------------------------------------- */
  /* The drawn figures fill in the first time they are seen */

  function initMarks() {
    var marks = document.querySelectorAll('.mark');
    if (!marks.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('is-waiting');
        seen.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });

    marks.forEach(function (mark) {
      mark.classList.add('is-waiting');
      seen.observe(mark);
    });
    window.addEventListener('beforeprint', function () {
      marks.forEach(function (mark) { mark.classList.remove('is-waiting'); });
    });
  }

  /* -- Between pages --------------------------------------- */
  /* The picture of the project being opened, or the one being left,
     takes the name its case study's opening carries, and the browser
     moves one into the other. See "Between pages" in base.css. */

  function initCarry() {
    function carry(url) {
      var path = url ? new URL(url).pathname.replace(/\.html$/, '') : '';
      document.querySelectorAll('a.stage, [data-work]').forEach(function (el) {
        var box = el.getBoundingClientRect();
        var seen = box.bottom > 0 && box.top < window.innerHeight;
        var to = el.dataset.work || el.pathname;
        el.style.viewTransitionName = seen && to === path ? 'work' : '';
      });
      // Scrolled away, the header has nothing to hold still
      var header = document.querySelector('.site-header');
      header.style.viewTransitionName = header.getBoundingClientRect().bottom > 0 ? '' : 'none';
    }

    // The browser may drop a transition, say in a background tab. The
    // page has still changed, so there is nothing to report.
    function settle(transition) {
      transition.ready.catch(function () {});
      transition.finished.catch(function () {});
    }

    window.addEventListener('pageswap', function (e) {
      if (!e.viewTransition) return;
      settle(e.viewTransition);
      if (e.activation) carry(e.activation.entry.url);
    });
    window.addEventListener('pagereveal', function (e) {
      if (!e.viewTransition) return;
      settle(e.viewTransition);
      var from = window.navigation && navigation.activation && navigation.activation.from;
      if (from) carry(from.url);
    });
  }

  /* -- Back to top ---------------------------------------- */

  function initToTop() {

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<span class="icon icon--up"></span>';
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
  initTabs();
  initMarks();
  initCarry();
  initToTop();
})();
