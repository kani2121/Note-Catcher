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

export const LEVEL4_TIME_LIMIT = 95;
export const LEVEL4_MAX_MISTAKES = 5;
export const LEVEL4_TOTAL_ROUNDS = 3;
export const LEVEL4_REQUIRED_SCORE = 150;
export const GRAVITY_SHIFT_DURATION = 4.0;
export const GRAVITY_WARNING_DURATION = 1.2;
export const GRAVITY_COOLDOWN_DURATION = 7.5;
export const PLAYER_INVULN_DURATION = 1.2;

export const GRAVITY_ZONE = Object.freeze({
  yMin: 150,
  yMax: 390,
});

export const LEVEL4_ROUND_CONFIGS = Object.freeze([
  Object.freeze({
    round: 1,
    name: 'Orbital Introduction',
    requiredNotes: 6,
    curveSpeed: 0.22,
    spawnInterval: 1.25,
    redNoteChance: 0.15,
    gravityEnabled: false,
    completionBonus: 50,
  }),
  Object.freeze({
    round: 2,
    name: 'Gravity Distortion',
    requiredNotes: 8,
    curveSpeed: 0.27,
    spawnInterval: 1.0,
    redNoteChance: 0.25,
    gravityEnabled: true,
    completionBonus: 75,
  }),
  Object.freeze({
    round: 3,
    name: 'Cosmic Storm',
    requiredNotes: 10,
    curveSpeed: 0.32,
    spawnInterval: 0.82,
    redNoteChance: 0.3,
    gravityEnabled: true,
    completionBonus: 120,
  }),
]);

/**
 * Returns the configuration for a 1-based Level 4 round.
 *
 * @param {number} roundNumber
 * @returns {object}
 */
export function getLevel4RoundConfig(roundNumber) {
  const index = Math.min(
    LEVEL4_ROUND_CONFIGS.length - 1,
    Math.max(0, (Number(roundNumber) || 1) - 1)
  );
  return LEVEL4_ROUND_CONFIGS[index];
}

/**
 * Evaluates a point along a quadratic Bezier curve at t in [0, 1].
 *
 * @param {{ x: number, y: number }} p0
 * @param {{ x: number, y: number }} p1
 * @param {{ x: number, y: number }} p2
 * @param {number} t
 * @returns {{ x: number, y: number }}
 */
export function evaluateQuadraticBezier(p0, p1, p2, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const inv = 1 - clamped;
  return {
    x: inv * inv * p0.x + 2 * inv * clamped * p1.x + clamped * clamped * p2.x,
    y: inv * inv * p0.y + 2 * inv * clamped * p1.y + clamped * clamped * p2.y,
  };
}

/**
 * Evaluates a point along a cubic Bezier curve at t in [0, 1].
 *
 * @param {{ x: number, y: number }} p0
 * @param {{ x: number, y: number }} p1
 * @param {{ x: number, y: number }} p2
 * @param {{ x: number, y: number }} p3
 * @param {number} t
 * @returns {{ x: number, y: number }}
 */
export function evaluateCubicBezier(p0, p1, p2, p3, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const inv = 1 - clamped;
  const inv2 = inv * inv;
  const t2 = clamped * clamped;

  return {
    x:
      inv2 * inv * p0.x +
      3 * inv2 * clamped * p1.x +
      3 * inv * t2 * p2.x +
      t2 * clamped * p3.x,
    y:
      inv2 * inv * p0.y +
      3 * inv2 * clamped * p1.y +
      3 * inv * t2 * p2.y +
      t2 * clamped * p3.y,
  };
}

/**
 * Defines the four curved cosmic paths across the gameplay area.
 *
 * @returns {Array<object>}
 */
