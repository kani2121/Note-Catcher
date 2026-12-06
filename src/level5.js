import {
  STAGE_HEIGHT,
  STAGE_WIDTH,
  createInitialPlayer,
  syncCatcherPosition,
  updatePlayerMovement,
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
  deactivateSlowMotion,
  resetPowerUps,
  tryConsumeShield,
  updatePowerUps,
} from './powerups.js';
import {
  SAFE_LIMITS,
  applyDifficultyForLevel,
  clampSafe,
  getScaledLevelTime,
  getScaledNoteSpeed,
  getScaledPreviewDuration,
  getScaledSequenceLength,
} from './difficulty.js';
import {
  MUSICAL_PITCHES,
  PITCH_STYLES,
  calculateAccuracy,
  calculateStars,
  generateSequence,
  validateNoteSequenceCatch,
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
  restoreHealth,
  triggerGameOver,
} from './health.js';
import {
  LANE_CONFIGS,
  calculateLanePositions,
  updateLevel2Player,
} from './level2.js';
import {
  GRAVITY_COOLDOWN_DURATION,
  GRAVITY_SHIFT_DURATION,
  GRAVITY_WARNING_DURATION,
  GRAVITY_ZONE,
  PLAYER_INVULN_DURATION,
  activateGravityShift,
  createCosmicObstacles,
  createCosmicPaths,
  deactivateGravityShift,
  evaluateCubicBezier,
  updateCosmicObstacles,
} from './level4.js';

export const LEVEL5_TIME_LIMIT = 150;
export const LEVEL5_MAX_MISTAKES = 6;
export const LEVEL5_TOTAL_STAGES = 4;
export const STAGE_INTRO_DURATION = 1.6;

export const FINAL_STAGE_CONFIGS = Object.freeze([
  Object.freeze({
    stage: 1,
    title: 'Melody Recognition',
    description: 'Catch the royal musical sequence in exact order!',
    sequenceLength: 4,
    noteSpeed: 165,
    spawnInterval: 1.05,
    completionBonus: 50,
  }),
  Object.freeze({
    stage: 2,
    title: 'Neon Lane Performance',
    description: 'Switch across the 4 royal beat lanes and dodge red hazards!',
    requiredNotes: 6,
    noteSpeed: 215,
    spawnInterval: 0.85,
    redNoteChance: 0.28,
    completionBonus: 70,
  }),
  Object.freeze({
    stage: 3,
    title: 'Echo Memory Performance',
    description: 'Watch the royal echo pattern, then repeat it from memory!',
    sequenceLength: 4,
    previewDuration: 0.7,
    pointsPerNote: 20,
    completionBonus: 80,
  }),
  Object.freeze({
    stage: 4,
    title: 'Cosmic Final Performance',
    description: 'Ride curved starlight paths through gravity shifts and barriers!',
    requiredNotes: 6,
    curveSpeed: 0.25,
    spawnInterval: 0.95,
    redNoteChance: 0.22,
    completionBonus: 100,
  }),
  Object.freeze({
    stage: 5,
    title: 'Final Boss Melody',
    description: 'Complete the grand 5-note Final Melody to restore the music world!',
    sequenceLength: 5,
    noteSpeed: 185,
    spawnInterval: 0.95,
    completionBonus: 150,
  }),
]);

/**
 * Returns the configuration for a 1-based Level 5 stage (1..4 or 5 for Final Melody).
 *
 * @param {number} stageNumber
 * @returns {object}
 */
export function getFinalStageConfig(stageNumber) {
  const index = Math.min(
    FINAL_STAGE_CONFIGS.length - 1,
    Math.max(0, (Number(stageNumber) || 1) - 1)
  );
  return FINAL_STAGE_CONFIGS[index];
}

/**
 * Creates pre-allocated royal castle environment decorations for Level 5.
 *
 * @returns {object}
 */
export function createCastleEnvironment() {
  const sparkles = Array.from({ length: 36 }, (_, i) => ({
    x: (i * 157 + 42) % STAGE_WIDTH,
    y: (i * 89 + 30) % (STAGE_HEIGHT - 40),
    speedY: 14 + (i % 4) * 5,
    radius: 1.5 + (i % 3) * 0.9,
    phase: i * 0.65,
    color: i % 2 === 0 ? '#ffd166' : '#c084fc',
  }));

  const chandeliers = [
    { x: 240, y: 36, swayPhase: 0 },
    { x: 480, y: 28, swayPhase: 1.1 },
    { x: 720, y: 36, swayPhase: 2.2 },
  ];

  const beams = [
    { x: 180, width: 90, phase: 0 },
    { x: 480, width: 115, phase: 1.2 },
    { x: 780, width: 90, phase: 2.4 },
  ];

  return { sparkles, chandeliers, beams };
}

