export const DIFFICULTY_MODES = Object.freeze(['easy', 'normal', 'hard']);

export const SAFE_LIMITS = Object.freeze({
  minNoteSpeedMultiplier: 0.65,
  maxNoteSpeedMultiplier: 1.45,
  minNoteSpeedPx: 110,
  maxNoteSpeedPx: 335,
  minCurveSpeed: 0.16,
  maxCurveSpeed: 0.38,
  minSpawnInterval: 0.55,
  maxSpawnInterval: 1.85,
  minPreviewDuration: 0.44,
  maxPreviewDuration: 1.35,
  minSequenceLength: 2,
  maxSequenceLength: 7,
  minMistakeLimit: 3,
  maxMistakeLimit: 10,
  minLevelTime: 55,
  maxLevelTime: 220,
  minGravityCooldown: 4.2,
  maxGravityCooldown: 14.0,
  minObstacleSpeedMultiplier: 0.65,
  maxObstacleSpeedMultiplier: 1.4,
});

export const DIFFICULTY_CONFIGS = Object.freeze({
  easy: Object.freeze({
    id: 'easy',
    label: 'EASY',
    description: 'Relaxed speed, longer timers, and forgiving limits.',
    noteSpeedMultiplier: 0.8,
    noteSpawnInterval: 1.22,
    obstacleSpawnRate: 0.75,
    levelTimeMultiplier: 1.25,
    mistakeLimit: 7,
    startingHealth: 5,
    sequenceLength: 3,
    sequenceLengthOffset: -1,
    patternComplexity: 'simple',
    distractorOffset: -0.1,
    movingObstacleSpeed: 0.8,
    bonusNoteProbability: 0.1,
    specialNoteProbability: 0.34,
    previewDurationMultiplier: 1.25,
    gravityCooldownMultiplier: 1.35,
  }),
  normal: Object.freeze({
    id: 'normal',
    label: 'NORMAL',
    description: 'Balanced speed, standard timers, and classic rhythm.',
    noteSpeedMultiplier: 1.0,
    noteSpawnInterval: 1.0,
    obstacleSpawnRate: 1.0,
    levelTimeMultiplier: 1.0,
    mistakeLimit: 5,
    startingHealth: 3,
    sequenceLength: 4,
    sequenceLengthOffset: 0,
    patternComplexity: 'moderate',
    distractorOffset: 0,
    movingObstacleSpeed: 1.0,
    bonusNoteProbability: 0.08,
    specialNoteProbability: 0.3,
    previewDurationMultiplier: 1.0,
    gravityCooldownMultiplier: 1.0,
  }),
  hard: Object.freeze({
    id: 'hard',
    label: 'HARD',
    description: 'Faster notes, tighter timers, and intense patterns.',
    noteSpeedMultiplier: 1.24,
    noteSpawnInterval: 0.82,
    obstacleSpawnRate: 1.25,
    levelTimeMultiplier: 0.85,
    mistakeLimit: 4,
    startingHealth: 2,
    sequenceLength: 5,
    sequenceLengthOffset: 1,
    patternComplexity: 'complex',
    distractorOffset: 0.1,
    movingObstacleSpeed: 1.22,
    bonusNoteProbability: 0.07,
    specialNoteProbability: 0.26,
    previewDurationMultiplier: 0.8,
    gravityCooldownMultiplier: 0.8,
  }),
});

/**
 * Clamps a numeric value inside [min, max].
 *
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clampSafe(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

/**
 * Validates a difficulty configuration object so no negative or unsafe values exist.
 *
 * @param {object} config
 * @returns {boolean}
 */
export function validateDifficultyConfig(config) {
  if (!config || typeof config !== 'object') {
    return false;
  }

  const requiredPositive = [
    'noteSpeedMultiplier',
    'noteSpawnInterval',
    'obstacleSpawnRate',
    'levelTimeMultiplier',
    'mistakeLimit',
    'movingObstacleSpeed',
  ];

  for (const key of requiredPositive) {
    if (typeof config[key] !== 'number' || Number.isNaN(config[key]) || config[key] <= 0) {
      return false;
    }
  }

  if (
    typeof config.bonusNoteProbability !== 'number' ||
    config.bonusNoteProbability < 0 ||
    config.bonusNoteProbability > 1 ||
    typeof config.specialNoteProbability !== 'number' ||
    config.specialNoteProbability < 0 ||
    config.specialNoteProbability > 1
  ) {
    return false;
  }

  return true;
}