export function createCosmicPaths() {
  return [
    {
      id: 0,
      name: 'Nebula Wave West',
      flow: 'left-to-right',
      color: '#38f2e5',
      p0: { x: 110, y: 48 },
      p1: { x: 470, y: 150 },
      p2: { x: 130, y: 325 },
      p3: { x: 320, y: 505 },
    },
    {
      id: 1,
      name: 'Nebula Wave East',
      flow: 'right-to-left',
      color: '#ff4ecd',
      p0: { x: 850, y: 48 },
      p1: { x: 490, y: 150 },
      p2: { x: 830, y: 325 },
      p3: { x: 640, y: 505 },
    },
    {
      id: 2,
      name: 'Orbit Arc Alpha',
      flow: 'left-to-right',
      color: '#a78bfa',
      p0: { x: 165, y: 46 },
      p1: { x: 770, y: 175 },
      p2: { x: 670, y: 345 },
      p3: { x: 470, y: 505 },
    },
    {
      id: 3,
      name: 'Orbit Arc Beta',
      flow: 'right-to-left',
      color: '#ffd166',
      p0: { x: 795, y: 46 },
      p1: { x: 190, y: 175 },
      p2: { x: 290, y: 345 },
      p3: { x: 520, y: 505 },
    },
  ];
}

/**
 * Computes a safe Canvas position along a cosmic path, allowing smooth descent past t=1.
 *
 * @param {object} path
 * @param {number} progress
 * @param {number} noteWidth
 * @returns {{ x: number, y: number }}
 */
function samplePathPosition(path, progress, noteWidth) {
  let pt;
  if (progress <= 1) {
    pt = evaluateCubicBezier(path.p0, path.p1, path.p2, path.p3, progress);
  } else {
    const extra = progress - 1;
    pt = {
      x: path.p3.x,
      y: path.p3.y + extra * 340,
    };
  }

  return {
    x: Math.max(0, Math.min(STAGE_WIDTH - noteWidth, pt.x - noteWidth / 2)),
    y: pt.y,
  };
}

/**
 * Creates pre-allocated outer-space environment objects (stars, nebulae, planets, galaxies, meteors).
 *
 * @returns {object}
 */
export function createCosmicEnvironment() {
  const stars = Array.from({ length: 48 }, (_, i) => ({
    x: (i * 173 + 29) % STAGE_WIDTH,
    y: (i * 97 + 19) % (STAGE_HEIGHT - 30),
    radius: 1 + (i % 3) * 0.75,
    phase: i * 0.7,
    speed: 1.4 + (i % 4) * 0.5,
    parallax: 4 + (i % 3) * 5,
  }));

  const nebulae = [
    { x: 210, y: 165, radius: 220, color: 'rgba(139, 92, 246, 0.22)' },
    { x: 530, y: 240, radius: 250, color: 'rgba(56, 189, 248, 0.16)' },
    { x: 780, y: 155, radius: 210, color: 'rgba(236, 72, 153, 0.18)' },
  ];

  const planets = [
    {
      x: 155,
      y: 120,
      radius: 34,
      speedX: 4.5,
      color: '#a855f7',
      ringColor: '#38f2e5',
      hasRing: true,
    },
    {
      x: 740,
      y: 105,
      radius: 22,
      speedX: -3.2,
      color: '#38bdf8',
      ringColor: '#ffd166',
      hasRing: false,
    },
    {
      x: 520,
      y: 80,
      radius: 14,
      speedX: 2.4,
      color: '#f472b6',
      ringColor: null,
      hasRing: false,
    },
  ];

  const galaxies = [
    { x: 340, y: 130, radius: 46, angle: 0.35 },
    { x: 845, y: 280, radius: 38, angle: -0.4 },
  ];

  const meteors = [
    { x: 140, y: -30, vx: 130, vy: 195, length: 46, cooldown: 1.5 },
    { x: 640, y: -40, vx: -115, vy: 185, length: 42, cooldown: 4.5 },
  ];

  return { stars, nebulae, planets, galaxies, meteors };
}

/**
 * Updates slow-moving planets, parallax stars, and meteor streaks in place.
 *
 * @param {object} env
 * @param {number} dt
 */
