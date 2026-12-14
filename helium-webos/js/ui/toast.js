(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h } = NS.util;

  function show(message, type) {
    const root = document.getElementById('toasts');
    if (!root) return;
    const t = h('div', { class: 'toast' + (type === 'error' ? ' error' : ''), role: 'status', text: message });
    root.append(t);
    while (root.children.length > 3) root.firstElementChild.remove();
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 320);
    }, 2400);
  }

  NS.Toast = { show };
})();
