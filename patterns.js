/**
 * Static breathing pattern catalog and duration presets.
 * Zero external dependencies; pure immutable configuration.
 */

export const PATTERNS = Object.freeze([
  Object.freeze({
    id: 'box',
    name: 'Box Breathing',
    description: '4 · 4 · 4 · 4',
    purpose: 'Steady focus and calm',
    airway: 'Nose in · Nose out',
    guidance:
      'Inhale smoothly through your nose into your belly, hold with relaxed shoulders, and exhale evenly through your nose. Keep both holds gentle without tensing your throat.',
    phases: Object.freeze([
      Object.freeze({ label: 'Inhale', durationSec: 4, startScale: 0.45, endScale: 1.0 }),
      Object.freeze({ label: 'Hold', durationSec: 4, startScale: 1.0, endScale: 1.0 }),
      Object.freeze({ label: 'Exhale', durationSec: 4, startScale: 1.0, endScale: 0.45 }),
      Object.freeze({ label: 'Hold', durationSec: 4, startScale: 0.45, endScale: 0.45 }),
    ]),
  }),
  Object.freeze({
    id: 'extended-exhale',
    name: 'Extended Exhale',
    description: '4 · 6',
    purpose: 'Downshift stress and unwind',
    airway: 'Nose in · Nose or soft mouth out',
    guidance:
      'Inhale quietly through your nose, then let the exhale flow out slower through your nose or softly parted lips. A longer exhale signals your nervous system to slow down.',
    phases: Object.freeze([
      Object.freeze({ label: 'Inhale', durationSec: 4, startScale: 0.45, endScale: 1.0 }),
      Object.freeze({ label: 'Exhale', durationSec: 6, startScale: 1.0, endScale: 0.45 }),
    ]),
  }),
  Object.freeze({
    id: '4-7-8',
    name: '4-7-8 Calm',
    description: '4 · 7 · 8',
    purpose: 'Deep relaxation and sleep',
    airway: 'Nose in · Pursed mouth out',
    guidance:
      'Rest the tip of your tongue behind your upper front teeth. Inhale silently through your nose, hold gently, and exhale with a soft, steady whoosh through pursed lips.',
    phases: Object.freeze([
      Object.freeze({ label: 'Inhale', durationSec: 4, startScale: 0.45, endScale: 1.0 }),
      Object.freeze({ label: 'Hold', durationSec: 7, startScale: 1.0, endScale: 1.0 }),
      Object.freeze({ label: 'Exhale', durationSec: 8, startScale: 1.0, endScale: 0.45 }),
    ]),
  }),
  Object.freeze({
    id: 'physiological-sigh',
    name: 'Physiological Sigh',
    description: '2 · 1 · 6',
    purpose: 'Fast relief from acute stress',
    airway: 'Double nose in · Long mouth out',
    guidance:
      'Take one deep inhale through your nose, then immediately sneak a short second top-up inhale through your nose to fully expand the lungs. Exhale slowly and completely through your mouth.',
    phases: Object.freeze([
      Object.freeze({ label: 'Inhale', durationSec: 2, startScale: 0.45, endScale: 0.82 }),
      Object.freeze({ label: 'Top-up', durationSec: 1, startScale: 0.82, endScale: 1.0 }),
      Object.freeze({ label: 'Exhale', durationSec: 6, startScale: 1.0, endScale: 0.45 }),
    ]),
  }),
]);

export const DURATIONS = Object.freeze([
  Object.freeze({ label: '1m', seconds: 60 }),
  Object.freeze({ label: '3m', seconds: 180 }),
  Object.freeze({ label: '5m', seconds: 300 }),
  Object.freeze({ label: '10m', seconds: 600 }),
]);

export const DEFAULT_PATTERN_ID = 'box';
export const DEFAULT_DURATION_SEC = 180;

/**
 * Look up a pattern by its id, falling back to the first pattern.
 * @param {string} id
 */
export function getPatternById(id) {
  return PATTERNS.find((pattern) => pattern.id === id) || PATTERNS[0];
}
