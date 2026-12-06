import {
  STAGE_HEIGHT,
  STAGE_WIDTH,
  createInitialPlayer,
  syncCatcherPosition,
} from './player.js';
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
} from './difficulty.js';
import { calculateAccuracy, calculateStars } from './level1.js';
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

export const LEVEL2_TIME_LIMIT = 90;
export const LEVEL2_TOTAL_LANES = 4;
export const LEVEL2_TOTAL_ROUNDS = 3;
export const LEVEL2_MAX_MISTAKES = 5;
export const LEVEL2_REQUIRED_SCORE = 120;
export const LANE_SIDE_MARGIN = 80;
export const LANE_GLIDE_SPEED = 1150;

export const LANE_CONFIGS = Object.freeze([
  Object.freeze({ index: 0, label: 'LANE 1', color: '#ff4ecd', accentColor: '#be185d' }),
  Object.freeze({ index: 1, label: 'LANE 2', color: '#38f2e5', accentColor: '#0e7490' }),
  Object.freeze({ index: 2, label: 'LANE 3', color: '#a78bfa', accentColor: '#6d28d9' }),
  Object.freeze({ index: 3, label: 'LANE 4', color: '#ffd166', accentColor: '#d97706' }),
]);

export const LEVEL2_ROUND_CONFIGS = Object.freeze([
  Object.freeze({
    round: 1,
    requiredNotes: 6,
    noteSpeed: 180,
    spawnInterval: 1.1,
    redNoteChance: 0.2,
    multiSpawnChance: 0,
    completionBonus: 40,
  }),
  Object.freeze({
    round: 2,
    requiredNotes: 8,
    noteSpeed: 225,
    spawnInterval: 0.88,
    redNoteChance: 0.3,
    multiSpawnChance: 0.25,
    completionBonus: 65,
  }),
  Object.freeze({
    round: 3,
    requiredNotes: 10,
    noteSpeed: 270,
    spawnInterval: 0.72,
    redNoteChance: 0.35,
    multiSpawnChance: 0.5,
    completionBonus: 100,
  }),
]);

/**
 * Returns the configuration for a 1-based Level 2 round number.
 *
 * @param {number} roundNumber
 * @returns {object}
 */
export function getLevel2RoundConfig(roundNumber) {
  const index = Math.min(
    LEVEL2_ROUND_CONFIGS.length - 1,
    Math.max(0, (Number(roundNumber) || 1) - 1)
  );
  return LEVEL2_ROUND_CONFIGS[index];
}

/**
 * Computes evenly spaced horizontal center positions for the vertical lanes.
 *
 * @param {number} [stageWidth=STAGE_WIDTH]
 * @param {number} [totalLanes=LEVEL2_TOTAL_LANES]
 * @param {number} [sideMargin=LANE_SIDE_MARGIN]
 * @returns {Array<number>}
 */
export function calculateLanePositions(
  stageWidth = STAGE_WIDTH,
  totalLanes = LEVEL2_TOTAL_LANES,
  sideMargin = LANE_SIDE_MARGIN
) {
  const usableWidth = stageWidth - sideMargin * 2;
  const laneWidth = usableWidth / totalLanes;
  const positions = [];

  for (let i = 0; i < totalLanes; i += 1) {
    positions.push(sideMargin + laneWidth * (i + 0.5));
  }

  return positions;
}

/**
 * Aligns the player's horizontal position immediately to the active lane center.
 *
 * @param {object} state
 */
function snapPlayerToActiveLane(state) {
  if (!state?.player || !Array.isArray(state.lanePositions)) {
    return;
  }

  const centerX = state.lanePositions[state.activeLane] ?? STAGE_WIDTH / 2;
  state.player.x = centerX - state.player.width / 2;
  state.player.direction = 'idle';
  syncCatcherPosition(state.player);
}

/**
 * Initializes or resets all Level 2 (Neon Beat City) state properties.
 *
 * @param {object} state
 * @returns {object}
 */
export function startLevel2(state) {
  const round1 = getLevel2RoundConfig(1);
  const roundDiff = applyDifficultyForLevel(state, 2, 1);

  state.currentLevel = 2;
  state.status = 'playing';
  resetLevelScoring(state);
  resetHealth(state, state.selectedDifficulty, 2);
  state.timer = 0;
  state.caughtNotes = 0;
  state.missedNotes = 0;
  state.currentRound = 1;
  state.totalRounds = LEVEL2_ROUND_CONFIGS.length;
  state.correctCatches = 0;
  state.incorrectCatches = 0;
  state.levelTimer = getScaledLevelTime(LEVEL2_TIME_LIMIT, state);
  state.accuracy = 100;
  state.maxMistakes = roundDiff.mistakeLimit;
  state.requiredScore = LEVEL2_REQUIRED_SCORE;
  state.stars = 0;
  state.failReason = '';
  state.activeNotes = [];
  state.totalLanes = LEVEL2_TOTAL_LANES;
  state.lanePositions = calculateLanePositions(STAGE_WIDTH, LEVEL2_TOTAL_LANES);
  state.activeLane = 1;
  state.laneProgress = 0;
  state.requiredNotes = clampSafe(
    round1.requiredNotes + roundDiff.sequenceLengthOffset,
    4,
    14
  );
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
  snapPlayerToActiveLane(state);

  return state;
}