/**
 * Updates royal castle sparkles gently in place.
 *
 * @param {object} env
 * @param {number} dt
 */
export function updateCastleEnvironment(env, dt = 0) {
  if (!env || !Array.isArray(env.sparkles)) {
    return;
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  for (const s of env.sparkles) {
    s.y -= s.speedY * safeDt;
    if (s.y < -12) {
      s.y = STAGE_HEIGHT - 24;
    }
  }
}

/**
 * Resets only stage-specific variables while preserving overall score, combo, and mistakes.
 *
 * @param {object} state
 * @param {number} stageNumber
 * @param {() => number} [randomFn=Math.random]
 */
function setupFinalStage(state, stageNumber, randomFn = Math.random) {
  const config = getFinalStageConfig(stageNumber);
  const roundDiff = applyDifficultyForLevel(state, 5, config.stage);

  state.finalStage = config.stage;
  state.currentRound = Math.min(stageNumber, LEVEL5_TOTAL_STAGES);
  state.activeNotes = [];
  state.stageProgress = 0;
  state.stageIntroTimer = STAGE_INTRO_DURATION;

  // Clear cross-stage overlays cleanly
  state.memoryPreviewActive = false;
  state.memoryInputActive = false;
  state.gravityShiftActive = false;
  state.gravityDirection = 'normal';
  state.gravityShiftTimer = 0;
  state.gravityWarningTimer = 0;
  state.movingObstacles = [];
  state.player = createInitialPlayer();

  if (config.stage === 3 && state.slowMotionActive) {
    deactivateSlowMotion(state);
  }

  if (config.stage === 1) {
    const seqLen = getScaledSequenceLength(config.sequenceLength, state);
    const sequence = generateSequence(seqLen, randomFn);
    state.targetSequence = sequence;
    state.noteSequence = [...sequence];
    state.sequenceProgress = 0;
    state.stageRequired = sequence.length;
    state.finalFeedback = `Stage 1: ${config.title} — Catch the sequence in order!`;
  } else if (config.stage === 2) {
    state.totalLanes = 4;
    state.lanePositions = calculateLanePositions(STAGE_WIDTH, 4);
    state.activeLane = 1;
    state.laneProgress = 0;
    state.requiredNotes = clampSafe(
      config.requiredNotes + roundDiff.sequenceLengthOffset,
      4,
      14
    );
    state.stageRequired = state.requiredNotes;
    const centerX = state.lanePositions[state.activeLane] ?? STAGE_WIDTH / 2;
    state.player.x = centerX - state.player.width / 2;
    syncCatcherPosition(state.player);
    state.finalFeedback = `Stage 2: ${config.title} — Switch across the 4 royal lanes!`;
  } else if (config.stage === 3) {
    const seqLen = getScaledSequenceLength(config.sequenceLength, state);
    const sequence = generateSequence(seqLen, randomFn);
    state.memorySequence = sequence;
    state.noteSequence = [...sequence];
    state.playerSequence = [];
    state.memoryProgress = 0;
    state.previewDuration = getScaledPreviewDuration(config.previewDuration, state);
    state.previewStepIndex = 0;
    state.previewElapsed = 0;
    state.memoryPreviewActive = true;
    state.memoryInputActive = false;
    state.stageRequired = sequence.length;
    state.finalFeedback = `Stage 3: ${config.title} — Memorize the royal echo!`;
  } else if (config.stage === 4) {
    state.cosmicPaths = createCosmicPaths();
    state.activeCosmicPath = 0;
    state.pathProgress = 0;
    state.collectedNotes = 0;
    state.requiredNotes = clampSafe(
      config.requiredNotes + roundDiff.sequenceLengthOffset,
      4,
      14
    );
    state.stageRequired = state.requiredNotes;
    state.gravityCycleCooldown = clampSafe(
      4.5 * roundDiff.gravityCooldownMultiplier,
      SAFE_LIMITS.minGravityCooldown,
      SAFE_LIMITS.maxGravityCooldown
    );
    state.playerInvulnTimer = 0;
    state.movingObstacles = createCosmicObstacles(2, roundDiff.movingObstacleSpeed);
    state.finalFeedback = `Stage 4: ${config.title} — Follow the curved celestial paths!`;
  } else {
    const seqLen = getScaledSequenceLength(config.sequenceLength, state);
    const melody = generateSequence(seqLen, randomFn);
    state.finalMelody = melody;
    state.targetSequence = [...melody];
    state.noteSequence = [...melody];
    state.finalMelodyProgress = 0;
    state.stageRequired = melody.length;
    state.finalFeedback = 'FINAL BOSS MELODY — Catch all golden notes to restore music!';
  }
}

/**
 * Prepares Level 5 introduction screen without starting gameplay automatically.
 *
 * @param {object} state
 * @returns {object}
 */
export function initLevel5(state) {
  resetPowerUps(state);
  const roundDiff = applyDifficultyForLevel(state, 5, 1);

  state.currentLevel = 5;
  state.status = 'final-intro';
  state.isPaused = false;
  state.performanceStarted = false;
  state.performanceCompleted = false;
  state.finalVictory = false;
  resetLevelScoring(state);
  resetHealth(state, state.selectedDifficulty, 5);
  state.finalScore = 0;
  state.stageScores = { 1: 0, 2: 0, 3: 0, 4: 0, melody: 0 };
  state.timer = 0;
  state.levelTimer = getScaledLevelTime(LEVEL5_TIME_LIMIT, state);
  state.caughtNotes = 0;
  state.missedNotes = 0;
  state.correctCatches = 0;
  state.incorrectCatches = 0;
  state.totalMistakes = 0;
  state.maxMistakes = roundDiff.mistakeLimit;
  state.accuracy = 100;
  state.stars = 0;
  state.failReason = '';
  state.comboCount = 0;
  state.bestCombo = 0;
  state.finalStage = 1;
  state.totalStages = LEVEL5_TOTAL_STAGES;
  state.completedStages = [];
  state.stageProgress = 0;
  state.stageRequired = getScaledSequenceLength(
    FINAL_STAGE_CONFIGS[0].sequenceLength,
    state
  );
  state.finalMelody = [];
  state.finalMelodyProgress = 0;
  state.activeNotes = [];
  state.movingObstacles = [];
  state.gravityShiftActive = false;
  state.gravityDirection = 'normal';
  state.gravityShiftTimer = 0;
  state.gravityWarningTimer = 0;
  state.castleEnvironment = createCastleEnvironment();
  state.player = createInitialPlayer();
  state.finalFeedback = 'Press START PERFORMANCE when you are ready!';

  return state;
}

/**
 * Starts the Level 5 performance from Stage 1 when the player presses Start Performance.
 *
 * @param {object} state
 * @param {() => number} [randomFn=Math.random]
 * @returns {object}
 */
export function startFinalPerformance(state, randomFn = Math.random) {
  if (!state || state.performanceStarted) {
    return state;
  }

  state.currentLevel = 5;
  state.performanceStarted = true;
  state.performanceCompleted = false;
  state.finalVictory = false;
  state.status = 'playing';
  state.isPaused = false;
  setupFinalStage(state, 1, randomFn);

  return state;
}

/**
 * Retries Level 5 cleanly from Stage 1 without removing previous levelsCompleted.
 *
 * @param {object} state
 * @param {() => number} [randomFn=Math.random]
 * @returns {object}
 */
export function retryLevel5(state, randomFn = Math.random) {
  initLevel5(state);
  return startFinalPerformance(state, randomFn);
}

/**
 * Advances sequentially from the current stage to the next stage without skipping or duplicating.
 *
 * @param {object} state
 * @param {number} nextStage
 * @param {() => number} [randomFn=Math.random]
 * @returns {boolean} True if transition occurred.
 */
export function advanceFinalStage(state, nextStage, randomFn = Math.random) {
  if (
    !state ||
    state.currentLevel !== 5 ||
    !state.performanceStarted ||
    state.performanceCompleted
  ) {
    return false;
  }

  if (nextStage !== state.finalStage + 1 || nextStage > 5) {
    return false;
  }

  if (state.finalStage <= 4 && !state.completedStages.includes(state.finalStage)) {
    state.completedStages.push(state.finalStage);
  }

  setupFinalStage(state, nextStage, randomFn);
  return true;
}

/**
 * Awards points for a correct catch using existing score + combo logic.
 *
 * @param {object} state
 * @param {number} basePoints
 */
function recordCorrectCatch(state, basePoints) {
  updateCombo(state);
  const earned = addScore(state, basePoints, { applyCombo: true });
  const stageKey = state.finalStage === 5 ? 'melody' : state.finalStage;
  state.stageScores[stageKey] = (state.stageScores[stageKey] || 0) + earned.totalAdded;

  state.caughtNotes += 1;
  state.correctCatches += 1;
  checkAchievements(state);
}

/**
 * Applies mistake penalty and checks Level 5 failure threshold.
 *
 * @param {object} state
 * @param {string} feedbackMessage
 * @returns {boolean} True if performance failed.
 */
function recordMistake(state, feedbackMessage, options = {}) {
  const res = registerMistake(state, {
    kind: options.kind || 'incorrect-action',
    reason: feedbackMessage,
    eventId: options.eventId || null,
    scorePenalty: 5,
    bypassShield: Boolean(options.bypassShield),
  });
  if (res.protectedByShield) {
    return { failed: false, protectedByShield: true };
  }
  if (!res.ignoredDuplicate) {
    state.incorrectCatches += 1;
    state.totalMistakes = Math.max(state.totalMistakes || 0, state.incorrectCatches);
    state.finalFeedback = feedbackMessage;
  }

  if (res.gameOver || checkGameOver(state)) {
    triggerGameOver(state, 'Too many mistakes during the Final Symphony!');
    syncAccuracyState(
      state,
      state.correctCatches,
      state.incorrectCatches,
      state.missedNotes
    );
    return { failed: true, protectedByShield: false };
  }

  return { failed: false, protectedByShield: false };
}

/**
 * Completes the Final Symphony safely once, preventing duplicate victory triggers.
 *
 * @param {object} state
 */
function completeFinalVictory(state) {
  if (state.performanceCompleted || state.finalVictory) {
    return;
  }

  const melodyBonus = getFinalStageConfig(5).completionBonus;
  addScore(state, melodyBonus, { applyCombo: false, isPureBonus: true });
  state.stageScores.melody = (state.stageScores.melody || 0) + melodyBonus;

  state.performanceCompleted = true;
  state.finalVictory = true;
  state.status = 'level-complete';
  state.activeNotes = [];
  syncAccuracyState(
    state,
    state.correctCatches,
    state.incorrectCatches,
    state.missedNotes
  );
  state.stars = calculateStars(state.accuracy);
  state.finalFeedback = 'THE MUSIC WORLD IS RESTORED!';

  if (!state.levelsCompleted.includes(5)) {
    state.levelsCompleted.push(5);
  }
  finalizeLevelCompletion(state);
  if (state.player) {
    state.player.direction = 'idle';
  }
}

/**
 * Spawns a note tailored to the active Final Symphony stage (1, 2, 4, or Final Melody).
 *
 * @param {object} state
 * @param {object} [options]
 * @returns {object|null}
 */
export function spawnFinalStageNote(state, options = {}) {
  if (
    !state ||
    state.status !== 'playing' ||
    state.currentLevel !== 5 ||
    state.finalStage === 3 ||
    !Array.isArray(state.activeNotes)
  ) {
    return null;
  }

  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;
  const config = getFinalStageConfig(state.finalStage);

  if (state.finalStage === 1 || state.finalStage === 5) {
    const seq = state.finalStage === 5 ? state.finalMelody : state.targetSequence;
    const progress =
      state.finalStage === 5 ? state.finalMelodyProgress : state.sequenceProgress;
    const nextPitch = seq?.[progress] || 'C';

    let pitch = options.pitch;
    let noteType = options.type;
    if (!noteType && !pitch) {
      const picked = pickSpecialCollectibleType(randomFn);
      if (SPECIAL_NOTE_TYPES.includes(picked)) {
        noteType = picked;
      }
    }
    const isSpecialPowerUp = SPECIAL_NOTE_TYPES.includes(noteType);

    if (!isSpecialPowerUp && !pitch) {
      const distractorOffset = state.currentRoundDifficulty?.distractorOffset ?? 0;
      const isDistractor = randomFn() < clampSafe(0.3 + distractorOffset, 0.12, 0.55);
      if (!isDistractor) {
        pitch = nextPitch;
        noteType =
          noteType ||
          (state.finalStage === 5 ? 'golden' : randomFn() < 0.2 ? 'golden' : 'normal');
      } else {
        const others = MUSICAL_PITCHES.filter((p) => p !== nextPitch);
        pitch = others[Math.floor(randomFn() * others.length)];
        noteType = noteType || (randomFn() < 0.25 ? 'red' : 'normal');
      }
    } else if (!noteType) {
      noteType = state.finalStage === 5 ? 'golden' : 'normal';
    }

    const style = PITCH_STYLES[pitch] || PITCH_STYLES.C;
    const note = createNote({
      type: noteType,
      pitch: isSpecialPowerUp ? null : pitch,
      color: isSpecialPowerUp
        ? undefined
        : noteType === 'red'
          ? '#ff4d6d'
          : noteType === 'golden'
            ? '#ffd166'
            : style.color,
      accentColor: isSpecialPowerUp
        ? undefined
        : noteType === 'red'
          ? '#9f1239'
          : style.accentColor,
      x: options.x,
      y: options.y ?? 0,
      speed: options.speed ?? getScaledNoteSpeed(config.noteSpeed, state, false),
      stageWidth: STAGE_WIDTH,
      randomFn,
    });
    if (state.slowMotionActive) {
      applySlowMotionToEntity(note, state.slowMotionFactor);
    }
    state.activeNotes.push(note);
    return note;
  }

  if (state.finalStage === 2) {
    const lanePositions = state.lanePositions || calculateLanePositions();
    const lane =
      typeof options.lane === 'number'
        ? Math.max(0, Math.min(3, options.lane))
        : Math.floor(randomFn() * 4);
    let noteType = options.type;
    if (!noteType) {
      const roll = randomFn();
      noteType =
        roll < config.redNoteChance ? 'red' : pickSpecialCollectibleType(randomFn);
    }
    const isSpecial = SPECIAL_NOTE_TYPES.includes(noteType);
    const laneStyle = LANE_CONFIGS[lane] || LANE_CONFIGS[0];
    const note = createNote({
      type: noteType,
      lane,
      color: isSpecial
        ? undefined
        : noteType === 'red'
          ? '#ff4d6d'
          : noteType === 'golden'
            ? '#ffd166'
            : laneStyle.color,
      accentColor: isSpecial
        ? undefined
        : noteType === 'red'
          ? '#9f1239'
          : laneStyle.accentColor,
      speed: options.speed ?? getScaledNoteSpeed(config.noteSpeed, state, false),
      y: options.y ?? 0,
      stageWidth: STAGE_WIDTH,
      randomFn,
    });
    const center = lanePositions[lane] ?? STAGE_WIDTH / 2;
    note.x = Math.max(0, Math.min(STAGE_WIDTH - note.width, center - note.width / 2));
    if (state.slowMotionActive) {
      applySlowMotionToEntity(note, state.slowMotionFactor);
    }
    state.activeNotes.push(note);
    return note;
  }

  // Stage 4: Cosmic curved path note
  const paths = state.cosmicPaths?.length ? state.cosmicPaths : createCosmicPaths();
  const pathIndex =
    typeof options.pathIndex === 'number'
      ? Math.max(0, Math.min(paths.length - 1, options.pathIndex))
      : Math.floor(randomFn() * paths.length);
  const path = paths[pathIndex];

  let noteType = options.type;
  if (!noteType) {
    const roll = randomFn();
    noteType =
      roll < config.redNoteChance ? 'red' : pickSpecialCollectibleType(randomFn);
  }

  const isSpecial = SPECIAL_NOTE_TYPES.includes(noteType);
  const note = createNote({
    type: noteType,
    path: path.name,
    color: isSpecial
      ? undefined
      : noteType === 'red'
        ? '#ff4d6d'
        : noteType === 'golden'
          ? '#ffd166'
          : path.color,
    accentColor: isSpecial ? undefined : noteType === 'red' ? '#9f1239' : '#312e81',
    speed: getScaledNoteSpeed(config.curveSpeed, state, true),
    randomFn,
  });
  note.pathIndex = pathIndex;
  note.pathProgress = options.pathProgress ?? 0;
  note.curveSpeed =
    options.curveSpeed ?? getScaledNoteSpeed(config.curveSpeed, state, true);
  note.baseCurveSpeed = note.curveSpeed;
  note.curveDirection = 1;
  note.manualOverride = false;

  const pt = evaluateCubicBezier(path.p0, path.p1, path.p2, path.p3, note.pathProgress);
  note.x = Math.max(0, Math.min(STAGE_WIDTH - note.width, pt.x - note.width / 2));
  note.y = pt.y;
  if (state.slowMotionActive) {
    applySlowMotionToEntity(note, state.slowMotionFactor);
  }
  state.activeNotes.push(note);
  return note;
}

/**
 * Evaluates a memory pad selection during Stage 3 of The Final Symphony.
 *
 * @param {object} state
 * @param {string} pitch
 * @param {() => number} [randomFn=Math.random]
 * @returns {{ matched: boolean, stageCompleted: boolean, failed: boolean }}
 */
export function submitFinalMemoryNote(state, pitch, randomFn = Math.random) {
  if (
    !state ||
    state.status !== 'playing' ||
    state.currentLevel !== 5 ||
    state.finalStage !== 3 ||
    state.memoryPreviewActive ||
    !state.memoryInputActive
  ) {
    return { matched: false, stageCompleted: false, failed: false };
  }

  const config = getFinalStageConfig(3);
  const expectedPitch = state.memorySequence[state.memoryProgress];

  if (pitch === expectedPitch) {
    state.playerSequence.push(pitch);
    state.memoryProgress += 1;
    state.stageProgress = state.memoryProgress;
    recordCorrectCatch(state, config.pointsPerNote);

    if (state.memoryProgress >= state.memorySequence.length) {
      state.score += config.completionBonus;
      state.finalScore = state.score;
      state.stageScores[3] = (state.stageScores[3] || 0) + config.completionBonus;
      state.accuracy = calculateAccuracy(
        state.correctCatches,
        state.incorrectCatches,
        state.missedNotes
      );
      advanceFinalStage(state, 4, randomFn);
      return { matched: true, stageCompleted: true, failed: false };
    }

    state.finalFeedback = `Echo matched (${state.memoryProgress}/${state.memorySequence.length})!`;
    state.accuracy = calculateAccuracy(
      state.correctCatches,
      state.incorrectCatches,
      state.missedNotes
    );
    return { matched: true, stageCompleted: false, failed: false };
  }

  state.playerSequence = [];
  state.memoryProgress = 0;
  state.stageProgress = 0;
  const mistakeOutcome = recordMistake(
    state,
    `Wrong echo note (${pitch})! Repeat from step 1.`,
    { kind: 'incorrect-memory', bypassShield: true }
  );
  syncAccuracyState(
    state,
    state.correctCatches,
    state.incorrectCatches,
    state.missedNotes
  );
  return { matched: false, stageCompleted: false, failed: mistakeOutcome.failed };
}

/**
 * Updates Stage 4 curved cosmic note position along its Bezier path.
 *
 * @param {object} state
 * @param {object} note
 * @param {number} dt
 */
function advanceFinalCosmicNote(state, note, dt) {
  const paths = state.cosmicPaths?.length ? state.cosmicPaths : createCosmicPaths();
  const path = paths[note.pathIndex] || paths[0];
  const inZone = note.y >= GRAVITY_ZONE.yMin && note.y <= GRAVITY_ZONE.yMax;
  const targetDir = state.gravityShiftActive && inZone ? -0.65 : 1;
  note.curveDirection += (targetDir - note.curveDirection) * Math.min(1, dt * 10);
  note.pathProgress = Math.max(0.05, note.pathProgress + note.curveDirection * note.curveSpeed * dt);

  let pt;
  if (note.pathProgress <= 1) {
    pt = evaluateCubicBezier(path.p0, path.p1, path.p2, path.p3, note.pathProgress);
  } else {
    pt = { x: path.p3.x, y: path.p3.y + (note.pathProgress - 1) * 340 };
  }
  note.x = Math.max(0, Math.min(STAGE_WIDTH - note.width, pt.x - note.width / 2));
  note.y = pt.y;
}

/**
 * Main frame update for Level 5: The Final Symphony across all 4 stages + Final Melody.
 *
 * @param {object} state
 * @param {object} [input={}]
 * @param {number} [dt=0]
 * @param {number} [stageHeight=STAGE_HEIGHT]
 * @param {() => number} [randomFn=Math.random]
 * @returns {object} Event flags for audio and visual effects.
 */
export function updateLevel5(
  state,
  input = {},
  dt = 0,
  stageHeight = STAGE_HEIGHT,
  randomFn = Math.random
) {
  const events = {
    caughtType: null,
    caughtPos: null,
    popupText: null,
    popupColor: null,
    shieldBlocked: false,
    obstacleHit: false,
    gravityWarningStarted: false,
    stageCompleted: false,
    victory: false,
    failed: false,
  };

  if (
    !state ||
    state.currentLevel !== 5 ||
    state.status !== 'playing' ||
    !state.performanceStarted ||
    state.performanceCompleted ||
    state.isPaused
  ) {
    return events;
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  state.timer += safeDt;
  state.levelTimer = Math.max(0, state.levelTimer - safeDt);
  updatePowerUps(state, safeDt);

  updateCastleEnvironment(state.castleEnvironment, safeDt);

  if (state.levelTimer <= 0) {
    state.status = 'level-failed';
    state.failReason = 'Time expired before completing the Final Symphony!';
    state.activeNotes = [];
    state.accuracy = calculateAccuracy(
      state.correctCatches,
      state.incorrectCatches,
      state.missedNotes
    );
    events.failed = true;
    return events;
  }

  // Player controls per active stage
  if (state.finalStage === 2) {
    updateLevel2Player(state, safeDt);
  } else if (state.finalStage !== 3) {
    updatePlayerMovement(state, input, safeDt, STAGE_WIDTH);
  }

  if (state.stageIntroTimer > 0) {
    state.stageIntroTimer = Math.max(0, state.stageIntroTimer - safeDt);
  }

  // Stage 3 memory preview progression
  if (state.finalStage === 3) {
    if (state.stageIntroTimer > 0) {
      return events;
    }
    if (state.memoryPreviewActive) {
      state.previewElapsed += safeDt;
      const stepIdx = Math.floor(state.previewElapsed / state.previewDuration);
      if (stepIdx >= state.memorySequence.length) {
        state.memoryPreviewActive = false;
        state.memoryInputActive = true;
        state.previewStepIndex = -1;
        state.finalFeedback = 'Your turn! Repeat the royal echo pattern!';
      } else {
        state.previewStepIndex = stepIdx;
      }
    }
    return events;
  }

  // Stage 4 obstacles & gravity shifts
  if (state.finalStage === 4) {
    if (state.playerInvulnTimer > 0) {
      state.playerInvulnTimer = Math.max(0, state.playerInvulnTimer - safeDt);
    }
    updateCosmicObstacles(state.movingObstacles, safeDt);

    if (state.gravityShiftActive) {
      state.gravityShiftTimer = Math.max(0, state.gravityShiftTimer - safeDt);
      if (state.gravityShiftTimer === 0) {
        deactivateGravityShift(state);
        state.gravityCycleCooldown = GRAVITY_COOLDOWN_DURATION;
      }
    } else if (state.gravityWarningTimer > 0) {
      state.gravityWarningTimer = Math.max(0, state.gravityWarningTimer - safeDt);
      if (state.gravityWarningTimer === 0) {
        activateGravityShift(state);
      }
    } else {
      state.gravityCycleCooldown = Math.max(
        0,
        (state.gravityCycleCooldown ?? 4.5) - safeDt
      );
      if (state.gravityCycleCooldown === 0) {
        state.gravityWarningTimer = GRAVITY_WARNING_DURATION;
        state.finalFeedback = 'Cosmic Gravity Shift incoming!';
        events.gravityWarningStarted = true;
      }
    }

    if (state.playerInvulnTimer === 0 && Array.isArray(state.movingObstacles)) {
      for (const obs of state.movingObstacles) {
        if (checkRectCollision(state.player, obs)) {
          obs.hitFlash = 1;
          state.playerInvulnTimer = PLAYER_INVULN_DURATION;

          const obsRes = recordMistake(state, 'Hit a cosmic barrier! -5 pts', {
            kind: 'obstacle',
            eventId: `l5-obs-${obs.id || 0}-${Math.round((state.timer || 0) * 100)}`,
          });
          if (obsRes.protectedByShield) {
            state.finalFeedback = 'Shield blocked the cosmic barrier!';
            events.shieldBlocked = true;
            break;
          }

          events.obstacleHit = true;
          if (obsRes.failed) {
            events.failed = true;
            return events;
          }
          break;
        }
      }
    }
  }

  // Note movement & catcher collisions (Stages 1, 2, 4, and Final Boss Melody)
  const catcher = state.player?.catcher;
  const remainingNotes = [];
  let advanceTrigger = false;

  for (const note of state.activeNotes) {
    if (!note || note.collected) {
      continue;
    }

    if (!note.manualOverride) {
      if (state.finalStage === 4) {
        advanceFinalCosmicNote(state, note, safeDt);
      } else {
        note.y += note.speed * safeDt;
      }
    }

    if (catcher && checkRectCollision(catcher, note)) {
      note.collected = true;
      note.active = false;
      events.caughtPos = {
        x: note.x + note.width / 2,
        y: note.y + note.height / 2,
        color: note.color,
      };

      if (state.finalStage === 1 || state.finalStage === 5) {
        if (SPECIAL_NOTE_TYPES.includes(note.type)) {
          updateCombo(state);
          const effect = applyCollectedNoteEffect(state, note, randomFn);
          state.caughtNotes += 1;
          state.correctCatches += 1;
          events.caughtType = effect.soundEffect;
          events.popupText = effect.popupText;
          events.popupColor = effect.popupColor;
          checkAchievements(state);
          continue;
        }

        const seq = state.finalStage === 5 ? state.finalMelody : state.targetSequence;
        const progress =
          state.finalStage === 5 ? state.finalMelodyProgress : state.sequenceProgress;
        const caughtPitch = note.type === 'red' ? null : note.pitch;
        const val = validateNoteSequenceCatch(seq, progress, caughtPitch);

        if (val.isValid) {
          recordCorrectCatch(state, note.points);
          events.caughtType = note.type === 'golden' ? 'golden' : 'catch';

          if (state.finalStage === 5) {
            state.finalMelodyProgress = val.nextProgress;
            state.stageProgress = val.nextProgress;
            state.finalFeedback = `Final Melody: ${state.finalMelodyProgress}/${state.finalMelody.length}!`;
          } else {
            state.sequenceProgress = val.nextProgress;
            state.stageProgress = val.nextProgress;
            state.finalFeedback = `Sequence: ${state.sequenceProgress}/${state.targetSequence.length}!`;
          }

          if (val.roundCompleted) {
            advanceTrigger = true;
            break;
          }
        } else {
          const seqErr = recordMistake(state, 'Incorrect sequence note! Progress reset.', {
            kind: note.type === 'red' ? 'red-hazard' : 'incorrect-sequence',
            eventId: note.id ? `l5-seq-${note.id}` : null,
          });
          if (seqErr.protectedByShield) {
            events.shieldBlocked = true;
            events.caughtType = 'shield-block';
          } else {
            if (state.finalStage === 5) {
              state.finalMelodyProgress = 0;
              state.stageProgress = 0;
            } else {
              state.sequenceProgress = 0;
              state.stageProgress = 0;
            }
            events.caughtType = 'wrong';
            if (seqErr.failed) {
              events.failed = true;
              return events;
            }
          }
        }
      } else {
        // Stage 2 or Stage 4 note collection
        if (note.isCollectible) {
          if (SPECIAL_NOTE_TYPES.includes(note.type)) {
            updateCombo(state);
            const effect = applyCollectedNoteEffect(state, note, randomFn);
            state.caughtNotes += 1;
            state.correctCatches += 1;
            events.caughtType = effect.soundEffect;
            events.popupText = effect.popupText;
            events.popupColor = effect.popupColor;
            checkAchievements(state);
          } else {
            recordCorrectCatch(state, note.points);
            events.caughtType = note.type === 'golden' ? 'golden' : 'catch';
          }
          if (state.finalStage === 2) {
            state.laneProgress += 1;
            state.stageProgress = state.laneProgress;
          } else {
            state.collectedNotes += 1;
            state.stageProgress = state.collectedNotes;
          }
          if (state.stageProgress >= state.stageRequired) {
            advanceTrigger = true;
            break;
          }
        } else {
          const hazardRes = recordMistake(state, 'Caught a red hazard note! -5 pts', {
            kind: 'red-hazard',
            eventId: note.id ? `l5-haz-${note.id}` : null,
          });
          if (hazardRes.protectedByShield) {
            events.shieldBlocked = true;
            events.caughtType = 'shield-block';
          } else {
            events.caughtType = 'wrong';
            if (hazardRes.failed) {
              events.failed = true;
              return events;
            }
          }
        }
      }
      continue;
    }

    if (note.y >= stageHeight) {
      let shouldCountMiss = false;
      if (state.finalStage === 1 || state.finalStage === 5) {
        const seq = state.finalStage === 5 ? state.finalMelody : state.targetSequence;
        const progress =
          state.finalStage === 5 ? state.finalMelodyProgress : state.sequenceProgress;
        if (note.type !== 'red' && note.pitch === seq?.[progress]) {
          shouldCountMiss = true;
        }
      } else if (note.isCollectible) {
        shouldCountMiss = true;
      }

      if (shouldCountMiss) {
        const missRes = registerMistake(state, {
          kind: 'missed-note',
          reason: 'Missed too many notes in The Final Symphony!',
          eventId: note.id ? `l5-miss-${note.id}` : null,
          scorePenalty: 0,
        });
        if (missRes.gameOver) {
          triggerGameOver(state, state.failReason || 'Missed too many notes in The Final Symphony!');
          syncAccuracyState(state, state.correctCatches, state.incorrectCatches, state.missedNotes);
          events.failed = true;
          return events;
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

  if (advanceTrigger) {
    if (state.finalStage < 5) {
      restoreHealth(state, 1, `L5-S${state.finalStage}`);
      state.currentRoundMistakes = 0;
      const cfg = getFinalStageConfig(state.finalStage);
      addScore(state, cfg.completionBonus, { applyCombo: false, isPureBonus: true });
      state.stageScores[state.finalStage] =
        (state.stageScores[state.finalStage] || 0) + cfg.completionBonus;
      events.stageCompleted = true;
      advanceFinalStage(state, state.finalStage + 1, randomFn);
    } else {
      completeFinalVictory(state);
      events.victory = true;
    }
    return events;
  }

  state.activeNotes = remainingNotes;
  return events;
}
