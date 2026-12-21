import { ACHIEVEMENTS } from './achievements.js';
import { startLevelTransition } from './effects.js';
import {
  advanceFromCompletedLevel,
  pauseGame,
  resumeGame,
  returnToMenu,
} from './game.js';
import {
  canStartLevel,
  getProgressSummary,
  openLevelSelect,
  syncUnlockedLevels,
} from './levels.js';
import {
  LEVEL_NAMES,
  calculatePerformanceRating,
} from './scoring.js';

/**
 * Modular Victory, Final Completion, Game Over, & Pause Screen Presenter & Controller
 * for NOTE CATCHER (Phase 18).
 * Keeps screen presentation and navigation transitions cleanly separated from gameplay logic.
 */

const LEVEL_COMPLETION_MESSAGES = Object.freeze({
  1: 'Harmony restored across Melody Garden!',
  2: 'Every neon lane grooved to perfection!',
  3: 'The ancient echoes ring crystal clear!',
  4: 'You mastered gravity and cosmic orbits!',
  5: 'All five musical worlds are in harmony!',
});

const FAIL_HEADINGS = Object.freeze({
  1: 'Melody Interrupted',
  2: 'Beat Disrupted',
  3: 'Echo Faded',
  4: 'Orbit Lost',
  5: 'FINAL PERFORMANCE FAILED',
});

function resolveUnlockedAchievementsList(state) {
  const recent = Array.isArray(state?.recentAchievements) ? state.recentAchievements : [];
  if (recent.length > 0) {
    return recent;
  }

  const unlockedIds = Array.isArray(state?.unlockedAchievements)
    ? state.unlockedAchievements
    : [];
  const byId = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));
  return unlockedIds
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((a) => ({ id: a.id, title: a.title, icon: a.icon, description: a.description }));
}

/**
 * Builds the ViewModel for the Victory Screen (Levels 1-4) from existing state.
 *
 * @param {object} state
 * @returns {object}
 */
export function getVictoryScreenData(state) {
  const levelNumber = Math.max(1, Math.min(5, Number(state?.currentLevel) || 1));
  const levelName = LEVEL_NAMES[levelNumber] || `Level ${levelNumber}`;
  const finalScore = Math.max(0, Math.round(Number(state?.score ?? state?.currentScore) || 0));
  const savedLevelBest = Math.max(
    0,
    Math.round(Number(state?.highScores?.byLevel?.[levelNumber]) || 0)
  );
  const bestScore = Math.max(savedLevelBest, finalScore);
  const accuracy = Math.max(0, Math.min(100, Math.round(Number(state?.accuracy) || 0)));
  const rating =
    state?.levelRating || calculatePerformanceRating(accuracy, 'level-complete');
  const nextLevelNumber = levelNumber < 5 ? levelNumber + 1 : null;
  const nextCheck = nextLevelNumber ? canStartLevel(state, nextLevelNumber) : { allowed: false, reason: '' };

  return {
    visible: state?.status === 'level-complete' && levelNumber < 5,
    levelNumber,
    levelName,
    tag: `LEVEL ${levelNumber} COMPLETE!`,
    heading: `${levelName} Cleared`,
    completionMessage:
      LEVEL_COMPLETION_MESSAGES[levelNumber] || 'Wonderful musical performance!',
    finalScore,
    bestScore,
    baseScore: Math.max(0, Math.round(Number(state?.baseScore) || 0)),
    bonusScore: Math.max(0, Math.round(Number(state?.bonusScore) || 0)),
    rewardBonus: Math.max(0, Math.round(Number(state?.completionReward?.total) || 0)),
    accuracy,
    highestCombo: Math.max(
      Number(state?.highestCombo) || 0,
      Number(state?.bestCombo) || 0
    ),
    totalMistakes:
      levelNumber === 3
        ? Math.max(0, Number(state?.incorrectSelections) || 0)
        : Math.max(0, Number(state?.totalMistakes) || 0),
    timeLeft: Math.max(0, Math.round(Number(state?.levelTimer) || 0)),
    rating,
    stars: Math.max(0, Math.min(3, Number(state?.stars) || 0)),
    isNewHighScore: Boolean(state?.finalPerformance?.isNewHighScore),
    achievementsUnlocked: [...(state?.recentAchievements || [])],
    nextLevelNumber,
    nextLevelUnlocked: Boolean(nextCheck.allowed),
    nextLevelReason: nextCheck.reason || '',
  };
}

/**
 * Builds the ViewModel for the Grand Final Completion Screen (Level 5) using actual saved data.
 *
 * @param {object} state
 * @returns {object}
 */
