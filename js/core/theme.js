(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { Prefs, Store, bus, data } = NS;
  const { rgbString, onAccent } = NS.util;

  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const HEX = /^#[0-9a-f]{6}$/i;

  function resolvedTheme() {
    const t = Prefs.get('theme');
    if (t === 'auto') return mq && mq.matches ? 'dark' : 'light';
    return t === 'light' ? 'light' : 'dark';
  }

  /* Returns { css, photo } for the active wallpaper. */
  function wallpaper() {
    const id = Prefs.get('wallpaper');
    if (id === 'image') {
      const img = Store.get('wallpaperImage', null);
      if (typeof img === 'string' && img.startsWith('data:image/')) return { css: 'url("' + img + '")', photo: true };
    }
    if (id === 'custom') {
      const [a, b] = Prefs.get('customColors');
      if (HEX.test(a) && HEX.test(b)) {
        return { css: `radial-gradient(60% 55% at 20% 20%, ${a}, transparent 70%), radial-gradient(60% 60% at 80% 80%, ${b}, transparent 70%), linear-gradient(135deg, ${a}, ${b})`, photo: false };
      }
    }
    const preset = data.WALLPAPERS.find((w) => w.id === id) || data.WALLPAPERS[0];
    return { css: preset.css, photo: false };
  }

  let cur = 0;
  let lastCss = null;
  function paintWallpaper() {
    const root = document.getElementById('wallpaper');
    if (!root) return;
    const layers = root.querySelectorAll('.wp');
    const wp = wallpaper();
    root.classList.toggle('animated', Prefs.get('animateWallpaper') && !wp.photo);
    if (wp.css === lastCss) return;
    lastCss = wp.css;
    const next = layers[1 - cur];
    next.style.backgroundImage = wp.css;
    next.classList.toggle('photo', wp.photo);
    next.classList.add('show');
    layers[cur].classList.remove('show');
    cur = 1 - cur;
  }

  function apply() {
    const root = document.documentElement;
    const theme = resolvedTheme();
    root.dataset.theme = theme;
    const accent = Prefs.get('accent');
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-rgb', rgbString(accent));
    root.style.setProperty('--on-accent', onAccent(accent));
    root.style.setProperty('--blur', Prefs.get('blur') + 'px');
    root.style.setProperty('--glass-alpha', String(Prefs.get('glass')));
    root.style.setProperty('--icon-size', Prefs.get('iconSize') + 'px');
    const clock = document.getElementById('hero-clock');
    const search = document.getElementById('search-wrap');
    if (clock) clock.hidden = !Prefs.get('showClock');
    if (search) search.hidden = !Prefs.get('showSearch');
    paintWallpaper();
    bus.emit('theme:applied', { theme });
  }

  function toggle() {
    Prefs.set('theme', resolvedTheme() === 'dark' ? 'light' : 'dark');
  }

  function init() {
    apply();
    bus.on('prefs:change', apply);
    bus.on('external', (k) => { if (k === 'wallpaperImage') { lastCss = null; apply(); } });
    if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (Prefs.get('theme') === 'auto') apply(); });
  }

  /* Used by Settings to force a repaint after the stored image changes */
  function refreshWallpaper() { lastCss = null; paintWallpaper(); }

  NS.Theme = { init, apply, toggle, resolvedTheme, refreshWallpaper };
})();
