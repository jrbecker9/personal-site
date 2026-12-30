/* ----------------------------------------------------------
   Career timeline. Each phase branches a new line off the last
   one, and all of them carry on to the end. The amber follows
   the reader down, with the dot riding the newest line.
---------------------------------------------------------- */

(function () {
  const timeline = document.querySelector('.timeline');
  if (!timeline) return;

  const NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const line = timeline.querySelector('.timeline-line');
  const dot = timeline.querySelector('.timeline-dot');
  const stops = Array.from(timeline.querySelectorAll('.phase'));

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'timeline-lines');
  svg.innerHTML =
    '<defs><clipPath id="timeline-read"><rect x="-20" y="-20" width="200" height="0"/></clipPath>' +
    '<linearGradient id="timeline-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
    '<mask id="timeline-on" maskUnits="userSpaceOnUse" x="-20" width="200"><rect x="-20" width="200" fill="url(#timeline-fade)"/></mask></defs>' +
    '<path class="timeline-track" mask="url(#timeline-on)"/>' +
    '<path class="timeline-done" clip-path="url(#timeline-read)"/>';
  line.prepend(svg);
  timeline.classList.add('is-drawn');

  const [track, done] = svg.querySelectorAll('path');
  const read = svg.querySelector('clipPath rect');
  const mask = svg.querySelector('mask');
  const fade = svg.querySelector('linearGradient');

  let tops = [], apart = 12, height = 0, at = null, frame = 0, last = 0;

  // The last stop is today: nothing new branches off, and the lines
  // run on past it.
  function measure() {
    const box = timeline.getBoundingClientRect();
    height = box.height;
    apart = parseFloat(getComputedStyle(timeline).getPropertyValue('--apart')) || 12;
    tops = stops.map(stop => stop.getBoundingClientRect().top - box.top + 15);

    let d = '';
    tops.slice(0, -1).forEach((y, i) => {
      const x = i * apart;
      d += i
        ? `M${x - apart} ${y - 2 * apart}L${x} ${y - apart}V${height}`
        : `M0 ${y}V${height}`;
    });
    track.setAttribute('d', d);
    done.setAttribute('d', d);

    const today = tops[tops.length - 1];
    [[mask, 'y', -20], [mask, 'height', height + 40], [mask.firstChild, 'y', -20], [mask.firstChild, 'height', height + 40],
     [fade, 'y1', today + 20], [fade, 'y2', height]].forEach(([el, name, value]) => el.setAttribute(name, value));
  }

  // Where the newest line is at this height, bends included
  function across(y) {
    let x = 0;
    for (let i = 1; i < tops.length - 1; i++) {
      x += Math.max(0, Math.min(1, (y - tops[i] + 2 * apart) / apart)) * apart;
    }
    return x;
  }

  function target() {
    const today = tops[tops.length - 1];
    if (still.matches) return today;
    return Math.max(tops[0], Math.min(today, innerHeight * .5 - timeline.getBoundingClientRect().top));
  }

  function paint() {
    read.setAttribute('height', Math.max(0, at + 20));
    dot.style.transform = `translate(${across(at)}px, ${at}px)`;
    stops.forEach((stop, i) => stop.classList.toggle('is-reached', at >= tops[i] - 1));
  }

  // Ease towards the reader, at the same pace on any screen
  function step(now) {
    const gap = target() - at;
    if (Math.abs(gap) < .4) { at += gap; frame = 0; paint(); return; }
    at += gap * (1 - Math.exp(-Math.min(50, now - last) / 110));
    last = now;
    paint();
    frame = requestAnimationFrame(step);
  }

  function follow() {
    if (frame || Math.abs(target() - at) < .4) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  function settle() {
    measure();
    at = target();
    paint();
  }

  settle();
  addEventListener('scroll', follow, { passive: true });
  still.addEventListener('change', settle);
  new ResizeObserver(settle).observe(timeline);
})();
