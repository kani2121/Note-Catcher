import { tryConsumeShield } from './powerups.js';
import { resetCombo, subtractScore } from './scoring.js';
import { checkAchievements } from './achievements.js';

/**
 * Centralized Player Health, Mistake Tracking, Restoration & Game-Over Manager (Phase 14).
 */

export const DEFAULT_MAX_HEALTH = 3;

export const DIFFICULTY_HEALTH_SETTINGS = Object.freeze({
  easy: Object.freeze({
    maxHealth: 5,
    startingHealth: 5,
    missGraceThreshold: 2,
    allowRoundRestore: true,
    restoreAmount: 1,
  }),
  normal: Object.freeze({
    maxHealth: 3,
    startingHealth: 3,
    missGraceThreshold: 1,
    allowRoundRestore: true,
    restoreAmount: 1,
  }),
  hard: Object.freeze({
    maxHealth: 2,
    startingHealth: 2,
    missGraceThreshold: 1,
    allowRoundRestore: false,
    restoreAmount: 0,
  }),
});

export const LEVEL_HEALTH_CONFIGS = Object.freeze({
  1: Object.freeze({ level: 1, allowRestore: true }),
  2: Object.freeze({ level: 2, allowRestore: true }),
  3: Object.freeze({ level: 3, allowRestore: false }), // Pure memory puzzle: round restore disabled
  4: Object.freeze({ level: 4, allowRestore: true }),
  5: Object.freeze({ level: 5, allowRestore: true }),
});

/**
 * Returns combined difficulty + level health configuration safely.
 *
 * @param {string} [difficultyId='normal']
 * @param {number} [levelNumber=1]
 * @returns {object}
 */
export function getHealthConfig(difficultyId = 'normal', levelNumber = 1) {
  const diffKey = typeof difficultyId === 'string' ? difficultyId.toLowerCase() : 'normal';
  const base = DIFFICULTY_HEALTH_SETTINGS[diffKey] || DIFFICULTY_HEALTH_SETTINGS.normal;
  const levelCfg = LEVEL_HEALTH_CONFIGS[levelNumber] || LEVEL_HEALTH_CONFIGS[1];

  return {
    maxHealth: base.maxHealth,
    startingHealth: base.startingHealth,
    missGraceThreshold: base.missGraceThreshold,
    allowRoundRestore: Boolean(base.allowRoundRestore && levelCfg.allowRestore),
    restoreAmount: base.allowRoundRestore && levelCfg.allowRestore ? base.restoreAmount : 0,
  };
}

/**
 * Safely reads remaining health clamped at zero or above.
 *
 * @param {object} state
 * @returns {number}
 */
export function getRemainingHealth(state) {
  return Math.max(0, Number(state?.currentHealth) || 0);
}

/**
 * Updates low-health warning state consistently based on remaining health.
 *
 * @param {object} state
 */
function syncHealthWarnings(state) {
  const remaining = getRemainingHealth(state);
  state.currentHealth = remaining;
  state.lives = remaining;
  state.lowHealthWarning = remaining > 0 && remaining <= 1;
}

/**
 * Resets health, mistake counters, warnings, and game-over state for a level or game start.
 * Never clears persistent achievements or high scores.
 *
 * @param {object} state
 * @param {string|null} [difficultyId=null]
 * @param {number|null} [levelNumber=null]
 * @returns {object}
 */
export function resetHealth(state, difficultyId = null, levelNumber = null) {
  if (!state || typeof state !== 'object') {
    return state;
  }

  const diff = difficultyId || state.selectedDifficulty || 'normal';
  const level = levelNumber || state.currentLevel || 1;
  const cfg = getHealthConfig(diff, level);

  state.maxHealth = cfg.maxHealth;
  state.currentHealth = cfg.startingHealth;
  state.lives = cfg.startingHealth;
  state.totalMistakes = 0;
  state.currentRoundMistakes = 0;
  state.currentLevelMistakes = 0;
  state.incorrectActions = 0;
  state.shieldProtectedMistakes = 0;
  state.isGameOver = false;
  state.missGraceCounter = 0;
  state.restoredRoundKeys = [];
  state.lastMistakeEventKey = '';
  syncHealthWarnings(state);

  return state;
}

