# ios-pwa-shell Specification

## Purpose

Defines the offline-first iOS Safari Progressive Web App shell, including the web app manifest, Cache-First Service Worker, iOS viewport and safe-area layout constraints, and Screen Wake Lock management.

## Requirements

### Requirement: Standalone iOS PWA manifest and metadata
The system SHALL provide a `manifest.webmanifest` configured with `display: "standalone"`, `theme_color: "#000000"`, `background_color: "#000000"`, and app icons, paired with iOS Safari web-app meta tags (`apple-mobile-web-app-capable="yes"`, `apple-mobile-web-app-status-bar-style="black-translucent"`, and `viewport-fit=cover`).

#### Scenario: Manifest and iOS meta tags are present
- **WHEN** the application HTML and `manifest.webmanifest` are loaded in iOS Safari
- **THEN** the document links the manifest and touch icon, declares standalone black-translucent iOS capability, and uses `#000000` theme and background colors

### Requirement: Cache-First Service Worker offline support
The system SHALL register a Cache-First Service Worker (`sw.js`) that precaches all static application assets on install, serves cached assets when offline, and cleans up outdated caches on activation so the app functions 100% offline after initial load.

#### Scenario: Application loads and runs completely offline
- **WHEN** the application has been visited once and network connectivity is subsequently disabled
- **THEN** reloading the app serves all HTML, CSS, JavaScript modules, manifest, and icon assets from the Service Worker cache and sessions run normally

### Requirement: iOS viewport sizing and overscroll prevention
The system SHALL size the full-screen layout using `100dvh` (never `100vh`), respect `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`, and disable rubber-band scrolling via `overscroll-behavior: none`, fitting cleanly within iPhone viewport dimensions (such as 390×844) without unintended scrollbars.

#### Scenario: Layout fits iPhone viewport without rubber-band scrolling
- **WHEN** the application is rendered at 390×844 viewport dimensions with safe-area insets
- **THEN** all three states fit within `100dvh` without clipping controls behind the notch or home indicator and without vertical bounce scrolling

### Requirement: Screen Wake Lock lifecycle
The system SHALL request a screen wake lock via `navigator.wakeLock.request('screen')` when a breathing session starts, re-acquire it on `visibilitychange` when returning to the foreground during an active session, release it on session completion or early termination, and fail silently when the Wake Lock API is unsupported or denied.

#### Scenario: Wake lock is acquired on start and released on finish or end
- **WHEN** a session starts on a browser supporting the Screen Wake Lock API and later completes or is ended early
- **THEN** a screen wake lock is requested at session start and released as soon as the session leaves the Active state

#### Scenario: Wake lock re-acquires after tab visibility returns
- **WHEN** the page becomes hidden and then visible again while a session is still active
- **THEN** the system re-requests the screen wake lock

#### Scenario: Unsupported Wake Lock API fails silently
- **WHEN** a session runs in a browser without `navigator.wakeLock` or where the request rejects
- **THEN** the session proceeds normally with no visible error or console crash
