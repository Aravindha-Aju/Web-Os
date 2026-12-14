(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h, uid, hashHue, normalizeUrl } = NS.util;
  const { Store, Prefs, bus, data } = NS;

  const changed = () => bus.emit('apps:change');

  function faviconFor(url) {
    try { return new URL(url).origin + '/favicon.ico'; } catch (err) { return ''; }
  }

  function normalizeIconUrl(input) {
    const value = String(input || '').trim();
    if (!value) return '';
    if (value.startsWith('data:image/')) return value.slice(0, 500000);
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) ? url.href.slice(0, 2000) : '';
    } catch (err) { return ''; }
  }

  function customApps() {
    const list = Store.get('shortcuts', []);
    if (!Array.isArray(list)) return [];
    return list.filter((s) => s && s.id && s.name && normalizeUrl(s.url)).map((s) => ({
      id: s.id, name: String(s.name), url: s.url, custom: true,
      iconUrl: normalizeIconUrl(s.icon) || faviconFor(s.url), icon: null,
      letter: String(s.name).trim().charAt(0).toUpperCase() || '?',
      colors: [`hsl(${s.hue} 75% 58%)`, `hsl(${(s.hue + 45) % 360} 70% 38%)`],
      keywords: s.url,
    }));
  }

  /* Web shortcuts use the service's own favicon so they look like the real app. */
  const all = () => [...data.SYSTEM_APPS, ...data.LINK_APPS, ...customApps()].map((app) => {
    if (app.url && !app.iconUrl) return { ...app, iconUrl: faviconFor(app.url) };
    return app;
  });
  const get = (id) => all().find((a) => a.id === id) || null;

  const hidden = () => { const v = Store.get('hidden', []); return Array.isArray(v) ? v : []; };
  const pins = () => { const v = Store.get('pins', null); return Array.isArray(v) ? v.filter((id) => get(id)) : [...data.DEFAULT_PINS]; };
  const isPinned = (id) => pins().includes(id);
  const isOnDesktop = (id) => !hidden().includes(id);
  const desktopApps = () => all().filter((a) => isOnDesktop(a.id));

  function pin(id) { if (!isPinned(id)) { Store.set('pins', [...pins(), id]); changed(); } }
  function unpin(id) { Store.set('pins', pins().filter((p) => p !== id)); changed(); }
  function hideFromDesktop(id) { if (isOnDesktop(id)) { Store.set('hidden', [...hidden(), id]); changed(); } }
  function showOnDesktop(id) { Store.set('hidden', hidden().filter((x) => x !== id)); changed(); }
  function restoreHidden() { Store.remove('hidden'); changed(); }

  function addCustom(name, url, iconUrl) {
    const href = normalizeUrl(url);
    if (!href || !name) return null;
    const icon = normalizeIconUrl(iconUrl);
    const entry = { id: 'custom-' + uid(), name: name.slice(0, 40), url: href, icon, hue: hashHue(name + href) };
    const list = Store.get('shortcuts', []);
    if (!Store.set('shortcuts', [...(Array.isArray(list) ? list : []), entry])) return null;
    changed();
    return entry.id;
  }
  function removeCustom(id) {
    const list = Store.get('shortcuts', []);
    Store.set('shortcuts', (Array.isArray(list) ? list : []).filter((s) => s.id !== id));
    Store.set('pins', pins().filter((p) => p !== id));
    Store.set('hidden', hidden().filter((x) => x !== id));
    changed();
  }

  function openUrl(url, newTab) {
    const inNew = newTab === undefined ? Prefs.get('openInNewTab') : newTab;
    if (inNew) window.open(url, '_blank', 'noopener,noreferrer');
    else window.location.assign(url);
  }
  function open(id, opts) {
    const app = get(id);
    if (!app) return;
    if (app.window) NS.WM.open(app.window);
    else openUrl(app.url, opts && opts.newTab);
  }

  /* Gradient tile with a custom image, glyph, or letter fallback. */
  function tile(app, size) {
    const t = h('span', { class: 'tile' + (app.window ? ' system-tile' : '') });
    t.style.setProperty('--c1', app.colors[0]);
    t.style.setProperty('--c2', app.colors[1]);
    if (size) t.style.setProperty('--tile', size + 'px');
    if (app.iconUrl) {
      const image = h('img', { class: 'tile-image', src: app.iconUrl, alt: '', referrerpolicy: 'no-referrer' });
      image.addEventListener('error', () => {
        image.remove();
        t.classList.remove('has-image');
        t.append(app.icon ? NS.Icons.el(app.icon) : h('span', { class: 'letter', text: app.letter || '?' }));
      }, { once: true });
      t.classList.add('has-image');
      t.append(image);
    } else {
      t.append(app.icon ? NS.Icons.el(app.icon) : h('span', { class: 'letter', text: app.letter || '?' }));
    }
    return t;
  }

  /* Shared context-menu items for any app icon */
  function menuFor(app) {
    const items = [{ label: 'Open', icon: 'external', action: () => open(app.id) }];
    if (app.url) items.push({ label: 'Open in new tab', icon: 'external', action: () => open(app.id, { newTab: true }) });
    items.push({ separator: true });
    items.push(isPinned(app.id)
      ? { label: 'Unpin from taskbar', icon: 'pin', action: () => unpin(app.id) }
      : { label: 'Pin to taskbar', icon: 'pin', action: () => pin(app.id) });
    items.push(isOnDesktop(app.id)
      ? { label: 'Remove from desktop', icon: 'minus', action: () => hideFromDesktop(app.id) }
      : { label: 'Show on desktop', icon: 'plus', action: () => showOnDesktop(app.id) });
    if (app.custom) items.push({ label: 'Delete shortcut', icon: 'trash', danger: true, action: () => removeCustom(app.id) });
    return items;
  }

  async function promptAddShortcut() {
    const v = await NS.Dialog.form({
      title: 'Add shortcut',
      okText: 'Add',
      fields: [
        { name: 'name', label: 'Name', placeholder: 'My site', maxlength: 40, validate: (s) => (s ? '' : 'Enter a name.') },
        { name: 'url', label: 'Address', placeholder: 'example.com', validate: (s) => (normalizeUrl(s) ? '' : 'Enter a valid http(s) address, e.g. example.com') },
        { name: 'icon', label: 'Custom icon (optional)', placeholder: 'https://example.com/icon.png', type: 'url', validate: (s) => (!s || normalizeIconUrl(s) ? '' : 'Use an http(s) image URL, or leave this blank for the site favicon.') },
      ],
    });
    if (!v) return null;
    const id = addCustom(v.name, v.url, v.icon);
    if (id) NS.Toast.show('Added “' + v.name + '”');
    else NS.Toast.show('Could not save shortcut (storage full?)', 'error');
    return id;
  }

  bus.on('external', (key) => { if (['shortcuts', 'pins', 'hidden', '*'].includes(key)) changed(); });

  NS.Apps = {
    all, get, desktopApps, pins, isPinned, isOnDesktop, pin, unpin, hideFromDesktop, showOnDesktop,
    restoreHidden, hasHidden: () => hidden().length > 0, addCustom, removeCustom, open, openUrl, tile, menuFor, promptAddShortcut,
  };
})();
