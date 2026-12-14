(function () {
  'use strict';
  const NS = window.HeliumOS;

  /* Built-in apps that open a mini window */
  const SYSTEM_APPS = [
    { id: 'notes', name: 'Notes', window: 'notes', icon: 'note', iconUrl: 'https://img.icons8.com/fluency/96/note.png?v=3', colors: ['#ffd166', '#f08c00'], keywords: 'notes memo text write' },
    { id: 'vault', name: 'Vault', window: 'vault', icon: 'lock', iconUrl: 'https://img.icons8.com/fluency/96/lock.png', colors: ['#a78bfa', '#5b21b6'], keywords: 'secret private secure password text' },
    { id: 'task-manager', name: 'Task Manager', window: 'task-manager', icon: 'database', colors: ['#38bdf8', '#0369a1'], keywords: 'tasks windows apps processes' },
    { id: 'settings', name: 'Settings', window: 'settings', icon: 'gear', iconUrl: 'https://img.icons8.com/fluency/96/settings.png', colors: ['#8d9bb5', '#4a5873'], keywords: 'settings preferences theme wallpaper' },
  ];

  /* Web shortcuts */
  const LINK_APPS = [
    { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/', icon: 'youtube', iconUrl: 'https://img.icons8.com/color/96/youtube-play.png?v=2', colors: ['#ff2020', '#b40000'], keywords: 'video music watch' },
    { id: 'youtube-music', name: 'YouTube Music', url: 'https://music.youtube.com/', icon: 'music', iconUrl: 'https://img.icons8.com/color/96/youtube-music.png', colors: ['#ff4d5e', '#a90018'], keywords: 'music songs audio streaming youtube' },
    { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/', icon: 'chat', iconUrl: 'https://img.icons8.com/fluency/96/chatgpt.png', colors: ['#1fc7a0', '#0b7d66'], keywords: 'ai chat assistant openai' },
    { id: 'claude', name: 'Claude', url: 'https://claude.ai/', icon: 'spark', colors: ['#e8a27a', '#c4623a'], keywords: 'ai chat assistant anthropic' },
    { id: 'gmail', name: 'Gmail', url: 'https://mail.google.com/', icon: 'mail', iconUrl: 'https://img.icons8.com/color/96/gmail-new.png?v=2', colors: ['#ff7a6b', '#c9302c'], keywords: 'email mail google' },
    { id: 'github', name: 'GitHub', url: 'https://github.com/', icon: 'code', colors: ['#4b5563', '#111827'], keywords: 'code git repository dev' },
    { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/', icon: 'camera', iconUrl: 'https://img.icons8.com/fluency/96/instagram-new.png?v=2', colors: ['#f58529', '#c13584'], keywords: 'photos social reels stories' },
    { id: 'whatsapp', name: 'WhatsApp Web', url: 'https://web.whatsapp.com/', icon: 'whatsapp', colors: ['#3ddc7a', '#128c4a'], keywords: 'chat messages' },
    { id: 'calendar', name: 'Calendar', url: 'https://calendar.google.com/', icon: 'calendar', iconUrl: 'https://img.icons8.com/fluency/96/calendar.png', colors: ['#5b9bff', '#2457d6'], keywords: 'schedule events google' },
    { id: 'maps', name: 'Maps', url: 'https://www.google.com/maps', icon: 'pin', colors: ['#4cc9a0', '#2b7de9'], keywords: 'map directions google' },
    { id: 'poki', name: 'Poki Games', url: 'https://poki.com/', icon: 'gamepad', iconUrl: 'https://img.icons8.com/fluency/96/controller.png?v=2', colors: ['#ff8a3d', '#e83e8c'], keywords: 'games play arcade online' },
    { id: 'reddit', name: 'Reddit', url: 'https://www.reddit.com/', icon: 'alien', colors: ['#ff7a45', '#e03a00'], keywords: 'forum social' },
    { id: 'spotify', name: 'Spotify', url: 'https://open.spotify.com/', icon: 'music', colors: ['#2ee27a', '#0d8f46'], keywords: 'music streaming' },
  ];

  const DEFAULT_PINS = ['notes', 'vault', 'settings', 'youtube', 'chatgpt', 'gmail', 'github'];

  const WALLPAPERS = [
    { id: 'aurora', name: 'Aurora', css: 'radial-gradient(60% 55% at 18% 18%, rgb(79 70 229 / .85), transparent 70%), radial-gradient(55% 60% at 82% 28%, rgb(6 182 212 / .75), transparent 70%), radial-gradient(60% 60% at 50% 95%, rgb(168 85 247 / .75), transparent 70%), linear-gradient(135deg, #0b1020, #131c3f)' },
    { id: 'nebula', name: 'Nebula', css: 'radial-gradient(55% 55% at 25% 25%, rgb(236 72 153 / .8), transparent 70%), radial-gradient(60% 60% at 78% 70%, rgb(124 58 237 / .85), transparent 70%), radial-gradient(40% 40% at 70% 15%, rgb(56 189 248 / .55), transparent 70%), linear-gradient(135deg, #12061f, #2a0b4d)' },
    { id: 'sunset', name: 'Sunset', css: 'radial-gradient(60% 55% at 20% 85%, rgb(251 146 60 / .9), transparent 70%), radial-gradient(55% 55% at 80% 20%, rgb(244 63 94 / .8), transparent 70%), radial-gradient(50% 50% at 55% 50%, rgb(192 38 211 / .5), transparent 70%), linear-gradient(160deg, #3b0a45, #7c2d12)' },
    { id: 'ocean', name: 'Ocean', css: 'radial-gradient(60% 55% at 78% 22%, rgb(45 212 191 / .75), transparent 70%), radial-gradient(60% 60% at 20% 80%, rgb(37 99 235 / .85), transparent 70%), linear-gradient(150deg, #04182f, #0b3b66)' },
    { id: 'forest', name: 'Forest', css: 'radial-gradient(55% 55% at 25% 30%, rgb(34 197 94 / .6), transparent 70%), radial-gradient(60% 60% at 80% 80%, rgb(13 148 136 / .7), transparent 70%), linear-gradient(145deg, #04140c, #0d3b2a)' },
    { id: 'rose', name: 'Rose quartz', css: 'radial-gradient(55% 55% at 20% 20%, rgb(251 113 133 / .8), transparent 70%), radial-gradient(55% 55% at 80% 75%, rgb(167 139 250 / .8), transparent 70%), linear-gradient(145deg, #3b1030, #2b1b52)' },
    { id: 'graphite', name: 'Graphite', css: 'radial-gradient(55% 55% at 25% 20%, rgb(148 163 184 / .35), transparent 70%), radial-gradient(60% 60% at 80% 85%, rgb(71 85 105 / .55), transparent 70%), linear-gradient(145deg, #0f1115, #232834)' },
    { id: 'midnight', name: 'Midnight', css: 'radial-gradient(50% 50% at 50% 0%, rgb(99 102 241 / .55), transparent 70%), radial-gradient(60% 50% at 90% 100%, rgb(14 165 233 / .4), transparent 70%), linear-gradient(180deg, #050816, #0a1030)' },
  ];

  const ACCENTS = ['#7c8cff', '#38bdf8', '#34d399', '#fbbf24', '#fb7185', '#c084fc', '#f97316'];

  const ENGINES = {
    duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s' },
    google: { name: 'Google', url: 'https://www.google.com/search?q=%s' },
    brave: { name: 'Brave Search', url: 'https://search.brave.com/search?q=%s' },
    bing: { name: 'Bing', url: 'https://www.bing.com/search?q=%s' },
    startpage: { name: 'Startpage', url: 'https://www.startpage.com/do/search?q=%s' },
  };

  NS.data = { SYSTEM_APPS, LINK_APPS, DEFAULT_PINS, WALLPAPERS, ACCENTS, ENGINES };
})();
