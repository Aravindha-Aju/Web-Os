(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h } = NS.util;
  const { Apps, Prefs } = NS;

  let menu, input, grid, startBtn;
  let isOpen = false;
  let closeTimer = null;

  function filtered() {
    const q = input.value.trim().toLowerCase();
    const all = Apps.all();
    if (!q) return all;
    return all.filter((a) => (a.name + ' ' + (a.keywords || '')).toLowerCase().includes(q));
  }

  function renderGrid() {
    const q = input.value.trim();
    const apps = filtered();
    if (!apps.length) {
      grid.replaceChildren(h('div', { class: 'sm-empty', text: q ? 'No apps match “' + q + '”. Press Enter to search the web.' : 'No apps yet.' }));
      return;
    }
    grid.replaceChildren(...apps.map((app, i) => {
      const b = h('button', { class: 'sm-app' + (q && i === 0 ? ' focus' : ''), type: 'button', title: app.name, dataset: { id: app.id } },
        Apps.tile(app), h('span', { class: 'label', text: app.name }));
      b.addEventListener('click', () => { close(); Apps.open(app.id); });
      b.addEventListener('auxclick', (e) => { if (e.button === 1 && app.url) { e.preventDefault(); Apps.open(app.id, { newTab: true }); } });
      b.addEventListener('contextmenu', (e) => { e.preventDefault(); NS.ContextMenu.show(Apps.menuFor(app), e.clientX, e.clientY); });
      return b;
    }));
  }

  function renderUser() {
    const name = (Prefs.get('userName') || '').trim();
    document.getElementById('sm-name').textContent = name || 'Guest';
    document.getElementById('sm-avatar').textContent = (name.charAt(0) || 'G').toUpperCase();
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    clearTimeout(closeTimer);
    input.value = '';
    renderUser();
    renderGrid();
    menu.hidden = false;
    startBtn.classList.add('active');
    startBtn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => { menu.classList.add('open'); input.focus(); });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    menu.classList.remove('open');
    startBtn.classList.remove('active');
    startBtn.setAttribute('aria-expanded', 'false');
    closeTimer = setTimeout(() => { if (!isOpen) menu.hidden = true; }, 260);
  }

  const toggle = () => (isOpen ? close() : open());

  function init() {
    menu = document.getElementById('startmenu');
    input = document.getElementById('sm-input');
    grid = document.getElementById('sm-grid');
    startBtn = document.getElementById('start-btn');

    input.addEventListener('input', renderGrid);
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const first = filtered()[0];
      if (first) { close(); Apps.open(first.id); }
      else if (input.value.trim()) { close(); NS.Search.run(input.value); }
    });

    document.addEventListener('pointerdown', (e) => {
      if (!isOpen) return;
      if (menu.contains(e.target) || startBtn.contains(e.target) || e.target.closest('.ctx, .dialog-overlay')) return;
      close();
    });

    document.getElementById('sm-add').addEventListener('click', () => { close(); Apps.promptAddShortcut(); });
    document.getElementById('sm-settings').addEventListener('click', () => { close(); NS.WM.open('settings'); });
    document.getElementById('sm-restart').addEventListener('click', () => location.reload());
    NS.bus.on('apps:change', () => { if (isOpen) renderGrid(); });
    NS.bus.on('prefs:change', renderUser);
  }

  NS.StartMenu = { init, open, close, toggle, isOpen: () => isOpen };
})();
