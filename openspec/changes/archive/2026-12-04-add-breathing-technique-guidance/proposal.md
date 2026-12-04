# Proposal

## Why

The Setup screen currently shows each breathing pattern's name and timing cadence (e.g., `4 · 7 · 8`), but does not tell the user *how* to breathe—specifically whether to inhale or exhale through the nose or mouth, or key posture/tongue cues. Adding concise, scannable technique guidance directly on the Setup screen lets users start every session with the right airway mechanics while preserving the calm, zero-clutter monochrome aesthetic.

## What Changes

- Extend each of the four built-in pattern definitions in `patterns.js` with three immutable metadata fields: `purpose`, `airway`, and `guidance`.
- Render a compact, borderless **Pattern Info** block directly beneath the pattern selector on the Setup screen (`index.html`, `styles.css`, `app.js`) that displays the selected pattern's `airway` pill, muted `purpose` label, and concise `guidance` copy, updating immediately with a subtle 150ms opacity transition when switching patterns.
- Tune Setup screen vertical spacing as needed so all Setup controls (header, pattern selector, Pattern Info block, duration pills, and Start button) fit comfortably above the fold on an iPhone viewport (`390x844`, `100dvh`) with no vertical scrolling or clipping.
- Bump the Service Worker precache version in `sw.js` (`breathe-v1` → `breathe-v2`) so installed PWAs pick up the updated assets cleanly.
- **Out of scope**: No modals, info popups, or separate help pages; no changes to the Active Session or Completion screens; no changes to `engine.js`, `audio.js`, or the Apple Shortcuts deep link.

## Capabilities

### New Capabilities
- `pattern-technique-guidance`: Structured airway, purpose, and concise technique guidance metadata for each breathing pattern, rendered inline on the Setup screen during pattern selection without disrupting single-viewport fit or active-session minimalism.

### Modified Capabilities
<!-- None. No existing specs exist under openspec/specs/. -->

## Impact

- **Modified files**: `patterns.js`, `index.html`, `styles.css`, `app.js`, `sw.js`.
- **Untouched modules**: `engine.js`, `audio.js`, `manifest.webmanifest`, `icons/*`.
- **Dependencies**: None (remains zero-dependency vanilla HTML/CSS/ES modules).
