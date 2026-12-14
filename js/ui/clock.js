(function () {
  'use strict';
  const NS = window.HeliumOS;
  const { h } = NS.util;
  const { Prefs, bus } = NS;

  let timer = null;

  function timeParts(date, seconds) {
    const is24 = Prefs.get('clock24');
    const fmt = new Intl.DateTimeFormat(undefined, {
      hour: is24 ? '2-digit' : 'numeric',
      minute: '2-digit',
      second: seconds ? '2-digit' : undefined,
      hourCycle: is24 ? 'h23' : 'h12',
    });
    let main = '';
    let period = '';
    for (const p of fmt.formatToParts(date)) {
      if (p.type === 'dayPeriod') period = p.value; else main += p.value;
    }
    return { main: main.trim(), period };
  }

  function greeting(date) {
    const hr = date.getHours();
    const g = hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    const name = (Prefs.get('userName') || '').trim();
    return name ? g + ', ' + name : g;
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el && el.textContent !== text) el.textContent = text;
  }

  function tick() {
    const now = new Date();

    const hero = document.getElementById('hero-time');
    if (hero) {
      const t = timeParts(now, Prefs.get('showSeconds'));
      hero.setAttribute('datetime', now.toISOString());
      hero.replaceChildren(
        h('span', { class: 'time-main', text: t.main }),
        t.period ? h('span', { class: 'ampm', text: t.period }) : ''
      );
    }
    setText('hero-date', new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(now));
    setText('greeting', greeting(now));

    const tb = timeParts(now, false);
    setText('tb-time', tb.period ? tb.main + ' ' + tb.period : tb.main);
    setText('tb-date', new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(now));
    setText('di-time', tb.period ? tb.main + ' ' + tb.period : tb.main);
    setText('di-date', new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(now));

    clearTimeout(timer);
    timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }

  function init() {
    tick();
    bus.on('prefs:change', tick);
    const island = document.getElementById('dynamic-island');
    if (island) {
      island.addEventListener('click', () => {
        const expanded = island.classList.toggle('expanded');
        island.setAttribute('aria-expanded', String(expanded));
      });
      island.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          island.classList.remove('expanded');
          island.setAttribute('aria-expanded', 'false');
          island.blur();
        }
      });
    }
  }

  NS.Clock = { init, tick };
})();
