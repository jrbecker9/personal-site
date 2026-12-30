/* ==========================================================
   The activity's side of SCORM 1.2
   Finds the LMS that launched it, keeps the learner's place, and
   reports each answer, the score and the time. With no LMS around
   it, everything here quietly does nothing and the activity still runs.
   ========================================================== */

window.Scorm = (function () {
  'use strict';

  var api = null, open = false, done = false, started = Date.now(), count = 0;

  /* The LMS puts an object called API on a window above this one, or on
     the window that opened it. */
  function find(win) {
    for (var hops = 0; win && hops < 10; hops++) {
      try { if (win.API) return win.API; } catch (e) { return null; }
      if (win.parent === win) return null;
      win = win.parent;
    }
    return null;
  }

  function get(name) { return open ? String(api.LMSGetValue(name)) : ''; }
  function set(name, value) { if (open) api.LMSSetValue(name, String(value)); }
  function save() { if (open) api.LMSCommit(''); }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(ms) {
    var s = Math.floor(ms / 1000);
    return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }

  api = find(window) || (window.opener ? find(window.opener) : null);
  if (api) open = String(api.LMSInitialize('')) === 'true';
  if (open) {
    var status = get('cmi.core.lesson_status');
    done = status === 'completed' || status === 'passed';
    count = parseInt(get('cmi.interactions._count'), 10) || 0;
    if (!done) { set('cmi.core.lesson_status', 'incomplete'); save(); }
  }

  /* Leaving is what ends the session. An unfinished one is suspended,
     so the next launch can pick it up. */
  window.addEventListener('pagehide', function () {
    if (!open) return;
    set('cmi.core.session_time', clock(Date.now() - started));
    set('cmi.core.exit', done ? '' : 'suspend');
    save();
    api.LMSFinish('');
    open = false;
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });

  return {
    connected: open,
    lastScore: done ? get('cmi.core.score.raw') : '',

    /* The learner's place: null on a first launch */
    place: function () {
      if (done || !get('cmi.suspend_data')) return null;
      try { return JSON.parse(get('cmi.suspend_data')); } catch (e) { return null; }
    },
    keepPlace: function (step, data) {
      set('cmi.core.lesson_location', step);
      set('cmi.suspend_data', JSON.stringify(data));
      save();
    },

    /* One answer: the first try only, which is the one that is scored */
    answer: function (id, response, correct, right) {
      var at = 'cmi.interactions.' + count++;
      set(at + '.id', id);
      set(at + '.type', 'choice');
      set(at + '.time', new Date().toTimeString().slice(0, 8));
      set(at + '.correct_responses.0.pattern', correct);
      set(at + '.student_response', response);
      set(at + '.result', right ? 'correct' : 'wrong');
    },

    /* Trying again can raise a score, never lower it */
    complete: function (percent) {
      var best = Math.max(percent, parseFloat(get('cmi.core.score.raw')) || 0);
      set('cmi.core.score.min', 0);
      set('cmi.core.score.max', 100);
      set('cmi.core.score.raw', best);
      set('cmi.core.lesson_status', 'completed');
      done = true;
      save();
    }
  };
})();
