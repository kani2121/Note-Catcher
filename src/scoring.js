import { checkAchievements } from './achievements.js';
import { saveProgress, syncUnlockedLevels } from './levels.js';

/**
 * Centralized Scoring, Combo, Rating, Reward & High-Score Manager for NOTE CATCHER (Phase 13).
 */

export const HIGH_SCORES_STORAGE_KEY = 'note_catcher_high_scores_v1';

export const LEVEL_NAMES = Object.freeze({
  1: 'Melody Garden',
  2: 'Neon Beat City',
  3: 'Echo Forest',
  4: 'Cosmic Rhythm',
  5: 'The Final Symphony',
});

export const COMBO_THRESHOLDS = Object.freeze([
  Object.freeze({ minCombo: 20, multiplier: 4, label: 'x4 MAX COMBO!' }),
  Object.freeze({ minCombo: 10, multiplier: 3, label: 'x3 GREAT COMBO!' }),
  Object.freeze({ minCombo: 5, multiplier: 2, label: 'x2 COMBO!' }),
  Object.freeze({ minCombo: 0, multiplier: 1, label: 'x1' }),
]);

export const PERFORMANCE_RATINGS = Object.freeze({
  S: Object.freeze({ grade: 'S', minAccuracy: 95, label: 'Excellent Performance!' }),
  A: Object.freeze({ grade: 'A', minAccuracy: 85, label: 'Great Performance!' }),
  B: Object.freeze({ grade: 'B', minAccuracy: 70, label: 'Good Performance!' }),
  C: Object.freeze({ grade: 'C', minAccuracy: 0, label: 'Level Completed!' }),
});

export const DIFFICULTY_REWARD_MULTIPLIERS = Object.freeze({
  easy: 0.85,
  normal: 1.0,
  hard: 1.25,
});

/**
 * Creates a fresh default high-scores record structure.
 *
 * @returns {object}
 */
export function createDefaultHighScores() {
  return {
    overallBest: 0,
    byLevel: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    byDifficulty: { easy: 0, normal: 0, hard: 0 },
    highestCombo: 0,
    bestAccuracy: 0,
  };
}

function resolveStorage(explicitStorage = null) {
  if (explicitStorage) {
    return explicitStorage;
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Safely loads persisted high scores from storage, returning clean defaults if unavailable/corrupt.
 *
 * @param {Storage|null} [explicitStorage=null]
 * @returns {object}
 */
export function loadHighScores(explicitStorage = null) {
  const defaults = createDefaultHighScores();
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.getItem !== 'function') {
    return defaults;
  }

  try {
    const raw = storage.getItem(HIGH_SCORES_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return defaults;
    }

    const toNonNeg = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : 0);

    return {
      overallBest: toNonNeg(parsed.overallBest),
      byLevel: {
        1: toNonNeg(parsed.byLevel?.[1]),
        2: toNonNeg(parsed.byLevel?.[2]),
        3: toNonNeg(parsed.byLevel?.[3]),
        4: toNonNeg(parsed.byLevel?.[4]),
        5: toNonNeg(parsed.byLevel?.[5]),
      },
      byDifficulty: {
        easy: toNonNeg(parsed.byDifficulty?.easy),
        normal: toNonNeg(parsed.byDifficulty?.normal),
        hard: toNonNeg(parsed.byDifficulty?.hard),
      },
      highestCombo: toNonNeg(parsed.highestCombo),
      bestAccuracy: Math.min(100, toNonNeg(parsed.bestAccuracy)),
    };
  } catch {
    return defaults;
  }
}

/**
 * Safely persists high scores to storage.
 *
 * @param {object} highScores
 * @param {Storage|null} [explicitStorage=null]
 * @returns {boolean}
 */
export function saveHighScores(highScores, explicitStorage = null) {
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  try {
    storage.setItem(HIGH_SCORES_STORAGE_KEY, JSON.stringify(highScores || createDefaultHighScores()));
    return true;
  } catch {
    return false;
  }
}

/**
 * Computes the bounded combo multiplier (1..4) for a consecutive streak count.
 *
 * @param {number} comboCount
 * @returns {number}
 */
export function getComboMultiplier(comboCount) {
  const count = Math.max(0, Number(comboCount) || 0);
  for (const tier of COMBO_THRESHOLDS) {
    if (count >= tier.minCombo) {
      return tier.multiplier;
    }
  }
  return 1;
}

/**
 * Increments consecutive combo state, updates highestCombo, and detects multiplier milestones.
 *
 * @param {object} state
 * @returns {{ currentCombo: number, highestCombo: number, comboMultiplier: number, hitMilestone: boolean }}
 */
