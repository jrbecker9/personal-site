/* ----------------------------------------------------------
   Career timeline: the amber line follows the reader down the
   six phases. The CSS eases it between scroll positions.
---------------------------------------------------------- */

(function () {
  const timeline = document.querySelector('.timeline');
  if (!timeline || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function draw() {
    const box = timeline.getBoundingClientRect();
    const at = (innerHeight * .55 - box.top) / box.height;
    timeline.style.setProperty('--at', (Math.max(0, Math.min(1, at)) * 100).toFixed(1) + '%');
  }

  addEventListener('scroll', draw, { passive: true });
  addEventListener('resize', draw);
  draw();
})();
