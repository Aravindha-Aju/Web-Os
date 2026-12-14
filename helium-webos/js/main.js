(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { isTyping } = NS.util;

  function initPetals() {
    const layer = document.getElementById('petals-layer');
    if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const count = Math.min(24, Math.max(14, Math.round(window.innerWidth / 70)));
    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.style.setProperty('--x', (Math.random() * 105 - 3) + 'vw');
      petal.style.setProperty('--size', (10 + Math.random() * 13) + 'px');
      petal.style.setProperty('--duration', (10 + Math.random() * 13) + 's');
      petal.style.setProperty('--delay', (-Math.random() * 18) + 's');
      petal.style.setProperty('--rotate', (Math.random() * 360) + 'deg');
      petal.style.setProperty('--opacity', (.32 + Math.random() * .5).toFixed(2));
      layer.append(petal);
    }
  }


  function boot() {
    initPetals();
    NS.Icons.hydrate(document);
    NS.Theme.init();     // first: applies CSS variables other modules rely on
    NS.Clock.init();
    NS.Desktop.init();
    NS.Taskbar.init();
    NS.StartMenu.init();
    NS.Search.init();

    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented) return;
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target)) {
        e.preventDefault();
        NS.Search.focus();
      } else if (e.key === 'Escape') {
        NS.StartMenu.close();
        NS.Search.close();
      }
    });

    if (NS.firstRun) {
      setTimeout(() => NS.Toast.show('Welcome to HeliumOS — right-click the desktop for options'), 900);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
