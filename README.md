# Logo Maker

A simple, offline-first **Progressive Web App** for creating logos in the browser. Built with vanilla HTML, CSS, and JavaScript — no build step, no dependencies.

## Features

- **Text** — pick from 8 fonts, set weight, size, color
- **Shapes** — squares, circles, triangles with fill, stroke, and stroke-width
- **Icon library** — 16 built-in SVG icons (star, heart, bolt, leaf, shield, etc.)
- **Backgrounds** — solid color, linear gradient (with angle control), or transparent
- **Direct manipulation** — click to select, drag to move, edit numeric position/rotation/opacity
- **Layers panel** — reorder, duplicate, send to front/back, delete
- **Export** — download as PNG (1200×1200) or SVG
- **PWA** — installable, works offline after first load

## Run locally

The app is fully static. Any HTTP server works. For example:

```bash
# Python
python -m http.server 8000

# Node
npx serve .
```

Then open `http://localhost:8000`.

> Service workers require `http://` or `https://`. Opening `index.html` directly via `file://` disables the offline cache.

## Install as PWA

After loading the app over HTTP/HTTPS, your browser will offer to install it (button appears bottom-right, or via the address-bar install icon). Once installed, it launches in its own window and works offline.

## Keyboard shortcuts

- `Delete` / `Backspace` — remove selected element
- `Ctrl/Cmd + D` — duplicate selected element
- `Esc` — deselect

## File layout

```
logo-maker/
  index.html         App shell + UI
  styles.css         Theme + layout
  app.js             Editor logic (state, drag, props, export)
  manifest.json      PWA manifest
  service-worker.js  Offline cache
  icons/             App icons (SVG + PNG 192/512)
```

## License

MIT
