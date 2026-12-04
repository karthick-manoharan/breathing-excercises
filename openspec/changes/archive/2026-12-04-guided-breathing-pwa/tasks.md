# Tasks

## 1. Core Breathing Modules

- [x] 1.1 Create `patterns.js` defining the 4 hardcoded breathing patterns (`box`, `extended-exhale`, `4-7-8`, `physiological-sigh`) with exact phase labels, durations, and `startScale`/`endScale` values plus duration presets (`1m`, `3m`, `5m`, `10m`, default `3m`), and verify module exports and phase totals via a Node ES module check.
- [x] 1.2 Create `engine.js` implementing the drift-free `BreathingEngine` driven by `performance.now()` and `requestAnimationFrame` with cosine-eased scale interpolation, phase-change events, natural completion, and clean `stop()`, and verify all 4 patterns cycle accurately without timing drift across simulated timestamps.
- [x] 1.3 Create `audio.js` implementing `SessionAudio` with Web Audio API warm bell/chime synthesis (phase cues and completion tone), mute/unmute state, and synchronous `unlock()` for iOS Safari, and verify it fails gracefully when `AudioContext` is absent or unavailable.

## 2. Monochrome OLED UI & Session Controller

- [x] 2.1 Create `index.html` with semantic markup for the 3 SPA states (Setup, Active Session, Quiet Completion), iOS Safari PWA meta tags (`viewport-fit=cover`, `apple-mobile-web-app-capable="yes"`, `apple-mobile-web-app-status-bar-style="black-translucent"`), manifest link, and touch icon link, and verify HTML structure and required meta attributes.
- [x] 2.2 Create `styles.css` implementing the monochrome OLED palette (`#000000`, `#FFFFFF`, `#8E8E93`, `#1C1C1E`), native iOS system font stack, `100dvh` safe-area layout, `overscroll-behavior: none`, generous negative space, pill controls, and GPU-composited breathing circle styling, and verify zero `100vh` usage and clean styling rules.
- [x] 2.3 Create `app.js` wiring Setup controls (pattern selection, duration pills, sound toggle, `Start`), synchronous iOS audio unlock on `Start`, Active Session rendering (circle scale, phase label, `MM:SS` timer, quiet `End`), Screen Wake Lock request/re-acquire/release, Quiet Completion screen (`>= 30s` threshold, formatted elapsed time, exact `shortcuts://run-shortcut?name=LogBreath&input=text&text=<elapsedSeconds>` `href`, quiet `Done`), and Service Worker registration, and verify state transitions and deep-link generation.

## 3. PWA Manifest, Icons & Offline Service Worker

- [x] 3.1 Generate minimalist monochrome SVG and PNG PWA icons (`icons/icon.svg`, `icons/apple-touch-icon.png` 180×180, `icons/icon-192.png`, `icons/icon-512.png`) and create `manifest.webmanifest` (`display: "standalone"`, `theme_color: "#000000"`, `background_color: "#000000"`, relative paths), verifying valid JSON and non-empty icon assets.
- [x] 3.2 Create `sw.js` implementing a Cache-First Service Worker precaching all static app assets with relative paths and pruning outdated caches on `activate`, and verify all precached paths resolve cleanly against the served root.

## 4. End-to-End Integration Verification

- [x] 4.1 Serve the static app locally and verify in a headless browser at iPhone viewport dimensions (390×844) that all 3 states render cleanly within `100dvh` without overflow, all 4 patterns animate smoothly, early end `< 30s` returns to Setup while `>= 30s` opens Completion with the exact `shortcuts://run-shortcut?name=LogBreath&input=text&text=<elapsedSeconds>` href, and no `localStorage` session data is written.
- [x] 4.2 Verify Service Worker registration, Cache-First precaching, and 100% offline reload functionality in the browser with network offline.