/**
 * Retrieves a validated difficulty configuration for 'easy', 'normal', or 'hard'.
 *
 * @param {string} [difficultyId='normal']
 * @returns {object}
 */
export function getDifficultyConfig(difficultyId = 'normal') {
  const normalized = typeof difficultyId === 'string' ? difficultyId.toLowerCase() : 'normal';
  const base = DIFFICULTY_CONFIGS[normalized] || DIFFICULTY_CONFIGS.normal;
  return { ...base };
}

/**
 * Computes progressive round/stage multipliers safely clamped within SAFE_LIMITS.
 * Round/Stage 1 matches base multipliers cleanly; later rounds ramp up gradually.
 *
 * @param {string} [difficultyId='normal']
 * @param {number} [levelNumber=1]
 * @param {number} [roundOrStage=1]
 * @returns {object}
 */
export function computeProgressiveDifficulty(
  difficultyId = 'normal',
  levelNumber = 1,
  roundOrStage = 1
) {
  const base = getDifficultyConfig(difficultyId);
  const roundStep = Math.max(0, Math.min(4, (Number(roundOrStage) || 1) - 1));

  const noteSpeedMultiplier = Number(
    clampSafe(
      base.noteSpeedMultiplier + roundStep * 0.05,
      SAFE_LIMITS.minNoteSpeedMultiplier,
      SAFE_LIMITS.maxNoteSpeedMultiplier
    ).toFixed(3)
  );

  const spawnIntervalMultiplier = Number(
    clampSafe(
      base.noteSpawnInterval - roundStep * 0.04,
      SAFE_LIMITS.minSpawnInterval,
      1.6
    ).toFixed(3)
  );

  const movingObstacleSpeed = Number(
    clampSafe(
      base.movingObstacleSpeed + roundStep * 0.04,
      SAFE_LIMITS.minObstacleSpeedMultiplier,
      SAFE_LIMITS.maxObstacleSpeedMultiplier
    ).toFixed(3)
  );

  const mistakeLimit = clampSafe(
    base.mistakeLimit + (levelNumber === 5 ? 1 : 0),
    SAFE_LIMITS.minMistakeLimit,
    SAFE_LIMITS.maxMistakeLimit
  );

  return {
    id: base.id,
    levelNumber,
    roundOrStage,
    noteSpeedMultiplier,
    spawnIntervalMultiplier,
    movingObstacleSpeed,
    levelTimeMultiplier: base.levelTimeMultiplier,
    mistakeLimit,
    sequenceLengthOffset: base.sequenceLengthOffset,
    patternComplexity: base.patternComplexity,
    distractorOffset: base.distractorOffset,
    previewDurationMultiplier: base.previewDurationMultiplier,
    gravityCooldownMultiplier: base.gravityCooldownMultiplier,
    obstacleSpawnRate: base.obstacleSpawnRate,
  };
}

/**
 * Updates the game state with the newly selected difficulty without resetting score.
 *
 * @param {object} state
 * @param {string} difficultyId
 * @returns {object}
 */
export function setDifficulty(state, difficultyId = 'normal') {
  if (!state || typeof state !== 'object') {
    return state;
  }

  const config = getDifficultyConfig(difficultyId);
  state.selectedDifficulty = config.id;
  state.difficultyConfig = { ...config };
  state.baseDifficultyConfig = { ...config };
  state.difficultySettings = { ...config };
  state.currentDifficultyMultiplier = config.noteSpeedMultiplier;
  state.difficultyLevel = state.currentLevel || 1;
  state.currentRoundDifficulty = computeProgressiveDifficulty(
    config.id,
    state.difficultyLevel,
    state.currentRound || 1
  );

  if (state.status === 'menu') {
    state.maxHealth = config.startingHealth;
    state.currentHealth = config.startingHealth;
    state.lives = config.startingHealth;
    state.lowHealthWarning = false;
    state.isGameOver = false;
  }

  return state;
}

