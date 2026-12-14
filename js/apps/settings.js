(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h, download } = NS.util;
  const { Prefs, Store, Icons, data } = NS;

  const SECTIONS = [
    { id: 'appearance', label: 'Appearance', icon: 'palette' },
    { id: 'desktop', label: 'Desktop', icon: 'desktop' },
    { id: 'general', label: 'Clock & search', icon: 'sliders' },
    { id: 'data', label: 'Data & backup', icon: 'database' },
    { id: 'about', label: 'About', icon: 'info' },
  ];
  const BACKUP_KEYS = ['prefs', 'notes', 'notesActive', 'layout', 'shortcuts', 'hidden', 'pins', 'winGeo', 'wallpaperImage'];

  /* ---------- control builders ---------- */
  const row = (label, desc, control, cls) => h('div', { class: 'set-row' + (cls ? ' ' + cls : '') },
    h('div', { class: 'set-meta' }, h('div', { class: 'set-label', text: label }), desc ? h('div', { class: 'set-desc', text: desc }) : null),
    h('div', { class: 'set-control' }, control));

  const toggle = (key) => h('label', { class: 'switch' },
    h('input', { type: 'checkbox', role: 'switch', checked: !!Prefs.get(key), onchange: (e) => Prefs.set(key, e.target.checked) }),
    h('span', { class: 'switch-track' }));

  function segmented(key, options) {
    const wrap = h('div', { class: 'segmented', role: 'group' });
    options.forEach((o) => {
      const b = h('button', { class: 'seg-btn' + (Prefs.get(key) === o.value ? ' active' : ''), type: 'button', text: o.label, 'aria-pressed': String(Prefs.get(key) === o.value),
        onclick: () => {
          Prefs.set(key, o.value);
          wrap.querySelectorAll('.seg-btn').forEach((x) => { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
          b.classList.add('active');
          b.setAttribute('aria-pressed', 'true');
        } });
      wrap.append(b);
    });
    return wrap;
  }

  function select(key, options) {
    const s = h('select', { class: 'field', onchange: (e) => Prefs.set(key, e.target.value) },
      options.map((o) => h('option', { value: o.value, text: o.label })));
    s.value = Prefs.get(key);
    return s;
  }

  /* Slider: `scale` converts between displayed value and stored value */
  function range(key, min, max, step, scale, fmt) {
    const input = h('input', { type: 'range', 'aria-label': key });
    input.min = min; input.max = max; input.step = step;
    input.value = String(Math.round(Prefs.get(key) * scale));
    const val = h('span', { class: 'range-val', text: fmt(+input.value) });
    input.addEventListener('input', () => { val.textContent = fmt(+input.value); Prefs.set(key, +input.value / scale); });
    return h('div', { class: 'range' }, input, val);
  }

  /* ---------- sections ---------- */
  function appearance() {
    const frag = h('div');
    frag.append(
      h('h2', { class: 'set-title', text: 'Appearance' }),
      row('Theme', 'Light, dark, or follow your system.', segmented('theme', [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'auto', label: 'Auto' }])),
    );

    const swatches = h('div', { class: 'swatches' });
    const colorInput = h('input', { type: 'color', value: Prefs.get('accent'), 'aria-label': 'Custom accent colour' });
    const markAccent = () => swatches.querySelectorAll('.swatch').forEach((s) => s.classList.toggle('active', s.dataset.color === Prefs.get('accent')));
    data.ACCENTS.forEach((c) => {
      const b = h('button', { class: 'swatch', type: 'button', title: c, 'aria-label': 'Accent ' + c, dataset: { color: c },
        onclick: () => { Prefs.set('accent', c); colorInput.value = c; markAccent(); } });
      b.style.setProperty('--c', c);
      swatches.append(b);
    });
    colorInput.addEventListener('input', () => { Prefs.set('accent', colorInput.value); markAccent(); });
    swatches.append(colorInput);
    markAccent();
    frag.append(row('Accent colour', 'Used for highlights, buttons and focus rings.', swatches));

    frag.append(
      row('Glass opacity', 'How see-through panels and windows are.', range('glass', 10, 85, 1, 100, (v) => v + '%')),
      row('Blur strength', 'Lower this on slow graphics hardware.', range('blur', 0, 50, 1, 1, (v) => v + 'px')),
      row('Animated wallpaper', 'Slowly drifting gradient.', toggle('animateWallpaper')),
      h('div', { class: 'set-group', text: 'Wallpaper' }),
    );

    const grid = h('div', { class: 'wp-grid' });
    const markWp = () => grid.querySelectorAll('.wp-card').forEach((c) => c.classList.toggle('active', c.dataset.id === Prefs.get('wallpaper')));
    data.WALLPAPERS.forEach((w) => {
      const card = h('button', { class: 'wp-card', type: 'button', dataset: { id: w.id }, 'aria-label': 'Wallpaper ' + w.name,
        onclick: () => { Prefs.set('wallpaper', w.id); markWp(); } }, h('span', { text: w.name }));
      card.style.backgroundImage = w.css;
      grid.append(card);
    });
    markWp();
    frag.append(grid);

    // custom two-colour gradient
    const [c1, c2] = Prefs.get('customColors');
    const in1 = h('input', { type: 'color', value: c1, 'aria-label': 'Gradient colour 1' });
    const in2 = h('input', { type: 'color', value: c2, 'aria-label': 'Gradient colour 2' });
    const applyCustom = () => { Prefs.set('customColors', [in1.value, in2.value]); Prefs.set('wallpaper', 'custom'); markWp(); };
    in1.addEventListener('input', applyCustom);
    in2.addEventListener('input', applyCustom);
    frag.append(h('div', { class: 'wp-custom' }, h('div', { class: 'label' }, h('div', { class: 'set-label', text: 'Custom gradient' }), h('div', { class: 'set-desc', text: 'Pick two colours.' })), in1, in2));

    // custom image
    const fileInput = h('input', { type: 'file', accept: 'image/*', hidden: true, 'aria-label': 'Choose wallpaper image', onchange: () => { if (fileInput.files[0]) uploadImage(fileInput.files[0], markWp); fileInput.value = ''; } });
    frag.append(h('div', { class: 'wp-custom' },
      h('div', { class: 'label' }, h('div', { class: 'set-label', text: 'Your own image' }), h('div', { class: 'set-desc', text: 'Resized and stored locally in this browser.' })),
      h('button', { class: 'btn', type: 'button', onclick: () => fileInput.click() }, Icons.el('upload'), 'Choose image…'),
      h('button', { class: 'btn', type: 'button', onclick: () => { Store.remove('wallpaperImage'); NS.Theme.refreshWallpaper(); if (Prefs.get('wallpaper') === 'image') Prefs.set('wallpaper', 'aurora'); markWp(); NS.Toast.show('Image removed'); } }, Icons.el('trash'), 'Remove'),
      fileInput));
    return frag;
  }

  function uploadImage(file, markWp) {
    if (!file.type.startsWith('image/')) { NS.Toast.show('Please choose an image file', 'error'); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 1920;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      if (!Store.set('wallpaperImage', dataUrl)) { NS.Toast.show('Image is too large to store locally', 'error'); return; }
      NS.Theme.refreshWallpaper();
      Prefs.set('wallpaper', 'image');
      markWp();
      NS.Toast.show('Wallpaper updated');
    };
    img.onerror = () => { URL.revokeObjectURL(url); NS.Toast.show('Could not read that image', 'error'); };
    img.src = url;
  }

  function desktop() {
    return h('div', null,
      h('h2', { class: 'set-title', text: 'Desktop' }),
      row('Icon size', null, range('iconSize', 44, 100, 2, 1, (v) => v + 'px')),
      row('Snap icons to grid', 'Dropped icons align to neat cells.', toggle('snapToGrid')),
      row('Open apps with', 'Single click is quicker; double click feels like a desktop.', segmented('openMode', [{ value: 'single', label: 'Click' }, { value: 'double', label: 'Double-click' }])),
      row('Open links in a new tab', 'Otherwise they replace this tab.', toggle('openInNewTab')),
      h('div', { class: 'set-group', text: 'Layout' }),
      row('Icon positions', 'Arrange icons back into the default grid.', h('button', { class: 'btn', type: 'button', onclick: () => NS.Desktop.resetLayout() }, 'Reset layout')),
      row('Removed icons', 'Bring back any icons you removed from the desktop.', h('button', { class: 'btn', type: 'button', onclick: () => { NS.Apps.restoreHidden(); NS.Toast.show('Icons restored'); } }, 'Restore icons')),
      row('Shortcuts', 'Add your own website to the desktop.', h('button', { class: 'btn', type: 'button', onclick: () => NS.Apps.promptAddShortcut() }, Icons.el('plus'), 'Add shortcut…')),
    );
  }

  function general() {
    const name = h('input', { class: 'field set-text', type: 'text', placeholder: 'Your name', maxlength: 40, 'aria-label': 'Your name', value: Prefs.get('userName') });
    name.addEventListener('input', () => Prefs.set('userName', name.value));
    return h('div', null,
      h('h2', { class: 'set-title', text: 'Clock & search' }),
      row('Your name', 'Shown in the greeting and start menu.', name),
      row('Show clock and greeting', null, toggle('showClock')),
      row('24-hour clock', null, toggle('clock24')),
      row('Show seconds', null, toggle('showSeconds')),
      row('Show search bar', null, toggle('showSearch')),
      row('Search engine', 'Used by the search bar.', select('searchEngine', Object.entries(data.ENGINES).map(([value, e]) => ({ value, label: e.name })))),
    );
  }

  function backup() {
    const importInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, 'aria-label': 'Choose backup file', onchange: () => { if (importInput.files[0]) importBackup(importInput.files[0]); importInput.value = ''; } });
    return h('div', null,
      h('h2', { class: 'set-title', text: 'Data & backup' }),
      row('Export backup', 'Download settings, notes and shortcuts as a JSON file.', h('button', { class: 'btn', type: 'button', onclick: exportBackup }, Icons.el('download'), 'Export')),
      row('Import backup', 'Restore from a file exported earlier. Replaces current data.', h('div', null, h('button', { class: 'btn', type: 'button', onclick: () => importInput.click() }, Icons.el('upload'), 'Import…'), importInput)),
      h('div', { class: 'set-group', text: 'Reset' }),
      row('Reset settings', 'Restore default theme, wallpaper and options. Notes are kept.', h('button', { class: 'btn', type: 'button', onclick: async () => {
        if (await NS.Dialog.confirm({ title: 'Reset settings?', message: 'Theme, wallpaper and preferences return to their defaults.', okText: 'Reset' })) { Prefs.reset(); NS.Toast.show('Settings reset'); NS.Settings.rerender(); }
      } }, 'Reset')),
      row('Erase all data', 'Deletes settings, notes, shortcuts and layout from this browser.', h('button', { class: 'btn danger', type: 'button', onclick: async () => {
        if (await NS.Dialog.confirm({ title: 'Erase everything?', message: 'This permanently deletes all HeliumOS data stored in this browser.', okText: 'Erase all', danger: true })) { Store.clearAll(); location.reload(); }
      } }, Icons.el('trash'), 'Erase…')),
    );
  }

  function exportBackup() {
    const out = {};
    BACKUP_KEYS.forEach((k) => { const v = Store.get(k, undefined); if (v !== undefined) out[k] = v; });
    download('heliumos-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ app: 'HeliumOS', version: 1, data: out }, null, 2), 'application/json');
    NS.Toast.show('Backup downloaded');
  }

  function importBackup(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      let parsed;
      try { parsed = JSON.parse(String(reader.result)); } catch (err) { parsed = null; }
      if (!parsed || parsed.app !== 'HeliumOS' || typeof parsed.data !== 'object' || !parsed.data) { NS.Toast.show('That is not a HeliumOS backup', 'error'); return; }
      if (!(await NS.Dialog.confirm({ title: 'Import backup?', message: 'This replaces your current settings, notes and shortcuts.', okText: 'Import' }))) return;
      BACKUP_KEYS.forEach((k) => {
        if (!(k in parsed.data)) return;
        if (k === 'wallpaperImage' && !(typeof parsed.data[k] === 'string' && parsed.data[k].startsWith('data:image/'))) return;
        Store.set(k, parsed.data[k]);
      });
      location.reload();
    };
    reader.onerror = () => NS.Toast.show('Could not read file', 'error');
    reader.readAsText(file);
  }

  function about() {
    return h('div', null,
      h('h2', { class: 'set-title', text: 'About HeliumOS' }),
      h('div', { class: 'about-box' },
        h('div', { text: 'A WebOS-style new tab page for Helium on Debian. Version 1.0.0. No permissions, no network requests, no tracking — everything stays in this browser.' }),
        h('br'),
        h('div', null, h('kbd', { text: '/' }), ' focus search   ', h('kbd', { text: 'Esc' }), ' close menus   ', h('kbd', { text: 'Ctrl' }), '+', h('kbd', { text: 'S' }), ' save note'),
        h('div', { text: 'Right-click the desktop or any icon for more options. Drag icons to arrange them.' })));
  }

  const BUILDERS = { appearance, desktop, general, data: backup, about };

  function render(body, ctx) {
    let section = (ctx.opts && ctx.opts.section) || 'appearance';
    const panel = h('div', { class: 'set-panel' });
    const nav = h('nav', { class: 'set-nav', 'aria-label': 'Settings sections' });

    function show() {
      nav.querySelectorAll('.set-nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === section));
      panel.replaceChildren((BUILDERS[section] || appearance)());
      panel.scrollTop = 0;
    }
    SECTIONS.forEach((s) => nav.append(h('button', { class: 'set-nav-btn', type: 'button', dataset: { id: s.id }, onclick: () => { section = s.id; show(); } }, Icons.el(s.icon), s.label)));
    body.append(h('div', { class: 'settings' }, nav, panel));
    show();

    const api = {
      navigate(id) { if (BUILDERS[id]) { section = id; show(); } },
      rerender: show,
      onClose() { if (NS.Settings.api === api) NS.Settings.api = null; },
    };
    NS.Settings.api = api;
    return api;
  }

  NS.WM.register('settings', { title: 'Settings', width: 840, height: 560, minWidth: 560, minHeight: 360, render });
  NS.Settings = { api: null, rerender() { if (NS.Settings.api) NS.Settings.api.rerender(); } };
})();
