(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h, uid, debounce, download } = NS.util;
  const { Store, bus, Icons } = NS;

  let current = null; // api of the open Notes window

  const valid = (n) => n && typeof n.id === 'string' && typeof n.body === 'string';
  function seed() {
    const now = Date.now();
    return [{
      id: uid(), title: 'Welcome to Notes', created: now, updated: now,
      body: 'Notes are saved automatically in this browser (localStorage).\n\n• Create notes with the + button\n• Press Ctrl+S to save now\n• Use the download button to export a note as .txt',
    }];
  }
  function loadNotes() {
    const stored = Store.get('notes', null);
    const list = Array.isArray(stored) ? stored.filter(valid) : [];
    return list.length ? list : seed();
  }

  const displayTitle = (n) => (n.title && n.title.trim()) || (n.body.split('\n').find((l) => l.trim()) || '').trim().slice(0, 60) || 'Untitled note';
  const fmtDate = (ts) => {
    const d = new Date(ts);
    const same = d.toDateString() === new Date().toDateString();
    return same ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  function render(body) {
    let notes = loadNotes();
    let activeId = Store.get('notesActive', null);
    if (!notes.some((n) => n.id === activeId)) activeId = notes[0].id;
    let query = '';

    const search = h('input', { class: 'field', type: 'search', placeholder: 'Search notes', 'aria-label': 'Search notes', oninput: (e) => { query = e.target.value.toLowerCase(); renderList(); } });
    const addBtn = h('button', { class: 'icon-btn', type: 'button', title: 'New note', 'aria-label': 'New note', onclick: () => create() }, Icons.el('plus'));
    const list = h('div', { class: 'notes-list', role: 'listbox', 'aria-label': 'Notes' });
    const title = h('input', { class: 'note-title', type: 'text', placeholder: 'Title', 'aria-label': 'Note title', maxlength: 120 });
    const text = h('textarea', { class: 'note-body', placeholder: 'Start typing…', 'aria-label': 'Note text', spellcheck: 'true' });
    const status = h('span', { class: 'notes-status', text: 'Saved' });
    const counts = h('span', { class: 'notes-counts' });

    const exportBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Download as .txt', 'aria-label': 'Download as text file', onclick: exportNote }, Icons.el('download'));
    const delBtn = h('button', { class: 'icon-btn', type: 'button', title: 'Delete note', 'aria-label': 'Delete note', onclick: removeNote }, Icons.el('trash'));

    const root = h('div', { class: 'notes' },
      h('aside', { class: 'notes-side' }, h('div', { class: 'notes-side-head' }, search, addBtn), list),
      h('section', { class: 'notes-main' },
        h('div', { class: 'notes-toolbar' }, h('span', { class: 'spacer' }), exportBtn, delBtn),
        title, text,
        h('div', { class: 'notes-foot' }, status, counts)));
    body.append(root);

    const active = () => notes.find((n) => n.id === activeId);

    function persist() {
      const ok = Store.set('notes', notes) && Store.set('notesActive', activeId);
      if (!ok) NS.Toast.show('Could not save notes (storage full?)', 'error');
      return ok;
    }

    function updateCounts() {
      const words = text.value.trim() ? text.value.trim().split(/\s+/).length : 0;
      counts.textContent = words + (words === 1 ? ' word' : ' words') + ' · ' + text.value.length + ' characters';
    }

    function renderList() {
      const shown = [...notes]
        .sort((a, b) => b.updated - a.updated)
        .filter((n) => !query || (n.title + '\n' + n.body).toLowerCase().includes(query));
      list.replaceChildren(...(shown.length ? shown.map((n) => h('button', {
        class: 'note-item' + (n.id === activeId ? ' active' : ''), type: 'button', role: 'option', 'aria-selected': n.id === activeId ? 'true' : 'false',
        onclick: () => select(n.id),
      }, h('span', { class: 'note-item-title', text: displayTitle(n) }),
      h('span', { class: 'note-item-meta', text: fmtDate(n.updated) + ' · ' + (n.body.replace(/\s+/g, ' ').trim().slice(0, 40) || 'No text') }))) : [h('div', { class: 'notes-empty', text: 'No notes match your search.' })]));
    }

    function showActive() {
      const n = active();
      title.value = n.title || '';
      text.value = n.body;
      status.textContent = 'Saved';
      updateCounts();
      renderList();
    }

    const save = debounce(() => {
      const n = active();
      if (!n) return;
      n.title = title.value;
      n.body = text.value;
      n.updated = Date.now();
      if (persist()) status.textContent = 'Saved ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      renderList();
    }, 350);

    const onInput = () => { status.textContent = 'Saving…'; updateCounts(); save(); };
    title.addEventListener('input', onInput);
    text.addEventListener('input', onInput);

    root.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save.flush();
        NS.Toast.show('Note saved');
      }
    });

    function select(id) {
      save.flush();
      activeId = id;
      Store.set('notesActive', id);
      showActive();
    }

    function create() {
      save.flush();
      const now = Date.now();
      const n = { id: uid(), title: '', body: '', created: now, updated: now };
      notes.push(n);
      activeId = n.id;
      persist();
      search.value = '';
      query = '';
      showActive();
      title.focus();
    }

    async function removeNote() {
      const n = active();
      if (!n) return;
      const ok = await NS.Dialog.confirm({ title: 'Delete note?', message: '“' + displayTitle(n) + '” will be permanently deleted.', okText: 'Delete', danger: true });
      if (!ok) return;
      save.cancel();
      notes = notes.filter((x) => x.id !== n.id);
      if (!notes.length) notes = [{ id: uid(), title: '', body: '', created: Date.now(), updated: Date.now() }];
      activeId = [...notes].sort((a, b) => b.updated - a.updated)[0].id;
      persist();
      showActive();
      NS.Toast.show('Note deleted');
    }

    function exportNote() {
      save.flush();
      const n = active();
      const name = displayTitle(n).replace(/[^\w\- ]+/g, '').trim().slice(0, 40) || 'note';
      download(name + '.txt', (n.title ? n.title + '\n\n' : '') + n.body, 'text/plain');
    }

    const onPageHide = () => save.flush();
    window.addEventListener('pagehide', onPageHide);
    const off = bus.on('external', (key) => {
      if (key !== 'notes' && key !== '*') return;
      notes = loadNotes();
      if (!notes.some((n) => n.id === activeId)) activeId = notes[0].id;
      if (document.activeElement !== text && document.activeElement !== title) showActive(); else renderList();
    });

    showActive();
    setTimeout(() => text.focus(), 60);

    const api = {
      create,
      onClose() {
        save.flush();
        window.removeEventListener('pagehide', onPageHide);
        off();
        current = null;
      },
    };
    current = api;
    return api;
  }

  function newNote() {
    NS.WM.open('notes');
    if (current) current.create();
  }

  NS.WM.register('notes', { title: 'Notes', width: 780, height: 500, minWidth: 520, minHeight: 320, render });
  NS.Notes = { newNote };
})();
