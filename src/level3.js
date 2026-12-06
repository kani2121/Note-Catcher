import { createInitialPlayer } from './player.js';
import { resetPowerUps } from './powerups.js';
import {
  applyDifficultyForLevel,
  getScaledLevelTime,
  getScaledPreviewDuration,
  getScaledSequenceLength,
} from './difficulty.js';
import {
  calculateAccuracy,
  calculateStars,
  generateSequence,
} from './level1.js';
import {
  addScore,
  finalizeLevelCompletion,
  resetCombo,
  resetLevelScoring,
  subtractScore,
  syncAccuracyState,
  updateCombo,
} from './scoring.js';
import { checkAchievements } from './achievements.js';
import {
  checkGameOver,
  registerMistake,
  resetHealth,
  triggerGameOver,
} from './health.js';

export const LEVEL3_TIME_LIMIT = 90;
export const LEVEL3_MAX_MISTAKES = 5;
export const LEVEL3_TOTAL_ROUNDS = 3;
export const LEVEL3_ROUND_TRANSITION_DELAY = 1.2;

export const LEVEL3_ROUND_CONFIGS = Object.freeze([
  Object.freeze({
    round: 1,
    sequenceLength: 3,
    previewDuration: 0.9,
    pointsPerNote: 15,
    completionBonus: 40,
  }),
  Object.freeze({
    round: 2,
    sequenceLength: 4,
    previewDuration: 0.7,
    pointsPerNote: 20,
    completionBonus: 65,
  }),
  Object.freeze({
    round: 3,
    sequenceLength: 5,
    previewDuration: 0.55,
    pointsPerNote: 25,
    completionBonus: 100,
  }),
]);

/**
 * Returns the configuration for a 1-based Level 3 round number.
 *
 * @param {number} roundNumber
 * @returns {object}
 */
export function getLevel3RoundConfig(roundNumber) {
  const index = Math.min(
    LEVEL3_ROUND_CONFIGS.length - 1,
    Math.max(0, (Number(roundNumber) || 1) - 1)
  );
  return LEVEL3_ROUND_CONFIGS[index];
}

/**
 * Generates a fresh memory sequence and starts the preview phase for a round.
 *
 * @param {object} state
 * @param {number} roundNumber
 * @param {() => number} [randomFn=Math.random]
 */
function setupMemoryRound(state, roundNumber, randomFn = Math.random) {
  const config = getLevel3RoundConfig(roundNumber);
  applyDifficultyForLevel(state, 3, config.round);
  const seqLen = getScaledSequenceLength(config.sequenceLength, state);
  const sequence = generateSequence(seqLen, randomFn);

  state.memoryRound = config.round;
  state.currentRound = config.round;
  state.memorySequence = sequence;
  state.noteSequence = [...sequence];
  state.playerSequence = [];
  state.memoryProgress = 0;
  state.previewDuration = getScaledPreviewDuration(config.previewDuration, state);
  state.previewStepIndex = 0;
  state.previewElapsed = 0;
  state.roundTransitionTimer = 0;
  state.memoryPreviewActive = true;
  state.memoryInputActive = false;
  state.memoryFeedback = `Round ${config.round}: Watch and memorize the notes!`;
}

/**
 * Initializes or resets all Level 3 (Echo Forest) state properties.
 *
 * @param {object} state
 * @param {() => number} [randomFn=Math.random]
 * @returns {object}
 */
export function startLevel3(state, randomFn = Math.random) {
  const roundDiff = applyDifficultyForLevel(state, 3, 1);

  state.currentLevel = 3;
  state.status = 'playing';
  resetLevelScoring(state);
  resetHealth(state, state.selectedDifficulty, 3);
  state.timer = 0;
  state.caughtNotes = 0;
  state.missedNotes = 0;
  state.totalRounds = LEVEL3_TOTAL_ROUNDS;
  state.correctCatches = 0;
  state.incorrectCatches = 0;
  state.correctSelections = 0;
  state.incorrectSelections = 0;
  state.levelTimer = getScaledLevelTime(LEVEL3_TIME_LIMIT, state);
  state.accuracy = 100;
  state.maxMistakes = roundDiff.mistakeLimit;
  state.stars = 0;
  state.failReason = '';
  state.activeNotes = [];
  state.isPaused = false;
  state.performanceStarted = false;
  state.performanceCompleted = false;
  state.finalVictory = false;
  state.gravityDirection = 'normal';
  state.gravityShiftActive = false;
  state.gravityShiftTimer = 0;
  state.movingObstacles = [];
  resetPowerUps(state);
  state.player = createInitialPlayer();

  setupMemoryRound(state, 1, randomFn);
  return state;
}

/**
 * Restarts Level 3 cleanly after failure or completion.
 *
 * @param {object} state
 * @param {() => number} [randomFn=Math.random]
 * @returns {object}
 */
