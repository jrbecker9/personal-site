/* ==========================================================
   Jesse Becker - Personal Site  |  kb-components.js
   Goes with kb-components.css. Lets a reader tick off steps
   and checklist lines, mark which branch of an if-and-then
   they are on, and copy a value.

   All optional: the article reads the same without it, and
   nothing is saved, so a reload clears every tick.
   ========================================================== */

(function () {
  'use strict';

  var CHECK = 'ul.lh-check--todo > li';
  var NUM = '.lh-step__num';
  var ROW = 'table.lh-if--pick tr';

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }

  function control(el, role, state) {
    el.setAttribute('role', role);
    el.setAttribute(state, 'false');
    el.tabIndex = 0;
  }

  document.documentElement.classList.add('lh-js');

  each(CHECK, function (li) { control(li, 'checkbox', 'aria-checked'); });
  each('ul.lh-check--todo', function (ul) { ul.setAttribute('role', 'group'); });

  each(NUM, function (num) {
    control(num, 'checkbox', 'aria-checked');
    num.setAttribute('aria-label', 'Step ' + num.textContent.trim() + ' done');
    num.title = 'Mark this step done';
  });

  each('table.lh-if', function (table) {
    var rows = table.querySelectorAll('tr');
    if (rows.length < 2) return;
    table.classList.add('lh-if--pick');
    table.setAttribute('role', 'group');
    table.tBodies[0].setAttribute('role', 'presentation');
    Array.prototype.forEach.call(rows, function (tr) { control(tr, 'button', 'aria-pressed'); });
  });

  /* Once a step is done, the first one still to do gets a ring */
  function markNext(step) {
    var steps = Array.prototype.filter.call(step.parentElement.children, function (el) {
      return el.classList.contains('lh-step');
    });
    var started = steps.some(function (el) { return el.classList.contains('is-done'); });
    var next = started && steps.filter(function (el) { return !el.classList.contains('is-done'); })[0];
    steps.forEach(function (el) { el.classList.toggle('is-next', el === next); });
  }

  function act(el) {
    if (el.matches(CHECK)) {
      el.setAttribute('aria-checked', String(el.classList.toggle('is-done')));
    } else if (el.matches(NUM)) {
      var step = el.closest('.lh-step');
      el.setAttribute('aria-checked', String(step.classList.toggle('is-done')));
      markNext(step);
    } else {
      var table = el.closest('table');
      var on = !el.classList.contains('is-on');
      Array.prototype.forEach.call(table.querySelectorAll('tr'), function (tr) {
        tr.classList.toggle('is-on', on && tr === el);
        tr.setAttribute('aria-pressed', String(on && tr === el));
      });
      table.classList.toggle('has-on', on);
    }
  }

  function copy(link) {
    var done = function () {
      link.classList.add('is-copied');
      setTimeout(function () { link.classList.remove('is-copied'); }, 1600);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link.querySelector('code').textContent.trim()).then(done, function () {});
    }
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a.lh-copy');
    if (link) { e.preventDefault(); copy(link); return; }
    /* The explorer shows one component at a time, so its links have nowhere to go */
    if (e.target.closest('.kb-live a')) { e.preventDefault(); return; }

    var el = e.target.closest(NUM) || e.target.closest(CHECK) || e.target.closest(ROW);
    if (!el || e.target.closest('a')) return;
    /* Dragging to select text is not a click */
    if (String(window.getSelection())) return;
    act(el);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (!(e.target.matches(CHECK) || e.target.matches(NUM) || e.target.matches(ROW))) return;
    e.preventDefault();
    act(e.target);
  });
})();
