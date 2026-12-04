# Design

## Context

This is a greenfield, zero-dependency static Progressive Web App targeting iOS Safari ("Add to Home Screen"). See [proposal.md](./proposal.md) for product motivation and [specs/](./specs/) for normative behavioral contracts. The application must deploy directly as static files to GitHub Pages (which may serve from a repository subpath) or Cloudflare Pages (root path) with no build step, bundler, or external CDN dependencies.

## Goals / Non-Goals

**Goals:**
- Deliver a 4-module Vanilla ES JavaScript architecture (`patterns.js`, `engine.js`, `audio.js`, `app.js`) with clear separation between static data, drift-free timing, Web Audio synthesis, and DOM/platform orchestration.
- Maintain 60/120fps smooth breathing circle animation on iPhone via GPU-composited `transform: scale(...)` driven by `requestAnimationFrame`.
- Guarantee 100% offline reliability after first visit via a Cache-First Service Worker using relative paths.
- Handle iOS Safari quirks cleanly: gesture-bound `AudioContext` unlock, `100dvh` + `viewport-fit=cover` + safe-area insets, PNG `apple-touch-icon`, and `Screen Wake Lock` re-acquisition on `visibilitychange`.

**Non-Goals:**
- No build tooling, transpilation, TypeScript compilation, CSS preprocessors, or runtime frameworks.
- No persistence layer (`localStorage`, `sessionStorage`, or `IndexedDB`) for session history, streaks, or settings.
- No server-side components, analytics, or external audio/font assets.

## Decisions

### 1. File Layout and Relative-Path Addressing
All application files live at the repository root (with icons under `icons/`):
- `index.html` — Semantic 3-state SPA markup (`setup`, `active`, `complete`), iOS PWA meta tags, manifest/icon links.
- `styles.css` — Monochrome OLED tokens (`#000000`, `#FFFFFF`, `#8E8E93`, `#1C1C1E`), `100dvh` safe-area layout, subtle transitions, and breathing circle styling.
- `patterns.js` — Frozen static configuration for the 4 breathing patterns and 4 duration presets.
- `engine.js` — Pure drift-free `BreathingEngine` state machine.
- `audio.js` — Pure Web Audio API `SessionAudio` chime synthesizer.
- `app.js` — Thin UI controller wiring DOM events, engine callbacks, audio, Wake Lock, Shortcuts deep link, and Service Worker registration.
- `manifest.webmanifest` — Standalone PWA manifest using `./` relative `start_url`, `scope`, and icon paths.
- `sw.js` — Cache-First Service Worker with versioned cache key (`breath-v1`) and `./` relative precache list.
- `icons/` — Monochrome minimalist SVG icon plus pre-rendered PNG icons (`apple-touch-icon.png` 180×180, `icon-192.png`, `icon-512.png`).

**Rationale**: Relative `./` paths ensure identical behavior on both Cloudflare Pages (`/`) and GitHub Pages subpaths (`/<repo>/`). Pre-rendered PNG icons are required because iOS Safari ignores SVG for `apple-touch-icon`.
**Alternative considered**: Single inline HTML file or SVG-only icons. Rejected because modular ES files are required for clean isolation and iOS Home Screen icons require PNG.

### 2. Pattern Schema (`patterns.js`)
Each pattern defines `{ id, name, description, phases }`, where each phase defines `{ label, durationSec, startScale, endScale }`:
- **Box Breathing (`box`)**: Inhale 4s (`0.45 -> 1.0`), Hold 4s (`1.0 -> 1.0`), Exhale 4s (`1.0 -> 0.45`), Hold 4s (`0.45 -> 0.45`).
- **Extended Exhale (`extended-exhale`)**: Inhale 4s (`0.45 -> 1.0`), Exhale 6s (`1.0 -> 0.45`).
- **4-7-8 Calm (`4-7-8`)**: Inhale 4s (`0.45 -> 1.0`), Hold 7s (`1.0 -> 1.0`), Exhale 8s (`1.0 -> 0.45`).
- **Physiological Sigh (`physiological-sigh`)**: Inhale 2s (`0.45 -> 0.82`), Top-up 1s (`0.82 -> 1.0`), Exhale 6s (`1.0 -> 0.45`).

**Rationale**: Encoding `startScale` and `endScale` directly on each phase lets the engine and renderer remain completely pattern-agnostic — including the two-stage expansion of Physiological Sigh (`0.45 -> 0.82 -> 1.0`) and both full-lung (`1.0`) and empty-lung (`0.45`) holds in Box Breathing.

