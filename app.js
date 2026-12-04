/**
 * Thin UI controller binding BreathingEngine and SessionAudio to the DOM,
 * managing Screen Wake Lock, Apple Shortcuts deep links, and Service Worker.
 */

import {
  PATTERNS,
  DURATIONS,
  DEFAULT_PATTERN_ID,
  DEFAULT_DURATION_SEC,
  getPatternById,
} from './patterns.js';
import { BreathingEngine } from './engine.js';
import { SessionAudio } from './audio.js';

export const MIN_COMPLETION_SEC = 30;

/**
 * Format remaining seconds as MM:SS.
 * @param {number} remainingSec
 * @returns {string}
 */
export function formatTimer(remainingSec) {
  const total = Math.max(0, Math.ceil(remainingSec));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Format completed seconds as "Xm YYs completed".
 * @param {number} elapsedSec
 * @returns {string}
 */
export function formatCompleted(elapsedSec) {
  const total = Math.max(0, Math.floor(elapsedSec));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s completed`;
}

/**
 * Build the exact Apple Shortcuts URL scheme for logging Mindful Minutes.
 * @param {number} elapsedSec
 * @returns {string}
 */
export function buildShortcutsUrl(elapsedSec) {
  const seconds = Math.max(0, Math.floor(elapsedSec));
  return `shortcuts://run-shortcut?name=LogBreath&input=text&text=${seconds}`;
}

function initApp() {
  const appEl = document.getElementById('app');
  const views = {
    setup: document.getElementById('view-setup'),
    active: document.getElementById('view-active'),
    complete: document.getElementById('view-complete'),
  };

  const patternListEl = document.getElementById('pattern-list');
  const patternInfoEl = document.getElementById('pattern-info');
  const patternAirwayEl = document.getElementById('pattern-airway');
  const patternPurposeEl = document.getElementById('pattern-purpose');
  const patternGuidanceEl = document.getElementById('pattern-guidance');
  const durationListEl = document.getElementById('duration-list');
  const soundToggleBtn = document.getElementById('sound-toggle');
  const startBtn = document.getElementById('start-btn');

  const timerEl = document.getElementById('session-timer');
  const circleEl = document.getElementById('breathing-circle');
  const phaseLabelEl = document.getElementById('phase-label');
  const endBtn = document.getElementById('end-btn');

  const completedTimeEl = document.getElementById('completed-time');
  const saveHealthLink = document.getElementById('save-health-link');
  const doneBtn = document.getElementById('done-btn');

  let selectedPatternId = DEFAULT_PATTERN_ID;
  let selectedDurationSec = DEFAULT_DURATION_SEC;
  let lastDisplayedSecond = -1;
  let wakeLockSentinel = null;

  const engine = new BreathingEngine();
  const audio = new SessionAudio();

  function setState(nextState) {
    appEl.dataset.state = nextState;
    for (const [key, el] of Object.entries(views)) {
      const isCurrent = key === nextState;
      el.hidden = !isCurrent;
      el.setAttribute('aria-hidden', String(!isCurrent));
    }
  }

  async function requestWakeLock() {
    if (typeof navigator === 'undefined' || !navigator.wakeLock || wakeLockSentinel) {
      return;
    }
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel = sentinel;
      sentinel.addEventListener('release', () => {
        if (wakeLockSentinel === sentinel) {
          wakeLockSentinel = null;
        }
      });
    } catch {
      // Fail silently if unsupported or denied
    }
  }

  async function releaseWakeLock() {
    if (!wakeLockSentinel) {
      return;
    }
    const sentinel = wakeLockSentinel;
    wakeLockSentinel = null;
    try {
      await sentinel.release();
    } catch {
      // Ignore release errors
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && engine.isRunning) {
      requestWakeLock();
    }
  });

  function renderPatterns() {
    patternListEl.textContent = '';
    for (const pattern of PATTERNS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pattern-option';
      btn.setAttribute('role', 'radio');
      btn.dataset.patternId = pattern.id;
      btn.setAttribute('aria-checked', String(pattern.id === selectedPatternId));

      const nameSpan = document.createElement('span');
      nameSpan.className = 'pattern-name';
      nameSpan.textContent = pattern.name;

      const cadenceSpan = document.createElement('span');
      cadenceSpan.className = 'pattern-cadence';
      cadenceSpan.textContent = pattern.description;

      btn.append(nameSpan, cadenceSpan);
      btn.addEventListener('click', () => {
        if (selectedPatternId === pattern.id) {
          return;
        }
        selectedPatternId = pattern.id;
        updatePatternSelection();
        renderPatternInfo(pattern, true);
      });

      patternListEl.appendChild(btn);
    }
  }

  function renderPatternInfo(pattern, animate = false) {
    patternAirwayEl.textContent = pattern.airway;
    patternPurposeEl.textContent = pattern.purpose;
    patternGuidanceEl.textContent = pattern.guidance;

    if (animate) {
      patternInfoEl.classList.remove('is-updating');
      void patternInfoEl.offsetWidth;
      patternInfoEl.classList.add('is-updating');
    }
  }

  function updatePatternSelection() {
    const buttons = patternListEl.querySelectorAll('.pattern-option');
    for (const btn of buttons) {
      btn.setAttribute('aria-checked', String(btn.dataset.patternId === selectedPatternId));
    }
  }

  function renderDurations() {
    durationListEl.textContent = '';
    for (const duration of DURATIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'duration-pill';
      btn.setAttribute('role', 'radio');
      btn.dataset.durationSec = String(duration.seconds);
      btn.setAttribute('aria-checked', String(duration.seconds === selectedDurationSec));
      btn.textContent = duration.label;

      btn.addEventListener('click', () => {
        selectedDurationSec = duration.seconds;
        updateDurationSelection();
      });

      durationListEl.appendChild(btn);
    }
  }

  function updateDurationSelection() {
    const buttons = durationListEl.querySelectorAll('.duration-pill');
    for (const btn of buttons) {
      btn.setAttribute(
        'aria-checked',
        String(Number(btn.dataset.durationSec) === selectedDurationSec)
      );
    }
  }

  function updateSoundToggle() {
    const isEnabled = audio.enabled;
    soundToggleBtn.setAttribute('aria-pressed', String(isEnabled));
    soundToggleBtn.title = isEnabled ? 'Sound on' : 'Sound off';
    soundToggleBtn.setAttribute('aria-label', isEnabled ? 'Sound on, tap to mute' : 'Sound off, tap to unmute');
  }

  function showCompletion(elapsedSec) {
    const wholeSeconds = Math.max(0, Math.floor(elapsedSec));
    completedTimeEl.textContent = formatCompleted(wholeSeconds);
    saveHealthLink.setAttribute('href', buildShortcutsUrl(wholeSeconds));
    setState('complete');
  }

  function resetVisual() {
    circleEl.style.transform = 'scale(0.45)';
    lastDisplayedSecond = -1;
  }

  soundToggleBtn.addEventListener('click', () => {
    audio.toggle();
    updateSoundToggle();
  });

  startBtn.addEventListener('click', () => {
    // Strictly inside Start click handler for iOS Safari audio unlock
    audio.unlock();
    requestWakeLock();

    const pattern = getPatternById(selectedPatternId);
    lastDisplayedSecond = -1;
    timerEl.textContent = formatTimer(selectedDurationSec);
    phaseLabelEl.textContent = pattern.phases[0].label;
    circleEl.style.transform = `scale(${pattern.phases[0].startScale})`;

    setState('active');

    engine.start(pattern, selectedDurationSec, {
      onPhaseChange: ({ phase }) => {
        phaseLabelEl.textContent = phase.label;
        audio.playPhaseCue(phase.label);
      },
      onTick: ({ scale, remainingSec }) => {
        circleEl.style.transform = `scale(${scale.toFixed(4)})`;
        const displaySec = Math.max(0, Math.ceil(remainingSec));
        if (displaySec !== lastDisplayedSecond) {
          lastDisplayedSecond = displaySec;
          timerEl.textContent = formatTimer(displaySec);
        }
      },
      onComplete: ({ elapsedSec }) => {
        releaseWakeLock();
        audio.playCompletion();
        resetVisual();
        showCompletion(elapsedSec);
      },
    });
  });

  endBtn.addEventListener('click', () => {
    const { elapsedSec } = engine.stop();
    releaseWakeLock();
    resetVisual();

    if (elapsedSec >= MIN_COMPLETION_SEC) {
      showCompletion(elapsedSec);
    } else {
      setState('setup');
    }
  });

  doneBtn.addEventListener('click', () => {
    setState('setup');
  });

  renderPatterns();
  renderPatternInfo(getPatternById(selectedPatternId), false);
  renderDurations();
  updateSoundToggle();
  setState('setup');

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp, { once: true });
  } else {
    initApp();
  }
}
