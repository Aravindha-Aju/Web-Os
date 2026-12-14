(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h } = NS.util;
  const { Prefs, Apps, Icons, data } = NS;

  let form, input, results, engineBtn;
  let rows = [];
  let activeIdx = -1;

  const engine = () => data.ENGINES[Prefs.get('searchEngine')] || data.ENGINES.duckduckgo;

  /* Decide whether text is a URL or a web search. Returns { type, url }. */
  function resolve(text) {
    const q = String(text || '').trim();
    if (!q) return null;
    if (/^https?:\/\/\S+$/i.test(q)) return { type: 'url', url: q };
    if (/^localhost(:\d+)?([/?#]\S*)?$/i.test(q) || /^\d{1,3}(\.\d{1,3}){3}(:\d+)?([/?#]\S*)?$/.test(q)) return { type: 'url', url: 'http://' + q };
    if (/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]\S*)?$/i.test(q)) return { type: 'url', url: 'https://' + q };
    return { type: 'search', url: engine().url.replace('%s', encodeURIComponent(q)) };
  }

  function run(text) {
    const r = resolve(text);
    if (!r) return;
    close();
    Apps.openUrl(r.url);
  }

  function close() {
    results.hidden = true;
    rows = [];
    activeIdx = -1;
  }

  function highlight() {
    [...results.children].forEach((n, i) => n.classList.toggle('active', i === activeIdx));
  }

  function suggestions(q) {
    const lc = q.toLowerCase();
    return Apps.all().filter((a) => a.name.toLowerCase().includes(lc)).slice(0, 4);
  }

  function renderResults() {
    const q = input.value.trim();
    if (!q) { close(); return; }
    const r = resolve(q);
    rows = [];
    const main = r.type === 'url'
      ? { glyph: 'external', title: 'Go to ' + r.url.replace(/^https?:\/\//, ''), sub: 'Open address', run: () => run(q) }
      : { glyph: 'search', title: q, sub: 'Search ' + engine().name, run: () => run(q) };
    rows.push(main);
    suggestions(q).forEach((a) => rows.push({ app: a, title: a.name, sub: a.window ? 'App' : 'Shortcut', run: () => { close(); input.value = ''; Apps.open(a.id); } }));
    results.replaceChildren(...rows.map((row, i) => h('button', {
      class: 'sr-item', type: 'button', role: 'option', dataset: { i },
      onclick: row.run,
    },
    row.app ? Apps.tile(row.app, 30) : h('span', { class: 'sr-glyph' }, Icons.el(row.glyph)),
    h('span', { class: 'sr-text' }, h('span', { class: 'sr-title', text: row.title }), h('span', { class: 'sr-sub', text: row.sub })))));
    results.hidden = false;
    activeIdx = -1;
  }

  function updateEngineLabel() { engineBtn.textContent = engine().name; }

  function init() {
    form = document.getElementById('search-form');
    input = document.getElementById('search-input');
    results = document.getElementById('search-results');
    engineBtn = document.getElementById('search-engine');
    updateEngineLabel();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (activeIdx >= 0 && rows[activeIdx]) rows[activeIdx].run(); else run(input.value);
    });
    input.addEventListener('input', renderResults);
    input.addEventListener('keydown', (e) => {
      if (results.hidden || !rows.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = (activeIdx + 1) % rows.length; highlight(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = activeIdx <= 0 ? rows.length - 1 : activeIdx - 1; highlight(); }
    });
    // keep input focused while clicking a result, close when clicking elsewhere
    results.addEventListener('pointerdown', (e) => e.preventDefault());
    document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#search-wrap')) close(); });

    engineBtn.addEventListener('click', () => {
      const r = engineBtn.getBoundingClientRect();
      NS.ContextMenu.show(Object.entries(data.ENGINES).map(([id, en]) => ({
        label: en.name, checked: id === Prefs.get('searchEngine'),
        action: () => { Prefs.set('searchEngine', id); input.focus(); },
      })), r.left, r.bottom + 8);
    });
    NS.bus.on('prefs:change', () => { updateEngineLabel(); });
  }

  function focus() { input.focus(); input.select(); }

  NS.Search = { init, resolve, run, focus, close };
})();
