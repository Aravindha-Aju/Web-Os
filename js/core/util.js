(function () {
  'use strict';
  const NS = (window.HeliumOS = window.HeliumOS || {});

  /* Tiny event bus */
  const handlers = new Map();
  const bus = {
    on(evt, fn) {
      if (!handlers.has(evt)) handlers.set(evt, new Set());
      handlers.get(evt).add(fn);
      return () => handlers.get(evt).delete(fn);
    },
    emit(evt, data) {
      const set = handlers.get(evt);
      if (!set) return;
      [...set].forEach((fn) => {
        try { fn(data); } catch (err) { console.error('[HeliumOS]', evt, err); }
      });
    },
  };

  /* DOM builder. Text is always set via textContent / text nodes (never innerHTML). */
  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'style') el.style.cssText = v;
        else if (k === 'dataset') Object.assign(el.dataset, v);
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      }
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      el.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function debounce(fn, ms) {
    let t = null;
    let args = [];
    const d = (...a) => { args = a; clearTimeout(t); t = setTimeout(() => { t = null; fn(...args); }, ms); };
    d.flush = () => { if (t) { clearTimeout(t); t = null; fn(...args); } };
    d.cancel = () => { clearTimeout(t); t = null; };
    return d;
  }

  function hexToRgb(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    const n = parseInt(m ? m[1] : '7c8cff', 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgbString = (hex) => hexToRgb(hex).join(' ');
  function onAccent(hex) {
    const [r, g, b] = hexToRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#0b1020' : '#ffffff';
  }

  function hashHue(str) {
    let x = 0;
    for (const ch of String(str)) x = (x * 31 + ch.charCodeAt(0)) % 360;
    return x;
  }

  /* Accepts "example.com" or full http(s) URL. Returns normalised href or null. */
  function normalizeUrl(input) {
    let s = String(input || '').trim();
    if (!s) return null;
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
    try {
      const u = new URL(s);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
      if (!u.hostname || (!u.hostname.includes('.') && u.hostname !== 'localhost')) return null;
      return u.href;
    } catch (err) { return null; }
  }

  function download(filename, text, mime) {
    const blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  const isTyping = (t) => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

  NS.bus = bus;
  NS.util = { h, clamp, uid, debounce, hexToRgb, rgbString, onAccent, hashHue, normalizeUrl, download, isTyping };
})();
