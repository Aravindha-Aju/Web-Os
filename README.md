# HELIUMOS
                                                ### A Desktop Experience, Reimagined for the Browser.

<p align="center">
  <strong>A futuristic, WebOS-inspired browser desktop environment.</strong>
  <br>
  Transform your browser's New Tab page into an interactive desktop with floating windows, a taskbar, application launcher, customizable workspace, and browser-wide Dynamic Island.
</p>

<p align="center">
  <img src="icons/icon128.png" width="100" alt="HeliumOS Icon">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Chromium-blue?style=for-the-badge&logo=googlechrome&logoColor=white">
  <img src="https://img.shields.io/badge/Manifest-V3-green?style=for-the-badge">
  <img src="https://img.shields.io/badge/Version-1.1.0-purple?style=for-the-badge">
  <img src="https://img.shields.io/badge/License-MIT-lightgrey?style=for-the-badge">
</p>

---

## Overview

**HeliumOS** is a browser-based desktop environment designed to bring the familiarity of a modern operating system into the browser.

Built using HTML, CSS, and Vanilla JavaScript, HeliumOS transforms the traditional browser New Tab page into an interactive workspace inspired by modern desktop operating systems.

Instead of a conventional collection of bookmarks and shortcuts, HeliumOS provides a desktop-like experience featuring draggable application icons, floating application windows, a customizable taskbar, an integrated search interface, and a browser-wide Dynamic Island.

The project focuses on simplicity, customization, modular architecture, and a polished user experience without requiring a backend or additional frameworks.

> **Vision:** Make the browser feel less like a window to the web and more like a personal operating environment.

## Features

### 1. Desktop Environment
- Interactive desktop workspace.
- Draggable application icons.
- Optional snap-to-grid positioning.
- Persistent desktop layouts.
- Customizable icon sizes.
- Right-click context menus.

### 2. Window Management
- Independent floating application windows.
- Drag, resize, and reposition windows.
- Minimize and maximize functionality.
- Double-click title bar to maximize.
- Restore and close applications.
- Remember window positions and dimensions.

### 3. Dynamic Island
A browser-wide interface that provides quick access to browser tab management.

- View currently open browser tabs.
- Switch between tabs.
- Close individual tabs.
- Open a new HeliumOS tab.
- Navigate back to HeliumOS Home.
- Reload the current tab.
- Toggle website fullscreen.

The Dynamic Island is injected into regular HTTP and HTTPS webpages through a browser content script.

### 4. Application Launcher
- Searchable Start Menu.
- Built-in application shortcuts.
- Add custom website shortcuts.
- Pin applications to the taskbar.
- Restart the desktop interface.

### 5. Integrated Search
- Search the web directly from the desktop.
- Automatic URL detection.
- Application suggestions.
- Keyboard navigation through suggestions.
- Multiple search engine support.

Available search engines:
- Google
- DuckDuckGo
- Brave Search
- Bing
- Startpage

### 6. Built-in Applications

| Application | Description |
|---|---|
| Notes | Create, edit, search and manage notes with autosave and text export. |
| Vault | Encrypted private notes and attachments using Web Crypto API. |
| Task Manager | View and manage currently open HeliumOS application windows. |
| Settings | Customize the desktop environment and preferences. |

### 7. Customization
- Light, dark, and automatic themes.
- Custom accent colours.
- Adjustable glass opacity.
- Configurable background blur.
- Eight built-in gradient wallpapers.
- Custom gradient creation.
- Custom image wallpapers.
- Animated wallpapers.
- Adjustable desktop icon sizes.
- 12/24-hour clock format.
- Optional clock seconds.
- Personalized greeting.

### 8. Data Management
- Persistent preferences and desktop layout.
- Automatic Notes saving.
- Export and import configuration backups.
- Reset settings to defaults.
- Erase local application data.

---

## Screenshots

<!-- Add project screenshots here -->

