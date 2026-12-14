(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h, clamp } = NS.util;
  const { Store, bus } = NS;

  const RESERVE = 100; // space kept free for the floating taskbar
  const registry = new Map();
  const wins = new Map();
  let z = 10;
  let activeId = null;

  const layer = () => document.getElementById('window-layer');
  function viewport() {
    const l = layer();
    return { w: (l && l.clientWidth) || window.innerWidth, h: (l && l.clientHeight) || window.innerHeight };
  }

  /* def: { title, width, height, minWidth, minHeight, render(body, ctx) -> api } */
  function register(id, def) { registry.set(id, def); }

  function saveGeo(win) {
    if (win.maximized) return;
    const geo = Store.get('winGeo', {}) || {};
    const s = win.el.style;
    geo[win.id] = { x: parseInt(s.left, 10), y: parseInt(s.top, 10), w: parseInt(s.width, 10), h: parseInt(s.height, 10) };
    Store.set('winGeo', geo);
  }

  function open(id, opts) {
    const options = opts || {};
    const existing = wins.get(id);
    if (existing) {
      if (existing.minimized) restore(id); else focus(id);
      if (options.section && existing.api && existing.api.navigate) existing.api.navigate(options.section);
      return existing;
    }
    const def = registry.get(id);
    if (!def) return null;
    const app = NS.Apps.get(id) || { name: def.title, icon: 'note', colors: ['#667', '#334'] };
    const v = viewport();
    const saved = (Store.get('winGeo', {}) || {})[id] || {};
    const minW = def.minWidth || 420;
    const minH = def.minHeight || 300;
    const width = clamp(saved.w || def.width, minW, v.w - 24);
    const height = clamp(saved.h || def.height, minH, v.h - RESERVE);
    const n = wins.size;
    const left = clamp(Number.isFinite(saved.x) ? saved.x : Math.round((v.w - width) / 2) + n * 30, 0, v.w - width);
    const top = clamp(Number.isFinite(saved.y) ? saved.y : Math.round((v.h - RESERVE - height) / 2) + n * 30, 0, v.h - RESERVE - 40);

    const el = h('section', { class: 'win glass opening', role: 'dialog', 'aria-label': app.name });
    el.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px;z-index:${++z}`;

    const win = { id, el, api: null, minimized: false, maximized: false, minW, minH };
    const maxBtn = h('button', { class: 'win-btn', type: 'button', title: 'Maximize', 'aria-label': 'Maximize', onclick: () => toggleMax(id) }, NS.Icons.el('square'));
    const bar = h('header', { class: 'win-bar' },
      NS.Apps.tile(app, 22),
      h('span', { class: 'win-title', text: app.name }),
      h('div', { class: 'win-ctrls' },
        h('button', { class: 'win-btn', type: 'button', title: 'Minimize', 'aria-label': 'Minimize', onclick: () => minimize(id) }, NS.Icons.el('minus')),
        maxBtn,
        h('button', { class: 'win-btn close', type: 'button', title: 'Close', 'aria-label': 'Close', onclick: () => close(id) }, NS.Icons.el('close'))));
    const body = h('div', { class: 'win-body' });
    el.append(bar, body, ...['e', 's', 'se'].map((d) => h('div', { class: 'win-handle ' + d, dataset: { dir: d } })));
    layer().append(el);
    win.maxBtn = maxBtn;
    win.titleEl = bar.querySelector('.win-title');
    wins.set(id, win);

    bindDrag(win, bar);
    bindResize(win);
    el.addEventListener('pointerdown', () => { if (activeId !== id && !win.minimized) focus(id); }, true);
    bar.addEventListener('dblclick', (e) => { if (!e.target.closest('.win-ctrls')) toggleMax(id); });
    setTimeout(() => el.classList.remove('opening'), 450);

    win.api = def.render(body, { close: () => close(id), setTitle: (t) => { win.titleEl.textContent = t; }, opts: options }) || {};
    focus(id);
    bus.emit('wm:change');
    return win;
  }

  function bindDrag(win, bar) {
    let st = null;
    bar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.win-ctrls') || win.maximized) return;
      const s = win.el.style;
      st = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: parseInt(s.left, 10), oy: parseInt(s.top, 10) };
      if (bar.setPointerCapture) bar.setPointerCapture(e.pointerId);
      win.el.classList.add('dragging');
    });
    bar.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.id) return;
      const v = viewport();
      const w = parseInt(win.el.style.width, 10);
      win.el.style.left = clamp(st.ox + e.clientX - st.sx, 140 - w, v.w - 140) + 'px';
      win.el.style.top = clamp(st.oy + e.clientY - st.sy, 0, v.h - 60) + 'px';
    });
    const end = (e) => {
      if (!st || e.pointerId !== st.id) return;
      st = null;
      win.el.classList.remove('dragging');
      saveGeo(win);
    };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }

  function bindResize(win) {
    win.el.querySelectorAll('.win-handle').forEach((hd) => {
      let st = null;
      hd.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const s = win.el.style;
        st = { id: e.pointerId, sx: e.clientX, sy: e.clientY, w: parseInt(s.width, 10), h: parseInt(s.height, 10), dir: hd.dataset.dir };
        if (hd.setPointerCapture) hd.setPointerCapture(e.pointerId);
        win.el.classList.add('resizing');
      });
      hd.addEventListener('pointermove', (e) => {
        if (!st || e.pointerId !== st.id) return;
        const v = viewport();
        const left = parseInt(win.el.style.left, 10);
        const top = parseInt(win.el.style.top, 10);
        if (st.dir.includes('e')) win.el.style.width = clamp(st.w + e.clientX - st.sx, win.minW, v.w - left) + 'px';
        if (st.dir.includes('s')) win.el.style.height = clamp(st.h + e.clientY - st.sy, win.minH, v.h - top) + 'px';
      });
      const end = (e) => {
        if (!st || e.pointerId !== st.id) return;
        st = null;
        win.el.classList.remove('resizing');
        saveGeo(win);
      };
      hd.addEventListener('pointerup', end);
      hd.addEventListener('pointercancel', end);
    });
  }

  function focus(id) {
    const win = wins.get(id);
    if (!win || win.minimized) return;
    activeId = id;
    win.el.style.zIndex = ++z;
    wins.forEach((w) => w.el.classList.toggle('focused', w === win));
    bus.emit('wm:change');
  }

  function topVisible() {
    let best = null;
    wins.forEach((w) => { if (!w.minimized && (!best || +w.el.style.zIndex > +best.el.style.zIndex)) best = w; });
    return best;
  }

  function minimize(id) {
    const win = wins.get(id);
    if (!win || win.minimized) return;
    win.minimized = true;
    win.el.classList.add('minimized');
    win.el.classList.remove('focused');
    setTimeout(() => { if (win.minimized) win.el.style.visibility = 'hidden'; }, 260);
    if (activeId === id) {
      activeId = null;
      const next = topVisible();
      if (next) focus(next.id);
    }
    bus.emit('wm:change');
  }

  function restore(id) {
    const win = wins.get(id);
    if (!win || !win.minimized) return;
    win.minimized = false;
    win.el.style.visibility = '';
    void win.el.offsetWidth; // reflow so the transition plays
    win.el.classList.remove('minimized');
    focus(id);
  }

  function toggleMax(id) {
    const win = wins.get(id);
    if (!win) return;
    win.maximized = !win.maximized;
    win.el.classList.toggle('maximized', win.maximized);
    const label = win.maximized ? 'Restore' : 'Maximize';
    win.maxBtn.title = label;
    win.maxBtn.setAttribute('aria-label', label);
    win.maxBtn.replaceChildren(NS.Icons.el(win.maximized ? 'restore' : 'square'));
    focus(id);
  }

  function close(id) {
    const win = wins.get(id);
    if (!win) return;
    try { if (win.api && win.api.onClose) win.api.onClose(); } catch (err) { console.error(err); }
    wins.delete(id);
    win.el.classList.add('closing');
    setTimeout(() => win.el.remove(), 220);
    if (activeId === id) {
      activeId = null;
      const next = topVisible();
      if (next) focus(next.id);
    }
    bus.emit('wm:change');
  }

  /* Taskbar behaviour: open / focus / minimise */
  function toggle(id) {
    const win = wins.get(id);
    if (!win) { open(id); return; }
    if (win.minimized) restore(id);
    else if (activeId === id) minimize(id);
    else focus(id);
  }

  function minimizeAll() { [...wins.keys()].forEach(minimize); }
  function showDesktopToggle() {
    const anyVisible = [...wins.values()].some((w) => !w.minimized);
    if (anyVisible) minimizeAll(); else [...wins.keys()].forEach(restore);
  }

  const list = () => [...wins.values()].map((w) => ({ id: w.id, minimized: w.minimized, active: activeId === w.id }));

  window.addEventListener('resize', () => {
    const v = viewport();
    wins.forEach((w) => {
      if (w.maximized) return;
      const width = parseInt(w.el.style.width, 10);
      w.el.style.left = clamp(parseInt(w.el.style.left, 10), 140 - width, v.w - 140) + 'px';
      w.el.style.top = clamp(parseInt(w.el.style.top, 10), 0, v.h - 60) + 'px';
    });
  });

  NS.WM = { register, open, close, focus, minimize, restore, toggle, toggleMax, minimizeAll, showDesktopToggle, list, isOpen: (id) => wins.has(id) };
})();
