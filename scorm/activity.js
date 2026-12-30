/* ==========================================================
   Practice activities
   One engine for every activity in the demo course. What an activity
   says is in its own file (start-the-call.js and so on), which sets
   window.ACTIVITY = { id, title, intro, parts: [[name, text]], caller, steps: [] }

   Four kinds of step:
     chat    { task, ask?, options: [{ say, ok, why, heard?, reply? }] }
             The learner's reply goes into a live conversation. A wrong
             one shows how the caller heard it. `ask` is a line the
             caller says first.
     sort    { task, groups: [a, b], rows: [{ text, in, why }] }
     spot    { task, segments: [{ text, hit? }], why, miss }
             Tap the words that matter in a line.
     review  { task, lines: [{ who, text, coach?, why, better? }] }
             Mark the lines you would coach, then check. A line whose
             `who` is "Rep" can be marked.

   The first try at each answer is the one that counts.
   ========================================================== */

(function () {
  'use strict';

  var A = window.ACTIVITY, steps = A.steps, app = document.getElementById('app');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var results = [], at = 0, thread = null;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    if (tag === 'button') e.type = 'button';
    return e;
  }
  function shuffle(list) {
    list = list.slice();
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = list[i];
      list[i] = list[j]; list[j] = t;
    }
    return list;
  }
  function size(step) {
    if (step.kind === 'sort') return step.rows.length;
    if (step.kind === 'review') return step.lines.filter(isRep).length;
    return 1;
  }
  function isRep(line) { return line.who === 'Rep'; }
  function letter(i) { return 'abcdefgh'.charAt(i); }

  var total = steps.reduce(function (n, s) { return n + size(s); }, 0);

  /* An answer is kept once, on the first try */
  function record(n, label, response, correct, right, why) {
    results[n - 1] = { ok: right, label: label, why: right ? '' : why };
    Scorm.answer(A.id + '-' + n, response, correct, right);
    meter();
  }
  function before(step) { return steps.slice(0, step).reduce(function (n, s) { return n + size(s); }, 0); }

  /* ---------- The caller's voice, from the browser ---------- */

  var speech = window.speechSynthesis;
  function hearButton(text) {
    var b = el('button', 'hear', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>');
    b.setAttribute('aria-label', 'Hear this line');
    b.onclick = function () {
      var talking = b.classList.contains('on');
      speech.cancel();
      if (talking) return;
      var line = new SpeechSynthesisUtterance(text);
      line.lang = 'en-US';
      line.onend = line.onerror = function () { b.classList.remove('on'); };
      b.classList.add('on');
      speech.speak(line);
    };
    return b;
  }

  /* ---------- Screens ---------- */

  function screen(cls) {
    if (speech) speech.cancel();
    app.className = cls;
    app.innerHTML = '';
  }
  function button(text, cls, go) { var b = el('button', 'btn ' + (cls || ''), text); b.onclick = go; return b; }

  function intro() {
    screen('intro');
    var place = Scorm.place();
    app.appendChild(el('h1', '', A.title));
    app.appendChild(el('p', 'lead', A.intro));
    app.appendChild(el('ol', 'parts', A.parts.map(function (p) { return '<li><b>' + p[0] + '</b> ' + p[1] + '</li>'; }).join('')));
    app.appendChild(el('p', 'small', 'Every answer tells you why. Your first try at each one counts toward your score. ' + A.note));
    if (Scorm.lastScore) app.appendChild(el('p', 'small', '<b>Your best score so far is ' + Scorm.lastScore + '%.</b>'));
    var row = el('div', 'actions');
    if (place && place.step > 0 && place.step < steps.length) {
      row.appendChild(button('Pick up where you left off', '', function () { begin(place); }));
      row.appendChild(button('Start over', 'btn--quiet', function () { begin(); }));
    } else row.appendChild(button(Scorm.lastScore ? 'Practice again' : 'Start', '', function () { begin(); }));
    app.appendChild(row);
  }

  var meterBar, meterText, stage, talk, feedback, next;

  function begin(place) {
    screen('play');
    at = place ? place.step : 0;
    results = place ? place.results.map(function (ok, i) { return { ok: !!ok, label: labels()[i], why: '' }; }) : [];
    thread = null;

    var bar = el('div', 'bar', '<span class="bar__title">' + A.title + '</span>');
    bar.appendChild(meterText = el('span', 'bar__count'));
    var track = el('div', 'meter');
    track.appendChild(meterBar = el('i'));
    app.appendChild(bar);
    app.appendChild(track);
    app.appendChild(talk = el('div', 'thread'));
    app.appendChild(stage = el('div', 'stage'));
    feedback = el('div', 'feedback');
    feedback.setAttribute('role', 'status');
    app.appendChild(feedback);
    next = button('Next', 'btn--next', advance);
    app.appendChild(next);

    /* Coming back to a conversation: put back what was already said */
    for (var i = 0; i < at; i++) if (steps[i].kind === 'chat') {
      var said = steps[i].options.filter(function (o) { return o.ok; })[0];
      if (steps[i].ask) bubble('them', steps[i].ask);
      bubble('you', said.say);
      if (said.reply) bubble('them', said.reply);
    }
    step();
  }

  /* What each scored answer is called on the results screen */
  function labels() {
    var all = [];
    steps.forEach(function (s) {
      if (s.kind === 'sort') s.rows.forEach(function (r) { all.push(r.text); });
      else if (s.kind === 'review') s.lines.filter(isRep).forEach(function (l) { all.push(l.text); });
      else all.push(s.label);
    });
    return all;
  }

  function meter() {
    var n = results.filter(Boolean).length;
    meterBar.style.transform = 'scaleX(' + n / total + ')';
    meterText.textContent = n + ' of ' + total;
  }

  function step() {
    var s = steps[at];
    stage.innerHTML = '';
    feedback.className = 'feedback';
    feedback.innerHTML = '';
    next.hidden = true;
    next.textContent = at === steps.length - 1 ? 'See how you did' : 'Next';
    talk.hidden = s.kind !== 'chat';
    meter();
    var task = el('h2', 'task', s.task);
    task.tabIndex = -1;
    stage.appendChild(task);
    kinds[s.kind](s, before(at) + 1);
    task.focus({ preventScroll: true });
    if (at) show(s.kind === 'chat' && s.ask ? talk.lastChild : task);
  }

  function advance() {
    at++;
    Scorm.keepPlace(at, { step: at, results: results.map(function (r) { return r.ok ? 1 : 0; }) });
    if (at < steps.length) step(); else finish();
  }

  function show(e) { e.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); }

  function tell(ok, head, body, canGo) {
    feedback.className = 'feedback on ' + (ok ? 'ok' : 'no');
    feedback.innerHTML = '<b>' + head + '</b>' + body;
    next.hidden = !canGo;
    if (canGo) next.focus({ preventScroll: true });
    show(canGo ? next : feedback);
  }

  /* A used button stays where it is for the keyboard; it just stops working */
  function mark(b, ok) {
    b.classList.add(ok ? 'right' : 'wrong');
    b.setAttribute('aria-disabled', 'true');
    b.appendChild(el('span', 'mark', '<span class="sr">' + (ok ? ' Right' : ' Not quite') + '</span>'));
  }
  function off(b) { return b.getAttribute('aria-disabled') === 'true'; }

  function bubble(side, text) {
    var b = el('div', 'bubble bubble--' + side, '<span class="who">' + (side === 'you' ? 'You' : A.caller) + '</span><p>' + text + '</p>');
    if (side === 'them' && speech) b.appendChild(hearButton(text));
    talk.appendChild(b);
    return b;
  }

  var kinds = {
    chat: function (s, n) {
      var first = true, list = el('div', 'choices');
      if (s.ask) bubble('them', s.ask);
      shuffle(s.options).forEach(function (o) {
        var b = el('button', 'choice', '<span>' + o.say + '</span>');
        b.onclick = function () {
          if (off(b)) return;
          var right = s.options.filter(function (x) { return x.ok; })[0];
          if (first) record(n, s.label, letter(s.options.indexOf(o)), letter(s.options.indexOf(right)), !!o.ok, 'Try: ' + right.say);
          mark(b, o.ok);
          if (!o.ok) {
            first = false;
            tell(false, 'Not quite. Have another go.', (o.heard ? '<p class="heard"><span>How ' + A.caller + ' heard it</span>' + o.heard + '</p>' : '') + '<p>' + o.why + '</p>', false);
            return;
          }
          [].forEach.call(list.children, function (c) { c.setAttribute('aria-disabled', 'true'); });
          bubble('you', o.say);
          var end = function () { tell(true, first ? 'That works.' : 'That\'s the one.', '<p>' + o.why + '</p>', true); };
          if (!o.reply) return end();
          if (calm) { bubble('them', o.reply); return end(); }
          var typing = el('div', 'bubble bubble--them typing', '<i></i><i></i><i></i>');
          talk.appendChild(typing);
          setTimeout(function () { typing.remove(); bubble('them', o.reply); end(); }, 900);
        };
        list.appendChild(b);
      });
      stage.appendChild(list);
    },

    sort: function (s, n) {
      var left = s.rows.length, list = el('div', 'rows');
      shuffle(s.rows).forEach(function (r) {
        var first = true, row = el('div', 'sort', '<p>' + r.text + '</p>'), pick = el('div', 'sort__pick'), why = el('p', 'sort__why');
        why.setAttribute('role', 'status');
        s.groups.forEach(function (g, i) {
          var b = el('button', 'pill', '<span>' + g + '</span>');
          b.onclick = function () {
            if (off(b)) return;
            var ok = r.in === i;
            if (first) record(n + s.rows.indexOf(r), r.text, letter(i), letter(r.in), ok, s.groups[r.in] + '. ' + r.why);
            first = false;
            mark(b, ok);
            row.classList.toggle('done', ok);
            why.textContent = ok ? r.why : 'Not quite. Imagine the answer you would get.';
            if (!ok) return;
            [].forEach.call(pick.children, function (c) { c.setAttribute('aria-disabled', 'true'); });
            if (!--left) tell(true, 'All sorted.', '<p>' + s.done + '</p>', true);
          };
          pick.appendChild(b);
        });
        row.appendChild(pick);
        row.appendChild(why);
        list.appendChild(row);
      });
      stage.appendChild(list);
    },

    spot: function (s, n) {
      var first = true, line = el('div', 'spot');
      line.appendChild(el('span', 'who', A.caller));
      s.segments.forEach(function (g, i) {
        var b = el('button', 'segment', g.text);
        b.onclick = function () {
          if (off(b)) return;
          var hit = s.segments.map(function (x) { return !!x.hit; }).indexOf(true);
          if (first) record(n, s.label, letter(i), letter(hit), !!g.hit, s.why);
          mark(b, g.hit);
          if (!g.hit) { first = false; return tell(false, 'Not quite. Have another go.', '<p>' + s.miss + '</p>', false); }
          [].forEach.call(line.querySelectorAll('.segment'), function (x) { x.setAttribute('aria-disabled', 'true'); });
          tell(true, first ? 'You heard it.' : 'That\'s the one.', '<p>' + s.why + '</p>', true);
        };
        line.appendChild(b);
        line.appendChild(document.createTextNode(' '));
      });
      stage.appendChild(line);
    },

    review: function (s, n) {
      var list = el('div', 'transcript'), reps = [];
      s.lines.forEach(function (l) {
        var rep = isRep(l), e = el(rep ? 'button' : 'div', 'line' + (rep ? ' line--rep' : ''), '<span class="who">' + (rep ? 'Rep' : A.caller) + '</span><span class="line__text">' + l.text + '</span>');
        if (rep) {
          e.setAttribute('aria-pressed', 'false');
          e.onclick = function () { if (!off(e)) { e.setAttribute('aria-pressed', e.getAttribute('aria-pressed') === 'false'); tally(); } };
          reps.push([l, e]);
        }
        list.appendChild(e);
      });
      stage.appendChild(list);

      var row = el('div', 'actions'), note = el('span', 'small');
      function tally() {
        var k = reps.filter(function (r) { return r[1].getAttribute('aria-pressed') === 'true'; }).length;
        note.textContent = k + (k === 1 ? ' line' : ' lines') + ' marked';
      }
      tally();
      row.appendChild(button('Check my notes', '', function () {
        var right = 0;
        reps.forEach(function (r, i) {
          var l = r[0], e = r[1], marked = e.getAttribute('aria-pressed') === 'true', ok = marked === !!l.coach;
          if (ok) right++;
          record(n + i, l.text, marked ? 'a' : 'b', l.coach ? 'a' : 'b', ok, (l.coach ? 'Coach it. ' : 'Fine as it is. ') + l.why);
          e.setAttribute('aria-disabled', 'true');
          e.classList.add(ok ? 'right' : 'wrong');
          e.appendChild(el('span', 'line__why', '<b>' + (ok ? '' : 'Not quite. ') + (l.coach ? 'Worth coaching.' : 'Fine as it is.') + '</b> ' + l.why + (l.better ? '<em>Better: ' + l.better + '</em>' : '')));
        });
        row.remove();
        tell(right === reps.length, right === reps.length ? 'A clean review.' : right + ' of ' + reps.length + ' lines right.', '<p>' + s.done + '</p>', true);
      }));
      row.appendChild(note);
      stage.appendChild(row);
    }
  };

  function finish() {
    var right = results.filter(function (r) { return r.ok; }).length, percent = Math.round(right / total * 100);
    Scorm.complete(percent);
    screen('results');
    var head = el('h1', '', percent === 100 ? 'All right first time' : percent >= 60 ? 'Good work' : 'Worth another go');
    head.tabIndex = -1;
    app.appendChild(el('p', 'score', '<b>' + percent + '%</b> <span>' + right + ' of ' + total + ' on the first try</span>'));
    app.appendChild(head);
    app.appendChild(el('p', 'lead', A.outro));
    app.appendChild(el('ul', 'review', results.map(function (r) {
      return '<li class="' + (r.ok ? 'right' : 'wrong') + '"><span class="sr">' + (r.ok ? 'Right: ' : 'Not first time: ') + '</span>' + r.label + (r.why ? '<small>' + r.why + '</small>' : '') + '</li>';
    }).join('')));
    var row = el('div', 'actions');
    row.appendChild(button('Practice again', 'btn--quiet', function () { begin(); }));
    row.appendChild(el('span', 'small', Scorm.connected ? 'Your score has been sent to the LMS.' : 'There\'s no LMS here, so this score isn\'t saved.'));
    app.appendChild(row);
    head.focus({ preventScroll: true });
    app.scrollIntoView({ block: 'start' });
  }

  intro();
})();