/**
 * Restarts Level 2 cleanly after failure or completion.
 *
 * @param {object} state
 * @returns {object}
 */
export function retryLevel2(state) {
  return startLevel2(state);
}

/**
 * Moves the player's active lane left (-1) or right (+1), clamped within [0, totalLanes - 1].
 *
 * @param {object} state
 * @param {number} delta
 * @returns {number} Active lane index.
 */
export function switchLane(state, delta) {
  const isLaneMode =
    state &&
    state.status === 'playing' &&
    (state.currentLevel === 2 || (state.currentLevel === 5 && state.finalStage === 2));

  if (!isLaneMode) {
    return state?.activeLane ?? 0;
  }

  const maxLane = Math.max(0, (state.totalLanes || LEVEL2_TOTAL_LANES) - 1);
  const nextLane = Math.max(0, Math.min(maxLane, state.activeLane + delta));

  if (nextLane !== state.activeLane) {
    state.activeLane = nextLane;
    if (state.player) {
      state.player.facing = delta < 0 ? 'left' : 'right';
      state.player.direction = state.player.facing;
      state.player.turnFlash = 1;
    }
  }

  return state.activeLane;
}

/**
 * Smoothly glides the player toward the active lane center position.
 *
 * @param {object} state
 * @param {number} dt
 */