/**
 * Updates state difficulty snapshots for the active level and round/stage.
 *
 * @param {object} state
 * @param {number} levelNumber
 * @param {number} [roundOrStage=1]
 * @returns {object} Computed round difficulty parameters.
 */
export function applyDifficultyForLevel(state, levelNumber, roundOrStage = 1) {
  const difficultyId = state?.selectedDifficulty || 'normal';
  const base = getDifficultyConfig(difficultyId);
  const roundDiff = computeProgressiveDifficulty(difficultyId, levelNumber, roundOrStage);

  if (state) {
    state.selectedDifficulty = base.id;
    state.difficultyConfig = { ...base };
    state.baseDifficultyConfig = { ...base };
    state.difficultySettings = { ...base };
    state.difficultyLevel = levelNumber;
    state.currentRoundDifficulty = roundDiff;
    state.currentDifficultyMultiplier = roundDiff.noteSpeedMultiplier;
    state.difficultyProgress = Math.min(1, Math.max(0, (roundOrStage - 1) / 3));
  }

  return roundDiff;
}

/**
 * Scales a level timer safely within [minLevelTime, maxLevelTime].
 *
 * @param {number} baseSeconds
 * @param {object} state
 * @returns {number}
 */
export function getScaledLevelTime(baseSeconds, state) {
  const mult = state?.difficultyConfig?.levelTimeMultiplier ?? 1;
  return Math.round(
    clampSafe(baseSeconds * mult, SAFE_LIMITS.minLevelTime, SAFE_LIMITS.maxLevelTime)
  );
}

/**
 * Scales a linear or curved note speed within safe bounds.
 *
 * @param {number} baseSpeed
 * @param {object} state
 * @param {boolean} [isCurve=false]
 * @returns {number}
 */
export function getScaledNoteSpeed(baseSpeed, state, isCurve = false) {
  const mult = state?.currentRoundDifficulty?.noteSpeedMultiplier ?? 1;
  if (isCurve) {
    return Number(
      clampSafe(
        baseSpeed * mult,
        SAFE_LIMITS.minCurveSpeed,
        SAFE_LIMITS.maxCurveSpeed
      ).toFixed(3)
    );
  }
  return Math.round(
    clampSafe(baseSpeed * mult, SAFE_LIMITS.minNoteSpeedPx, SAFE_LIMITS.maxNoteSpeedPx)
  );
}

/**
 * Scales a spawn interval within safe minimum reaction limits.
 *
 * @param {number} baseInterval
 * @param {object} state
 * @returns {number}
 */
export function getScaledSpawnInterval(baseInterval, state) {
  const mult = state?.currentRoundDifficulty?.spawnIntervalMultiplier ?? 1;
  return Number(
    clampSafe(
      baseInterval * mult,
      SAFE_LIMITS.minSpawnInterval,
      SAFE_LIMITS.maxSpawnInterval
    ).toFixed(3)
  );
}

/**
 * Scales sequence length cleanly within [minSequenceLength, maxSequenceLength].
 *
 * @param {number} baseLength
 * @param {object} state
 * @returns {number}
 */
export function getScaledSequenceLength(baseLength, state) {
  const offset = state?.currentRoundDifficulty?.sequenceLengthOffset ?? 0;
  return clampSafe(
    baseLength + offset,
    SAFE_LIMITS.minSequenceLength,
    SAFE_LIMITS.maxSequenceLength
  );
}

/**
 * Scales Level 3 / Stage 3 memory preview duration cleanly within readable limits.
 *
 * @param {number} baseDuration
 * @param {object} state
 * @returns {number}
 */
export function getScaledPreviewDuration(baseDuration, state) {
  const mult = state?.currentRoundDifficulty?.previewDurationMultiplier ?? 1;
  return Number(
    clampSafe(
      baseDuration * mult,
      SAFE_LIMITS.minPreviewDuration,
      SAFE_LIMITS.maxPreviewDuration
    ).toFixed(3)
  );
}
