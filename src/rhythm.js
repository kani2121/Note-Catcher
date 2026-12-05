/**
 * Reusable Rhythm & Musical Timing System for NOTE CATCHER (Phase 12).
 * Uses Web Audio API time when available, with safe timer fallback so
 * missing or delayed audio never affects gameplay stability.
 */

export const MIN_BPM = 40;
export const MAX_BPM = 220;

export const PITCH_FREQUENCIES = Object.freeze({
  C: 261.63,
  D: 293.66,
  E: 329.63,
  F: 349.23,
  G: 392.0,
  A: 440.0,
  B: 493.88,
});

export const LEVEL_RHYTHM_CONFIGS = Object.freeze({
  1: Object.freeze({
    level: 1,
    name: 'Melody Garden',
    bpm: 92,
    beatInterval: Number((60 / 92).toFixed(6)),
    beatsPerMeasure: 4,
    subdivision: 2,
    atmosphere: 'calm-cheerful',
  }),
  2: Object.freeze({
    level: 2,
    name: 'Neon Beat City',
    bpm: 128,
    beatInterval: Number((60 / 128).toFixed(6)),
    beatsPerMeasure: 4,
    subdivision: 4,
    atmosphere: 'electronic-energetic',
  }),
  3: Object.freeze({
    level: 3,
    name: 'Echo Forest',
    bpm: 84,
    beatInterval: Number((60 / 84).toFixed(6)),
    beatsPerMeasure: 4,
    subdivision: 2,
    atmosphere: 'mysterious-atmospheric',
  }),
  4: Object.freeze({
    level: 4,
    name: 'Cosmic Rhythm',
    bpm: 108,
    beatInterval: Number((60 / 108).toFixed(6)),
    beatsPerMeasure: 4,
    subdivision: 2,
    atmosphere: 'futuristic-expansive',
  }),
  5: Object.freeze({
    level: 5,
    name: 'The Final Symphony',
    bpm: 120,
    beatInterval: Number((60 / 120).toFixed(6)),
    beatsPerMeasure: 4,
    subdivision: 4,
    atmosphere: 'grand-orchestral',
  }),
});

/**
 * Clamps BPM within a safe musical range.
 *
 * @param {number} bpm
 * @returns {number}
 */
export function clampBpm(bpm) {
  const numeric = Number(bpm);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 100;
  }
  return Math.max(MIN_BPM, Math.min(MAX_BPM, numeric));
}

/**
 * Computes the duration of a single beat in seconds from BPM.
 *
 * @param {number} bpm
 * @returns {number}
 */
export function calculateBeatInterval(bpm) {
  return 60 / clampBpm(bpm);
}

/**
 * Returns level-specific rhythm configuration for Levels 1-5.
 *
 * @param {number} [levelNumber=1]
 * @returns {object}
 */
export function getLevelRhythmConfig(levelNumber = 1) {
  return LEVEL_RHYTHM_CONFIGS[levelNumber] || LEVEL_RHYTHM_CONFIGS[1];
}

/**
 * Computes deterministic beat index, bar beat, phase (0..1), and on-beat status
 * from an audio clock timestamp.
 *
 * @param {number} elapsedSeconds
 * @param {number} bpm
 * @param {number} [beatsPerMeasure=4]
 * @param {number} [beatWindowRatio=0.18]
 * @returns {{ beatIndex: number, beatInMeasure: number, beatPhase: number, beatInterval: number, isOnBeat: boolean }}
 */
export function computeBeatFromTime(
  elapsedSeconds,
  bpm,
  beatsPerMeasure = 4,
  beatWindowRatio = 0.18
) {
  const safeTime = Math.max(0, Number(elapsedSeconds) || 0);
  const beatInterval = calculateBeatInterval(bpm);
  const rawBeats = safeTime / beatInterval;
  const beatIndex = Math.floor(rawBeats + 1e-9);
  const beatPhase = Math.max(0, Math.min(1, rawBeats - beatIndex));
  const beatInMeasure = (beatIndex % beatsPerMeasure) + 1;
  const isOnBeat = beatPhase <= beatWindowRatio || beatPhase >= 1 - beatWindowRatio;

  return {
    beatIndex,
    beatInMeasure,
    beatPhase,
    beatInterval,
    isOnBeat,
  };
}

/**
 * Updates rhythm state cleanly on each frame using Web Audio time when present,
 * or safe state timer fallback when audio is disabled/unavailable.
 *
 * @param {object} state
 * @param {number|null} [clockSeconds=null]
 * @param {number} [dt=0]
 * @returns {{ beatAdvanced: boolean, currentBeat: number, beatPhase: number, isOnBeat: boolean }}
 */
export function updateRhythmTracker(state, clockSeconds = null, dt = 0) {
  if (!state || typeof state !== 'object') {
    return { beatAdvanced: false, currentBeat: 0, beatPhase: 0, isOnBeat: false };
  }

  const config = getLevelRhythmConfig(state.currentLevel || 1);
  const bpm = state.currentBPM || config.bpm;
  state.currentBPM = bpm;

  const effectiveTime =
    typeof clockSeconds === 'number' && Number.isFinite(clockSeconds) && clockSeconds >= 0
      ? clockSeconds
      : Math.max(0, Number(state.timer) || 0);

  const metrics = computeBeatFromTime(effectiveTime, bpm, config.beatsPerMeasure);
  const previousBeat = state.currentBeat || 0;
  const beatAdvanced = metrics.beatIndex > previousBeat;

  state.currentBeat = metrics.beatIndex;
  state.beatPhase = metrics.beatPhase;

  if (beatAdvanced) {
    state.beatPulse = 1;
  } else {
    const safeDt = Math.max(0, Number(dt) || 0);
    state.beatPulse = Math.max(0, (state.beatPulse || 0) - safeDt * 3.4);
  }

  return {
    beatAdvanced,
    currentBeat: state.currentBeat,
    beatPhase: state.beatPhase,
    isOnBeat: metrics.isOnBeat,
  };
}