### 3. Drift-Free Timing Engine (`engine.js`)
`BreathingEngine` stores `startTimeMs = performance.now()` and `totalDurationMs = durationSec * 1000` on `start()`. On every `requestAnimationFrame` tick:
1. Compute `elapsedMs = Math.max(0, now - startTimeMs)` and `remainingMs = Math.max(0, totalDurationMs - elapsedMs)`.
2. If `elapsedMs >= totalDurationMs`, stop the loop and emit `onComplete({ elapsedSec: totalDurationSec, completedNaturally: true })`.
3. Otherwise compute `cycleOffsetMs = elapsedMs % cycleDurationMs`, find the active phase index and `phaseProgress = clamp((cycleOffsetMs - phaseStartMs) / phaseDurationMs, 0, 1)`.
4. Compute smooth scale via cosine ease-in-out: `eased = 0.5 - 0.5 * Math.cos(Math.PI * phaseProgress)` and `scale = startScale + (endScale - startScale) * eased`.
5. Emit `onPhaseChange` whenever the monotonic phase count (`cycleIndex * phases.length + phaseIndex`) advances, and emit `onTick` every frame.

`stop()` cancels the pending `requestAnimationFrame` ID immediately and returns `elapsedSec = Math.floor((performance.now() - startTimeMs) / 1000)` so `app.js` can decide whether to show the Quiet Completion state (`>= 30s`) or return to Setup (`< 30s`).

**Rationale**: Deriving phase position from `now - startTimeMs` eliminates cumulative timer drift caused by frame jitter or temporary tab throttling.
**Alternative considered**: `setInterval` or per-frame delta accumulation (`elapsed += dt`). Rejected because both drift over multi-minute sessions.

### 4. Web Audio Synthesis & iOS Unlock (`audio.js`)
`SessionAudio` lazily instantiates `window.AudioContext || window.webkitAudioContext` inside `unlock()`, which `app.js` invokes synchronously inside the `Start` button `click` handler. `unlock()` calls `ctx.resume()` and schedules a 1-sample silent buffer to reliably unlock WebKit audio pipelines.

Chimes are synthesized with two layered sine oscillators (fundamental + gentle 2× harmonic at 25% amplitude) routed through a `GainNode` with a soft linear attack (`0.015s`) and exponential decay (`0.9s`–`1.4s`) at low peak gain (`~0.10`–`0.14`):
- Phase cues use subtle, warm pentatonic frequencies differentiated by phase label (`Inhale`: ~396 Hz, `Top-up`: ~440 Hz, `Hold`: ~330 Hz, `Exhale`: ~264 Hz).
- Completion plays a soft two-note ascending fifth (`264 Hz` then `396 Hz` staggered by `0.18s`) with a slightly longer decay (`1.8s`).

**Rationale**: Pure sine + soft overtone envelopes avoid harsh clicks and sound warm and meditative at low volume without any external MP3/WAV files to cache or decode.

### 5. UI State Machine, Wake Lock & Apple Health Handoff (`app.js`)
- Single root container toggles `data-state="setup" | "active" | "complete"` (CSS controls visibility and subtle opacity transitions; inactive views carry `hidden` / `aria-hidden` for accessibility).
- During `active`, `app.js` updates only the breathing circle's `transform: scale(...)`, updates the phase label only on phase change, and updates the `MM:SS` timer text only when the displayed second (`Math.ceil(remainingSec)`) changes — minimizing DOM mutations.
- Wake Lock: `requestWakeLock()` calls `navigator.wakeLock?.request('screen')` inside a `try/catch`, stores the sentinel, re-requests on `document.visibilitychange` when `document.visibilityState === 'visible'` and the session is still active, and calls `sentinel.release()` on completion or early end.
- Completion: formats `Xm YYs completed` (e.g., `3m 00s completed`, or `45s completed` / `0m 45s completed` — using `Xm YYs completed` consistently, e.g. `Math.floor(sec / 60) + 'm ' + String(sec % 60).padStart(2, '0') + 's completed'`), and sets the **"Save to Apple Health"** `<a href>` to `shortcuts://run-shortcut?name=LogBreath&input=text&text=${elapsedSeconds}`.

## Risks / Trade-offs

- **iOS Safari background suspension** → If the user manually locks the phone or switches apps mid-session, `requestAnimationFrame` pauses. Because `engine.js` uses `performance.now()` wall-clock deltas, returning to the app immediately snaps to the true elapsed/remaining time (or completes the session if time expired) without drift. Wake Lock minimizes unintended screen dimming while foregrounded.
- **Shortcuts app dependency** → The `shortcuts://run-shortcut?name=LogBreath&input=text&text=<elapsedSeconds>` link assumes the user has a `LogBreath` shortcut configured on iOS. On non-iOS browsers the link is a no-op; the quiet **"Done"** button always provides a clean exit back to Setup.
- **Service Worker cache staleness on future updates** → Using Cache-First guarantees instant offline startup; future deployments bump `CACHE_NAME` in `sw.js` so the `activate` handler purges old caches automatically.
- **Zero-dependency PNG icon generation** → Minimal monochrome PNG icons will be generated directly as static assets committed in `icons/` so no build pipeline is ever required.