export function getFinalCompletionScreenData(state) {
  const finalScore = Math.max(
    0,
    Math.round(Number(state?.score || state?.finalScore || state?.currentScore) || 0)
  );
  const savedBest = Math.max(
    Number(state?.highScores?.byLevel?.[5]) || 0,
    Number(state?.highScores?.overallBest) || 0
  );
  const bestScore = Math.max(savedBest, finalScore);
  const accuracy = Math.max(0, Math.min(100, Math.round(Number(state?.accuracy) || 0)));
  const rating =
    state?.levelRating || calculatePerformanceRating(accuracy, 'level-complete');
  const progress = getProgressSummary(state);

  return {
    visible: state?.status === 'level-complete' && state?.currentLevel === 5,
    tag: 'GAME COMPLETED!',
    heading: 'THE MUSIC WORLD IS RESTORED!',
    subtitle: 'The Final Symphony',
    theme: 'symphony',
    completedLevelsCount: progress.completedCount,
    totalLevels: progress.totalLevels,
    overallScore: finalScore,
    bestScore,
    baseScore: Math.max(0, Math.round(Number(state?.baseScore) || 0)),
    bonusScore: Math.max(0, Math.round(Number(state?.bonusScore) || 0)),
    collectedNotes: Math.max(0, Number(state?.caughtNotes) || 0),
    accuracy,
    totalMistakes: Math.max(0, Number(state?.totalMistakes) || 0),
    highestCombo: Math.max(
      Number(state?.highestCombo) || 0,
      Number(state?.bestCombo) || 0
    ),
    rating,
    stars: Math.max(0, Math.min(3, Number(state?.stars) || 0)),
    isNewHighScore: Boolean(state?.finalPerformance?.isNewHighScore),
    achievementsEarned: resolveUnlockedAchievementsList(state),
  };
}

/**
 * Builds the ViewModel for the Game Over Screen from failed gameplay state.
 *
 * @param {object} state
 * @returns {object}
 */
export function getGameOverScreenData(state) {
  const levelNumber = Math.max(1, Math.min(5, Number(state?.currentLevel) || 1));
  const levelName = LEVEL_NAMES[levelNumber] || `Level ${levelNumber}`;
  const finalScore = Math.max(0, Math.round(Number(state?.score ?? state?.currentScore) || 0));
  const savedLevelBest = Math.max(
    0,
    Math.round(Number(state?.highScores?.byLevel?.[levelNumber]) || 0)
  );
  const shielded = Math.max(0, Number(state?.shieldProtectedMistakes) || 0);
  const rawMistakes =
    levelNumber === 3
      ? Math.max(0, Number(state?.incorrectSelections) || 0)
      : Math.max(0, Number(state?.totalMistakes) || 0);

  return {
    visible: state?.status === 'level-failed',
    tag: levelNumber === 5 ? 'FINAL PERFORMANCE FAILED' : 'GAME OVER',
    levelNumber,
    levelName,
    levelLabel: `Level ${levelNumber}: ${levelName}`,
    heading: FAIL_HEADINGS[levelNumber] || 'Performance Interrupted',
    retryMessage: state?.failReason || 'Keep practicing the rhythm and try again!',
    finalScore,
    bestScore: Math.max(savedLevelBest, finalScore),
    accuracy: Math.max(0, Math.min(100, Math.round(Number(state?.accuracy) || 0))),
    highestCombo: Math.max(
      Number(state?.highestCombo) || 0,
      Number(state?.bestCombo) || 0
    ),
    totalMistakes: rawMistakes,
    shieldedMistakes: shielded,
    mistakesText: shielded > 0 ? `${rawMistakes} (${shielded} shielded)` : String(rawMistakes),
    showStages: levelNumber === 5,
    stagesCompleted: Array.isArray(state?.completedStages) ? state.completedStages.length : 0,
    totalStages: Math.max(1, Number(state?.totalStages) || 4),
  };
}

/**
 * Builds the ViewModel for the Pause Screen from active paused gameplay state.
 *
 * @param {object} state
 * @param {boolean} [confirmRestartPending=false]
 * @returns {object}
 */
export function getPauseScreenData(state, confirmRestartPending = false) {
  const levelNumber = Math.max(1, Math.min(5, Number(state?.currentLevel) || 1));
  const levelName = LEVEL_NAMES[levelNumber] || `Level ${levelNumber}`;

  return {
    visible: state?.status === 'paused',
    tag: 'PAUSED',
    heading: `${levelName} Paused`,
    levelNumber,
    levelName,
    levelLabel: `Level ${levelNumber}: ${levelName}`,
    currentScore: Math.max(0, Math.round(Number(state?.score ?? state?.currentScore) || 0)),
    difficulty: String(state?.selectedDifficulty || 'normal').toUpperCase(),
    confirmRestartPending: Boolean(confirmRestartPending),
  };
}

/**
 * Advances safely from Victory Screen to the next level only if it is unlocked.
 *
 * @param {object} state
 * @returns {{ started: boolean, levelNumber: number, reason: string }}
 */