export function updateCombo(state) {
  if (!state || typeof state !== 'object') {
    return { currentCombo: 0, highestCombo: 0, comboMultiplier: 1, hitMilestone: false };
  }

  const prevMultiplier = state.comboMultiplier || getComboMultiplier(state.currentCombo || 0);
  state.currentCombo = (state.currentCombo || 0) + 1;
  state.comboCount = state.currentCombo;
  state.highestCombo = Math.max(state.highestCombo || 0, state.currentCombo);
  state.bestCombo = Math.max(state.bestCombo || 0, state.highestCombo);

  const nextMultiplier = getComboMultiplier(state.currentCombo);
  state.comboMultiplier = nextMultiplier;

  const hitMilestone =
    nextMultiplier > prevMultiplier ||
    state.currentCombo === 5 ||
    state.currentCombo === 10 ||
    state.currentCombo === 20;

  return {
    currentCombo: state.currentCombo,
    highestCombo: state.highestCombo,
    comboMultiplier: nextMultiplier,
    hitMilestone,
  };
}

/**
 * Resets current streak and multiplier on an applicable mistake without erasing highestCombo.
 *
 * @param {object} state
 * @returns {object}
 */
export function resetCombo(state) {
  if (!state || typeof state !== 'object') {
    return state;
  }

  state.currentCombo = 0;
  state.comboCount = 0;
  state.comboMultiplier = 1;
  return state;
}

/**
 * Computes combo bonus points earned beyond base points for the current multiplier.
 *
 * @param {number} basePoints
 * @param {number} comboMultiplier
 * @returns {number}
 */
export function calculateBonus(basePoints, comboMultiplier = 1) {
  const pts = Math.max(0, Number(basePoints) || 0);
  const mult = Math.max(1, Number(comboMultiplier) || 1);
  return Math.round(pts * (mult - 1));
}

/**
 * Adds points reliably through the central scoring manager and keeps score fields in sync.
 *
 * @param {object} state
 * @param {number} basePoints
 * @param {object} [options={}]
 * @returns {{ baseAdded: number, comboBonus: number, totalAdded: number, newScore: number }}
 */
export function addScore(state, basePoints, options = {}) {
  if (!state || typeof state !== 'object') {
    return { baseAdded: 0, comboBonus: 0, totalAdded: 0, newScore: 0 };
  }

  const pts = Math.max(0, Math.round(Number(basePoints) || 0));
  const applyCombo = Boolean(options.applyCombo);
  const mult = applyCombo ? Math.max(1, state.comboMultiplier || 1) : 1;
  const comboBonus = applyCombo ? calculateBonus(pts, mult) : 0;
  const totalAdded = pts + comboBonus;

  if (options.isPureBonus) {
    state.bonusScore = (state.bonusScore || 0) + totalAdded;
  } else {
    state.baseScore = (state.baseScore || 0) + pts;
    state.bonusScore = (state.bonusScore || 0) + comboBonus;
  }

  state.score = Math.max(0, (state.score || 0) + totalAdded);
  state.currentScore = state.score;
  if (state.currentLevel === 5 && typeof state.finalScore === 'number') {
    state.finalScore = state.score;
  }

  return {
    baseAdded: pts,
    comboBonus,
    totalAdded,
    newScore: state.score,
  };
}

/**
 * Safely subtracts points without dropping below zero and syncs score fields.
 *
 * @param {object} state
 * @param {number} amount
 * @returns {number} Updated score
 */
export function subtractScore(state, amount) {
  if (!state || typeof state !== 'object') {
    return 0;
  }

  const penalty = Math.max(0, Math.round(Number(amount) || 0));
  state.score = Math.max(0, (state.score || 0) - penalty);
  state.currentScore = state.score;
  if (state.currentLevel === 5 && typeof state.finalScore === 'number') {
    state.finalScore = state.score;
  }
  return state.score;
}

/**
 * Computes percentage accuracy safely from successful actions and total required actions.
 *
 * @param {number} successfulActions
 * @param {number} totalRequiredActions
 * @returns {number}
 */
export function calculateRequiredAccuracy(successfulActions, totalRequiredActions) {
  const total = Math.max(0, Number(totalRequiredActions) || 0);
  if (total === 0) {
    return 100;
  }
  const success = Math.max(0, Math.min(total, Number(successfulActions) || 0));
  return Math.max(0, Math.min(100, Math.round((success / total) * 100)));
}

