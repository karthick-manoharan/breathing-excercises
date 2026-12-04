/**
 * Drift-free breathing session state machine driven by performance.now()
 * inside requestAnimationFrame. Never uses setInterval ticks.
 */

/**
 * Smooth cosine ease-in-out curve (0.0 -> 1.0).
 * @param {number} t Clamped progress in [0, 1]
 * @returns {number}
 */
export function easeInOutSine(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return 0.5 - 0.5 * Math.cos(Math.PI * clamped);
}

export class BreathingEngine {
  /**
   * @param {object} [clock] Optional clock/scheduler overrides for deterministic testing
   * @param {() => number} [clock.now]
   * @param {(cb: FrameRequestCallback) => number} [clock.raf]
   * @param {(id: number) => void} [clock.cancelRaf]
   */
  constructor(clock = {}) {
    this._now = clock.now || (() => performance.now());
    this._raf = clock.raf || ((cb) => requestAnimationFrame(cb));
    this._cancelRaf = clock.cancelRaf || ((id) => cancelAnimationFrame(id));

    this._running = false;
    this._rafId = null;
    this._startTimeMs = 0;
    this._totalDurationMs = 0;
    this._totalDurationSec = 0;
    this._phases = [];
    this._cycleDurationMs = 0;
    this._lastMonotonicPhaseIndex = -1;
    this._callbacks = {};
  }

  get isRunning() {
    return this._running;
  }

  /**
   * Start a guided breathing session.
   * @param {{ phases: ReadonlyArray<{ label: string, durationSec: number, startScale: number, endScale: number }> }} pattern
   * @param {number} durationSec Total session duration in seconds
   * @param {{ onTick?: Function, onPhaseChange?: Function, onComplete?: Function }} [callbacks]
   */
  start(pattern, durationSec, callbacks = {}) {
    if (this._running) {
      this.stop();
    }

    let cursorMs = 0;
    this._phases = pattern.phases.map((phase) => {
      const durationMs = phase.durationSec * 1000;
      const entry = {
        ...phase,
        startMs: cursorMs,
        endMs: cursorMs + durationMs,
        durationMs,
      };
      cursorMs += durationMs;
      return entry;
    });

    this._cycleDurationMs = cursorMs;
    this._totalDurationSec = Math.max(1, Math.round(durationSec));
    this._totalDurationMs = this._totalDurationSec * 1000;
    this._startTimeMs = this._now();
    this._lastMonotonicPhaseIndex = -1;
    this._callbacks = callbacks;
    this._running = true;

    this._step(this._startTimeMs);
  }

  /**
   * Stop the active session immediately and return integer elapsed seconds.
   * @returns {{ elapsedSec: number }}
   */
  stop() {
    if (!this._running) {
      return { elapsedSec: 0 };
    }

    if (this._rafId !== null) {
      this._cancelRaf(this._rafId);
      this._rafId = null;
    }

    const elapsedMs = Math.max(0, this._now() - this._startTimeMs);
    const elapsedSec = Math.min(this._totalDurationSec, Math.floor(elapsedMs / 1000));

    this._running = false;
    this._callbacks = {};
    this._lastMonotonicPhaseIndex = -1;

    return { elapsedSec };
  }

  /**
   * Evaluate one frame using monotonic wall-clock elapsed time.
   * @param {number} now
   */
  _step(now) {
    if (!this._running) {
      return;
    }

    const elapsedMs = Math.max(0, now - this._startTimeMs);
    const remainingMs = Math.max(0, this._totalDurationMs - elapsedMs);

    if (elapsedMs >= this._totalDurationMs) {
      this._running = false;
      this._rafId = null;
      const onComplete = this._callbacks.onComplete;
      this._callbacks = {};
      if (typeof onComplete === 'function') {
        onComplete({
          elapsedSec: this._totalDurationSec,
          completedNaturally: true,
        });
      }
      return;
    }

    const cycleIndex = Math.floor(elapsedMs / this._cycleDurationMs);
    const cycleOffsetMs = elapsedMs % this._cycleDurationMs;

    let phaseIndex = this._phases.length - 1;
    for (let i = 0; i < this._phases.length; i += 1) {
      if (cycleOffsetMs >= this._phases[i].startMs && cycleOffsetMs < this._phases[i].endMs) {
        phaseIndex = i;
        break;
      }
    }

    const phase = this._phases[phaseIndex];
    const phaseProgress = Math.min(
      1,
      Math.max(0, (cycleOffsetMs - phase.startMs) / phase.durationMs)
    );
    const easedProgress = easeInOutSine(phaseProgress);
    const scale = phase.startScale + (phase.endScale - phase.startScale) * easedProgress;

    const monotonicPhaseIndex = cycleIndex * this._phases.length + phaseIndex;
    if (monotonicPhaseIndex !== this._lastMonotonicPhaseIndex) {
      const isFirst = this._lastMonotonicPhaseIndex === -1;
      this._lastMonotonicPhaseIndex = monotonicPhaseIndex;
      if (typeof this._callbacks.onPhaseChange === 'function') {
        this._callbacks.onPhaseChange({
          phase,
          phaseIndex,
          cycleIndex,
          isFirst,
        });
      }
    }

    if (typeof this._callbacks.onTick === 'function') {
      this._callbacks.onTick({
        phase,
        phaseIndex,
        phaseProgress,
        easedProgress,
        scale,
        elapsedSec: elapsedMs / 1000,
        remainingSec: remainingMs / 1000,
      });
    }

    if (this._running) {
      this._rafId = this._raf(() => this._step(this._now()));
    }
  }
}
