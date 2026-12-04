/**
 * Synthesized Web Audio API chimes for phase transitions and session completion.
 * Zero external audio files; designed for gesture-bound iOS Safari unlock.
 */

const PHASE_FREQUENCIES = Object.freeze({
  Inhale: 396,
  'Top-up': 440,
  Hold: 330,
  Exhale: 264,
});

export class SessionAudio {
  constructor() {
    this._enabled = true;
    this._ctx = null;
  }

  get enabled() {
    return this._enabled;
  }

  setEnabled(value) {
    this._enabled = Boolean(value);
  }

  toggle() {
    this._enabled = !this._enabled;
    return this._enabled;
  }

  /**
   * Must be called synchronously inside a user gesture handler (e.g. Start click)
   * so iOS Safari unlocks the Web Audio pipeline.
   */
  unlock() {
    if (!this._enabled) {
      return false;
    }

    try {
      const AudioCtx =
        typeof globalThis !== 'undefined'
          ? globalThis.AudioContext || globalThis.webkitAudioContext
          : null;
      if (!AudioCtx) {
        return false;
      }

      if (!this._ctx) {
        this._ctx = new AudioCtx();
      }

      if (this._ctx.state === 'suspended' && typeof this._ctx.resume === 'function') {
        this._ctx.resume().catch(() => {});
      }

      // Schedule a 1-sample silent buffer to reliably unlock WebKit audio on iOS
      if (typeof this._ctx.createBuffer === 'function' && typeof this._ctx.createBufferSource === 'function') {
        const buffer = this._ctx.createBuffer(1, 1, this._ctx.sampleRate || 44100);
        const source = this._ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this._ctx.destination);
        source.start(0);
      }

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Play a soft, warm bell tone for a breathing phase transition.
   * @param {string} label Phase label ('Inhale', 'Top-up', 'Hold', 'Exhale')
   */
  playPhaseCue(label) {
    if (!this._enabled || !this._ctx) {
      return;
    }

    const frequency = PHASE_FREQUENCIES[label] || 330;
    const isSoftHold = label === 'Hold';
    const peakGain = isSoftHold ? 0.065 : 0.1;
    const decaySec = isSoftHold ? 0.95 : 1.25;

    this._playBellTone(frequency, 0, peakGain, decaySec);
  }

  /**
   * Play a gentle two-note harmonic chime upon session completion.
   */
  playCompletion() {
    if (!this._enabled || !this._ctx) {
      return;
    }

    this._playBellTone(264, 0, 0.1, 1.75);
    this._playBellTone(396, 0.18, 0.11, 1.9);
  }

  /**
   * Synthesize a warm bell tone using a fundamental sine wave plus a soft
   * 2x overtone with a click-free linear attack and exponential decay.
   * @param {number} frequency
   * @param {number} delaySec
   * @param {number} peakGain
   * @param {number} decaySec
   */
  _playBellTone(frequency, delaySec, peakGain, decaySec) {
    try {
      const ctx = this._ctx;
      if (!ctx) {
        return;
      }

      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }

      const startTime = ctx.currentTime + delaySec;
      const attackSec = 0.015;
      const stopTime = startTime + attackSec + decaySec + 0.05;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, startTime);
      masterGain.gain.linearRampToValueAtTime(peakGain, startTime + attackSec);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + attackSec + decaySec);
      masterGain.connect(ctx.destination);

      // Fundamental sine oscillator
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(frequency, startTime);
      osc1.connect(masterGain);
      osc1.start(startTime);
      osc1.stop(stopTime);

      // Soft 2x harmonic overtone for warmth
      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.22, startTime);
      overtoneGain.connect(masterGain);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(frequency * 2, startTime);
      osc2.connect(overtoneGain);
      osc2.start(startTime);
      osc2.stop(stopTime);
    } catch {
      // Fail silently so audio issues never interrupt a session
    }
  }
}