export function updateCosmicEnvironment(env, dt = 0) {
  if (!env) {
    return;
  }

  const safeDt = Math.max(0, Number(dt) || 0);

  for (const planet of env.planets) {
    planet.x += planet.speedX * safeDt;
    if (planet.x > STAGE_WIDTH + planet.radius + 20) {
      planet.x = -planet.radius - 20;
    } else if (planet.x < -planet.radius - 20) {
      planet.x = STAGE_WIDTH + planet.radius + 20;
    }
  }

  for (const galaxy of env.galaxies) {
    galaxy.angle += 0.12 * safeDt;
  }

  for (const meteor of env.meteors) {
    if (meteor.cooldown > 0) {
      meteor.cooldown = Math.max(0, meteor.cooldown - safeDt);
    } else {
      meteor.x += meteor.vx * safeDt;
      meteor.y += meteor.vy * safeDt;
      if (meteor.y > STAGE_HEIGHT + 60) {
        meteor.y = -35;
        meteor.x = meteor.vx > 0 ? 120 : STAGE_WIDTH - 140;
        meteor.cooldown = 4.2;
      }
    }
  }
}

/**
 * Creates predictable moving space obstacles for the given round.
 *
 * @param {number} roundNumber
 * @returns {Array<object>}
 */
export function createCosmicObstacles(roundNumber = 1, obstacleSpeedMult = 1) {
  const obstacles = [
    {
      id: 1,
      kind: 'barrier',
      x: 454,
      y: 220,
      width: 44,
      height: 44,
      vx: 0,
      vy: Math.round(82 * obstacleSpeedMult),
      minX: 454,
      maxX: 454,
      minY: 160,
      maxY: 468,
      rotation: 0,
      hitFlash: 0,
    },
  ];

  if (roundNumber >= 2) {
    obstacles.push({
      id: 2,
      kind: 'asteroid',
      x: 560,
      y: 452,
      width: 42,
      height: 42,
      vx: Math.round(105 * obstacleSpeedMult),
      vy: 0,
      minX: 520,
      maxX: 770,
      minY: 452,
      maxY: 452,
      rotation: 0.4,
      hitFlash: 0,
    });
  }

  if (roundNumber >= 3) {
    obstacles[0].x = 270;
    obstacles[0].minX = 270;
    obstacles[0].maxX = 270;

    obstacles.push({
      id: 3,
      kind: 'energy-orb',
      x: 650,
      y: 440,
      width: 44,
      height: 44,
      vx: 0,
      vy: -Math.round(98 * obstacleSpeedMult),
      minX: 650,
      maxX: 650,
      minY: 165,
      maxY: 468,
      rotation: 0,
      hitFlash: 0,
    });
  }

  return obstacles;
}

/**
 * Moves obstacles smoothly within their defined bounds.
 *
 * @param {Array<object>} obstacles
 * @param {number} dt
 */
