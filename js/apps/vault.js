(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h, uid, debounce } = NS.util;
  const { Store, Icons } = NS;
  const STORAGE_KEY = 'vault';
  let current = null;
  let sessionKey = null;

  const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
  const bytes = (value) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  async function derive(pass, salt) {
    const material = await crypto.subtle.importKey('raw', encoder.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, material,
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(key, value) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(JSON.stringify(value)));
    return { v: 1, iv: b64(iv), data: b64(new Uint8Array(data)) };
  }
  async function open(key, packet) {
    const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(packet.iv) }, key, bytes(packet.data));
    return JSON.parse(decoder.decode(data));
  }
  const valid = (x) => x && typeof x.id === 'string' && typeof x.body === 'string';
  const titleOf = (x) => (x.title || x.body.split('\n').find((line) => line.trim()) || 'Untitled secret').trim().slice(0, 80);

  function render(body) {
    const root = h('div', { class: 'vault' });
    body.append(root);
    let key = sessionKey;
    let notes = [];
    let activeId = null;
    let save;

    function lockScreen(message) {
      root.replaceChildren(h('div', { class: 'vault-lock' }, h('div', { class: 'vault-card' },
        h('div', { class: 'vault-mark' }, Icons.el('lock')),
        h('h2', { text: 'Unlock your Vault' }),
        h('p', { text: message || 'Keep private notes, recovery codes, and other sensitive text in one place.' }),
        h('form', { class: 'vault-form', onsubmit: (e) => { e.preventDefault(); submit(e.currentTarget); } },
          h('input', { class: 'field', name: 'pass', type: 'password', placeholder: 'Enter your passcode', minlength: '4', required: true, autocomplete: 'current-password' }),
          h('button', { class: 'btn primary', type: 'submit', text: 'Unlock' })),
        h('p', { class: 'vault-hint', text: 'Encrypted in this browser with AES-GCM. If you forget the passcode, the vault cannot be recovered.' }))));
      root.querySelector('[name="pass"]').focus();
    }

    async function submit(form) {
      const pass = form.pass.value;
      const existing = Store.get(STORAGE_KEY, null);
      if (pass.length < 4) { NS.Toast.show('Enter your passcode.', 'error'); return; }
      try {
        if (existing) {
          key = await derive(pass, bytes(existing.salt));
          notes = await open(key, existing);
          if (!Array.isArray(notes)) throw new Error('Invalid vault');
        } else { NS.Toast.show('Vault has not been created yet.', 'error'); return; }
        sessionKey = key;
        showEditor();
      } catch (err) { key = null; NS.Toast.show('Could not unlock the vault. Check your passcode.', 'error'); }
    }

    function showEditor() {
      activeId = notes[0] && notes[0].id;
      const search = h('input', { class: 'field', type: 'search', placeholder: 'Search vault', 'aria-label': 'Search vault' });
      const list = h('div', { class: 'vault-list' });
      const title = h('input', { class: 'vault-title', placeholder: 'Title', maxlength: '120', 'aria-label': 'Secret title' });
      const text = h('textarea', { class: 'vault-body', placeholder: 'Write something private…', 'aria-label': 'Secret text', spellcheck: 'true' });
      const fileInput = h('input', { class: 'vault-file-input', type: 'file', accept: 'image/*,video/*', multiple: true, 'aria-label': 'Add images or videos' });
      const attachments = h('div', { class: 'vault-attachments' });
      const status = h('span', { class: 'vault-status', text: 'Encrypted' });
      const saveNow = async () => { const n = notes.find((x) => x.id === activeId); if (!n || !key) return; n.title = title.value; n.body = text.value; n.updated = Date.now(); const packet = await seal(key, notes); const old = Store.get(STORAGE_KEY, {}); Store.set(STORAGE_KEY, { ...packet, salt: old.salt }); status.textContent = 'Saved securely'; renderList(); };
      save = debounce(() => saveNow(), 400);
      const renderList = () => { const q = search.value.toLowerCase(); list.replaceChildren(...notes.filter((n) => !q || (n.title + n.body).toLowerCase().includes(q)).map((n) => h('button', { class: 'vault-item' + (n.id === activeId ? ' active' : ''), type: 'button', onclick: () => select(n.id) }, h('span', { class: 'vault-item-title', text: titleOf(n) }), h('span', { class: 'vault-item-meta', text: 'Encrypted note' })))); };
      const renderAttachments = () => { const n = notes.find((x) => x.id === activeId); attachments.replaceChildren(...((n && n.attachments) || []).map((a) => h('div', { class: 'vault-attachment' }, a.type.startsWith('video/') ? h('video', { src: a.data, controls: true, preload: 'metadata' }) : h('img', { src: a.data, alt: a.name }), h('span', { text: a.name }), h('button', { type: 'button', title: 'Remove attachment', 'aria-label': 'Remove ' + a.name, onclick: () => { n.attachments = n.attachments.filter((x) => x.id !== a.id); renderAttachments(); save(); } }, Icons.el('close'))))); };
      const select = (id) => { save.flush(); activeId = id; const n = notes.find((x) => x.id === id); title.value = n.title || ''; text.value = n.body; renderAttachments(); renderList(); };
      const add = () => { save.flush(); const n = { id: uid(), title: '', body: '', updated: Date.now() }; notes.unshift(n); select(n.id); title.focus(); };
      const del = () => { if (notes.length <= 1) return NS.Toast.show('Keep at least one vault entry.'); notes = notes.filter((n) => n.id !== activeId); select(notes[0].id); saveNow(); };
      fileInput.addEventListener('change', async () => { const n = notes.find((x) => x.id === activeId); n.attachments = n.attachments || []; for (const file of [...fileInput.files]) { const max = file.type.startsWith('video/') ? 15 * 1024 * 1024 : 8 * 1024 * 1024; if (file.size > max) { NS.Toast.show(file.name + ' is too large.', 'error'); continue; } const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); }); n.attachments.push({ id: uid(), name: file.name, type: file.type, data }); } fileInput.value = ''; renderAttachments(); status.textContent = 'Saving…'; save(); });
      search.addEventListener('input', renderList); title.addEventListener('input', () => { status.textContent = 'Saving…'; save(); }); text.addEventListener('input', () => { status.textContent = 'Saving…'; save(); });
      root.replaceChildren(h('div', { class: 'vault-content' }, h('aside', { class: 'vault-side' }, h('div', { class: 'vault-side-head' }, search, h('button', { class: 'icon-btn', type: 'button', title: 'New secret', 'aria-label': 'New secret', onclick: add }, Icons.el('plus'))), list), h('section', { class: 'vault-main' }, h('div', { class: 'vault-toolbar' }, h('span', { class: 'spacer' }), h('label', { class: 'btn vault-file-btn' }, Icons.el('upload'), ' Add media', fileInput), h('button', { class: 'icon-btn', type: 'button', title: 'Lock vault', 'aria-label': 'Lock vault', onclick: () => { save.flush(); key = null; sessionKey = null; lockScreen('Your vault is locked.'); } }, Icons.el('lock')), h('button', { class: 'icon-btn', type: 'button', title: 'Delete secret', 'aria-label': 'Delete secret', onclick: del }, Icons.el('trash'))), title, text, attachments, h('div', { class: 'vault-foot' }, status, h('span', { text: 'Encrypted local storage' })))));
      select(activeId); renderList();
    }
    if (key) openExisting(); else lockScreen();
    async function openExisting() { try { const packet = Store.get(STORAGE_KEY, null); notes = await open(key, packet); if (!Array.isArray(notes)) throw new Error('Invalid vault'); showEditor(); } catch (err) { key = null; sessionKey = null; lockScreen('Unlock the vault to continue.'); } }
    current = { onClose: () => { if (save) save.flush(); key = null; current = null; } };
    return current;
  }

  NS.WM.register('vault', { title: 'Vault', width: 760, height: 500, minWidth: 520, minHeight: 320, render });
  NS.Vault = {};
})();
