// Footer year + nav toggle are handled by the shared site.js

    // Case study tabs (roving tabindex + arrow-key navigation)
    const csTabs = Array.prototype.slice.call(document.querySelectorAll('.cs-tab'));
    function activateCsTab(btn) {
      csTabs.forEach(t => {
        const selected = t === btn;
        t.classList.toggle('active', selected);
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      document.querySelectorAll('.cs-panel').forEach(p => p.classList.remove('active'));
      const panel = document.getElementById('cs-panel-' + btn.dataset.csTab);
      if (panel) panel.classList.add('active');
    }
    csTabs.forEach((btn, i) => {
      btn.addEventListener('click', () => activateCsTab(btn));
      btn.addEventListener('keydown', e => {
        let next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = csTabs[(i + 1) % csTabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = csTabs[(i - 1 + csTabs.length) % csTabs.length];
        else if (e.key === 'Home') next = csTabs[0];
        else if (e.key === 'End') next = csTabs[csTabs.length - 1];
        if (next) { e.preventDefault(); activateCsTab(next); next.focus(); }
      });
    });

    // Component explorer sidebar
    document.querySelectorAll('.comp-nav-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.comp-nav-item').forEach(i => {
          i.classList.remove('active');
          i.setAttribute('aria-pressed', 'false');
        });
        document.querySelectorAll('.comp-panel').forEach(p => p.classList.remove('active'));
        item.classList.add('active');
        item.setAttribute('aria-pressed', 'true');
        document.getElementById('comp-' + item.dataset.comp).classList.add('active');
      });
    });

    // The lighthouse beam follows the pointer over the water, and goes
    // back to where it rests afterwards
    const light = document.querySelector('.scene--lighthouse');
    if (light && matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
      const lamp = light.querySelector('.lamp');
      light.addEventListener('pointermove', e => {
        const box = lamp.getBoundingClientRect();
        const across = box.left + box.width / 2 - e.clientX;
        const down = e.clientY - box.top - box.height / 2;
        const angle = Math.max(-62, Math.min(4, -Math.atan2(down, Math.max(across, 1)) * 180 / Math.PI));
        light.classList.add('is-following');
        light.style.setProperty('--rest', angle + 'deg');
      });
      light.addEventListener('pointerleave', () => light.style.removeProperty('--rest'));
    }
