# Design

## Context

See `proposal.md` for motivation and `specs/pattern-technique-guidance/spec.md` for behavioral requirements.

The app is a zero-dependency vanilla HTML/CSS/ES-module PWA with a single-viewport (`100dvh`, `overflow: hidden`) monochrome OLED layout (`#000000` background, `#FFFFFF` foreground, `#8E8E93` muted text, `#1C1C1E` subtle surface). Currently, `#view-setup` renders `.setup-header`, `.setup-body` (Pattern `.control-group` + Duration `.control-group` separated by a `36px` gap), and `.setup-footer` (`Start` button). On a `390x844` iPhone viewport—including safe-area insets—all Setup controls must remain visible above the fold with no vertical scrolling.

## Goals / Non-Goals

**Goals:**
- Keep technique metadata co-located with timing phases in `PATTERNS` (`patterns.js`) as immutable fields.
- Render the borderless Pattern Info block inline beneath `#pattern-list` with zero layout shift when switching patterns.
- Ensure a smooth, immediate 150ms opacity transition on pattern switches without race conditions during rapid taps.
- Maintain comfortable above-the-fold fit on `390x844` (`100dvh`) while preserving ≥44px touch targets.
- Ensure installed PWAs pick up the updated files via a Service Worker cache bump.

**Non-Goals:**
- No modals, popovers, accordions, or separate help views.
- No modifications to `engine.js`, `audio.js`, Active Session UI, Quiet Completion UI, or Apple Shortcuts URL generation.

## Decisions

### 1. Co-locate `purpose`, `airway`, and `guidance` on `PATTERNS` (`patterns.js`)
Extend each frozen pattern object in `PATTERNS` with three string fields (`purpose`, `airway`, `guidance`) using the exact approved copy:

| Pattern (`id`) | `purpose` | `airway` | `guidance` |
|---|---|---|---|
| `box` | `Steady focus and calm` | `Nose in · Nose out` | `Inhale smoothly through your nose into your belly, hold with relaxed shoulders, and exhale evenly through your nose. Keep both holds gentle without tensing your throat.` |
| `extended-exhale` | `Downshift stress and unwind` | `Nose in · Nose or soft mouth out` | `Inhale quietly through your nose, then let the exhale flow out slower through your nose or softly parted lips. A longer exhale signals your nervous system to slow down.` |
| `4-7-8` | `Deep relaxation and sleep` | `Nose in · Pursed mouth out` | `Rest the tip of your tongue behind your upper front teeth. Inhale silently through your nose, hold gently, and exhale with a soft, steady whoosh through pursed lips.` |
| `physiological-sigh` | `Fast relief from acute stress` | `Double nose in · Long mouth out` | `Take one deep inhale through your nose, then immediately sneak a short second top-up inhale through your nose to fully expand the lungs. Exhale slowly and completely through your mouth.` |

*Alternative considered*: Maintaining a separate guidance lookup map in `app.js`. Rejected because keeping all pattern attributes in `patterns.js` preserves a single immutable source of truth.

### 2. Borderless inline Pattern Info structure (`index.html`, `styles.css`)
Place `<div id="pattern-info" class="pattern-info" aria-live="polite" aria-atomic="true">` directly beneath `#pattern-list` inside the Pattern `.control-group`:
- `.pattern-info-meta`: flex row (`display: flex; flex-wrap: wrap; align-items: center; gap: 8px;`) holding:
  - `#pattern-airway.pattern-airway`: subtle monochrome pill (`background: var(--surface)` `#1C1C1E`, `color: var(--fg)` `#FFFFFF`, `font-size: 12px`, `font-weight: 600`, `padding: 4px 10px`, `border-radius: var(--radius-pill)`).
  - `#pattern-purpose.pattern-purpose`: muted label (`color: var(--muted)` `#8E8E93`, `font-size: 13px`, `font-weight: 500`).
- `#pattern-guidance.pattern-guidance`: muted secondary copy (`color: var(--muted)` `#8E8E93`, `font-size: 14px`, `line-height: 1.45`, clamped to 3 lines with `-webkit-line-clamp: 3` and `min-height: calc(14px * 1.45 * 3)`).

Reserving a 3-line `min-height` prevents the Duration pills below from shifting vertically when switching between shorter and longer guidance strings.

*Alternative considered*: Placing guidance inside each `.pattern-option` row (accordion style). Rejected because expanding rows creates vertical jumping, adds visual density, and risks pushing the Start button off-screen on `390x844`.

### 3. Immediate update with 150ms opacity fade (`app.js`, `styles.css`)
When switching patterns (`animate = true`), update `#pattern-airway`, `#pattern-purpose`, and `#pattern-guidance` text immediately and replay a lightweight 150ms CSS fade-in (`opacity: 0` → `1` via a toggled animation class, with `void el.offsetWidth` or `requestAnimationFrame` reset). On initial page load (`animate = false`), render immediately without animation. Respect `@media (prefers-reduced-motion: reduce)` by disabling the transition.

*Alternative considered*: A fade-out → `setTimeout(150)` → swap text → fade-in sequence. Rejected because it delays text updates by 150ms and requires timer cleanup on rapid taps.

### 4. Single-viewport vertical budget (`styles.css`)
Adjust Setup vertical rhythm so all controls fit cleanly within `390x844` (`100dvh`), including iOS safe-area insets (~93px combined top + bottom):
- Reduce `.setup-body` `gap` from `36px` to `24px` and `padding` from `16px 0` to `8px 0`.
- Keep `.pattern-option` touch targets comfortably above 44px (`min-height: 48px`–`50px`, `padding: 12px 16px`), saving ~16–24px across 4 rows.
- Add compact spacing (`margin-top: 4px` or `padding-top: 4px`) between `#pattern-list` and `#pattern-info`.

Estimated total `.setup-body` height: ~460–485px, comfortably fitting within both ~599px (notched iPhone with safe areas) and ~692px (desktop `390x844` emulation).

### 5. Service Worker cache version bump (`sw.js`)
Bump `CACHE_NAME` from `'breathe-v1'` to `'breathe-v2'`. The existing `activate` listener already deletes all caches whose key !== `CACHE_NAME` and calls `self.clients.claim()`, so no additional migration logic is needed.

## Risks / Trade-offs

- **3-line guidance overflow on narrow screens (e.g., 375px or larger Dynamic Type)** → Using `14px` with `1.45` line-height and `padding-left/right: 24px` gives `342px` of text width on `390px` viewports; all four guidance strings fit within 3 lines at `14px`. Verify all four patterns visually at `390x844` during implementation.
- **Airway pill + purpose wrapping on narrow widths** → `flex-wrap: wrap` with `row-gap: 4px` on `.pattern-info-meta` ensures long airway cues (e.g., `Nose in · Nose or soft mouth out` + `Downshift stress and unwind`) wrap cleanly without horizontal overflow or truncation.