| Desktop Environment | Dynamic Island |
|---|---|
| Add desktop screenshot | Add Dynamic Island screenshot |

| Application Windows | Customization |
|---|---|
| Add application screenshot | Add settings screenshot |

---

## Installation Guide

HeliumOS is distributed as an unpacked Chromium extension using Manifest V3.

### Requirements

- A Chromium-based browser.
- Manifest V3 extension support.
- Developer Mode enabled for local installation.

Compatible browser families include:
- Google Chrome
- Brave Browser
- Microsoft Edge
- Helium Browser (where extension loading is supported).

### Method 1: Install from GitHub

**Step 1 — Clone the repository**

```bash
git clone https://github.com/Aravindha-Aju/Web-Os.git
```

**Step 2 — Locate the extension folder**

Navigate to the folder containing:

```text
manifest.json
newtab.html
css/
js/
icons/
```

**Step 3 — Open the Extensions page**

Enter the following address in your browser:

```text
chrome://extensions
```

For Helium Browser, use its extensions management page, commonly:

```text
chrome://extensions
```

**Step 4 — Enable Developer Mode**

1. Locate Developer Mode.
2. Enable it.
3. Select **Load unpacked**.

**Step 5 — Select the project directory**

Choose the `helium-webos` directory containing `manifest.json`.

**Step 6 — Launch HeliumOS**

Open a new browser tab.

Your default New Tab page should now be replaced with HeliumOS.

---

### Method 2: Install from a ZIP File

1. Download the repository ZIP from GitHub.
2. Extract the archive.
3. Open the browser's Extensions page.
4. Enable Developer Mode.
5. Select Load unpacked.
6. Select the extracted `helium-webos` directory.

**Important:** Keep the extracted folder in a permanent location. The browser loads the extension directly from that directory.

---

## Developer Guide

### Prerequisites

- Git
- A code editor (Visual Studio Code recommended).
- A Chromium-based browser.

No Node.js, package manager, build system, or backend server is required for the current project.

### Clone the Repository

```bash
git clone https://github.com/Aravindha-Aju/Web-Os.git

cd Web-Os
```

If the extension is inside a nested `helium-webos` directory, enter that directory before loading it.

### Development Workflow

1. Open the project in your preferred code editor.
2. Modify the relevant HTML, CSS, or JavaScript files.
3. Navigate to the browser's Extensions page.
4. Reload HeliumOS using the extension's reload button.
5. Open a new tab or refresh an existing page to test the changes.

Changes to the content script may require refreshing the webpage as well.

---

## Project Architecture

HeliumOS follows a modular JavaScript architecture, separating application logic, desktop interfaces, browser integration, and window management.

### Directory Structure

```text
helium-webos/
│
├── manifest.json
├── newtab.html
├── README.md
│
├── icons/
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
│
├── css/
│   ├── variables.css
│   ├── base.css
│   ├── desktop.css
│   ├── taskbar.css
│   ├── windows.css
│   ├── apps.css
│   └── overlays.css
│
└── js/
    ├── main.js
    │
    ├── core/
    │   ├── util.js
    │   ├── store.js
    │   ├── data.js
    │   ├── icons.js
    │   ├── apps.js
    │   └── theme.js
    │
    ├── ui/
    │   ├── clock.js
    │   ├── contextmenu.js
    │   ├── desktop.js
    │   ├── dialog.js
    │   ├── search.js
    │   ├── startmenu.js
    │   ├── taskbar.js
    │   └── toast.js
    │
    ├── wm/
    │   └── windowmanager.js
    │
    ├── apps/
    │   ├── notes.js
    │   ├── vault.js
    │   ├── settings.js
    │   └── taskmanager.js
    │
    └── browser/
        ├── island.js
        └── service-worker.js
```

### Architecture Overview

