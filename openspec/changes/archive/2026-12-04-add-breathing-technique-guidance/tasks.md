# Tasks

## 1. Pattern Data Model

- [x] 1.1 Add immutable `purpose`, `airway`, and `guidance` fields with the exact approved copy to all four pattern entries in `patterns.js`, and verify via `node --input-type=module` import that every pattern in `PATTERNS` is frozen and exposes the exact expected `purpose`, `airway`, and `guidance` strings without altering existing `phases`.

## 2. Setup Screen Markup & Styling

- [x] 2.1 Add the borderless `#pattern-info` block (`#pattern-airway`, `#pattern-purpose`, `#pattern-guidance`) directly beneath `#pattern-list` inside `#view-setup` in `index.html`, and verify `#view-active` and `#view-complete` remain untouched.
- [x] 2.2 Style `.pattern-info`, `.pattern-info-meta`, `.pattern-airway` (`#1C1C1E` surface pill, `#FFFFFF` small semibold text), `.pattern-purpose` (`#8E8E93`), and `.pattern-guidance` (`#8E8E93`, `14px`, comfortable line-height, 3-line clamp + reserved height) in `styles.css`, add the 150ms opacity transition (with `prefers-reduced-motion` support), and adjust Setup vertical spacing so all controls remain ≥44px touch targets and fit within `390x844` (`100dvh`) without scrolling; verify CSS syntax and absence of horizontal/vertical overflow.

## 3. Setup Controller & Service Worker

- [x] 3.1 Wire `renderPatternInfo(pattern, animate)` in `app.js` to populate `#pattern-airway`, `#pattern-purpose`, and `#pattern-guidance` on initial load and immediately on every pattern selection click with the 150ms opacity transition, without modifying `engine.js`, `audio.js`, or Shortcuts deep links; verify switching across all four patterns updates all three fields cleanly.
- [x] 3.2 Bump `CACHE_NAME` from `'breathe-v1'` to `'breathe-v2'` in `sw.js` and verify `sw.js` has valid syntax and retains the old-cache cleanup in the `activate` handler.

## 4. End-to-End Verification

- [x] 4.1 Verify in a local browser at `390x844` viewport that switching across Box Breathing, Extended Exhale, 4-7-8 Calm, and Physiological Sigh immediately updates the airway pill, purpose, and guidance copy with accurate nose/mouth instructions, that all Setup elements (header, sound toggle, pattern selector, Pattern Info block, duration pills, Start button) remain visible above the fold without vertical scroll clipping, and that Active Session and Quiet Completion views remain unchanged and clutter-free.
