(function () {
  'use strict';
  if (window.top !== window || document.getElementById('helium-browser-island')) return;

  const host = document.createElement('div');
  host.id = 'helium-browser-island';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host { all: initial; }
      .island { position: fixed; top: 12px; left: 50%; z-index: 2147483647; width: 128px; height: 32px; box-sizing: border-box; transform: translateX(-50%); display: flex; align-items: center; justify-content: center; font: 600 10px/1.2 system-ui, sans-serif; letter-spacing: .12em; color: #fff; background: linear-gradient(145deg,#07080c,#191b25); border: 1px solid rgba(255,255,255,.16); border-radius: 999px; box-shadow: 0 10px 30px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.14); cursor: pointer; transition: width .35s cubic-bezier(.22,1,.36,1), height .35s cubic-bezier(.22,1,.36,1), border-radius .35s cubic-bezier(.22,1,.36,1); }
      .island:hover { box-shadow: 0 12px 34px rgba(0,0,0,.42), 0 0 0 3px rgba(124,140,255,.2); }
      .island.open { top: 12px; width: calc(100vw - 24px); height: calc(100vh - 24px); border-radius: 28px; display: block; padding: 16px; cursor: default; background: #090a0f; box-shadow: 0 22px 58px rgba(0,0,0,.5), 0 0 0 1px rgba(124,140,255,.18), inset 0 1px 0 rgba(255,255,255,.14); }
      .expand { position: absolute; right: 9px; top: 7px; display: block; width: 20px; height: 20px; padding: 0; color: rgba(255,255,255,.52); background: transparent; font-size: 14px; line-height: 20px; }
      .expand:hover { color: #fff; background: rgba(124,140,255,.28); }
      .open .expand { right: 14px; top: 14px; }
      .top { height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 4px 8px; border-bottom: 1px solid rgba(255,255,255,.09); }
      .brand { display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,.86); }
      .label { font-size: 10px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
      .tab-count { margin-left: 2px; padding: 3px 6px; border-radius: 999px; color: rgba(255,255,255,.56); background: rgba(255,255,255,.08); font: 600 10px system-ui,sans-serif; letter-spacing: 0; }
      .actions { display: flex; gap: 3px; opacity: 0; pointer-events: none; transition: opacity .2s; }
      .open .actions { opacity: 1; pointer-events: auto; }
      button { border: 0; color: rgba(255,255,255,.72); background: rgba(255,255,255,.07); border-radius: 9px; padding: 6px 8px; font: 600 10px system-ui,sans-serif; cursor: pointer; transition: background .18s, color .18s, transform .18s; }
      button:hover { color: #fff; background: rgba(124,140,255,.32); transform: translateY(-1px); }
      .tabs { max-height: calc(100% - 45px); overflow: auto; display: none; gap: 6px; flex-direction: column; padding: 12px 2px 2px; }
      .open .tabs { display: flex; }
      .tab { display: flex; align-items: center; gap: 9px; min-width: 0; padding: 7px 8px; border-radius: 12px; color: rgba(255,255,255,.82); background: rgba(255,255,255,.045); border: 1px solid transparent; transition: background .18s, border-color .18s, transform .18s; }
      .tab.active { background: linear-gradient(90deg, rgba(124,140,255,.24), rgba(124,140,255,.08)); border-color: rgba(124,140,255,.35); box-shadow: inset 3px 0 0 #7c8cff; }
      .tab:hover { background: rgba(255,255,255,.12); border-color: rgba(255,255,255,.12); transform: translateX(2px); }
      .favicon { width: 18px; height: 18px; flex: none; border-radius: 5px; object-fit: contain; background: rgba(255,255,255,.9); }
      .tab-title { min-width: 0; flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: left; font: 500 12px system-ui,sans-serif; }
      .close { padding: 4px 7px; color: rgba(255,255,255,.5); background: transparent; }
      .close:hover { color: #ff8794; background: rgba(255,80,100,.14); }
      .empty { padding: 28px 0; color: rgba(255,255,255,.5); text-align: center; font: 11px system-ui,sans-serif; }
    </style>
    <section class="island" aria-label="HeliumOS browser controls">
      <button class="expand" data-action="expand" aria-label="Expand Dynamic Island" title="Expand">↗</button>
      <div class="top">
        <div class="brand"><span class="label">HeliumOS</span><span class="tab-count">0</span></div>
        <div class="actions">
          <button data-action="home" title="Go to HeliumOS home">Home</button>
          <button data-action="new" title="Open a new HeliumOS tab">+</button>
          <button data-action="reload" title="Reload this tab">↻</button>
          <button data-action="fullscreen" title="Toggle website fullscreen">⛶</button>
        </div>
      </div>
      <div class="tabs"><div class="empty">Loading tabs…</div></div>
    </section>`;

  document.documentElement.appendChild(host);
  const island = root.querySelector('.island');
  const tabsEl = root.querySelector('.tabs');
  const countEl = root.querySelector('.tab-count');
  const expandButton = root.querySelector('.expand');
  let expanded = false;

  function message(type, id) {
    return new Promise((resolve) => chrome.runtime.sendMessage({ type, id }, resolve));
  }

  function render(tabs) {
    if (countEl) countEl.textContent = String((tabs || []).length);
    tabsEl.replaceChildren();
    if (!tabs || !tabs.length) {
      tabsEl.append(Object.assign(document.createElement('div'), { className: 'empty', textContent: 'No open tabs' }));
      return;
    }
    tabs.forEach((tab) => {
      const row = document.createElement('div');
      row.className = 'tab' + (tab.active ? ' active' : '');
      const icon = document.createElement('img');
      icon.className = 'favicon'; icon.alt = ''; icon.src = tab.favIconUrl || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2218%22 height=%2218%22%3E%3Crect width=%2218%22 height=%2218%22 rx=%225%22 fill=%22%237c8cff%22/%3E%3C/svg%3E';
      const title = document.createElement('span'); title.className = 'tab-title'; title.textContent = tab.title;
      const close = document.createElement('button'); close.className = 'close'; close.textContent = '×'; close.title = 'Close tab';
      close.addEventListener('click', (event) => { event.stopPropagation(); message('helium:close-tab', tab.id).then(refresh); });
      row.append(icon, title, close);
      row.addEventListener('click', () => { message('helium:activate-tab', tab.id); });
      tabsEl.append(row);
    });
  }

  function refresh() { message('helium:list-tabs').then((result) => render(result && result.tabs)); }
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }
  function setExpanded(value) {
    expanded = value;
    island.classList.toggle('open', expanded);
    if (expandButton) {
      expandButton.textContent = expanded ? '×' : '↗';
      expandButton.setAttribute('aria-label', expanded ? 'Close Dynamic Island' : 'Expand Dynamic Island');
      expandButton.title = expanded ? 'Close' : 'Expand';
    }
    if (expanded) refresh();
  }

  island.addEventListener('click', (event) => { if (event.target === island || event.target.closest('.brand')) setExpanded(!expanded); });
  root.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => {
    const action = button.dataset.action;
    if (action === 'expand') { setExpanded(!expanded); return; }
    if (action === 'home') message('helium:home');
    if (action === 'new') message('helium:new-tab');
    if (action === 'reload') message('helium:reload');
    if (action === 'fullscreen') toggleFullscreen();
  }));
  document.addEventListener('fullscreenchange', () => {
    const button = root.querySelector('[data-action="fullscreen"]');
    if (button) {
      const active = !!document.fullscreenElement;
      button.textContent = active ? '⛶' : '⛶';
      button.title = active ? 'Exit fullscreen' : 'Toggle website fullscreen';
    }
  });
  chrome.runtime.onMessage.addListener((message) => { if (message.type === 'helium:tabs-changed' && expanded) refresh(); });
})();
