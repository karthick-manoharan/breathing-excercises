# session-audio Specification

## Purpose

Defines the synthesized Web Audio chime feedback for breathing phase transitions and session completion, the Setup sound toggle, and iOS Safari audio unlocking.

## Requirements

### Requirement: Sound toggle in Setup state
The system SHALL provide a minimal sound toggle control in the Setup state that defaults to enabled (on) and lets the user mute or unmute audio chimes before starting a session.

#### Scenario: Sound is enabled by default
- **WHEN** the user loads the application
- **THEN** the sound toggle reflects the enabled (on) state and chimes will play during a started session

#### Scenario: User mutes sound before starting
- **WHEN** the user toggles sound off and taps `Start`
- **THEN** the session runs silently with no synthesized chimes on phase transitions or completion

### Requirement: Gesture-bound iOS Safari audio unlock
The system SHALL initialize and resume the Web Audio `AudioContext` strictly within the `Start` button tap/click handler so iOS Safari permits playback without blocking.

#### Scenario: Audio unlocks when Start is tapped with sound enabled
- **WHEN** the user taps `Start` while sound is enabled
- **THEN** the audio subsystem creates or resumes its `AudioContext` synchronously inside the user gesture handler

#### Scenario: Audio fails gracefully when Web Audio API is unavailable
- **WHEN** the browser environment does not support Web Audio or audio initialization throws an error
- **THEN** the breathing session continues normally without uncaught exceptions or broken UI

### Requirement: Synthesized phase transition and completion chimes
When sound is enabled, the system SHALL synthesize soft, low-volume, warm bell/chime tones using the Web Audio API (with zero external audio files) upon each phase transition and a distinct gentle completion tone when the session finishes.

#### Scenario: Phase transition emits a soft chime
- **WHEN** an active session transitions from one breathing phase to the next while sound is enabled
- **THEN** the audio subsystem synthesizes a soft chime tone without fetching any external audio asset

#### Scenario: Natural session completion emits a completion chime
- **WHEN** an active session reaches its target duration while sound is enabled
- **THEN** the audio subsystem synthesizes a soft completion chime as the UI transitions to the Quiet Completion state
