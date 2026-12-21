import {
  GAME_SUBTITLE,
  GAME_TITLE,
  INSTRUCTIONS_ITEMS,
  LEVEL_FIVE_PLACEHOLDER,
  advanceFromCompletedLevel,
  initializeGame,
  openInstructions,
  pauseGame,
  resumeGame,
  returnToMenu,
  startGame,
  toggleSound,
} from './src/game.js';
import {
  STAGE_HEIGHT,
  STAGE_WIDTH,
  syncCatcherPosition,
  updatePlayerMovement,
} from './src/player.js';
import {
  MUSICAL_PITCHES,
  PITCH_STYLES,
  getRoundConfig,
  retryLevel1,
  spawnLevel1Note,
  updateLevel1,
} from './src/level1.js';
import {
  LANE_CONFIGS,
  LANE_SIDE_MARGIN,
  getLevel2RoundConfig,
  retryLevel2,
  spawnLevel2Wave,
  startLevel2,
  switchLane,
  updateLevel2,
} from './src/level2.js';
import {
  retryLevel3,
  startLevel3,
  submitMemoryNote,
  updateLevel3,
} from './src/level3.js';
import {
  GRAVITY_ZONE,
  getLevel4RoundConfig,
  retryLevel4,
  spawnLevel4Note,
  startLevel4,
  updateLevel4,
} from './src/level4.js';
import {
  getAudioCurrentTime,
  initializeAudio,
  loadAudioSettings,
  pauseBackgroundMusic,
  playBackgroundMusic,
  playSoundEffect,
  resumeBackgroundMusic,
  setMusicVolume,
  setSoundVolume,
  startCosmicAmbient,
  stopAllAudio,
  stopBackgroundMusic,
  stopCosmicAmbient,
  toggleMusic,
  toggleSoundEffects,
} from './src/audio.js';
import {
  updateRhythmTracker,
} from './src/rhythm.js';
import {
  loadHighScores,
} from './src/scoring.js';
import {
  loadUnlockedAchievements,
} from './src/achievements.js';
import {
  getScaledSpawnInterval,
  setDifficulty,
} from './src/difficulty.js';
import {
  createHudPresenter,
} from './src/hud.js';
import {
  applySavedProgress,
  canStartLevel,
  getAllLevelCards,
  getLevelCardData,
  getProgressSummary,
  openLevelSelect,
  resetProgress,
  saveProgress,
  selectLevelCard,
  syncUnlockedLevels,
} from './src/levels.js';
import {
  getFinalStageConfig,
  initLevel5,
  retryLevel5,
  spawnFinalStageNote,
  startFinalPerformance,
  submitFinalMemoryNote,
  updateLevel5,
} from './src/level5.js';
import {
  computePlayerAnimation,
  createEffectsManager,
  emitComboMilestoneEffect,
  emitNoteCollectionEffect,
  emitParticles,
  emitScorePopupEffect,
  emitShockwaveRing,
  getLevelEffectFrame,
  getNoteAnimationTransform,
  loadReducedEffectsSetting,
  setReducedEffects,
  startLevelTransition,
  triggerLanePulse,
  triggerPlayerAnimation,
  updateEffectsManager,
} from './src/effects.js';
import {
  createScreenController,
  getFinalCompletionScreenData,
  getGameOverScreenData,
  getPauseScreenData,
  getVictoryScreenData,
} from './src/screens.js';

const BASE_WIDTH = STAGE_WIDTH;
const BASE_HEIGHT = STAGE_HEIGHT;
const NOTE_SYMBOLS = ['\u266A', '\u266B', '\u2669', '\u266C'];
const NOTE_COLORS = ['#ff4ecd', '#38f2e5', '#ffd166'];
const GARDEN_FLOWERS = [
  { x: 95, color: '#ff4ecd' },
  { x: 165, color: '#ffd166' },
  { x: 255, color: '#38f2e5' },
  { x: 350, color: '#c084fc' },
  { x: 615, color: '#ffd166' },
  { x: 710, color: '#ff4ecd' },
  { x: 805, color: '#38f2e5' },
  { x: 875, color: '#fb923c' },
];
const CITY_BUILDINGS = [
  { x: 6, w: 66, h: 250, accent: '#ff4ecd' },
  { x: 112, w: 72, h: 175, accent: '#a78bfa' },
  { x: 265, w: 64, h: 210, accent: '#38f2e5' },
  { x: 430, w: 80, h: 190, accent: '#ff4ecd' },
  { x: 610, w: 68, h: 225, accent: '#ffd166' },
  { x: 760, w: 74, h: 185, accent: '#38f2e5' },
  { x: 888, w: 66, h: 260, accent: '#ffd166' },
];

/**
 * Generates decorative floating musical notes with varied positions, sizes, and speeds.
 *
 * @param {number} count
 * @returns {Array<object>}
 */
function createFloatingNotes(count = 18) {
  return Array.from({ length: count }, (_, index) => ({
    x: ((index * 137) % (BASE_WIDTH - 80)) + 40,
    y: (index * 97) % BASE_HEIGHT,
    speedY: 16 + (index % 5) * 6,
    swayAmp: 10 + (index % 4) * 5,
    swaySpeed: 0.9 + (index % 3) * 0.35,
    phase: index * 0.85,
    size: 20 + (index % 4) * 7,
    symbol: NOTE_SYMBOLS[index % NOTE_SYMBOLS.length],
    color: NOTE_COLORS[index % NOTE_COLORS.length],
    alpha: 0.45 + (index % 4) * 0.12,
  }));
}

/**
 * Advances floating musical note positions using frame delta time.
 *
 * @param {Array<object>} notes
 * @param {number} dt
 * @param {number} elapsed
 */
function updateFloatingNotes(notes, dt, elapsed) {
  for (const note of notes) {
    note.y -= note.speedY * dt;
    note.drawX = note.x + Math.sin(elapsed * note.swaySpeed + note.phase) * note.swayAmp;

    if (note.y < -36) {
      note.y = BASE_HEIGHT + 36;
    }
  }
}

/**
 * Resizes the canvas backing store cleanly to match its CSS display size
 * and device pixel ratio while keeping drawing coordinates in a 960x540 space.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {CanvasRenderingContext2D} ctx
 */
function resizeCanvas(canvas, ctx) {
  const rect = canvas.getBoundingClientRect();
  const displayWidth = Math.max(1, Math.round(rect.width || BASE_WIDTH));
  const displayHeight = Math.max(1, Math.round(rect.height || BASE_HEIGHT));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const targetWidth = Math.round(displayWidth * dpr);
  const targetHeight = Math.round(displayHeight * dpr);

  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  ctx.setTransform(
    canvas.width / BASE_WIDTH,
    0,
    0,
    canvas.height / BASE_HEIGHT,
    0,
    0
  );
}

/**
 * Draws a rounded rectangle path cleanly across browsers.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {number} radius
 */
function traceRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Draws the animated deep purple / midnight-blue musical background for menu screens.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} elapsed
 */