/**
 * Evaluates whether the player has reached a game-over condition (0 HP or max mistakes exceeded).
 *
 * @param {object} state
 * @returns {boolean}
 */
export function checkGameOver(state) {
  if (!state || typeof state !== 'object') {
    return false;
  }

  const outOfHealth = getRemainingHealth(state) <= 0;
  const limit = Number(state.maxMistakes) || 0;
  const reachedMistakeLimit =
    limit > 0 &&
    ((state.totalMistakes || 0) >= limit ||
      (state.incorrectCatches || 0) >= limit ||
      (state.incorrectSelections || 0) >= limit);

  const gameOver = Boolean(outOfHealth || reachedMistakeLimit);
  state.isGameOver = gameOver;
  return gameOver;
}

/**
 * Cleanly transitions the active game state into failed / game-over state.
 *
 * @param {object} state
 * @param {string} [reason='Out of health!']
 * @returns {object}
 */
export function triggerGameOver(state, reason = 'Out of health!') {
  if (!state || typeof state !== 'object') {
    return state;
  }

  if (state.status === 'level-failed' && state.isGameOver) {
    return state;
  }

  state.status = 'level-failed';
  state.isGameOver = true;
  state.lowHealthWarning = false;
  state.failReason = reason;
  state.activeNotes = [];
  state.memoryPreviewActive = false;
  state.memoryInputActive = false;
  state.gravityShiftActive = false;
  state.gravityDirection = 'normal';
  if (state.player) {
    state.player.direction = 'idle';
  }
  return state;
}

/**
 * Reduces player health safely, preventing negative health values.
 *
 * @param {object} state
 * @param {number} [amount=1]
 * @returns {{ currentHealth: number, maxHealth: number, lowHealthWarning: boolean, isGameOver: boolean }}
 */
export function reduceHealth(state, amount = 1) {
  if (!state || typeof state !== 'object') {
    return { currentHealth: 0, maxHealth: DEFAULT_MAX_HEALTH, lowHealthWarning: false, isGameOver: true };
  }

  const drop = Math.max(0, Number(amount) || 0);
  state.currentHealth = Math.max(0, getRemainingHealth(state) - drop);
  syncHealthWarnings(state);
  const gameOver = checkGameOver(state);

  return {
    currentHealth: state.currentHealth,
    maxHealth: state.maxHealth || DEFAULT_MAX_HEALTH,
    lowHealthWarning: state.lowHealthWarning,
    isGameOver: gameOver,
  };
}

/**
 * Restores health up to maxHealth when permitted by difficulty & level configuration,
 * guarding against duplicate restoration for the same reward/milestone key.
 *
 * @param {object} state
 * @param {number} [amount=1]
 * @param {string|null} [sourceKey=null]
 * @param {boolean} [force=false]
 * @returns {{ restored: boolean, amountRestored: number, currentHealth: number, maxHealth: number }}
 */
export function restoreHealth(state, amount = 1, sourceKey = null, force = false) {
  if (!state || typeof state !== 'object') {
    return { restored: false, amountRestored: 0, currentHealth: 0, maxHealth: DEFAULT_MAX_HEALTH };
  }

  const cfg = getHealthConfig(state.selectedDifficulty || 'normal', state.currentLevel || 1);
  if (!force && !cfg.allowRoundRestore) {
    return {
      restored: false,
      amountRestored: 0,
      currentHealth: getRemainingHealth(state),
      maxHealth: state.maxHealth || cfg.maxHealth,
    };
  }

  if (sourceKey) {
    if (!Array.isArray(state.restoredRoundKeys)) {
      state.restoredRoundKeys = [];
    }
    if (state.restoredRoundKeys.includes(sourceKey)) {
      return {
        restored: false,
        amountRestored: 0,
        currentHealth: getRemainingHealth(state),
        maxHealth: state.maxHealth || cfg.maxHealth,
      };
    }
  }

  const maxHp = Math.max(1, state.maxHealth || cfg.maxHealth);
  const before = getRemainingHealth(state);
  if (before >= maxHp) {
    if (sourceKey) {
      state.restoredRoundKeys.push(sourceKey);
    }
    return {
      restored: false,
      amountRestored: 0,
      currentHealth: before,
      maxHealth: maxHp,
    };
  }

  const gain = Math.max(0, Number(amount) || 0);
  const next = Math.min(maxHp, before + gain);
  state.currentHealth = next;
  syncHealthWarnings(state);
  if (sourceKey) {
    state.restoredRoundKeys.push(sourceKey);
  }

  return {
    restored: next > before,
    amountRestored: next - before,
    currentHealth: next,
    maxHealth: maxHp,
  };
}

