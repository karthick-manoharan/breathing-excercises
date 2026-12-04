# apple-health-logging Specification

## Purpose

Defines the Quiet Completion state presentation, completed duration reporting, and Apple Shortcuts deep-link handoff for logging breathing sessions to Apple Health.

## Requirements

### Requirement: Quiet Completion state display
When a session finishes naturally or is ended early after at least 30 seconds, the system SHALL transition to the Quiet Completion state displaying the formatted total completed time (for example, `3m 00s completed`), a primary **"Save to Apple Health"** action, and a secondary quiet **"Done"** action.

#### Scenario: Full session reaches completion
- **WHEN** a 3-minute session completes naturally after 180 seconds
- **THEN** the Quiet Completion state displays `3m 00s completed` alongside the **"Save to Apple Health"** and **"Done"** controls

#### Scenario: Early end after at least 30 seconds shows real elapsed time
- **WHEN** a 5-minute session is ended early after 74 seconds
- **THEN** the Quiet Completion state displays `1m 14s completed`

### Requirement: Apple Shortcuts deep-link generation
The **"Save to Apple Health"** primary action SHALL point to the exact Apple Shortcuts URL scheme `shortcuts://run-shortcut?name=LogBreath&input=text&text=<elapsedSeconds>`, where `<elapsedSeconds>` is the integer number of seconds actually completed.

#### Scenario: Deep link carries exact integer elapsed seconds for full session
- **WHEN** a 3-minute session finishes naturally at 180 seconds
- **THEN** the **"Save to Apple Health"** link `href` is `shortcuts://run-shortcut?name=LogBreath&input=text&text=180`

#### Scenario: Deep link carries real integer elapsed seconds for early-ended session
- **WHEN** a session is ended early at 45.7 seconds
- **THEN** the **"Save to Apple Health"** link `href` uses the integer seconds completed (for example, `shortcuts://run-shortcut?name=LogBreath&input=text&text=45`)

### Requirement: Returning to Setup state from completion
The secondary quiet **"Done"** action in the Quiet Completion state SHALL return the user cleanly to the Setup state without persisting session data locally.

#### Scenario: User taps Done after completion
- **WHEN** the user taps **"Done"** on the Quiet Completion screen
- **THEN** the application transitions back to the Setup state ready for a new session
