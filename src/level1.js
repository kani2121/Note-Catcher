import { createInitialPlayer, STAGE_HEIGHT, STAGE_WIDTH } from './player.js';
import {
  SPECIAL_NOTE_TYPES,
  checkRectCollision,
  createNote,
  pickSpecialCollectibleType,
} from './notes.js';
import {
  applyCollectedNoteEffect,
  applySlowMotionToEntity,
  resetPowerUps,
  tryConsumeShield,
  updatePowerUps,
} from './powerups.js';
import {
  applyDifficultyForLevel,
  clampSafe,
  getScaledLevelTime,
  getScaledNoteSpeed,
  getScaledSequenceLength,
} from './difficulty.js';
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
  restoreHealth,
  triggerGameOver,
} from './health.js';

export const LEVEL1_TIME_LIMIT = 90;
export const LEVEL1_MAX_MISTAKES = 5;
export const LEVEL1_REQUIRED_SCORE = 100;
export const LEVEL1_TOTAL_ROUNDS = 3;

export const MUSICAL_PITCHES = Object.freeze(['C', 'D', 'E', 'F', 'G', 'A', 'B']);

export const PITCH_STYLES = Object.freeze({
  C: Object.freeze({ color: '#ff4ecd', accentColor: '#be185d', label: 'C' }),
  D: Object.freeze({ color: '#fb923c', accentColor: '#c2410c', label: 'D' }),
  E: Object.freeze({ color: '#ffd166', accentColor: '#d97706', label: 'E' }),
  F: Object.freeze({ color: '#4ade80', accentColor: '#15803d', label: 'F' }),
  G: Object.freeze({ color: '#38f2e5', accentColor: '#0e7490', label: 'G' }),
  A: Object.freeze({ color: '#60a5fa', accentColor: '#1d4ed8', label: 'A' }),
  B: Object.freeze({ color: '#c084fc', accentColor: '#6d28d9', label: 'B' }),
});

export const ROUND_CONFIGS = Object.freeze([
  Object.freeze({
    round: 1,
    sequenceLength: 3,
    spawnInterval: 1.2,
    noteSpeed: 155,
    distractorChance: 0.25,
    completionBonus: 30,
  }),
  Object.freeze({
    round: 2,
    sequenceLength: 4,
    spawnInterval: 0.95,
    noteSpeed: 190,
    distractorChance: 0.4,
    completionBonus: 50,
  }),
  Object.freeze({
    round: 3,
    sequenceLength: 5,
    spawnInterval: 0.75,
    noteSpeed: 225,
    distractorChance: 0.55,
    completionBonus: 75,
  }),
]);

/**
 * Returns the configuration for the given 1-based round number.
 *
 * @param {number} roundNumber
 * @returns {object}
 */
export function getRoundConfig(roundNumber) {
  const index = Math.min(
    ROUND_CONFIGS.length - 1,
    Math.max(0, (Number(roundNumber) || 1) - 1)
  );
  return ROUND_CONFIGS[index];
}

/**
 * Generates a musical pitch sequence of the requested length.
 *
 * @param {number} length
 * @param {() => number} [randomFn=Math.random]
 * @returns {Array<string>}
 */
export function generateSequence(length = 3, randomFn = Math.random) {
  const sequence = [];
  for (let i = 0; i < length; i += 1) {
    let pitch = MUSICAL_PITCHES[Math.floor(randomFn() * MUSICAL_PITCHES.length)];
    // Avoid immediate repeats when possible so sequences feel musical
    if (i > 0 && pitch === sequence[i - 1]) {
      const nextIdx = (MUSICAL_PITCHES.indexOf(pitch) + 2) % MUSICAL_PITCHES.length;
      pitch = MUSICAL_PITCHES[nextIdx];
    }
    sequence.push(pitch);
  }
  return sequence;
}

/**
 * Reusable validation helper checking whether a caught note pitch matches
 * the next required pitch in the active target sequence.
 *
 * @param {Array<string>} targetSequence
 * @param {number} sequenceProgress
 * @param {string|null} caughtPitch
 * @returns {{ isValid: boolean, expectedPitch: string|null, nextProgress: number, roundCompleted: boolean }}
 */
export function validateNoteSequenceCatch(
  targetSequence,
  sequenceProgress,
  caughtPitch
) {
  if (
    !Array.isArray(targetSequence) ||
    sequenceProgress < 0 ||
    sequenceProgress >= targetSequence.length
  ) {
    return {
      isValid: false,
      expectedPitch: null,
      nextProgress: 0,
      roundCompleted: false,
    };
  }

  const expectedPitch = targetSequence[sequenceProgress];
  if (caughtPitch === expectedPitch) {
    const nextProgress = sequenceProgress + 1;
    return {
      isValid: true,
      expectedPitch,
      nextProgress,
      roundCompleted: nextProgress >= targetSequence.length,
    };
  }

  return {
    isValid: false,
    expectedPitch,
    nextProgress: 0,
    roundCompleted: false,
  };
}

/**
 * Calculates percentage accuracy from catches and missed target notes.
 *
 * @param {number} correctCatches
 * @param {number} incorrectCatches
 * @param {number} missedNotes
 * @returns {number} Integer percentage from 0 to 100.
 */
