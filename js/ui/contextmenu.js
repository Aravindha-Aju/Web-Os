(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h, clamp } = NS.util;

  let menu = null;
  let offs = [];

  function hide() {
    if (!menu) return;
    menu.remove();
    menu = null;
    offs.forEach((fn) => fn());
    offs = [];
  }

  function listen(target, evt, fn, opts) {
    target.addEventListener(evt, fn, opts);
    offs.push(() => target.removeEventListener(evt, fn, opts));
  }

  /* items: [{label, icon, action, danger, disabled, checked} | {separator:true}] */
  function show(items, x, y) {
    hide();
    menu = h('div', { class: 'ctx glass', role: 'menu' });
    items.forEach((it) => {
      if (it.separator) { menu.append(h('div', { class: 'ctx-sep', role: 'separator' })); return; }
      const icon = it.checked ? 'check' : it.icon;
      menu.append(h('button', {
        class: 'ctx-item' + (it.danger ? ' danger' : ''),
        type: 'button', role: 'menuitem', disabled: !!it.disabled,
        onclick: () => { hide(); if (it.action) it.action(); },
      }, icon ? NS.Icons.el(icon) : h('span', { class: 'ctx-ico' }), h('span', { class: 'ctx-label', text: it.label })));
    });
    document.body.append(menu);
    const r = menu.getBoundingClientRect();
    menu.style.left = clamp(x, 8, window.innerWidth - r.width - 8) + 'px';
    menu.style.top = clamp(y, 8, window.innerHeight - r.height - 8) + 'px';

    listen(document, 'pointerdown', (e) => { if (menu && !menu.contains(e.target)) hide(); }, true);
    listen(document, 'keydown', (e) => {
      if (!menu) return;
      if (e.key === 'Escape') { e.preventDefault(); hide(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const btns = [...menu.querySelectorAll('button:not(:disabled)')];
        if (!btns.length) return;
        const i = btns.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? (i + 1) % btns.length : (i <= 0 ? btns.length - 1 : i - 1);
        btns[next].focus();
      }
    }, true);
    listen(window, 'blur', hide);
    listen(window, 'resize', hide);
  }

  NS.ContextMenu = { show, hide, isOpen: () => !!menu };
})();