export function safeNextLevelFromVictory(state) {
  if (!state || typeof state !== 'object') {
    return { started: false, levelNumber: 1, reason: 'Invalid game state.' };
  }
  const current = Math.max(1, Math.min(5, Number(state.currentLevel) || 1));
  if (current >= 5) {
    return { started: false, levelNumber: 5, reason: 'Final level already completed.' };
  }
  const nextLevel = current + 1;
  syncUnlockedLevels(state);
  const check = canStartLevel(state, nextLevel);
  if (!check.allowed) {
    return { started: false, levelNumber: nextLevel, reason: check.reason };
  }
  advanceFromCompletedLevel(state);
  return { started: true, levelNumber: nextLevel, reason: '' };
}

function clearTransientGameplayOverlayState(state) {
  if (!state || typeof state !== 'object') return;
  state.activeNotes = [];
  state.isPaused = false;
  state.audioPaused = false;
  state.memoryPreviewActive = false;
  state.memoryInputActive = false;
  state.gravityShiftActive = false;
  state.gravityDirection = 'normal';
  if (state.player) {
    state.player.direction = 'idle';
  }
}

/**
 * Safely navigates from active, paused, complete, or failed screens to Level Selection
 * without marking an unfinished level as completed and while preserving saved progress.
 *
 * @param {object} state
 * @returns {object}
 */
export function safeExitToLevelSelect(state) {
  clearTransientGameplayOverlayState(state);
  return openLevelSelect(state);
}

/**
 * Safely navigates to Main Menu without marking an unfinished level completed
 * and while preserving saved progress and high scores.
 *
 * @param {object} state
 * @returns {object}
 */
export function safeExitToMenu(state) {
  clearTransientGameplayOverlayState(state);
  return returnToMenu(state);
}

/**
 * Creates a reusable screen controller that prevents duplicate transitions,
 * manages Pause Restart Confirmation, and keeps screen navigation safe.
 *
 * @returns {object}
 */
export function createScreenController() {
  const ctrl = {
    confirmRestartPending: false,
    transitionLocked: false,

    isLocked(vfx = null) {
      return Boolean(this.transitionLocked || vfx?.transition?.active);
    },

    releaseLock() {
      this.transitionLocked = false;
    },

    pause(state, vfx = null) {
      if (!state || state.status !== 'playing') {
        return false;
      }
      this.confirmRestartPending = false;
      pauseGame(state);
      if (vfx) {
        startLevelTransition(vfx, 'PAUSED', LEVEL_NAMES[state.currentLevel || 1] || '');
      }
      return true;
    },

    resume(state, vfx = null) {
      if (!state || state.status !== 'paused') {
        return false;
      }
      this.confirmRestartPending = false;
      this.transitionLocked = false;
      resumeGame(state);
      if (vfx?.transition) {
        vfx.transition.active = false;
        vfx.transition.alpha = 0;
      }
      return true;
    },

    togglePause(state, vfx = null) {
      if (!state) return false;
      if (state.status === 'playing') {
        return this.pause(state, vfx);
      }
      if (state.status === 'paused') {
        return this.resume(state, vfx);
      }
      return false;
    },

    requestRestartConfirm(state) {
      if (!state || state.status !== 'paused') {
        return false;
      }
      this.confirmRestartPending = true;
      return true;
    },

    cancelRestartConfirm() {
      this.confirmRestartPending = false;
    },

    confirmRestart(state, restartFn, vfx = null) {
      if (!this.confirmRestartPending || typeof restartFn !== 'function') {
        return false;
      }
      this.confirmRestartPending = false;
      this.transitionLocked = true;
      try {
        restartFn(state);
        if (vfx) {
          startLevelTransition(
            vfx,
            `LEVEL ${state?.currentLevel || 1}`,
            LEVEL_NAMES[state?.currentLevel || 1] || ''
          );
        }
      } finally {
        this.transitionLocked = false;
      }
      return true;
    },

    advanceNextLevel(state, vfx = null) {
      if (this.transitionLocked) {
        return { started: false, levelNumber: state?.currentLevel || 1, reason: 'Transition in progress.' };
      }
      this.transitionLocked = true;
      try {
        const res = safeNextLevelFromVictory(state);
        if (res.started && vfx) {
          startLevelTransition(
            vfx,
            `LEVEL ${res.levelNumber}`,
            LEVEL_NAMES[res.levelNumber] || ''
          );
        }
        return res;
      } finally {
        this.transitionLocked = false;
      }
    },

    navigateToLevelSelect(state, vfx = null) {
      if (this.transitionLocked) {
        return false;
      }
      this.confirmRestartPending = false;
      this.transitionLocked = true;
      try {
        safeExitToLevelSelect(state);
        if (vfx?.transition) {
          vfx.transition.active = false;
          vfx.transition.alpha = 0;
        }
        return true;
      } finally {
        this.transitionLocked = false;
      }
    },

    navigateToMenu(state, vfx = null) {
      if (this.transitionLocked) {
        return false;
      }
      this.confirmRestartPending = false;
      this.transitionLocked = true;
      try {
        safeExitToMenu(state);
        if (vfx?.transition) {
          vfx.transition.active = false;
          vfx.transition.alpha = 0;
        }
        return true;
      } finally {
        this.transitionLocked = false;
      }
    },
  };

  return ctrl;
}