export function retryLevel3(state, randomFn = Math.random) {
  return startLevel3(state, randomFn);
}

/**
 * Transitions Level 3 into failed state with calculated accuracy.
 *
 * @param {object} state
 * @param {string} reason
 */
function failLevel3(state, reason) {
  triggerGameOver(state, reason);
  syncAccuracyState(
    state,
    state.correctSelections,
    state.incorrectSelections,
    0
  );
}

/**
 * Advances Level 3 timer, preview highlight sequence, and round transition timer.
 *
 * @param {object} state
 * @param {number} dt
 * @param {() => number} [randomFn=Math.random]
 * @returns {object}
 */
export function updateLevel3(state, dt = 0, randomFn = Math.random) {
  if (!state || state.status !== 'playing' || state.currentLevel !== 3) {
    return state;
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  state.timer += safeDt;
  state.levelTimer = Math.max(0, state.levelTimer - safeDt);

  if (state.levelTimer <= 0) {
    failLevel3(state, 'Time expired!');
    return state;
  }

  if (state.roundTransitionTimer > 0) {
    state.roundTransitionTimer = Math.max(0, state.roundTransitionTimer - safeDt);
    if (state.roundTransitionTimer === 0) {
      setupMemoryRound(state, state.memoryRound + 1, randomFn);
    }
    return state;
  }

  if (state.memoryPreviewActive) {
    state.previewElapsed += safeDt;
    const stepIndex = Math.floor(state.previewElapsed / state.previewDuration);

    if (stepIndex >= state.memorySequence.length) {
      state.memoryPreviewActive = false;
      state.memoryInputActive = true;
      state.previewStepIndex = -1;
      state.memoryFeedback = 'Your turn! Repeat the melody in order.';
    } else {
      state.previewStepIndex = stepIndex;
    }
  }

  return state;
}

/**
 * Evaluates a player note selection during the memory input phase.
 *
 * @param {object} state
 * @param {string} pitch
 * @returns {{ matched: boolean, completedRound: boolean, completedLevel: boolean }}
 */
export function submitMemoryNote(state, pitch) {
  if (
    !state ||
    state.status !== 'playing' ||
    state.currentLevel !== 3 ||
    state.memoryPreviewActive ||
    !state.memoryInputActive
  ) {
    return { matched: false, completedRound: false, completedLevel: false };
  }

  const roundConfig = getLevel3RoundConfig(state.memoryRound);
  const expectedPitch = state.memorySequence[state.memoryProgress];

  if (pitch === expectedPitch) {
    state.playerSequence.push(pitch);
    state.memoryProgress += 1;
    state.correctSelections += 1;
    state.correctCatches += 1;
    state.caughtNotes += 1;
    updateCombo(state);
    addScore(state, roundConfig.pointsPerNote, { applyCombo: true });
    checkAchievements(state);

    const completedRound = state.memoryProgress >= state.memorySequence.length;

    if (completedRound) {
      addScore(state, roundConfig.completionBonus, { applyCombo: false, isPureBonus: true });
      syncAccuracyState(
        state,
        state.correctSelections,
        state.incorrectSelections,
        0
      );

      if (state.memoryRound < state.totalRounds) {
        state.memoryInputActive = false;
        state.roundTransitionTimer = LEVEL3_ROUND_TRANSITION_DELAY;
        state.memoryFeedback = `Round ${state.memoryRound} Complete! +${roundConfig.completionBonus} bonus!`;
        return { matched: true, completedRound: true, completedLevel: false };
      }

      state.memoryInputActive = false;
      state.status = 'level-complete';
      state.stars = calculateStars(state.accuracy);
      state.memoryFeedback = 'Echo Forest Mastered!';
      if (!state.levelsCompleted.includes(3)) {
        state.levelsCompleted.push(3);
      }
      finalizeLevelCompletion(state);
      return { matched: true, completedRound: true, completedLevel: true };
    }

    syncAccuracyState(
      state,
      state.correctSelections,
      state.incorrectSelections,
      0
    );
    state.memoryFeedback = `Great! ${pitch} matched (${state.memoryProgress}/${state.memorySequence.length}).`;
    return { matched: true, completedRound: false, completedLevel: false };
  }

  const mistakeRes = registerMistake(state, {
    kind: 'incorrect-memory',
    reason: 'Too many incorrect memory selections!',
    scorePenalty: 5,
    bypassShield: true,
  });
  state.incorrectSelections += 1;
  state.incorrectCatches += 1;
  state.playerSequence = [];
  state.memoryProgress = 0;
  syncAccuracyState(
    state,
    state.correctSelections,
    state.incorrectSelections,
    0
  );
  state.memoryFeedback = `Oops! ${pitch} was wrong. Repeat from step 1!`;

  if (mistakeRes.gameOver || checkGameOver(state)) {
    failLevel3(state, 'Too many incorrect memory selections!');
  }

  return { matched: false, completedRound: false, completedLevel: false };
}
