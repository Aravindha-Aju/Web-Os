# HeliumOS – WebOS New Tab (Manifest V3)

A WebOS-style new-tab page for Helium (and any Chromium-based browser) on Debian Linux.
Glass desktop, gradient wallpapers, draggable app icons, floating taskbar, start menu,
live clock, central search bar, and Notes / Settings mini-apps.

The browser-wide Dynamic Island uses the `tabs` permission and a content script on normal
`http`/`https` pages. It can list, switch, close, reload, and create tabs, or return to HeliumOS Home.
Browser-protected pages such as `chrome://` cannot be modified by extensions.

## Install (Helium on Debian)

1. Unzip `helium-webos.zip` somewhere permanent, e.g. `~/.local/share/heliumos-newtab/`
   (the browser loads the extension from this folder, so don't delete it).
2. Open the extensions page (`chrome://extensions`, or `helium://extensions` if your build rewrites the scheme).
3. Turn on **Developer mode**, click **Load unpacked**, and select the `helium-webos` folder
   (the one containing `manifest.json`).
4. Open a new tab. If the browser asks whether to keep the new-tab override, choose **Keep it**.

To also use it as your Home button / startup page, open the extension's page once and copy its URL
(`chrome-extension://<id>/newtab.html`) into the browser's Home / Startup settings.
`chrome_url_overrides` only covers the new-tab page.

## Features

| Area | What you get |
| --- | --- |
| Desktop | 14 icons (YouTube, ChatGPT, Claude, Gmail, GitHub, Google Drive, WhatsApp Web, Calendar, Maps, Wikipedia, Reddit, Spotify, Notes, Settings). Drag to rearrange, optional snap-to-grid, positions saved. |
| Search | Central glass search bar: URL detection, app suggestions, arrow-key navigation, switchable engine (DuckDuckGo, Google, Brave, Bing, Startpage). Press `/` to focus. |
| Clock | Live clock, date and greeting; 12/24 h, optional seconds, optional name. |
| Taskbar | Floating glass bar: Start, pinned/open apps with running indicators, theme toggle, clock, Show desktop. |
| Dynamic Island | Browser-wide top-center control for open tabs, tab switching, closing, reload, new tab, and Home. |
| Start menu | Searchable app grid, add shortcut, settings, restart. |
| Windows | Drag, resize, minimise, maximise (double-click title bar), close; geometry remembered. |
| Notes | Multiple notes, search, autosave, word count, Ctrl+S, export as `.txt`, delete with confirmation. |
| Settings | Theme (light / dark / auto), accent colour, glass opacity, blur, 8 gradient wallpapers, custom 2-colour gradient, your own image, animated wallpaper, icon size, click behaviour, clock options, search engine, backup export/import, reset. |
| Context menus | Right-click the desktop or any icon: open, open in new tab, pin to taskbar, remove from desktop, delete custom shortcut, reset layout, and more. |

## File layout

```
manifest.json           MV3 manifest, newtab override, tabs permission and browser overlay
newtab.html             page shell (no inline scripts or handlers)
css/                    variables, base, desktop, taskbar, windows, apps, overlays
js/core/                util (event bus, DOM helper), store (localStorage + prefs), data, icons, apps, theme
js/ui/                  clock, toast, context menu, dialog, desktop, taskbar, start menu, search
js/browser/              Dynamic Island content script and tab-control service worker
js/wm/windowmanager.js  window manager
js/apps/                notes.js, settings.js
js/main.js              bootstrap
icons/                  extension icons 16/32/48/128
```

## Performance tip

The glass effect uses `backdrop-filter`. On machines without GPU acceleration, lower
**Settings → Appearance → Blur strength** (or set it to 0) and turn off **Animated wallpaper**.

## Resetting

Settings → Data & backup → *Reset settings* keeps notes; *Erase all data* removes everything.
