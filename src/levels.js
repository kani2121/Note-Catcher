import { setDifficulty } from './difficulty.js';

/**
 * Modular Level Metadata, Unlock Progression & Save System for NOTE CATCHER (Phase 16).
 */

export const PROGRESS_STORAGE_KEY = 'note_catcher_progress_v1';
export const PROGRESS_SAVE_VERSION = 1;

export const LEVEL_METADATA = Object.freeze([
  Object.freeze({
    levelNumber: 1,
    title: 'Melody Garden',
    theme: 'garden',
    subtitle: 'Colourful Musical Garden',
    description: 'Catch musical notes in the correct sequence.',
    mechanic: 'Sequence Catching',
    unlockRequirement: 'Unlocked from the start',
    accentColor: '#4ade80',
  }),
  Object.freeze({
    levelNumber: 2,
    title: 'Neon Beat City',
    theme: 'neon',
    subtitle: 'Futuristic Neon City',
    description: 'Catch notes across four vertical lanes.',
    mechanic: 'Four-Lane Switching',
    unlockRequirement: 'Complete Level 1: Melody Garden',
    accentColor: '#38f2e5',
  }),
  Object.freeze({
    levelNumber: 3,
    title: 'Echo Forest',
    theme: 'forest',
    subtitle: 'Magical Echo Forest',
    description: 'Remember and repeat musical note patterns.',
    mechanic: 'Memory Pattern Recall',
    unlockRequirement: 'Complete Level 2: Neon Beat City',
    accentColor: '#a78bfa',
  }),
  Object.freeze({
    levelNumber: 4,
    title: 'Cosmic Rhythm',
    theme: 'cosmic',
    subtitle: 'Outer Space Universe',
    description: 'Follow curved note paths and adapt to gravity changes.',
    mechanic: 'Curved Paths & Gravity Shift',
    unlockRequirement: 'Complete Level 3: Echo Forest',
    accentColor: '#ff4ecd',
  }),
  Object.freeze({
    levelNumber: 5,
    title: 'The Final Symphony',
    theme: 'symphony',
    subtitle: 'Royal Music Castle Finale',
    description: 'Complete a final challenge combining mechanics from previous levels.',
    mechanic: 'Multi-Stage Musical Challenge',
    unlockRequirement: 'Complete Level 4: Cosmic Rhythm',
    accentColor: '#ffd166',
  }),
]);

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

function createEmptyProgressPayload() {
  return {
    version: PROGRESS_SAVE_VERSION,
    unlockedLevels: [1],
    levelsCompleted: [],
    bestScoresByLevel: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    selectedDifficulty: 'normal',
    unlockedAchievements: [],
  };
}

/**
 * Computes which levels (1..5) are unlocked based on completed levels.
 * Level 1 is always unlocked; completing Level N unlocks Level N + 1.
 *
 * @param {number[]} [levelsCompleted=[]]
 * @returns {number[]} Sorted unique unlocked level numbers
 */
export function computeUnlockedLevels(levelsCompleted = []) {
  const completedSet = new Set(
    (Array.isArray(levelsCompleted) ? levelsCompleted : []).filter(
      (n) => Number.isInteger(n) && n >= 1 && n <= 5
    )
  );
  const unlocked = new Set([1]);
  for (let lvl = 1; lvl < 5; lvl += 1) {
    if (completedSet.has(lvl)) {
      unlocked.add(lvl);
      unlocked.add(lvl + 1);
    }
  }
  return [...unlocked].sort((a, b) => a - b);
}

/**
 * Synchronizes state.unlockedLevels cleanly from state.levelsCompleted and existing unlocks.
 *
 * @param {object} state
 * @returns {number[]}
 */
export function syncUnlockedLevels(state) {
  if (!state || typeof state !== 'object') {
    return [1];
  }

  const derived = computeUnlockedLevels(state.levelsCompleted);
  const merged = new Set([
    1,
    ...derived,
    ...(Array.isArray(state.unlockedLevels)
      ? state.unlockedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
      : []),
  ]);

  state.unlockedLevels = [...merged].sort((a, b) => a - b);
  return state.unlockedLevels;
}

/**
 * Checks whether the given level (1..5) is currently unlocked.
 *
 * @param {object} state
 * @param {number} levelNumber
 * @returns {boolean}
 */
export function isLevelUnlocked(state, levelNumber) {
  const lvl = Number(levelNumber);
  if (!Number.isInteger(lvl) || lvl < 1 || lvl > 5) {
    return false;
  }
  if (lvl === 1) {
    return true;
  }
  const unlocked = syncUnlockedLevels(state);
  return unlocked.includes(lvl);
}

/**
 * Validates whether a level may be started from Level Selection.
 *
 * @param {object} state
 * @param {number} levelNumber
 * @returns {{ allowed: boolean, levelNumber: number, reason: string }}
 */
