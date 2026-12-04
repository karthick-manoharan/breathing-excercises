# Proposal

## Why

Guided breathing apps on iOS are often cluttered with subscriptions, onboarding flows, analytics, and local tracking silos when Apple Health already serves as the user's system of record. Building a minimalist, offline-first iOS Progressive Web App inspired by the stoic. aesthetic delivers an instant, zero-friction breathing experience that installs cleanly from Safari, works without a network connection, and logs Mindful Minutes directly to Apple Health via Apple Shortcuts.

## What Changes

- Introduce a zero-dependency, static single-page web application (Vanilla HTML, CSS, and modular ES JavaScript) styled in monochrome OLED dark mode (`#000000` background, `#FFFFFF` primary, `#8E8E93` muted, `#1C1C1E` subtle surfaces) with the native iOS system font stack.
- Implement a 3-state single-page user flow:
  - **Setup State**: Selector for 4 hardcoded breathing patterns (Box Breathing, Extended Exhale, 4-7-8 Calm, Physiological Sigh), duration pills (`1m`, `3m`, `5m`, `10m`, default `3m`), sound toggle (default on), and a single `Start` button.
  - **Active Session State**: Drift-free `performance.now()` + `requestAnimationFrame` breathing engine driving a smoothly scaling centered breathing circle, crisp phase label (`Inhale`, `Top-up`, `Hold`, `Exhale`), remaining `MM:SS` timer, and a quiet `End` control.
  - **Quiet Completion State**: Shown upon finishing a session or ending early after at least 30 seconds, displaying total completed time, a primary **"Save to Apple Health"** button invoking the `LogBreath` Apple Shortcut, and a quiet **"Done"** action.
- Synthesize soft, low-volume Web Audio API chime tones for phase transitions and session completion, unlocked strictly inside the `Start` gesture for iOS Safari compatibility.
- Configure full iOS Safari PWA support: `manifest.webmanifest`, app icons, Cache-First Service Worker (`sw.js`), iOS safe-area/viewport meta & CSS (`100dvh`, `viewport-fit=cover`, `overscroll-behavior: none`), and Screen Wake Lock management.
- Explicitly exclude local session history, streaks, charts, `localStorage` session databases, custom pattern editors, onboarding, login, analytics, and third-party CDN dependencies.

## Capabilities

### New Capabilities
- `breathing-session`: Pattern definitions, duration selection, drift-free phase timing engine, 3-state single-page UI flow, and monochrome OLED visual presentation.
- `session-audio`: Web Audio API synthesized transition and completion chimes, sound mute/unmute toggle, and iOS Safari gesture-bound `AudioContext` unlock.
- `apple-health-logging`: Quiet completion state with elapsed time formatting, minimum 30-second early-end threshold, and Apple Shortcuts deep-link generation (`shortcuts://run-shortcut?name=LogBreath&input=text&text=<elapsedSeconds>`).
- `ios-pwa-shell`: Standalone PWA manifest, app icons, Cache-First Service Worker for 100% offline use, iOS Safari viewport/safe-area layout rules, and Screen Wake Lock lifecycle handling.

### Modified Capabilities
<!-- None — greenfield project with no existing specs. -->

## Impact

- **New static files** at repository root suitable for direct deployment to GitHub Pages or Cloudflare Pages: `index.html`, `styles.css`, `patterns.js`, `engine.js`, `audio.js`, `app.js`, `manifest.webmanifest`, `sw.js`, and PWA icon assets.
- **Dependencies**: Zero runtime or build dependencies (pure HTML/CSS/ES modules).
- **External integrations**: One-way deep link into the iOS Shortcuts app (`LogBreath` shortcut) to log Mindful Minutes to Apple Health; no network APIs or backend services.