function drawAnimatedMenuBackground(ctx, elapsed) {
  const bgGradient = ctx.createLinearGradient(0, 0, BASE_WIDTH, BASE_HEIGHT);
  bgGradient.addColorStop(0, '#0a061d');
  bgGradient.addColorStop(0.5, '#1b1046');
  bgGradient.addColorStop(1, '#0e1d4c');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const pinkX = 180 + Math.sin(elapsed * 0.45) * 45;
  const pinkY = 140 + Math.cos(elapsed * 0.35) * 28;
  const cyanX = 770 + Math.cos(elapsed * 0.4) * 50;
  const cyanY = 390 + Math.sin(elapsed * 0.5) * 30;

  ctx.save();
  const pinkGlow = ctx.createRadialGradient(pinkX, pinkY, 10, pinkX, pinkY, 210);
  pinkGlow.addColorStop(0, 'rgba(255, 78, 205, 0.22)');
  pinkGlow.addColorStop(1, 'rgba(255, 78, 205, 0)');
  ctx.fillStyle = pinkGlow;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const cyanGlow = ctx.createRadialGradient(cyanX, cyanY, 10, cyanX, cyanY, 230);
  cyanGlow.addColorStop(0, 'rgba(56, 242, 229, 0.2)');
  cyanGlow.addColorStop(1, 'rgba(56, 242, 229, 0)');
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(184, 196, 230, 0.14)';
  ctx.lineWidth = 1.6;
  const staffTop = 195;
  const staffGap = 36;

  for (let line = 0; line < 5; line += 1) {
    const baseY = staffTop + line * staffGap;
    ctx.beginPath();
    for (let x = 0; x <= BASE_WIDTH; x += 48) {
      const waveY = baseY + Math.sin(x * 0.008 + elapsed * 1.1 + line * 0.4) * 6;
      if (x === 0) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a decorative musical tree with hanging glowing notes.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} groundY
 * @param {number} elapsed
 * @param {number} scale
 */
function drawMusicalTree(ctx, x, groundY, elapsed, scale = 1) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2.5;
  traceRoundedRect(ctx, -14, -95, 28, 95, 8);
  ctx.fill();
  ctx.stroke();

  const canopyCircles = [
    { cx: 0, cy: -125, r: 46, color: '#22c55e' },
    { cx: -32, cy: -102, r: 34, color: '#16a34a' },
    { cx: 32, cy: -102, r: 34, color: '#16a34a' },
    { cx: 0, cy: -148, r: 34, color: '#4ade80' },
  ];

  for (const leaf of canopyCircles) {
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.arc(leaf.cx, leaf.cy, leaf.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = '700 17px "Segoe UI Symbol", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const sway = Math.sin(elapsed * 2 + x) * 3;
  ctx.fillStyle = '#ffd166';
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 10;
  ctx.fillText('\u266A', -20 + sway, -112);
  ctx.fillStyle = '#ff4ecd';
  ctx.shadowColor = '#ff4ecd';
  ctx.fillText('\u266B', 22 - sway, -124);
  ctx.restore();
}

/**
 * Draws a vibrant colourful flower swaying gently on the grass.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {string} petalColor
 * @param {number} elapsed
 */
function drawFlower(ctx, x, y, petalColor, elapsed) {
  const sway = Math.sin(elapsed * 2.4 + x * 0.05) * 2.5;
  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.5, -14, sway, -24);
  ctx.stroke();

  ctx.translate(sway, -26);
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i += 1) {
    const angle = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * 7, Math.sin(angle) * 7, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the Level 1: Melody Garden daytime magical environment.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} elapsed
 */
function drawMelodyGardenBackground(ctx, elapsed) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
  skyGrad.addColorStop(0, '#0ea5e9');
  skyGrad.addColorStop(0.45, '#7dd3fc');
  skyGrad.addColorStop(0.82, '#d9f99d');
  skyGrad.addColorStop(1, '#bbf7d0');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const sunX = 835;
  const sunY = 92;
  ctx.save();
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 175);
  sunHalo.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
  sunHalo.addColorStop(0.35, 'rgba(253, 224, 71, 0.45)');
  sunHalo.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 175, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  const clouds = [
    { base: 140, y: 95, speed: 9, scale: 1 },
    { base: 480, y: 74, speed: 6, scale: 0.85 },
    { base: 700, y: 145, speed: 11, scale: 0.75 },
  ];
  for (const c of clouds) {
    const cx = ((c.base + elapsed * c.speed) % (BASE_WIDTH + 180)) - 90;
    ctx.beginPath();
    ctx.arc(cx, c.y, 24 * c.scale, 0, Math.PI * 2);
    ctx.arc(cx + 22 * c.scale, c.y - 8 * c.scale, 28 * c.scale, 0, Math.PI * 2);
    ctx.arc(cx + 48 * c.scale, c.y, 22 * c.scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.moveTo(0, 445);
  ctx.quadraticCurveTo(220, 365, 480, 430);
  ctx.quadraticCurveTo(730, 485, BASE_WIDTH, 395);
  ctx.lineTo(BASE_WIDTH, BASE_HEIGHT);
  ctx.lineTo(0, BASE_HEIGHT);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(310, 420, 620, 465);
  ctx.quadraticCurveTo(810, 495, BASE_WIDTH, 450);
  ctx.lineTo(BASE_WIDTH, BASE_HEIGHT);
  ctx.lineTo(0, BASE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawMusicalTree(ctx, 72, 485, elapsed, 0.95);
  drawMusicalTree(ctx, BASE_WIDTH - 76, 485, elapsed, 1.0);

  ctx.save();
  const grassGrad = ctx.createLinearGradient(0, BASE_HEIGHT - 44, 0, BASE_HEIGHT);
  grassGrad.addColorStop(0, '#16a34a');
  grassGrad.addColorStop(1, '#14532d');
  ctx.fillStyle = grassGrad;
  ctx.fillRect(0, BASE_HEIGHT - 36, BASE_WIDTH, 36);
  ctx.restore();

  for (const flower of GARDEN_FLOWERS) {
    drawFlower(ctx, flower.x, BASE_HEIGHT - 22, flower.color, elapsed);
  }
}

/**
 * Draws the Level 2: Neon Beat City midnight skyline, animated lights, and four lanes.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 * @param {number} elapsed
 */
function drawNeonBeatCityBackground(ctx, state, elapsed) {
  // 1. Dark midnight city sky
  const nightGrad = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
  nightGrad.addColorStop(0, '#050314');
  nightGrad.addColorStop(0.55, '#120833');
  nightGrad.addColorStop(1, '#1c0f4d');
  ctx.fillStyle = nightGrad;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // 2. Twinkling night stars
  ctx.save();
  for (let i = 0; i < 24; i += 1) {
    const sx = (i * 97 + 35) % BASE_WIDTH;
    const sy = (i * 53 + 22) % 210;
    const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.4 + i));
    ctx.fillStyle = `rgba(226, 232, 240, ${twinkle})`;
    ctx.fillRect(sx, sy, 2.2, 2.2);
  }
  ctx.restore();

  // 3. Glowing neon city skyline silhouettes & animated lights
  ctx.save();
  const floorY = BASE_HEIGHT - 24;
  for (let bIndex = 0; bIndex < CITY_BUILDINGS.length; bIndex += 1) {
    const b = CITY_BUILDINGS[bIndex];
    const topY = floorY - b.h;
    ctx.fillStyle = '#0c0826';
    ctx.strokeStyle = b.accent;
    ctx.lineWidth = 1.6;
    ctx.fillRect(b.x, topY, b.w, b.h);
    ctx.globalAlpha = 0.5;
    ctx.strokeRect(b.x, topY, b.w, b.h);

    // Animated neon windows
    const rows = Math.floor((b.h - 28) / 22);
    const cols = 3;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const pulse = Math.sin(elapsed * 2.5 + bIndex + r * 0.7 + c) > -0.25;
        ctx.fillStyle = b.accent;
        ctx.globalAlpha = pulse ? 0.45 : 0.12;
        ctx.fillRect(b.x + 10 + c * 18, topY + 14 + r * 20, 10, 10);
      }
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // 4. Four vertical musical lanes with active lane spotlight
  const laneCount = state.totalLanes || 4;
  const usableWidth = BASE_WIDTH - LANE_SIDE_MARGIN * 2;
  const laneWidth = usableWidth / laneCount;

  for (let i = 0; i < laneCount; i += 1) {
    const laneLeft = LANE_SIDE_MARGIN + i * laneWidth;
    const laneConfig = LANE_CONFIGS[i] || LANE_CONFIGS[0];
    const isActive = i === state.activeLane;

    ctx.save();
    // Vertical lane fill
    const laneGrad = ctx.createLinearGradient(0, 75, 0, floorY);
    if (isActive) {
      laneGrad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
      laneGrad.addColorStop(0.65, `${laneConfig.color}28`);
      laneGrad.addColorStop(1, `${laneConfig.color}55`);
    } else {
      laneGrad.addColorStop(0, 'rgba(10, 8, 30, 0.35)');
      laneGrad.addColorStop(1, `${laneConfig.color}14`);
    }
    ctx.fillStyle = laneGrad;
    ctx.fillRect(laneLeft, 0, laneWidth, floorY);

    // Glowing lane rails
    ctx.strokeStyle = isActive ? laneConfig.color : `${laneConfig.color}55`;
    ctx.lineWidth = isActive ? 3 : 1.5;
    if (isActive) {
      ctx.shadowColor = laneConfig.color;
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.moveTo(laneLeft, 0);
    ctx.lineTo(laneLeft, floorY);
    ctx.moveTo(laneLeft + laneWidth, 0);
    ctx.lineTo(laneLeft + laneWidth, floorY);
    ctx.stroke();

    // Neon floor pad & lane label
    ctx.shadowBlur = isActive ? 16 : 0;
    ctx.fillStyle = isActive ? laneConfig.color : 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(laneLeft + 10, floorY - 5, laneWidth - 20, isActive ? 7 : 3);

    ctx.shadowBlur = 0;
    ctx.fillStyle = isActive ? laneConfig.color : 'rgba(226, 232, 240, 0.45)';
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(laneConfig.label, laneLeft + laneWidth / 2, BASE_HEIGHT - 11);
    ctx.restore();
  }

  // 5. Neon floor horizon line
  ctx.save();
  const floorGrad = ctx.createLinearGradient(0, floorY, BASE_WIDTH, floorY);
  floorGrad.addColorStop(0, '#ff4ecd');
  floorGrad.addColorStop(0.35, '#38f2e5');
  floorGrad.addColorStop(0.7, '#a78bfa');
  floorGrad.addColorStop(1, '#ffd166');
  ctx.strokeStyle = floorGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(BASE_WIDTH, floorY);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the Level 3: Echo Forest magical dark-green woodland, glowing trees,
 * fireflies, and the central Echo Crystal preview note when active.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 * @param {number} elapsed
 */
function drawEchoForestBackground(ctx, state, elapsed) {
  // 1. Dark green enchanted forest sky
  const forestGrad = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
  forestGrad.addColorStop(0, '#031512');
  forestGrad.addColorStop(0.5, '#092e27');
  forestGrad.addColorStop(1, '#12183f');
  ctx.fillStyle = forestGrad;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  // 2. Soft green, purple, and blue radial forest lighting
  const auras = [
    { x: 210, y: 200, r: 220, color: 'rgba(52, 211, 153, 0.2)' },
    { x: 500, y: 180, r: 240, color: 'rgba(167, 139, 250, 0.18)' },
    { x: 780, y: 240, r: 210, color: 'rgba(56, 189, 248, 0.18)' },
  ];
  for (const aura of auras) {
    const grad = ctx.createRadialGradient(aura.x, aura.y, 12, aura.x, aura.y, aura.r);
    grad.addColorStop(0, aura.color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  }

  // 3. Layered enchanted pine silhouettes
  const trees = [
    { x: 65, h: 250, w: 96, color: '#064e3b', glow: '#34d399' },
    { x: 175, h: 200, w: 80, color: '#065f46', glow: '#38bdf8' },
    { x: 325, h: 170, w: 72, color: '#043f32', glow: '#a78bfa' },
    { x: 645, h: 180, w: 74, color: '#043f32', glow: '#38bdf8' },
    { x: 785, h: 215, w: 84, color: '#065f46', glow: '#a78bfa' },
    { x: 895, h: 260, w: 96, color: '#064e3b', glow: '#34d399' },
  ];

  const groundY = BASE_HEIGHT - 26;
  for (const t of trees) {
    ctx.save();
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.moveTo(t.x, groundY - t.h);
    ctx.lineTo(t.x - t.w / 2, groundY);
    ctx.lineTo(t.x + t.w / 2, groundY);
    ctx.closePath();
    ctx.fill();

    // Soft glowing bioluminescent tree accent
    ctx.fillStyle = t.glow;
    ctx.globalAlpha = 0.45 + 0.25 * Math.sin(elapsed * 2 + t.x);
    ctx.shadowColor = t.glow;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(t.x, groundY - t.h * 0.45, 5, 0, Math.PI * 2);
    ctx.arc(t.x - 12, groundY - t.h * 0.25, 4, 0, Math.PI * 2);
    ctx.arc(t.x + 14, groundY - t.h * 0.2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Mossy forest floor & glowing plants
  ctx.save();
  const mossGrad = ctx.createLinearGradient(0, groundY - 8, 0, BASE_HEIGHT);
  mossGrad.addColorStop(0, '#065f46');
  mossGrad.addColorStop(1, '#022c22');
  ctx.fillStyle = mossGrad;
  ctx.fillRect(0, groundY, BASE_WIDTH, BASE_HEIGHT - groundY);
  ctx.restore();

  for (let i = 0; i < 10; i += 1) {
    const px = 48 + i * 96;
    const sway = Math.sin(elapsed * 1.9 + i) * 4;
    ctx.save();
    ctx.strokeStyle = i % 2 === 0 ? '#34d399' : '#a78bfa';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(px, groundY + 4);
    ctx.quadraticCurveTo(px + sway, groundY - 18, px + sway * 1.4, groundY - 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px + sway * 1.4, groundY - 27, 4, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#6ee7b7' : '#c4b5fd';
    ctx.fill();
    ctx.restore();
  }

  // 5. Drifting fireflies
  ctx.save();
  for (let i = 0; i < 24; i += 1) {
    const fx = (i * 113 + Math.sin(elapsed * 0.7 + i) * 32 + elapsed * 12) % BASE_WIDTH;
    const fy = 120 + ((i * 61) % 330) + Math.cos(elapsed * 1.3 + i) * 18;
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * 3.2 + i * 1.7));
    ctx.globalAlpha = pulse;
    ctx.fillStyle = i % 3 === 0 ? '#a78bfa' : '#bef264';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(fx, fy, 3 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. Central Echo Crystal showing the currently highlighted preview note (or ready ring)
  if (state.status === 'playing') {
    const cx = BASE_WIDTH / 2;
    const cy = 295;
    const activePitch =
      state.memoryPreviewActive && state.previewStepIndex >= 0
        ? state.memorySequence[state.previewStepIndex]
        : null;

    ctx.save();
    if (activePitch) {
      const style = PITCH_STYLES[activePitch] || PITCH_STYLES.C;
      const pulseScale = 1 + Math.sin(elapsed * 8) * 0.06;
      ctx.translate(cx, cy);
      ctx.scale(pulseScale, pulseScale);

      ctx.shadowColor = style.color;
      ctx.shadowBlur = 28;
      ctx.fillStyle = style.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;

      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#09061a';
      ctx.font = '900 44px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activePitch, 0, 2);
    } else if (state.memoryInputActive) {
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#d1fae5';
      ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Your Turn!', cx, cy);
    }
    ctx.restore();
  }
}

/**
 * Draws decorative floating musical notes with soft glow.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<object>} notes
 */
function drawFloatingNotes(ctx, notes) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const note of notes) {
    const edgeFade = Math.min(
      1,
      Math.max(0, Math.min(note.y + 20, BASE_HEIGHT - note.y + 20) / 80)
    );

    ctx.globalAlpha = note.alpha * edgeFade;
    ctx.shadowColor = note.color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = note.color;
    ctx.font = `700 ${note.size}px "Segoe UI Symbol", "Segoe UI", sans-serif`;
    ctx.fillText(note.symbol, note.drawX ?? note.x, note.y);
  }
  ctx.restore();
}

/**
 * Draws falling musical notes across Level 1 (pitch letters) and Level 2 (lane badges).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 * @param {number} elapsed
 * @param {boolean} [reducedEffects=false]
 */
function drawActiveNotes(ctx, state, elapsed, reducedEffects = false) {
  const activeNotes = state.activeNotes;
  if (!Array.isArray(activeNotes)) {
    return;
  }

  const isFinalBossMelody = state.currentLevel === 5 && state.finalStage === 5;
  const isSequenceStage =
    state.currentLevel === 1 || (state.currentLevel === 5 && state.finalStage === 1);
  const nextRequiredPitch = isFinalBossMelody
    ? state.finalMelody?.[state.finalMelodyProgress] || null
    : isSequenceStage
      ? state.targetSequence?.[state.sequenceProgress] || null
      : null;

  for (const note of activeNotes) {
    const cx = note.x + note.width / 2;
    const cy = note.y + note.height / 2;
    const fxTransform = getNoteAnimationTransform(note, elapsed, reducedEffects);
    const isTargetNote =
      (isSequenceStage || isFinalBossMelody) &&
      note.type !== 'red' &&
      note.pitch &&
      note.pitch === nextRequiredPitch;

    ctx.save();
    ctx.translate(cx + fxTransform.offsetX, cy);
    ctx.scale(fxTransform.scale, fxTransform.scale);

    if (isTargetNote) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = Math.max(4, fxTransform.glowBlur);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(note.width, note.height) * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (note.type === 'red') {
      ctx.shadowColor = '#ff4d6d';
      ctx.shadowBlur = fxTransform.glowBlur;
      const grad = ctx.createLinearGradient(0, -note.height / 2, 0, note.height / 2);
      grad.addColorStop(0, '#ff758f');
      grad.addColorStop(1, '#be123c');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#09061a';
      ctx.lineWidth = 2.6;

      const rx = note.width / 2;
      const ry = note.height / 2;
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const angle = (i * Math.PI) / 4;
        const radiusScale = i % 2 === 0 ? 1 : 0.78;
        const px = Math.cos(angle) * rx * radiusScale;
        const py = Math.sin(angle) * ry * radiusScale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (note.type === 'golden') {
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = fxTransform.glowBlur;
      const grad = ctx.createLinearGradient(0, -note.height / 2, 0, note.height / 2);
      grad.addColorStop(0, '#fff3b0');
      grad.addColorStop(0.5, note.color);
      grad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#09061a';
      ctx.lineWidth = 2.6;

      ctx.beginPath();
      ctx.moveTo(0, -note.height / 2);
      ctx.lineTo(note.width / 2, 0);
      ctx.lineTo(0, note.height / 2);
      ctx.lineTo(-note.width / 2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (note.type === 'bonus') {
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = fxTransform.glowBlur;
      const grad = ctx.createRadialGradient(0, -4, 3, 0, 0, note.width * 0.6);
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.55, '#fbbf24');
      grad.addColorStop(1, '#d97706');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#09061a';
      ctx.lineWidth = 2.6;

      const outerR = note.width * 0.56;
      const innerR = note.width * 0.27;
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Orbiting golden sparkles
      ctx.fillStyle = '#fef08a';
      const sparkleCount = fxTransform.sparklesCount || 0;
      for (let s = 0; s < sparkleCount; s += 1) {
        const sa = fxTransform.sparkleAngle + (s * Math.PI * 2) / Math.max(1, sparkleCount);
        ctx.beginPath();
        ctx.arc(Math.cos(sa) * (outerR + 6), Math.sin(sa) * (outerR + 6), 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (note.type === 'slow-motion') {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = fxTransform.glowBlur;
      const grad = ctx.createRadialGradient(0, -4, 3, 0, 0, note.width * 0.52);
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.55, '#38bdf8');
      grad.addColorStop(1, '#0284c7');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#09061a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, note.width * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Time-wave outer ring
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        note.width * 0.62,
        fxTransform.timeRingAngle,
        fxTransform.timeRingAngle + Math.PI * 1.45
      );
      ctx.stroke();
    } else if (note.type === 'shield') {
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = fxTransform.glowBlur;
      const grad = ctx.createLinearGradient(0, -note.height / 2, 0, note.height / 2);
      grad.addColorStop(0, '#bbf7d0');
      grad.addColorStop(0.5, '#4ade80');
      grad.addColorStop(1, '#15803d');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#09061a';
      ctx.lineWidth = 2.6;

      const hw = note.width * 0.46;
      const hh = note.height * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, -hh);
      ctx.lineTo(hw, -hh * 0.62);
      ctx.lineTo(hw * 0.88, hh * 0.25);
      ctx.quadraticCurveTo(0, hh * 1.08, 0, hh);
      ctx.quadraticCurveTo(0, hh * 1.08, -hw * 0.88, hh * 0.25);
      ctx.lineTo(-hw, -hh * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (note.type === 'mystery') {
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = fxTransform.glowBlur;
      const grad = ctx.createLinearGradient(-note.width / 2, -note.height / 2, note.width / 2, note.height / 2);
      grad.addColorStop(0, '#e879f9');
      grad.addColorStop(0.5, '#a855f7');
      grad.addColorStop(1, '#6366f1');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#09061a';
      ctx.lineWidth = 2.6;

      traceRoundedRect(
        ctx,
        -note.width / 2,
        -note.height / 2,
        note.width,
        note.height,
        14
      );
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(240, 171, 252, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        note.width * 0.62,
        fxTransform.spinAngle,
        fxTransform.spinAngle + Math.PI * 1.3
      );
      ctx.stroke();

      if (fxTransform.sparklesCount > 0) {
        ctx.fillStyle = '#f5d0fe';
        for (let s = 0; s < fxTransform.sparklesCount; s += 1) {
          const sa = fxTransform.sparkleAngle + s * Math.PI;
          ctx.beginPath();
          ctx.arc(Math.cos(sa) * (note.width * 0.68), Math.sin(sa) * (note.width * 0.68), 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      ctx.shadowColor = note.color;
      ctx.shadowBlur = fxTransform.glowBlur;
      const grad = ctx.createLinearGradient(0, -note.height / 2, 0, note.height / 2);
      grad.addColorStop(0, note.color);
      grad.addColorStop(1, note.accentColor || '#6d28d9');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#09061a';
      ctx.lineWidth = 2.6;

      traceRoundedRect(
        ctx,
        -note.width / 2,
        -note.height / 2,
        note.width,
        note.height,
        12
      );
      ctx.fill();
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (note.type === 'red') {
      ctx.fillStyle = '#fff1f2';
      ctx.font = '900 17px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(note.pitch ? `${note.pitch}\u2715` : '\u2715', 0, 1);
    } else if (note.type === 'bonus') {
      ctx.fillStyle = '#451a03';
      ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('+50', 0, 1);
    } else if (note.type === 'slow-motion') {
      ctx.fillStyle = '#082f49';
      ctx.font = '900 16px "Segoe UI Symbol", "Segoe UI", sans-serif';
      ctx.fillText('\u23F3', 0, 1);
    } else if (note.type === 'shield') {
      ctx.fillStyle = '#052e16';
      ctx.font = '900 15px "Segoe UI Symbol", "Segoe UI", sans-serif';
      ctx.fillText('\u266A', 0, 0);
    } else if (note.type === 'mystery') {
      ctx.fillStyle = '#fdf4ff';
      ctx.font = '900 19px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('?', 0, 1);
    } else {
      ctx.fillStyle = '#09061a';
      ctx.font = '900 18px "Segoe UI Symbol", "Segoe UI", sans-serif';
      ctx.fillText(note.pitch || note.symbol, 0, 1);
    }

    ctx.restore();
  }
}

/**
 * Draws an individual pooled particle shape ('circle', 'star', or 'spark').
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} p
 */
function drawParticleShape(ctx, p) {
  if (p.shape === 'star') {
    const outer = p.size * 1.45;
    const inner = p.size * 0.62;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = p.rotation + (i * Math.PI) / 4;
      const r = i % 2 === 0 ? outer : inner;
      const px = p.x + Math.cos(a) * r;
      const py = p.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (p.shape === 'spark') {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillRect(-p.size * 1.4, -1.4, p.size * 2.8, 2.8);
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Renders active particles from the centralized VFX manager pool.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} vfx
 */
function renderEffectsParticles(ctx, vfx) {
  if (!vfx?.particles) return;
  ctx.save();
  for (const p of vfx.particles) {
    if (!p.active) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / Math.max(0.05, p.maxLife)));
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = vfx.reducedEffects ? 3 : 10;
    drawParticleShape(ctx, p);
  }
  ctx.restore();
}

/**
 * Renders expanding shockwave rings from the centralized VFX manager pool.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} vfx
 */
function renderShockwaveRings(ctx, vfx) {
  if (!vfx?.rings) return;
  ctx.save();
  for (const r of vfx.rings) {
    if (!r.active) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, r.life / Math.max(0.05, r.maxLife))) * 0.85;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = r.lineWidth;
    ctx.shadowColor = r.color;
    ctx.shadowBlur = vfx.reducedEffects ? 2 : 12;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders non-blocking floating score/status popups from the VFX floatingText pool.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} vfx
 */
function renderEffectsFloatingTexts(ctx, vfx) {
  if (!vfx?.floatingTexts) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const item of vfx.floatingTexts) {
    if (!item.active) continue;
    const alpha = Math.max(0, Math.min(1, item.life / Math.max(0.05, item.maxLife)));
    const fontSize = Math.round(17 * (item.scale || 1));
    ctx.font = `800 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(9, 6, 26, 0.9)';
    ctx.strokeText(item.text, item.x, item.y);
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, item.x, item.y);
  }
  ctx.restore();
}

/**
 * Renders non-obstructive level-specific ambient/reactive effects per world.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} vfx
 * @param {object} state
 * @param {number} elapsed
 */
function drawLevelEffectsOverlay(ctx, vfx, state, elapsed) {
  const frame = getLevelEffectFrame(vfx, state, elapsed);
  ctx.save();

  if (frame.theme === 'neon') {
    const laneCount = LANE_CONFIGS.length || 4;
    const usableW = BASE_WIDTH - LANE_SIDE_MARGIN * 2;
    const laneW = usableW / laneCount;
    for (let i = 0; i < laneCount; i += 1) {
      const pulse = frame.laneAlphas[i] || 0;
      if (pulse <= 0.02) continue;
      const lx = LANE_SIDE_MARGIN + i * laneW;
      const color = LANE_CONFIGS[i]?.color || '#38f2e5';
      ctx.globalAlpha = pulse * (vfx?.reducedEffects ? 0.12 : 0.25);
      ctx.fillStyle = color;
      ctx.fillRect(lx + 4, 52, laneW - 8, BASE_HEIGHT - 84);
    }
  } else if (frame.theme === 'forest') {
    const fireflyCount = vfx?.reducedEffects ? 5 : 10;
    for (let i = 0; i < fireflyCount; i += 1) {
      const fx = ((i * 97 + elapsed * (18 + (i % 3) * 7)) % (BASE_WIDTH - 80)) + 40;
      const fy = 100 + ((i * 53 + Math.sin(elapsed * 1.8 + i) * 28) % 290);
      ctx.globalAlpha = frame.fireflyIntensity * (0.45 + 0.35 * Math.sin(elapsed * 3.5 + i));
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#5eead4';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (frame.previewGlow > 0) {
      ctx.globalAlpha = vfx?.reducedEffects ? 0.08 : 0.16;
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 56, BASE_WIDTH - 20, BASE_HEIGHT - 66);
    }
  } else if (frame.theme === 'cosmic' && frame.gravityActive) {
    ctx.globalAlpha = frame.gravityAlpha;
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 4;
    ctx.strokeRect(
      GRAVITY_ZONE.xMin ?? 28,
      110,
      (GRAVITY_ZONE.xMax ?? BASE_WIDTH - 28) - (GRAVITY_ZONE.xMin ?? 28),
      BASE_HEIGHT - 160
    );
  } else if (frame.theme === 'symphony') {
    ctx.globalAlpha = frame.spotlightAlpha;
    for (const sx of [BASE_WIDTH * 0.28, BASE_WIDTH * 0.72]) {
      const beam = ctx.createLinearGradient(sx, 0, sx, BASE_HEIGHT * 0.88);
      beam.addColorStop(0, 'rgba(255, 209, 102, 0.55)');
      beam.addColorStop(1, 'rgba(255, 209, 102, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(sx - 24, 0);
      ctx.lineTo(sx + 24, 0);
      ctx.lineTo(sx + 130, BASE_HEIGHT * 0.88);
      ctx.lineTo(sx - 130, BASE_HEIGHT * 0.88);
      ctx.closePath();
      ctx.fill();
    }
  } else if (frame.theme === 'garden') {
    ctx.globalAlpha = frame.ambientGlow;
    const sunGrad = ctx.createRadialGradient(BASE_WIDTH * 0.5, 40, 20, BASE_WIDTH * 0.5, 40, 320);
    sunGrad.addColorStop(0, 'rgba(255, 232, 163, 0.7)');
    sunGrad.addColorStop(1, 'rgba(255, 232, 163, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, BASE_WIDTH, 320);
  }

  ctx.restore();
}

/**
 * Draws the non-overlapping stage/level transition fade banner cleanly on top.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} vfx
 */
function drawLevelTransitionOverlay(ctx, vfx) {
  const tr = vfx?.transition;
  if (!tr?.active || tr.alpha <= 0) {
    return;
  }

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, tr.alpha));
  ctx.fillStyle = 'rgba(7, 4, 24, 0.52)';
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 32px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(tr.title || '', BASE_WIDTH / 2, BASE_HEIGHT * 0.44);

  if (tr.subtitle) {
    ctx.fillStyle = '#e0e7ff';
    ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(tr.subtitle, BASE_WIDTH / 2, BASE_HEIGHT * 0.52);
  }
  ctx.restore();
}

/**
 * Draws subtle cool-blue screen edge vignette when slow-motion is active,
 * plus subtle beat-pulse rim light synchronized with rhythm state.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 * @param {number} elapsed
 */
function drawPowerUpScreenEffects(ctx, state, elapsed, reducedEffects = false) {
  if (state?.beatPulse > 0.04 && state?.status === 'playing' && !reducedEffects) {
    const beatAlpha = (state.beatPulse * 0.14).toFixed(3);
    ctx.save();
    ctx.strokeStyle = `rgba(56, 242, 229, ${beatAlpha})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, BASE_WIDTH - 4, BASE_HEIGHT - 4);
    ctx.restore();
  }

  if (!state?.slowMotionActive) {
    return;
  }

  const pulse = 0.22 + Math.sin(elapsed * 5) * 0.04;
  ctx.save();
  const vignette = ctx.createRadialGradient(
    BASE_WIDTH / 2,
    BASE_HEIGHT / 2,
    BASE_WIDTH * 0.26,
    BASE_WIDTH / 2,
    BASE_HEIGHT / 2,
    BASE_WIDTH * 0.62
  );
  vignette.addColorStop(0, 'rgba(56, 189, 248, 0)');
  vignette.addColorStop(1, `rgba(14, 165, 233, ${pulse.toFixed(3)})`);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  ctx.restore();
}

/**
 * Draws Level 4: Cosmic Rhythm outer-space environment, curved paths, and gravity zone.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 * @param {number} elapsed
 */
function drawCosmicEnvironment(ctx, state, elapsed) {
  // 1. Deep-space midnight sky
  const spaceGrad = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
  spaceGrad.addColorStop(0, '#03010f');
  spaceGrad.addColorStop(0.5, '#0b0729');
  spaceGrad.addColorStop(1, '#1a0c47');
  ctx.fillStyle = spaceGrad;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const env = state.cosmicEnvironment;
  if (!env) {
    return;
  }

  // 2. Purple, blue, and violet nebula clouds
  for (const nebula of env.nebulae) {
    const grad = ctx.createRadialGradient(
      nebula.x,
      nebula.y,
      15,
      nebula.x,
      nebula.y,
      nebula.radius
    );
    grad.addColorStop(0, nebula.color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
  }

  // 3. Distant spiral galaxies
  ctx.save();
  for (const galaxy of env.galaxies) {
    ctx.save();
    ctx.translate(galaxy.x, galaxy.y);
    ctx.rotate(galaxy.angle);
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, galaxy.radius, galaxy.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 4. Twinkling parallax stars
  const playerParallax = state.player ? (state.player.x - BASE_WIDTH / 2) * 0.02 : 0;
  ctx.save();
  for (const star of env.stars) {
    const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(elapsed * star.speed + star.phase));
    const sx = (star.x - playerParallax * (star.parallax * 0.25) + BASE_WIDTH) % BASE_WIDTH;
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(sx, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 5. Slow-moving glowing planets
  for (const planet of env.planets) {
    ctx.save();
    ctx.shadowColor = planet.color;
    ctx.shadowBlur = 18;
    ctx.fillStyle = planet.color;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
    ctx.fill();

    if (planet.hasRing && planet.ringColor) {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = planet.ringColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(
        planet.x,
        planet.y,
        planet.radius * 1.65,
        planet.radius * 0.45,
        -0.25,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Decorative shooting meteors
  ctx.save();
  for (const meteor of env.meteors) {
    if (meteor.cooldown > 0) {
      continue;
    }
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#38f2e5';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(meteor.x, meteor.y);
    ctx.lineTo(meteor.x - meteor.vx * 0.22, meteor.y - meteor.vy * 0.22);
    ctx.stroke();
  }
  ctx.restore();

  // 7. Curved Bezier cosmic path guides
  if (Array.isArray(state.cosmicPaths)) {
    ctx.save();
    ctx.setLineDash([7, 9]);
    ctx.lineDashOffset = -elapsed * 28;
    ctx.lineWidth = 1.8;

    for (const path of state.cosmicPaths) {
      ctx.strokeStyle = `${path.color}44`;
      ctx.beginPath();
      ctx.moveTo(path.p0.x, path.p0.y);
      ctx.bezierCurveTo(
        path.p1.x,
        path.p1.y,
        path.p2.x,
        path.p2.y,
        path.p3.x,
        path.p3.y
      );
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 8. Designated Gravity-Shift Zone band
  const zoneHeight = GRAVITY_ZONE.yMax - GRAVITY_ZONE.yMin;
  ctx.save();
  if (state.gravityShiftActive) {
    ctx.fillStyle = 'rgba(255, 78, 205, 0.14)';
    ctx.strokeStyle = 'rgba(255, 78, 205, 0.65)';
  } else if (state.gravityWarningTimer > 0) {
    const flash = 0.4 + 0.4 * Math.sin(elapsed * 16);
    ctx.fillStyle = `rgba(251, 191, 36, ${0.12 * flash})`;
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.8 * flash})`;
  } else {
    ctx.fillStyle = 'rgba(167, 139, 250, 0.05)';
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.2)';
  }
  ctx.fillRect(0, GRAVITY_ZONE.yMin, BASE_WIDTH, zoneHeight);
  ctx.lineWidth = 1.5;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(10, GRAVITY_ZONE.yMin, BASE_WIDTH - 20, zoneHeight);
  ctx.setLineDash([]);

  if (state.gravityShiftActive || state.gravityWarningTimer > 0) {
    ctx.fillStyle = state.gravityShiftActive ? '#f9a8d4' : '#fde047';
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      state.gravityShiftActive ? '\u2191 GRAVITY SHIFT ZONE \u2191' : '\u26A1 GRAVITY SHIFT WARNING',
      BASE_WIDTH - 24,
      GRAVITY_ZONE.yMin + 18
    );
  }
  ctx.restore();
}

/**
 * Draws Level 5: The Final Symphony grand golden castle, royal hall, chandeliers,
 * light beams, stage platform, and stage-specific visual guides.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 * @param {number} elapsed
 */
function drawCastleEnvironment(ctx, state, elapsed) {
  const royalGrad = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
  royalGrad.addColorStop(0, '#100528');
  royalGrad.addColorStop(0.55, '#251052');
  royalGrad.addColorStop(1, '#3b196e');
  ctx.fillStyle = royalGrad;
  ctx.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

  const env = state.castleEnvironment;

  if (env?.beams) {
    ctx.save();
    for (const beam of env.beams) {
      const sway = Math.sin(elapsed * 0.9 + beam.phase) * 35;
      const beamGrad = ctx.createLinearGradient(beam.x, 0, beam.x + sway, BASE_HEIGHT);
      beamGrad.addColorStop(0, 'rgba(255, 209, 102, 0.16)');
      beamGrad.addColorStop(1, 'rgba(192, 132, 252, 0.02)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(beam.x - beam.width * 0.25, 0);
      ctx.lineTo(beam.x + beam.width * 0.25, 0);
      ctx.lineTo(beam.x + beam.width + sway, BASE_HEIGHT);
      ctx.lineTo(beam.x - beam.width + sway, BASE_HEIGHT);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  const baseGroundY = BASE_HEIGHT - 26;
  ctx.fillStyle = '#2a154d';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;

  const towers = [
    { x: 55, w: 74, h: 245 },
    { x: 165, w: 62, h: 195 },
    { x: 405, w: 150, h: 270 },
    { x: 733, w: 62, h: 195 },
    { x: 831, w: 74, h: 245 },
  ];
  for (const t of towers) {
    ctx.fillRect(t.x, baseGroundY - t.h, t.w, t.h);
    ctx.strokeRect(t.x, baseGroundY - t.h, t.w, t.h);

    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(t.x - 6, baseGroundY - t.h);
    ctx.lineTo(t.x + t.w / 2, baseGroundY - t.h - 46);
    ctx.lineTo(t.x + t.w + 6, baseGroundY - t.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2a154d';
  }

  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 36px "Segoe UI Symbol", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('\u266B', BASE_WIDTH / 2, 275);
  ctx.restore();

  if (env?.chandeliers) {
    for (const c of env.chandeliers) {
      const sway = Math.sin(elapsed * 1.4 + c.swayPhase) * 4;
      ctx.save();
      ctx.translate(c.x + sway, c.y);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -36);
      ctx.lineTo(0, 12);
      ctx.stroke();

      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.ellipse(0, 16, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  if (env?.sparkles) {
    ctx.save();
    for (const s of env.sparkles) {
      const pulse = 0.4 + 0.6 * Math.sin(elapsed * 3 + s.phase);
      ctx.globalAlpha = Math.max(0.15, pulse);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (state.status === 'playing') {
    if (state.finalStage === 2) {
      const laneCount = 4;
      const laneWidth = (BASE_WIDTH - LANE_SIDE_MARGIN * 2) / laneCount;
      for (let i = 0; i < laneCount; i += 1) {
        const left = LANE_SIDE_MARGIN + i * laneWidth;
        const cfg = LANE_CONFIGS[i];
        const active = i === state.activeLane;
        ctx.save();
        ctx.fillStyle = active ? `${cfg.color}30` : 'rgba(16, 8, 40, 0.25)';
        ctx.fillRect(left, 0, laneWidth, baseGroundY);
        ctx.strokeStyle = active ? cfg.color : `${cfg.color}55`;
        ctx.lineWidth = active ? 3 : 1.5;
        ctx.strokeRect(left, 0, laneWidth, baseGroundY);
        ctx.restore();
      }
    } else if (state.finalStage === 3) {
      const cx = BASE_WIDTH / 2;
      const cy = 295;
      const activePitch =
        state.memoryPreviewActive && state.previewStepIndex >= 0
          ? state.memorySequence[state.previewStepIndex]
          : null;
      ctx.save();
      if (activePitch) {
        const style = PITCH_STYLES[activePitch] || PITCH_STYLES.C;
        ctx.shadowColor = style.color;
        ctx.shadowBlur = 24;
        ctx.fillStyle = style.color;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#09061a';
        ctx.font = '900 42px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(activePitch, cx, cy + 2);
      } else if (state.memoryInputActive) {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, 50, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fef08a';
        ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Your Turn!', cx, cy);
      }
      ctx.restore();
    } else if (state.finalStage === 4 && Array.isArray(state.cosmicPaths)) {
      ctx.save();
      ctx.setLineDash([7, 9]);
      ctx.lineDashOffset = -elapsed * 26;
      ctx.lineWidth = 1.8;
      for (const path of state.cosmicPaths) {
        ctx.strokeStyle = `${path.color}55`;
        ctx.beginPath();
        ctx.moveTo(path.p0.x, path.p0.y);
        ctx.bezierCurveTo(path.p1.x, path.p1.y, path.p2.x, path.p2.y, path.p3.x, path.p3.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = state.gravityShiftActive
        ? 'rgba(255, 78, 205, 0.7)'
        : 'rgba(255, 209, 102, 0.25)';
      ctx.strokeRect(10, GRAVITY_ZONE.yMin, BASE_WIDTH - 20, GRAVITY_ZONE.yMax - GRAVITY_ZONE.yMin);
      ctx.restore();
    }

    if (state.stageIntroTimer > 0) {
      const cfg = getFinalStageConfig(state.finalStage);
      ctx.save();
      ctx.fillStyle = 'rgba(16, 5, 40, 0.85)';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2.5;
      traceRoundedRect(ctx, BASE_WIDTH / 2 - 220, 225, 440, 86, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffd166';
      ctx.font = '900 22px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        state.finalStage === 5 ? 'FINAL BOSS MELODY' : `STAGE ${cfg.stage}: ${cfg.title.toUpperCase()}`,
        BASE_WIDTH / 2,
        255
      );
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(cfg.description, BASE_WIDTH / 2, 286);
      ctx.restore();
    }
  }

  ctx.save();
  const stageGrad = ctx.createLinearGradient(0, baseGroundY, 0, BASE_HEIGHT);
  stageGrad.addColorStop(0, '#ffd166');
  stageGrad.addColorStop(0.25, '#9d7bff');
  stageGrad.addColorStop(1, '#1e1042');
  ctx.fillStyle = stageGrad;
  ctx.fillRect(0, baseGroundY, BASE_WIDTH, BASE_HEIGHT - baseGroundY);
  ctx.restore();
}

/**
 * Draws moving space obstacles (asteroids, rotating cosmic barriers, energy orbs).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<object>} obstacles
 */
function drawCosmicObstacles(ctx, obstacles) {
  if (!Array.isArray(obstacles)) {
    return;
  }

  for (const obs of obstacles) {
    const cx = obs.x + obs.width / 2;
    const cy = obs.y + obs.height / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(obs.rotation || 0);

    const isHit = obs.hitFlash > 0;
    ctx.shadowColor = isHit ? '#ffffff' : '#fb7185';
    ctx.shadowBlur = isHit ? 20 : 12;

    if (obs.kind === 'barrier') {
      ctx.fillStyle = isHit ? '#fecdd3' : '#7c3aed';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3;
      traceRoundedRect(ctx, -obs.width / 2, -obs.height / 2, obs.width, obs.height, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('\u26A1', 0, 1);
    } else {
      ctx.fillStyle = isHit ? '#ffffff' : '#475569';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      const sides = 7;
      for (let i = 0; i < sides; i += 1) {
        const angle = (i * Math.PI * 2) / sides;
        const r = (obs.width / 2) * (i % 2 === 0 ? 1 : 0.78);
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

/**
 * Draws the cute musical character and the musical catcher basket on Canvas.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} player
 * @param {number} elapsed
 */
function drawPlayerAndCatcher(ctx, player, elapsed, state = null, vfx = null) {
  if (!player || !player.catcher) {
    return;
  }

  const isMoving = player.direction !== 'idle';
  const facingSign = player.facing === 'left' ? -1 : 1;
  const stride = isMoving ? Math.sin(player.animTime * 16) : 0;
  const anim = computePlayerAnimation(vfx, state, elapsed, 0);
  const walkBob = anim.bobY;
  const tilt = anim.tiltRad;

  const centerX = player.x + player.width / 2 + anim.shakeX;
  const baseBottomY = player.y + player.height;

  ctx.save();
  ctx.fillStyle = 'rgba(5, 3, 18, 0.45)';
  ctx.beginPath();
  ctx.ellipse(
    centerX,
    baseBottomY + 2,
    34 - walkBob * 0.5,
    7,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  if (player.turnFlash > 0) {
    ctx.save();
    ctx.globalAlpha = player.turnFlash * 0.55;
    ctx.fillStyle = '#ffd166';
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(
      centerX - facingSign * 26,
      player.y + player.height * 0.55,
      16 * player.turnFlash,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(centerX, baseBottomY - walkBob);
  ctx.rotate(tilt);
  ctx.scale(anim.scaleX, anim.scaleY);

  const leftFootY = -8 + (isMoving ? stride * 3.5 : 0);
  const rightFootY = -8 - (isMoving ? stride * 3.5 : 0);
  ctx.fillStyle = '#38f2e5';
  ctx.strokeStyle = '#09061a';
  ctx.lineWidth = 2.5;

  traceRoundedRect(ctx, -20, leftFootY, 15, 10, 5);
  ctx.fill();
  ctx.stroke();

  traceRoundedRect(ctx, 5, rightFootY, 15, 10, 5);
  ctx.fill();
  ctx.stroke();

  const bodyGrad = ctx.createLinearGradient(0, -64, 0, -6);
  bodyGrad.addColorStop(0, '#c084fc');
  bodyGrad.addColorStop(0.55, '#9d7bff');
  bodyGrad.addColorStop(1, '#ff4ecd');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#09061a';
  ctx.lineWidth = 3;

  traceRoundedRect(ctx, -25, -62, 50, 54, 22);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#38f2e5';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -40, 26, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#09061a';
  ctx.lineWidth = 2.4;
  traceRoundedRect(ctx, -31, -46, 10, 18, 5);
  ctx.fill();
  ctx.stroke();

  traceRoundedRect(ctx, 21, -46, 10, 18, 5);
  ctx.fill();
  ctx.stroke();

  const crestBounce = Math.sin(elapsed * 4.5 + player.animTime * 6) * 2;
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 18px "Segoe UI Symbol", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('\u266A', 0, -72 + crestBounce);

  const lookOffset = facingSign * 3.5;
  ctx.fillStyle = '#0f0a2a';
  traceRoundedRect(ctx, -17 + lookOffset * 0.5, -51, 34, 22, 10);
  ctx.fill();

  ctx.fillStyle = '#38f2e5';
  ctx.beginPath();
  ctx.arc(-6.5 + lookOffset, -41, 3.2, 0, Math.PI * 2);
  ctx.arc(6.5 + lookOffset, -41, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 78, 205, 0.75)';
  ctx.beginPath();
  ctx.arc(-12 + lookOffset, -35.5, 2.5, 0, Math.PI * 2);
  ctx.arc(12 + lookOffset, -35.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(lookOffset, -36, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = '#b983ff';
  ctx.strokeStyle = '#09061a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-27, -20, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(27, -20, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const catcher = player.catcher;
  const basketBob = isMoving ? Math.sin(player.animTime * 16) * 1.5 : 0;
  const bx = catcher.x;
  const by = catcher.y + basketBob;
  const bw = catcher.width;
  const bh = catcher.height;

  ctx.save();
  const basketGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
  basketGrad.addColorStop(0, '#2a1f66');
  basketGrad.addColorStop(1, '#141038');
  ctx.fillStyle = basketGrad;
  ctx.strokeStyle = '#09061a';
  ctx.lineWidth = 2.8;

  ctx.beginPath();
  ctx.moveTo(bx + 2, by + 4);
  ctx.lineTo(bx + bw - 2, by + 4);
  ctx.lineTo(bx + bw - 10, by + bh);
  ctx.lineTo(bx + 10, by + bh);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 242, 229, 0.65)';
  ctx.lineWidth = 1.6;
  for (let i = 1; i <= 4; i += 1) {
    const ratio = i / 5;
    const topX = bx + 6 + (bw - 12) * ratio;
    const bottomX = bx + 12 + (bw - 24) * ratio;
    ctx.beginPath();
    ctx.moveTo(topX, by + 7);
    ctx.lineTo(bottomX, by + bh - 2);
    ctx.stroke();
  }

  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#09061a';
  ctx.lineWidth = 2.2;
  traceRoundedRect(ctx, bx, by, bw, 8, 4);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  ctx.fillStyle = '#ff4ecd';
  ctx.font = '700 13px "Segoe UI Symbol", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('\u266B', bx + bw / 2, by + bh * 0.65);
  ctx.restore();

  if (state?.shieldActive) {
    ctx.save();
    const shieldAlpha = 0.48 + Math.sin(elapsed * 6) * 0.14;
    ctx.strokeStyle = `rgba(74, 222, 128, ${shieldAlpha.toFixed(3)})`;
    ctx.fillStyle = 'rgba(74, 222, 128, 0.09)';
    ctx.shadowColor = '#4ade80';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(centerX, player.y + player.height * 0.42, 54, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (state?.shieldUsedFlash > 0) {
    ctx.save();
    const expand = (1 - state.shieldUsedFlash) * 34;
    ctx.globalAlpha = Math.max(0, state.shieldUsedFlash);
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(centerX, player.y + player.height * 0.42, 56 + expand, 50 + expand, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (anim.damageFlash > 0.04) {
    ctx.save();
    ctx.globalAlpha = anim.damageFlash * 0.42;
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(centerX, player.y + player.height * 0.45, 48, 44, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (anim.catchFlash > 0.08 && !vfx?.reducedEffects) {
    ctx.save();
    ctx.globalAlpha = anim.catchFlash * 0.32;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(centerX, player.y + player.height * 0.45, 48, 42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Renders the target musical sequence pills for Level 1.
 *
 * @param {object} state
 * @param {object} elements
 */
function renderSequencePills(state, elements) {
  if (!elements.sequencePills) {
    return;
  }

  const isFinalMelody = state.currentLevel === 5 && state.finalStage === 5;
  const sequence = isFinalMelody ? state.finalMelody : state.targetSequence;
  const progress = isFinalMelody ? state.finalMelodyProgress : state.sequenceProgress;

  const key = `${state.currentLevel}:${state.finalStage}:${state.currentRound}:${progress}:${sequence.join(',')}`;
  if (elements.sequencePills.dataset.renderKey === key) {
    return;
  }

  elements.sequencePills.dataset.renderKey = key;
  elements.sequencePills.innerHTML = '';

  sequence.forEach((pitch, index) => {
    const pill = document.createElement('span');
    pill.className = 'seq-pill';
    const style = PITCH_STYLES[pitch] || PITCH_STYLES.C;
    pill.style.backgroundColor = style.color;
    pill.textContent = pitch;

    if (index < progress) {
      pill.classList.add('is-done');
    } else if (index === progress) {
      pill.classList.add('is-current');
      pill.setAttribute('aria-label', `Next required note: ${pitch}`);
    } else {
      pill.classList.add('is-upcoming');
    }

    elements.sequencePills.appendChild(pill);
  });
}

/**
 * Renders the 4-lane indicator bar for Level 2.
 *
 * @param {object} state
 * @param {object} elements
 */
function renderLanePills(state, elements) {
  if (!elements.lanePills) {
    return;
  }

  const key = `lane:${state.activeLane}:${state.totalLanes}`;
  if (elements.lanePills.dataset.renderKey === key) {
    return;
  }

  elements.lanePills.dataset.renderKey = key;
  elements.lanePills.innerHTML = '';

  for (const lane of LANE_CONFIGS) {
    const pill = document.createElement('span');
    pill.className = 'seq-pill lane-pill';
    pill.style.backgroundColor = lane.color;
    pill.textContent = lane.label;
    pill.classList.add(
      lane.index === state.activeLane ? 'is-active-lane' : 'is-inactive-lane'
    );
    elements.lanePills.appendChild(pill);
  }
}

/**
 * Renders the Echo Forest memory slots, keeping unguessed notes hidden after preview.
 *
 * @param {object} state
 * @param {object} elements
 */
function renderMemorySlots(state, elements) {
  if (elements.memoryFeedback) {
    if (elements.memoryFeedback.textContent !== state.memoryFeedback) {
      elements.memoryFeedback.textContent = state.memoryFeedback;
    }
  }

  if (!elements.memorySlots) {
    return;
  }

  const key = `${state.currentLevel}:${state.finalStage}:${state.memoryRound}:${state.memoryPreviewActive}:${state.memoryInputActive}:${state.previewStepIndex}:${state.memoryProgress}:${state.memorySequence.join(',')}`;
  if (elements.memorySlots.dataset.renderKey === key) {
    return;
  }

  elements.memorySlots.dataset.renderKey = key;
  elements.memorySlots.innerHTML = '';

  state.memorySequence.forEach((pitch, index) => {
    const slot = document.createElement('span');
    slot.className = 'seq-pill';

    if (state.memoryPreviewActive) {
      if (index === state.previewStepIndex) {
        const style = PITCH_STYLES[pitch] || PITCH_STYLES.C;
        slot.style.backgroundColor = style.color;
        slot.textContent = pitch;
        slot.classList.add('is-current');
      } else {
        slot.classList.add('memory-slot-hidden');
        slot.textContent = '\u266A';
      }
    } else if (index < state.memoryProgress) {
      const matchedPitch = state.playerSequence[index] || pitch;
      const style = PITCH_STYLES[matchedPitch] || PITCH_STYLES.C;
      slot.style.backgroundColor = style.color;
      slot.textContent = matchedPitch;
      slot.classList.add('is-done');
    } else {
      slot.classList.add('memory-slot-hidden');
      if (index === state.memoryProgress && state.memoryInputActive) {
        slot.classList.add('is-current');
      }
      slot.textContent = '?';
    }

    elements.memorySlots.appendChild(slot);
  });

  if (elements.memoryPadRow) {
    const buttons = elements.memoryPadRow.querySelectorAll('button');
    const disabled = !state.memoryInputActive || state.memoryPreviewActive;
    for (const btn of buttons) {
      btn.disabled = disabled;
    }
  }
}

/**
 * Renders Cosmic Rhythm gravity direction, status copy, and round progress bar.
 *
 * @param {object} state
 * @param {object} elements
 */
function renderCosmicHud(state, elements) {
  if (elements.gravityIndicator) {
    let text = 'Gravity: NORMAL \u2193';
    elements.gravityIndicator.classList.remove('is-warning', 'is-reversed');

    if (state.gravityShiftActive) {
      text = `Gravity: REVERSED \u2191 (${state.gravityShiftTimer.toFixed(1)}s)`;
      elements.gravityIndicator.classList.add('is-reversed');
    } else if (state.gravityWarningTimer > 0) {
      text = 'Gravity: SHIFT WARNING \u26A1';
      elements.gravityIndicator.classList.add('is-warning');
    }

    if (elements.gravityIndicator.textContent !== text) {
      elements.gravityIndicator.textContent = text;
    }
  }

  if (elements.cosmicFeedback && elements.cosmicFeedback.textContent !== state.cosmicFeedback) {
    elements.cosmicFeedback.textContent = state.cosmicFeedback;
  }

  if (elements.cosmicProgressFill) {
    const pct = Math.min(
      100,
      Math.round((state.collectedNotes / Math.max(1, state.requiredNotes)) * 100)
    );
    const widthStyle = `${pct}%`;
    if (elements.cosmicProgressFill.style.width !== widthStyle) {
      elements.cosmicProgressFill.style.width = widthStyle;
    }
  }
}

const hudPresenter = createHudPresenter();

/**
 * Updates HUD numbers cleanly when values change via the modular Phase 15 HUD presenter.
 *
 * @param {object} state
 * @param {object} elements
 */
function syncHudValues(state, elements) {
  const snap = hudPresenter.render(state, elements);
  if (snap.controls.isPlayingOrPaused) {
    if (snap.sections.isCosmicMode) renderCosmicHud(state, elements);
    if (snap.sections.isMemoryMode) renderMemorySlots(state, elements);
    if (snap.sections.isLaneMode) renderLanePills(state, elements);
    if (snap.sections.isSequenceMode) renderSequencePills(state, elements);
  }
}

function populateAchievementChips(container, box, achievementsList) {
  if (!container || !box) return;
  container.innerHTML = '';
  const list = Array.isArray(achievementsList) ? achievementsList : [];
  box.hidden = list.length === 0;
  for (const ach of list) {
    const chip = document.createElement('span');
    chip.className = 'achievement-chip';
    chip.textContent = `${ach.icon || '\u2605'} ${ach.title}`;
    container.appendChild(chip);
  }
}

function updateRatingBadge(badgeEl, rating) {
  if (!badgeEl || !rating) return;
  const letter = badgeEl.querySelector('.rating-letter');
  const caption = badgeEl.querySelector('.rating-caption');
  if (letter) letter.textContent = rating.grade;
  if (caption) caption.textContent = rating.label;
  badgeEl.classList.remove('is-grade-s', 'is-grade-a', 'is-grade-b', 'is-grade-c');
  badgeEl.classList.add(`is-grade-${String(rating.grade || 'c').toLowerCase()}`);
}

/**
 * Populates Level Complete and Level Failed screen details for the active level.
 *
 * @param {object} state
 * @param {object} elements
 */
function renderResultScreens(state, elements, confirmRestartPending = false) {
  if (state.status === 'final-intro' && elements.finalIntroMistakes) {
    elements.finalIntroMistakes.textContent = String(state.maxMistakes);
  }

  if (state.status === 'level-complete' && state.currentLevel === 5) {
    const vm = getFinalCompletionScreenData(state);
    if (elements.victoryScore) elements.victoryScore.textContent = String(vm.overallScore);
    if (elements.victoryBestScore) elements.victoryBestScore.textContent = String(vm.bestScore);
    if (elements.victoryLevelsCompleted) {
      elements.victoryLevelsCompleted.textContent = `${vm.completedLevelsCount} / ${vm.totalLevels}`;
    }
    if (elements.victoryScoreBreakdown) {
      elements.victoryScoreBreakdown.textContent = `${vm.baseScore} / ${vm.bonusScore}`;
    }
    if (elements.victoryNotes) elements.victoryNotes.textContent = String(vm.collectedNotes);
    if (elements.victoryAccuracy) elements.victoryAccuracy.textContent = `${vm.accuracy}%`;
    if (elements.victoryMistakes) elements.victoryMistakes.textContent = String(vm.totalMistakes);
    if (elements.victoryBestCombo) elements.victoryBestCombo.textContent = String(vm.highestCombo);
    updateRatingBadge(elements.victoryRatingBadge, vm.rating);
    if (elements.victoryNewHighScoreBadge) {
      elements.victoryNewHighScoreBadge.hidden = !vm.isNewHighScore;
    }
    populateAchievementChips(elements.victoryAchievementsList, elements.victoryAchievementsBox, vm.achievementsEarned);
    if (elements.victoryStars) {
      elements.victoryStars.innerHTML = '';
      for (let i = 1; i <= 3; i += 1) {
        const star = document.createElement('span');
        star.className = `star-icon${i <= vm.stars ? ' is-earned' : ''}`;
        star.textContent = '\u2605';
        elements.victoryStars.appendChild(star);
      }
    }
  } else if (state.status === 'level-complete') {
    const vm = getVictoryScreenData(state);
    if (elements.completeTag) elements.completeTag.textContent = vm.tag;
    if (elements.completeHeading) elements.completeHeading.textContent = vm.heading;
    if (elements.completeMessage) elements.completeMessage.textContent = vm.completionMessage;
    updateRatingBadge(elements.completeRatingBadge, vm.rating);
    if (elements.newHighScoreBadge) {
      elements.newHighScoreBadge.hidden = !vm.isNewHighScore;
    }
    if (elements.completeScore) elements.completeScore.textContent = String(vm.finalScore);
    if (elements.completeBestScore) elements.completeBestScore.textContent = String(vm.bestScore);
    if (elements.completeScoreBreakdown) {
      elements.completeScoreBreakdown.textContent = `${vm.baseScore} / ${vm.bonusScore}`;
    }
    if (elements.completeReward) elements.completeReward.textContent = `+${vm.rewardBonus}`;
    if (elements.completeBestCombo) elements.completeBestCombo.textContent = String(vm.highestCombo);
    if (elements.completeAccuracy) elements.completeAccuracy.textContent = `${vm.accuracy}%`;
    if (elements.completeMistakes) elements.completeMistakes.textContent = String(vm.totalMistakes);
    if (elements.completeTimeLeft) elements.completeTimeLeft.textContent = `${vm.timeLeft}s`;
    if (elements.nextLevelBtn) {
      elements.nextLevelBtn.disabled = !vm.nextLevelUnlocked;
    }
    populateAchievementChips(elements.completeAchievementsList, elements.completeAchievementsBox, vm.achievementsUnlocked);
    if (elements.completeStars) {
      elements.completeStars.innerHTML = '';
      for (let i = 1; i <= 3; i += 1) {
        const star = document.createElement('span');
        star.className = `star-icon${i <= vm.stars ? ' is-earned' : ''}`;
        star.textContent = '\u2605';
        elements.completeStars.appendChild(star);
      }
    }
  } else if (state.status === 'level-failed') {
    const vm = getGameOverScreenData(state);
    if (elements.failLevelName) elements.failLevelName.textContent = vm.levelLabel;
    if (elements.failHeading) elements.failHeading.textContent = vm.heading;
    if (elements.failReason) elements.failReason.textContent = vm.retryMessage;
    if (elements.failScore) elements.failScore.textContent = String(vm.finalScore);
    if (elements.failBestScore) elements.failBestScore.textContent = String(vm.bestScore);
    if (elements.failAccuracy) elements.failAccuracy.textContent = `${vm.accuracy}%`;
    if (elements.failBestCombo) elements.failBestCombo.textContent = String(vm.highestCombo);
    if (elements.failStagesBox && elements.failStages) {
      elements.failStagesBox.hidden = !vm.showStages;
      elements.failStages.textContent = `${vm.stagesCompleted} / ${vm.totalStages}`;
    }
    if (elements.failMistakesBox && elements.failMistakes) {
      elements.failMistakesBox.hidden = false;
      elements.failMistakes.textContent = vm.mistakesText;
    }
  } else if (state.status === 'paused') {
    const vm = getPauseScreenData(state, confirmRestartPending);
    if (elements.pauseHeading) elements.pauseHeading.textContent = vm.heading;
    if (elements.pauseLevelName) elements.pauseLevelName.textContent = vm.levelLabel;
    if (elements.pauseScore) elements.pauseScore.textContent = String(vm.currentScore);
    if (elements.pauseDifficulty) elements.pauseDifficulty.textContent = vm.difficulty;
    if (elements.pauseRestartConfirmBox) {
      elements.pauseRestartConfirmBox.hidden = !vm.confirmRestartPending;
    }
  }
}

/**
 * Synchronizes Music/SFX toggle buttons and volume sliders in both Menu Settings and Pause overlays.
 *
 * @param {object} state
 * @param {object} elements
 */
function syncAudioSettingsUi(state, elements) {
  const musicOn = state.musicEnabled !== false;
  const sfxOn = state.soundEffectsEnabled !== false && state.soundEnabled !== false;
  const musicPct = Math.round((state.musicVolume ?? 0.7) * 100);
  const sfxPct = Math.round((state.soundEffectsVolume ?? 0.8) * 100);

  for (const btn of [elements.menuMusicToggleBtn, elements.pauseMusicToggleBtn]) {
    if (!btn) continue;
    btn.textContent = musicOn ? 'MUSIC ON' : 'MUSIC OFF';
    btn.setAttribute('aria-pressed', String(musicOn));
    btn.classList.toggle('is-muted', !musicOn);
  }
  for (const btn of [elements.menuSfxToggleBtn, elements.pauseSfxToggleBtn]) {
    if (!btn) continue;
    btn.textContent = sfxOn ? 'SFX ON' : 'SFX OFF';
    btn.setAttribute('aria-pressed', String(sfxOn));
    btn.classList.toggle('is-muted', !sfxOn);
  }
  for (const slider of [elements.menuMusicVolSlider, elements.pauseMusicVolSlider]) {
    if (slider && Number(slider.value) !== musicPct) {
      slider.value = String(musicPct);
    }
  }
  for (const slider of [elements.menuSfxVolSlider, elements.pauseSfxVolSlider]) {
    if (slider && Number(slider.value) !== sfxPct) {
      slider.value = String(sfxPct);
    }
  }
  for (const label of [elements.menuMusicVolValue, elements.pauseMusicVolValue]) {
    if (label && label.textContent !== `${musicPct}%`) {
      label.textContent = `${musicPct}%`;
    }
  }
  for (const label of [elements.menuSfxVolValue, elements.pauseSfxVolValue]) {
    if (label && label.textContent !== `${sfxPct}%`) {
      label.textContent = `${sfxPct}%`;
    }
  }
}

function syncEffectsSettingsUi(vfx, elements) {
  const reduced = Boolean(vfx?.reducedEffects);
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('is-reduced-effects', reduced);
  }
  for (const btn of [elements.menuReducedFxBtn, elements.pauseReducedFxBtn]) {
    if (!btn) continue;
    btn.textContent = reduced ? 'REDUCED FX: ON' : 'REDUCED FX: OFF';
    btn.setAttribute('aria-pressed', String(reduced));
    btn.classList.toggle('is-reduced-active', reduced);
  }
}

/**
 * Synchronizes visible screens, sound toggle text, world selector, and HUD values.
 *
 * @param {object} state
 * @param {object} elements
 * @param {number} selectedWorld
 */
let lastRenderedScreenStatus = '';

function renderUI(state, elements, selectedWorld, screenCtrl = null) {
  syncHudValues(state, elements);
  renderResultScreens(state, elements, Boolean(screenCtrl?.confirmRestartPending));
  syncAudioSettingsUi(state, elements);

  const prevStatus = lastRenderedScreenStatus;
  lastRenderedScreenStatus = state.status;
  if (state.status !== prevStatus) {
    if (state.status === 'paused') elements.resumeBtn?.focus?.();
    else if (state.status === 'level-complete' && state.currentLevel === 5) elements.playAgainBtn?.focus?.();
    else if (state.status === 'level-complete') elements.nextLevelBtn?.focus?.();
    else if (state.status === 'level-failed') elements.retryLevelBtn?.focus?.();
  }

  if (elements.soundBtn && elements.soundBtnLabel) {
    const sfxOn = state.soundEffectsEnabled !== false && state.soundEnabled !== false;
    elements.soundBtnLabel.textContent = sfxOn ? 'SOUND ON' : 'SOUND OFF';
    elements.soundBtn.setAttribute('aria-pressed', String(sfxOn));
    elements.soundBtn.classList.toggle('is-muted', !sfxOn);
  }

  elements.selectWorld1Btn?.classList.toggle('is-selected', selectedWorld === 1);
  elements.selectWorld2Btn?.classList.toggle('is-selected', selectedWorld === 2);
  elements.selectWorld3Btn?.classList.toggle('is-selected', selectedWorld === 3);
  elements.selectWorld4Btn?.classList.toggle('is-selected', selectedWorld === 4);
  elements.selectWorld5Btn?.classList.toggle('is-selected', selectedWorld === 5);

  const selectedDifficulty = state.selectedDifficulty || 'normal';
  const diffButtons = [
    ['easy', elements.difficultyEasyBtn],
    ['normal', elements.difficultyNormalBtn],
    ['hard', elements.difficultyHardBtn],
  ];
  for (const [mode, btn] of diffButtons) {
    if (btn) {
      btn.classList.toggle('is-selected', selectedDifficulty === mode);
      btn.setAttribute('aria-pressed', String(selectedDifficulty === mode));
    }
  }
  const lsDiffButtons = [
    ['easy', elements.lsDiffEasyBtn],
    ['normal', elements.lsDiffNormalBtn],
    ['hard', elements.lsDiffHardBtn],
  ];
  for (const [mode, btn] of lsDiffButtons) {
    if (btn) {
      btn.classList.toggle('is-selected', selectedDifficulty === mode);
      btn.setAttribute('aria-pressed', String(selectedDifficulty === mode));
    }
  }

  renderLevelSelectScreen(state, elements);

  const isPlaying = state.status === 'playing';
  const isMemoryPlaying =
    isPlaying &&
    (state.currentLevel === 3 || (state.currentLevel === 5 && state.finalStage === 3));
  const isFinalVictory = state.status === 'level-complete' && state.currentLevel === 5;

  if (elements.stageOverlay) {
    elements.stageOverlay.classList.toggle('is-playing', isPlaying);
  }
  if (elements.menuScreen) {
    elements.menuScreen.hidden = state.status !== 'menu';
  }
  if (elements.instructionsPanel) {
    elements.instructionsPanel.hidden = state.status !== 'instructions';
  }
  if (elements.audioSettingsPanel) {
    elements.audioSettingsPanel.hidden = state.status !== 'audio-settings';
  }
  if (elements.levelSelectScreen) {
    elements.levelSelectScreen.hidden = state.status !== 'level-select';
  }
  if (elements.finalIntroScreen) {
    elements.finalIntroScreen.hidden = state.status !== 'final-intro';
  }
  if (elements.levelHudBanner) {
    elements.levelHudBanner.hidden = !isPlaying;
  }
  if (elements.pauseScreen) {
    elements.pauseScreen.hidden = state.status !== 'paused';
  }
  if (elements.levelCompleteScreen) {
    elements.levelCompleteScreen.hidden = state.status !== 'level-complete' || isFinalVictory;
  }
  if (elements.finalVictoryScreen) {
    elements.finalVictoryScreen.hidden = !isFinalVictory;
  }
  if (elements.levelFailedScreen) {
    elements.levelFailedScreen.hidden = state.status !== 'level-failed';
  }
  if (elements.level5PlaceholderScreen) {
    elements.level5PlaceholderScreen.hidden = state.status !== 'level5-placeholder';
  }
  if (elements.touchControls) {
    elements.touchControls.hidden = !isPlaying || isMemoryPlaying;
  }
  if (elements.memoryPadRow) {
    elements.memoryPadRow.hidden = !isMemoryPlaying;
  }
}

/**
 * Populates static headings, instructions, and Echo Forest note buttons.
 *
 * @param {object} elements
 * @param {(pitch: string, index: number) => void} onMemoryPadSelect
 */
function populateStaticCopy(elements, onMemoryPadSelect) {
  if (elements.menuTitle) elements.menuTitle.textContent = GAME_TITLE;
  if (elements.menuSubtitle) elements.menuSubtitle.textContent = GAME_SUBTITLE;
  if (elements.level5Heading) elements.level5Heading.textContent = LEVEL_FIVE_PLACEHOLDER;

  if (elements.instructionsList) {
    elements.instructionsList.innerHTML = '';
    INSTRUCTIONS_ITEMS.forEach((itemText, index) => {
      const li = document.createElement('li');
      li.textContent =
        index === INSTRUCTIONS_ITEMS.length - 1
          ? 'Use Arrow Keys / A & D (plus On-Screen Touch Buttons) to move and Esc / P to Pause.'
          : itemText;
      elements.instructionsList.appendChild(li);
    });
  }

  elements.memoryPadRow &&
    MUSICAL_PITCHES.forEach((pitch, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'arcade-btn memory-pad-btn';
      btn.style.backgroundColor = PITCH_STYLES[pitch].color;
      btn.textContent = `${pitch} \u266A`;
      btn.setAttribute('aria-label', `Select note ${pitch}`);
      btn.addEventListener('click', () => onMemoryPadSelect(pitch, index));
      elements.memoryPadRow.appendChild(btn);
    });
}

function renderLevelSelectScreen(state, elements) {
  const cards = getAllLevelCards(state);
  const worldBtns = [
    elements.selectWorld1Btn,
    elements.selectWorld2Btn,
    elements.selectWorld3Btn,
    elements.selectWorld4Btn,
    elements.selectWorld5Btn,
  ];
  cards.forEach((card, i) => {
    const chip = worldBtns[i];
    if (chip) {
      chip.classList.toggle('is-locked', !card.unlocked);
      chip.title = card.unlocked ? card.description : card.unlockRequirement;
    }
  });

  if (!elements.levelCardsGrid) {
    return;
  }

  const summary = getProgressSummary(state);
  if (elements.levelProgressSummary) {
    elements.levelProgressSummary.textContent = `Completed: ${summary.completedCount}/${summary.totalLevels} \u2022 Unlocked: ${summary.unlockedCount}/${summary.totalLevels} \u2022 Rewards: ${summary.totalRewardsCount}/13`;
  }
  if (elements.overallCampaignProgressFill) {
    const w = `${summary.overallProgressPercent}%`;
    if (elements.overallCampaignProgressFill.style.width !== w) {
      elements.overallCampaignProgressFill.style.width = w;
    }
  }

  const buttons = elements.levelCardsGrid.querySelectorAll('.level-card-btn');
  cards.forEach((card, index) => {
    const btn = buttons[index];
    if (!btn) return;
    btn.classList.toggle('is-selected', card.selected);
    btn.classList.toggle('is-locked', !card.unlocked);
    btn.setAttribute('aria-pressed', String(card.selected));
    const badge = btn.querySelector('.card-status-badge');
    if (badge) {
      badge.className = `card-status-badge ${card.completed ? 'is-completed' : card.unlocked ? 'is-unlocked' : 'is-locked'}`;
      badge.textContent = card.completed ? '\u2713 CLEARED' : card.unlocked ? 'UNLOCKED' : '\uD83D\uDD12 LOCKED';
    }
    const metaEl = btn.querySelector('.card-best-score');
    if (metaEl) metaEl.textContent = `Best: ${card.bestScore}`;
    const diffEl = btn.querySelector('.card-diff-label');
    if (diffEl) diffEl.textContent = card.difficultyLabel;
  });

  const selectedCard = getLevelCardData(state, state.selectedLevel || 1);
  if (elements.previewArtBox) {
    elements.previewArtBox.className = `preview-art-box theme-${selectedCard.theme}`;
  }
  if (elements.previewLevelBadge) {
    elements.previewLevelBadge.textContent = `LEVEL ${selectedCard.levelNumber}`;
  }
  if (elements.previewStatusBadge) {
    elements.previewStatusBadge.className = `preview-status-badge ${selectedCard.completed ? 'is-completed' : selectedCard.unlocked ? 'is-unlocked' : 'is-locked'}`;
    elements.previewStatusBadge.textContent = selectedCard.completed
      ? '\u2713 COMPLETED'
      : selectedCard.unlocked
        ? 'UNLOCKED'
        : '\uD83D\uDD12 LOCKED';
  }
  if (elements.previewTitle) elements.previewTitle.textContent = selectedCard.title;
  if (elements.previewSubtitle) elements.previewSubtitle.textContent = selectedCard.subtitle;
  if (elements.previewDescription) elements.previewDescription.textContent = selectedCard.description;
  if (elements.previewMechanic) elements.previewMechanic.textContent = selectedCard.mechanic;
  if (elements.previewDifficulty) elements.previewDifficulty.textContent = selectedCard.difficultyLabel;
  if (elements.previewBestScore) elements.previewBestScore.textContent = String(selectedCard.bestScore);
  if (elements.previewUnlockNote) {
    elements.previewUnlockNote.textContent = selectedCard.unlocked
      ? 'Ready to play!'
      : `Requirement: ${selectedCard.unlockRequirement}`;
  }
  if (elements.playSelectedLevelBtn) {
    elements.playSelectedLevelBtn.disabled = !selectedCard.unlocked;
    elements.playSelectedLevelBtn.textContent = selectedCard.unlocked
      ? `PLAY LEVEL ${selectedCard.levelNumber}`
      : `\uD83D\uDD12 LOCKED \u2013 LEVEL ${selectedCard.levelNumber}`;
  }
}

function buildLevelSelectCards(state, elements, onSelectCard) {
  if (!elements.levelCardsGrid) {
    return;
  }
  elements.levelCardsGrid.innerHTML = '';
  const cards = getAllLevelCards(state);
  for (const card of cards) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `levelCard${card.levelNumber}Btn`;
    btn.className = `level-card-btn${card.selected ? ' is-selected' : ''}${card.unlocked ? '' : ' is-locked'}`;
    btn.setAttribute('data-level', String(card.levelNumber));
    btn.setAttribute('role', 'listitem');

    const art = document.createElement('div');
    art.className = `level-card-art theme-${card.theme}`;

    const numBadge = document.createElement('span');
    numBadge.className = 'card-num-badge';
    numBadge.textContent = `LVL ${card.levelNumber}`;

    const statusBadge = document.createElement('span');
    statusBadge.className = 'card-status-badge';

    art.appendChild(numBadge);
    art.appendChild(statusBadge);

    const content = document.createElement('div');
    content.className = 'level-card-content';

    const title = document.createElement('span');
    title.className = 'level-card-title';
    title.textContent = card.title;

    const desc = document.createElement('span');
    desc.className = 'level-card-desc';
    desc.textContent = card.description;

    const meta = document.createElement('div');
    meta.className = 'level-card-meta';

    const diffSpan = document.createElement('span');
    diffSpan.className = 'card-diff-label';
    diffSpan.textContent = card.difficultyLabel;

    const bestSpan = document.createElement('span');
    bestSpan.className = 'card-best-score';
    bestSpan.textContent = `Best: ${card.bestScore}`;

    meta.appendChild(diffSpan);
    meta.appendChild(bestSpan);

    content.appendChild(title);
    content.appendChild(desc);
    content.appendChild(meta);

    btn.appendChild(art);
    btn.appendChild(content);

    btn.addEventListener('click', () => onSelectCard(card.levelNumber));
    elements.levelCardsGrid.appendChild(btn);
  }
}

/**
 * Binds touch/pointer buttons for both hold-to-move (Level 1) and tap-to-switch (Level 2).
 *
 * @param {HTMLElement|null} button
 * @param {(pressed: boolean) => void} onPressChange
 * @param {() => void} onTapStart
 */
function bindDirectionalButton(button, onPressChange, onTapStart) {
  if (!button) {
    return;
  }

  const setPressed = (pressed) => {
    button.classList.toggle('is-pressed', pressed);
    onPressChange(pressed);
  };

  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (typeof button.setPointerCapture === 'function') {
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
    setPressed(true);
    onTapStart();
  });

  const release = () => setPressed(false);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);

  button.addEventListener(
    'touchstart',
    (event) => {
      event.preventDefault();
    },
    { passive: false }
  );
}

/**
 * Maps supported keyboard codes/keys to left or right movement.
 *
 * @param {KeyboardEvent} event
 * @returns {'left'|'right'|null}
 */
function getMovementKeyDirection(event) {
  const key = event.key;
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
    return 'left';
  }
  if (key === 'ArrowRight' || key === 'd' || key === 'D') {
    return 'right';
  }
  if (key === 'ArrowUp' || key === 'w' || key === 'W') {
    return 'up';
  }
  if (key === 'ArrowDown' || key === 's' || key === 'S') {
    return 'down';
  }
  return null;
}

/**
 * Browser startup entry point.
 */
function bootstrap() {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  const game = initializeGame();
  game.state.highScores = loadHighScores();
  game.state.unlockedAchievements = loadUnlockedAchievements();
  applySavedProgress(game.state);
  const savedAudio = loadAudioSettings();
  game.state.musicEnabled = savedAudio.musicEnabled;
  game.state.soundEffectsEnabled = savedAudio.soundEffectsEnabled;
  game.state.soundEnabled = savedAudio.soundEffectsEnabled;
  game.state.musicVolume = savedAudio.musicVolume;
  game.state.soundEffectsVolume = savedAudio.soundEffectsVolume;

  const ensureBrowserAudioReady = () => {
    initializeAudio(game.state);
  };

  const floatingNotes = createFloatingNotes(18);
  const vfx = createEffectsManager({ reducedEffects: loadReducedEffectsSetting() });
  const screenCtrl = createScreenController();
  let selectedWorld = 1;
  let spawnTimer = 0;
  let lastLevel2Lane = null;
  let lastLevel4Path = 0;

  const elements = {
    hudLevel: document.getElementById('hud-level'),
    hudLevelName: document.getElementById('hud-level-name'),
    hudDifficulty: document.getElementById('hud-difficulty'),
    hudHealthPill: document.getElementById('hud-health-pill'),
    hudHealth: document.getElementById('hud-health'),
    lowHealthPill: document.getElementById('lowHealthPill'),
    shieldHudPill: document.getElementById('shieldHudPill'),
    hudRound: document.getElementById('hud-round'),
    hudScore: document.getElementById('hud-score'),
    hudCombo: document.getElementById('hud-combo'),
    hudBest: document.getElementById('hud-best'),
    hudAccuracy: document.getElementById('hud-accuracy'),
    hudTimerPill: document.getElementById('hud-timer-pill'),
    hudTimer: document.getElementById('hud-timer'),
    hudStatus: document.getElementById('hud-status'),
    hudPauseBtn: document.getElementById('hud-pause-btn'),
    objectiveLabel: document.getElementById('objectiveLabel'),
    levelProgressText: document.getElementById('levelProgressText'),
    levelProgressFill: document.getElementById('levelProgressFill'),
    stageOverlay: document.getElementById('stageOverlay'),
    menuScreen: document.getElementById('menuScreen'),
    menuTitle: document.getElementById('menuTitle'),
    menuSubtitle: document.getElementById('menuSubtitle'),
    selectWorld1Btn: document.getElementById('selectWorld1Btn'),
    selectWorld2Btn: document.getElementById('selectWorld2Btn'),
    selectWorld3Btn: document.getElementById('selectWorld3Btn'),
    selectWorld4Btn: document.getElementById('selectWorld4Btn'),
    selectWorld5Btn: document.getElementById('selectWorld5Btn'),
    difficultyEasyBtn: document.getElementById('difficultyEasyBtn'),
    difficultyNormalBtn: document.getElementById('difficultyNormalBtn'),
    difficultyHardBtn: document.getElementById('difficultyHardBtn'),
    levelSelectBtn: document.getElementById('levelSelectBtn'),
    levelSelectScreen: document.getElementById('levelSelectScreen'),
    levelCardsGrid: document.getElementById('levelCardsGrid'),
    levelProgressSummary: document.getElementById('levelProgressSummary'),
    overallCampaignProgressFill: document.getElementById('overallCampaignProgressFill'),
    previewArtBox: document.getElementById('previewArtBox'),
    previewLevelBadge: document.getElementById('previewLevelBadge'),
    previewStatusBadge: document.getElementById('previewStatusBadge'),
    previewTitle: document.getElementById('previewTitle'),
    previewSubtitle: document.getElementById('previewSubtitle'),
    previewDescription: document.getElementById('previewDescription'),
    previewMechanic: document.getElementById('previewMechanic'),
    previewDifficulty: document.getElementById('previewDifficulty'),
    previewBestScore: document.getElementById('previewBestScore'),
    previewUnlockNote: document.getElementById('previewUnlockNote'),
    lsDiffEasyBtn: document.getElementById('lsDiffEasyBtn'),
    lsDiffNormalBtn: document.getElementById('lsDiffNormalBtn'),
    lsDiffHardBtn: document.getElementById('lsDiffHardBtn'),
    playSelectedLevelBtn: document.getElementById('playSelectedLevelBtn'),
    backFromLevelSelectBtn: document.getElementById('backFromLevelSelectBtn'),
    resetProgressBtn: document.getElementById('resetProgressBtn'),
    resetConfirmRow: document.getElementById('resetConfirmRow'),
    confirmResetBtn: document.getElementById('confirmResetBtn'),
    cancelResetBtn: document.getElementById('cancelResetBtn'),
    audioSettingsBtn: document.getElementById('audioSettingsBtn'),
    audioSettingsPanel: document.getElementById('audioSettingsPanel'),
    menuMusicToggleBtn: document.getElementById('menuMusicToggleBtn'),
    menuSfxToggleBtn: document.getElementById('menuSfxToggleBtn'),
    menuMusicVolSlider: document.getElementById('menuMusicVolSlider'),
    menuMusicVolValue: document.getElementById('menuMusicVolValue'),
    menuSfxVolSlider: document.getElementById('menuSfxVolSlider'),
    menuSfxVolValue: document.getElementById('menuSfxVolValue'),
    menuReducedFxBtn: document.getElementById('menuReducedFxBtn'),
    backFromAudioBtn: document.getElementById('backFromAudioBtn'),
    pauseMusicToggleBtn: document.getElementById('pauseMusicToggleBtn'),
    pauseSfxToggleBtn: document.getElementById('pauseSfxToggleBtn'),
    pauseMusicVolSlider: document.getElementById('pauseMusicVolSlider'),
    pauseMusicVolValue: document.getElementById('pauseMusicVolValue'),
    pauseSfxVolSlider: document.getElementById('pauseSfxVolSlider'),
    pauseSfxVolValue: document.getElementById('pauseSfxVolValue'),
    pauseReducedFxBtn: document.getElementById('pauseReducedFxBtn'),
    beatIndicatorPill: document.getElementById('beatIndicatorPill'),
    powerUpBar: document.getElementById('powerUpBar'),
    slowMoPill: document.getElementById('slowMoPill'),
    shieldPill: document.getElementById('shieldPill'),
    powerUpMsgPill: document.getElementById('powerUpMsgPill'),
    instructionsPanel: document.getElementById('instructionsPanel'),
    instructionsList: document.getElementById('instructionsList'),
    levelHudBanner: document.getElementById('levelHudBanner'),
    levelWorldTag: document.getElementById('levelWorldTag'),
    roundLabel: document.getElementById('roundLabel'),
    progressLabel: document.getElementById('progressLabel'),
    comboLabel: document.getElementById('comboLabel'),
    mistakesLabel: document.getElementById('mistakesLabel'),
    missedLabel: document.getElementById('missedLabel'),
    sequenceRow: document.getElementById('sequenceRow'),
    sequencePills: document.getElementById('sequencePills'),
    laneRow: document.getElementById('laneRow'),
    lanePills: document.getElementById('lanePills'),
    memoryRow: document.getElementById('memoryRow'),
    memoryFeedback: document.getElementById('memoryFeedback'),
    memorySlots: document.getElementById('memorySlots'),
    memoryPadRow: document.getElementById('memoryPadRow'),
    cosmicRow: document.getElementById('cosmicRow'),
    gravityIndicator: document.getElementById('gravityIndicator'),
    cosmicFeedback: document.getElementById('cosmicFeedback'),
    cosmicProgressFill: document.getElementById('cosmicProgressFill'),
    finalProgressRow: document.getElementById('finalProgressRow'),
    finalStageFeedback: document.getElementById('finalStageFeedback'),
    finalStagesDoneLabel: document.getElementById('finalStagesDoneLabel'),
    finalOverallProgressFill: document.getElementById('finalOverallProgressFill'),
    finalIntroScreen: document.getElementById('finalIntroScreen'),
    finalIntroMistakes: document.getElementById('finalIntroMistakes'),
    startPerformanceBtn: document.getElementById('startPerformanceBtn'),
    backFromFinalIntroBtn: document.getElementById('backFromFinalIntroBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    pauseScreen: document.getElementById('pauseScreen'),
    pauseHeading: document.getElementById('pauseHeading'),
    pauseLevelName: document.getElementById('pauseLevelName'),
    pauseScore: document.getElementById('pauseScore'),
    pauseDifficulty: document.getElementById('pauseDifficulty'),
    pauseRestartConfirmBox: document.getElementById('pauseRestartConfirmBox'),
    confirmPauseRestartBtn: document.getElementById('confirmPauseRestartBtn'),
    cancelPauseRestartBtn: document.getElementById('cancelPauseRestartBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    retryFromPauseBtn: document.getElementById('retryFromPauseBtn'),
    levelSelectFromPauseBtn: document.getElementById('levelSelectFromPauseBtn'),
    menuFromPauseBtn: document.getElementById('menuFromPauseBtn'),
    levelCompleteScreen: document.getElementById('levelCompleteScreen'),
    completeTag: document.getElementById('completeTag'),
    completeHeading: document.getElementById('completeHeading'),
    completeMessage: document.getElementById('completeMessage'),
    completeRatingBadge: document.getElementById('completeRatingBadge'),
    newHighScoreBadge: document.getElementById('newHighScoreBadge'),
    completeStars: document.getElementById('completeStars'),
    completeScore: document.getElementById('completeScore'),
    completeBestScore: document.getElementById('completeBestScore'),
    completeScoreBreakdown: document.getElementById('completeScoreBreakdown'),
    completeReward: document.getElementById('completeReward'),
    completeBestCombo: document.getElementById('completeBestCombo'),
    completeAccuracy: document.getElementById('completeAccuracy'),
    completeMistakes: document.getElementById('completeMistakes'),
    completeTimeLeft: document.getElementById('completeTimeLeft'),
    completeAchievementsBox: document.getElementById('completeAchievementsBox'),
    completeAchievementsList: document.getElementById('completeAchievementsList'),
    finalVictoryScreen: document.getElementById('finalVictoryScreen'),
    victoryRatingBadge: document.getElementById('victoryRatingBadge'),
    victoryNewHighScoreBadge: document.getElementById('victoryNewHighScoreBadge'),
    victoryStars: document.getElementById('victoryStars'),
    victoryScore: document.getElementById('victoryScore'),
    victoryBestScore: document.getElementById('victoryBestScore'),
    victoryLevelsCompleted: document.getElementById('victoryLevelsCompleted'),
    victoryScoreBreakdown: document.getElementById('victoryScoreBreakdown'),
    victoryNotes: document.getElementById('victoryNotes'),
    victoryAccuracy: document.getElementById('victoryAccuracy'),
    victoryMistakes: document.getElementById('victoryMistakes'),
    victoryBestCombo: document.getElementById('victoryBestCombo'),
    victoryAchievementsBox: document.getElementById('victoryAchievementsBox'),
    victoryAchievementsList: document.getElementById('victoryAchievementsList'),
    achievementToast: document.getElementById('achievementToast'),
    achievementToastIcon: document.getElementById('achievementToastIcon'),
    achievementToastTitle: document.getElementById('achievementToastTitle'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    levelSelectFromVictoryBtn: document.getElementById('levelSelectFromVictoryBtn'),
    menuFromVictoryBtn: document.getElementById('menuFromVictoryBtn'),
    levelFailedScreen: document.getElementById('levelFailedScreen'),
    failLevelName: document.getElementById('failLevelName'),
    failHeading: document.getElementById('failHeading'),
    failReason: document.getElementById('failReason'),
    failScore: document.getElementById('failScore'),
    failBestScore: document.getElementById('failBestScore'),
    failAccuracy: document.getElementById('failAccuracy'),
    failBestCombo: document.getElementById('failBestCombo'),
    failStagesBox: document.getElementById('failStagesBox'),
    failStages: document.getElementById('failStages'),
    failMistakesBox: document.getElementById('failMistakesBox'),
    failMistakes: document.getElementById('failMistakes'),
    level5PlaceholderScreen: document.getElementById('level5PlaceholderScreen'),
    level5Heading: document.getElementById('level5Heading'),
    playBtn: document.getElementById('playBtn'),
    instructionsBtn: document.getElementById('instructionsBtn'),
    soundBtn: document.getElementById('soundBtn'),
    soundBtnLabel: document.getElementById('soundBtnLabel'),
    backFromInstructionsBtn: document.getElementById('backFromInstructionsBtn'),
    backFromLevelBtn: document.getElementById('backFromLevelBtn'),
    nextLevelBtn: document.getElementById('nextLevelBtn'),
    replayLevelBtn: document.getElementById('replayLevelBtn'),
    levelSelectFromCompleteBtn: document.getElementById('levelSelectFromCompleteBtn'),
    menuFromCompleteBtn: document.getElementById('menuFromCompleteBtn'),
    retryLevelBtn: document.getElementById('retryLevelBtn'),
    levelSelectFromFailBtn: document.getElementById('levelSelectFromFailBtn'),
    menuFromFailBtn: document.getElementById('menuFromFailBtn'),
    backFromLevel5Btn: document.getElementById('backFromLevel5Btn'),
    touchControls: document.getElementById('touchControls'),
    touchLeftBtn: document.getElementById('touchLeftBtn'),
    touchRightBtn: document.getElementById('touchRightBtn'),
  };

  const inputState = {
    leftKeys: new Set(),
    rightKeys: new Set(),
    upKeys: new Set(),
    downKeys: new Set(),
    touchLeft: false,
    touchRight: false,
  };

  const clearInputs = () => {
    inputState.leftKeys.clear();
    inputState.rightKeys.clear();
    inputState.upKeys.clear();
    inputState.downKeys.clear();
    inputState.touchLeft = false;
    inputState.touchRight = false;
    elements.touchLeftBtn?.classList.remove('is-pressed');
    elements.touchRightBtn?.classList.remove('is-pressed');
  };

  const getCombinedInput = () => ({
    left: inputState.leftKeys.size > 0 || inputState.touchLeft,
    right: inputState.rightKeys.size > 0 || inputState.touchRight,
    up: inputState.upKeys.size > 0,
    down: inputState.downKeys.size > 0,
  });

  let toastTimer = 0;
  let announcedAchievementCount = game.state.unlockedAchievements.length;

  const showAchievementToast = (ach) => {
    if (!elements.achievementToast || !ach) return;
    if (elements.achievementToastIcon) elements.achievementToastIcon.textContent = ach.icon || '\u2605';
    if (elements.achievementToastTitle) elements.achievementToastTitle.textContent = ach.title;
    elements.achievementToast.hidden = false;
    toastTimer = 3.2;
    playSoundEffect('achievement', game.state);
  };

  const syncAndNotifyAchievements = () => {
    if ((game.state.unlockedAchievements?.length || 0) > announcedAchievementCount) {
      announcedAchievementCount = game.state.unlockedAchievements.length;
      const latest = game.state.recentAchievements?.[game.state.recentAchievements.length - 1];
      if (latest) {
        showAchievementToast(latest);
      }
    }
  };

  const emitHealthFeedback = (prevHealth, prevLowHealth) => {
    const nextHealth = game.state.currentHealth ?? 0;
    const px = (game.state.player?.x ?? BASE_WIDTH / 2) + (game.state.player?.width ?? 0) / 2;
    const py = (game.state.player?.y ?? 300) - 24;

    if (nextHealth < prevHealth) {
      emitScorePopupEffect(vfx, px, py, '-1 \u2665', '#fb7185', 1.1);
      emitParticles(vfx, px, py + 12, '#fb7185', { count: 8, shape: 'spark', speed: 80 });
      triggerPlayerAnimation(vfx, 'damage');
      if (game.state.lowHealthWarning && !prevLowHealth) {
        playSoundEffect('low-health', game.state);
        emitScorePopupEffect(vfx, px, py - 24, 'LOW HEALTH!', '#fda4af', 1.15);
      } else if (game.state.status !== 'level-failed') {
        playSoundEffect('health-lost', game.state);
      }
    } else if (nextHealth > prevHealth) {
      playSoundEffect('health-restore', game.state);
      emitScorePopupEffect(vfx, px, py, '+1 \u2665 RESTORED!', '#4ade80', 1.1);
      emitShockwaveRing(vfx, px, py + 12, '#4ade80', 64);
      triggerPlayerAnimation(vfx, 'shield');
    }
  };

  const handleMemoryPadSelect = (pitch, index) => {
    const isLevel3Memory =
      game.state.status === 'playing' && game.state.currentLevel === 3;
    const isLevel5Memory =
      game.state.status === 'playing' &&
      game.state.currentLevel === 5 &&
      game.state.finalStage === 3;

    if (!isLevel3Memory && !isLevel5Memory) {
      return;
    }

    if (game.state.player) {
      const slotCenter = 120 + index * 120;
      const targetX = slotCenter - game.state.player.width / 2;
      game.state.player.facing = targetX < game.state.player.x ? 'left' : 'right';
      game.state.player.x = targetX;
      game.state.player.turnFlash = 0.8;
      syncCatcherPosition(game.state.player);
    }

    const prevHealth = game.state.currentHealth ?? 3;
    const prevLowHealth = Boolean(game.state.lowHealthWarning);

    if (isLevel5Memory) {
      const res = submitFinalMemoryNote(game.state, pitch);
      if (res.matched) {
        playSoundEffect(res.stageCompleted ? 'round-complete' : 'catch', game.state, { pitch });
        emitParticles(vfx, BASE_WIDTH / 2, 295, '#ffd166', { count: 10, shape: 'star' });
        triggerPlayerAnimation(vfx, 'catch');
        if (res.stageCompleted) {
          spawnTimer = 0;
          emitShockwaveRing(vfx, BASE_WIDTH / 2, 240, '#ffd166', 86);
          startLevelTransition(
            vfx,
            `FINAL STAGE ${game.state.finalStage}`,
            getFinalStageConfig(game.state.finalStage).title || ''
          );
        }
      } else if (game.state.status === 'level-failed') {
        stopAllAudio(game.state);
        playSoundEffect('fail', game.state);
        triggerPlayerAnimation(vfx, 'damage');
      } else if (game.state.memoryInputActive) {
        playSoundEffect('wrong', game.state);
        triggerPlayerAnimation(vfx, 'mistake');
      }
    } else {
      const prevRound = game.state.memoryRound;
      const prevStatus = game.state.status;
      const prevCorrect = game.state.correctSelections;
      const prevIncorrect = game.state.incorrectSelections;
      submitMemoryNote(game.state, pitch);

      if (game.state.status === 'level-complete' && prevStatus !== 'level-complete') {
        stopBackgroundMusic(game.state);
        playSoundEffect('level-complete', game.state);
        triggerPlayerAnimation(vfx, 'celebrate');
        emitShockwaveRing(vfx, BASE_WIDTH / 2, 240, '#ffd166', 90);
        if (game.state.finalPerformance?.isNewHighScore) {
          playSoundEffect('high-score', game.state, { bypassCooldown: true });
        }
      } else if (game.state.status === 'level-failed' && prevStatus !== 'level-failed') {
        stopBackgroundMusic(game.state);
        playSoundEffect('fail', game.state);
        triggerPlayerAnimation(vfx, 'damage');
      } else if (game.state.memoryRound > prevRound) {
        playSoundEffect('round-complete', game.state);
        emitShockwaveRing(vfx, BASE_WIDTH / 2, 240, '#5eead4', 76);
      } else if (game.state.correctSelections > prevCorrect) {
        playSoundEffect('catch', game.state, { pitch });
        emitParticles(vfx, BASE_WIDTH / 2, 295, PITCH_STYLES[pitch]?.color || '#38f2e5', { count: 8 });
        triggerPlayerAnimation(vfx, 'catch');
      } else if (game.state.incorrectSelections > prevIncorrect) {
        playSoundEffect('wrong', game.state);
        triggerPlayerAnimation(vfx, 'mistake');
      }
    }
    emitHealthFeedback(prevHealth, prevLowHealth);
    syncAndNotifyAchievements();
    renderUI(game.state, elements, selectedWorld, screenCtrl);
  };

  const startSelectedWorld = () => {
    const check = canStartLevel(game.state, selectedWorld);
    if (!check.allowed) {
      ensureBrowserAudioReady();
      openLevelSelect(game.state);
      selectLevelCard(game.state, selectedWorld);
      playSoundEffect('wrong', game.state);
      renderUI(game.state, elements, selectedWorld);
      return;
    }

    ensureBrowserAudioReady();
    clearInputs();
    screenCtrl.cancelRestartConfirm();
    vfx.clearAll();
    spawnTimer = 0;
    lastLevel2Lane = null;
    stopCosmicAmbient();
    playSoundEffect('game-start', game.state);

    if (selectedWorld === 5) {
      initLevel5(game.state);
      playSoundEffect('final-intro', game.state);
      startLevelTransition(vfx, 'LEVEL 5', 'The Final Symphony');
    } else if (selectedWorld === 4) {
      startLevel4(game.state);
      lastLevel4Path = 0;
      spawnLevel4Note(game.state, { pathIndex: 0 });
      playBackgroundMusic(4, game.state);
      startCosmicAmbient(game.state.soundEnabled);
      startLevelTransition(vfx, 'LEVEL 4', 'Cosmic Rhythm');
    } else if (selectedWorld === 3) {
      startLevel3(game.state);
      playBackgroundMusic(3, game.state);
      startLevelTransition(vfx, 'LEVEL 3', 'Echo Forest');
    } else if (selectedWorld === 2) {
      startLevel2(game.state);
      lastLevel2Lane = spawnLevel2Wave(game.state, lastLevel2Lane);
      playBackgroundMusic(2, game.state);
      startLevelTransition(vfx, 'LEVEL 2', 'Neon Beat City');
    } else {
      startGame(game.state);
      spawnLevel1Note(game.state);
      playBackgroundMusic(1, game.state);
      startLevelTransition(vfx, 'LEVEL 1', 'Melody Garden');
    }

    renderUI(game.state, elements, selectedWorld);
  };

  const restartCurrentLevel = () => {
    ensureBrowserAudioReady();
    clearInputs();
    screenCtrl.cancelRestartConfirm();
    vfx.clearAll();
    spawnTimer = 0;
    lastLevel2Lane = null;
    stopCosmicAmbient();
    stopBackgroundMusic(game.state);
    playSoundEffect('game-start', game.state);

    if (game.state.currentLevel === 5) {
      retryLevel5(game.state);
      spawnFinalStageNote(game.state);
      playBackgroundMusic(5, game.state);
      startLevelTransition(vfx, 'LEVEL 5', 'The Final Symphony');
    } else if (game.state.currentLevel === 4) {
      retryLevel4(game.state);
      lastLevel4Path = 0;
      spawnLevel4Note(game.state, { pathIndex: 0 });
      playBackgroundMusic(4, game.state);
      startCosmicAmbient(game.state.soundEnabled);
      startLevelTransition(vfx, 'LEVEL 4', 'Cosmic Rhythm');
    } else if (game.state.currentLevel === 3) {
      retryLevel3(game.state);
      playBackgroundMusic(3, game.state);
      startLevelTransition(vfx, 'LEVEL 3', 'Echo Forest');
    } else if (game.state.currentLevel === 2) {
      retryLevel2(game.state);
      lastLevel2Lane = spawnLevel2Wave(game.state, lastLevel2Lane);
      playBackgroundMusic(2, game.state);
      startLevelTransition(vfx, 'LEVEL 2', 'Neon Beat City');
    } else {
      retryLevel1(game.state);
      spawnLevel1Note(game.state);
      playBackgroundMusic(1, game.state);
      startLevelTransition(vfx, 'LEVEL 1', 'Melody Garden');
    }

    hudPresenter.resetCache();
    renderUI(game.state, elements, selectedWorld);
  };

  const handleReturnToMenu = () => {
    clearInputs();
    vfx.clearAll();
    spawnTimer = 0;
    lastLevel2Lane = null;
    stopAllAudio(game.state);
    playSoundEffect('button', game.state);
    screenCtrl.navigateToMenu(game.state, vfx);
    hudPresenter.resetCache();
    renderUI(game.state, elements, selectedWorld, screenCtrl);
  };

  populateStaticCopy(elements, handleMemoryPadSelect);
  buildLevelSelectCards(game.state, elements, (lvl) => {
    ensureBrowserAudioReady();
    selectedWorld = lvl;
    selectLevelCard(game.state, lvl);
    playSoundEffect('button', game.state);
    renderUI(game.state, elements, selectedWorld);
  });
  renderUI(game.state, elements, selectedWorld);
  syncEffectsSettingsUi(vfx, elements);

  const selectMenuWorld = (lvl) => {
    ensureBrowserAudioReady();
    const check = canStartLevel(game.state, lvl);
    selectedWorld = lvl;
    selectLevelCard(game.state, lvl);
    if (!check.allowed) {
      openLevelSelect(game.state);
      playSoundEffect('wrong', game.state);
    } else {
      playSoundEffect('button', game.state);
    }
    renderUI(game.state, elements, selectedWorld);
  };

  elements.selectWorld1Btn?.addEventListener('click', () => selectMenuWorld(1));
  elements.selectWorld2Btn?.addEventListener('click', () => selectMenuWorld(2));
  elements.selectWorld3Btn?.addEventListener('click', () => selectMenuWorld(3));
  elements.selectWorld4Btn?.addEventListener('click', () => selectMenuWorld(4));
  elements.selectWorld5Btn?.addEventListener('click', () => selectMenuWorld(5));

  const handleSelectDifficulty = (mode) => {
    ensureBrowserAudioReady();
    setDifficulty(game.state, mode);
    saveProgress(game.state);
    playSoundEffect('button', game.state);
    renderUI(game.state, elements, selectedWorld);
  };

  elements.difficultyEasyBtn?.addEventListener('click', () => handleSelectDifficulty('easy'));
  elements.difficultyNormalBtn?.addEventListener('click', () => handleSelectDifficulty('normal'));
  elements.difficultyHardBtn?.addEventListener('click', () => handleSelectDifficulty('hard'));
  elements.lsDiffEasyBtn?.addEventListener('click', () => handleSelectDifficulty('easy'));
  elements.lsDiffNormalBtn?.addEventListener('click', () => handleSelectDifficulty('normal'));
  elements.lsDiffHardBtn?.addEventListener('click', () => handleSelectDifficulty('hard'));

  const handleOpenLevelSelect = () => {
    ensureBrowserAudioReady();
    clearInputs();
    screenCtrl.cancelRestartConfirm();
    vfx.clearAll();
    spawnTimer = 0;
    lastLevel2Lane = null;
    stopAllAudio(game.state);
    screenCtrl.navigateToLevelSelect(game.state, vfx);
    selectedWorld = game.state.selectedLevel || 1;
    if (elements.resetConfirmRow) elements.resetConfirmRow.hidden = true;
    playSoundEffect('button', game.state);
    hudPresenter.resetCache();
    renderUI(game.state, elements, selectedWorld, screenCtrl);
  };

  elements.levelSelectBtn?.addEventListener('click', handleOpenLevelSelect);
  elements.playSelectedLevelBtn?.addEventListener('click', () => {
    selectedWorld = game.state.selectedLevel || 1;
    startSelectedWorld();
  });
  elements.backFromLevelSelectBtn?.addEventListener('click', handleReturnToMenu);
  elements.resetProgressBtn?.addEventListener('click', () => {
    if (elements.resetConfirmRow) {
      elements.resetConfirmRow.hidden = !elements.resetConfirmRow.hidden;
    }
    playSoundEffect('button', game.state);
  });
  elements.cancelResetBtn?.addEventListener('click', () => {
    if (elements.resetConfirmRow) elements.resetConfirmRow.hidden = true;
    playSoundEffect('button', game.state);
  });
  elements.confirmResetBtn?.addEventListener('click', () => {
    resetProgress(game.state);
    selectedWorld = 1;
    if (elements.resetConfirmRow) elements.resetConfirmRow.hidden = true;
    playSoundEffect('button', game.state);
    renderUI(game.state, elements, selectedWorld);
  });

  const emitCaughtNoteFeedback = (events) => {
    if (events.caughtType && events.caughtPos) {
      playSoundEffect(events.caughtType, game.state);
      const fallbackLabel =
        events.caughtType === 'bonus'
          ? '+50 BONUS!'
          : events.caughtType === 'slow-motion'
            ? 'SLOW-MO 5s!'
            : events.caughtType === 'shield'
              ? 'SHIELD ON!'
              : events.caughtType === 'mystery'
                ? game.state.recentPowerUpMessage || 'MYSTERY!'
                : '';
      const popupLabel = events.popupText || fallbackLabel;
      const fxType =
        popupLabel.includes('MYSTERY') || popupLabel.startsWith('Mystery')
          ? 'mystery'
          : events.caughtType;
      emitNoteCollectionEffect(
        vfx,
        { type: fxType, color: events.popupColor || events.caughtPos.color },
        events.caughtPos.x,
        events.caughtPos.y,
        popupLabel
      );
    }
    if (events.shieldBlocked) {
      playSoundEffect('shield-block', game.state);
      const px = game.state.player.x + game.state.player.width / 2;
      const py = game.state.player.y - 10;
      emitShockwaveRing(vfx, px, py + 12, '#4ade80', 68);
      emitScorePopupEffect(vfx, px, py, 'SHIELD BLOCKED!', '#4ade80', 1.1);
      triggerPlayerAnimation(vfx, 'shield');
    }
  };

  const handleToggleMusicSetting = () => {
    ensureBrowserAudioReady();
    toggleMusic(game.state);
    playSoundEffect('button', game.state);
    renderUI(game.state, elements, selectedWorld);
  };

  const handleToggleSfxSetting = () => {
    ensureBrowserAudioReady();
    toggleSoundEffects(game.state);
    if (!game.state.soundEnabled) {
      stopCosmicAmbient();
    } else {
      playSoundEffect('button', game.state);
    }
    syncAndNotifyAchievements();
    renderUI(game.state, elements, selectedWorld);
  };

  const handleMusicVolInput = (value) => {
    ensureBrowserAudioReady();
    setMusicVolume(Number(value) / 100, game.state);
    renderUI(game.state, elements, selectedWorld);
  };

  const handleSfxVolInput = (value) => {
    ensureBrowserAudioReady();
    setSoundVolume(Number(value) / 100, game.state);
    renderUI(game.state, elements, selectedWorld);
  };

  elements.audioSettingsBtn?.addEventListener('click', () => {
    ensureBrowserAudioReady();
    clearInputs();
    game.state.status = 'audio-settings';
    playSoundEffect('button', game.state);
    renderUI(game.state, elements, selectedWorld);
  });

  elements.backFromAudioBtn?.addEventListener('click', handleReturnToMenu);
  elements.menuMusicToggleBtn?.addEventListener('click', handleToggleMusicSetting);
  elements.pauseMusicToggleBtn?.addEventListener('click', handleToggleMusicSetting);
  elements.menuSfxToggleBtn?.addEventListener('click', handleToggleSfxSetting);
  elements.pauseSfxToggleBtn?.addEventListener('click', handleToggleSfxSetting);
  elements.menuMusicVolSlider?.addEventListener('input', (e) => handleMusicVolInput(e.target.value));
  elements.pauseMusicVolSlider?.addEventListener('input', (e) => handleMusicVolInput(e.target.value));
  elements.menuSfxVolSlider?.addEventListener('input', (e) => handleSfxVolInput(e.target.value));
  elements.pauseSfxVolSlider?.addEventListener('input', (e) => handleSfxVolInput(e.target.value));

  const handleToggleReducedFx = () => {
    setReducedEffects(vfx, !vfx.reducedEffects);
    syncEffectsSettingsUi(vfx, elements);
    playSoundEffect('button', game.state);
  };

  elements.menuReducedFxBtn?.addEventListener('click', handleToggleReducedFx);
  elements.pauseReducedFxBtn?.addEventListener('click', handleToggleReducedFx);

  elements.startPerformanceBtn?.addEventListener('click', () => {
    ensureBrowserAudioReady();
    clearInputs();
    screenCtrl.cancelRestartConfirm();
    vfx.clearAll();
    spawnTimer = 0;
    startFinalPerformance(game.state);
    spawnFinalStageNote(game.state);
    playSoundEffect('game-start', game.state);
    playBackgroundMusic(5, game.state);
    startLevelTransition(vfx, 'FINAL STAGE 1', 'The Grand Finale Begins');
    renderUI(game.state, elements, selectedWorld);
  });

  elements.playBtn?.addEventListener('click', startSelectedWorld);
  elements.replayLevelBtn?.addEventListener('click', restartCurrentLevel);
  elements.retryLevelBtn?.addEventListener('click', restartCurrentLevel);
  elements.playAgainBtn?.addEventListener('click', restartCurrentLevel);

  elements.retryFromPauseBtn?.addEventListener('click', () => {
    if (screenCtrl.requestRestartConfirm(game.state)) {
      playSoundEffect('button', game.state);
      renderUI(game.state, elements, selectedWorld, screenCtrl);
    }
  });

  elements.confirmPauseRestartBtn?.addEventListener('click', () => {
    screenCtrl.confirmRestart(game.state, () => restartCurrentLevel(), vfx);
  });

  elements.cancelPauseRestartBtn?.addEventListener('click', () => {
    screenCtrl.cancelRestartConfirm();
    playSoundEffect('button', game.state);
    renderUI(game.state, elements, selectedWorld, screenCtrl);
  });

  const handlePauseFromHud = (event) => {
    event?.stopPropagation?.();
    event?.currentTarget?.blur?.();
    clearInputs();
    if (screenCtrl.pause(game.state, vfx)) {
      pauseBackgroundMusic(game.state);
      stopCosmicAmbient();
      playSoundEffect('pause', game.state);
      renderUI(game.state, elements, selectedWorld, screenCtrl);
    }
  };

  elements.pauseBtn?.addEventListener('click', handlePauseFromHud);
  elements.hudPauseBtn?.addEventListener('click', handlePauseFromHud);

  elements.resumeBtn?.addEventListener('click', () => {
    ensureBrowserAudioReady();
    clearInputs();
    if (screenCtrl.resume(game.state, vfx)) {
      resumeBackgroundMusic(game.state);
      playSoundEffect('resume', game.state);
      if (game.state.currentLevel === 4) {
        startCosmicAmbient(game.state.soundEnabled);
      }
      renderUI(game.state, elements, selectedWorld, screenCtrl);
    }
  });

  elements.instructionsBtn?.addEventListener('click', () => {
    ensureBrowserAudioReady();
    clearInputs();
    openInstructions(game.state);
    playSoundEffect('button', game.state);
    renderUI(game.state, elements, selectedWorld, screenCtrl);
  });

  elements.soundBtn?.addEventListener('click', handleToggleSfxSetting);

  elements.nextLevelBtn?.addEventListener('click', () => {
    ensureBrowserAudioReady();
    clearInputs();
    screenCtrl.cancelRestartConfirm();
    vfx.clearAll();
    spawnTimer = 0;
    lastLevel2Lane = null;
    stopCosmicAmbient();
    stopBackgroundMusic(game.state);
    const advanceRes = screenCtrl.advanceNextLevel(game.state, vfx);
    if (!advanceRes.started) {
      playSoundEffect('wrong', game.state);
      renderUI(game.state, elements, selectedWorld, screenCtrl);
      return;
    }
    if (game.state.status === 'playing' && game.state.currentLevel === 2) {
      selectedWorld = 2;
      lastLevel2Lane = spawnLevel2Wave(game.state, lastLevel2Lane);
      playBackgroundMusic(2, game.state);
    } else if (game.state.status === 'playing' && game.state.currentLevel === 3) {
      selectedWorld = 3;
      playBackgroundMusic(3, game.state);
    } else if (game.state.status === 'playing' && game.state.currentLevel === 4) {
      selectedWorld = 4;
      lastLevel4Path = 0;
      spawnLevel4Note(game.state, { pathIndex: 0 });
      playBackgroundMusic(4, game.state);
      startCosmicAmbient(game.state.soundEnabled);
    } else if (game.state.status === 'final-intro' && game.state.currentLevel === 5) {
      selectedWorld = 5;
      playSoundEffect('final-intro', game.state);
    }
    renderUI(game.state, elements, selectedWorld, screenCtrl);
  });

  elements.backFromInstructionsBtn?.addEventListener('click', handleReturnToMenu);
  elements.backFromLevelBtn?.addEventListener('click', handleReturnToMenu);
  elements.backFromFinalIntroBtn?.addEventListener('click', handleReturnToMenu);
  elements.levelSelectFromCompleteBtn?.addEventListener('click', handleOpenLevelSelect);
  elements.menuFromCompleteBtn?.addEventListener('click', handleReturnToMenu);
  elements.menuFromFailBtn?.addEventListener('click', handleReturnToMenu);
  elements.levelSelectFromFailBtn?.addEventListener('click', handleOpenLevelSelect);
  elements.levelSelectFromPauseBtn?.addEventListener('click', handleOpenLevelSelect);
  elements.menuFromPauseBtn?.addEventListener('click', handleReturnToMenu);
  elements.menuFromVictoryBtn?.addEventListener('click', handleReturnToMenu);
  elements.levelSelectFromVictoryBtn?.addEventListener('click', handleOpenLevelSelect);
  elements.backFromLevel5Btn?.addEventListener('click', handleReturnToMenu);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      return;
    }

    if (
      (event.key === 'Escape' || event.key === 'p' || event.key === 'P') &&
      (game.state.status === 'playing' || game.state.status === 'paused')
    ) {
      clearInputs();
      if (game.state.status === 'playing') {
        if (screenCtrl.pause(game.state, vfx)) {
          pauseBackgroundMusic(game.state);
          stopCosmicAmbient();
          playSoundEffect('pause', game.state);
        }
      } else {
        ensureBrowserAudioReady();
        if (screenCtrl.resume(game.state, vfx)) {
          resumeBackgroundMusic(game.state);
          playSoundEffect('resume', game.state);
          if (game.state.currentLevel === 4) {
            startCosmicAmbient(game.state.soundEnabled);
          }
        }
      }
      renderUI(game.state, elements, selectedWorld, screenCtrl);
      return;
    }

    if (game.state.status !== 'playing') {
      return;
    }

    if (
      game.state.currentLevel === 3 ||
      (game.state.currentLevel === 5 && game.state.finalStage === 3)
    ) {
      const upper = event.key.toUpperCase();
      const pitchIndex = MUSICAL_PITCHES.indexOf(upper);
      if (pitchIndex !== -1) {
        handleMemoryPadSelect(upper, pitchIndex);
        return;
      }
      const numIndex = Number(event.key) - 1;
      if (numIndex >= 0 && numIndex < MUSICAL_PITCHES.length) {
        handleMemoryPadSelect(MUSICAL_PITCHES[numIndex], numIndex);
      }
      return;
    }

    const dir = getMovementKeyDirection(event);
    if (!dir) {
      return;
    }

    if (
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown'
    ) {
      event.preventDefault();
    }

    if (
      game.state.currentLevel === 2 ||
      (game.state.currentLevel === 5 && game.state.finalStage === 2)
    ) {
      if (dir === 'left' || dir === 'right') {
        switchLane(game.state, dir === 'left' ? -1 : 1);
        triggerLanePulse(vfx, game.state.activeLane ?? 0);
        if (game.state.currentLevel === 5) {
          playSoundEffect('lane-switch', game.state);
        }
        syncHudValues(game.state, elements);
      }
      return;
    }

    const code = event.code || event.key;
    if (dir === 'left') inputState.leftKeys.add(code);
    else if (dir === 'right') inputState.rightKeys.add(code);
    else if (dir === 'up') inputState.upKeys.add(code);
    else if (dir === 'down') inputState.downKeys.add(code);
  });

  window.addEventListener('keyup', (event) => {
    const dir = getMovementKeyDirection(event);
    if (!dir) {
      return;
    }

    const code = event.code || event.key;
    inputState.leftKeys.delete(code);
    inputState.rightKeys.delete(code);
    inputState.upKeys.delete(code);
    inputState.downKeys.delete(code);
  });

  window.addEventListener('blur', clearInputs);

  bindDirectionalButton(
    elements.touchLeftBtn,
    (pressed) => {
      inputState.touchLeft = pressed;
    },
    () => {
      if (
        game.state.status === 'playing' &&
        (game.state.currentLevel === 2 ||
          (game.state.currentLevel === 5 && game.state.finalStage === 2))
      ) {
        switchLane(game.state, -1);
        triggerLanePulse(vfx, game.state.activeLane ?? 0);
        syncHudValues(game.state, elements);
      }
    }
  );

  bindDirectionalButton(
    elements.touchRightBtn,
    (pressed) => {
      inputState.touchRight = pressed;
    },
    () => {
      if (
        game.state.status === 'playing' &&
        (game.state.currentLevel === 2 ||
          (game.state.currentLevel === 5 && game.state.finalStage === 2))
      ) {
        switchLane(game.state, 1);
        triggerLanePulse(vfx, game.state.activeLane ?? 0);
        syncHudValues(game.state, elements);
      }
    }
  );

  let lastTimestamp = performance.now();
  let elapsed = 0;
  let fireworkTimer = 0;
  let canvasNeedsResize = true;
  resizeCanvas(canvas, ctx);

  const animate = (now) => {
    const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
    lastTimestamp = now;
    elapsed += dt;

    if (toastTimer > 0) {
      toastTimer = Math.max(0, toastTimer - dt);
      if (toastTimer === 0 && elements.achievementToast) {
        elements.achievementToast.hidden = true;
      }
    }

    if (canvasNeedsResize) {
      resizeCanvas(canvas, ctx);
      canvasNeedsResize = false;
    }
    updateFloatingNotes(floatingNotes, dt, elapsed);

    const isLevelScreen =
      game.state.status === 'final-intro' ||
      game.state.status === 'playing' ||
      game.state.status === 'paused' ||
      game.state.status === 'level-complete' ||
      game.state.status === 'level-failed';

    if (isLevelScreen && game.state.currentLevel === 5) {
      drawCastleEnvironment(ctx, game.state, elapsed);
      drawFloatingNotes(ctx, floatingNotes);
    } else if (isLevelScreen && game.state.currentLevel === 4) {
      drawCosmicEnvironment(ctx, game.state, elapsed);
    } else if (isLevelScreen && game.state.currentLevel === 3) {
      drawEchoForestBackground(ctx, game.state, elapsed);
      drawFloatingNotes(ctx, floatingNotes);
    } else if (isLevelScreen && game.state.currentLevel === 2) {
      drawNeonBeatCityBackground(ctx, game.state, elapsed);
    } else if (isLevelScreen && game.state.currentLevel === 1) {
      drawMelodyGardenBackground(ctx, elapsed);
      drawFloatingNotes(ctx, floatingNotes);
    } else {
      drawAnimatedMenuBackground(ctx, elapsed);
      drawFloatingNotes(ctx, floatingNotes);
    }

    if (game.state.status === 'playing') {
      const previousStatus = game.state.status;
      const previousStage = game.state.finalStage;
      const prevPowerMsg = game.state.recentPowerUpMessage || '';
      const prevPowerTimer = game.state.recentPowerUpTimer || 0;
      const prevCorrect = game.state.correctCatches;
      const prevIncorrect = game.state.incorrectCatches;
      const prevMissed = game.state.missedNotes;
      const prevRound = game.state.currentRound;
      const prevPreviewStep = game.state.previewStepIndex;
      const prevMultiplier = game.state.comboMultiplier || 1;
      const prevHealth = game.state.currentHealth ?? 3;
      const prevLowHealth = Boolean(game.state.lowHealthWarning);

      updateRhythmTracker(game.state, getAudioCurrentTime(), dt);

      if (game.state.shieldUsedFlash > 0) {
        game.state.shieldUsedFlash = Math.max(0, game.state.shieldUsedFlash - dt * 2.4);
      }

      if (game.state.currentLevel === 5) {
        if (game.state.stageIntroTimer <= 0 && game.state.finalStage !== 3) {
          const cfg = getFinalStageConfig(game.state.finalStage);
          const effectiveInterval = getScaledSpawnInterval(cfg.spawnInterval || 1, game.state);
          spawnTimer += dt;
          if (spawnTimer >= effectiveInterval) {
            spawnTimer -= effectiveInterval;
            lastLevel4Path = (lastLevel4Path + 1) % 4;
            spawnFinalStageNote(game.state, { pathIndex: lastLevel4Path });
          }
        }

        const events = updateLevel5(game.state, getCombinedInput(), dt, BASE_HEIGHT);
        emitCaughtNoteFeedback(events);
        if (game.state.currentLevel === 5 && game.state.finalStage === 3 && game.state.memoryPreviewActive && game.state.previewStepIndex !== prevPreviewStep) {
          const previewPitch = game.state.memorySequence?.[game.state.previewStepIndex];
          if (previewPitch) {
            playSoundEffect('catch', game.state, { pitch: previewPitch });
          }
        }
        if (events.obstacleHit) {
          playSoundEffect('obstacle', game.state);
          triggerPlayerAnimation(vfx, 'damage');
        }
        if (events.gravityWarningStarted) {
          playSoundEffect('gravity-warning', game.state);
        }
        if (events.stageCompleted || game.state.finalStage !== previousStage) {
          spawnTimer = 0;
          playSoundEffect('round-complete', game.state);
          emitParticles(vfx, BASE_WIDTH / 2, 240, '#ffd166', { count: 16, shape: 'star' });
          emitShockwaveRing(vfx, BASE_WIDTH / 2, 240, '#ffd166', 86);
          if (!events.victory && game.state.finalStage <= 5) {
            startLevelTransition(vfx, `FINAL STAGE ${game.state.finalStage}`, getFinalStageConfig(game.state.finalStage).title || '');
          }
        }
        if (events.victory) {
          stopAllAudio(game.state);
          playSoundEffect('victory', game.state);
          triggerPlayerAnimation(vfx, 'celebrate');
          emitParticles(vfx, BASE_WIDTH / 2, 200, '#ffd166', { count: 24, shape: 'star', speed: 120 });
          emitShockwaveRing(vfx, BASE_WIDTH / 2, 200, '#ffd166', 110);
        }
        if (events.failed) {
          stopAllAudio(game.state);
          playSoundEffect('fail', game.state);
          triggerPlayerAnimation(vfx, 'damage');
        }
      } else if (game.state.currentLevel === 4) {
        const roundConfig = getLevel4RoundConfig(game.state.currentRound);
        const effectiveInterval = getScaledSpawnInterval(roundConfig.spawnInterval, game.state);
        spawnTimer += dt;
        if (spawnTimer >= effectiveInterval) {
          spawnTimer -= effectiveInterval;
          lastLevel4Path = (lastLevel4Path + 1) % (game.state.cosmicPaths.length || 4);
          spawnLevel4Note(game.state, { pathIndex: lastLevel4Path });
        }

        const events = updateLevel4(game.state, getCombinedInput(), dt, BASE_HEIGHT);
        emitCaughtNoteFeedback(events);
        if (events.obstacleHit) {
          playSoundEffect('obstacle', game.state);
          triggerPlayerAnimation(vfx, 'damage');
          emitParticles(
            vfx,
            game.state.player.x + game.state.player.width / 2,
            game.state.player.y + game.state.player.height / 2,
            '#ff4d6d',
            { count: 12, shape: 'spark', speed: 95 }
          );
        }
        if (events.gravityWarningStarted) {
          playSoundEffect('gravity-warning', game.state);
        }
        if (events.roundCompleted && !events.levelCompleted) {
          playSoundEffect('round-complete', game.state);
          emitShockwaveRing(vfx, BASE_WIDTH / 2, 220, '#c084fc', 76);
        }
        if (events.levelCompleted) {
          stopAllAudio(game.state);
          playSoundEffect('level-complete', game.state);
          triggerPlayerAnimation(vfx, 'celebrate');
          emitParticles(vfx, BASE_WIDTH / 2, BASE_HEIGHT / 2, '#ffd166', { count: 20, shape: 'star' });
          emitShockwaveRing(vfx, BASE_WIDTH / 2, BASE_HEIGHT / 2, '#ffd166', 96);
        }
        if (events.levelFailed) {
          stopAllAudio(game.state);
          playSoundEffect('fail', game.state);
          triggerPlayerAnimation(vfx, 'damage');
        }
      } else if (game.state.currentLevel === 3) {
        updateLevel3(game.state, dt);
        if (game.state.memoryPreviewActive && game.state.previewStepIndex !== prevPreviewStep) {
          const previewPitch = game.state.memorySequence?.[game.state.previewStepIndex];
          if (previewPitch) {
            playSoundEffect('catch', game.state, { pitch: previewPitch });
          }
        }
        if (game.state.status === 'level-failed' && previousStatus !== 'level-failed') {
          stopAllAudio(game.state);
          playSoundEffect('fail', game.state);
        }
        if (game.state.player && game.state.player.turnFlash > 0) {
          game.state.player.turnFlash = Math.max(0, game.state.player.turnFlash - dt * 5.5);
        }
      } else if (game.state.currentLevel === 2) {
        const roundConfig = getLevel2RoundConfig(game.state.currentRound);
        const effectiveInterval = getScaledSpawnInterval(roundConfig.spawnInterval, game.state);
        spawnTimer += dt;
        if (spawnTimer >= effectiveInterval) {
          spawnTimer -= effectiveInterval;
          lastLevel2Lane = spawnLevel2Wave(game.state, lastLevel2Lane);
        }
        updateLevel2(game.state, dt, BASE_HEIGHT);
      } else {
        const roundConfig = getRoundConfig(game.state.currentRound);
        const effectiveInterval = getScaledSpawnInterval(roundConfig.spawnInterval, game.state);
        spawnTimer += dt;
        if (spawnTimer >= effectiveInterval) {
          spawnTimer -= effectiveInterval;
          spawnLevel1Note(game.state);
        }
        updatePlayerMovement(game.state, getCombinedInput(), dt, BASE_WIDTH);
        updateLevel1(game.state, dt, BASE_HEIGHT);
      }

      if (game.state.currentLevel === 1 || game.state.currentLevel === 2) {
        const px = (game.state.player?.x ?? BASE_WIDTH / 2) + (game.state.player?.width ?? 0) / 2;
        const py = (game.state.player?.y ?? 300) + 10;
        if (game.state.status === 'level-complete' && previousStatus !== 'level-complete') {
          stopAllAudio(game.state);
          playSoundEffect('level-complete', game.state);
          triggerPlayerAnimation(vfx, 'celebrate');
          emitParticles(vfx, BASE_WIDTH / 2, BASE_HEIGHT / 2, '#ffd166', { count: 18, shape: 'star' });
          emitShockwaveRing(vfx, BASE_WIDTH / 2, BASE_HEIGHT / 2, '#ffd166', 92);
        } else if (game.state.status === 'level-failed' && previousStatus !== 'level-failed') {
          stopAllAudio(game.state);
          playSoundEffect('fail', game.state);
          triggerPlayerAnimation(vfx, 'damage');
        } else if (game.state.currentRound > prevRound) {
          playSoundEffect('round-complete', game.state);
          emitShockwaveRing(vfx, BASE_WIDTH / 2, 220, '#38f2e5', 74);
        } else if (game.state.incorrectCatches > prevIncorrect) {
          playSoundEffect('wrong', game.state);
          triggerPlayerAnimation(vfx, 'mistake');
        } else if (game.state.correctCatches > prevCorrect && (game.state.recentPowerUpTimer || 0) <= prevPowerTimer) {
          playSoundEffect('catch', game.state);
          emitParticles(vfx, px, py, '#38f2e5', { count: 7, shape: 'circle' });
          triggerPlayerAnimation(vfx, 'catch');
        }
      }

      if (game.state.missedNotes > prevMissed) {
        playSoundEffect('missed', game.state);
        triggerPlayerAnimation(vfx, 'mistake');
      }

      const powerMsg = game.state.recentPowerUpMessage || '';
      const powerTimer = game.state.recentPowerUpTimer || 0;
      if (
        (game.state.currentLevel === 1 || game.state.currentLevel === 2) &&
        powerTimer > 0 &&
        (powerMsg !== prevPowerMsg || powerTimer > prevPowerTimer)
      ) {
        const px = game.state.player.x + game.state.player.width / 2;
        const py = game.state.player.y - 12;
        const msg = powerMsg;
        const soundName = msg.includes('Blocked')
          ? 'shield-block'
          : msg.includes('Slow Motion') || msg.includes('Slow-Mo')
            ? 'slow-motion'
            : msg.includes('Mystery')
              ? 'mystery'
              : msg.includes('Shield')
                ? 'shield'
                : 'bonus';
        playSoundEffect(soundName, game.state);
        const noteKind =
          msg.includes('Mystery')
            ? 'mystery'
            : msg.includes('Slow Motion') || msg.includes('Slow-Mo')
              ? 'slow-motion'
              : msg.includes('Shield')
                ? 'shield'
                : 'bonus';
        if (msg.includes('Blocked')) {
          emitScorePopupEffect(vfx, px, py, msg, '#4ade80', 1.1);
          emitShockwaveRing(vfx, px, py + 12, '#4ade80', 68);
          triggerPlayerAnimation(vfx, 'shield');
        } else {
          emitNoteCollectionEffect(vfx, { type: noteKind, color: '#ffd166' }, px, game.state.player.y + 10, msg);
        }
      }

      if ((game.state.comboMultiplier || 1) > prevMultiplier && game.state.currentCombo >= 5) {
        const px = game.state.player.x + game.state.player.width / 2;
        const py = game.state.player.y - 26;
        playSoundEffect('combo-milestone', game.state);
        emitComboMilestoneEffect(vfx, px, py, game.state.comboMultiplier);
      }

      emitHealthFeedback(prevHealth, prevLowHealth);
      syncAndNotifyAchievements();

      if (game.state.status !== previousStatus) {
        if (game.state.status === 'level-complete' && game.state.finalPerformance?.isNewHighScore) {
          playSoundEffect('high-score', game.state, { bypassCooldown: true });
        }
        clearInputs();
        renderUI(game.state, elements, selectedWorld, screenCtrl);
      } else {
        syncHudValues(game.state, elements);
      }

      updateEffectsManager(vfx, game.state, elapsed, dt);
      drawLevelEffectsOverlay(ctx, vfx, game.state, elapsed);
      if (
        game.state.currentLevel === 4 ||
        (game.state.currentLevel === 5 && game.state.finalStage === 4)
      ) {
        drawCosmicObstacles(ctx, game.state.movingObstacles);
      }
      if (
        game.state.currentLevel !== 3 &&
        !(game.state.currentLevel === 5 && game.state.finalStage === 3)
      ) {
        drawActiveNotes(ctx, game.state, elapsed, vfx.reducedEffects);
      }
      drawPlayerAndCatcher(ctx, game.state.player, elapsed, game.state, vfx);
      renderShockwaveRings(ctx, vfx);
      renderEffectsParticles(ctx, vfx);
      renderEffectsFloatingTexts(ctx, vfx);
      drawPowerUpScreenEffects(ctx, game.state, elapsed, vfx.reducedEffects);
      drawLevelTransitionOverlay(ctx, vfx);
    } else if (
      game.state.status === 'paused' ||
      game.state.status === 'level-complete' ||
      game.state.status === 'level-failed'
    ) {
      if (game.state.status === 'level-complete' && game.state.currentLevel === 5) {
        fireworkTimer += dt;
        const fireworkGap = vfx.reducedEffects ? 0.85 : 0.45;
        if (fireworkTimer >= fireworkGap) {
          fireworkTimer = 0;
          const fx = 180 + ((elapsed * 210) % (BASE_WIDTH - 360));
          const fy = 110 + ((elapsed * 95) % 140);
          emitParticles(vfx, fx, fy, '#ffd166', { count: 14, shape: 'star', speed: 110 });
          emitShockwaveRing(vfx, fx, fy, '#ffd166', 66);
        }
      }
      updateEffectsManager(vfx, game.state, elapsed, dt);
      drawLevelEffectsOverlay(ctx, vfx, game.state, elapsed);
      if (game.state.currentLevel === 4) {
        drawCosmicObstacles(ctx, game.state.movingObstacles);
        drawActiveNotes(ctx, game.state, elapsed, vfx.reducedEffects);
      }
      drawPlayerAndCatcher(ctx, game.state.player, elapsed, game.state, vfx);
      renderShockwaveRings(ctx, vfx);
      renderEffectsParticles(ctx, vfx);
      renderEffectsFloatingTexts(ctx, vfx);
      drawLevelTransitionOverlay(ctx, vfx);
    } else {
      updateEffectsManager(vfx, game.state, elapsed, dt);
      drawLevelTransitionOverlay(ctx, vfx);
    }

    window.requestAnimationFrame(animate);
  };

  const handleViewportResize = () => {
    canvasNeedsResize = true;
  };
  window.addEventListener('resize', handleViewportResize);
  window.addEventListener('orientationchange', handleViewportResize);
  window.requestAnimationFrame(animate);
}

bootstrap();
