# Breathe

A minimalist, offline-first guided breathing Progressive Web App (PWA) built with zero dependencies and designed for OLED displays and iOS home-screen use.

**Live App:** [breathe.karthick.page](https://breathe.karthick.page)

## Preview

<p align="center">
  <img src="./screenshots/setup.png" alt="Breathe setup screen showing breathing patterns, technique guidance, and duration presets" width="280" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="./screenshots/session.png" alt="Breathe active session screen showing animated breathing circle and timer" width="280" />
</p>

## Features

- **4 Guided Breathing Patterns** with built-in airway cues and technique guidance:
  - **Box Breathing (`4 · 4 · 4 · 4`)** — Steady focus and calm
  - **Extended Exhale (`4 · 6`)** — Downshift stress and unwind
  - **4-7-8 Calm (`4 · 7 · 8`)** — Deep relaxation and sleep
  - **Physiological Sigh (`2 · 1 · 6`)** — Fast relief from acute stress
- **Flexible Durations** — 1m, 3m, 5m, and 10m presets
- **Synthesized Audio Cues** — Gentle procedural Web Audio API tones for phase transitions and completion, with instant mute toggle
- **Offline-First PWA** — Pre-cached via Service Worker (`sw.js`) for instant loading without a network connection
- **Screen Wake Lock** — Keeps the screen awake during active sessions when supported
- **Apple Health Logging** — Deep link (`shortcuts://run-shortcut?name=LogBreath&input=text&text=<seconds>`) on session completion to log Mindful Minutes via Apple Shortcuts

## Running Locally

Because the app uses ES modules and a Service Worker, serve the directory with any static HTTP server:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open `http://localhost:8000` (or the port printed by `serve`).

## Apple Health Integration (Optional)

To enable the **Save to Apple Health** button on iOS, create an Apple Shortcut named `LogBreath` that:
1. Accepts **Text** as input (completed session duration in seconds).
2. Calculates the start/end timestamps using the duration.
3. Logs a **Mindful Minutes** sample to Apple Health.

## Project Structure

```text
├── index.html            # App shell & views (setup, active, complete)
├── styles.css            # Monochrome OLED styling & safe-area layout
├── app.js                # UI controller, Wake Lock, Shortcuts link, SW registration
├── engine.js             # RequestAnimationFrame breathing cycle & timer engine
├── patterns.js           # Breathing pattern catalog & duration presets
├── audio.js              # Procedural Web Audio API cues
├── sw.js                 # Offline-first Service Worker
├── manifest.webmanifest  # PWA web app manifest
├── icons/                # App icons (SVG, PNG, Apple Touch Icon)
└── openspec/             # Project specifications and design archive
```

## License

MIT — see [LICENSE](./LICENSE).
