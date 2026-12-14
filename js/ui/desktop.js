(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h, clamp, debounce, isTyping } = NS.util;
  const { Store, Prefs, Apps, bus } = NS;

  const PAD = 20;
  const TASKBAR_RESERVE = 100;
  let layer = null;
  let positions = {};
  let selectedId = null;
  let suppressClick = false;

  function metrics() {
    const size = Prefs.get('iconSize');
    const W = (layer && layer.clientWidth) || window.innerWidth;
    const H = (layer && layer.clientHeight) || window.innerHeight;
    const cellW = Math.max(92, size + 34);
    const cellH = size + 64;
    return {
      size, W, H, cellW, cellH,
      rows: Math.max(1, Math.floor((H - PAD - TASKBAR_RESERVE) / cellH)),
      cols: Math.max(1, Math.floor((W - PAD) / cellW)),
    };
  }

  const cellOf = (p, m) => ({ c: Math.round((p.x - PAD) / m.cellW), r: Math.round((p.y - PAD) / m.cellH) });
  const cellPos = (c, r, m) => ({ x: PAD + c * m.cellW, y: PAD + r * m.cellH });
  const clampPos = (p, m) => ({
    x: clamp(p.x, 0, m.W - m.cellW),
    y: clamp(p.y, 0, m.H - m.cellH - TASKBAR_RESERVE + 40),
  });

  /* Saved positions win; everything else flows into free cells, column by column. */
  function place(apps, saved, m) {
    const pos = {};
    const taken = new Set();
    apps.forEach((a) => {
      const p = saved && saved[a.id];
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
        pos[a.id] = clampPos(p, m);
        const c = cellOf(pos[a.id], m);
        taken.add(c.c + ',' + c.r);
      }
    });
    let idx = 0;
    apps.forEach((a) => {
      if (pos[a.id]) return;
      for (;;) {
        const c = Math.floor(idx / m.rows);
        const r = idx % m.rows;
        idx++;
        if (!taken.has(c + ',' + r)) { pos[a.id] = cellPos(c, r, m); taken.add(c + ',' + r); break; }
      }
    });
    return pos;
  }

  /* Snap a dropped point to the nearest free grid cell. */
  function snap(x, y, id, m) {
    const c = clamp(Math.round((x - PAD) / m.cellW), 0, m.cols - 1);
    const r = clamp(Math.round((y - PAD) / m.cellH), 0, m.rows - 1);
    const taken = new Set();
    Object.entries(positions).forEach(([oid, p]) => { if (oid !== id) { const k = cellOf(p, m); taken.add(k.c + ',' + k.r); } });
    if (!taken.has(c + ',' + r)) return cellPos(c, r, m);
    let best = null;
    let bd = Infinity;
    for (let cc = 0; cc < m.cols; cc++) {
      for (let rr = 0; rr < m.rows; rr++) {
        if (taken.has(cc + ',' + rr)) continue;
        const d = (cc - c) ** 2 + (rr - r) ** 2;
        if (d < bd) { bd = d; best = [cc, rr]; }
      }
    }
    return best ? cellPos(best[0], best[1], m) : cellPos(c, r, m);
  }

  function select(id) {
    selectedId = id;
    layer.querySelectorAll('.icon').forEach((n) => n.classList.toggle('selected', n.dataset.id === id));
  }

  function openApp(id, newTab) { Apps.open(id, { newTab }); }

  function buildIcon(app, i, first) {
    const node = h('div', { class: 'icon' + (first ? ' enter' : ''), role: 'button', tabindex: '0', dataset: { id: app.id }, 'aria-label': app.name },
      Apps.tile(app), h('span', { class: 'icon-label', text: app.name }));
    node.style.setProperty('--i', i);
    bindIcon(node, app.id);
    return node;
  }

  function bindIcon(node, id) {
    let st = null;
    node.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      suppressClick = false;
      st = { pid: e.pointerId, sx: e.clientX, sy: e.clientY, ox: parseFloat(node.style.left) || 0, oy: parseFloat(node.style.top) || 0, moved: false };
      if (node.setPointerCapture) node.setPointerCapture(e.pointerId);
      select(id);
    });
    node.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.pid) return;
      const dx = e.clientX - st.sx;
      const dy = e.clientY - st.sy;
      if (!st.moved) {
        if (Math.hypot(dx, dy) < 6) return;
        st.moved = true;
        node.classList.add('dragging');
      }
      const m = metrics();
      const p = clampPos({ x: st.ox + dx, y: st.oy + dy }, m);
      node.style.left = p.x + 'px';
      node.style.top = p.y + 'px';
    });
    const end = (e) => {
      if (!st || e.pointerId !== st.pid) return;
      const moved = st.moved;
      st = null;
      if (!moved) return;
      suppressClick = true;
      node.classList.remove('dragging');
      const m = metrics();
      let p = clampPos({ x: parseFloat(node.style.left), y: parseFloat(node.style.top) }, m);
      if (Prefs.get('snapToGrid')) p = snap(p.x, p.y, id, m);
      positions[id] = p;
      node.style.left = p.x + 'px';
      node.style.top = p.y + 'px';
      Store.set('layout', positions); // persist every icon so nothing jumps later
    };
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', end);

    node.addEventListener('click', () => {
      if (suppressClick) { suppressClick = false; return; }
      if (Prefs.get('openMode') === 'single') openApp(id);
    });
    node.addEventListener('dblclick', () => { if (Prefs.get('openMode') === 'double') openApp(id); });
    node.addEventListener('auxclick', (e) => { if (e.button === 1) { e.preventDefault(); openApp(id, true); } });
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openApp(id); }
      if (e.key === 'Delete') Apps.hideFromDesktop(id);
    });
    node.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      select(id);
      const app = Apps.get(id);
      if (app) NS.ContextMenu.show(Apps.menuFor(app), e.clientX, e.clientY);
    });
  }

  function render(first) {
    const apps = Apps.desktopApps();
    const m = metrics();
    positions = place(apps, Store.get('layout', {}), m);
    layer.style.setProperty('--cell-w', m.cellW + 'px');
    const existing = new Map([...layer.children].map((n) => [n.dataset.id, n]));
    apps.forEach((app, i) => {
      let node = existing.get(app.id);
      if (node) existing.delete(app.id);
      else { node = buildIcon(app, i, first); layer.append(node); }
      node.style.left = positions[app.id].x + 'px';
      node.style.top = positions[app.id].y + 'px';
      node.classList.toggle('selected', app.id === selectedId);
    });
    existing.forEach((n) => n.remove());
  }

  function resetLayout() {
    Store.remove('layout');
    render(false);
    NS.Toast.show('Icon layout reset');
  }

  function desktopMenu(e) {
    if (isTyping(e.target) || e.target.closest('.win, .taskbar, .startmenu, .search-wrap')) return;
    e.preventDefault();
    NS.ContextMenu.show([
      { label: 'New note', icon: 'note', action: () => NS.Notes.newNote() },
      { label: 'Add shortcut…', icon: 'plus', action: () => Apps.promptAddShortcut() },
      { separator: true },
      { label: 'Change wallpaper', icon: 'palette', action: () => NS.WM.open('settings', { section: 'appearance' }) },
      { label: 'Toggle light / dark', icon: NS.Theme.resolvedTheme() === 'dark' ? 'sun' : 'moon', action: () => NS.Theme.toggle() },
      { label: 'Settings', icon: 'gear', action: () => NS.WM.open('settings') },
      { separator: true },
      { label: 'Reset icon layout', icon: 'refresh', action: resetLayout },
      { label: 'Restore removed icons', icon: 'plus', disabled: !Apps.hasHidden(), action: () => { Apps.restoreHidden(); NS.Toast.show('Icons restored'); } },
      { label: 'Reload page', icon: 'refresh', action: () => location.reload() },
    ], e.clientX, e.clientY);
  }

  function init() {
    layer = document.getElementById('icon-layer');
    render(true);
    document.getElementById('desktop').addEventListener('contextmenu', desktopMenu);
    document.getElementById('desktop').addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.icon')) select(null);
    });
    bus.on('apps:change', () => render(false));
    bus.on('prefs:change', (d) => { if (d.key === 'iconSize' || d.key === '*') render(false); });
    bus.on('external', (k) => { if (k === 'layout') render(false); });
    window.addEventListener('resize', debounce(() => render(false), 120));
  }

  NS.Desktop = { init, render, resetLayout };
})();
