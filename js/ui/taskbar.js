(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h } = NS.util;
  const { Apps, WM, bus, Icons } = NS;

  let container = null;
  let lastSig = '';

  function items() {
    const ids = Apps.pins();
    WM.list().forEach((w) => { if (!ids.includes(w.id)) ids.push(w.id); });
    return ids.map((id) => Apps.get(id)).filter(Boolean);
  }

  function buildButton(app) {
    const btn = h('button', { class: 'tb-item', type: 'button', title: app.name, 'aria-label': app.name, dataset: { id: app.id } },
      Apps.tile(app), h('span', { class: 'tb-dot' }));
    btn.addEventListener('click', () => { if (app.window) WM.toggle(app.window); else Apps.open(app.id); });
    btn.addEventListener('auxclick', (e) => { if (e.button === 1 && app.url) { e.preventDefault(); Apps.open(app.id, { newTab: true }); } });
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const menu = Apps.menuFor(app).filter((i) => i.label !== 'Remove from desktop' && i.label !== 'Show on desktop');
      if (app.window && WM.isOpen(app.window)) menu.unshift({ label: 'Close window', icon: 'close', action: () => WM.close(app.window) });
      NS.ContextMenu.show(menu, e.clientX, e.clientY);
    });
    return btn;
  }

  function render() {
    const list = items();
    const sig = list.map((a) => a.id).join('|');
    if (sig !== lastSig) {
      lastSig = sig;
      container.replaceChildren(...list.map(buildButton));
    }
    const state = new Map(WM.list().map((w) => [w.id, w]));
    container.querySelectorAll('.tb-item').forEach((btn) => {
      const w = state.get(btn.dataset.id);
      btn.classList.toggle('open', !!w);
      btn.classList.toggle('active', !!w && w.active && !w.minimized);
    });
  }

  function updateThemeButton() {
    const btn = document.getElementById('tb-theme');
    const dark = NS.Theme.resolvedTheme() === 'dark';
    btn.replaceChildren(Icons.el(dark ? 'moon' : 'sun'));
    btn.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
  }

  function init() {
    container = document.getElementById('tb-apps');
    render();
    updateThemeButton();
    document.getElementById('tb-theme').addEventListener('click', () => NS.Theme.toggle());
    const taskButton = document.getElementById('tb-show-desktop');
    taskButton.dataset.icon = 'database';
    taskButton.replaceChildren(Icons.el('database'));
    taskButton.title = 'Task Manager';
    taskButton.setAttribute('aria-label', 'Task Manager');
    taskButton.addEventListener('click', () => WM.open('task-manager'));
    document.getElementById('start-btn').addEventListener('click', (e) => { e.stopPropagation(); NS.StartMenu.toggle(); });
    bus.on('wm:change', render);
    bus.on('apps:change', render);
    bus.on('theme:applied', updateThemeButton);
  }

  NS.Taskbar = { init, render };
})();