export function calculateAccuracy(
  correctCatches = 0,
  incorrectCatches = 0,
  missedNotes = 0
) {
  const total = correctCatches + incorrectCatches + missedNotes;
  if (total <= 0) {
    return 100;
  }
  return Math.round((correctCatches / total) * 100);
}

/**
 * Awards 1 to 3 stars based on level accuracy.
 *
 * @param {number} accuracy
 * @returns {number}
 */
export function calculateStars(accuracy) {
  if (accuracy >= 90) return 3;
  if (accuracy >= 70) return 2;
  return 1;
}

/**
 * Prepares a specific round's sequence and clears old falling notes.
 *
 * @param {object} state
 * @param {number} roundNumber
 * @param {() => number} [randomFn=Math.random]
 */
function setupRound(state, roundNumber, randomFn = Math.random) {
  const config = getRoundConfig(roundNumber);
  applyDifficultyForLevel(state, 1, config.round);
  const seqLen = getScaledSequenceLength(config.sequenceLength, state);
  const sequence = generateSequence(seqLen, randomFn);

  state.currentRound = config.round;
  state.targetSequence = sequence;
  state.noteSequence = [...sequence];
  state.sequenceProgress = 0;
  state.activeNotes = [];
}

/**
 * Initializes or resets all Level 1 (Melody Garden) gameplay properties.
 *
 * @param {object} state
 * @param {() => number} [randomFn=Math.random]
 * @returns {object}
 */
export function startLevel1(state, randomFn = Math.random) {
  const roundDiff = applyDifficultyForLevel(state, 1, 1);

  state.currentLevel = 1;
  state.status = 'playing';
  resetLevelScoring(state);
  resetHealth(state, state.selectedDifficulty, 1);
  state.timer = 0;
  state.caughtNotes = 0;
  state.missedNotes = 0;
  state.totalRounds = LEVEL1_TOTAL_ROUNDS;
  state.correctCatches = 0;
  state.incorrectCatches = 0;
  state.levelTimer = getScaledLevelTime(LEVEL1_TIME_LIMIT, state);
  state.accuracy = 100;
  state.maxMistakes = roundDiff.mistakeLimit;
  state.requiredScore = LEVEL1_REQUIRED_SCORE;
  state.stars = 0;
  state.failReason = '';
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

  setupRound(state, 1, randomFn);
  return state;
}

/**
 * Retries Level 1 cleanly after failure or completion.
 *
 * @param {object} state
 * @param {() => number} [randomFn=Math.random]
 * @returns {object}
 */
export function retryLevel1(state, randomFn = Math.random) {
  return startLevel1(state, randomFn);
}

/**
 * Spawns a pitch-labeled note for Melody Garden using the current round's speed.
 *
 * @param {object} state
 * @param {object} [options]
 * @returns {object|null}
 */
export function spawnLevel1Note(state, options = {}) {
  if (!state || state.status !== 'playing' || !Array.isArray(state.activeNotes)) {
    return null;
  }

  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;
  const roundConfig = getRoundConfig(state.currentRound);
  const nextRequiredPitch = state.targetSequence?.[state.sequenceProgress] || 'C';

  let noteType = options.type;
  let pitch = options.pitch;

  if (!noteType && !pitch) {
    const picked = pickSpecialCollectibleType(randomFn);
    if (SPECIAL_NOTE_TYPES.includes(picked)) {
      noteType = picked;
    }
  }

  const isSpecialPowerUp = SPECIAL_NOTE_TYPES.includes(noteType);

  if (!isSpecialPowerUp && !pitch) {
    const distractorOffset = state.currentRoundDifficulty?.distractorOffset ?? 0;
    const effectiveDistractor = clampSafe(
      roundConfig.distractorChance + distractorOffset,
      0.1,
      0.7
    );
    const isDistractor = randomFn() < effectiveDistractor;
    if (!isDistractor) {
      pitch = nextRequiredPitch;
      if (!noteType) {
        noteType = randomFn() < 0.2 ? 'golden' : 'normal';
      }
    } else {
      const otherPitches = MUSICAL_PITCHES.filter((p) => p !== nextRequiredPitch);
      pitch = otherPitches[Math.floor(randomFn() * otherPitches.length)];
      if (!noteType) {
        noteType = randomFn() < 0.25 ? 'red' : 'normal';
      }
    }
  } else if (!noteType) {
    noteType = 'normal';
  }

  const pitchStyle = PITCH_STYLES[pitch] || PITCH_STYLES.C;
  const color = isSpecialPowerUp
    ? undefined
    : noteType === 'red'
      ? '#ff4d6d'
      : noteType === 'golden'
        ? '#ffd166'
        : pitchStyle.color;
  const accentColor = isSpecialPowerUp
    ? undefined
    : noteType === 'red'
      ? '#9f1239'
      : noteType === 'golden'
        ? '#f59e0b'
        : pitchStyle.accentColor;

  const note = createNote({
    type: noteType,
    pitch: isSpecialPowerUp ? null : pitch,
    color,
    accentColor,
    x: options.x,
    y: options.y ?? 0,
    speed: options.speed ?? getScaledNoteSpeed(roundConfig.noteSpeed, state, false),
    stageWidth: options.stageWidth ?? STAGE_WIDTH,
    randomFn,
  });

  if (state.slowMotionActive) {
    applySlowMotionToEntity(note, state.slowMotionFactor);
  }

  state.activeNotes.push(note);
  return note;
}