/**
 * Registers an eligible gameplay mistake centrally across all five levels:
 * - Prevents duplicate handling for the same eventId
 * - Applies Shield protection cleanly without reducing health or breaking combo
 * - Tracks total/round/level mistakes, missed notes, and incorrect actions
 * - Scales missed-note grace on Easy vs Normal/Hard
 * - Triggers Game Over cleanly when health drops to 0 or mistake limit is reached
 *
 * @param {object} state
 * @param {object} [options={}]
 * @returns {object} Outcome summary
 */
export function registerMistake(state, options = {}) {
  if (!state || typeof state !== 'object') {
    return {
      ignoredDuplicate: false,
      protectedByShield: false,
      healthLost: 0,
      currentHealth: 0,
      lowHealthWarning: false,
      gameOver: false,
    };
  }

  const {
    kind = 'incorrect-action',
    reason = 'Mistake occurred!',
    eventId = null,
    scorePenalty = 5,
    bypassShield = false,
  } = options;

  if (eventId && state.lastMistakeEventKey === eventId) {
    return {
      ignoredDuplicate: true,
      protectedByShield: false,
      healthLost: 0,
      currentHealth: getRemainingHealth(state),
      lowHealthWarning: Boolean(state.lowHealthWarning),
      gameOver: Boolean(state.isGameOver),
    };
  }

  if (eventId) {
    state.lastMistakeEventKey = eventId;
  }

  const isMiss = kind === 'missed-note';

  if (!bypassShield && !isMiss && tryConsumeShield(state, reason)) {
    state.shieldProtectedMistakes = (state.shieldProtectedMistakes || 0) + 1;
    checkAchievements(state);
    return {
      ignoredDuplicate: false,
      protectedByShield: true,
      healthLost: 0,
      currentHealth: getRemainingHealth(state),
      lowHealthWarning: Boolean(state.lowHealthWarning),
      gameOver: false,
    };
  }

  let healthLost = 0;

  if (isMiss) {
    state.missedNotes = (state.missedNotes || 0) + 1;
    state.missGraceCounter = (state.missGraceCounter || 0) + 1;
    resetCombo(state);

    const cfg = getHealthConfig(state.selectedDifficulty || 'normal', state.currentLevel || 1);
    const threshold = Math.max(1, cfg.missGraceThreshold || 1);
    if (state.missGraceCounter % threshold === 0) {
      state.totalMistakes = (state.totalMistakes || 0) + 1;
      state.currentRoundMistakes = (state.currentRoundMistakes || 0) + 1;
      state.currentLevelMistakes = (state.currentLevelMistakes || 0) + 1;
      const before = getRemainingHealth(state);
      reduceHealth(state, 1);
      healthLost = Math.max(0, before - state.currentHealth);
    }
  } else {
    state.incorrectActions = (state.incorrectActions || 0) + 1;
    state.totalMistakes = (state.totalMistakes || 0) + 1;
    state.currentRoundMistakes = (state.currentRoundMistakes || 0) + 1;
    state.currentLevelMistakes = (state.currentLevelMistakes || 0) + 1;
    resetCombo(state);
    if (scorePenalty > 0) {
      subtractScore(state, scorePenalty);
    }
    const before = getRemainingHealth(state);
    reduceHealth(state, 1);
    healthLost = Math.max(0, before - state.currentHealth);
  }

  const gameOver = checkGameOver(state);
  if (gameOver) {
    const finalReason =
      getRemainingHealth(state) <= 0
        ? reason || 'You ran out of health!'
        : reason || 'Too many mistakes!';
    triggerGameOver(state, finalReason);
  }

  return {
    ignoredDuplicate: false,
    protectedByShield: false,
    healthLost,
    currentHealth: getRemainingHealth(state),
    lowHealthWarning: Boolean(state.lowHealthWarning),
    gameOver,
  };
}