export function updateLevel2Player(state, dt = 0) {
  if (!state?.player || !Array.isArray(state.lanePositions)) {
    return;
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  const { player } = state;
  const laneCenter = state.lanePositions[state.activeLane] ?? STAGE_WIDTH / 2;
  const targetX = Math.max(
    0,
    Math.min(STAGE_WIDTH - player.width, laneCenter - player.width / 2)
  );
  const diff = targetX - player.x;

  if (Math.abs(diff) <= 0.5) {
    player.x = targetX;
    player.direction = 'idle';
  } else {
    const step = Math.sign(diff) * Math.min(Math.abs(diff), LANE_GLIDE_SPEED * safeDt);
    player.x += step;
    player.direction = diff < 0 ? 'left' : 'right';
    player.animTime += safeDt;
  }

  if (player.turnFlash > 0) {
    player.turnFlash = Math.max(0, player.turnFlash - safeDt * 5.5);
  }

  syncCatcherPosition(player);
}

/**
 * Spawns a single note centered inside one of the four lanes.
 *
 * @param {object} state
 * @param {object} [options]
 * @returns {object|null}
 */
export function spawnLevel2Note(state, options = {}) {
  if (!state || state.status !== 'playing' || !Array.isArray(state.activeNotes)) {
    return null;
  }

  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;
  const totalLanes = state.totalLanes || LEVEL2_TOTAL_LANES;
  const lanePositions = state.lanePositions || calculateLanePositions();
  const roundConfig = getLevel2RoundConfig(state.currentRound);

  const lane =
    typeof options.lane === 'number'
      ? Math.max(0, Math.min(totalLanes - 1, options.lane))
      : Math.floor(randomFn() * totalLanes);

  let noteType = options.type;
  if (!noteType) {
    const roll = randomFn();
    const distractorOffset = state.currentRoundDifficulty?.distractorOffset ?? 0;
    const redChance = clampSafe(roundConfig.redNoteChance + distractorOffset, 0.1, 0.45);
    if (roll < redChance) {
      noteType = 'red';
    } else {
      noteType = pickSpecialCollectibleType(randomFn);
    }
  }

  const isSpecial = SPECIAL_NOTE_TYPES.includes(noteType);
  const laneStyle = LANE_CONFIGS[lane] || LANE_CONFIGS[0];
  const color = isSpecial
    ? undefined
    : noteType === 'red'
      ? '#ff4d6d'
      : noteType === 'golden'
        ? '#ffd166'
        : laneStyle.color;
  const accentColor = isSpecial
    ? undefined
    : noteType === 'red'
      ? '#9f1239'
      : noteType === 'golden'
        ? '#f59e0b'
        : laneStyle.accentColor;

  const baseNote = createNote({
    type: noteType,
    lane,
    color,
    accentColor,
    speed: options.speed ?? getScaledNoteSpeed(roundConfig.noteSpeed, state, false),
    y: options.y ?? 0,
    stageWidth: STAGE_WIDTH,
    randomFn,
  });

  if (state.slowMotionActive) {
    applySlowMotionToEntity(baseNote, state.slowMotionFactor);
  }

  // Center the note cleanly inside its assigned lane
  const laneCenter = lanePositions[lane] ?? STAGE_WIDTH / 2;
  baseNote.x = Math.max(
    0,
    Math.min(STAGE_WIDTH - baseNote.width, laneCenter - baseNote.width / 2)
  );

  state.activeNotes.push(baseNote);
  return baseNote;
}

/**
 * Spawns a round-appropriate wave (single note in Round 1; occasional multi-lane notes in Rounds 2-3).
 *
 * @param {object} state
 * @param {number|null} [lastLane=null]
 * @param {() => number} [randomFn=Math.random]
 * @returns {number} Lane index of the primary spawned note.
 */
export function spawnLevel2Wave(state, lastLane = null, randomFn = Math.random) {
  const totalLanes = state.totalLanes || LEVEL2_TOTAL_LANES;
  const roundConfig = getLevel2RoundConfig(state.currentRound);

  const candidateLanes = [0, 1, 2, 3].filter((lane) => lane !== lastLane);
  const primaryLane =
    candidateLanes[Math.floor(randomFn() * candidateLanes.length)] ??
    Math.floor(randomFn() * totalLanes);

  const primaryType = randomFn() < 0.16 ? 'golden' : 'normal';
  spawnLevel2Note(state, { lane: primaryLane, type: primaryType, randomFn });

  if (randomFn() < roundConfig.multiSpawnChance) {
    const otherLanes = [0, 1, 2, 3].filter((lane) => lane !== primaryLane);
    const secondaryLane = otherLanes[Math.floor(randomFn() * otherLanes.length)];
    const secondaryType =
      randomFn() < 0.72 ? 'red' : randomFn() < 0.25 ? 'golden' : 'normal';
    spawnLevel2Note(state, { lane: secondaryLane, type: secondaryType, randomFn });
  }

  return primaryLane;
}

/**
 * Transitions Level 2 into failed state with summary accuracy.
 *
 * @param {object} state
 * @param {string} reason
 */
function failLevel2(state, reason) {
  triggerGameOver(state, reason);
  syncAccuracyState(
    state,
    state.correctCatches,
    state.incorrectCatches,
    state.missedNotes
  );
}

/**
 * Advances Level 2 player glide, timer, falling lane notes, collisions, and round/level progress.
 *
 * @param {object} state
 * @param {number} dt
 * @param {number} [stageHeight=STAGE_HEIGHT]
 * @returns {object}
 */
export function updateLevel2(state, dt = 0, stageHeight = STAGE_HEIGHT) {
  if (!state || state.status !== 'playing') {
    return state;
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  state.timer += safeDt;
  state.levelTimer = Math.max(0, state.levelTimer - safeDt);
  updatePowerUps(state, safeDt);

  updateLevel2Player(state, safeDt);

  if (state.levelTimer <= 0) {
    failLevel2(state, 'Time expired!');
    return state;
  }

  const catcher = state.player?.catcher;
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

      if (note.isCollectible) {
        updateCombo(state);
        applyCollectedNoteEffect(state, note);
        state.caughtNotes += 1;
        state.correctCatches += 1;
        state.laneProgress += 1;
        checkAchievements(state);

        if (state.laneProgress >= state.requiredNotes) {
          roundJustCompleted = true;
          break;
        }
      } else {
        const mistakeRes = registerMistake(state, {
          kind: 'red-hazard',
          reason: 'Too many incorrect notes caught!',
          eventId: note.id ? `l2-catch-${note.id}` : null,
          scorePenalty: 5,
        });
        if (!mistakeRes.protectedByShield && !mistakeRes.ignoredDuplicate) {
          state.incorrectCatches += 1;
        }
        if (mistakeRes.gameOver || checkGameOver(state)) {
          failLevel2(state, state.failReason || 'Too many incorrect notes caught!');
          return state;
        }
      }
      continue;
    }

    if (note.y >= stageHeight) {
      if (note.isCollectible) {
        const missRes = registerMistake(state, {
          kind: 'missed-note',
          reason: 'Missed too many lane notes!',
          eventId: note.id ? `l2-miss-${note.id}` : null,
          scorePenalty: 0,
        });
        if (missRes.gameOver) {
          failLevel2(state, state.failReason || 'Missed too many lane notes!');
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
    const roundConfig = getLevel2RoundConfig(state.currentRound);
    addScore(state, roundConfig.completionBonus, { applyCombo: false, isPureBonus: true });

    if (state.currentRound < state.totalRounds) {
      restoreHealth(state, 1, `L2-R${state.currentRound}`);
      state.currentRoundMistakes = 0;
      const nextRound = getLevel2RoundConfig(state.currentRound + 1);
      const nextDiff = applyDifficultyForLevel(state, 2, nextRound.round);
      state.currentRound = nextRound.round;
      state.laneProgress = 0;
      state.requiredNotes = clampSafe(
        nextRound.requiredNotes + nextDiff.sequenceLengthOffset,
        4,
        14
      );
      state.activeNotes = [];
    } else if (state.score >= state.requiredScore) {
      state.status = 'level-complete';
      state.activeNotes = [];
      state.stars = calculateStars(state.accuracy);
      if (!state.levelsCompleted.includes(2)) {
        state.levelsCompleted.push(2);
      }
      finalizeLevelCompletion(state);
      if (state.player) {
        state.player.direction = 'idle';
      }
    } else {
      failLevel2(state, 'Required score not reached!');
    }
    return state;
  }

  state.activeNotes = remainingNotes;
  return state;
}
