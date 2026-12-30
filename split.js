/* ==========================================================
   Jesse Becker - Personal Site  |  split.js
   The draggable divider, used by the homepage and the Personal
   page. A damped spring moves the split. QUICK answers a hand
   or a choice; SLOW is the one-off sweep as it scrolls in. They
   are the spring versions of --ease-out and --ease-slow.
   Without this file every split rests where its CSS puts it.
   ========================================================== */

(function () {
  'use strict';

  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var QUICK = { pull: 110, drag: 15 };
  var SLOW = { pull: 18, drag: 8.5 };

  function Split(el, opts) {
    this.el = el;
    this.range = el.querySelector('.split-range');
    this.at = this.to = opts.rest;
    this.speed = 0;
    this.spring = QUICK;
    this.onPaint = opts.onPaint;
    this.touched = false;
    this.frame = 0;

    var self = this;
    if (this.range) {
      this.range.value = opts.rest;   // undo any value the browser restored
      this.describe = opts.describe;
      this.label();
      this.range.addEventListener('input', function () { self.moveTo(+self.range.value); });
    }
    this.paint();
  }

  Split.prototype.label = function () {
    if (this.describe) this.range.setAttribute('aria-valuetext', this.describe(this.to));
  };

  Split.prototype.paint = function () {
    var at = Math.max(0, Math.min(100, this.at));
    this.el.style.setProperty('--at', at.toFixed(2) + '%');
    if (this.onPaint) this.onPaint(at);
  };

  Split.prototype.moveTo = function (to) {
    this.to = to;
    this.touched = true;
    this.spring = QUICK;
    if (this.range) { this.range.value = to; this.label(); }
    if (motion.matches) { this.at = to; this.speed = 0; this.paint(); }
    else this.run();
  };

  Split.prototype.run = function () {
    var self = this;
    var last = performance.now();
    cancelAnimationFrame(this.frame);
    this.el.classList.add('is-sweeping');

    this.frame = requestAnimationFrame(function step(now) {
      var dt = Math.min(.03, Math.max(0, now - last) / 1000);
      last = now;
      self.speed += ((self.to - self.at) * self.spring.pull - self.speed * self.spring.drag) * dt;
      self.at += self.speed * dt;

      var moving = Math.abs(self.speed) > .05 || Math.abs(self.to - self.at) > .05;
      if (!moving) { self.at = self.to; self.speed = 0; self.el.classList.remove('is-sweeping'); }
      self.paint();
      if (moving) self.frame = requestAnimationFrame(step);
    });
  };

  /* Start at one side and settle once the split is well in view */
  Split.prototype.sweepFrom = function (from) {
    if (motion.matches || !('IntersectionObserver' in window)) return;
    var self = this;
    this.at = from;
    this.spring = SLOW;
    this.paint();
    new IntersectionObserver(function (entries, observer) {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      if (!self.touched) self.run();
    }, { threshold: .45 }).observe(this.el);
  };

  /* A push at load, so the divider shows that it moves */
  Split.prototype.nudge = function (speed) {
    if (motion.matches) return;
    this.speed = speed;
    this.run();
  };

  window.Split = Split;
})();