export function updateCosmicObstacles(obstacles, dt = 0) {
  if (!Array.isArray(obstacles)) {
    return;
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  for (const obs of obstacles) {
    obs.x += obs.vx * safeDt;
    obs.y += obs.vy * safeDt;
    obs.rotation += 1.4 * safeDt;

    if (obs.x < obs.minX) {
      obs.x = obs.minX;
      obs.vx = Math.abs(obs.vx);
    } else if (obs.x > obs.maxX) {
      obs.x = obs.maxX;
      obs.vx = -Math.abs(obs.vx);
    }

    if (obs.y < obs.minY) {
      obs.y = obs.minY;
      obs.vy = Math.abs(obs.vy);
    } else if (obs.y > obs.maxY) {
      obs.y = obs.maxY;
      obs.vy = -Math.abs(obs.vy);
    }

    if (obs.hitFlash > 0) {
      obs.hitFlash = Math.max(0, obs.hitFlash - safeDt * 3.5);
    }
  }
}

/**
 * Activates the gravity-shift state for Cosmic Rhythm.
 *
 * @param {object} state
 * @returns {object}
 */
export function activateGravityShift(state) {
  state.gravityShiftActive = true;
  state.gravityDirection = 'reversed';
  state.gravityShiftTimer = GRAVITY_SHIFT_DURATION;
  state.gravityWarningTimer = 0;
  state.cosmicFeedback = 'Gravity Shift Active! Notes reverse inside the distortion zone!';
  return state;
}

/**
 * Restores normal gravity direction.
 *
 * @param {object} state
 * @returns {object}
 */
export function deactivateGravityShift(state) {
  state.gravityShiftActive = false;
  state.gravityDirection = 'normal';
  state.gravityShiftTimer = 0;
  state.cosmicFeedback = 'Gravity stabilized.';
  return state;
}

/**
 * Initializes or resets all Level 4 (Cosmic Rhythm) properties without clearing levelsCompleted.
 *
 * @param {object} state
 * @returns {object}
 */
export function startLevel4(state) {
  const round1 = getLevel4RoundConfig(1);
  const roundDiff = applyDifficultyForLevel(state, 4, 1);

  state.currentLevel = 4;
  state.status = 'playing';
  state.isPaused = false;
  state.performanceStarted = false;
  state.performanceCompleted = false;
  state.finalVictory = false;
  resetLevelScoring(state);
  resetHealth(state, state.selectedDifficulty, 4);
  state.timer = 0;
  state.caughtNotes = 0;
  state.missedNotes = 0;
  state.correctCatches = 0;
  state.incorrectCatches = 0;
  state.currentRound = 1;
  state.totalRounds = LEVEL4_TOTAL_ROUNDS;
  state.requiredNotes = clampSafe(
    round1.requiredNotes + roundDiff.sequenceLengthOffset,
    4,
    14
  );
  state.collectedNotes = 0;
  state.levelTimer = getScaledLevelTime(LEVEL4_TIME_LIMIT, state);
  state.accuracy = 100;
  state.maxMistakes = roundDiff.mistakeLimit;
  state.requiredScore = LEVEL4_REQUIRED_SCORE;
  state.stars = 0;
  state.failReason = '';
  state.activeNotes = [];
  state.cosmicPaths = createCosmicPaths();
  state.activeCosmicPath = 0;
  state.pathProgress = 0;
  state.gravityDirection = 'normal';
  state.gravityShiftActive = false;
  state.gravityShiftTimer = 0;
  state.gravityWarningTimer = 0;
  state.gravityCycleCooldown = clampSafe(
    GRAVITY_COOLDOWN_DURATION * roundDiff.gravityCooldownMultiplier,
    SAFE_LIMITS.minGravityCooldown,
    SAFE_LIMITS.maxGravityCooldown
  );
  state.playerInvulnTimer = 0;
  state.cosmicEnvironment = createCosmicEnvironment();
  state.movingObstacles = createCosmicObstacles(1, roundDiff.movingObstacleSpeed);
  resetPowerUps(state);
  state.cosmicFeedback = 'Round 1: Orbital Introduction — Follow the curved starlight paths!';
  state.player = createInitialPlayer();

  return state;
}

/**
 * Retries Level 4 cleanly while keeping previously saved levelsCompleted.
 *
 * @param {object} state
 * @returns {object}
 */
export function retryLevel4(state) {
  return startLevel4(state);
}

/**
 * Spawns a curved-path cosmic note on one of the predefined Bezier paths.
 *
 * @param {object} state
 * @param {object} [options]
 * @returns {object|null}
 */
export function spawnLevel4Note(state, options = {}) {
  if (!state || state.status !== 'playing' || !Array.isArray(state.activeNotes)) {
    return null;
  }

  const randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random;
  const paths =
    Array.isArray(state.cosmicPaths) && state.cosmicPaths.length > 0
      ? state.cosmicPaths
      : createCosmicPaths();
  const roundConfig = getLevel4RoundConfig(state.currentRound);

  const pathIndex =
    typeof options.pathIndex === 'number'
      ? Math.max(0, Math.min(paths.length - 1, options.pathIndex))
      : Math.floor(randomFn() * paths.length);
  const path = paths[pathIndex];

  let noteType = options.type;
  if (!noteType) {
    const roll = randomFn();
    if (roll < roundConfig.redNoteChance) {
      noteType = 'red';
    } else {
      noteType = pickSpecialCollectibleType(randomFn);
    }
  }

  const isSpecial = SPECIAL_NOTE_TYPES.includes(noteType);
  const color = isSpecial
    ? undefined
    : noteType === 'red'
      ? '#ff4d6d'
      : noteType === 'golden'
        ? '#ffd166'
        : path.color;

  const note = createNote({
    type: noteType,
    path: path.name,
    color,
    accentColor: isSpecial ? undefined : noteType === 'red' ? '#9f1239' : '#312e81',
    speed: getScaledNoteSpeed(roundConfig.curveSpeed, state, true),
    randomFn,
  });

  note.pathIndex = pathIndex;
  note.pathProgress = options.pathProgress ?? 0;
  note.curveSpeed =
    options.curveSpeed ?? getScaledNoteSpeed(roundConfig.curveSpeed, state, true);
  note.baseCurveSpeed = note.curveSpeed;
  note.curveDirection = 1;
  note.manualOverride = false;

  if (state.slowMotionActive) {
    applySlowMotionToEntity(note, state.slowMotionFactor);
  }

  const startPos = samplePathPosition(path, note.pathProgress, note.width);
  note.x = startPos.x;
  note.y = startPos.y;

  state.activeCosmicPath = pathIndex;
  state.activeNotes.push(note);
  return note;
}

/**
 * Transitions Level 4 into failed state and preserves saved levelsCompleted.
 *
 * @param {object} state
 * @param {string} reason
 */
function failLevel4(state, reason) {
  triggerGameOver(state, reason);
  syncAccuracyState(
    state,
    state.correctCatches,
    state.incorrectCatches,
    state.missedNotes
  );
}

/**
 * Updates player horizontal + controlled vertical positioning for Cosmic Rhythm.
 *
 * @param {object} state
 * @param {{ left?: boolean, right?: boolean, up?: boolean, down?: boolean }} input
 * @param {number} dt
 */
function updateLevel4PlayerPosition(state, input, dt) {
  updatePlayerMovement(state, input, dt, STAGE_WIDTH);
  if (!state.player || state.status !== 'playing') {
    return;
  }

  const minY = STAGE_HEIGHT - state.player.height - 64;
  const maxY = STAGE_HEIGHT - state.player.height - 18;
  let verticalAxis = 0;
  if (input?.up && !input?.down) verticalAxis = -1;
  else if (input?.down && !input?.up) verticalAxis = 1;

  if (verticalAxis !== 0) {
    state.player.y = Math.max(
      minY,
      Math.min(maxY, state.player.y + verticalAxis * 220 * dt)
    );
    syncCatcherPosition(state.player);
  }
}

/**
 * Updates Level 4 cosmic environment, gravity shifts, curved notes, obstacles,
 * collisions, timer, and round/level progression.
 *
 * @param {object} state
 * @param {{ left?: boolean, right?: boolean, up?: boolean, down?: boolean }} [input={}]
 * @param {number} [dt=0]
 * @param {number} [stageHeight=STAGE_HEIGHT]
 * @returns {object} Event summary for audio and particle feedback.
 */
export function updateLevel4(
  state,
  input = {},
  dt = 0,
  stageHeight = STAGE_HEIGHT
) {
  const events = {
    caughtType: null,
    caughtPos: null,
    popupText: null,
    popupColor: null,
    shieldBlocked: false,
    obstacleHit: false,
    gravityWarningStarted: false,
    gravityShiftStarted: false,
    roundCompleted: false,
    levelCompleted: false,
    levelFailed: false,
  };

  if (!state || state.status !== 'playing' || state.isPaused || state.currentLevel !== 4) {
    return events;
  }

  const safeDt = Math.max(0, Number(dt) || 0);
  state.timer += safeDt;
  state.levelTimer = Math.max(0, state.levelTimer - safeDt);
  updatePowerUps(state, safeDt);

  if (state.levelTimer <= 0) {
    failLevel4(state, 'Time expired!');
    events.levelFailed = true;
    return events;
  }

  if (state.playerInvulnTimer > 0) {
    state.playerInvulnTimer = Math.max(0, state.playerInvulnTimer - safeDt);
  }

  updateCosmicEnvironment(state.cosmicEnvironment, safeDt);
  updateLevel4PlayerPosition(state, input, safeDt);
  updateCosmicObstacles(state.movingObstacles, safeDt);

  // Gravity-shift lifecycle (Rounds 2 & 3 automatically, or when manually activated)
  const roundConfig = getLevel4RoundConfig(state.currentRound);
  if (state.gravityShiftActive) {
    state.gravityShiftTimer = Math.max(0, state.gravityShiftTimer - safeDt);
    if (state.gravityShiftTimer === 0) {
      deactivateGravityShift(state);
      state.gravityCycleCooldown = GRAVITY_COOLDOWN_DURATION;
    }
  } else if (roundConfig.gravityEnabled) {
    if (state.gravityWarningTimer > 0) {
      state.gravityWarningTimer = Math.max(0, state.gravityWarningTimer - safeDt);
      if (state.gravityWarningTimer === 0) {
        activateGravityShift(state);
        events.gravityShiftStarted = true;
      }
    } else {
      state.gravityCycleCooldown = Math.max(
        0,
        (state.gravityCycleCooldown ?? GRAVITY_COOLDOWN_DURATION) - safeDt
      );
      if (state.gravityCycleCooldown === 0) {
        state.gravityWarningTimer = GRAVITY_WARNING_DURATION;
        state.cosmicFeedback = 'Warning: Gravity Shift incoming!';
        events.gravityWarningStarted = true;
      }
    }
  }

  // Player-obstacle collision
  if (state.playerInvulnTimer === 0 && Array.isArray(state.movingObstacles)) {
    for (const obs of state.movingObstacles) {
      if (checkRectCollision(state.player, obs)) {
        obs.hitFlash = 1;
        state.playerInvulnTimer = PLAYER_INVULN_DURATION;

        const obsMistake = registerMistake(state, {
          kind: 'obstacle',
          reason: 'Too many cosmic collisions!',
          eventId: `l4-obs-${obs.id || 0}-${Math.round((state.timer || 0) * 100)}`,
          scorePenalty: 5,
        });
        if (obsMistake.protectedByShield) {
          state.cosmicFeedback = 'Shield blocked the cosmic obstacle!';
          events.shieldBlocked = true;
          break;
        }
        if (!obsMistake.ignoredDuplicate) {
          state.incorrectCatches += 1;
          state.cosmicFeedback = 'Hit a cosmic obstacle! -5 pts';
          events.obstacleHit = true;
        }
        if (obsMistake.gameOver || checkGameOver(state)) {
          failLevel4(state, 'Too many cosmic collisions!');
          events.levelFailed = true;
          return events;
        }
        break;
      }
    }
  }

  // Update curved notes & catcher collisions
  const paths = state.cosmicPaths || createCosmicPaths();
  const catcher = state.player?.catcher;
  const remainingNotes = [];
  let roundJustCompleted = false;

  for (const note of state.activeNotes) {
    if (!note || note.collected) {
      continue;
    }

    if (!note.manualOverride) {
      const inGravityZone =
        note.y >= GRAVITY_ZONE.yMin && note.y <= GRAVITY_ZONE.yMax;
      const targetDir = state.gravityShiftActive && inGravityZone ? -0.65 : 1;
      note.curveDirection += (targetDir - note.curveDirection) * Math.min(1, safeDt * 10);

      note.pathProgress += note.curveDirection * note.curveSpeed * safeDt;
      if (note.pathProgress < 0.05) {
        note.pathProgress = 0.05;
      }

      const path = paths[note.pathIndex] || paths[0];
      const pos = samplePathPosition(path, note.pathProgress, note.width);
      note.x = pos.x;
      note.y = pos.y;
      state.activeCosmicPath = note.pathIndex;
      state.pathProgress = note.pathProgress;
    }

    if (catcher && checkRectCollision(catcher, note)) {
      note.collected = true;
      note.active = false;
      events.caughtPos = {
        x: note.x + note.width / 2,
        y: note.y + note.height / 2,
        color: note.color,
      };

      if (note.isCollectible) {
        updateCombo(state);
        const effect = applyCollectedNoteEffect(state, note);
        state.caughtNotes += 1;
        state.correctCatches += 1;
        state.collectedNotes += 1;
        events.caughtType = effect.soundEffect;
        events.popupText = effect.popupText;
        events.popupColor = effect.popupColor;
        checkAchievements(state);

        if (state.collectedNotes >= state.requiredNotes) {
          roundJustCompleted = true;
          break;
        }
      } else {
        const noteMistake = registerMistake(state, {
          kind: 'red-hazard',
          reason: 'Too many incorrect notes caught!',
          eventId: note.id ? `l4-catch-${note.id}` : null,
          scorePenalty: 5,
        });
        if (noteMistake.protectedByShield) {
          events.shieldBlocked = true;
          events.caughtType = 'shield-block';
        } else if (!noteMistake.ignoredDuplicate) {
          state.incorrectCatches += 1;
          events.caughtType = 'wrong';
        }
        if (noteMistake.gameOver || checkGameOver(state)) {
          failLevel4(state, state.failReason || 'Too many incorrect notes caught!');
          events.levelFailed = true;
          return events;
        }
      }
      continue;
    }

    if (note.y >= stageHeight) {
      if (note.isCollectible) {
        const missRes = registerMistake(state, {
          kind: 'missed-note',
          reason: 'Missed too many cosmic notes!',
          eventId: note.id ? `l4-miss-${note.id}` : null,
          scorePenalty: 0,
        });
        if (missRes.gameOver) {
          failLevel4(state, state.failReason || 'Missed too many cosmic notes!');
          events.levelFailed = true;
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

  if (roundJustCompleted) {
    addScore(state, roundConfig.completionBonus, { applyCombo: false, isPureBonus: true });
    events.roundCompleted = true;

    if (state.currentRound < state.totalRounds) {
      restoreHealth(state, 1, `L4-R${state.currentRound}`);
      state.currentRoundMistakes = 0;
      const nextRound = getLevel4RoundConfig(state.currentRound + 1);
      const nextDiff = applyDifficultyForLevel(state, 4, nextRound.round);
      state.currentRound = nextRound.round;
      state.collectedNotes = 0;
      state.requiredNotes = clampSafe(
        nextRound.requiredNotes + nextDiff.sequenceLengthOffset,
        4,
        14
      );
      state.activeNotes = [];
      state.gravityShiftActive = false;
      state.gravityDirection = 'normal';
      state.gravityShiftTimer = 0;
      state.gravityWarningTimer = 0;
      state.gravityCycleCooldown = clampSafe(
        4.5 * nextDiff.gravityCooldownMultiplier,
        SAFE_LIMITS.minGravityCooldown,
        SAFE_LIMITS.maxGravityCooldown
      );
      state.movingObstacles = createCosmicObstacles(
        nextRound.round,
        nextDiff.movingObstacleSpeed
      );
      if (state.slowMotionActive) {
        for (const obs of state.movingObstacles) {
          applySlowMotionToEntity(obs, state.slowMotionFactor);
        }
      }
      state.cosmicFeedback = `Round ${nextRound.round}: ${nextRound.name}!`;
    } else if (state.score >= state.requiredScore) {
      state.status = 'level-complete';
      state.activeNotes = [];
      state.gravityShiftActive = false;
      state.gravityDirection = 'normal';
      state.stars = calculateStars(state.accuracy);
      state.cosmicFeedback = 'Cosmic Rhythm Mastered!';
      events.levelCompleted = true;
      if (!state.levelsCompleted.includes(4)) {
        state.levelsCompleted.push(4);
      }
      finalizeLevelCompletion(state);
      if (state.player) {
        state.player.direction = 'idle';
      }
    } else {
      failLevel4(state, 'Required score not reached!');
      events.levelFailed = true;
    }
    return events;
  }

  state.activeNotes = remainingNotes;
  return events;
}
