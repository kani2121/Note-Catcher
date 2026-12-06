import { STAGE_HEIGHT, STAGE_WIDTH } from './player.js';
import {
  applyCollectedNoteEffect,
  applySlowMotionToEntity,
} from './powerups.js';
import {
  resetCombo,
  subtractScore,
  updateCombo,
} from './scoring.js';

export const DEFAULT_NOTE_SPAWN_INTERVAL = 0.95;

export const SPECIAL_NOTE_PROBABILITIES = Object.freeze({
  normal: 0.7,
  bonus: 0.08,
  'slow-motion': 0.09,
  shield: 0.08,
  mystery: 0.05,
});

export const SPECIAL_NOTE_TYPES = Object.freeze([
  'bonus',
  'slow-motion',
  'shield',
  'mystery',
]);

export const NOTE_CONFIGS = Object.freeze({
  normal: Object.freeze({
    type: 'normal',
    effectType: 'none',
    points: 10,
    width: 34,
    height: 38,
    speed: 195,
    color: '#38f2e5',
    accentColor: '#7c3aed',
    symbol: '\u266A',
    isCollectible: true,
  }),
  golden: Object.freeze({
    type: 'golden',
    effectType: 'none',
    points: 25,
    width: 38,
    height: 40,
    speed: 245,
    color: '#ffd166',
    accentColor: '#f59e0b',
    symbol: '\u266B',
    isCollectible: true,
  }),
  bonus: Object.freeze({
    type: 'bonus',
    effectType: 'bonus',
    points: 50,
    width: 40,
    height: 42,
    speed: 245,
    color: '#ffd166',
    accentColor: '#f59e0b',
    symbol: '\u2605',
    isCollectible: true,
  }),
  'slow-motion': Object.freeze({
    type: 'slow-motion',
    effectType: 'slow-motion',
    points: 10,
    width: 38,
    height: 38,
    speed: 200,
    color: '#38bdf8',
    accentColor: '#0284c7',
    symbol: '\u23F1',
    isCollectible: true,
  }),
  shield: Object.freeze({
    type: 'shield',
    effectType: 'shield',
    points: 10,
    width: 38,
    height: 40,
    speed: 200,
    color: '#34d399',
    accentColor: '#059669',
    symbol: '\u26E8',
    isCollectible: true,
  }),
  mystery: Object.freeze({
    type: 'mystery',
    effectType: 'mystery',
    points: 0,
    width: 40,
    height: 40,
    speed: 225,
    color: '#c084fc',
    accentColor: '#7e22ce',
    symbol: '?',
    isCollectible: true,
  }),
  red: Object.freeze({
    type: 'red',
    effectType: 'hazard',
    points: -5,
    width: 34,
    height: 38,
    speed: 220,
    color: '#ff4d6d',
    accentColor: '#9f1239',
    symbol: '\u266F',
    isCollectible: false,
  }),
});

let nextNoteId = 1;

/**
 * Validates that a spawn probability table contains valid non-negative numbers summing to 1.
 *
 * @param {Record<string, number>} probabilities
 * @returns {boolean}
 */
export function validateSpawnProbabilities(probabilities) {
  if (!probabilities || typeof probabilities !== 'object') {
    return false;
  }

  let total = 0;
  for (const value of Object.values(probabilities)) {
    if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
      return false;
    }
    total += value;
  }

  return Math.abs(total - 1) < 0.0001;
}

/**
 * Picks one of the five collectible note types using configurable probabilities.
 *
 * @param {() => number} [randomFn=Math.random]
 * @param {Record<string, number>} [probabilities=SPECIAL_NOTE_PROBABILITIES]
 * @returns {string}
 */
export function pickSpecialCollectibleType(
  randomFn = Math.random,
  probabilities = SPECIAL_NOTE_PROBABILITIES
) {
  const roll = Math.max(0, Math.min(0.999999, Number(randomFn()) || 0));
  let cumulative = 0;

  for (const [type, weight] of Object.entries(probabilities)) {
    cumulative += weight;
    if (roll < cumulative) {
      return type;
    }
  }

  return 'normal';
}

/**
 * Picks a musical note type for general Phase 4 spawning.
 *
 * @param {() => number} [randomFn=Math.random]
 * @returns {'normal'|'golden'|'red'}
 */
export function pickRandomNoteType(randomFn = Math.random) {
  const roll = randomFn();
  if (roll < 0.65) {
    return 'normal';
  }
  if (roll < 0.8) {
    return 'golden';
  }
  return 'red';
}

/**
 * Creates a single falling musical note clamped inside horizontal Canvas bounds.
 *
 * @param {object} [options]
 * @returns {object}
 */