/**
 * Transitions Level 1 to failed state with accurate summary metrics.
 *
 * @param {object} state
 * @param {string} reason
 */
function failLevel1(state, reason) {
  triggerGameOver(state, reason);
  syncAccuracyState(
    state,
    state.correctCatches,
    state.incorrectCatches,
    state.missedNotes
  );
}

/**
 * Updates Level 1 timer, falling notes, sequence validation, round progression,
 * and win/loss conditions.
 *
 * @param {object} state
 * @param {number} dt
 * @param {number} [stageHeight=STAGE_HEIGHT]
 * @param {() => number} [randomFn=Math.random]
 * @returns {object}
 */
export function updateLevel1(
  state,
  dt = 0,
  stageHeight = STAGE_HEIGHT,
  randomFn = Math.random
) {
  if (!state || state.status !== 'playing') {
    return state;
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  state.timer += safeDt;
  state.levelTimer = Math.max(0, state.levelTimer - safeDt);
  updatePowerUps(state, safeDt);

  if (state.levelTimer <= 0) {
    failLevel1(state, 'Time expired!');
    return state;
  }

  const catcher = state.player?.catcher;
  const expectedPitchNow = state.targetSequence?.[state.sequenceProgress] || null;
  const remainingNotes = [];
  let roundJustCompleted = false;

  for (const note of state.activeNotes) {
    if (!note || note.collected) {
      continue;
    }

    note.y += note.speed * safeDt;

    if (catcher && checkRectCollision(catcher, note)) {
      note.collected = true;
      note.active = false;

      if (SPECIAL_NOTE_TYPES.includes(note.type)) {
        state.caughtNotes += 1;
        state.correctCatches += 1;
        updateCombo(state);
        applyCollectedNoteEffect(state, note, randomFn);
        checkAchievements(state);
        continue;
      }

      const caughtPitch = note.type === 'red' ? null : note.pitch;
      const validation = validateNoteSequenceCatch(
        state.targetSequence,
        state.sequenceProgress,
        caughtPitch
      );

      if (validation.isValid) {
        updateCombo(state);
        addScore(state, note.points, {
          applyCombo: true,
          isPureBonus: note.type === 'golden',
        });
        state.caughtNotes += 1;
        state.correctCatches += 1;
        state.sequenceProgress = validation.nextProgress;
        checkAchievements(state);

        if (validation.roundCompleted) {
          roundJustCompleted = true;
          break;
        }
      } else {
        const mistakeRes = registerMistake(state, {
          kind: note.type === 'red' ? 'red-hazard' : 'incorrect-sequence',
          reason: 'Too many incorrect notes caught!',
          eventId: note.id ? `l1-catch-${note.id}` : null,
          scorePenalty: 5,
        });
        if (!mistakeRes.protectedByShield && !mistakeRes.ignoredDuplicate) {
          state.incorrectCatches += 1;
          state.sequenceProgress = 0;
        }
        if (mistakeRes.gameOver || checkGameOver(state)) {
          failLevel1(state, state.failReason || 'Too many incorrect notes caught!');
          return state;
        }
      }
      continue;
    }

    if (note.y >= stageHeight) {
      // Only count a missed note if it was the currently required target pitch
      if (note.type !== 'red' && note.pitch === expectedPitchNow) {
        const missRes = registerMistake(state, {
          kind: 'missed-note',
          reason: 'Missed too many sequence notes!',
          eventId: note.id ? `l1-miss-${note.id}` : null,
          scorePenalty: 0,
        });
        if (missRes.gameOver) {
          failLevel1(state, state.failReason || 'Missed too many sequence notes!');
          return state;
        }
      }
      continue;
    }

    remainingNotes.push(note);
  }

  syncAccuracyState(
    state,
    state.correctCatches,
    state.incorrectCatches,
    state.missedNotes
  );

  if (roundJustCompleted) {
    const roundConfig = getRoundConfig(state.currentRound);
    addScore(state, roundConfig.completionBonus, { applyCombo: false, isPureBonus: true });

    if (state.currentRound < state.totalRounds) {
      restoreHealth(state, 1, `L1-R${state.currentRound}`);
      state.currentRoundMistakes = 0;
      setupRound(state, state.currentRound + 1, randomFn);
    } else if (state.score >= state.requiredScore) {
      state.status = 'level-complete';
      state.activeNotes = [];
      state.stars = calculateStars(state.accuracy);
      if (!state.levelsCompleted.includes(1)) {
        state.levelsCompleted.push(1);
      }
      finalizeLevelCompletion(state);
      if (state.player) {
        state.player.direction = 'idle';
      }
    } else {
      failLevel1(state, 'Required score not reached!');
    }
    return state;
  }

  state.activeNotes = remainingNotes;
  return state;
}
