(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h } = NS.util;

  /* Generic modal. onSubmit() returns the result, or `false` to keep the dialog open. */
  function modal({ title, content, okText, cancelText, danger, onSubmit }) {
    return new Promise((resolve) => {
      const root = document.getElementById('dialog-root');
      const prevFocus = document.activeElement;
      let done = false;
      const errorEl = h('div', { class: 'dialog-error', role: 'alert' });

      const close = (value) => {
        if (done) return;
        done = true;
        document.removeEventListener('keydown', onKey, true);
        overlay.classList.remove('open');
        setTimeout(() => overlay.remove(), 200);
        if (prevFocus && prevFocus.focus) prevFocus.focus();
        resolve(value);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); }
      };

      const form = h('form', {
        class: 'dialog glass', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, novalidate: true,
        onsubmit: (e) => {
          e.preventDefault();
          const result = onSubmit(errorEl);
          if (result !== false) close(result);
        },
      },
      h('h2', { text: title }),
      content,
      errorEl,
      h('div', { class: 'dialog-actions' },
        h('button', { type: 'button', class: 'btn', text: cancelText || 'Cancel', onclick: () => close(null) }),
        h('button', { type: 'submit', class: 'btn ' + (danger ? 'danger' : 'primary'), text: okText || 'OK' })));

      const overlay = h('div', { class: 'dialog-overlay', onpointerdown: (e) => { if (e.target === overlay) close(null); } }, form);
      root.append(overlay);
      document.addEventListener('keydown', onKey, true);
      requestAnimationFrame(() => overlay.classList.add('open'));
      const first = form.querySelector('input') || form.querySelector('button[type="submit"]');
      if (first) setTimeout(() => first.focus(), 30);
    });
  }

  async function confirm({ title, message, okText, danger }) {
    const result = await modal({
      title, danger, okText: okText || 'OK',
      content: h('p', { text: message }),
      onSubmit: () => true,
    });
    return result === true;
  }

  /* fields: [{name, label, type, placeholder, value, validate(v) -> error string | ''}] */
  function form({ title, fields, okText }) {
    const inputs = {};
    const content = h('div', null, fields.map((f) => {
      const input = h('input', { class: 'field', type: f.type || 'text', placeholder: f.placeholder || '', autocomplete: 'off', spellcheck: 'false', maxlength: f.maxlength || 200 });
      if (f.value) input.value = f.value;
      inputs[f.name] = input;
      return h('label', { class: 'dialog-field' }, f.label, input);
    }));
    return modal({
      title, okText, content,
      onSubmit: (errorEl) => {
        const values = {};
        for (const f of fields) {
          const v = inputs[f.name].value.trim();
          const err = f.validate ? f.validate(v) : '';
          if (err) { errorEl.textContent = err; inputs[f.name].focus(); return false; }
          values[f.name] = v;
        }
        return values;
      },
    });
  }

  NS.Dialog = { modal, confirm, form };
})();
