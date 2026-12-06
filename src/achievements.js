/**
 * Modular Achievement System for NOTE CATCHER (Phase 13).
 * Tracks milestone unlocks once per achievement and persists them safely.
 */

export const ACHIEVEMENTS_STORAGE_KEY = 'note_catcher_achievements_v1';

export const ACHIEVEMENTS = Object.freeze([
  Object.freeze({
    id: 'FIRST_NOTE',
    title: 'First Note',
    description: 'Collect your first musical note.',
    icon: '\u266A',
    check: (state) => (state.caughtNotes || 0) >= 1,
  }),
  Object.freeze({
    id: 'PERFECT_FIVE',
    title: 'Perfect Five',
    description: 'Collect 5 required notes consecutively.',
    icon: '\u2605',
    check: (state) => Math.max(state.highestCombo || 0, state.currentCombo || 0) >= 5,
  }),
  Object.freeze({
    id: 'COMBO_MASTER',
    title: 'Combo Master',
    description: 'Reach a combo of 20 consecutive notes.',
    icon: '\u26A1',
    check: (state) => Math.max(state.highestCombo || 0, state.currentCombo || 0) >= 20,
  }),
  Object.freeze({
    id: 'BONUS_HUNTER',
    title: 'Bonus Hunter',
    description: 'Collect 10 Bonus Notes.',
    icon: '\u2728',
    check: (state, stats) => (stats?.totalBonusNotesCaught || 0) >= 10,
  }),
  Object.freeze({
    id: 'SHIELD_MASTER',
    title: 'Shield Master',
    description: 'Use a Protective Shield to block a mistake.',
    icon: '\u26E8',
    check: (state, stats) => (stats?.shieldsUsedCount || 0) >= 1,
  }),
  Object.freeze({
    id: 'MYSTERY_EXPLORER',
    title: 'Mystery Explorer',
    description: 'Collect 5 Mystery Notes.',
    icon: '?',
    check: (state, stats) => (stats?.totalMysteryNotesCaught || 0) >= 5,
  }),
  Object.freeze({
    id: 'MELODY_MASTER',
    title: 'Melody Master',
    description: 'Complete Level 1: Melody Garden.',
    icon: '\uD83C\uDF38',
    check: (state) => Array.isArray(state.levelsCompleted) && state.levelsCompleted.includes(1),
  }),
  Object.freeze({
    id: 'NEON_CHAMPION',
    title: 'Neon Champion',
    description: 'Complete Level 2: Neon Beat City.',
    icon: '\uD83C\uDF06',
    check: (state) => Array.isArray(state.levelsCompleted) && state.levelsCompleted.includes(2),
  }),
  Object.freeze({
    id: 'ECHO_EXPERT',
    title: 'Echo Expert',
    description: 'Complete Level 3: Echo Forest.',
    icon: '\uD83C\uDF32',
    check: (state) => Array.isArray(state.levelsCompleted) && state.levelsCompleted.includes(3),
  }),
  Object.freeze({
    id: 'COSMIC_EXPLORER',
    title: 'Cosmic Explorer',
    description: 'Complete Level 4: Cosmic Rhythm.',
    icon: '\uD83C\uDF0C',
    check: (state) => Array.isArray(state.levelsCompleted) && state.levelsCompleted.includes(4),
  }),
  Object.freeze({
    id: 'FINAL_SYMPHONY',
    title: 'Final Symphony',
    description: 'Complete Level 5: The Final Symphony.',
    icon: '\uD83D\uDC51',
    check: (state) =>
      Boolean(state.finalVictory) ||
      (Array.isArray(state.levelsCompleted) && state.levelsCompleted.includes(5)),
  }),
  Object.freeze({
    id: 'PERFECT_PERFORMANCE',
    title: 'Perfect Performance',
    description: 'Complete a level with 100% accuracy.',
    icon: '\uD83D\uDC8E',
    check: (state) => state.status === 'level-complete' && (state.accuracy || 0) === 100,
  }),
  Object.freeze({
    id: 'HARD_MODE_HERO',
    title: 'Hard Mode Hero',
    description: 'Complete a level on Hard difficulty.',
    icon: '\uD83D\uDD25',
    check: (state) =>
      state.status === 'level-complete' && state.selectedDifficulty === 'hard',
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

/**
 * Loads unlocked achievement IDs safely from storage.
 *
 * @param {Storage|null} [explicitStorage=null]
 * @returns {string[]}
 */
export function loadUnlockedAchievements(explicitStorage = null) {
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.getItem !== 'function') {
    return [];
  }

  try {
    const raw = storage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const validIds = new Set(ACHIEVEMENTS.map((item) => item.id));
    return [...new Set(parsed.filter((id) => typeof id === 'string' && validIds.has(id)))];
  } catch {
    return [];
  }
}

/**
 * Saves unlocked achievement IDs safely to storage.
 *
 * @param {string[]} unlockedIds
 * @param {Storage|null} [explicitStorage=null]
 * @returns {boolean}
 */
export function saveUnlockedAchievements(unlockedIds, explicitStorage = null) {
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  try {
    const clean = Array.isArray(unlockedIds) ? [...new Set(unlockedIds)] : [];
    storage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

/**
 * Evaluates all achievements against state and cumulative stats, unlocking new ones once.
 *
 * @param {object} state
 * @param {object} [stats=null]
 * @param {Storage|null} [explicitStorage=null]
 * @returns {Array<object>} Newly unlocked achievement definitions
 */
export function checkAchievements(state, stats = null, explicitStorage = null) {
  if (!state || typeof state !== 'object') {
    return [];
  }

  if (!Array.isArray(state.unlockedAchievements)) {
    state.unlockedAchievements = [];
  }
  if (!Array.isArray(state.recentAchievements)) {
    state.recentAchievements = [];
  }

  const effectiveStats = stats || state.scoreStats || {};
  const newlyUnlocked = [];

  for (const achievement of ACHIEVEMENTS) {
    if (state.unlockedAchievements.includes(achievement.id)) {
      continue;
    }

    let qualifies = false;
    try {
      qualifies = Boolean(achievement.check(state, effectiveStats));
    } catch {
      qualifies = false;
    }

    if (qualifies) {
      state.unlockedAchievements.push(achievement.id);
      const summary = {
        id: achievement.id,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
      };
      state.recentAchievements.push(summary);
      newlyUnlocked.push(summary);
    }
  }

  if (newlyUnlocked.length > 0) {
    saveUnlockedAchievements(state.unlockedAchievements, explicitStorage);
  }

  return newlyUnlocked;
}
