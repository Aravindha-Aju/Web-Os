(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h } = NS.util;
  const { Apps, WM, bus, Icons } = NS;

  function render(body) {
    const root = h('div', { class: 'task-manager' });
    const summary = h('div', { class: 'tm-summary' });
    const list = h('div', { class: 'tm-list' });
    const refresh = () => {
      const tasks = WM.list().filter((w) => w.id !== 'task-manager');
      summary.textContent = tasks.length + (tasks.length === 1 ? ' app' : ' apps') + ' open';
      list.replaceChildren(...(tasks.length ? tasks.map((task) => {
        const app = Apps.get(task.id) || { name: task.id, icon: 'database', colors: ['#64748b', '#334155'] };
        return h('div', { class: 'tm-row' }, Apps.tile(app, 30), h('span', { class: 'tm-name', text: app.name }), h('span', { class: 'tm-state', text: task.minimized ? 'Minimized' : 'Running' }), h('div', { class: 'tm-actions' },
          h('button', { class: 'icon-btn', type: 'button', title: task.minimized ? 'Restore' : 'Focus', 'aria-label': task.minimized ? 'Restore ' + app.name : 'Focus ' + app.name, onclick: () => { task.minimized ? WM.restore(task.id) : WM.focus(task.id); refresh(); } }, Icons.el(task.minimized ? 'restore' : 'external')),
          h('button', { class: 'icon-btn', type: 'button', title: 'Close', 'aria-label': 'Close ' + app.name, onclick: () => { WM.close(task.id); refresh(); } }, Icons.el('close'))));
      }) : [h('div', { class: 'notes-empty', text: 'No other apps are open.' })]));
    };
    root.append(h('div', { class: 'tm-head' }, h('h2', { text: 'Task Manager' }), h('button', { class: 'icon-btn', type: 'button', title: 'Refresh', 'aria-label': 'Refresh tasks', onclick: refresh }, Icons.el('refresh'))), summary, list);
    body.append(root);
    refresh();
    const off = bus.on('wm:change', refresh);
    return { onClose: off };
  }

  NS.WM.register('task-manager', { title: 'Task Manager', width: 560, height: 420, minWidth: 420, minHeight: 280, render });
})();
