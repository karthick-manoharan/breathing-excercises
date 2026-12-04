# breathing-session Specification

## Purpose

Defines the guided breathing session experience, including the four built-in breathing patterns, duration selection, drift-free phase progression, animated breathing visual, and monochrome OLED single-page user flow.

## Requirements

### Requirement: Built-in breathing pattern catalog
The system SHALL provide exactly four selectable breathing patterns in the Setup state: Box Breathing (Inhale 4s, Hold 4s, Exhale 4s, Hold 4s), Extended Exhale (Inhale 4s, Exhale 6s), 4-7-8 Calm (Inhale 4s, Hold 7s, Exhale 8s), and Physiological Sigh (Inhale 2s, Top-up 1s, Exhale 6s).

#### Scenario: User views available breathing patterns on load
- **WHEN** the user opens the application in the Setup state
- **THEN** all four patterns are displayed with a selectable default pattern active and no custom pattern editor is shown

#### Scenario: User selects a different breathing pattern
- **WHEN** the user taps any of the four pattern options in the Setup state
- **THEN** that pattern becomes the active selection and is used when the session starts

### Requirement: Session duration selection
The system SHALL provide duration selector pills for `1m`, `3m`, `5m`, and `10m`, defaulting to `3m` on initial load.

#### Scenario: Default duration on load
- **WHEN** the user opens the application in the Setup state
- **THEN** the `3m` duration pill is selected by default

#### Scenario: User changes session duration
- **WHEN** the user taps the `1m`, `5m`, or `10m` pill
- **THEN** the tapped pill becomes active and the upcoming session uses that duration

### Requirement: Drift-free phase timing engine
The system SHALL compute phase progression, elapsed time, and remaining time from monotonic wall-clock timestamps rather than fixed-interval tick counters, cycling accurately through every phase of the selected pattern until the session duration elapses.

#### Scenario: Box Breathing cycles without timing drift
- **WHEN** a Box Breathing session runs for 1 minute
- **THEN** the engine transitions through Inhale (4s), Hold (4s), Exhale (4s), and Hold (4s) continuously with cumulative elapsed time matching real elapsed wall-clock time

#### Scenario: Physiological Sigh cycles through double-inhale phases
- **WHEN** a Physiological Sigh session runs
- **THEN** the engine cycles through Inhale (2s), Top-up (1s), and Exhale (6s) in order with each phase lasting its exact configured duration

### Requirement: Active session breathing visual and indicators
During an active session, the system SHALL render a centered breathing circle that scales smoothly according to the active phase and progress (expanding during Inhale and Top-up, holding steady during Hold, contracting during Exhale), alongside the crisp current phase label (`Inhale`, `Top-up`, `Hold`, or `Exhale`), a subtle remaining `MM:SS` timer, and a quiet `End` control.

#### Scenario: Breathing circle scales smoothly across phases
- **WHEN** an active session progresses through Inhale, Hold, and Exhale phases
- **THEN** the centered circle expands continuously on Inhale, remains steady on Hold, and contracts continuously on Exhale in sync with phase progress

#### Scenario: Remaining timer updates cleanly
- **WHEN** a 3-minute session starts
- **THEN** the remaining timer begins at `03:00` and counts down smoothly in `MM:SS` format to `00:00`

### Requirement: Quiet early session termination
The system SHALL allow the user to tap the quiet `End` control during an active session to stop immediately without confirmation popups or dialogs, resetting the visual and engine cleanly.

#### Scenario: User ends session before 30 seconds
- **WHEN** the user taps `End` when fewer than 30 seconds have elapsed
- **THEN** the session stops immediately without a popup and the interface returns directly to the Setup state

#### Scenario: User ends session at or after 30 seconds
- **WHEN** the user taps `End` when at least 30 seconds have elapsed
- **THEN** the session stops immediately without a popup and transitions to the Quiet Completion state with the actual elapsed time

### Requirement: Monochrome OLED visual aesthetic and stateless operation
The system SHALL present a minimalist monochrome OLED dark-mode interface (`#000000` background, `#FFFFFF` primary foreground, `#8E8E93` muted secondary text, `#1C1C1E` subtle surfaces) using the native iOS system font stack, with no cards, heavy borders, onboarding screens, login, analytics, or local session history storage.

#### Scenario: Application renders without clutter or local session persistence
- **WHEN** the user opens and completes a session in the application
- **THEN** the UI uses the pure black `#000000` OLED surface with native iOS typography and stores no session history, streaks, or charts in `localStorage` or IndexedDB