export function canStartLevel(state, levelNumber) {
  const lvl = Math.max(1, Math.min(5, Math.round(Number(levelNumber) || 1)));
  const meta = LEVEL_METADATA[lvl - 1];
  const unlocked = isLevelUnlocked(state, lvl);

  return {
    allowed: unlocked,
    levelNumber: lvl,
    reason: unlocked ? '' : meta.unlockRequirement,
  };
}

/**
 * Returns complete card & preview view data for a specific level (1..5).
 *
 * @param {object} state
 * @param {number} levelNumber
 * @returns {object}
 */
export function getLevelCardData(state, levelNumber) {
  const lvl = Math.max(1, Math.min(5, Math.round(Number(levelNumber) || 1)));
  const meta = LEVEL_METADATA[lvl - 1];
  const unlocked = isLevelUnlocked(state, lvl);
  const completed =
    Array.isArray(state?.levelsCompleted) && state.levelsCompleted.includes(lvl);
  const bestScore = Math.max(0, Math.round(Number(state?.highScores?.byLevel?.[lvl]) || 0));
  const diffLabel = (state?.selectedDifficulty || 'normal').toUpperCase();

  return {
    ...meta,
    unlocked,
    completed,
    bestScore,
    difficultyLabel: diffLabel,
    selected: (state?.selectedLevel || 1) === lvl,
  };
}

/**
 * Returns card data for all 5 levels cleanly.
 *
 * @param {object} state
 * @returns {Array<object>}
 */
export function getAllLevelCards(state) {
  return LEVEL_METADATA.map((meta) => getLevelCardData(state, meta.levelNumber));
}

/**
 * Computes aggregate player progression stats for the Level Selection header.
 *
 * @param {object} state
 * @returns {object}
 */
export function getProgressSummary(state) {
  const totalLevels = LEVEL_METADATA.length;
  const completedLevels = Array.isArray(state?.levelsCompleted)
    ? [...new Set(state.levelsCompleted.filter((n) => n >= 1 && n <= 5))]
    : [];
  const unlockedLevels = syncUnlockedLevels(state);
  const completedCount = completedLevels.length;
  const unlockedCount = unlockedLevels.length;
  const overallProgressPercent = Math.round((completedCount / totalLevels) * 100);
  const totalRewardsCount = Array.isArray(state?.unlockedAchievements)
    ? state.unlockedAchievements.length
    : 0;
  const byLevel = state?.highScores?.byLevel || {};
  const totalBestScore = [1, 2, 3, 4, 5].reduce(
    (sum, lvl) => sum + Math.max(0, Math.round(Number(byLevel[lvl]) || 0)),
    0
  );

  return {
    completedCount,
    totalLevels,
    unlockedCount,
    overallProgressPercent,
    totalRewardsCount,
    totalBestScore,
  };
}

/**
 * Transitions the UI cleanly into the Level Selection screen without mutating active gameplay records.
 *
 * @param {object} state
 * @returns {object}
 */
export function openLevelSelect(state) {
  if (!state || typeof state !== 'object') {
    return state;
  }

  syncUnlockedLevels(state);
  state.status = 'level-select';
  state.selectedLevel = Math.max(1, Math.min(5, Number(state.selectedLevel) || state.currentLevel || 1));
  if (state.player) {
    state.player.direction = 'idle';
  }
  return state;
}

/**
 * Selects a level card for preview without starting gameplay.
 *
 * @param {object} state
 * @param {number} levelNumber
 * @returns {object} Preview card data
 */
export function selectLevelCard(state, levelNumber) {
  const lvl = Math.max(1, Math.min(5, Math.round(Number(levelNumber) || 1)));
  if (state && typeof state === 'object') {
    state.selectedLevel = lvl;
  }
  return getLevelCardData(state, lvl);
}

/**
 * Loads saved progression safely, validating shape and falling back on invalid or missing data.
 *
 * @param {Storage|null} [explicitStorage=null]
 * @returns {object}
 */
export function loadProgress(explicitStorage = null) {
  const fallback = createEmptyProgressPayload();
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.getItem !== 'function') {
    return fallback;
  }

  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return fallback;
    }

    const levelsCompleted = Array.isArray(parsed.levelsCompleted)
      ? [...new Set(parsed.levelsCompleted.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5))].sort((a, b) => a - b)
      : [];

    const unlockedSet = new Set([
      1,
      ...computeUnlockedLevels(levelsCompleted),
      ...(Array.isArray(parsed.unlockedLevels)
        ? parsed.unlockedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
        : []),
    ]);

    const toNonNeg = (v) =>
      typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : 0;

    const validDiff = ['easy', 'normal', 'hard'].includes(parsed.selectedDifficulty)
      ? parsed.selectedDifficulty
      : 'normal';

    const unlockedAchievements = Array.isArray(parsed.unlockedAchievements)
      ? [...new Set(parsed.unlockedAchievements.filter((id) => typeof id === 'string'))]
      : [];

    return {
      version: PROGRESS_SAVE_VERSION,
      unlockedLevels: [...unlockedSet].sort((a, b) => a - b),
      levelsCompleted,
      bestScoresByLevel: {
        1: toNonNeg(parsed.bestScoresByLevel?.[1]),
        2: toNonNeg(parsed.bestScoresByLevel?.[2]),
        3: toNonNeg(parsed.bestScoresByLevel?.[3]),
        4: toNonNeg(parsed.bestScoresByLevel?.[4]),
        5: toNonNeg(parsed.bestScoresByLevel?.[5]),
      },
      selectedDifficulty: validDiff,
      unlockedAchievements,
    };
  } catch {
    return fallback;
  }
}