/**
 * Synchronizes state action counters and accuracy cleanly across gameplay.
 *
 * @param {object} state
 * @param {number} successful
 * @param {number} incorrect
 * @param {number} missed
 * @returns {number}
 */
export function syncAccuracyState(state, successful = 0, incorrect = 0, missed = 0) {
  const ok = Math.max(0, Number(successful) || 0);
  const bad = Math.max(0, Number(incorrect) || 0);
  const miss = Math.max(0, Number(missed) || 0);
  const total = ok + bad + miss;
  const pct = calculateRequiredAccuracy(ok, total);

  if (state) {
    state.successfulActions = ok;
    state.totalRequiredActions = total;
    state.accuracy = pct;
  }
  return pct;
}

/**
 * Returns the S/A/B/C performance rating for completed levels, or null for failed/unfinished levels.
 *
 * @param {number} accuracy
 * @param {string} [status='level-complete']
 * @returns {object|null}
 */
export function calculatePerformanceRating(accuracy, status = 'level-complete') {
  if (status !== 'level-complete') {
    return null;
  }

  const acc = Math.max(0, Math.min(100, Number(accuracy) || 0));
  if (acc >= PERFORMANCE_RATINGS.S.minAccuracy) {
    return { ...PERFORMANCE_RATINGS.S };
  }
  if (acc >= PERFORMANCE_RATINGS.A.minAccuracy) {
    return { ...PERFORMANCE_RATINGS.A };
  }
  if (acc >= PERFORMANCE_RATINGS.B.minAccuracy) {
    return { ...PERFORMANCE_RATINGS.B };
  }
  return { ...PERFORMANCE_RATINGS.C };
}

/**
 * Updates persisted high-score records only when new records are achieved.
 *
 * @param {object} state
 * @param {Storage|null} [explicitStorage=null]
 * @returns {{ isNewOverallBest: boolean, isNewLevelBest: boolean, isNewDifficultyBest: boolean, highScores: object }}
 */
export function updateHighScores(state, explicitStorage = null) {
  if (!state || typeof state !== 'object') {
    return {
      isNewOverallBest: false,
      isNewLevelBest: false,
      isNewDifficultyBest: false,
      highScores: createDefaultHighScores(),
    };
  }

  const stored = loadHighScores(explicitStorage);
  const current = state.highScores || createDefaultHighScores();
  const records = {
    overallBest: Math.max(stored.overallBest, current.overallBest || 0),
    byLevel: {
      1: Math.max(stored.byLevel[1], current.byLevel?.[1] || 0),
      2: Math.max(stored.byLevel[2], current.byLevel?.[2] || 0),
      3: Math.max(stored.byLevel[3], current.byLevel?.[3] || 0),
      4: Math.max(stored.byLevel[4], current.byLevel?.[4] || 0),
      5: Math.max(stored.byLevel[5], current.byLevel?.[5] || 0),
    },
    byDifficulty: {
      easy: Math.max(stored.byDifficulty.easy, current.byDifficulty?.easy || 0),
      normal: Math.max(stored.byDifficulty.normal, current.byDifficulty?.normal || 0),
      hard: Math.max(stored.byDifficulty.hard, current.byDifficulty?.hard || 0),
    },
    highestCombo: Math.max(stored.highestCombo, current.highestCombo || 0),
    bestAccuracy: Math.max(stored.bestAccuracy, current.bestAccuracy || 0),
  };

  const scoreVal = Math.max(0, Math.round(Number(state.score) || 0));
  const level = state.currentLevel || 1;
  const difficulty = state.selectedDifficulty || 'normal';
  const combo = Math.max(state.highestCombo || 0, state.currentCombo || 0);
  const acc = Math.max(0, Math.min(100, Math.round(Number(state.accuracy) || 0)));

  const isNewOverallBest = scoreVal > records.overallBest;
  const isNewLevelBest = scoreVal > (records.byLevel[level] || 0);
  const isNewDifficultyBest = scoreVal > (records.byDifficulty[difficulty] || 0);

  if (isNewOverallBest) records.overallBest = scoreVal;
  if (isNewLevelBest) records.byLevel[level] = scoreVal;
  if (isNewDifficultyBest) records.byDifficulty[difficulty] = scoreVal;
  if (combo > records.highestCombo) records.highestCombo = combo;
  if (acc > records.bestAccuracy) records.bestAccuracy = acc;

  state.highScores = records;
  saveHighScores(records, explicitStorage);

  return {
    isNewOverallBest,
    isNewLevelBest,
    isNewDifficultyBest,
    highScores: records,
  };
}