export function createNote(options = {}) {
  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;
  const requestedType = options.type || pickRandomNoteType(randomFn);
  const config = NOTE_CONFIGS[requestedType] || NOTE_CONFIGS.normal;

  const width = options.width ?? config.width;
  const height = options.height ?? config.height;
  const stageWidth = options.stageWidth ?? STAGE_WIDTH;
  const maxX = Math.max(0, stageWidth - width);

  const rawX =
    typeof options.x === 'number' ? options.x : randomFn() * maxX;
  const x = Math.min(maxX, Math.max(0, rawX));
  const y = typeof options.y === 'number' ? options.y : 0;
  const speed = options.speed ?? config.speed;

  return {
    id: nextNoteId++,
    type: config.type,
    effectType: config.effectType,
    pitch: options.pitch ?? null,
    lane: typeof options.lane === 'number' ? options.lane : null,
    path: options.path ?? null,
    x,
    y,
    width,
    height,
    radius: Math.round(Math.max(width, height) / 2),
    speed,
    baseSpeed: speed,
    points: options.points ?? config.points,
    color: options.color ?? config.color,
    accentColor: options.accentColor ?? config.accentColor,
    symbol: options.symbol ?? config.symbol,
    isCollectible: options.isCollectible ?? config.isCollectible,
    collected: false,
    active: true,
  };
}

/**
 * Removes collected or inactive notes from state.activeNotes cleanly.
 *
 * @param {object} state
 * @returns {Array<object>}
 */
export function cleanupInactiveNotes(state) {
  if (!state || !Array.isArray(state.activeNotes)) {
    return [];
  }

  state.activeNotes = state.activeNotes.filter(
    (note) => note && note.active && !note.collected
  );
  return state.activeNotes;
}

/**
 * Spawns a note into state.activeNotes when the game is in the 'playing' state.
 *
 * @param {object} state
 * @param {object} [options]
 * @returns {object|null}
 */
export function spawnNote(state, options = {}) {
  if (!state || state.status !== 'playing' || !Array.isArray(state.activeNotes)) {
    return null;
  }

  const note = createNote(options);
  if (state.slowMotionActive) {
    applySlowMotionToEntity(note, state.slowMotionFactor || 0.5);
  }
  state.activeNotes.push(note);
  return note;
}

/**
 * Standard rectangular Axis-Aligned Bounding Box (AABB) collision check.
 *
 * @param {object} rectA
 * @param {object} rectB
 * @returns {boolean}
 */
export function checkRectCollision(rectA, rectB) {
  if (!rectA || !rectB) {
    return false;
  }

  return (
    rectA.x < rectB.x + rectB.width &&
    rectA.x + rectA.width > rectB.x &&
    rectA.y < rectB.y + rectB.height &&
    rectA.y + rectA.height > rectB.y
  );
}

/**
 * Applies collection effects for a note once, preventing duplicate scoring.
 *
 * @param {object} state
 * @param {object} note
 * @param {() => number} [randomFn=Math.random]
 * @returns {boolean} True if collected on this call, false if already collected or invalid.
 */
export function collectNote(state, note, randomFn = Math.random) {
  if (!state || !note || note.collected || !note.active) {
    return false;
  }

  note.collected = true;
  note.active = false;

  if (note.isCollectible) {
    state.caughtNotes += 1;
    updateCombo(state);
    applyCollectedNoteEffect(state, note, randomFn);
  } else {
    resetCombo(state);
    subtractScore(state, Math.abs(note.points));
  }

  cleanupInactiveNotes(state);
  return true;
}

/**
 * Advances falling notes, checks catcher collisions, tracks missed collectible notes,
 * updates the play timer, and removes collected or off-screen notes.
 *
 * @param {object} state
 * @param {number} dt - Frame delta time in seconds.
 * @param {number} [stageHeight=STAGE_HEIGHT]
 * @returns {Array<object>} Remaining active notes.
 */
export function updateNotes(state, dt = 0, stageHeight = STAGE_HEIGHT) {
  if (!state || state.status !== 'playing' || !Array.isArray(state.activeNotes)) {
    return state?.activeNotes || [];
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  state.timer += safeDt;

  const catcher = state.player?.catcher;
  const remainingNotes = [];

  for (const note of state.activeNotes) {
    if (!note || note.collected || !note.active) {
      continue;
    }

    note.y += note.speed * safeDt;

    if (catcher && checkRectCollision(catcher, note)) {
      note.collected = true;
      note.active = false;
      if (note.isCollectible) {
        state.caughtNotes += 1;
        updateCombo(state);
        applyCollectedNoteEffect(state, note);
      } else {
        resetCombo(state);
        subtractScore(state, Math.abs(note.points));
      }
      continue;
    }

    if (note.y >= stageHeight) {
      note.active = false;
      if (note.isCollectible) {
        state.missedNotes += 1;
        resetCombo(state);
      }
      continue;
    }

    remainingNotes.push(note);
  }

  state.activeNotes = remainingNotes;
  return state.activeNotes;
}
