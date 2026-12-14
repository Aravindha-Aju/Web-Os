(function () {
  'use strict';
  const NS = window.HeliumOS;

  const BUBBLE = '<path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L3.5 20l1.4-4.6A8 8 0 1 1 20.5 11.5z"/>';

  /* All glyphs are 24x24, stroke-based, authored for this project (no brand artwork). */
  const PATHS = {
    // UI
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    start: '<g fill="currentColor" stroke="none"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2.2" opacity=".7"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2.2" opacity=".7"/><rect x="13" y="13" width="7.5" height="7.5" rx="2.2"/></g>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    square: '<rect x="5" y="5" width="14" height="14" rx="2.5"/>',
    restore: '<rect x="4.5" y="8.5" width="11" height="11" rx="2"/><path d="M8.5 8.5V6.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-2"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    desktop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.6-1.2-1.7-1.2-3 0-1 .8-1.8 1.9-1.8H17a4 4 0 0 0 4-4c0-3.9-4-7.2-9-7.2z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    database: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    // Apps
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    play: '<rect x="3" y="5.5" width="18" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',
    youtube: '<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z" fill="currentColor" stroke="none"/><path d="m9.75 15.75 6.25-3.75-6.25-3.75v7.5z" fill="white" stroke="none"/>',
    chat: BUBBLE + '<path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" stroke-width="2.6"/>',
    spark: '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7.5L12 13l8.5-5.5"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
    drive: '<path d="M9 4h6l6 10-3 6H6l-3-6z"/><path d="M9 4l6 10h6M3 14h12l-3 6"/>',
    whatsapp: BUBBLE + '<path d="M9.2 8.8c-.4.5-.5 1.1-.2 1.9.7 1.6 2 2.9 3.6 3.6.8.3 1.4.2 1.9-.2l.5-.6-1.7-1.1-.7.5c-.8-.4-1.5-1.1-1.9-1.9l.5-.7-1.1-1.7z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" stroke-width="2.4"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    translate: '<path d="M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 3-3 7-7 9"/><path d="M13 20l4-9 4 9M14.5 17h5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    alien: '<circle cx="12" cy="13" r="7"/><circle cx="9.2" cy="12.5" r="1" fill="currentColor"/><circle cx="14.8" cy="12.5" r="1" fill="currentColor"/><path d="M9.5 16c1.5 1 3.5 1 5 0M12 6l1.2-3 3 1"/>',
    music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    camera: '<path d="M4 8.5a2 2 0 0 1 2-2h2l1.2-2h5.6l1.2 2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.2"/>',
    gamepad: '<path d="M7 8h10a4 4 0 0 1 3.8 3l1.1 4.1a2.6 2.6 0 0 1-4.7 2l-1.1-1.6H7.9l-1.1 1.6a2.6 2.6 0 0 1-4.7-2L3.2 11A4 4 0 0 1 7 8z"/><path d="M7 11v4M5 13h4M16.5 12.5h.01M19 14.5h.01" stroke-width="2.2"/>',
    swirl: '<path d="M13 8.5c-1.8-.9-4 .2-4.4 2.2-.5 2.2 1.2 4.2 3.6 4.1 3-.2 5.2-2.9 4.5-5.9C16 5.7 12.8 3.7 9.7 4.6 6.3 5.6 4.3 9.2 5.4 12.6"/>',
  };

  function el(name, opts) {
    const o = opts || {};
    const markup = PATHS[name] || PATHS.globe;
    const t = document.createElement('template');
    t.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (o.stroke || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + markup + '</svg>';
    const svg = t.content.firstElementChild;
    if (o.size) { svg.setAttribute('width', o.size); svg.setAttribute('height', o.size); }
    if (o.class) svg.setAttribute('class', o.class);
    return svg;
  }

  /* Fill every [data-icon] placeholder with its SVG. */
  function hydrate(root) {
    (root || document).querySelectorAll('[data-icon]').forEach((n) => {
      if (n.dataset.hydrated) return;
      n.append(el(n.dataset.icon));
      n.dataset.hydrated = '1';
    });
  }

  NS.Icons = { el, hydrate, has: (n) => n in PATHS };
})();