/**
 * Calculates and awards a fair, non-duplicable level completion reward based on
 * level, time remaining, accuracy, highest combo, and difficulty.
 *
 * @param {object} state
 * @returns {object} Reward breakdown
 */
export function calculateLevelReward(state) {
  if (!state || typeof state !== 'object') {
    return { total: 0 };
  }

  if (state.completionRewardAwarded && state.completionReward) {
    return state.completionReward;
  }

  if (state.status !== 'level-complete') {
    state.levelRating = null;
    return { total: 0 };
  }

  const level = state.currentLevel || 1;
  const difficulty = state.selectedDifficulty || 'normal';
  const diffMult = DIFFICULTY_REWARD_MULTIPLIERS[difficulty] ?? 1.0;

  const baseCompletionBonus = 50 + level * 20;
  const timeBonus = Math.round(Math.max(0, Number(state.levelTimer) || 0) * 1.5);
  const accuracyBonus = Math.round(Math.max(0, Number(state.accuracy) || 0) * 0.6);
  const comboBonus = Math.min(100, Math.max(0, Number(state.highestCombo) || 0) * 3);

  const subtotal = baseCompletionBonus + timeBonus + accuracyBonus + comboBonus;
  const total = Math.round(subtotal * diffMult);
  const difficultyBonus = Math.max(0, total - subtotal);

  const reward = {
    level,
    difficulty,
    difficultyMultiplier: diffMult,
    baseCompletionBonus,
    timeBonus,
    accuracyBonus,
    comboBonus,
    difficultyBonus,
    total,
  };

  state.completionRewardAwarded = true;
  state.completionReward = reward;
  state.levelRating = calculatePerformanceRating(state.accuracy, state.status);

  addScore(state, total, { applyCombo: false, isPureBonus: true });
  return reward;
}

/**
 * Builds and stores the structured performance summary shown on completion screens.
 *
 * @param {object} state
 * @param {object} [highScoreResult=null]
 * @returns {object}
 */
export function calculateFinalScore(state, highScoreResult = null) {
  if (!state || typeof state !== 'object') {
    return null;
  }

  const level = state.currentLevel || 1;
  const rating =
    state.levelRating || calculatePerformanceRating(state.accuracy, state.status);

  const summary = {
    levelNumber: level,
    levelName: LEVEL_NAMES[level] || `Level ${level}`,
    difficulty: state.selectedDifficulty || 'normal',
    baseScore: state.baseScore || 0,
    bonusScore: state.bonusScore || 0,
    finalScore: state.score || 0,
    highestCombo: state.highestCombo || 0,
    accuracy: state.accuracy || 0,
    rating,
    timeRemaining: Math.max(0, Math.round(state.levelTimer || 0)),
    completionReward: state.completionReward || { total: 0 },
    achievementsUnlocked: [...(state.recentAchievements || [])],
    isNewHighScore: Boolean(
      highScoreResult?.isNewOverallBest || highScoreResult?.isNewLevelBest
    ),
  };

  state.finalPerformance = summary;
  return summary;
}

/**
 * Runs complete end-of-level reward, achievement, high-score, and summary pipeline once.
 *
 * @param {object} state
 * @param {Storage|null} [explicitStorage=null]
 * @returns {object}
 */
export function finalizeLevelCompletion(state, explicitStorage = null) {
  if (!state || state.status !== 'level-complete') {
    return null;
  }

  calculateLevelReward(state);
  syncUnlockedLevels(state);
  const newlyUnlocked = checkAchievements(state, state.scoreStats, explicitStorage);
  const highScoreResult = updateHighScores(state, explicitStorage);
  const summary = calculateFinalScore(state, highScoreResult);
  saveProgress(state, explicitStorage);

  return {
    summary,
    newlyUnlocked,
    highScoreResult,
  };
}

/**
 * Resets per-level scoring & combo fields on level start/retry without erasing
 * highScores or unlockedAchievements.
 *
 * @param {object} state
 * @returns {object}
 */
export function resetLevelScoring(state) {
  if (!state || typeof state !== 'object') {
    return state;
  }

  state.score = 0;
  state.currentScore = 0;
  state.baseScore = 0;
  state.bonusScore = 0;
  state.currentCombo = 0;
  state.highestCombo = 0;
  state.comboMultiplier = 1;
  state.successfulActions = 0;
  state.totalRequiredActions = 0;
  state.recentAchievements = [];
  state.levelRating = null;
  state.completionReward = null;
  state.completionRewardAwarded = false;
  state.finalPerformance = null;
  return state;
}
