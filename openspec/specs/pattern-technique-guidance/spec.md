# pattern-technique-guidance Specification

## Purpose

Provides concise, structured breathing technique guidance—airway cues, session purpose, and posture/execution instructions—for each built-in breathing pattern on the Setup screen so users know how to breathe before starting a session.

## Requirements

### Requirement: Structured technique metadata per breathing pattern
Each of the four built-in breathing patterns SHALL define immutable `purpose` (3–5 word label), `airway` (concise nose/mouth cue), and `guidance` (1–2 sentences of exact airway and posture instructions) metadata fields covering Box Breathing, Extended Exhale, 4-7-8 Calm, and Physiological Sigh.

#### Scenario: Default pattern loads with complete technique metadata
- **WHEN** the application initializes in the Setup state with Box Breathing selected
- **THEN** the Pattern Info block displays `Nose in · Nose out`, `Steady focus and calm`, and Box Breathing's nasal belly-inhale, gentle-hold, and nasal-exhale guidance

#### Scenario: Switching patterns updates all three metadata fields accurately
- **WHEN** the user selects Extended Exhale, 4-7-8 Calm, or Physiological Sigh in the Setup state
- **THEN** the Pattern Info block immediately displays that pattern's exact `airway` cue (`Nose in · Nose or soft mouth out`, `Nose in · Pursed mouth out`, or `Double nose in · Long mouth out`), `purpose`, and `guidance` text

### Requirement: Inline borderless Pattern Info block on Setup screen
The system SHALL render a compact, borderless Pattern Info block directly beneath the pattern selector on the Setup screen, displaying the `airway` cue as a subtle monochrome pill (`#1C1C1E` background, `#FFFFFF` small semibold text) alongside the muted `purpose` label (`#8E8E93`), followed by the `guidance` text in muted secondary copy (`#8E8E93`, `14px`, comfortable line-height, maximum 3 lines), without modals, popups, cards, or borders.

#### Scenario: Guidance renders inline without heavy chrome
- **WHEN** the user views the Setup screen
- **THEN** the Pattern Info block appears directly below the pattern list with a `#1C1C1E` airway pill, muted `#8E8E93` purpose text, and muted `#8E8E93` guidance copy without card borders or modal triggers

#### Scenario: Pattern switch uses a calm opacity transition
- **WHEN** the user switches from one breathing pattern to another on the Setup screen
- **THEN** the Pattern Info block updates to the newly selected pattern's content with a subtle 150ms opacity transition

### Requirement: Single-viewport Setup fit on iPhone without scrolling
The Setup screen SHALL keep all Setup controls—header with sound toggle, pattern selector, Pattern Info block, duration pills, and Start button—visible above the fold within a `390x844` (`100dvh`) iPhone viewport without requiring vertical scrolling or clipping controls.

#### Scenario: All Setup controls remain visible on iPhone viewport
- **WHEN** the application is viewed at a `390x844` viewport for any of the four selected patterns
- **THEN** the header, all four pattern options, the Pattern Info block, all four duration pills, and the Start button are completely visible within the viewport without vertical scroll clipping

### Requirement: Active Session and Completion screens remain uncluttered
The system SHALL display pattern technique guidance exclusively on the Setup screen and SHALL NOT add guidance text or extra controls to the Active Session or Quiet Completion states.

#### Scenario: Starting a session hides technique guidance
- **WHEN** the user taps Start to enter the Active Session state and later reaches the Quiet Completion state
- **THEN** neither the Active Session screen nor the Quiet Completion screen renders the Pattern Info block or additional guidance copy

### Requirement: Service Worker cache refresh for updated assets
The Service Worker SHALL increment its precache version identifier so installed PWAs invalidate older cached assets and serve the updated Setup screen and pattern metadata cleanly.

#### Scenario: Updated Service Worker activates and purges old cache
- **WHEN** an existing installed PWA loads the updated Service Worker
- **THEN** the new cache version precaches the updated assets and removes the previous cache entry on activation