/**
 * Persists player level progression, unlocks, best scores, difficulty, and achievements safely.
 *
 * @param {object} state
 * @param {Storage|null} [explicitStorage=null]
 * @returns {boolean}
 */
export function saveProgress(state, explicitStorage = null) {
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.setItem !== 'function' || !state) {
    return false;
  }

  const levelsCompleted = Array.isArray(state.levelsCompleted)
    ? [...new Set(state.levelsCompleted.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5))].sort((a, b) => a - b)
    : [];
  const unlockedLevels = syncUnlockedLevels(state);
  const byLevel = state.highScores?.byLevel || {};

  const payload = {
    version: PROGRESS_SAVE_VERSION,
    unlockedLevels,
    levelsCompleted,
    bestScoresByLevel: {
      1: Math.max(0, Math.round(Number(byLevel[1]) || 0)),
      2: Math.max(0, Math.round(Number(byLevel[2]) || 0)),
      3: Math.max(0, Math.round(Number(byLevel[3]) || 0)),
      4: Math.max(0, Math.round(Number(byLevel[4]) || 0)),
      5: Math.max(0, Math.round(Number(byLevel[5]) || 0)),
    },
    selectedDifficulty: ['easy', 'normal', 'hard'].includes(state.selectedDifficulty)
      ? state.selectedDifficulty
      : 'normal',
    unlockedAchievements: Array.isArray(state.unlockedAchievements)
      ? [...new Set(state.unlockedAchievements)]
      : [],
  };

  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads saved progression and merges it safely into active game state on startup.
 *
 * @param {object} state
 * @param {Storage|null} [explicitStorage=null]
 * @returns {object} Restored payload
 */
export function applySavedProgress(state, explicitStorage = null) {
  const saved = loadProgress(explicitStorage);
  if (!state || typeof state !== 'object') {
    return saved;
  }

  const mergedCompleted = new Set([
    ...(Array.isArray(state.levelsCompleted) ? state.levelsCompleted : []),
    ...saved.levelsCompleted,
  ]);
  state.levelsCompleted = [...mergedCompleted].sort((a, b) => a - b);

  const mergedUnlocked = new Set([
    1,
    ...(Array.isArray(state.unlockedLevels) ? state.unlockedLevels : []),
    ...saved.unlockedLevels,
    ...computeUnlockedLevels(state.levelsCompleted),
  ]);
  state.unlockedLevels = [...mergedUnlocked].sort((a, b) => a - b);

  if (!state.highScores || typeof state.highScores !== 'object') {
    state.highScores = {
      overallBest: 0,
      byLevel: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      byDifficulty: { easy: 0, normal: 0, hard: 0 },
      highestCombo: 0,
      bestAccuracy: 0,
    };
  }
  for (let lvl = 1; lvl <= 5; lvl += 1) {
    state.highScores.byLevel[lvl] = Math.max(
      state.highScores.byLevel[lvl] || 0,
      saved.bestScoresByLevel[lvl] || 0
    );
    if (state.highScores.byLevel[lvl] > state.highScores.overallBest) {
      state.highScores.overallBest = state.highScores.byLevel[lvl];
    }
  }

  if (Array.isArray(saved.unlockedAchievements) && saved.unlockedAchievements.length > 0) {
    const mergedAch = new Set([
      ...(Array.isArray(state.unlockedAchievements) ? state.unlockedAchievements : []),
      ...saved.unlockedAchievements,
    ]);
    state.unlockedAchievements = [...mergedAch];
  }

  setDifficulty(state, saved.selectedDifficulty);
  return saved;
}

/**
 * Explicitly resets level unlock progression cleanly when confirmed by the player.
 *
 * @param {object} state
 * @param {Storage|null} [explicitStorage=null]
 * @returns {object}
 */
export function resetProgress(state, explicitStorage = null) {
  if (!state || typeof state !== 'object') {
    return state;
  }

  state.levelsCompleted = [];
  state.unlockedLevels = [1];
  state.selectedLevel = 1;
  saveProgress(state, explicitStorage);
  return state;
}
