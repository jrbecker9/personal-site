/* ==========================================================
   Jesse Becker - Personal Site  |  home.js
   The homepage only: its three dividers, the opening
   question, and the course question. The page works without
   this file: the four opening answers are ordinary links.
   ========================================================== */

(function () {
  'use strict';

  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* -- Dividers (see split.js) ------------------------------ */

  function initSplits() {
    var portrait = document.querySelector('.portrait');
    var lead = document.querySelector('.portrait-copy--lead');
    var build = document.querySelector('.portrait-copy--build');

    // The half being covered dims; the other stays at full strength
    var hero = new Split(portrait, {
      rest: 50,
      describe: function (at) { return at > 55 ? 'Mostly leading' : at < 45 ? 'Mostly building' : 'Half leading, half building'; },
      onPaint: function (at) {
        var d = Math.max(-1, Math.min(1, (at - 50) / 34));
        lead.style.opacity = (1 + Math.min(0, d) * .36).toFixed(2);
        build.style.opacity = (1 - Math.max(0, d) * .36).toFixed(2);
      }
    });
    hero.nudge(-90);

    // The new article wipes in over the old one, far enough to read its title
    new Split(document.querySelector('.kb-split'), {
      rest: window.matchMedia('(max-width: 640px)').matches ? 76 : 60,
      slow: { pull: 40, drag: 12 },
      describe: function (at) { return at > 65 ? 'Mostly after' : at < 35 ? 'Mostly before' : 'Part after, part before'; }
    }).sweepFrom(6);

    new Split(document.querySelector('.gull-split'), {
      rest: 0,
      slow: { pull: 9, drag: 6 }
    }).sweepFrom(100);

    return hero;
  }

  /* -- The opening question -------------------------------- */
  /* Each node either asks (has options) or answers (has href).
     `side` is where the portrait's divider goes: high shows
     "I lead", low shows "I build". */

  var LEAD = 86, EVEN = 50, BUILD = 14;

  var KB = {
    side: BUILD, title: 'Make the answer easy to find',
    img: 'images/home-kb.jpg', alt: 'Sample knowledge base article with four choices and a highlighted warning',
    text: '25+ reusable components, so an agent can find one detail in the middle of a call.',
    cta: 'See how it was built', href: '/case-study-kb'
  };

  var COURSE = {
    side: BUILD, title: 'Make it worth finishing',
    img: 'images/home-course.jpg', alt: 'Course player showing the welcome lesson',
    text: 'Five short lessons and a graded check, in a player I built by hand.',
    cta: 'Take the course', href: '/case-study-elearning'
  };

  function flow(title) {
    return {
      side: BUILD, title: title,
      img: 'images/home-callflow.jpg', alt: 'Call-flow tool asking what the customer is contacting us about',
      text: 'It walks an agent to the right action while the customer is still on the line.',
      cta: 'Try the full demo', href: '/case-study-callflows'
    };
  }

  var TREE = {
    side: EVEN, title: 'What brings you here?', options: [
      { label: 'I have two minutes', next: {
        side: EVEN, title: 'Then here is the short version',
        text: 'I\u2019m a Global L&D Manager. Learners rate our programs 4.5+ out of 5, 90%+ of new hires certify first time, and I built many of the tools they learn with.',
        cta: 'Read the r\u00e9sum\u00e9', href: '/resume'
      } },
      { label: 'I run a training team', next: {
        side: LEAD, title: 'So do I. What\u2019s the headache?', options: [
          { label: 'Nobody can find the answer', next: KB },
          { label: 'Calls go off script', next: flow('Ask one question at a time') },
          { label: 'Nobody finishes the course', next: COURSE }
        ]
      } },
      { label: 'I want to try something you made', next: {
        side: BUILD, title: 'Which one?', options: [
          { label: 'A knowledge base', next: KB },
          { label: 'A course', next: COURSE },
          { label: 'A call flow', next: flow('You\u2019re already in one') }
        ]
      } },
      { label: 'I\u2019m just curious', next: {
        side: EVEN, title: 'Dogs or cameras?', options: [
          { label: 'Dogs', next: {
            side: EVEN, title: 'Good choice',
            img: 'images/dogs-web-landscape.jpg', crop: 'dogs', alt: 'Two dogs playing on the grass',
            text: 'Two members of the project management team, problem-solving.',
            cta: 'Meet everyone', href: '/personal'
          } },
          { label: 'Cameras', next: {
            side: EVEN, title: 'Caught mid-glide',
            img: 'images/home-gull.jpg', crop: 'gull', alt: 'A seagull mid-flight against a pale blue sky',
            text: 'Travel is still the best excuse to bring a camera.',
            cta: 'See the photographs', href: '/personal'
          } }
        ]
      } }
    ]
  };

  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function initAsk(hero) {
    var pathEl = document.querySelector('.ask-path');
    var body = document.querySelector('.ask-body');
    var steps = document.querySelector('.ask-steps');
    var title = body.querySelector('.ask-title');
    var chevron = body.querySelector('.ask-row svg');
    var trail = [];

    title.tabIndex = -1;

    function render() {
      var node = TREE;
      var labels = trail.map(function (i) {
        var option = node.options[i];
        node = option.next;
        return option.label;
      });

      pathEl.textContent = labels.join('  \u203a  ');
      title.textContent = node.title;
      while (title.nextSibling) body.removeChild(title.nextSibling);

      if (node.options) {
        var list = make('div');
        node.options.forEach(function (option, i) {
          var row = make('button', 'ask-row');
          row.type = 'button';
          row.appendChild(make('span', '', option.label));
          row.appendChild(chevron.cloneNode(true));
          row.addEventListener('click', function () { go(trail.concat(i), 1); });
          list.appendChild(row);
        });
        body.appendChild(list);
      } else {
        if (node.img) {
          var img = make('img', 'ask-img' + (node.crop ? ' ask-img--' + node.crop : ''));
          img.alt = node.alt;
          img.src = node.img;
          body.appendChild(img);
        }
        body.appendChild(make('p', 'ask-text', node.text));
        var link = make('a', 'link link--answer', node.cta);
        link.href = node.href;
        body.appendChild(link);
      }

      steps.hidden = !trail.length;
      return node;
    }

    function go(next, direction) {
      trail = next;
      hero.moveTo(render().side);

      // The control just used is gone, so carry focus to the new title.
      title.focus({ preventScroll: true });
      if (title.getBoundingClientRect().top < 0) title.scrollIntoView({ block: 'center' });

      if (!motion.matches && body.animate) {
        body.animate(
          [{ transform: 'translateX(' + direction * 36 + 'px)' }, { transform: 'none' }],
          { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }
        );
      }
    }

    steps.querySelector('[data-back]').addEventListener('click', function () { go(trail.slice(0, -1), -1); });
    steps.querySelector('[data-restart]').addEventListener('click', function () { go([], -1); });
    render();
  }

  /* -- The course question --------------------------------- */

  function initQuiz() {
    var quiz = document.querySelector('.quiz');
    var options = Array.prototype.slice.call(quiz.querySelectorAll('.quiz-option'));
    var feedback = quiz.querySelector('.quiz-feedback');

    options.forEach(function (option) {
      option.addEventListener('click', function () {
        var right = option.hasAttribute('data-right');
        options.forEach(function (o) {
          o.setAttribute('aria-pressed', String(o === option));
          o.classList.toggle('is-right', o.hasAttribute('data-right'));
          o.classList.toggle('is-wrong', o === option && !right);
        });
        feedback.textContent = (right ? 'Correct. ' : 'Not quite. ') +
          'Acknowledge the concern and clarify before defending. It uncovers the real objection, so you can address it.';
      });
    });
  }

  initAsk(initSplits());
  initQuiz();
})();