| Module | Responsibility |
|---|---|
| Core | Shared utilities, application registry, data, storage and themes. |
| UI | Desktop interface, taskbar, search, clock, menus and dialogs. |
| Window Manager | Application window lifecycle, dragging, resizing and positioning. |
| Apps | Independent built-in applications. |
| Browser | Browser tab integration, Dynamic Island and background service worker. |
| CSS | Modular styling and visual presentation. |

### Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Desktop structure and application interfaces. |
| CSS3 | Layout, animations, glass effects and themes. |
| Vanilla JavaScript | Application logic and interaction. |
| Chrome Extension API | Browser integration and tab management. |
| Manifest V3 | Extension architecture and permissions. |
| Web Crypto API | Vault encryption. |
| Local Storage | Persistent settings and application data. |

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `/` | Focus the desktop search bar. |
| `Escape` | Close the Start Menu or search suggestions. |
| `Ctrl + S` | Save the current note. |
| Double-click title bar | Maximize or restore a window. |

---

## Permissions & Privacy

HeliumOS requests the following browser permissions:

| Permission | Purpose |
|---|---|
| `tabs` | Read and manage browser tabs through the Dynamic Island. |
| `<all_urls>` | Allow the content script to run on regular HTTP and HTTPS webpages. |

### Privacy

- No dedicated backend server is required.
- Desktop preferences and notes are stored locally in the browser.
- Browser tab information is accessed for the Dynamic Island functionality.
- The Vault uses AES-256-GCM encryption with a key derived using PBKDF2 and SHA-256.
- The Vault passcode is not stored as plaintext.
- Backup exports contain supported settings and Notes data; they do not include the encrypted Vault.

**Security note:** Vault data is dependent on the passcode. Forgetting it means the encrypted contents cannot be recovered. Keep independent backups of important information.

Browser-protected pages such as `chrome://` cannot be modified by the extension.

---

## Troubleshooting

### New Tab is not changing

- Confirm that the extension is enabled.
- Check that Developer Mode is active.
- Verify that the selected directory contains `manifest.json`.
- Reload the extension.

### Dynamic Island is not appearing

- Confirm that the extension has been enabled.
- Check the browser's extension permissions.
- Refresh the webpage.
- Remember that browser-protected pages do not support content-script injection.

### Changes are not appearing

- Reload the extension from the Extensions page.
- Refresh the current webpage.
- Open a fresh browser tab.

### Performance issues

The interface uses CSS `backdrop-filter` and animated visual effects.

If performance is affected:

- Reduce blur strength.
- Disable animated wallpapers.
- Use a simpler wallpaper.
- Check browser hardware acceleration settings.

---

## Roadmap

Potential areas for future development:

- [ ] Additional built-in applications.
- [ ] Improved application management.
- [ ] More desktop customization options.
- [ ] Enhanced window snapping and multitasking.
- [ ] Improved mobile and responsive layouts.
- [ ] Application plugin architecture.
- [ ] Enhanced backup and recovery.
- [ ] More advanced browser integration.
- [ ] Accessibility improvements.

---

## Contributing

Contributions, ideas, bug reports, and feature suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/your-feature
```

3. Make your changes.
4. Test the extension locally.
5. Commit your changes.

```bash
git add .
git commit -m "Add: your feature"
```

6. Push your branch.

```bash
git push origin feature/your-feature
```

7. Open a Pull Request.

Please keep the existing modular architecture and avoid introducing unnecessary dependencies.

---

## License

This project is intended to be released under the MIT License.

Add a `LICENSE` file containing the official MIT License text before distributing the repository under that license.

---

## Acknowledgements

Inspired by modern desktop operating systems, WebOS design principles, and the idea of making everyday browser interactions more intuitive.

---

<p align="center">
  <strong>HELIUMOS</strong>
  <br>
  A new perspective on the browser.
  <br><br>
  Built with curiosity. Designed for exploration.
</p>

<p align="center">
  <a href="https://github.com/Aravindha-Aju/Web-Os">GitHub Repository</a>
</p>
