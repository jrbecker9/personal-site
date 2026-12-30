/* ----------------------------------------------------------
   Interactive Call-Flow case study - page + decision-tree engine
---------------------------------------------------------- */

/* Footer year + nav toggle are handled by the shared site.js */

/* -- Decision-tree engine ----------------------------------- */
(function () {
  const root = document.getElementById('cf-demo');
  if (!root) return;

  // Fictionalized triage flow for a sample subscription product ("Apex Pro").
  const TREE = {
    start: {
      q: 'What is the customer contacting us about?',
      help: "Pick the category that best matches the customer's opening statement.",
      options: [
        { label: 'Refund request',      next: 'refund_age' },
        { label: 'Billing question',    next: 'billing_recognized' },
        { label: 'Cancellation',        next: 'cancel_trial' },
        { label: "Can't access content", next: 'access_login' }
      ]
    },
    refund_age: {
      q: 'How long ago was the purchase?',
      options: [
        { label: '30 days or less', next: 'refund_plan' },
        { label: '31-60 days',  next: 'r_partial' },
        { label: 'More than 60 days', next: 'r_closed' }
      ]
    },
    refund_plan: {
      q: 'Which plan is the customer on?',
      options: [
        { label: 'Standard',           next: 'r_approve' },
        { label: 'Professional',       next: 'r_approve' },
        { label: 'Members (lifetime)', next: 'r_escalate' }
      ]
    },
    billing_recognized: {
      q: 'Does the customer recognize the charge?',
      options: [
        { label: 'Yes, just wants it explained', next: 'b_explain' },
        { label: 'No, possible duplicate',       next: 'billing_dupe' }
      ]
    },
    billing_dupe: {
      q: 'Are there two identical charges on the same order?',
      options: [
        { label: 'Yes, identical amounts', next: 'b_dupe' },
        { label: 'No, the amounts differ', next: 'b_investigate' }
      ]
    },
    cancel_trial: {
      q: 'Is the customer still inside the free-trial window?',
      options: [
        { label: 'Yes, within trial', next: 'c_free' },
        { label: 'No, trial has ended', next: 'c_retain' }
      ]
    },
    access_login: {
      q: 'Can the customer log in to their account?',
      options: [
        { label: 'No, login fails',          next: 'a_reset' },
        { label: 'Yes, but content is missing', next: 'a_sync' }
      ]
    },

    /* Results */
    r_approve: {
      tone: 'approve',
      title: 'Approve a full refund',
      detail: 'Process a full refund to the original payment method. No manager approval is required inside the 30-day window for Standard and Professional plans.',
      script: `&ldquo;You&rsquo;re still inside our 30-day window, so I can process that full refund back to your original card right now.&rdquo;`
    },
    r_escalate: {
      tone: 'escalate',
      title: 'Escalate: do not refund',
      detail: 'Members / lifetime plans are handled by the retention team. Do not process this refund independently. Create an escalation and warm-transfer the customer.',
      script: `&ldquo;Your plan is looked after by a specialist team. Let me connect you with the right person who can take care of this.&rdquo;`
    },
    r_partial: {
      tone: 'info',
      title: 'Offer a partial credit',
      detail: 'Outside 30 days but within 60: offer account credit or a partial refund. Manager approval is required before committing to an amount.',
      script: `&ldquo;You&rsquo;re just past the full-refund window, but I can look into a partial credit for you. Let me confirm the details.&rdquo;`
    },
    r_closed: {
      tone: 'info',
      title: 'Refund window is closed',
      detail: 'Past 60 days the refund window is closed. Acknowledge it directly, then offer retention options: a pause, downgrade, or extended access.',
      script: `&ldquo;That purchase is outside our refund window, but I do have a couple of options that might help. Can I walk you through them?&rdquo;`
    },
    b_explain: {
      tone: 'info',
      title: 'Explain the charge',
      detail: 'Walk the customer through the charge using their order confirmation. Confirm the product, date, and amount line by line before closing.',
      script: null
    },
    b_dupe: {
      tone: 'approve',
      title: 'Reverse the duplicate',
      detail: 'Submit a duplicate-charge reversal for the second identical charge. Keep the original and document both transaction IDs in the notes.',
      script: null
    },
    b_investigate: {
      tone: 'info',
      title: 'Open a billing ticket',
      detail: 'The amounts differ, so this needs review. Open a billing-investigation ticket with both charge amounts and dates attached, and set the follow-up expectation.',
      script: null
    },
    c_free: {
      tone: 'approve',
      title: 'Cancel at no charge',
      detail: 'Inside the trial, cancel immediately at no charge. Confirm the cancellation date and that no future billing will occur.',
      script: null
    },
    c_retain: {
      tone: 'info',
      title: 'Attempt retention, then cancel',
      detail: "Past the trial, offer one retention path: pause, downgrade, or discount. If it's declined, process the cancellation and confirm in writing.",
      script: null
    },
    a_reset: {
      tone: 'info',
      title: 'Reset their access',
      detail: 'Send a password reset and verify the email on file matches the order. Confirm the customer can log in before ending the contact.',
      script: null
    },
    a_sync: {
      tone: 'approve',
      title: 'Re-sync the entitlement',
      detail: 'Login works but content is missing. Regenerate the access link / re-sync the entitlement, then confirm the content appears for the customer.',
      script: null
    }
  };

  const TONE_LABEL = { approve: 'Approve / proceed', escalate: 'Escalate', info: 'Handle / follow up' };

  let path = [];       // [{ node, label }]
  let current = 'start';

  const isResult = id => !!TREE[id].tone;

  root.innerHTML =
    '<div class="cf-main"></div>' +
    '<div class="cf-map" aria-hidden="true"><svg focusable="false"></svg><p class="cf-map-count"></p></div>';
  const main = root.querySelector('.cf-main');
  const map = initMap(root.querySelector('.cf-map'));

  /* -- The question, or the action it led to ----------------- */

  function render() {
    const node = TREE[current];
    const result = isResult(current);
    let html = '';

    html += '<div class="cf-topbar">';
    html += '<span class="cf-progress">' + (result ? 'Recommended action' : 'Step ' + (path.length + 1)) + '</span>';
    html += '<button type="button" class="link cf-restart"' + (path.length ? '' : ' hidden') + ' data-cf="restart"><span class="icon icon--restart"></span> Start over</button>';
    html += '</div>';

    html += '<div class="cf-breadcrumb">';
    if (!path.length) {
      html += '<span class="cf-breadcrumb-empty">Your path will appear here as you choose.</span>';
    } else {
      path.forEach((step, i) => {
        const more = i < path.length - 1;
        html += '<span class="cf-hop"><button type="button" class="cf-crumb" data-cf="crumb" data-i="' + i + '" aria-label="Change answer: ' + step.label + '">' + step.label + '</button>' +
          (more ? '<span class="icon icon--next icon--path"></span>' : '') + '</span>';
      });
    }
    html += '</div>';

    html += '<div class="cf-stage">';
    if (result) {
      html += '<div class="cf-result" data-tone="' + node.tone + '">';
      html += '<div class="cf-result-tone">' + TONE_LABEL[node.tone] + '</div>';
      html += '<h3 tabindex="-1">' + node.title + '</h3>';
      html += '<p>' + node.detail + '</p>';
      if (node.script) {
        html += '<div class="cf-script speech"><div class="speech-words">' + node.script + '</div><div class="speech-who">Sample agent script</div></div>';
      }
      html += '</div>';
    } else {
      html += '<h3 class="cf-question" tabindex="-1">' + node.q + '</h3>';
      if (node.help) html += '<p class="cf-help">' + node.help + '</p>';
      html += '<div class="cf-options">';
      node.options.forEach((opt, i) => {
        html += '<button type="button" class="cf-option choice" data-cf="opt" data-i="' + i + '"><span>' + opt.label + '</span><span class="icon icon--next"></span></button>';
      });
      html += '</div>';
    }
    if (path.length) html += '<div class="cf-controls"><button type="button" class="link cf-back" data-cf="back"><span class="icon icon--back"></span> Back</button></div>';
    html += '</div>';

    main.innerHTML = html;
    map.show(path.map(step => step.i));
  }

  /* -- Moving through it ------------------------------------- */

  function go(next) {
    path = next;
    const last = path[path.length - 1];
    current = last ? TREE[last.node].options[last.i].next : 'start';
    render();
    // Move focus to the new heading for keyboard and screen-reader users
    main.querySelector('h3').focus({ preventScroll: true });
  }

  main.addEventListener('click', e => {
    const btn = e.target.closest('[data-cf]');
    if (!btn) return;
    const i = +btn.dataset.i;
    const does = {
      opt:     () => go(path.concat({ node: current, i, label: TREE[current].options[i].label })),
      crumb:   () => go(path.slice(0, i)),
      back:    () => go(path.slice(0, -1)),
      restart: () => go([])
    };
    does[btn.dataset.cf]();
  });

  const point = e => {
    const btn = e.target.closest('.cf-option');
    map.near(btn && !/out$/.test(e.type) ? path.map(step => step.i).concat(+btn.dataset.i) : null);
  };
  ['pointerover', 'pointerout', 'focusin', 'focusout'].forEach(type => main.addEventListener(type, point));

  render();

  /* -- The map ------------------------------------------------ */
  // Drawn from TREE, so a new branch in the data is a new branch here.
  // A way is named by the answers that lead to it: "0.2" is the third
  // answer to the question after the first answer.

  function initMap(box) {
    const svg = box.querySelector('svg');
    const count = box.querySelector('.cf-map-count');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const ways = [];
    let ends = 0;
    let depth = 0;

    (function walk(id, key, up) {
      const way = { id, key, up, level: up ? up.level + 1 : 0, ends: 0 };
      ways.push(way);
      depth = Math.max(depth, way.level);
      if (isResult(id)) {
        way.row = ends++;
        way.ends = 1;
      } else {
        const next = TREE[id].options.map((opt, i) => walk(opt.next, key.concat(i), way));
        way.row = (next[0].row + next[next.length - 1].row) / 2;
        way.ends = next.reduce((sum, n) => sum + n.ends, 0);
      }
      return way;
    })('start', [], null);

    // The lit lines sit above all the resting ones, which share a trunk
    svg.innerHTML =
      '<g>' + ways.map(way => '<path class="cf-rest"/>').join('') + '</g>' +
      '<g>' + ways.map(way =>
        '<g class="cf-way"' + (isResult(way.id) ? ' data-tone="' + TREE[way.id].tone + '"' : '') + '>' +
        '<path class="cf-lit" pathLength="1"/>' +
        (isResult(way.id) ? '<rect class="cf-node" width="10" height="10"/>' : '<circle class="cf-node" r="4"/>') +
        '</g>').join('') + '</g>' +
      '<circle class="cf-here" r="9"/>';
    ways.forEach((way, i) => {
      way.rest = svg.children[0].children[i];
      way.el = svg.children[1].children[i];
    });
    const here = svg.lastChild;
    let at = ways[0];

    const starts = (key, begin) => begin.every((n, i) => key[i] === n);
    const move = (x, y) => 'translate(' + x + 'px, ' + y + 'px)';

    function place() {
      const w = svg.clientWidth, h = svg.clientHeight, pad = 10;
      if (!w) return;
      ways.forEach(way => {
        way.x = pad + (w - 2 * pad) * way.level / depth;
        way.y = pad + (h - 2 * pad) * way.row / (ends - 1);
      });
      ways.forEach(way => {
        const node = way.el.lastChild;
        const half = isResult(way.id) ? 5 : 0;
        node.style.transform = move(way.x - half, way.y - half);
        if (!way.up) return;
        way.bend = (way.up.x + way.x) / 2;
        const d = 'M' + way.up.x + ' ' + way.up.y + 'H' + way.bend + 'V' + way.y + 'H' + way.x;
        way.rest.setAttribute('d', d);
        way.el.firstChild.setAttribute('d', d);
      });
      here.style.transform = move(at.x, at.y);
    }

    // The dot takes the corners, one step on or back at a time
    function travel(from, to) {
      const on = to.up === from, back = from.up === to;
      const way = on ? to : from;
      here.style.transform = move(to.x, to.y);
      if (from === to || still.matches || !here.animate) return;
      const corners = on || back ? [[way.up.x, way.up.y], [way.bend, way.up.y], [way.bend, way.y], [way.x, way.y]] : [[from.x, from.y], [to.x, to.y]];
      if (back) corners.reverse();
      let far = 0;
      const run = corners.map((c, i) => i ? far += Math.abs(c[0] - corners[i - 1][0]) + Math.abs(c[1] - corners[i - 1][1]) : 0);
      here.animate(corners.map((c, i) => ({ transform: move(c[0], c[1]), offset: far ? run[i] / far : i })),
        { duration: 600, easing: 'cubic-bezier(.2,.7,.2,1)' });   // --dur-page, --ease-out
    }

    function show(key) {
      const next = ways.find(way => way.key.length === key.length && starts(way.key, key));
      ways.forEach(way => {
        const taken = starts(key, way.key);
        way.el.classList.toggle('is-taken', taken && (way.level > 0 || key.length > 0));
        const closed = !taken && !starts(way.key, key);
        way.el.classList.toggle('is-closed', closed);
        way.rest.classList.toggle('is-closed', closed);
        way.el.classList.remove('is-near');
      });
      count.textContent = isResult(next.id) ? 'One clear action' : next.ends + ' ways this call can end';
      here.classList.toggle('is-done', isResult(next.id));
      travel(at, next);
      at = next;
    }

    function near(key) {
      ways.forEach(way => way.el.classList.toggle('is-near', !!key && way.level >= key.length && starts(way.key, key)));
    }

    place();
    new ResizeObserver(place).observe(svg);
    return { show, near };
  }
})();
