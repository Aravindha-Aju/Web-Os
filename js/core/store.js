(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { bus } = NS;
  const PREFIX = 'heliumos:';

  /* Safe localStorage wrapper (JSON values, namespaced keys). */
  const Store = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (err) { console.warn('[HeliumOS] storage write failed:', key, err); return false; }
    },
    remove(key) { try { localStorage.removeItem(PREFIX + key); } catch (err) { /* ignore */ } },
    keys() {
      const out = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length));
        }
      } catch (err) { /* ignore */ }
      return out;
    },
    clearAll() { Store.keys().forEach((k) => Store.remove(k)); },
  };

  const DEFAULTS = {
    theme: 'dark',            // dark | light | auto
    accent: '#7c8cff',
    wallpaper: 'aurora',      // preset id | custom | image
    customColors: ['#1d4ed8', '#c026d3'],
    animateWallpaper: true,
    blur: 24,                 // px
    glass: 0.45,              // 0.1 - 0.85
    iconSize: 64,             // px
    snapToGrid: true,
    openMode: 'single',       // single | double
    openInNewTab: false,
    clock24: false,
    showSeconds: false,
    showClock: true,
    showSearch: true,
    searchEngine: 'duckduckgo',
    userName: '',
  };

  const HEX = /^#[0-9a-f]{6}$/i;
  function sanitize(p) {
    const num = (v, min, max, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
    p.iconSize = num(p.iconSize, 44, 100, DEFAULTS.iconSize);
    p.blur = num(p.blur, 0, 50, DEFAULTS.blur);
    p.glass = num(p.glass, 0.1, 0.85, DEFAULTS.glass);
    if (!['dark', 'light', 'auto'].includes(p.theme)) p.theme = DEFAULTS.theme;
    if (!['single', 'double'].includes(p.openMode)) p.openMode = DEFAULTS.openMode;
    if (!HEX.test(p.accent)) p.accent = DEFAULTS.accent;
    if (!Array.isArray(p.customColors) || p.customColors.length !== 2 || !p.customColors.every((c) => HEX.test(c))) {
      p.customColors = [...DEFAULTS.customColors];
    }
    ['animateWallpaper', 'snapToGrid', 'openInNewTab', 'clock24', 'showSeconds', 'showClock', 'showSearch']
      .forEach((k) => { p[k] = !!p[k]; });
    p.userName = String(p.userName || '').slice(0, 40);
    p.wallpaper = String(p.wallpaper || DEFAULTS.wallpaper);
    p.searchEngine = String(p.searchEngine || DEFAULTS.searchEngine);
    return p;
  }

  const firstRun = Store.get('prefs', null) === null;
  function load() {
    const stored = Store.get('prefs', {});
    return sanitize({ ...DEFAULTS, ...(stored && typeof stored === 'object' ? stored : {}) });
  }
  let prefs = load();

  const Prefs = {
    DEFAULTS,
    all: () => ({ ...prefs }),
    get: (k) => prefs[k],
    set(key, value) {
      prefs = sanitize({ ...prefs, [key]: value });
      Store.set('prefs', prefs);
      bus.emit('prefs:change', { key, value: prefs[key] });
    },
    reset() {
      prefs = sanitize({ ...DEFAULTS });
      Store.remove('prefs');
      Store.remove('wallpaperImage');
      bus.emit('prefs:change', { key: '*' });
    },
  };

  /* Sync between tabs */
  window.addEventListener('storage', (e) => {
    if (e.key === null) { bus.emit('external', '*'); return; }
    if (!e.key.startsWith(PREFIX)) return;
    const key = e.key.slice(PREFIX.length);
    if (key === 'prefs') { prefs = load(); bus.emit('prefs:change', { key: '*' }); }
    bus.emit('external', key);
  });

  NS.Store = Store;
  NS.Prefs = Prefs;
  NS.firstRun = firstRun;
})();
