import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { createInitialState } from '../src/state.js';
import {
  GAME_SUBTITLE,
  INSTRUCTIONS_ITEMS,
  LEVEL_FIVE_PLACEHOLDER,
  LEVEL_FOUR_PLACEHOLDER,
  LEVEL_ONE_PLACEHOLDER,
  LEVEL_THREE_PLACEHOLDER,
  advanceFromCompletedLevel,
  initializeGame,
  openInstructions,
  openNextLevelPlaceholder,
  pauseGame,
  resumeGame,
  returnToMenu,
  startGame,
  toggleSound,
} from '../src/game.js';
import {
  DEFAULT_CATCHER_HEIGHT,
  DEFAULT_CATCHER_WIDTH,
  DEFAULT_PLAYER_HEIGHT,
  DEFAULT_PLAYER_SPEED,
  DEFAULT_PLAYER_WIDTH,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  createInitialPlayer,
  updatePlayerMovement,
} from '../src/player.js';
import {
  NOTE_CONFIGS,
  SPECIAL_NOTE_PROBABILITIES,
  checkRectCollision,
  cleanupInactiveNotes,
  collectNote,
  createNote,
  spawnNote,
  updateNotes,
  validateSpawnProbabilities,
} from '../src/notes.js';
import {
  MYSTERY_OUTCOMES,
  SLOW_MOTION_DURATION,
  SLOW_MOTION_FACTOR,
  activateShield,
  activateSlowMotion,
  applyMysteryEffect,
  deactivateSlowMotion,
  resetPowerUps,
  selectMysteryOutcome,
  tryConsumeShield,
  updatePowerUps,
} from '../src/powerups.js';
import {
  DIFFICULTY_CONFIGS,
  DIFFICULTY_MODES,
  SAFE_LIMITS,
  applyDifficultyForLevel,
  computeProgressiveDifficulty,
  getDifficultyConfig,
  setDifficulty,
  validateDifficultyConfig,
} from '../src/difficulty.js';
import {
  LEVEL1_TIME_LIMIT,
  MUSICAL_PITCHES,
  ROUND_CONFIGS,
  calculateAccuracy,
  calculateStars,
  generateSequence,
  retryLevel1,
  spawnLevel1Note,
  startLevel1,
  updateLevel1,
  validateNoteSequenceCatch,
} from '../src/level1.js';
import {
  LANE_CONFIGS,
  LEVEL2_ROUND_CONFIGS,
  LEVEL2_TIME_LIMIT,
  LEVEL2_TOTAL_LANES,
  calculateLanePositions,
  retryLevel2,
  spawnLevel2Note,
  spawnLevel2Wave,
  startLevel2,
  switchLane,
  updateLevel2,
} from '../src/level2.js';
import {
  LEVEL3_ROUND_CONFIGS,
  LEVEL3_TIME_LIMIT,
  retryLevel3,
  startLevel3,
  submitMemoryNote,
  updateLevel3,
} from '../src/level3.js';
import {
  GRAVITY_SHIFT_DURATION,
  LEVEL4_ROUND_CONFIGS,
  LEVEL4_TIME_LIMIT,
  activateGravityShift,
  createCosmicEnvironment,
  createCosmicObstacles,
  createCosmicPaths,
  deactivateGravityShift,
  evaluateCubicBezier,
  retryLevel4,
  spawnLevel4Note,
  startLevel4,
  updateCosmicEnvironment,
  updateLevel4,
} from '../src/level4.js';
import {
  FINAL_STAGE_CONFIGS,
  LEVEL5_MAX_MISTAKES,
  LEVEL5_TIME_LIMIT,
  advanceFinalStage,
  initLevel5,
  retryLevel5,
  spawnFinalStageNote,
  startFinalPerformance,
  submitFinalMemoryNote,
  updateLevel5,
} from '../src/level5.js';
import {
  DEFAULT_AUDIO_SETTINGS,
  LEVEL_MUSIC_TRACKS,
  initializeAudio,
  loadAudioAsset,
  loadAudioSettings,
  pauseBackgroundMusic,
  playBackgroundMusic,
  playSoundEffect,
  resetAudioManagerForTests,
  resumeBackgroundMusic,
  saveAudioSettings,
  setMusicVolume,
  setSoundVolume,
  stopAllAudio,
  stopBackgroundMusic,
  toggleMusic,
  toggleSoundEffects,
} from '../src/audio.js';
import {
  LEVEL_RHYTHM_CONFIGS,
  PITCH_FREQUENCIES,
  calculateBeatInterval,
  computeBeatFromTime,
  getLevelRhythmConfig,
  updateRhythmTracker,
} from '../src/rhythm.js';
import {
  COMBO_THRESHOLDS,
  PERFORMANCE_RATINGS,
  addScore,
  calculateBonus,
  calculateFinalScore,
  calculateLevelReward,
  calculatePerformanceRating,
  calculateRequiredAccuracy,
  createDefaultHighScores,
  finalizeLevelCompletion,
  getComboMultiplier,
  loadHighScores,
  resetCombo,
  saveHighScores,
  subtractScore,
  updateCombo,
  updateHighScores,
} from '../src/scoring.js';
import {
  ACHIEVEMENTS,
  checkAchievements,
  loadUnlockedAchievements,
  saveUnlockedAchievements,
} from '../src/achievements.js';
import {
  DEFAULT_MAX_HEALTH,
  DIFFICULTY_HEALTH_SETTINGS,
  checkGameOver,
  getHealthConfig,
  getRemainingHealth,
  reduceHealth,
  registerMistake,
  resetHealth,
  restoreHealth,
  triggerGameOver,
} from '../src/health.js';
import {
  computeHudSnapshot,
  createHudPresenter,
  formatHudTime,
} from '../src/hud.js';
import {
  LEVEL_METADATA,
  PROGRESS_SAVE_VERSION,
  applySavedProgress,
  canStartLevel,
  computeUnlockedLevels,
  getAllLevelCards,
  getLevelCardData,
  getProgressSummary,
  isLevelUnlocked,
  loadProgress,
  openLevelSelect,
  resetProgress,
  saveProgress,
  selectLevelCard,
  syncUnlockedLevels,
} from '../src/levels.js';
import {
  MAX_PARTICLE_POOL_SIZE,
  computePlayerAnimation,
  createEffectsManager,
  emitComboMilestoneEffect,
  emitNoteCollectionEffect,
  emitParticles,
  emitScorePopupEffect,
  getLevelEffectFrame,
  getNoteAnimationTransform,
  loadReducedEffectsSetting,
  setReducedEffects,
  startLevelTransition,
  triggerLanePulse,
  triggerPlayerAnimation,
  updateEffectsManager,
} from '../src/effects.js';
import {
  createScreenController,
  getFinalCompletionScreenData,
  getGameOverScreenData,
  getPauseScreenData,
  getVictoryScreenData,
  safeExitToLevelSelect,
  safeExitToMenu,
  safeNextLevelFromVictory,
} from '../src/screens.js';

describe('NOTE CATCHER - Phase 1 Foundation', () => {
  describe('createInitialState()', () => {
    it('1. creates the complete initial state object correctly', () => {
      const state = createInitialState();

      assert.deepEqual(state, {
        currentLevel: 1,
        status: 'menu',
        score: 0,
        timer: 0,
        lives: 3,
        actions: 0,
        caughtNotes: 0,
        missedNotes: 0,
        noteSequence: [],
        activeNotes: [],
        player: createInitialPlayer(),
        levelsCompleted: [],
        soundEnabled: true,
        currentRound: 1,
        totalRounds: 3,
        targetSequence: [],
        sequenceProgress: 0,
        correctCatches: 0,
        incorrectCatches: 0,
        levelTimer: LEVEL1_TIME_LIMIT,
        accuracy: 100,
        maxMistakes: 5,
        requiredScore: 100,
        stars: 0,
        failReason: '',
        activeLane: 1,
        totalLanes: LEVEL2_TOTAL_LANES,
        lanePositions: calculateLanePositions(),
        laneProgress: 0,
        requiredNotes: LEVEL2_ROUND_CONFIGS[0].requiredNotes,
        memorySequence: [],
        playerSequence: [],
        memoryPreviewActive: false,
        memoryInputActive: false,
        memoryProgress: 0,
        memoryRound: 1,
        previewDuration: LEVEL3_ROUND_CONFIGS[0].previewDuration,
        previewStepIndex: 0,
        previewElapsed: 0,
        roundTransitionTimer: 0,
        correctSelections: 0,
        incorrectSelections: 0,
        memoryFeedback: '',
        activeCosmicPath: 0,
        cosmicPaths: [],
        pathProgress: 0,
        gravityDirection: 'normal',
        gravityShiftActive: false,
        gravityShiftTimer: 0,
        gravityWarningTimer: 0,
        movingObstacles: [],
        collectedNotes: 0,
        cosmicFeedback: '',
        isPaused: false,
        playerInvulnTimer: 0,
        cosmicEnvironment: null,
        finalStage: 1,
        totalStages: 4,
        completedStages: [],
        stageProgress: 0,
        stageRequired: 4,
        stageScores: { 1: 0, 2: 0, 3: 0, 4: 0, melody: 0 },
        finalScore: 0,
        totalMistakes: 0,
        finalMelody: [],
        finalMelodyProgress: 0,
        performanceStarted: false,
        performanceCompleted: false,
        finalVictory: false,
        comboCount: 0,
        bestCombo: 0,
        stageIntroTimer: 0,
        finalFeedback: '',
        castleEnvironment: null,
        slowMotionActive: false,
        slowMotionTimer: 0,
        slowMotionFactor: 1,
        shieldActive: false,
        shieldUsedFlash: 0,
        activePowerUpName: '',
        recentPowerUpMessage: '',
        recentPowerUpTimer: 0,
        selectedDifficulty: 'normal',
        difficultyConfig: getDifficultyConfig('normal'),
        baseDifficultyConfig: getDifficultyConfig('normal'),
        currentDifficultyMultiplier: 1,
        currentRoundDifficulty: computeProgressiveDifficulty('normal', 1, 1),
        difficultyProgress: 0,
        difficultyLevel: 1,
        difficultySettings: getDifficultyConfig('normal'),
        musicEnabled: true,
        soundEffectsEnabled: true,
        musicVolume: DEFAULT_AUDIO_SETTINGS.musicVolume,
        soundEffectsVolume: DEFAULT_AUDIO_SETTINGS.soundEffectsVolume,
        currentMusicTrack: null,
        currentBPM: LEVEL_RHYTHM_CONFIGS[1].bpm,
        currentBeat: 0,
        beatPhase: 0,
        beatPulse: 0,
        audioInitialized: false,
        audioPaused: false,
        currentScore: 0,
        baseScore: 0,
        bonusScore: 0,
        currentCombo: 0,
        highestCombo: 0,
        comboMultiplier: 1,
        successfulActions: 0,
        totalRequiredActions: 0,
        unlockedAchievements: [],
        recentAchievements: [],
        highScores: createDefaultHighScores(),
        scoreStats: {
          totalBonusNotesCaught: 0,
          totalMysteryNotesCaught: 0,
          shieldsUsedCount: 0,
        },
        levelRating: null,
        completionReward: null,
        completionRewardAwarded: false,
        finalPerformance: null,
        currentHealth: DEFAULT_MAX_HEALTH,
        maxHealth: DEFAULT_MAX_HEALTH,
        currentRoundMistakes: 0,
        currentLevelMistakes: 0,
        incorrectActions: 0,
        shieldProtectedMistakes: 0,
        lowHealthWarning: false,
        isGameOver: false,
        missGraceCounter: 0,
        restoredRoundKeys: [],
        lastMistakeEventKey: '',
        selectedLevel: 1,
        unlockedLevels: [1],
      });
    });

    it('2. starts currentLevel at 1', () => {
      const state = createInitialState();
      assert.equal(state.currentLevel, 1);
    });

    it('3. starts status as "menu"', () => {
      const state = createInitialState();
      assert.equal(state.status, 'menu');
    });

    it('4. starts score at 0', () => {
      const state = createInitialState();
      assert.equal(state.score, 0);
    });

    it('5. starts lives at 3', () => {
      const state = createInitialState();
      assert.equal(state.lives, 3);
    });

    it('6. starts actions at 0', () => {
      const state = createInitialState();
      assert.equal(state.actions, 0);
    });

    it('7. starts caughtNotes at 0', () => {
      const state = createInitialState();
      assert.equal(state.caughtNotes, 0);
    });

    it('8. starts missedNotes at 0', () => {
      const state = createInitialState();
      assert.equal(state.missedNotes, 0);
    });

    it('9. starts noteSequence as an empty array', () => {
      const state = createInitialState();
      assert.ok(Array.isArray(state.noteSequence));
      assert.equal(state.noteSequence.length, 0);
    });

    it('10. starts activeNotes as an empty array', () => {
      const state = createInitialState();
      assert.ok(Array.isArray(state.activeNotes));
      assert.equal(state.activeNotes.length, 0);
    });

    it('11. starts levelsCompleted as an empty array', () => {
      const state = createInitialState();
      assert.ok(Array.isArray(state.levelsCompleted));
      assert.equal(state.levelsCompleted.length, 0);
    });

    it('returns fresh array and object references on every call', () => {
      const firstState = createInitialState();
      const secondState = createInitialState();

      firstState.noteSequence.push('C4');
      firstState.activeNotes.push({ id: 1 });
      firstState.levelsCompleted.push(1);
      firstState.player.x = 123;
      firstState.player.catcher.x = 999;

      assert.deepEqual(secondState.noteSequence, []);
      assert.deepEqual(secondState.activeNotes, []);
      assert.deepEqual(secondState.levelsCompleted, []);
      assert.deepEqual(secondState.player, createInitialPlayer());
    });
  });

  describe('initializeGame()', () => {
    it('12. initializes the game cleanly without browser globals', () => {
      const game = initializeGame();

      assert.equal(game.initialized, true);
      assert.equal(game.title, 'NOTE CATCHER');
      assert.equal(game.totalLevels, 5);
      assert.equal(game.state.currentLevel, 1);
      assert.equal(game.state.status, 'menu');
      assert.equal(game.state.score, 0);
      assert.equal(game.state.lives, 3);
      assert.deepEqual(game.state.noteSequence, []);
      assert.deepEqual(game.state.activeNotes, []);
      assert.deepEqual(game.state.levelsCompleted, []);
    });
  });
});

describe('NOTE CATCHER - Phase 2 Game Start Screen', () => {
  it('1. main menu loads with status "menu" and subtitle "Catch the Rhythm!"', () => {
    const game = initializeGame();

    assert.equal(game.state.status, 'menu');
    assert.equal(GAME_SUBTITLE, 'Catch the Rhythm!');
  });

  it('2. PLAY transitions status from "menu" to "playing" and keeps currentLevel at 1', () => {
    const game = initializeGame();
    const updatedState = startGame(game.state);

    assert.equal(updatedState.status, 'playing');
    assert.equal(updatedState.currentLevel, 1);
    assert.equal(LEVEL_ONE_PLACEHOLDER, 'Melody Garden – Coming Soon');
  });

  it('3. INSTRUCTIONS opens instructions view with all 5 required items and BACK returns to "menu"', () => {
    const game = initializeGame();

    openInstructions(game.state);
    assert.equal(game.state.status, 'instructions');
    assert.deepEqual(INSTRUCTIONS_ITEMS, [
      'Catch musical notes in the correct sequence.',
      'Avoid incorrect notes.',
      'Earn points for correct catches.',
      'Complete all five musical worlds.',
      'Use keyboard controls during future gameplay.',
    ]);

    returnToMenu(game.state);
    assert.equal(game.state.status, 'menu');
  });

  it('4. SOUND toggle switches soundEnabled between true and false', () => {
    const game = initializeGame();
    assert.equal(game.state.soundEnabled, true);

    toggleSound(game.state);
    assert.equal(game.state.soundEnabled, false);

    toggleSound(game.state);
    assert.equal(game.state.soundEnabled, true);
  });
});

describe('NOTE CATCHER - Phase 3 Player and Catcher Design', () => {
  it('1. initializes player at centered bottom position inside the canvas', () => {
    const state = createInitialState();
    const expectedX = (STAGE_WIDTH - DEFAULT_PLAYER_WIDTH) / 2;
    const expectedY = STAGE_HEIGHT - DEFAULT_PLAYER_HEIGHT - 24;

    assert.equal(state.player.x, expectedX);
    assert.equal(state.player.y, expectedY);
    assert.equal(state.player.direction, 'idle');
  });

  it('2. initializes player and catcher dimensions correctly', () => {
    const state = createInitialState();

    assert.equal(state.player.width, DEFAULT_PLAYER_WIDTH);
    assert.equal(state.player.height, DEFAULT_PLAYER_HEIGHT);
    assert.equal(state.player.catcher.width, DEFAULT_CATCHER_WIDTH);
    assert.equal(state.player.catcher.height, DEFAULT_CATCHER_HEIGHT);
  });

  it('3. initializes player movement speed correctly', () => {
    const state = createInitialState();

    assert.equal(state.player.speed, DEFAULT_PLAYER_SPEED);
    assert.ok(state.player.speed > 0);
  });

  it('4. moving left decreases player x position during playing state', () => {
    const game = initializeGame();
    startGame(game.state);
    const startX = game.state.player.x;

    updatePlayerMovement(game.state, { left: true, right: false }, 0.1);

    assert.ok(game.state.player.x < startX);
    assert.equal(game.state.player.direction, 'left');
    assert.equal(game.state.player.facing, 'left');
  });

  it('5. moving right increases player x position during playing state', () => {
    const game = initializeGame();
    startGame(game.state);
    const startX = game.state.player.x;

    updatePlayerMovement(game.state, { left: false, right: true }, 0.1);

    assert.ok(game.state.player.x > startX);
    assert.equal(game.state.player.direction, 'right');
    assert.equal(game.state.player.facing, 'right');
  });

  it('6. player cannot move beyond the left canvas boundary', () => {
    const game = initializeGame();
    startGame(game.state);
    game.state.player.x = 10;

    updatePlayerMovement(game.state, { left: true, right: false }, 1);

    assert.equal(game.state.player.x, 0);
  });

  it('7. player cannot move beyond the right canvas boundary', () => {
    const game = initializeGame();
    startGame(game.state);
    const maxX = STAGE_WIDTH - game.state.player.width;
    game.state.player.x = maxX - 10;

    updatePlayerMovement(game.state, { left: false, right: true }, 1);

    assert.equal(game.state.player.x, maxX);
  });

  it('8. catcher position follows the player horizontally and vertically', () => {
    const game = initializeGame();
    startGame(game.state);
    const initialCatcherX = game.state.player.catcher.x;

    updatePlayerMovement(game.state, { left: false, right: true }, 0.1);

    const expectedCatcherX =
      game.state.player.x +
      (game.state.player.width - game.state.player.catcher.width) / 2;
    const expectedCatcherY =
      game.state.player.y +
      game.state.player.height -
      game.state.player.catcher.height -
      2;

    assert.ok(game.state.player.catcher.x > initialCatcherX);
    assert.equal(game.state.player.catcher.x, expectedCatcherX);
    assert.equal(game.state.player.catcher.y, expectedCatcherY);
  });

  it('9. player movement is disabled outside the playing state', () => {
    const game = initializeGame();
    const initialX = game.state.player.x;

    // Menu state
    updatePlayerMovement(game.state, { left: true, right: false }, 0.25);
    assert.equal(game.state.player.x, initialX);

    // Instructions state
    openInstructions(game.state);
    updatePlayerMovement(game.state, { left: false, right: true }, 0.25);
    assert.equal(game.state.player.x, initialX);

    // Paused / game-over states
    game.state.status = 'paused';
    updatePlayerMovement(game.state, { left: true, right: false }, 0.25);
    assert.equal(game.state.player.x, initialX);

    game.state.status = 'gameover';
    updatePlayerMovement(game.state, { left: false, right: true }, 0.25);
    assert.equal(game.state.player.x, initialX);
  });
});

describe('NOTE CATCHER - Phase 4 Core Note-Catching System', () => {
  it('1. creates a musical note with position, dimensions, speed, and type', () => {
    const note = createNote({ type: 'normal', x: 120, y: 0 });

    assert.equal(note.type, 'normal');
    assert.equal(note.x, 120);
    assert.equal(note.y, 0);
    assert.ok(note.width > 0);
    assert.ok(note.height > 0);
    assert.ok(note.speed > 0);
    assert.equal(note.collected, false);
  });

  it('2. defines Normal note properties (+10 points)', () => {
    const note = createNote({ type: 'normal' });

    assert.equal(note.type, 'normal');
    assert.equal(note.points, NOTE_CONFIGS.normal.points);
    assert.equal(note.points, 10);
  });

  it('3. defines Golden note properties (+25 points)', () => {
    const note = createNote({ type: 'golden' });

    assert.equal(note.type, 'golden');
    assert.equal(note.points, NOTE_CONFIGS.golden.points);
    assert.equal(note.points, 25);
  });

  it('4. defines Red note properties (-5 points)', () => {
    const note = createNote({ type: 'red' });

    assert.equal(note.type, 'red');
    assert.equal(note.points, NOTE_CONFIGS.red.points);
    assert.equal(note.points, -5);
  });

  it('5. moves notes vertically downward based on speed and delta time', () => {
    const game = initializeGame();
    startGame(game.state);
    const note = spawnNote(game.state, { type: 'normal', x: 100, y: 0 });
    const startY = note.y;

    updateNotes(game.state, 0.5);

    assert.equal(note.y, startY + note.speed * 0.5);
  });

  it('6. spawns notes inside horizontal Canvas boundaries', () => {
    const minNote = createNote({ type: 'normal', randomFn: () => 0 });
    const maxNote = createNote({ type: 'golden', randomFn: () => 0.999999 });

    assert.equal(minNote.x, 0);
    assert.ok(maxNote.x >= 0);
    assert.ok(maxNote.x + maxNote.width <= STAGE_WIDTH);
  });

  it('7. detects rectangular collision between catcher and note', () => {
    const catcher = { x: 400, y: 490, width: 78, height: 24 };
    const overlappingNote = { x: 420, y: 470, width: 34, height: 38 };
    const distantNote = { x: 100, y: 100, width: 34, height: 38 };

    assert.equal(checkRectCollision(catcher, overlappingNote), true);
    assert.equal(checkRectCollision(catcher, distantNote), false);
  });

  it('8. collects note on catcher collision and removes it from activeNotes', () => {
    const game = initializeGame();
    startGame(game.state);
    const catcher = game.state.player.catcher;

    spawnNote(game.state, {
      type: 'normal',
      x: catcher.x + 10,
      y: catcher.y - 10,
    });
    assert.equal(game.state.activeNotes.length, 1);

    updateNotes(game.state, 0.05);

    assert.equal(game.state.activeNotes.length, 0);
    assert.equal(game.state.caughtNotes, 1);
  });

  it('9. updates score correctly for Normal (+10), Golden (+25), and Red (-5) notes', () => {
    const game = initializeGame();
    startGame(game.state);
    const catcher = game.state.player.catcher;

    spawnNote(game.state, { type: 'normal', x: catcher.x, y: catcher.y });
    updateNotes(game.state, 0.016);
    assert.equal(game.state.score, 10);

    spawnNote(game.state, { type: 'golden', x: catcher.x, y: catcher.y });
    updateNotes(game.state, 0.016);
    assert.equal(game.state.score, 35);

    spawnNote(game.state, { type: 'red', x: catcher.x, y: catcher.y });
    updateNotes(game.state, 0.016);
    assert.equal(game.state.score, 30);
  });

  it('10. tracks missed collectible notes that fall below the catcher/Canvas', () => {
    const game = initializeGame();
    startGame(game.state);

    // Move player away so the note falls straight past the bottom
    game.state.player.x = 0;
    spawnNote(game.state, {
      type: 'normal',
      x: 500,
      y: STAGE_HEIGHT - 5,
    });

    updateNotes(game.state, 0.2);

    assert.equal(game.state.missedNotes, 1);
    assert.equal(game.state.activeNotes.length, 0);
  });

  it('11. prevents duplicate collection of the same note', () => {
    const game = initializeGame();
    startGame(game.state);
    const note = spawnNote(game.state, { type: 'golden', x: 200, y: 100 });

    const firstCollect = collectNote(game.state, note);
    const secondCollect = collectNote(game.state, note);

    assert.equal(firstCollect, true);
    assert.equal(secondCollect, false);
    assert.equal(game.state.score, 25);
    assert.equal(game.state.caughtNotes, 1);
  });

  it('12. removes notes that fall outside the Canvas', () => {
    const game = initializeGame();
    startGame(game.state);

    spawnNote(game.state, { type: 'red', x: 600, y: STAGE_HEIGHT - 2 });
    spawnNote(game.state, { type: 'normal', x: 650, y: 50 });

    updateNotes(game.state, 0.2);

    assert.equal(game.state.activeNotes.length, 1);
    assert.equal(game.state.activeNotes[0].x, 650);
  });
});

describe('NOTE CATCHER - Phase 5 Level 1: Melody Garden', () => {
  it('1. initializes Level 1 state with Round 1, timer, and target sequence', () => {
    const game = initializeGame();
    startLevel1(game.state);

    assert.equal(game.state.currentLevel, 1);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentRound, 1);
    assert.equal(game.state.sequenceProgress, 0);
    assert.equal(game.state.correctCatches, 0);
    assert.equal(game.state.incorrectCatches, 0);
    assert.equal(game.state.levelTimer, LEVEL1_TIME_LIMIT);
    assert.equal(game.state.targetSequence.length, ROUND_CONFIGS[0].sequenceLength);
  });

  it('2. generates musical sequences using valid C-B pitches', () => {
    const sequence = generateSequence(5);

    assert.equal(sequence.length, 5);
    for (const pitch of sequence) {
      assert.ok(MUSICAL_PITCHES.includes(pitch));
    }
  });

  it('3. validates sequence catches accurately and resets on mismatch', () => {
    const seq = ['C', 'E', 'G'];

    const match = validateNoteSequenceCatch(seq, 0, 'C');
    assert.deepEqual(match, {
      isValid: true,
      expectedPitch: 'C',
      nextProgress: 1,
      roundCompleted: false,
    });

    const mismatch = validateNoteSequenceCatch(seq, 1, 'D');
    assert.deepEqual(mismatch, {
      isValid: false,
      expectedPitch: 'E',
      nextProgress: 0,
      roundCompleted: false,
    });
  });

  it('4. advances sequence progress and awards points on correct note collection', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.targetSequence = ['C', 'E', 'G'];
    game.state.sequenceProgress = 0;

    const catcher = game.state.player.catcher;
    spawnLevel1Note(game.state, {
      pitch: 'C',
      type: 'normal',
      x: catcher.x + 5,
      y: catcher.y,
    });

    updateLevel1(game.state, 0.016);

    assert.equal(game.state.correctCatches, 1);
    assert.equal(game.state.sequenceProgress, 1);
    assert.equal(game.state.score, 10);
  });

  it('5. resets sequence progress and tracks mistake on incorrect note collection', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.targetSequence = ['C', 'E', 'G'];
    game.state.sequenceProgress = 2;
    game.state.score = 20;

    const catcher = game.state.player.catcher;
    spawnLevel1Note(game.state, {
      pitch: 'F',
      type: 'normal',
      x: catcher.x + 5,
      y: catcher.y,
    });

    updateLevel1(game.state, 0.016);

    assert.equal(game.state.incorrectCatches, 1);
    assert.equal(game.state.sequenceProgress, 0);
    assert.equal(game.state.score, 15);
  });

  it('6. tracks sequence progress step by step within a round', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.targetSequence = ['C', 'E', 'G'];
    const catcher = game.state.player.catcher;

    spawnLevel1Note(game.state, { pitch: 'C', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);
    assert.equal(game.state.sequenceProgress, 1);

    spawnLevel1Note(game.state, { pitch: 'E', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);
    assert.equal(game.state.sequenceProgress, 2);
  });

  it('7. completes a round, awards bonus points, and advances to the next round', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.targetSequence = ['C', 'E', 'G'];
    game.state.sequenceProgress = 2;
    const catcher = game.state.player.catcher;

    spawnLevel1Note(game.state, { pitch: 'G', type: 'normal', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);

    assert.equal(game.state.currentRound, 2);
    assert.equal(game.state.sequenceProgress, 0);
    assert.equal(game.state.score, 10 + ROUND_CONFIGS[0].completionBonus);
    assert.equal(game.state.targetSequence.length, ROUND_CONFIGS[1].sequenceLength);
  });

  it('8. increases sequence length, speed, and spawn frequency across rounds', () => {
    const [r1, r2, r3] = ROUND_CONFIGS;

    assert.ok(r2.sequenceLength > r1.sequenceLength);
    assert.ok(r3.sequenceLength > r2.sequenceLength);
    assert.ok(r2.noteSpeed > r1.noteSpeed);
    assert.ok(r3.noteSpeed > r2.noteSpeed);
    assert.ok(r2.spawnInterval < r1.spawnInterval);
    assert.ok(r3.spawnInterval < r2.spawnInterval);
  });

  it('9. integrates scoring with normal (+10), golden (+25), and round bonus points', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.targetSequence = ['C', 'E', 'G'];
    const catcher = game.state.player.catcher;

    spawnLevel1Note(game.state, { pitch: 'C', type: 'normal', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);
    assert.equal(game.state.score, 10);

    spawnLevel1Note(game.state, { pitch: 'E', type: 'golden', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);
    assert.equal(game.state.score, 35);
  });

  it('10. calculates accuracy and star rating properly', () => {
    assert.equal(calculateAccuracy(0, 0, 0), 100);
    assert.equal(calculateAccuracy(8, 1, 1), 80);
    assert.equal(calculateStars(95), 3);
    assert.equal(calculateStars(75), 2);
    assert.equal(calculateStars(50), 1);
  });

  it('11. completes Level 1 after finishing Round 3 and records completion', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.currentRound = 3;
    game.state.targetSequence = ['A', 'B', 'C', 'D', 'E'];
    game.state.sequenceProgress = 4;
    game.state.correctCatches = 11;
    game.state.score = 120;
    const catcher = game.state.player.catcher;

    spawnLevel1Note(game.state, { pitch: 'E', type: 'normal', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);

    assert.equal(game.state.status, 'level-complete');
    assert.ok(game.state.levelsCompleted.includes(1));
    assert.ok(game.state.stars >= 1 && game.state.stars <= 3);
    assert.ok(game.state.score >= 120 + ROUND_CONFIGS[2].completionBonus);
  });

  it('12. fails Level 1 when timer expires or allowed mistakes are exceeded', () => {
    const timerGame = initializeGame();
    startLevel1(timerGame.state);
    timerGame.state.levelTimer = 0.05;

    updateLevel1(timerGame.state, 0.1);
    assert.equal(timerGame.state.status, 'level-failed');

    const mistakeGame = initializeGame();
    startLevel1(mistakeGame.state);
    mistakeGame.state.incorrectCatches = mistakeGame.state.maxMistakes - 1;
    mistakeGame.state.targetSequence = ['C', 'E', 'G'];
    const catcher = mistakeGame.state.player.catcher;

    spawnLevel1Note(mistakeGame.state, {
      pitch: 'B',
      type: 'normal',
      x: catcher.x,
      y: catcher.y,
    });
    updateLevel1(mistakeGame.state, 0.016);

    assert.equal(mistakeGame.state.status, 'level-failed');
  });

  it('13. resets Level 1 cleanly when retrying after failure or completion', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.status = 'level-failed';
    game.state.currentRound = 2;
    game.state.score = 55;
    game.state.incorrectCatches = 5;
    game.state.levelTimer = 0;

    retryLevel1(game.state);

    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentLevel, 1);
    assert.equal(game.state.currentRound, 1);
    assert.equal(game.state.score, 0);
    assert.equal(game.state.incorrectCatches, 0);
    assert.equal(game.state.sequenceProgress, 0);
    assert.equal(game.state.levelTimer, LEVEL1_TIME_LIMIT);
    assert.equal(game.state.activeNotes.length, 0);
  });
});

describe('NOTE CATCHER - Phase 6 Level 2: Neon Beat City', () => {
  it('1. initializes Level 2 state with four lanes, timer, and Round 1 progress', () => {
    const game = initializeGame();
    startLevel2(game.state);

    assert.equal(game.state.currentLevel, 2);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentRound, 1);
    assert.equal(game.state.totalLanes, 4);
    assert.equal(game.state.laneProgress, 0);
    assert.equal(game.state.requiredNotes, LEVEL2_ROUND_CONFIGS[0].requiredNotes);
    assert.equal(game.state.levelTimer, LEVEL2_TIME_LIMIT);
    assert.equal(game.state.activeNotes.length, 0);
  });

  it('2. defines four distinct lanes with unique colours and labels', () => {
    assert.equal(LANE_CONFIGS.length, 4);
    const colors = new Set(LANE_CONFIGS.map((lane) => lane.color));
    assert.equal(colors.size, 4);
  });

  it('3. calculates symmetrical lane center positions inside the canvas', () => {
    const positions = calculateLanePositions(STAGE_WIDTH, 4);

    assert.equal(positions.length, 4);
    assert.ok(positions[0] > 0);
    assert.ok(positions[0] < positions[1]);
    assert.ok(positions[1] < positions[2]);
    assert.ok(positions[2] < positions[3]);
    assert.ok(positions[3] < STAGE_WIDTH);
  });

  it('4. switches to the previous lane when moving left', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.activeLane = 2;

    const newLane = switchLane(game.state, -1);

    assert.equal(newLane, 1);
    assert.equal(game.state.activeLane, 1);
  });

  it('5. switches to the next lane when moving right', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.activeLane = 1;

    const newLane = switchLane(game.state, 1);

    assert.equal(newLane, 2);
    assert.equal(game.state.activeLane, 2);
  });

  it('6. prevents switching beyond the first (0) and fourth (3) lanes', () => {
    const game = initializeGame();
    startLevel2(game.state);

    game.state.activeLane = 0;
    assert.equal(switchLane(game.state, -1), 0);

    game.state.activeLane = 3;
    assert.equal(switchLane(game.state, 1), 3);
  });

  it('7. spawns notes inside a valid lane within Canvas boundaries', () => {
    const game = initializeGame();
    startLevel2(game.state);

    const note = spawnLevel2Note(game.state, { lane: 2, type: 'normal' });

    assert.equal(note.lane, 2);
    assert.ok(note.x >= 0);
    assert.ok(note.x + note.width <= STAGE_WIDTH);
    assert.equal(
      note.x + note.width / 2,
      game.state.lanePositions[2]
    );
  });

  it('8. collects a note in the active lane and advances laneProgress', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.activeLane = 1;
    updateLevel2(game.state, 0.25);

    const catcher = game.state.player.catcher;
    spawnLevel2Note(game.state, {
      lane: 1,
      type: 'normal',
      y: catcher.y,
    });

    updateLevel2(game.state, 0.016);

    assert.equal(game.state.caughtNotes, 1);
    assert.equal(game.state.laneProgress, 1);
    assert.equal(game.state.activeNotes.length, 0);
  });

  it('9. ignores collectible notes in other lanes and penalizes Red notes in active lane', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.activeLane = 0;
    updateLevel2(game.state, 0.25);
    const catcher = game.state.player.catcher;

    // Collectible note in lane 3 should NOT be caught by lane 0 catcher
    spawnLevel2Note(game.state, { lane: 3, type: 'normal', y: catcher.y });
    updateLevel2(game.state, 0.016);
    assert.equal(game.state.caughtNotes, 0);
    assert.equal(game.state.activeNotes.length, 1);

    // Red note in active lane 0 triggers penalty
    game.state.score = 20;
    spawnLevel2Note(game.state, { lane: 0, type: 'red', y: catcher.y });
    updateLevel2(game.state, 0.016);
    assert.equal(game.state.incorrectCatches, 1);
    assert.equal(game.state.score, 15);
  });

  it('10. integrates scoring for Normal (+10), Golden (+25), and Red (-5) notes', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.activeLane = 1;
    updateLevel2(game.state, 0.25);
    const catcher = game.state.player.catcher;

    spawnLevel2Note(game.state, { lane: 1, type: 'normal', y: catcher.y });
    updateLevel2(game.state, 0.016);
    assert.equal(game.state.score, 10);

    spawnLevel2Note(game.state, { lane: 1, type: 'golden', y: catcher.y });
    updateLevel2(game.state, 0.016);
    assert.equal(game.state.score, 35);

    spawnLevel2Note(game.state, { lane: 1, type: 'red', y: catcher.y });
    updateLevel2(game.state, 0.016);
    assert.equal(game.state.score, 30);
  });

  it('11. advances rounds and increases difficulty across Rounds 1-3', () => {
    const [r1, r2, r3] = LEVEL2_ROUND_CONFIGS;
    assert.ok(r2.noteSpeed > r1.noteSpeed);
    assert.ok(r3.noteSpeed > r2.noteSpeed);
    assert.ok(r2.requiredNotes > r1.requiredNotes);
    assert.ok(r3.requiredNotes > r2.requiredNotes);

    const game = initializeGame();
    startLevel2(game.state);
    game.state.activeLane = 1;
    updateLevel2(game.state, 0.25);
    game.state.laneProgress = game.state.requiredNotes - 1;
    const catcher = game.state.player.catcher;

    spawnLevel2Note(game.state, { lane: 1, type: 'normal', y: catcher.y });
    updateLevel2(game.state, 0.016);

    assert.equal(game.state.currentRound, 2);
    assert.equal(game.state.laneProgress, 0);
    assert.equal(game.state.requiredNotes, r2.requiredNotes);
    assert.equal(game.state.score, 10 + r1.completionBonus);
  });

  it('12. completes Level 2 after Round 3, records level 2, and provides Level 3 placeholder', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.currentRound = 3;
    game.state.requiredNotes = LEVEL2_ROUND_CONFIGS[2].requiredNotes;
    game.state.laneProgress = game.state.requiredNotes - 1;
    game.state.correctCatches = 23;
    game.state.score = 180;
    game.state.activeLane = 1;
    updateLevel2(game.state, 0.25);
    const catcher = game.state.player.catcher;

    spawnLevel2Note(game.state, { lane: 1, type: 'normal', y: catcher.y });
    updateLevel2(game.state, 0.016);

    assert.equal(game.state.status, 'level-complete');
    assert.ok(game.state.levelsCompleted.includes(2));
    assert.ok(game.state.stars >= 1 && game.state.stars <= 3);

    openNextLevelPlaceholder(game.state);
    assert.equal(game.state.status, 'level3-placeholder');
    assert.equal(LEVEL_THREE_PLACEHOLDER, 'Echo Forest – Coming Soon');
  });

  it('13. fails Level 2 when timer expires or allowed mistakes are exceeded', () => {
    const timerGame = initializeGame();
    startLevel2(timerGame.state);
    timerGame.state.levelTimer = 0.05;
    updateLevel2(timerGame.state, 0.1);
    assert.equal(timerGame.state.status, 'level-failed');

    const mistakeGame = initializeGame();
    startLevel2(mistakeGame.state);
    mistakeGame.state.activeLane = 1;
    updateLevel2(mistakeGame.state, 0.25);
    mistakeGame.state.incorrectCatches = mistakeGame.state.maxMistakes - 1;
    const catcher = mistakeGame.state.player.catcher;

    spawnLevel2Note(mistakeGame.state, { lane: 1, type: 'red', y: catcher.y });
    updateLevel2(mistakeGame.state, 0.016);
    assert.equal(mistakeGame.state.status, 'level-failed');
  });

  it('14. resets Level 2 cleanly on retry', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.status = 'level-failed';
    game.state.currentRound = 3;
    game.state.score = 95;
    game.state.laneProgress = 4;
    game.state.incorrectCatches = 5;
    game.state.levelTimer = 0;

    retryLevel2(game.state);

    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentLevel, 2);
    assert.equal(game.state.currentRound, 1);
    assert.equal(game.state.score, 0);
    assert.equal(game.state.laneProgress, 0);
    assert.equal(game.state.incorrectCatches, 0);
    assert.equal(game.state.levelTimer, LEVEL2_TIME_LIMIT);
    assert.equal(game.state.activeNotes.length, 0);
  });
});

describe('NOTE CATCHER - Phase 7 Level 3: Echo Forest', () => {
  it('1. initializes Level 3 with Round 1, preview active, and timer', () => {
    const game = initializeGame();
    startLevel3(game.state);

    assert.equal(game.state.currentLevel, 3);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.memoryRound, 1);
    assert.equal(game.state.memoryPreviewActive, true);
    assert.equal(game.state.memoryInputActive, false);
    assert.equal(game.state.memoryProgress, 0);
    assert.equal(game.state.correctSelections, 0);
    assert.equal(game.state.incorrectSelections, 0);
    assert.equal(game.state.levelTimer, LEVEL3_TIME_LIMIT);
    assert.deepEqual(game.state.playerSequence, []);
  });

  it('2. generates a valid C-B memory sequence for the round', () => {
    const game = initializeGame();
    startLevel3(game.state);

    assert.equal(
      game.state.memorySequence.length,
      LEVEL3_ROUND_CONFIGS[0].sequenceLength
    );
    for (const pitch of game.state.memorySequence) {
      assert.ok(MUSICAL_PITCHES.includes(pitch));
    }
  });

  it('3. highlights sequence notes one by one during preview state', () => {
    const game = initializeGame();
    startLevel3(game.state);

    assert.equal(game.state.memoryPreviewActive, true);
    assert.equal(game.state.previewStepIndex, 0);

    updateLevel3(game.state, game.state.previewDuration + 0.05);
    assert.equal(game.state.memoryPreviewActive, true);
    assert.equal(game.state.previewStepIndex, 1);
  });

  it('4. hides preview and enables player input once preview completes', () => {
    const game = initializeGame();
    startLevel3(game.state);
    const totalPreview =
      game.state.memorySequence.length * game.state.previewDuration + 0.05;

    updateLevel3(game.state, totalPreview);

    assert.equal(game.state.memoryPreviewActive, false);
    assert.equal(game.state.memoryInputActive, true);
    assert.equal(game.state.previewStepIndex, -1);
  });

  it('5. accepts correct sequence input, updates progress, and awards points', () => {
    const game = initializeGame();
    startLevel3(game.state);
    game.state.memorySequence = ['C', 'E', 'G'];
    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;

    const result = submitMemoryNote(game.state, 'C');

    assert.equal(result.matched, true);
    assert.equal(game.state.memoryProgress, 1);
    assert.equal(game.state.correctSelections, 1);
    assert.deepEqual(game.state.playerSequence, ['C']);
    assert.equal(game.state.score, LEVEL3_ROUND_CONFIGS[0].pointsPerNote);
  });

  it('6. rejects incorrect sequence input, resets round progress, and applies penalty', () => {
    const game = initializeGame();
    startLevel3(game.state);
    game.state.memorySequence = ['C', 'E', 'G'];
    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;
    game.state.score = 20;

    submitMemoryNote(game.state, 'C');
    const badResult = submitMemoryNote(game.state, 'A');

    assert.equal(badResult.matched, false);
    assert.equal(game.state.incorrectSelections, 1);
    assert.equal(game.state.memoryProgress, 0);
    assert.deepEqual(game.state.playerSequence, []);
    assert.equal(
      game.state.score,
      20 + LEVEL3_ROUND_CONFIGS[0].pointsPerNote - 5
    );
  });

  it('7. ignores input while memory preview is still active', () => {
    const game = initializeGame();
    startLevel3(game.state);
    const firstPitch = game.state.memorySequence[0];

    const result = submitMemoryNote(game.state, firstPitch);

    assert.equal(result.matched, false);
    assert.equal(game.state.memoryProgress, 0);
    assert.equal(game.state.score, 0);
  });

  it('8. progresses through all three rounds with increasing sequence length and shorter preview', () => {
    const [r1, r2, r3] = LEVEL3_ROUND_CONFIGS;
    assert.ok(r2.sequenceLength > r1.sequenceLength);
    assert.ok(r3.sequenceLength > r2.sequenceLength);
    assert.ok(r2.previewDuration < r1.previewDuration);
    assert.ok(r3.previewDuration < r2.previewDuration);

    const game = initializeGame();
    startLevel3(game.state);
    game.state.memorySequence = ['C', 'E', 'G'];
    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;

    submitMemoryNote(game.state, 'C');
    submitMemoryNote(game.state, 'E');
    const roundDone = submitMemoryNote(game.state, 'G');

    assert.equal(roundDone.completedRound, true);
    assert.equal(
      game.state.score,
      r1.pointsPerNote * 3 + r1.completionBonus
    );
    assert.ok(game.state.roundTransitionTimer > 0);

    // Advance past transition pause to start Round 2
    updateLevel3(game.state, game.state.roundTransitionTimer + 0.05);
    assert.equal(game.state.memoryRound, 2);
    assert.equal(game.state.memoryPreviewActive, true);
    assert.equal(game.state.memorySequence.length, r2.sequenceLength);
  });

  it('9. completes Level 3 after Round 3 and provides Level 4 Cosmic Rhythm placeholder', () => {
    const game = initializeGame();
    startLevel3(game.state);
    game.state.memoryRound = 3;
    game.state.currentRound = 3;
    game.state.memorySequence = ['C', 'D', 'E', 'F', 'G'];
    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;
    game.state.score = 150;

    for (const pitch of game.state.memorySequence) {
      submitMemoryNote(game.state, pitch);
    }

    assert.equal(game.state.status, 'level-complete');
    assert.ok(game.state.levelsCompleted.includes(3));
    assert.ok(game.state.stars >= 1 && game.state.stars <= 3);

    openNextLevelPlaceholder(game.state);
    assert.equal(game.state.status, 'level4-placeholder');
    assert.equal(LEVEL_FOUR_PLACEHOLDER, 'Cosmic Rhythm – Coming Soon');

    game.state.status = 'level-complete';
    advanceFromCompletedLevel(game.state);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentLevel, 4);
  });

  it('10. fails Level 3 on max mistakes or timer expiration and resets cleanly on retry', () => {
    const game = initializeGame();
    startLevel3(game.state);
    game.state.memorySequence = ['C', 'E', 'G'];
    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;
    game.state.incorrectSelections = game.state.maxMistakes - 1;

    submitMemoryNote(game.state, 'B');
    assert.equal(game.state.status, 'level-failed');

    retryLevel3(game.state);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentLevel, 3);
    assert.equal(game.state.memoryRound, 1);
    assert.equal(game.state.score, 0);
    assert.equal(game.state.incorrectSelections, 0);
    assert.equal(game.state.memoryPreviewActive, true);
    assert.equal(game.state.levelTimer, LEVEL3_TIME_LIMIT);
  });
});

describe('NOTE CATCHER - Phase 8 Level 4: Cosmic Rhythm', () => {
  it('1. initializes Level 4 state with cosmic paths, obstacles, gravity normal, and timer', () => {
    const game = initializeGame();
    startLevel4(game.state);

    assert.equal(game.state.currentLevel, 4);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentRound, 1);
    assert.equal(game.state.gravityDirection, 'normal');
    assert.equal(game.state.gravityShiftActive, false);
    assert.equal(game.state.collectedNotes, 0);
    assert.equal(game.state.requiredNotes, LEVEL4_ROUND_CONFIGS[0].requiredNotes);
    assert.equal(game.state.levelTimer, LEVEL4_TIME_LIMIT);
    assert.ok(game.state.cosmicPaths.length >= 4);
    assert.ok(game.state.movingObstacles.length >= 1);
  });

  it('2. creates and updates cosmic environment with stars, nebulae, planets, and galaxies', () => {
    const env = createCosmicEnvironment();
    const initialPlanetX = env.planets[0].x;

    assert.ok(env.stars.length > 0);
    assert.ok(env.nebulae.length > 0);
    assert.ok(env.planets.length > 0);
    assert.ok(env.galaxies.length > 0);

    updateCosmicEnvironment(env, 1.0);
    assert.notEqual(env.planets[0].x, initialPlanetX);
  });

  it('3. creates multiple curved paths supporting left-to-right and right-to-left curves', () => {
    const paths = createCosmicPaths();
    const directions = new Set(paths.map((path) => path.flow));

    assert.ok(paths.length >= 4);
    assert.ok(directions.has('left-to-right'));
    assert.ok(directions.has('right-to-left'));
  });

  it('4. calculates cubic Bezier curve positions accurately at t=0, t=0.5, and t=1', () => {
    const p0 = { x: 100, y: 50 };
    const p1 = { x: 300, y: 150 };
    const p2 = { x: 200, y: 350 };
    const p3 = { x: 400, y: 500 };

    const start = evaluateCubicBezier(p0, p1, p2, p3, 0);
    const mid = evaluateCubicBezier(p0, p1, p2, p3, 0.5);
    const end = evaluateCubicBezier(p0, p1, p2, p3, 1);

    assert.deepEqual(start, p0);
    assert.deepEqual(end, p3);
    assert.ok(mid.x > 100 && mid.x < 400);
    assert.ok(mid.y > 50 && mid.y < 500);
  });

  it('5. moves spawned notes smoothly along their assigned curved cosmic paths', () => {
    const game = initializeGame();
    startLevel4(game.state);
    const note = spawnLevel4Note(game.state, { pathIndex: 0, type: 'normal' });
    const startX = note.x;
    const startY = note.y;

    updateLevel4(game.state, { left: false, right: false }, 0.4);

    assert.notEqual(note.x, startX);
    assert.ok(note.y > startY);
    assert.ok(note.x >= 0 && note.x + note.width <= STAGE_WIDTH);
  });

  it('6. updates note pathProgress and global state pathProgress during flight', () => {
    const game = initializeGame();
    startLevel4(game.state);
    const note = spawnLevel4Note(game.state, { pathIndex: 1, type: 'normal' });

    updateLevel4(game.state, { left: false, right: false }, 0.5);

    assert.ok(note.pathProgress > 0);
    assert.equal(game.state.activeCosmicPath, 1);
    assert.equal(game.state.pathProgress, note.pathProgress);
  });

  it('7. reverses note curve movement direction smoothly when gravity shift is active', () => {
    const game = initializeGame();
    startLevel4(game.state);
    const note = spawnLevel4Note(game.state, { pathIndex: 0, type: 'normal' });
    updateLevel4(game.state, { left: false, right: false }, 1.6);
    const progressBeforeShift = note.pathProgress;

    activateGravityShift(game.state);
    updateLevel4(game.state, { left: false, right: false }, 0.3);

    assert.ok(note.pathProgress < progressBeforeShift);
    assert.equal(note.curveDirection < 0, true);
  });

  it('8. activates gravity shift and changes gravityDirection to reversed', () => {
    const game = initializeGame();
    startLevel4(game.state);

    activateGravityShift(game.state);

    assert.equal(game.state.gravityShiftActive, true);
    assert.equal(game.state.gravityDirection, 'reversed');
    assert.equal(game.state.gravityShiftTimer, GRAVITY_SHIFT_DURATION);
  });

  it('9. counts down gravityShiftTimer during gameplay updates', () => {
    const game = initializeGame();
    startLevel4(game.state);
    activateGravityShift(game.state);
    const startTimer = game.state.gravityShiftTimer;

    updateLevel4(game.state, { left: false, right: false }, 1.0);

    assert.ok(game.state.gravityShiftTimer < startTimer);
    assert.equal(game.state.gravityShiftActive, true);
  });

  it('10. deactivates gravity shift automatically when gravityShiftTimer expires', () => {
    const game = initializeGame();
    startLevel4(game.state);
    activateGravityShift(game.state);
    game.state.gravityShiftTimer = 0.2;

    updateLevel4(game.state, { left: false, right: false }, 0.3);

    assert.equal(game.state.gravityShiftActive, false);
    assert.equal(game.state.gravityDirection, 'normal');
    assert.equal(game.state.gravityShiftTimer, 0);

    deactivateGravityShift(game.state);
    assert.equal(game.state.gravityDirection, 'normal');
  });

  it('11. generates moving obstacles tailored to each round', () => {
    const r1Obs = createCosmicObstacles(1);
    const r2Obs = createCosmicObstacles(2);
    const r3Obs = createCosmicObstacles(3);

    assert.ok(r1Obs.length >= 1);
    assert.ok(r2Obs.length > r1Obs.length);
    assert.ok(r3Obs.length >= r2Obs.length);
  });

  it('12. keeps moving obstacles inside their defined horizontal and vertical boundaries', () => {
    const game = initializeGame();
    startLevel4(game.state);
    game.state.currentRound = 2;
    game.state.movingObstacles = createCosmicObstacles(2);

    for (let i = 0; i < 40; i += 1) {
      updateLevel4(game.state, { left: false, right: false }, 0.25);
      for (const obs of game.state.movingObstacles) {
        assert.ok(obs.x >= obs.minX && obs.x <= obs.maxX);
        assert.ok(obs.y >= obs.minY && obs.y <= obs.maxY);
      }
    }
  });

  it('13. detects player-obstacle collision and applies mistake penalty with cooldown', () => {
    const game = initializeGame();
    startLevel4(game.state);
    game.state.score = 30;
    const obs = game.state.movingObstacles[0];
    obs.x = game.state.player.x + 10;
    obs.y = game.state.player.y + 10;
    obs.vx = 0;
    obs.vy = 0;

    updateLevel4(game.state, { left: false, right: false }, 0.016);

    assert.equal(game.state.incorrectCatches, 1);
    assert.equal(game.state.score, 25);
    assert.ok(game.state.playerInvulnTimer > 0);
  });

  it('14. collects curved notes when touching the catcher basket and updates collectedNotes', () => {
    const game = initializeGame();
    startLevel4(game.state);
    const catcher = game.state.player.catcher;
    const note = spawnLevel4Note(game.state, { pathIndex: 0, type: 'normal' });
    note.pathProgress = 0.99;
    note.x = catcher.x + 5;
    note.y = catcher.y;
    note.curveSpeed = 0;

    // Position note cleanly inside catcher
    note.manualOverride = true;
    updateLevel4(game.state, { left: false, right: false }, 0.016);

    assert.equal(game.state.collectedNotes, 1);
    assert.equal(game.state.caughtNotes, 1);
    assert.equal(game.state.activeNotes.length, 0);
  });

  it('15. integrates scoring for Normal (+10), Golden (+25), and Red (-5) cosmic notes', () => {
    const game = initializeGame();
    startLevel4(game.state);
    const catcher = game.state.player.catcher;

    for (const [type, expectedScore] of [
      ['normal', 10],
      ['golden', 35],
      ['red', 30],
    ]) {
      const note = spawnLevel4Note(game.state, { pathIndex: 0, type });
      note.manualOverride = true;
      note.x = catcher.x + 5;
      note.y = catcher.y;
      updateLevel4(game.state, { left: false, right: false }, 0.016);
      assert.equal(game.state.score, expectedScore);
    }
  });

  it('16. updates levelTimer during play and stops when level ends', () => {
    const game = initializeGame();
    startLevel4(game.state);
    const startTimer = game.state.levelTimer;

    updateLevel4(game.state, { left: false, right: false }, 1.5);
    assert.equal(game.state.levelTimer, startTimer - 1.5);

    game.state.status = 'level-complete';
    const frozenTimer = game.state.levelTimer;
    updateLevel4(game.state, { left: false, right: false }, 2.0);
    assert.equal(game.state.levelTimer, frozenTimer);
  });

  it('17. progresses through Rounds 1-3 with increasing speed and note requirements', () => {
    const [r1, r2, r3] = LEVEL4_ROUND_CONFIGS;
    assert.ok(r2.curveSpeed > r1.curveSpeed);
    assert.ok(r3.curveSpeed > r2.curveSpeed);
    assert.ok(r2.requiredNotes > r1.requiredNotes);
    assert.ok(r3.requiredNotes > r2.requiredNotes);

    const game = initializeGame();
    startLevel4(game.state);
    game.state.collectedNotes = r1.requiredNotes - 1;
    const catcher = game.state.player.catcher;
    const note = spawnLevel4Note(game.state, { pathIndex: 0, type: 'normal' });
    note.manualOverride = true;
    note.x = catcher.x + 5;
    note.y = catcher.y;

    updateLevel4(game.state, { left: false, right: false }, 0.016);

    assert.equal(game.state.currentRound, 2);
    assert.equal(game.state.collectedNotes, 0);
    assert.equal(game.state.requiredNotes, r2.requiredNotes);
    assert.equal(game.state.score, 10 + r1.completionBonus);
  });

  it('18. completes Level 4 after Round 3 and provides Level 5 placeholder', () => {
    const game = initializeGame();
    startLevel4(game.state);
    game.state.currentRound = 3;
    game.state.requiredNotes = LEVEL4_ROUND_CONFIGS[2].requiredNotes;
    game.state.collectedNotes = game.state.requiredNotes - 1;
    game.state.correctCatches = 23;
    game.state.score = 220;
    const catcher = game.state.player.catcher;

    const note = spawnLevel4Note(game.state, { pathIndex: 0, type: 'normal' });
    note.manualOverride = true;
    note.x = catcher.x + 5;
    note.y = catcher.y;

    updateLevel4(game.state, { left: false, right: false }, 0.016);

    assert.equal(game.state.status, 'level-complete');
    assert.ok(game.state.levelsCompleted.includes(4));
    assert.ok(game.state.stars >= 1 && game.state.stars <= 3);

    openNextLevelPlaceholder(game.state);
    assert.equal(game.state.status, 'level5-placeholder');
    assert.equal(LEVEL_FIVE_PLACEHOLDER, 'The Final Symphony – Coming Soon');

    game.state.status = 'level-complete';
    advanceFromCompletedLevel(game.state);
    assert.equal(game.state.status, 'final-intro');
    assert.equal(game.state.currentLevel, 5);
  });

  it('19. fails Level 4 when timer expires or allowed mistakes are exceeded', () => {
    const timerGame = initializeGame();
    startLevel4(timerGame.state);
    timerGame.state.levelTimer = 0.05;
    updateLevel4(timerGame.state, { left: false, right: false }, 0.1);
    assert.equal(timerGame.state.status, 'level-failed');

    const mistakeGame = initializeGame();
    startLevel4(mistakeGame.state);
    mistakeGame.state.incorrectCatches = mistakeGame.state.maxMistakes - 1;
    const catcher = mistakeGame.state.player.catcher;
    const redNote = spawnLevel4Note(mistakeGame.state, { pathIndex: 0, type: 'red' });
    redNote.manualOverride = true;
    redNote.x = catcher.x + 5;
    redNote.y = catcher.y;
    updateLevel4(mistakeGame.state, { left: false, right: false }, 0.016);
    assert.equal(mistakeGame.state.status, 'level-failed');
  });

  it('20. resets Level 4 cleanly on retry without clearing saved levelsCompleted', () => {
    const game = initializeGame();
    game.state.levelsCompleted = [1, 2, 3];
    startLevel4(game.state);
    game.state.status = 'level-failed';
    game.state.currentRound = 3;
    game.state.score = 80;
    game.state.collectedNotes = 5;
    game.state.gravityShiftActive = true;
    game.state.levelTimer = 0;

    retryLevel4(game.state);

    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentLevel, 4);
    assert.equal(game.state.currentRound, 1);
    assert.equal(game.state.score, 0);
    assert.equal(game.state.collectedNotes, 0);
    assert.equal(game.state.gravityShiftActive, false);
    assert.equal(game.state.levelTimer, LEVEL4_TIME_LIMIT);
    assert.deepEqual(game.state.levelsCompleted, [1, 2, 3]);
  });

  it('21. pauses and resumes Level 4 without advancing timer or notes while paused', () => {
    const game = initializeGame();
    startLevel4(game.state);
    const note = spawnLevel4Note(game.state, { pathIndex: 0, type: 'normal' });
    const timerBeforePause = game.state.levelTimer;
    const progressBeforePause = note.pathProgress;

    pauseGame(game.state);
    assert.equal(game.state.status, 'paused');
    assert.equal(game.state.isPaused, true);

    updateLevel4(game.state, { left: true, right: false }, 1.0);
    assert.equal(game.state.levelTimer, timerBeforePause);
    assert.equal(note.pathProgress, progressBeforePause);

    resumeGame(game.state);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.isPaused, false);
  });

  it('22. isolates previous levels from Level 4 state changes', () => {
    const game = initializeGame();
    startLevel4(game.state);
    activateGravityShift(game.state);

    // Switching back to Level 1, 2, or 3 resets gravity and does not leak Level 4 physics
    startLevel1(game.state);
    assert.equal(game.state.currentLevel, 1);
    assert.equal(game.state.gravityShiftActive, false);
    assert.equal(game.state.gravityDirection, 'normal');

    startLevel2(game.state);
    assert.equal(game.state.currentLevel, 2);
    assert.equal(game.state.totalLanes, 4);

    startLevel3(game.state);
    assert.equal(game.state.currentLevel, 3);
    assert.equal(game.state.memoryPreviewActive, true);
  });
});

describe('NOTE CATCHER - Phase 9 Level 5: The Final Symphony', () => {
  it('1. initializes Level 5 state without auto-starting performance', () => {
    const game = initializeGame();
    initLevel5(game.state);

    assert.equal(game.state.currentLevel, 5);
    assert.equal(game.state.status, 'final-intro');
    assert.equal(game.state.performanceStarted, false);
    assert.equal(game.state.performanceCompleted, false);
    assert.equal(game.state.finalVictory, false);
    assert.equal(game.state.totalStages, 4);
    assert.deepEqual(game.state.completedStages, []);
  });

  it('2. keeps gameplay paused/inactive on the final introduction screen', () => {
    const game = initializeGame();
    initLevel5(game.state);
    const startTimer = game.state.levelTimer;

    updateLevel5(game.state, { left: true, right: false }, 1.0);

    assert.equal(game.state.status, 'final-intro');
    assert.equal(game.state.levelTimer, startTimer);
  });

  it('3. starts Stage 1 when Start Performance is triggered', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);

    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.performanceStarted, true);
    assert.equal(game.state.finalStage, 1);
    assert.equal(game.state.levelTimer, LEVEL5_TIME_LIMIT);
    assert.equal(
      game.state.targetSequence.length,
      FINAL_STAGE_CONFIGS[0].sequenceLength
    );
  });

  it('4. executes Stage 1 sequence catching challenge correctly', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    game.state.stageIntroTimer = 0;
    game.state.targetSequence = ['C', 'E', 'G', 'A'];
    game.state.sequenceProgress = 0;

    const catcher = game.state.player.catcher;
    const note = spawnFinalStageNote(game.state, {
      pitch: 'C',
      type: 'normal',
      x: catcher.x + 4,
      y: catcher.y,
    });
    note.manualOverride = true;

    updateLevel5(game.state, {}, 0.016);

    assert.equal(game.state.sequenceProgress, 1);
    assert.equal(game.state.stageProgress, 1);
    assert.equal(game.state.comboCount, 1);
    assert.ok(game.state.score >= 10);
  });

  it('5. executes Stage 2 four-lane switching challenge correctly', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    game.state.stageIntroTimer = 0;

    const beforeLane = game.state.activeLane;
    switchLane(game.state, 1);
    assert.equal(game.state.activeLane, beforeLane + 1);

    updateLevel5(game.state, {}, 0.3);
    const catcher = game.state.player.catcher;
    const note = spawnFinalStageNote(game.state, {
      lane: game.state.activeLane,
      type: 'normal',
      y: catcher.y,
    });
    note.manualOverride = true;

    updateLevel5(game.state, {}, 0.016);
    assert.equal(game.state.stageProgress, 1);
    assert.ok(game.state.score > 0);
  });

  it('6. executes Stage 3 echo memory challenge with preview and hidden repeat', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    advanceFinalStage(game.state, 3);
    game.state.stageIntroTimer = 0;

    assert.equal(game.state.memoryPreviewActive, true);
    const previewTotal =
      game.state.memorySequence.length * game.state.previewDuration + 0.05;
    updateLevel5(game.state, {}, previewTotal);

    assert.equal(game.state.memoryPreviewActive, false);
    assert.equal(game.state.memoryInputActive, true);

    const firstPitch = game.state.memorySequence[0];
    const res = submitFinalMemoryNote(game.state, firstPitch);
    assert.equal(res.matched, true);
    assert.equal(game.state.memoryProgress, 1);
    assert.equal(game.state.stageProgress, 1);
  });

  it('7. executes Stage 4 cosmic curved-path challenge with gravity shift and obstacles', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    advanceFinalStage(game.state, 3);
    advanceFinalStage(game.state, 4);
    game.state.stageIntroTimer = 0;

    const note = spawnFinalStageNote(game.state, { pathIndex: 0, type: 'normal' });
    const startY = note.y;
    updateLevel5(game.state, {}, 0.3);

    assert.ok(note.pathProgress > 0);
    assert.ok(note.y > startY);
    assert.ok(game.state.movingObstacles.length >= 1);
  });

  it('8. prevents skipping stages and prevents duplicate stage initialization', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);

    // Cannot skip straight from Stage 1 to Stage 3
    const skipped = advanceFinalStage(game.state, 3);
    assert.equal(skipped, false);
    assert.equal(game.state.finalStage, 1);

    // Valid step to Stage 2 works, repeating Stage 2 is ignored
    assert.equal(advanceFinalStage(game.state, 2), true);
    assert.equal(advanceFinalStage(game.state, 2), false);
  });

  it('9. tracks completedStages and stageProgress cleanly across transitions', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    game.state.stageIntroTimer = 0;
    game.state.targetSequence = ['C', 'E', 'G', 'A'];
    game.state.sequenceProgress = 3;

    const catcher = game.state.player.catcher;
    const lastNote = spawnFinalStageNote(game.state, {
      pitch: 'A',
      type: 'normal',
      x: catcher.x + 4,
      y: catcher.y,
    });
    lastNote.manualOverride = true;

    updateLevel5(game.state, {}, 0.016);

    assert.ok(game.state.completedStages.includes(1));
    assert.equal(game.state.finalStage, 2);
    assert.equal(game.state.stageProgress, 0);
  });

  it('10. preserves total finalScore and stage-wise scores across stage transitions', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    game.state.score = 40;
    game.state.finalScore = 40;
    game.state.stageScores[1] = 40;

    advanceFinalStage(game.state, 2);

    assert.equal(game.state.score, 40);
    assert.equal(game.state.finalScore, 40);
    assert.equal(game.state.stageScores[1], 40);
  });

  it('11. tracks totalMistakes and resets combo on incorrect catches', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    game.state.stageIntroTimer = 0;
    game.state.comboCount = 3;
    game.state.score = 30;
    game.state.targetSequence = ['C', 'E', 'G', 'A'];

    const catcher = game.state.player.catcher;
    const wrongNote = spawnFinalStageNote(game.state, {
      pitch: 'B',
      type: 'normal',
      x: catcher.x + 4,
      y: catcher.y,
    });
    wrongNote.manualOverride = true;

    updateLevel5(game.state, {}, 0.016);

    assert.equal(game.state.totalMistakes, 1);
    assert.equal(game.state.incorrectCatches, 1);
    assert.equal(game.state.comboCount, 0);
    assert.equal(game.state.score, 25);
  });

  it('12. counts down levelTimer during play and freezes on pause/completion', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    const t0 = game.state.levelTimer;

    updateLevel5(game.state, {}, 2.0);
    assert.equal(game.state.levelTimer, t0 - 2.0);

    pauseGame(game.state);
    updateLevel5(game.state, {}, 3.0);
    assert.equal(game.state.levelTimer, t0 - 2.0);
  });

  it('13. generates the Final Boss Melody after all four stages complete', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    advanceFinalStage(game.state, 3);
    advanceFinalStage(game.state, 4);
    advanceFinalStage(game.state, 5);

    assert.equal(game.state.finalStage, 5);
    assert.equal(game.state.finalMelody.length, 5);
    assert.equal(game.state.finalMelodyProgress, 0);
    for (const pitch of game.state.finalMelody) {
      assert.ok(MUSICAL_PITCHES.includes(pitch));
    }
  });

  it('14. tracks finalMelodyProgress on each correct Final Melody catch', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    advanceFinalStage(game.state, 3);
    advanceFinalStage(game.state, 4);
    advanceFinalStage(game.state, 5);
    game.state.stageIntroTimer = 0;
    game.state.finalMelody = ['C', 'E', 'G', 'A', 'C'];

    const catcher = game.state.player.catcher;
    const note = spawnFinalStageNote(game.state, {
      pitch: 'C',
      type: 'golden',
      x: catcher.x + 4,
      y: catcher.y,
    });
    note.manualOverride = true;

    updateLevel5(game.state, {}, 0.016);
    assert.equal(game.state.finalMelodyProgress, 1);
  });

  it('15. triggers victory and prevents duplicate victory after Final Melody completion', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    advanceFinalStage(game.state, 3);
    advanceFinalStage(game.state, 4);
    advanceFinalStage(game.state, 5);
    game.state.stageIntroTimer = 0;
    game.state.finalMelody = ['C', 'E', 'G', 'A', 'C'];
    game.state.finalMelodyProgress = 4;
    game.state.correctCatches = 20;

    const catcher = game.state.player.catcher;
    const finalNote = spawnFinalStageNote(game.state, {
      pitch: 'C',
      type: 'golden',
      x: catcher.x + 4,
      y: catcher.y,
    });
    finalNote.manualOverride = true;

    updateLevel5(game.state, {}, 0.016);

    assert.equal(game.state.status, 'level-complete');
    assert.equal(game.state.performanceCompleted, true);
    assert.equal(game.state.finalVictory, true);
    assert.ok(game.state.levelsCompleted.includes(5));

    const scoreAfterVictory = game.state.score;
    updateLevel5(game.state, {}, 0.5);
    assert.equal(game.state.score, scoreAfterVictory);
  });

  it('16. fails Level 5 when timer expires or max mistakes are exceeded', () => {
    const timerGame = initializeGame();
    initLevel5(timerGame.state);
    startFinalPerformance(timerGame.state);
    timerGame.state.levelTimer = 0.05;
    updateLevel5(timerGame.state, {}, 0.1);
    assert.equal(timerGame.state.status, 'level-failed');

    const mistakeGame = initializeGame();
    initLevel5(mistakeGame.state);
    startFinalPerformance(mistakeGame.state);
    mistakeGame.state.stageIntroTimer = 0;
    mistakeGame.state.totalMistakes = LEVEL5_MAX_MISTAKES - 1;
    mistakeGame.state.incorrectCatches = LEVEL5_MAX_MISTAKES - 1;
    mistakeGame.state.targetSequence = ['C', 'E', 'G', 'A'];

    const catcher = mistakeGame.state.player.catcher;
    const badNote = spawnFinalStageNote(mistakeGame.state, {
      pitch: 'F',
      type: 'normal',
      x: catcher.x + 4,
      y: catcher.y,
    });
    badNote.manualOverride = true;
    updateLevel5(mistakeGame.state, {}, 0.016);

    assert.equal(mistakeGame.state.status, 'level-failed');
  });

  it('17. resets Level 5 cleanly on retry without erasing previous levelsCompleted', () => {
    const game = initializeGame();
    game.state.levelsCompleted = [1, 2, 3, 4];
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    game.state.score = 120;
    game.state.totalMistakes = 3;
    game.state.status = 'level-failed';

    retryLevel5(game.state);

    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.finalStage, 1);
    assert.equal(game.state.score, 0);
    assert.equal(game.state.finalScore, 0);
    assert.equal(game.state.totalMistakes, 0);
    assert.deepEqual(game.state.completedStages, []);
    assert.equal(game.state.levelTimer, LEVEL5_TIME_LIMIT);
    assert.deepEqual(game.state.levelsCompleted, [1, 2, 3, 4]);
  });

  it('18. returns cleanly to main menu while preserving state structure', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);

    returnToMenu(game.state);

    assert.equal(game.state.status, 'menu');
    assert.equal(game.state.activeNotes.length, 0);
  });

  it('19. pauses and resumes Level 5 cleanly', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    const timerBefore = game.state.levelTimer;

    pauseGame(game.state);
    assert.equal(game.state.status, 'paused');
    updateLevel5(game.state, { left: true }, 1.5);
    assert.equal(game.state.levelTimer, timerBefore);

    resumeGame(game.state);
    assert.equal(game.state.status, 'playing');
  });

  it('20. preserves Levels 1-4 compatibility and isolation after Level 5', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    advanceFinalStage(game.state, 3);
    advanceFinalStage(game.state, 4);

    startLevel1(game.state);
    assert.equal(game.state.currentLevel, 1);
    assert.equal(game.state.performanceStarted, false);

    startLevel2(game.state);
    assert.equal(game.state.currentLevel, 2);
    assert.equal(game.state.totalLanes, 4);

    startLevel3(game.state);
    assert.equal(game.state.currentLevel, 3);
    assert.equal(game.state.memoryPreviewActive, true);

    startLevel4(game.state);
    assert.equal(game.state.currentLevel, 4);
    assert.equal(game.state.cosmicPaths.length, 4);
  });
});

describe('NOTE CATCHER - Phase 10 Unique Note Types', () => {
  it('1. creates a Normal note with expected properties and baseSpeed', () => {
    const note = createNote({ type: 'normal', x: 100, y: 0 });
    assert.equal(note.type, 'normal');
    assert.equal(note.effectType, 'none');
    assert.equal(note.points, 10);
    assert.equal(note.active, true);
    assert.equal(note.collected, false);
    assert.equal(note.baseSpeed, note.speed);
    assert.ok(note.radius > 0);
  });

  it('2. creates a Bonus note with 50 points and bonus effectType', () => {
    const note = createNote({ type: 'bonus' });
    assert.equal(note.type, 'bonus');
    assert.equal(note.effectType, 'bonus');
    assert.equal(note.points, 50);
  });

  it('3. creates a Slow-Motion note with slow-motion effectType', () => {
    const note = createNote({ type: 'slow-motion' });
    assert.equal(note.type, 'slow-motion');
    assert.equal(note.effectType, 'slow-motion');
    assert.equal(note.points, 10);
  });

  it('4. creates a Shield note with shield effectType', () => {
    const note = createNote({ type: 'shield' });
    assert.equal(note.type, 'shield');
    assert.equal(note.effectType, 'shield');
    assert.equal(note.points, 10);
  });

  it('5. creates a Mystery note with mystery effectType', () => {
    const note = createNote({ type: 'mystery' });
    assert.equal(note.type, 'mystery');
    assert.equal(note.effectType, 'mystery');
    assert.equal(note.points, 0);
  });

  it('6. identifies all five note types cleanly via NOTE_CONFIGS', () => {
    for (const type of ['normal', 'bonus', 'slow-motion', 'shield', 'mystery']) {
      assert.ok(NOTE_CONFIGS[type]);
      assert.equal(createNote({ type }).type, type);
    }
  });

  it('7. collects a special note and triggers its effect cleanly', () => {
    const game = initializeGame();
    startGame(game.state);
    const shieldNote = spawnNote(game.state, { type: 'shield', x: 200, y: 100 });

    const collected = collectNote(game.state, shieldNote);
    assert.equal(collected, true);
    assert.equal(shieldNote.collected, true);
    assert.equal(shieldNote.active, false);
    assert.equal(game.state.shieldActive, true);
  });

  it('8. prevents duplicate collection and duplicate rewards on the same note', () => {
    const game = initializeGame();
    startGame(game.state);
    const bonusNote = spawnNote(game.state, { type: 'bonus', x: 200, y: 100 });

    assert.equal(collectNote(game.state, bonusNote), true);
    assert.equal(collectNote(game.state, bonusNote), false);
    assert.equal(game.state.score, 50);
    assert.equal(game.state.caughtNotes, 1);
  });

  it('9. awards 10 points for Normal note collection', () => {
    const game = initializeGame();
    startGame(game.state);
    const note = spawnNote(game.state, { type: 'normal', x: 100, y: 100 });
    collectNote(game.state, note);
    assert.equal(game.state.score, 10);
  });

  it('10. awards 50 points for Bonus note collection', () => {
    const game = initializeGame();
    startGame(game.state);
    const note = spawnNote(game.state, { type: 'bonus', x: 100, y: 100 });
    collectNote(game.state, note);
    assert.equal(game.state.score, 50);
  });

  it('11. activates slow-motion mode and reduces active note speeds without stacking', () => {
    const game = initializeGame();
    startGame(game.state);
    const note = spawnNote(game.state, { type: 'normal', x: 100, y: 50 });
    const originalSpeed = note.baseSpeed;

    activateSlowMotion(game.state);
    assert.equal(game.state.slowMotionActive, true);
    assert.equal(game.state.slowMotionFactor, SLOW_MOTION_FACTOR);
    assert.equal(note.speed, originalSpeed * SLOW_MOTION_FACTOR);

    // Re-activating refreshes timer instead of multiplying factor again
    game.state.slowMotionTimer = 1.5;
    activateSlowMotion(game.state);
    assert.equal(game.state.slowMotionTimer, SLOW_MOTION_DURATION);
    assert.equal(game.state.slowMotionFactor, SLOW_MOTION_FACTOR);
    assert.equal(note.speed, originalSpeed * SLOW_MOTION_FACTOR);
  });

  it('12. counts down slow-motion duration for 5 seconds', () => {
    const game = initializeGame();
    startGame(game.state);
    activateSlowMotion(game.state);

    assert.equal(game.state.slowMotionTimer, 5);
    updatePowerUps(game.state, 2.0);
    assert.equal(game.state.slowMotionTimer, 3.0);
    assert.equal(game.state.slowMotionActive, true);
  });

  it('13. deactivates slow-motion when timer expires', () => {
    const game = initializeGame();
    startGame(game.state);
    activateSlowMotion(game.state);

    updatePowerUps(game.state, 5.1);
    assert.equal(game.state.slowMotionActive, false);
    assert.equal(game.state.slowMotionTimer, 0);
    assert.equal(game.state.slowMotionFactor, 1);
  });

  it('14. restores original note and obstacle speeds after slow-motion ends', () => {
    const game = initializeGame();
    startLevel4(game.state);
    const note = spawnLevel4Note(game.state, { pathIndex: 0, type: 'normal' });
    const obs = game.state.movingObstacles[0];
    const origCurveSpeed = note.baseCurveSpeed;
    const origVy = obs.vy;

    activateSlowMotion(game.state);
    assert.equal(note.curveSpeed, origCurveSpeed * SLOW_MOTION_FACTOR);
    assert.equal(Math.abs(obs.vy), Math.abs(origVy) * SLOW_MOTION_FACTOR);

    deactivateSlowMotion(game.state);
    assert.equal(note.curveSpeed, origCurveSpeed);
    assert.equal(Math.abs(obs.vy), Math.abs(origVy));
  });

  it('15. activates protective shield without stacking multiple shields', () => {
    const game = initializeGame();
    startGame(game.state);

    assert.equal(activateShield(game.state), true);
    assert.equal(game.state.shieldActive, true);
    assert.equal(activateShield(game.state), false);
  });

  it('16. consumes protective shield to block one mistake and allows re-collection afterward', () => {
    const game = initializeGame();
    startLevel2(game.state);
    activateShield(game.state);
    game.state.activeLane = 1;
    updateLevel2(game.state, {}, 0.25);

    const catcher = game.state.player.catcher;
    spawnLevel2Note(game.state, { lane: 1, type: 'red', y: catcher.y });
    updateLevel2(game.state, 0.016);

    assert.equal(game.state.shieldActive, false);
    assert.equal(game.state.incorrectCatches, 0);
    assert.ok(game.state.shieldUsedFlash > 0);
    assert.equal(activateShield(game.state), true);
  });

  it('17. resets shield and slow-motion state cleanly via resetPowerUps', () => {
    const game = initializeGame();
    startGame(game.state);
    activateShield(game.state);
    activateSlowMotion(game.state);

    resetPowerUps(game.state);

    assert.equal(game.state.shieldActive, false);
    assert.equal(game.state.slowMotionActive, false);
    assert.equal(game.state.slowMotionTimer, 0);
    assert.equal(game.state.slowMotionFactor, 1);
  });

  it('18. selects valid Mystery note outcomes deterministically', () => {
    assert.equal(selectMysteryOutcome(() => 0.0), MYSTERY_OUTCOMES[0]);
    assert.equal(selectMysteryOutcome(() => 0.4), MYSTERY_OUTCOMES[1]);
    assert.equal(selectMysteryOutcome(() => 0.8), MYSTERY_OUTCOMES[2]);
  });

  it('19. executes exactly one Mystery effect (Bonus +30, Slow Motion, or Shield)', () => {
    const g1 = initializeGame();
    startGame(g1.state);
    const r1 = applyMysteryEffect(g1.state, () => 0.0);
    assert.equal(r1.outcome, 'bonus-30');
    assert.equal(g1.state.score, 30);
    assert.equal(g1.state.slowMotionActive, false);
    assert.equal(g1.state.shieldActive, false);

    const g2 = initializeGame();
    startGame(g2.state);
    const r2 = applyMysteryEffect(g2.state, () => 0.4);
    assert.equal(r2.outcome, 'slow-motion');
    assert.equal(g2.state.slowMotionActive, true);
    assert.equal(g2.state.shieldActive, false);

    const g3 = initializeGame();
    startGame(g3.state);
    const r3 = applyMysteryEffect(g3.state, () => 0.8);
    assert.equal(r3.outcome, 'shield');
    assert.equal(g3.state.shieldActive, true);
    assert.equal(g3.state.slowMotionActive, false);
  });

  it('20. validates configurable spawn probabilities sum to 1.0 with normal most common', () => {
    assert.equal(validateSpawnProbabilities(SPECIAL_NOTE_PROBABILITIES), true);
    assert.ok(SPECIAL_NOTE_PROBABILITIES.normal > SPECIAL_NOTE_PROBABILITIES.bonus);
    assert.ok(SPECIAL_NOTE_PROBABILITIES.normal > SPECIAL_NOTE_PROBABILITIES['slow-motion']);
    assert.ok(SPECIAL_NOTE_PROBABILITIES.normal > SPECIAL_NOTE_PROBABILITIES.shield);
    assert.ok(SPECIAL_NOTE_PROBABILITIES.bonus > SPECIAL_NOTE_PROBABILITIES.mystery);
  });

  it('21. cleans up collected and inactive notes from activeNotes', () => {
    const game = initializeGame();
    startGame(game.state);
    const n1 = spawnNote(game.state, { type: 'normal', x: 50, y: 50 });
    const n2 = spawnNote(game.state, { type: 'bonus', x: 150, y: 50 });
    n1.active = false;

    cleanupInactiveNotes(game.state);
    assert.equal(game.state.activeNotes.length, 1);
    assert.equal(game.state.activeNotes[0], n2);
  });

  it('22. freezes active power-up timers while game is paused', () => {
    const game = initializeGame();
    startLevel4(game.state);
    activateSlowMotion(game.state);
    const before = game.state.slowMotionTimer;

    pauseGame(game.state);
    updatePowerUps(game.state, 2.0);
    assert.equal(game.state.slowMotionTimer, before);

    resumeGame(game.state);
    updatePowerUps(game.state, 1.0);
    assert.equal(game.state.slowMotionTimer, before - 1.0);
  });

  it('23. resets active power-ups when retrying a level', () => {
    const game = initializeGame();
    startLevel1(game.state);
    activateSlowMotion(game.state);
    activateShield(game.state);

    retryLevel1(game.state);
    assert.equal(game.state.slowMotionActive, false);
    assert.equal(game.state.shieldActive, false);

    startLevel4(game.state);
    activateSlowMotion(game.state);
    retryLevel4(game.state);
    assert.equal(game.state.slowMotionActive, false);
  });

  it('24. cleans up power-ups on level transitions', () => {
    const game = initializeGame();
    startLevel1(game.state);
    activateShield(game.state);
    activateSlowMotion(game.state);

    startLevel2(game.state);
    assert.equal(game.state.shieldActive, false);
    assert.equal(game.state.slowMotionActive, false);

    activateShield(game.state);
    startLevel3(game.state);
    assert.equal(game.state.shieldActive, false);

    initLevel5(game.state);
    assert.equal(game.state.shieldActive, false);
    assert.equal(game.state.slowMotionActive, false);
  });

  it('25. preserves all five levels with special notes respecting Level 1 sequence and Level 4 obstacles', () => {
    // Level 1: Special notes award effects without bypassing sequence progress
    const l1 = initializeGame();
    startLevel1(l1.state);
    l1.state.targetSequence = ['C', 'E', 'G'];
    l1.state.sequenceProgress = 0;
    const catcher1 = l1.state.player.catcher;
    spawnLevel1Note(l1.state, { type: 'bonus', x: catcher1.x + 4, y: catcher1.y });
    updateLevel1(l1.state, 0.016);
    assert.equal(l1.state.score, 50);
    assert.equal(l1.state.sequenceProgress, 0);

    // Level 4: Shield blocks an obstacle hit
    const l4 = initializeGame();
    startLevel4(l4.state);
    activateShield(l4.state);
    const obs = l4.state.movingObstacles[0];
    obs.x = l4.state.player.x + 10;
    obs.y = l4.state.player.y + 10;
    obs.vx = 0;
    obs.vy = 0;
    updateLevel4(l4.state, {}, 0.016);
    assert.equal(l4.state.shieldActive, false);
    assert.equal(l4.state.incorrectCatches, 0);

    // Level 5: Final stage compatibility
    const l5 = initializeGame();
    initLevel5(l5.state);
    startFinalPerformance(l5.state);
    assert.equal(tryConsumeShield(l5.state), false);
    activateShield(l5.state);
    assert.equal(tryConsumeShield(l5.state), true);
  });
});

describe('NOTE CATCHER - Phase 11 Difficulty System', () => {
  it('1. loads Easy difficulty configuration with slower speeds and forgiving limits', () => {
    const easy = getDifficultyConfig('easy');
    assert.equal(easy.id, 'easy');
    assert.ok(easy.noteSpeedMultiplier < 1);
    assert.ok(easy.noteSpawnInterval > 1);
    assert.ok(easy.levelTimeMultiplier > 1);
    assert.ok(easy.mistakeLimit > 5);
    assert.equal(validateDifficultyConfig(easy), true);
  });

  it('2. loads Normal difficulty configuration with balanced defaults', () => {
    const normal = getDifficultyConfig('normal');
    assert.equal(normal.id, 'normal');
    assert.equal(normal.noteSpeedMultiplier, 1);
    assert.equal(normal.noteSpawnInterval, 1);
    assert.equal(normal.levelTimeMultiplier, 1);
    assert.equal(normal.mistakeLimit, 5);
    assert.equal(validateDifficultyConfig(normal), true);
  });

  it('3. loads Hard difficulty configuration with faster speeds and stricter limits', () => {
    const hard = getDifficultyConfig('hard');
    assert.equal(hard.id, 'hard');
    assert.ok(hard.noteSpeedMultiplier > 1);
    assert.ok(hard.noteSpawnInterval < 1);
    assert.ok(hard.levelTimeMultiplier < 1);
    assert.ok(hard.mistakeLimit < 5);
    assert.equal(validateDifficultyConfig(hard), true);
  });

  it('4. selects Normal difficulty by default on game initialization', () => {
    const game = initializeGame();
    assert.equal(game.state.selectedDifficulty, 'normal');
    assert.equal(game.state.difficultyConfig.id, 'normal');
    assert.equal(game.state.currentDifficultyMultiplier, 1);
  });

  it('5. updates game state cleanly when selecting a new difficulty', () => {
    const game = initializeGame();
    game.state.score = 120;

    setDifficulty(game.state, 'hard');
    assert.equal(game.state.selectedDifficulty, 'hard');
    assert.equal(game.state.difficultyConfig.id, 'hard');
    assert.equal(game.state.difficultySettings.id, 'hard');
    // Score is never wiped accidentally on difficulty change
    assert.equal(game.state.score, 120);

    setDifficulty(game.state, 'easy');
    assert.equal(game.state.selectedDifficulty, 'easy');
    assert.equal(game.state.baseDifficultyConfig.id, 'easy');
  });

  it('6. scales note falling speed across Easy, Normal, and Hard modes', () => {
    const easyGame = initializeGame();
    setDifficulty(easyGame.state, 'easy');
    startLevel1(easyGame.state);
    const easyNote = spawnLevel1Note(easyGame.state);

    const normalGame = initializeGame();
    setDifficulty(normalGame.state, 'normal');
    startLevel1(normalGame.state);
    const normalNote = spawnLevel1Note(normalGame.state);

    const hardGame = initializeGame();
    setDifficulty(hardGame.state, 'hard');
    startLevel1(hardGame.state);
    const hardNote = spawnLevel1Note(hardGame.state);

    assert.ok(easyNote.baseSpeed < normalNote.baseSpeed);
    assert.ok(hardNote.baseSpeed > normalNote.baseSpeed);
  });

  it('7. adjusts note spawn intervals safely across difficulties', () => {
    const easy = computeProgressiveDifficulty('easy', 1, 1);
    const normal = computeProgressiveDifficulty('normal', 1, 1);
    const hard = computeProgressiveDifficulty('hard', 1, 1);

    assert.ok(easy.spawnIntervalMultiplier > normal.spawnIntervalMultiplier);
    assert.ok(hard.spawnIntervalMultiplier < normal.spawnIntervalMultiplier);
    assert.ok(hard.spawnIntervalMultiplier * 0.72 >= SAFE_LIMITS.minSpawnInterval);
  });

  it('8. applies difficulty mistake limits across levels', () => {
    const easyGame = initializeGame();
    setDifficulty(easyGame.state, 'easy');
    startLevel1(easyGame.state);
    assert.equal(easyGame.state.maxMistakes, DIFFICULTY_CONFIGS.easy.mistakeLimit);

    const hardGame = initializeGame();
    setDifficulty(hardGame.state, 'hard');
    startLevel2(hardGame.state);
    assert.equal(hardGame.state.maxMistakes, DIFFICULTY_CONFIGS.hard.mistakeLimit);
  });

  it('9. applies Easy/Normal/Hard sequence length and timer in Level 1', () => {
    const easy = initializeGame();
    setDifficulty(easy.state, 'easy');
    startLevel1(easy.state);

    const hard = initializeGame();
    setDifficulty(hard.state, 'hard');
    startLevel1(hard.state);

    assert.ok(easy.state.targetSequence.length < hard.state.targetSequence.length);
    assert.ok(easy.state.levelTimer > hard.state.levelTimer);
  });

  it('10. applies difficulty balancing to Level 2 four-lane gameplay', () => {
    const easy = initializeGame();
    setDifficulty(easy.state, 'easy');
    startLevel2(easy.state);
    const easyNote = spawnLevel2Note(easy.state, { lane: 1 });

    const hard = initializeGame();
    setDifficulty(hard.state, 'hard');
    startLevel2(hard.state);
    const hardNote = spawnLevel2Note(hard.state, { lane: 1 });

    assert.ok(easy.state.requiredNotes < hard.state.requiredNotes);
    assert.ok(easyNote.baseSpeed < hardNote.baseSpeed);
  });

  it('11. adjusts Level 3 Echo Forest memory sequence length and preview duration fairly', () => {
    const easy = initializeGame();
    setDifficulty(easy.state, 'easy');
    startLevel3(easy.state);

    const hard = initializeGame();
    setDifficulty(hard.state, 'hard');
    startLevel3(hard.state);

    assert.ok(easy.state.memorySequence.length < hard.state.memorySequence.length);
    assert.ok(easy.state.previewDuration > hard.state.previewDuration);
    assert.ok(hard.state.previewDuration >= SAFE_LIMITS.minPreviewDuration);
  });

  it('12. adjusts Level 4 Cosmic Rhythm curve speed, obstacle speed, and gravity cooldown safely', () => {
    const easy = initializeGame();
    setDifficulty(easy.state, 'easy');
    startLevel4(easy.state);
    const easyNote = spawnLevel4Note(easy.state, { pathIndex: 0 });

    const hard = initializeGame();
    setDifficulty(hard.state, 'hard');
    startLevel4(hard.state);
    const hardNote = spawnLevel4Note(hard.state, { pathIndex: 0 });

    assert.ok(easyNote.baseCurveSpeed < hardNote.baseCurveSpeed);
    assert.ok(
      Math.abs(easy.state.movingObstacles[0].vy) <
        Math.abs(hard.state.movingObstacles[0].vy)
    );
    assert.ok(hard.state.gravityCycleCooldown >= SAFE_LIMITS.minGravityCooldown);
  });

  it('13. adjusts Level 5 The Final Symphony across stages while keeping it fair', () => {
    const easy = initializeGame();
    setDifficulty(easy.state, 'easy');
    initLevel5(easy.state);
    startFinalPerformance(easy.state);

    const hard = initializeGame();
    setDifficulty(hard.state, 'hard');
    initLevel5(hard.state);
    startFinalPerformance(hard.state);

    assert.ok(easy.state.targetSequence.length <= hard.state.targetSequence.length);
    assert.ok(easy.state.levelTimer > hard.state.levelTimer);
    assert.ok(easy.state.maxMistakes > hard.state.maxMistakes);
  });

  it('14. increases progressive difficulty gradually across rounds within a level', () => {
    const r1 = computeProgressiveDifficulty('normal', 1, 1);
    const r2 = computeProgressiveDifficulty('normal', 1, 2);
    const r3 = computeProgressiveDifficulty('normal', 1, 3);

    assert.ok(r2.noteSpeedMultiplier > r1.noteSpeedMultiplier);
    assert.ok(r3.noteSpeedMultiplier > r2.noteSpeedMultiplier);
    assert.ok(r2.spawnIntervalMultiplier <= r1.spawnIntervalMultiplier);
    assert.ok(r3.spawnIntervalMultiplier <= r2.spawnIntervalMultiplier);
  });

  it('15. clamps all difficulty values within safe minimum and maximum limits', () => {
    assert.equal(validateDifficultyConfig({ noteSpeedMultiplier: -1 }), false);
    assert.equal(validateDifficultyConfig({ mistakeLimit: 0 }), false);

    const extremeRound = computeProgressiveDifficulty('hard', 5, 99);
    assert.ok(extremeRound.noteSpeedMultiplier <= SAFE_LIMITS.maxNoteSpeedMultiplier);
    assert.ok(extremeRound.spawnIntervalMultiplier >= SAFE_LIMITS.minSpawnInterval);
  });

  it('16. prevents impossible obstacle or multi-lane combinations on Hard mode', () => {
    const hard = initializeGame();
    setDifficulty(hard.state, 'hard');
    startLevel2(hard.state);
    spawnLevel2Wave(hard.state, 0, () => 0.1);
    const collectibleNotes = hard.state.activeNotes.filter((n) => n.isCollectible);
    assert.ok(collectibleNotes.length >= 1);

    startLevel4(hard.state);
    hard.state.currentRound = 3;
    const obs = createCosmicObstacles(3);
    assert.ok(obs.length <= 3);
  });

  it('17. preserves special note behavior under Easy, Normal, and Hard modes', () => {
    for (const mode of DIFFICULTY_MODES) {
      const game = initializeGame();
      setDifficulty(game.state, mode);
      startLevel2(game.state);
      activateShield(game.state);
      game.state.activeLane = 1;
      updateLevel2(game.state, 0.25);

      const catcher = game.state.player.catcher;
      spawnLevel2Note(game.state, { lane: 1, type: 'red', y: catcher.y });
      updateLevel2(game.state, 0.016);

      assert.equal(game.state.shieldActive, false);
      assert.equal(game.state.incorrectCatches, 0);
    }
  });

  it('18. ensures slow-motion does not alter the level global timer under any difficulty', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    startLevel1(game.state);
    const startTimer = game.state.levelTimer;
    activateSlowMotion(game.state);

    updateLevel1(game.state, 1.0);

    assert.equal(game.state.levelTimer, startTimer - 1.0);
    assert.equal(game.state.slowMotionTimer, SLOW_MOTION_DURATION - 1.0);
  });

  it('19. restores selected difficulty settings cleanly when restarting a level', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    startLevel1(game.state);
    game.state.levelTimer = 10;
    game.state.incorrectCatches = 3;

    retryLevel1(game.state);

    assert.equal(game.state.selectedDifficulty, 'hard');
    assert.equal(game.state.maxMistakes, DIFFICULTY_CONFIGS.hard.mistakeLimit);
    assert.equal(
      game.state.levelTimer,
      Math.round(90 * DIFFICULTY_CONFIGS.hard.levelTimeMultiplier)
    );
  });

  it('20. preserves scoring rules across all difficulty modes', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    startLevel1(game.state);
    const bonusNote = spawnLevel1Note(game.state, {
      type: 'bonus',
      x: game.state.player.catcher.x + 4,
      y: game.state.player.catcher.y,
    });
    assert.equal(bonusNote.points, 50);

    updateLevel1(game.state, 0.016);
    assert.equal(game.state.score, 50);
  });

  it('21. exposes selectedDifficulty and progressive round state for HUD display', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'easy');
    applyDifficultyForLevel(game.state, 4, 2);

    assert.equal(game.state.selectedDifficulty, 'easy');
    assert.equal(game.state.difficultyLevel, 4);
    assert.ok(game.state.currentRoundDifficulty.noteSpeedMultiplier > 0);
  });

  it('22. keeps all existing Phase 1-10 core features functional after difficulty changes', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'easy');
    initLevel5(game.state);
    assert.equal(game.state.currentLevel, 5);

    returnToMenu(game.state);
    assert.equal(game.state.status, 'menu');
    assert.equal(game.state.selectedDifficulty, 'easy');
  });
});

function createMockAudioHarness() {
  const createdOscillators = [];
  const createdGains = [];
  let resumeCalls = 0;
  let now = 1.0;

  class MockAudioContext {
    constructor() {
      this.state = 'suspended';
      this.destination = { id: 'destination' };
    }

    get currentTime() {
      return now;
    }

    resume() {
      resumeCalls += 1;
      this.state = 'running';
      return Promise.resolve();
    }

    createGain() {
      const node = {
        gain: {
          value: 1,
          setValueAtTime(val) {
            this.value = val;
          },
          exponentialRampToValueAtTime(val) {
            this.value = val;
          },
        },
        connect() {},
        disconnect() {},
      };
      createdGains.push(node);
      return node;
    }

    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: {
          value: 440,
          setValueAtTime(val) {
            this.value = val;
          },
        },
        started: false,
        stopped: false,
        connect() {},
        disconnect() {},
        start() {
          this.started = true;
        },
        stop() {
          this.stopped = true;
        },
      };
      createdOscillators.push(osc);
      return osc;
    }
  }

  return {
    AudioContext: MockAudioContext,
    createdOscillators,
    createdGains,
    getResumeCalls: () => resumeCalls,
    advanceTime: (seconds) => {
      now += seconds;
    },
  };
}

function createMockStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
  };
}

describe('NOTE CATCHER - Phase 12 Sound and Rhythm System', () => {
  it('1. audio manager initializes safely with or without browser AudioContext', () => {
    resetAudioManagerForTests();
    const game = initializeGame();

    const safeNoBrowser = initializeAudio(game.state);
    assert.equal(safeNoBrowser.audioInitialized, false);
    assert.equal(game.state.audioInitialized, false);

    const harness = createMockAudioHarness();
    const initialized = initializeAudio(game.state, { AudioContextClass: harness.AudioContext });
    assert.equal(initialized.audioInitialized, true);
    assert.equal(game.state.audioInitialized, true);
    assert.ok(harness.getResumeCalls() >= 1);
    stopAllAudio(game.state);
  });

  it('2. handles missing audio assets gracefully without crashing gameplay', async () => {
    resetAudioManagerForTests();
    const result = await loadAudioAsset('/assets/missing-track.mp3', {
      fetchImpl: async () => {
        throw new Error('404 Not Found');
      },
    });
    assert.equal(result.ok, false);
    assert.equal(result.fallback, 'web-audio-synth');
  });

  it('3. starts background music cleanly for the active level', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    const track = playBackgroundMusic(1, game.state);
    assert.equal(track.level, 1);
    assert.equal(game.state.currentMusicTrack, LEVEL_MUSIC_TRACKS[1].id);
    assert.equal(game.state.currentBPM, LEVEL_RHYTHM_CONFIGS[1].bpm);
    assert.ok(harness.createdOscillators.length >= 1);
    stopAllAudio(game.state);
  });

  it('4. prevents duplicate overlapping background tracks when restarting the same level track', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    playBackgroundMusic(2, game.state);
    const countAfterFirst = harness.createdOscillators.length;
    playBackgroundMusic(2, game.state);
    const countAfterSecond = harness.createdOscillators.length;

    assert.equal(countAfterSecond, countAfterFirst);
    assert.equal(game.state.currentMusicTrack, LEVEL_MUSIC_TRACKS[2].id);
    stopAllAudio(game.state);
  });

  it('5. pauses background music cleanly and sets audioPaused state', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    playBackgroundMusic(3, game.state);
    pauseBackgroundMusic(game.state);

    assert.equal(game.state.audioPaused, true);
    assert.equal(game.state.currentMusicTrack, LEVEL_MUSIC_TRACKS[3].id);
    stopAllAudio(game.state);
  });

  it('6. resumes background music without creating duplicate tracks', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    playBackgroundMusic(4, game.state);
    pauseBackgroundMusic(game.state);
    resumeBackgroundMusic(game.state);

    assert.equal(game.state.audioPaused, false);
    assert.equal(game.state.currentMusicTrack, LEVEL_MUSIC_TRACKS[4].id);
    stopAllAudio(game.state);
  });

  it('7. toggles sound effects on and off cleanly and blocks muted playback', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    toggleSoundEffects(game.state);
    assert.equal(game.state.soundEffectsEnabled, false);
    assert.equal(game.state.soundEnabled, false);

    const beforeMutedCount = harness.createdOscillators.length;
    const playedMuted = playSoundEffect('catch', game.state);
    assert.equal(playedMuted, false);
    assert.equal(harness.createdOscillators.length, beforeMutedCount);

    toggleSoundEffects(game.state);
    assert.equal(game.state.soundEffectsEnabled, true);
    assert.equal(game.state.soundEnabled, true);
    const playedUnmuted = playSoundEffect('catch', game.state);
    assert.equal(playedUnmuted, true);
    assert.ok(harness.createdOscillators.length > beforeMutedCount);
    stopAllAudio(game.state);
  });

  it('8. clamps and applies music volume correctly to state and music gain bus', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    const storage = createMockStorage();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext, storage });

    setMusicVolume(0.35, game.state, storage);
    assert.equal(game.state.musicVolume, 0.35);

    setMusicVolume(2.0, game.state, storage);
    assert.equal(game.state.musicVolume, 1);

    setMusicVolume(-0.4, game.state, storage);
    assert.equal(game.state.musicVolume, 0);
    stopAllAudio(game.state);
  });

  it('9. clamps and applies sound-effects volume correctly', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    const storage = createMockStorage();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext, storage });

    setSoundVolume(0.45, game.state, storage);
    assert.equal(game.state.soundEffectsVolume, 0.45);

    setSoundVolume(-1, game.state, storage);
    assert.equal(game.state.soundEffectsVolume, 0);

    setSoundVolume(1.8, game.state, storage);
    assert.equal(game.state.soundEffectsVolume, 1);
    stopAllAudio(game.state);
  });

  it('10. selects unique level-specific background tracks for all five levels', () => {
    const ids = [1, 2, 3, 4, 5].map((lvl) => LEVEL_MUSIC_TRACKS[lvl].id);
    assert.equal(new Set(ids).size, 5);
    assert.equal(LEVEL_MUSIC_TRACKS[1].bpm, LEVEL_RHYTHM_CONFIGS[1].bpm);
    assert.equal(LEVEL_MUSIC_TRACKS[5].bpm, LEVEL_RHYTHM_CONFIGS[5].bpm);
  });

  it('11. changing levels transitions cleanly to the new level music track', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    playBackgroundMusic(1, game.state);
    assert.equal(game.state.currentMusicTrack, LEVEL_MUSIC_TRACKS[1].id);

    playBackgroundMusic(5, game.state);
    assert.equal(game.state.currentMusicTrack, LEVEL_MUSIC_TRACKS[5].id);
    assert.equal(game.state.currentBPM, LEVEL_RHYTHM_CONFIGS[5].bpm);

    stopBackgroundMusic(game.state);
    assert.equal(game.state.currentMusicTrack, null);
    stopAllAudio(game.state);
  });

  it('12. note-catching sounds trigger cleanly for UI and normal catches', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    assert.equal(playSoundEffect('button', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('game-start', game.state, { bypassCooldown: true }), true);
    assert.equal(
      playSoundEffect('catch', game.state, { pitch: 'G', bypassCooldown: true }),
      true
    );
    assert.ok(
      harness.createdOscillators.some((osc) => Math.abs(osc.frequency.value - PITCH_FREQUENCIES.G) < 0.05)
    );
    stopAllAudio(game.state);
  });

  it('13. special-note sounds (bonus, slow-motion, shield, shield-block, mystery) trigger cleanly', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    for (const effect of ['bonus', 'slow-motion', 'shield', 'shield-block', 'mystery']) {
      assert.equal(playSoundEffect(effect, game.state, { bypassCooldown: true }), true);
    }
    stopAllAudio(game.state);
  });

  it('14. missed-note and obstacle collision sounds trigger cleanly', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    assert.equal(playSoundEffect('missed', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('obstacle', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('pause', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('resume', game.state, { bypassCooldown: true }), true);
    stopAllAudio(game.state);
  });

  it('15. level victory and failure sounds trigger cleanly', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    assert.equal(playSoundEffect('level-complete', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('victory', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('fail', game.state, { bypassCooldown: true }), true);
    stopAllAudio(game.state);
  });

  it('16. persists and loads audio preferences safely when localStorage is available or unavailable', () => {
    const storage = createMockStorage();
    saveAudioSettings(
      {
        musicEnabled: false,
        soundEffectsEnabled: true,
        musicVolume: 0.4,
        soundEffectsVolume: 0.65,
      },
      storage
    );

    const restored = loadAudioSettings(storage);
    assert.deepEqual(restored, {
      musicEnabled: false,
      soundEffectsEnabled: true,
      musicVolume: 0.4,
      soundEffectsVolume: 0.65,
    });

    const brokenStorage = {
      getItem() {
        throw new Error('Blocked');
      },
      setItem() {
        throw new Error('Blocked');
      },
    };
    const fallback = loadAudioSettings(brokenStorage);
    assert.deepEqual(fallback, DEFAULT_AUDIO_SETTINGS);
  });

  it('17. loads BPM and level-specific rhythm configurations correctly for all 5 levels', () => {
    for (let lvl = 1; lvl <= 5; lvl += 1) {
      const cfg = getLevelRhythmConfig(lvl);
      assert.ok(cfg.bpm >= 70 && cfg.bpm <= 160);
      assert.ok(Math.abs(cfg.beatInterval - 60 / cfg.bpm) < 0.0001);
    }
  });

  it('18. calculates beat intervals, beat counts, and rhythm phases accurately from audio time', () => {
    assert.equal(calculateBeatInterval(120), 0.5);
    const beat0 = computeBeatFromTime(0.0, 120);
    const beat1 = computeBeatFromTime(0.5, 120);
    const beat2 = computeBeatFromTime(1.02, 120);

    assert.equal(beat0.beatIndex, 0);
    assert.equal(beat1.beatIndex, 1);
    assert.equal(beat2.beatIndex, 2);
    assert.equal(beat2.isOnBeat, true);
  });

  it('19. updates rhythm state cleanly and continues gameplay normally with audio disabled', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    toggleMusic(game.state);
    toggleSoundEffects(game.state);
    assert.equal(game.state.musicEnabled, false);
    assert.equal(game.state.soundEffectsEnabled, false);

    startLevel1(game.state);
    const beforeNotes = game.state.activeNotes.length;
    spawnLevel1Note(game.state);
    assert.equal(game.state.activeNotes.length, beforeNotes + 1);

    const rhythmEvent = updateRhythmTracker(game.state, 0.7, 0.016);
    assert.equal(typeof rhythmEvent.beatAdvanced, 'boolean');
    assert.ok(game.state.currentBeat >= 1);

    updateLevel1(game.state, 0.5);
    assert.equal(game.state.status, 'playing');
  });

  it('20. stopAllAudio clears music playback and maintains consistent audio settings across restarts', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    const storage = createMockStorage();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext, storage });

    setMusicVolume(0.55, game.state, storage);
    setSoundVolume(0.75, game.state, storage);
    playBackgroundMusic(2, game.state);
    stopAllAudio(game.state);

    assert.equal(game.state.currentMusicTrack, null);
    assert.equal(game.state.musicVolume, 0.55);
    assert.equal(game.state.soundEffectsVolume, 0.75);
  });

  it('21. preserves all Phase 1-11 gameplay systems after Phase 12 audio integration', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    startLevel1(game.state);
    pauseGame(game.state);
    assert.equal(game.state.status, 'paused');
    resumeGame(game.state);
    assert.equal(game.state.status, 'playing');
    returnToMenu(game.state);
    assert.equal(game.state.status, 'menu');
  });
});

describe('NOTE CATCHER - Phase 13 Score and Reward System', () => {
  it('1. awards Normal note score cleanly through centralized scoring manager', () => {
    const game = initializeGame();
    startGame(game.state);
    const note = spawnNote(game.state, { type: 'normal', x: 100, y: 100 });
    collectNote(game.state, note);

    assert.equal(game.state.score, 10);
    assert.equal(game.state.currentScore, 10);
    assert.equal(game.state.baseScore, 10);
  });

  it('2. awards Bonus note score (+50) cleanly without duplicate rewards', () => {
    const game = initializeGame();
    startGame(game.state);
    const bonus = spawnNote(game.state, { type: 'bonus', x: 100, y: 100 });

    assert.equal(collectNote(game.state, bonus), true);
    assert.equal(collectNote(game.state, bonus), false);
    assert.equal(game.state.score, 50);
    assert.equal(game.state.scoreStats.totalBonusNotesCaught, 1);
  });

  it('3. preserves Slow-Motion, Shield, and Mystery special-note scoring behavior', () => {
    const game = initializeGame();
    startGame(game.state);
    const slowNote = spawnNote(game.state, { type: 'slow-motion', x: 100, y: 100 });
    collectNote(game.state, slowNote);
    assert.equal(game.state.score, 10);

    const shieldNote = spawnNote(game.state, { type: 'shield', x: 120, y: 100 });
    collectNote(game.state, shieldNote);
    assert.equal(game.state.score, 20);
  });

  it('4. increments currentCombo on consecutive catches cleanly', () => {
    const game = initializeGame();
    startGame(game.state);
    updateCombo(game.state);
    updateCombo(game.state);
    updateCombo(game.state);

    assert.equal(game.state.currentCombo, 3);
    assert.equal(game.state.highestCombo, 3);
  });

  it('5. updates comboMultiplier at configured thresholds (x1, x2, x3, x4 capped)', () => {
    assert.ok(COMBO_THRESHOLDS.length >= 4);
    assert.equal(getComboMultiplier(1), 1);
    assert.equal(getComboMultiplier(5), 2);
    assert.equal(getComboMultiplier(10), 3);
    assert.equal(getComboMultiplier(20), 4);
    assert.equal(getComboMultiplier(150), 4);

    assert.equal(calculateBonus(10, 2), 10);
    const game = initializeGame();
    startGame(game.state);
    for (let i = 0; i < 5; i += 1) {
      updateCombo(game.state);
    }
    const res = addScore(game.state, 10, { applyCombo: true });
    assert.equal(game.state.comboMultiplier, 2);
    assert.equal(res.comboBonus, 10);
    assert.equal(game.state.score, 20);
  });

  it('6. resets currentCombo and multiplier on mistakes while preserving highestCombo', () => {
    const game = initializeGame();
    startGame(game.state);
    for (let i = 0; i < 7; i += 1) {
      updateCombo(game.state);
    }
    assert.equal(game.state.highestCombo, 7);

    resetCombo(game.state);
    assert.equal(game.state.currentCombo, 0);
    assert.equal(game.state.comboMultiplier, 1);
    assert.equal(game.state.highestCombo, 7);

    subtractScore(game.state, 999);
    assert.equal(game.state.score, 0);
  });

  it('7. preserves highestCombo across an entire level run and resets safely on new level', () => {
    const game = initializeGame();
    startLevel1(game.state);
    for (let i = 0; i < 6; i += 1) {
      updateCombo(game.state);
    }
    resetCombo(game.state);
    for (let i = 0; i < 3; i += 1) {
      updateCombo(game.state);
    }
    assert.equal(game.state.highestCombo, 6);

    retryLevel1(game.state);
    assert.equal(game.state.currentCombo, 0);
    assert.equal(game.state.highestCombo, 0);
  });

  it('8. computes accuracy percentage accurately from successful and required actions', () => {
    assert.equal(calculateRequiredAccuracy(9, 10), 90);
    assert.equal(calculateRequiredAccuracy(19, 20), 95);
    assert.equal(calculateRequiredAccuracy(10, 10), 100);
  });

  it('9. handles zero required actions safely without NaN or Infinity', () => {
    assert.equal(calculateRequiredAccuracy(0, 0), 100);
    assert.equal(Number.isFinite(calculateRequiredAccuracy(0, 0)), true);
  });

  it('10. awards S rating for accuracy >= 95%', () => {
    const s95 = calculatePerformanceRating(95, 'level-complete');
    const s100 = calculatePerformanceRating(100, 'level-complete');
    assert.equal(s95.grade, PERFORMANCE_RATINGS.S.grade);
    assert.equal(s100.grade, 'S');
  });

  it('11. awards A rating for accuracy between 85% and 94%', () => {
    const a85 = calculatePerformanceRating(85, 'level-complete');
    const a94 = calculatePerformanceRating(94, 'level-complete');
    assert.equal(a85.grade, 'A');
    assert.equal(a94.grade, 'A');
  });

  it('12. awards B and C ratings accurately at thresholds (70-84 and <70)', () => {
    const b70 = calculatePerformanceRating(70, 'level-complete');
    const b84 = calculatePerformanceRating(84, 'level-complete');
    const c69 = calculatePerformanceRating(69, 'level-complete');
    assert.equal(b70.grade, 'B');
    assert.equal(b84.grade, 'B');
    assert.equal(c69.grade, 'C');
  });

  it('13. does not award a completion rating to a failed level', () => {
    assert.equal(calculatePerformanceRating(98, 'level-failed'), null);
    assert.equal(calculatePerformanceRating(100, 'playing'), null);
  });

  it('14. calculates level completion rewards fairly from time, accuracy, combo, and difficulty', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.status = 'level-complete';
    game.state.score = 200;
    game.state.baseScore = 200;
    game.state.levelTimer = 30;
    game.state.accuracy = 92;
    game.state.highestCombo = 8;

    const reward = calculateLevelReward(game.state);
    assert.ok(reward.total > 0);
    assert.ok(reward.timeBonus > 0);
    assert.ok(reward.accuracyBonus > 0);
    assert.equal(game.state.score, 200 + reward.total);
    assert.equal(game.state.levelRating.grade, 'A');
  });

  it('15. prevents duplicate completion rewards when revisiting completion logic', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.status = 'level-complete';
    game.state.score = 150;
    game.state.baseScore = 150;
    game.state.levelTimer = 25;
    game.state.accuracy = 96;
    game.state.highestCombo = 6;

    const first = calculateLevelReward(game.state);
    const scoreAfterFirst = game.state.score;
    const second = calculateLevelReward(game.state);

    assert.equal(second.total, first.total);
    assert.equal(game.state.score, scoreAfterFirst);
  });

  it('16. unlocks achievements accurately based on gameplay milestones', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.caughtNotes = 1;
    game.state.highestCombo = 20;
    game.state.scoreStats.totalBonusNotesCaught = 10;
    game.state.scoreStats.shieldsUsedCount = 1;
    game.state.scoreStats.totalMysteryNotesCaught = 5;
    game.state.levelsCompleted = [1, 2, 3, 4, 5];
    game.state.status = 'level-complete';
    game.state.accuracy = 100;
    setDifficulty(game.state, 'hard');

    const storage = createMockStorage();
    const unlocked = checkAchievements(game.state, game.state.scoreStats, storage);
    assert.equal(unlocked.length, ACHIEVEMENTS.length);
    assert.equal(game.state.unlockedAchievements.length, ACHIEVEMENTS.length);
  });

  it('17. unlocks each achievement only once and persists safely across restarts', () => {
    const game = initializeGame();
    const storage = createMockStorage();
    startLevel1(game.state);
    game.state.caughtNotes = 1;

    const firstUnlock = checkAchievements(game.state, game.state.scoreStats, storage);
    const secondUnlock = checkAchievements(game.state, game.state.scoreStats, storage);

    assert.ok(firstUnlock.some((a) => a.id === 'FIRST_NOTE'));
    assert.equal(secondUnlock.length, 0);

    const restored = loadUnlockedAchievements(storage);
    assert.ok(restored.includes('FIRST_NOTE'));

    // Restarting must keep unlockedAchievements intact
    retryLevel1(game.state);
    assert.ok(game.state.unlockedAchievements.includes('FIRST_NOTE'));
  });

  it('18. stores and restores high scores safely even if storage is unavailable or corrupted', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    startLevel2(game.state);
    game.state.score = 420;
    game.state.accuracy = 93;
    game.state.highestCombo = 12;

    const update = updateHighScores(game.state, storage);
    assert.equal(update.isNewOverallBest, true);
    assert.equal(update.isNewLevelBest, true);

    const loaded = loadHighScores(storage);
    assert.equal(loaded.overallBest, 420);
    assert.equal(loaded.byLevel[2], 420);
    assert.equal(loaded.byDifficulty.normal, 420);

    const corruptStorage = {
      getItem: () => '{bad json',
      setItem: () => {},
    };
    assert.deepEqual(loadHighScores(corruptStorage), createDefaultHighScores());
  });

  it('19. preserves existing high scores across level restarts and never overwrites with lower scores', () => {
    const storage = createMockStorage();
    saveHighScores(
      {
        overallBest: 500,
        byLevel: { 1: 500, 2: 0, 3: 0, 4: 0, 5: 0 },
        byDifficulty: { easy: 0, normal: 500, hard: 0 },
        highestCombo: 15,
        bestAccuracy: 98,
      },
      storage
    );

    const game = initializeGame();
    game.state.highScores = loadHighScores(storage);
    startLevel1(game.state);
    game.state.score = 220;
    game.state.accuracy = 82;
    game.state.highestCombo = 4;

    const result = updateHighScores(game.state, storage);
    assert.equal(result.isNewOverallBest, false);
    assert.equal(game.state.highScores.overallBest, 500);

    retryLevel1(game.state);
    assert.equal(game.state.highScores.overallBest, 500);
    returnToMenu(game.state);
    assert.equal(game.state.highScores.overallBest, 500);
  });

  it('20. tracks level-specific best scores independently across all five worlds', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    startLevel1(game.state);
    game.state.score = 310;
    updateHighScores(game.state, storage);

    startLevel4(game.state);
    game.state.score = 640;
    updateHighScores(game.state, storage);

    assert.equal(game.state.highScores.byLevel[1], 310);
    assert.equal(game.state.highScores.byLevel[4], 640);
    assert.equal(game.state.highScores.overallBest, 640);
  });

  it('21. scales completion rewards fairly by difficulty without inflating scores', () => {
    const makeFinished = (diff) => {
      const g = initializeGame();
      setDifficulty(g.state, diff);
      startLevel2(g.state);
      g.state.status = 'level-complete';
      g.state.score = 200;
      g.state.baseScore = 200;
      g.state.levelTimer = 20;
      g.state.accuracy = 90;
      g.state.highestCombo = 5;
      return calculateLevelReward(g.state);
    };

    const easyReward = makeFinished('easy');
    const normalReward = makeFinished('normal');
    const hardReward = makeFinished('hard');

    assert.ok(hardReward.total > normalReward.total);
    assert.ok(normalReward.total > easyReward.total);
    assert.ok(hardReward.total < normalReward.total * 2);
  });

  it('22. builds a complete finalPerformance summary object on level completion', () => {
    const game = initializeGame();
    startLevel3(game.state);
    game.state.memoryRound = 3;
    game.state.currentRound = 3;
    game.state.memorySequence = ['C', 'D', 'E', 'F', 'G'];
    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;

    for (const pitch of game.state.memorySequence) {
      submitMemoryNote(game.state, pitch);
    }

    const summary = calculateFinalScore(game.state);
    assert.equal(game.state.status, 'level-complete');
    assert.equal(summary.levelNumber, 3);
    assert.equal(summary.levelName, 'Echo Forest');
    assert.ok(summary.finalScore >= summary.baseScore);
    assert.ok(['S', 'A', 'B', 'C'].includes(summary.rating.grade));
    assert.ok(game.state.unlockedAchievements.includes('ECHO_EXPERT'));
  });

  it('23. triggers Phase 13 audio cues only when sound effects are enabled', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    assert.equal(playSoundEffect('combo-milestone', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('achievement', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('high-score', game.state, { bypassCooldown: true }), true);

    toggleSoundEffects(game.state);
    assert.equal(playSoundEffect('achievement', game.state, { bypassCooldown: true }), false);
    stopAllAudio(game.state);
  });

  it('24. preserves all Phase 1-12 features across scoring updates', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'normal');
    initLevel5(game.state);
    assert.equal(game.state.currentLevel, 5);
    assert.equal(game.state.status, 'final-intro');
    saveUnlockedAchievements(['FIRST_NOTE'], createMockStorage());
  });
});

describe('NOTE CATCHER - Phase 14 Health and Mistake System', () => {
  it('1. loads default initial health (3 HP) cleanly', () => {
    const game = initializeGame();
    assert.equal(game.state.currentHealth, 3);
    assert.equal(game.state.maxHealth, 3);
    assert.equal(getRemainingHealth(game.state), 3);
    assert.equal(game.state.lowHealthWarning, false);
    assert.equal(game.state.isGameOver, false);
  });

  it('2. applies Easy difficulty health setting (5 HP) and forgiving miss rules', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'easy');
    startLevel1(game.state);

    assert.equal(game.state.maxHealth, DIFFICULTY_HEALTH_SETTINGS.easy.maxHealth);
    assert.equal(game.state.currentHealth, 5);

    const miss1 = registerMistake(game.state, { kind: 'missed-note', reason: 'Missed 1' });
    assert.equal(miss1.healthLost, 0);
    assert.equal(game.state.currentHealth, 5);
  });

  it('3. applies Normal difficulty health setting (3 HP)', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'normal');
    startLevel2(game.state);

    assert.equal(game.state.maxHealth, DIFFICULTY_HEALTH_SETTINGS.normal.maxHealth);
    assert.equal(game.state.currentHealth, 3);
  });

  it('4. applies Hard difficulty health setting (2 HP) and strict mistake rules', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    startLevel4(game.state);

    assert.equal(game.state.maxHealth, DIFFICULTY_HEALTH_SETTINGS.hard.maxHealth);
    assert.equal(game.state.currentHealth, 2);

    const cfg = getHealthConfig('hard', 4);
    assert.equal(cfg.allowRoundRestore, false);
  });

  it('5. reduces health after an eligible mistake and syncs state counters', () => {
    const game = initializeGame();
    startLevel1(game.state);

    const res = registerMistake(game.state, {
      kind: 'incorrect-sequence',
      reason: 'Wrong note!',
    });

    assert.equal(res.protectedByShield, false);
    assert.equal(res.healthLost, 1);
    assert.equal(game.state.currentHealth, 2);
    assert.equal(game.state.lives, 2);
    assert.equal(game.state.totalMistakes, 1);
    assert.equal(game.state.currentRoundMistakes, 1);
    assert.equal(game.state.currentLevelMistakes, 1);
  });

  it('6. prevents health from becoming negative', () => {
    const game = initializeGame();
    startLevel1(game.state);

    reduceHealth(game.state, 99);
    assert.equal(game.state.currentHealth, 0);
    assert.equal(getRemainingHealth(game.state), 0);
  });

  it('7. restores health cleanly when allowed on Normal/Easy rounds', () => {
    const game = initializeGame();
    startLevel1(game.state);
    reduceHealth(game.state, 1);
    assert.equal(game.state.currentHealth, 2);

    const res = restoreHealth(game.state, 1, 'round-1');
    assert.equal(res.restored, true);
    assert.equal(game.state.currentHealth, 3);

    // Duplicate same-reward key must not restore twice
    reduceHealth(game.state, 1);
    const duplicate = restoreHealth(game.state, 1, 'round-1');
    assert.equal(duplicate.restored, false);
    assert.equal(game.state.currentHealth, 2);
  });

  it('8. prevents health restoration from exceeding maxHealth', () => {
    const game = initializeGame();
    startLevel2(game.state);
    assert.equal(game.state.currentHealth, 3);

    const res = restoreHealth(game.state, 5, 'round-bonus');
    assert.equal(game.state.currentHealth, 3);
    assert.equal(res.currentHealth <= game.state.maxHealth, true);
  });

  it('9. tracks mistakes across round, level, missed notes, and incorrect actions accurately', () => {
    const game = initializeGame();
    startLevel2(game.state);

    registerMistake(game.state, { kind: 'red-hazard', reason: 'Red' });
    registerMistake(game.state, { kind: 'missed-note', reason: 'Missed' });

    assert.equal(game.state.incorrectActions, 1);
    assert.equal(game.state.missedNotes, 1);
    assert.equal(game.state.totalMistakes, 2);
    assert.equal(game.state.currentRoundMistakes, 2);
    assert.equal(game.state.currentLevelMistakes, 2);
  });

  it('10. prevents duplicate mistake registration for the same gameplay event id', () => {
    const game = initializeGame();
    startLevel4(game.state);

    const first = registerMistake(game.state, {
      kind: 'obstacle',
      reason: 'Barrier hit',
      eventId: 'obs-hit-42',
    });
    const second = registerMistake(game.state, {
      kind: 'obstacle',
      reason: 'Barrier hit',
      eventId: 'obs-hit-42',
    });

    assert.equal(first.ignoredDuplicate, false);
    assert.equal(second.ignoredDuplicate, true);
    assert.equal(game.state.currentHealth, 2);
    assert.equal(game.state.totalMistakes, 1);
  });

  it('11. Shield Note activation prepares single-use protection cleanly', () => {
    const game = initializeGame();
    startLevel1(game.state);
    assert.equal(activateShield(game.state), true);
    assert.equal(game.state.shieldActive, true);
  });

  it('12. Shield protects against one eligible mistake without reducing health', () => {
    const game = initializeGame();
    startLevel4(game.state);
    activateShield(game.state);
    const startHealth = game.state.currentHealth;

    const res = registerMistake(game.state, { kind: 'obstacle', reason: 'Barrier' });
    assert.equal(res.protectedByShield, true);
    assert.equal(res.healthLost, 0);
    assert.equal(game.state.currentHealth, startHealth);
    assert.equal(game.state.shieldProtectedMistakes, 1);
  });

  it('13. Shield is consumed after protecting and allows subsequent mistakes to reduce health', () => {
    const game = initializeGame();
    startLevel2(game.state);
    activateShield(game.state);

    registerMistake(game.state, { kind: 'red-hazard', reason: 'Red' });
    assert.equal(game.state.shieldActive, false);
    assert.equal(game.state.currentHealth, 3);

    registerMistake(game.state, { kind: 'red-hazard', reason: 'Red 2' });
    assert.equal(game.state.currentHealth, 2);
  });

  it('14. Shield does not stack multiple layers when already active', () => {
    const game = initializeGame();
    startLevel1(game.state);
    assert.equal(activateShield(game.state), true);
    assert.equal(activateShield(game.state), false);

    registerMistake(game.state, { kind: 'incorrect-sequence', reason: 'Wrong' });
    assert.equal(game.state.shieldActive, false);
  });

  it('15. triggers lowHealthWarning when remaining health reaches 1', () => {
    const game = initializeGame();
    startLevel1(game.state);
    assert.equal(game.state.lowHealthWarning, false);

    reduceHealth(game.state, 2);
    assert.equal(game.state.currentHealth, 1);
    assert.equal(game.state.lowHealthWarning, true);
  });

  it('16. reaching zero health triggers game over state cleanly', () => {
    const game = initializeGame();
    startLevel2(game.state);

    registerMistake(game.state, { kind: 'red-hazard', reason: 'Red 1' });
    registerMistake(game.state, { kind: 'red-hazard', reason: 'Red 2' });
    const finalRes = registerMistake(game.state, { kind: 'red-hazard', reason: 'Red 3' });

    assert.equal(finalRes.gameOver, true);
    assert.equal(checkGameOver(game.state), true);
    assert.equal(game.state.currentHealth, 0);
    assert.equal(game.state.isGameOver, true);
    assert.equal(game.state.status, 'level-failed');
  });

  it('17. game-over state stops note spawning and active level updates cleanly', () => {
    const game = initializeGame();
    startLevel1(game.state);
    reduceHealth(game.state, 3);
    checkGameOver(game.state);
    game.state.status = 'level-failed';
    game.state.activeNotes = [];

    assert.equal(spawnLevel1Note(game.state), null);
    const prevTimer = game.state.levelTimer;
    updateLevel1(game.state, 1.0);
    assert.equal(game.state.levelTimer, prevTimer);
  });

  it('18. retry resets health, mistakes, warnings, and game-over flags without erasing achievements or high scores', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    startLevel1(game.state);
    game.state.unlockedAchievements = ['FIRST_NOTE'];
    game.state.highScores.overallBest = 500;

    registerMistake(game.state, { kind: 'incorrect-sequence', reason: 'Oops' });
    registerMistake(game.state, { kind: 'incorrect-sequence', reason: 'Oops 2' });
    assert.equal(game.state.status, 'level-failed');

    retryLevel1(game.state);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentHealth, 2);
    assert.equal(game.state.totalMistakes, 0);
    assert.equal(game.state.isGameOver, false);
    assert.equal(game.state.lowHealthWarning, false);
    assert.deepEqual(game.state.unlockedAchievements, ['FIRST_NOTE']);
    assert.equal(game.state.highScores.overallBest, 500);
  });

  it('19. enforces level-specific mistake tracking in Level 3 Echo Forest and Level 5 stages', () => {
    const l3 = initializeGame();
    startLevel3(l3.state);
    l3.state.memorySequence = ['C', 'E', 'G'];
    l3.state.memoryPreviewActive = false;
    l3.state.memoryInputActive = true;

    submitMemoryNote(l3.state, 'B');
    assert.equal(l3.state.incorrectSelections, 1);
    assert.equal(l3.state.currentHealth, 2);

    const l5 = initializeGame();
    initLevel5(l5.state);
    startFinalPerformance(l5.state);
    assert.equal(l5.state.currentHealth, 3);
  });

  it('20. integrates mistakes cleanly with accuracy calculations', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.targetSequence = ['C', 'E', 'G'];
    const catcher = game.state.player.catcher;

    spawnLevel1Note(game.state, { pitch: 'C', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);
    spawnLevel1Note(game.state, { pitch: 'A', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);

    assert.equal(game.state.accuracy, 50);
    assert.equal(game.state.currentHealth, 2);
  });

  it('21. resets active combo on mistakes while preserving Shield-protected combos', () => {
    const game = initializeGame();
    startLevel2(game.state);
    updateCombo(game.state);
    updateCombo(game.state);
    activateShield(game.state);

    registerMistake(game.state, { kind: 'red-hazard', reason: 'Protected' });
    assert.equal(game.state.currentCombo, 2);

    registerMistake(game.state, { kind: 'red-hazard', reason: 'Unprotected' });
    assert.equal(game.state.currentCombo, 0);
  });

  it('22. triggers Phase 14 health audio cues only when sound effects are enabled', () => {
    resetAudioManagerForTests();
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext });

    assert.equal(playSoundEffect('health-lost', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('low-health', game.state, { bypassCooldown: true }), true);
    assert.equal(playSoundEffect('health-restore', game.state, { bypassCooldown: true }), true);

    toggleSoundEffects(game.state);
    assert.equal(playSoundEffect('health-lost', game.state, { bypassCooldown: true }), false);
    stopAllAudio(game.state);
  });

  it('23. keeps all five levels functional end-to-end with the health system active', () => {
    const game = initializeGame();
    for (const startFn of [startLevel1, startLevel2, startLevel3, startLevel4]) {
      startFn(game.state);
      assert.equal(game.state.status, 'playing');
      assert.ok(game.state.currentHealth >= 1);
    }
    initLevel5(game.state);
    startFinalPerformance(game.state);
    assert.equal(game.state.status, 'playing');
    assert.ok(game.state.currentHealth >= 1);
  });

  it('24. resetHealth restores clean difficulty-based health independently', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'easy');
    resetHealth(game.state, 'easy', 1);
    assert.equal(game.state.currentHealth, 5);
    assert.equal(game.state.maxHealth, 5);

    resetHealth(game.state, 'hard', 4);
    assert.equal(game.state.currentHealth, 2);
    assert.equal(game.state.maxHealth, 2);
  });
});

describe('NOTE CATCHER - Phase 15 Professional HUD System', () => {
  it('1. initializes HUD snapshot cleanly from initial game state without mutating state', () => {
    const game = initializeGame();
    const hud = computeHudSnapshot(game.state);

    assert.equal(hud.top.levelNumber, 1);
    assert.equal(hud.top.levelName, 'Melody Garden');
    assert.equal(hud.top.difficulty, 'NORMAL');
    assert.equal(hud.top.score, 0);
    assert.equal(hud.top.highScore, 0);
    assert.equal(hud.status.currentHealth, 3);
    assert.equal(hud.status.maxHealth, 3);
    assert.equal(hud.status.comboText, '0 (x1)');
  });

  it('2. displays accurate level names across all five musical worlds', () => {
    const game = initializeGame();
    const expectedNames = {
      1: 'Melody Garden',
      2: 'Neon Beat City',
      3: 'Echo Forest',
      4: 'Cosmic Rhythm',
      5: 'The Final Symphony',
    };
    for (let lvl = 1; lvl <= 5; lvl += 1) {
      game.state.currentLevel = lvl;
      assert.equal(computeHudSnapshot(game.state).top.levelName, expectedNames[lvl]);
    }
  });

  it('3. updates score immediately when score changes', () => {
    const game = initializeGame();
    startLevel1(game.state);
    addScore(game.state, 25, { applyCombo: false });

    const hud = computeHudSnapshot(game.state);
    assert.equal(hud.top.score, 25);
  });

  it('4. displays highest score between stored records and live run score', () => {
    const game = initializeGame();
    game.state.highScores.overallBest = 320;
    startLevel2(game.state);
    assert.equal(computeHudSnapshot(game.state).top.highScore, 320);

    addScore(game.state, 400, { applyCombo: false });
    assert.equal(computeHudSnapshot(game.state).top.highScore, 400);
  });

  it('5. formats timer cleanly and flags low-time warnings at <= 15s during play', () => {
    assert.equal(formatHudTime(90), '01:30');
    assert.equal(formatHudTime(0), '00:00');

    const game = initializeGame();
    startLevel1(game.state);
    assert.equal(computeHudSnapshot(game.state).top.isLowTimeWarning, false);

    game.state.levelTimer = 12;
    const lowHud = computeHudSnapshot(game.state);
    assert.equal(lowHud.top.formattedTime, '00:12');
    assert.equal(lowHud.top.isLowTimeWarning, true);
  });

  it('6. displays selected difficulty clearly across Easy, Normal, and Hard', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    assert.equal(computeHudSnapshot(game.state).top.difficulty, 'HARD');

    setDifficulty(game.state, 'easy');
    assert.equal(computeHudSnapshot(game.state).top.difficulty, 'EASY');
  });

  it('7. updates health icons, numeric health, and low-health warning accurately', () => {
    const game = initializeGame();
    startLevel1(game.state);
    reduceHealth(game.state, 2);

    const hud = computeHudSnapshot(game.state);
    assert.equal(hud.status.currentHealth, 1);
    assert.equal(hud.status.maxHealth, 3);
    assert.equal(hud.status.healthText, '\u2665\u2661\u2661 1/3');
    assert.equal(hud.status.lowHealthWarning, true);
  });

  it('8. updates Shield HUD status cleanly when activated and consumed', () => {
    const game = initializeGame();
    startLevel2(game.state);
    assert.equal(computeHudSnapshot(game.state).status.shieldActive, false);

    activateShield(game.state);
    const activeHud = computeHudSnapshot(game.state);
    assert.equal(activeHud.status.shieldActive, true);
    assert.equal(activeHud.status.shieldText, 'Shield Ready');

    registerMistake(game.state, { kind: 'red-hazard', reason: 'Red' });
    assert.equal(computeHudSnapshot(game.state).status.shieldActive, false);
  });

  it('9. updates currentCombo and comboMultiplier on streaks and resets', () => {
    const game = initializeGame();
    startLevel1(game.state);
    for (let i = 0; i < 5; i += 1) {
      updateCombo(game.state);
    }
    const streakHud = computeHudSnapshot(game.state);
    assert.equal(streakHud.status.currentCombo, 5);
    assert.equal(streakHud.status.comboMultiplier, 2);
    assert.equal(streakHud.status.comboText, '5 (x2)');

    resetCombo(game.state);
    assert.equal(computeHudSnapshot(game.state).status.comboText, '0 (x1)');
  });

  it('10. displays live accuracy percentage cleanly', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.targetSequence = ['C', 'E', 'G'];
    const catcher = game.state.player.catcher;

    spawnLevel1Note(game.state, { pitch: 'C', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);
    spawnLevel1Note(game.state, { pitch: 'B', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);

    assert.equal(computeHudSnapshot(game.state).status.accuracyText, '50%');
  });

  it('11. displays mistake counters cleanly across levels', () => {
    const game = initializeGame();
    startLevel4(game.state);
    registerMistake(game.state, { kind: 'obstacle', reason: 'Hit' });

    const hud = computeHudSnapshot(game.state);
    assert.equal(hud.status.totalMistakes, 1);
    assert.equal(hud.status.mistakesText, 'Mistakes: 1 / 5');
  });

  it('12. computes accurate bounded level progress percentage without misleading values', () => {
    const game = initializeGame();
    startLevel2(game.state);
    game.state.laneProgress = 3;
    game.state.requiredNotes = 6;

    const hud = computeHudSnapshot(game.state);
    assert.equal(hud.progress.collectedRequired, 3);
    assert.equal(hud.progress.remainingRequired, 3);
    assert.equal(hud.progress.progressPercent, 50);
  });

  it('13. exposes Level 1 Melody Garden sequence and remaining notes cleanly', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.targetSequence = ['C', 'E', 'G'];
    game.state.sequenceProgress = 1;

    const hud = computeHudSnapshot(game.state);
    assert.equal(hud.levelSpecific.mode, 'sequence');
    assert.equal(hud.levelSpecific.nextPitch, 'E');
    assert.equal(hud.levelSpecific.remaining, 2);
    assert.ok(hud.progress.objectiveText.includes('E'));
  });

  it('14. exposes Level 2 Neon Beat City active lane and lane progress cleanly', () => {
    const game = initializeGame();
    startLevel2(game.state);
    switchLane(game.state, 1);
    game.state.laneProgress = 2;

    const hud = computeHudSnapshot(game.state);
    assert.equal(hud.levelSpecific.mode, 'lanes');
    assert.equal(hud.levelSpecific.activeLane, 2);
    assert.equal(hud.levelSpecific.laneLabel, 'LANE 3');
    assert.equal(hud.levelSpecific.collected, 2);
  });

  it('15. exposes Level 3 Echo Forest playback/input phase and pattern step cleanly', () => {
    const game = initializeGame();
    startLevel3(game.state);
    const previewHud = computeHudSnapshot(game.state);
    assert.equal(previewHud.levelSpecific.mode, 'memory');
    assert.equal(previewHud.levelSpecific.phase, 'Watch Pattern');

    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;
    game.state.memoryProgress = 2;
    const inputHud = computeHudSnapshot(game.state);
    assert.equal(inputHud.levelSpecific.phase, 'Your Turn');
    assert.equal(inputHud.levelSpecific.step, 2);
  });

  it('16. exposes Level 4 Cosmic Rhythm path, gravity direction, and obstacle awareness cleanly', () => {
    const game = initializeGame();
    startLevel4(game.state);
    activateGravityShift(game.state);

    const hud = computeHudSnapshot(game.state);
    assert.equal(hud.levelSpecific.mode, 'cosmic');
    assert.equal(hud.levelSpecific.gravityDirection, 'reversed');
    assert.equal(hud.levelSpecific.gravityShiftActive, true);
    assert.ok(hud.levelSpecific.obstacleCount >= 1);
  });

  it('17. exposes Level 5 Final Symphony stages, stage progress, and Final Melody status cleanly', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    advanceFinalStage(game.state, 2);
    addScore(game.state, 180, { applyCombo: false });

    const hud = computeHudSnapshot(game.state);
    assert.equal(hud.levelSpecific.mode, 'symphony');
    assert.equal(hud.levelSpecific.finalStage, 2);
    assert.equal(hud.levelSpecific.totalStages, 4);
    assert.equal(hud.levelSpecific.overallScore, 180);
  });

  it('18. shows pause controls and hides active gameplay banners consistently when paused', () => {
    const game = initializeGame();
    startLevel1(game.state);
    assert.equal(computeHudSnapshot(game.state).controls.pauseAllowed, true);

    pauseGame(game.state);
    const pausedHud = computeHudSnapshot(game.state);
    assert.equal(pausedHud.top.status, 'paused');
    assert.equal(pausedHud.controls.isPaused, true);
    assert.equal(pausedHud.controls.pauseAllowed, false);
  });

  it('19. updates HUD completely on level transitions cleanly', () => {
    const game = initializeGame();
    startLevel1(game.state);
    assert.equal(computeHudSnapshot(game.state).top.levelNumber, 1);

    startLevel4(game.state);
    const l4Hud = computeHudSnapshot(game.state);
    assert.equal(l4Hud.top.levelNumber, 4);
    assert.equal(l4Hud.top.levelName, 'Cosmic Rhythm');
    assert.equal(l4Hud.levelSpecific.mode, 'cosmic');
  });

  it('20. resets HUD progress and counters after restarting a level', () => {
    const game = initializeGame();
    startLevel1(game.state);
    addScore(game.state, 90, { applyCombo: false });
    registerMistake(game.state, { kind: 'incorrect-sequence', reason: 'Wrong' });

    retryLevel1(game.state);
    const resetHud = computeHudSnapshot(game.state);
    assert.equal(resetHud.top.score, 0);
    assert.equal(resetHud.status.currentHealth, 3);
    assert.equal(resetHud.status.totalMistakes, 0);
    assert.equal(resetHud.progress.collectedRequired, 0);
  });

  it('21. HUD presenter skips redundant DOM writes when state values have not changed', () => {
    let textWriteCount = 0;
    const makeEl = () => {
      let val = '';
      return {
        hidden: false,
        style: { width: '' },
        classList: { toggle() {} },
        get textContent() {
          return val;
        },
        set textContent(next) {
          textWriteCount += 1;
          val = next;
        },
      };
    };

    const mockElements = {
      hudLevel: makeEl(),
      hudLevelName: makeEl(),
      hudDifficulty: makeEl(),
      hudHealth: makeEl(),
      hudHealthPill: makeEl(),
      hudRound: makeEl(),
      hudScore: makeEl(),
      hudCombo: makeEl(),
      hudBest: makeEl(),
      hudAccuracy: makeEl(),
      hudTimer: makeEl(),
      hudTimerPill: makeEl(),
      hudStatus: makeEl(),
      hudPauseBtn: makeEl(),
      levelWorldTag: makeEl(),
      roundLabel: makeEl(),
      objectiveLabel: makeEl(),
      levelProgressText: makeEl(),
      levelProgressFill: makeEl(),
      progressLabel: makeEl(),
      comboLabel: makeEl(),
      mistakesLabel: makeEl(),
      missedLabel: makeEl(),
      lowHealthPill: makeEl(),
      pauseBtn: makeEl(),
      beatIndicatorPill: makeEl(),
      sequenceRow: makeEl(),
      laneRow: makeEl(),
      memoryRow: makeEl(),
      cosmicRow: makeEl(),
      finalProgressRow: makeEl(),
      slowMoPill: makeEl(),
      shieldPill: makeEl(),
      powerUpMsgPill: makeEl(),
      powerUpBar: makeEl(),
    };

    const game = initializeGame();
    startLevel1(game.state);
    const presenter = createHudPresenter();

    presenter.render(game.state, mockElements);
    const writesAfterFirstRender = textWriteCount;
    assert.ok(writesAfterFirstRender > 0);

    presenter.render(game.state, mockElements);
    assert.equal(textWriteCount, writesAfterFirstRender);
  });

  it('22. preserves all Phase 1-14 systems with HUD presentation isolated from gameplay logic', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    startLevel1(game.state);
    const snapshotBefore = JSON.stringify(game.state);
    computeHudSnapshot(game.state);
    const snapshotAfter = JSON.stringify(game.state);

    assert.equal(snapshotAfter, snapshotBefore);
  });
});

describe('NOTE CATCHER - Phase 16 Professional Level Selection System', () => {
  it('1. opens and initializes the level selection screen cleanly', () => {
    const game = initializeGame();
    openLevelSelect(game.state);

    assert.equal(game.state.status, 'level-select');
    assert.equal(game.state.selectedLevel, 1);
    assert.deepEqual(game.state.unlockedLevels, [1]);
  });

  it('2. displays all five level cards with unique numbers and themes', () => {
    const game = initializeGame();
    const cards = getAllLevelCards(game.state);

    assert.equal(cards.length, 5);
    assert.deepEqual(
      cards.map((c) => c.levelNumber),
      [1, 2, 3, 4, 5]
    );
    assert.equal(new Set(cards.map((c) => c.theme)).size, 5);
  });

  it('3. displays accurate level titles across all five cards', () => {
    const expectedTitles = [
      'Melody Garden',
      'Neon Beat City',
      'Echo Forest',
      'Cosmic Rhythm',
      'The Final Symphony',
    ];
    assert.deepEqual(
      LEVEL_METADATA.map((m) => m.title),
      expectedTitles
    );
  });

  it('4. displays clear level descriptions and mechanics for every world', () => {
    const game = initializeGame();
    const cards = getAllLevelCards(game.state);
    for (const card of cards) {
      assert.ok(card.description.length >= 15);
      assert.ok(card.mechanic.length >= 5);
      assert.ok(card.unlockRequirement.length >= 5);
    }
  });

  it('5. starts with Level 1 unlocked and Levels 2-5 locked by default', () => {
    const game = initializeGame();
    assert.equal(isLevelUnlocked(game.state, 1), true);
    assert.equal(isLevelUnlocked(game.state, 2), false);
    assert.equal(isLevelUnlocked(game.state, 3), false);
    assert.equal(isLevelUnlocked(game.state, 4), false);
    assert.equal(isLevelUnlocked(game.state, 5), false);
  });

  it('6. prevents starting locked levels and returns the unlock requirement', () => {
    const game = initializeGame();
    const check2 = canStartLevel(game.state, 2);
    const check5 = canStartLevel(game.state, 5);

    assert.equal(check2.allowed, false);
    assert.ok(check2.reason.includes('Level 1'));
    assert.equal(check5.allowed, false);
    assert.ok(check5.reason.includes('Level 4'));
  });

  it('7. completing Level 1 unlocks Level 2 immediately', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.currentRound = 3;
    game.state.targetSequence = ['C', 'D', 'E', 'F', 'G'];
    game.state.sequenceProgress = 4;
    game.state.score = 120;
    const catcher = game.state.player.catcher;

    spawnLevel1Note(game.state, { pitch: 'G', type: 'normal', x: catcher.x, y: catcher.y });
    updateLevel1(game.state, 0.016);

    assert.equal(game.state.status, 'level-complete');
    assert.equal(isLevelUnlocked(game.state, 2), true);
    assert.equal(canStartLevel(game.state, 2).allowed, true);
  });

  it('8. completing Level 2 unlocks Level 3', () => {
    const unlocked = computeUnlockedLevels([1, 2]);
    assert.deepEqual(unlocked, [1, 2, 3]);
  });

  it('9. completing Level 3 unlocks Level 4', () => {
    const unlocked = computeUnlockedLevels([1, 2, 3]);
    assert.deepEqual(unlocked, [1, 2, 3, 4]);
  });

  it('10. completing Level 4 unlocks Level 5', () => {
    const unlocked = computeUnlockedLevels([1, 2, 3, 4]);
    assert.deepEqual(unlocked, [1, 2, 3, 4, 5]);
  });

  it('11. selecting a level card updates selectedLevel and preview details cleanly', () => {
    const game = initializeGame();
    openLevelSelect(game.state);
    const preview = selectLevelCard(game.state, 3);

    assert.equal(game.state.selectedLevel, 3);
    assert.equal(preview.title, 'Echo Forest');
    assert.equal(preview.unlocked, false);
  });

  it('12. selecting a level card never starts gameplay automatically', () => {
    const game = initializeGame();
    openLevelSelect(game.state);
    selectLevelCard(game.state, 1);

    assert.equal(game.state.status, 'level-select');
  });

  it('13. Play check allows starting unlocked levels and rejects locked ones cleanly', () => {
    const game = initializeGame();
    openLevelSelect(game.state);
    assert.equal(canStartLevel(game.state, 1).allowed, true);

    game.state.levelsCompleted = [1, 2];
    syncUnlockedLevels(game.state);
    assert.equal(canStartLevel(game.state, 3).allowed, true);
    assert.equal(canStartLevel(game.state, 4).allowed, false);
  });

  it('14. integrates Phase 11 difficulty selection inside level selection metadata', () => {
    const game = initializeGame();
    setDifficulty(game.state, 'hard');
    const card = getLevelCardData(game.state, 1);

    assert.equal(card.difficultyLabel, 'HARD');
    assert.equal(game.state.selectedDifficulty, 'hard');
  });

  it('15. displays per-level best scores accurately on cards and previews', () => {
    const game = initializeGame();
    game.state.highScores.byLevel[2] = 485;
    game.state.levelsCompleted = [1];
    syncUnlockedLevels(game.state);

    const card2 = getLevelCardData(game.state, 2);
    assert.equal(card2.bestScore, 485);
    assert.equal(card2.unlocked, true);
  });

  it('16. tracks overall completion status, unlocked count, and overall progress percentage', () => {
    const game = initializeGame();
    game.state.levelsCompleted = [1, 2];
    game.state.unlockedAchievements = ['FIRST_NOTE', 'MELODY_MASTER', 'NEON_CHAMPION'];
    syncUnlockedLevels(game.state);

    const summary = getProgressSummary(game.state);
    assert.equal(summary.completedCount, 2);
    assert.equal(summary.totalLevels, 5);
    assert.equal(summary.unlockedCount, 3);
    assert.equal(summary.overallProgressPercent, 40);
    assert.equal(summary.totalRewardsCount, 3);
  });

  it('17. saves and restores player progress safely across sessions', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    game.state.levelsCompleted = [1, 2];
    game.state.highScores.byLevel[1] = 290;
    game.state.highScores.byLevel[2] = 410;
    setDifficulty(game.state, 'hard');
    game.state.unlockedAchievements = ['FIRST_NOTE', 'MELODY_MASTER'];
    syncUnlockedLevels(game.state);

    saveProgress(game.state, storage);

    const freshGame = initializeGame();
    const restored = applySavedProgress(freshGame.state, storage);

    assert.equal(restored.version, PROGRESS_SAVE_VERSION);
    assert.deepEqual(freshGame.state.levelsCompleted, [1, 2]);
    assert.deepEqual(freshGame.state.unlockedLevels, [1, 2, 3]);
    assert.equal(freshGame.state.highScores.byLevel[1], 290);
    assert.equal(freshGame.state.highScores.byLevel[2], 410);
    assert.equal(freshGame.state.selectedDifficulty, 'hard');
    assert.ok(freshGame.state.unlockedAchievements.includes('MELODY_MASTER'));
  });

  it('18. handles missing, unavailable, or corrupted saved progress data safely', () => {
    const corruptStorage = {
      getItem: () => '{not valid json',
      setItem: () => {},
    };
    const loaded = loadProgress(corruptStorage);
    assert.deepEqual(loaded.unlockedLevels, [1]);
    assert.deepEqual(loaded.levelsCompleted, []);

    const game = initializeGame();
    applySavedProgress(game.state, corruptStorage);
    assert.equal(isLevelUnlocked(game.state, 1), true);
  });

  it('19. back navigation to main menu preserves unlocked progress and records', () => {
    const game = initializeGame();
    game.state.levelsCompleted = [1];
    syncUnlockedLevels(game.state);
    openLevelSelect(game.state);
    selectLevelCard(game.state, 2);
    returnToMenu(game.state);

    assert.equal(game.state.status, 'menu');
    assert.deepEqual(game.state.levelsCompleted, [1]);
    assert.deepEqual(game.state.unlockedLevels, [1, 2]);
  });

  it('20. resetProgress restores initial progression cleanly when explicitly requested', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    game.state.levelsCompleted = [1, 2, 3];
    syncUnlockedLevels(game.state);
    saveProgress(game.state, storage);

    resetProgress(game.state, storage);
    assert.deepEqual(game.state.levelsCompleted, []);
    assert.deepEqual(game.state.unlockedLevels, [1]);
    assert.equal(game.state.selectedLevel, 1);
  });

  it('21. preserves existing Phase 1-15 level start, pause, and retry functionality', () => {
    const game = initializeGame();
    startLevel2(game.state);
    pauseGame(game.state);
    assert.equal(game.state.status, 'paused');
    resumeGame(game.state);
    assert.equal(game.state.status, 'playing');
    retryLevel2(game.state);
    assert.equal(game.state.currentLevel, 2);
  });

  it('22. computeHudSnapshot remains consistent with Level Selection state transitions', () => {
    const game = initializeGame();
    openLevelSelect(game.state);
    const snap = computeHudSnapshot(game.state);
    assert.equal(snap.top.status, 'level-select');
    assert.equal(snap.controls.pauseAllowed, false);
  });
});

describe('NOTE CATCHER - Phase 17 Advanced Animations and Visual Effects', () => {
  it('1. animation and VFX manager initializes cleanly with pre-allocated pools', () => {
    const vfx = createEffectsManager();
    assert.equal(vfx.particles.length, MAX_PARTICLE_POOL_SIZE);
    assert.equal(vfx.getActiveParticleCount(), 0);
    assert.equal(vfx.playerAnim.mode, 'idle');
    assert.equal(vfx.reducedEffects, false);
  });

  it('2. computes smooth player idle breathing animation when stationary', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel1(game.state);
    game.state.player.direction = 'idle';

    const frameA = computePlayerAnimation(vfx, game.state, 0.25, 0.016);
    const frameB = computePlayerAnimation(vfx, game.state, 0.85, 0.016);
    assert.equal(frameA.mode, 'idle');
    assert.notEqual(frameA.bobY, frameB.bobY);
  });

  it('3. computes player movement stride and directional tilt during motion', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel1(game.state);
    game.state.player.direction = 'right';
    game.state.player.animTime = 0.2;

    const frame = computePlayerAnimation(vfx, game.state, 0.5, 0.016);
    assert.equal(frame.mode, 'move');
    assert.ok(frame.tiltRad > 0);
  });

  it('4. triggers squash-and-stretch catch animation and recovers smoothly', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel1(game.state);

    triggerPlayerAnimation(vfx, 'catch');
    assert.ok(vfx.playerAnim.catchFlash > 0);

    const frame = computePlayerAnimation(vfx, game.state, 0.1, 0.016);
    assert.ok(frame.scaleX > 1 || frame.scaleY < 1);

    updateEffectsManager(vfx, game.state, 1.0, 1.0);
    assert.equal(vfx.playerAnim.catchFlash, 0);
  });

  it('5. triggers Normal note collection particles and floating +10 score popup', () => {
    const vfx = createEffectsManager();
    emitNoteCollectionEffect(vfx, { type: 'normal', color: '#38f2e5' }, 200, 300, '+10');

    assert.ok(vfx.getActiveParticleCount() > 0);
    assert.ok(vfx.floatingTexts.some((t) => t.active && t.text === '+10'));
  });

  it('6. triggers Bonus note sparkle animation and star burst particles', () => {
    const vfx = createEffectsManager();
    const noteAnim = getNoteAnimationTransform({ id: 1, type: 'bonus' }, 0.5, false);
    assert.ok(noteAnim.sparklesCount >= 3);

    emitNoteCollectionEffect(vfx, { type: 'bonus', color: '#ffd166' }, 300, 260, '+50 BONUS!');
    assert.ok(vfx.particles.some((p) => p.active && p.shape === 'star'));
  });

  it('7. computes Slow-Motion note rotation wave and slow-motion visual state', () => {
    const vfx = createEffectsManager();
    const t1 = getNoteAnimationTransform({ id: 2, type: 'slow-motion' }, 0.2, false);
    const t2 = getNoteAnimationTransform({ id: 2, type: 'slow-motion' }, 1.2, false);

    assert.notEqual(t1.timeRingAngle, t2.timeRingAngle);
    emitNoteCollectionEffect(vfx, { type: 'slow-motion', color: '#38bdf8' }, 150, 240, 'SLOW-MO!');
    assert.ok(vfx.rings.some((r) => r.active));
  });

  it('8. triggers Shield note protective ring and shield-consumed flash cleanly', () => {
    const vfx = createEffectsManager();
    triggerPlayerAnimation(vfx, 'shield');
    assert.ok(vfx.playerAnim.shieldPulse > 0);

    emitNoteCollectionEffect(vfx, { type: 'shield', color: '#34d399' }, 220, 250, 'SHIELD ON!');
    assert.ok(vfx.getActiveParticleCount() > 0);
  });

  it('9. triggers Mystery note spinning halo and distinctive reward reveal burst', () => {
    const vfx = createEffectsManager();
    const anim = getNoteAnimationTransform({ id: 3, type: 'mystery' }, 0.6, false);
    assert.notEqual(anim.spinAngle, 0);

    emitNoteCollectionEffect(vfx, { type: 'mystery', color: '#c084fc' }, 240, 280, '+30 MYSTERY!');
    assert.ok(vfx.particles.some((p) => p.active && p.color === '#e879f9'));
  });

  it('10. creates particles smoothly inside the reusable object pool', () => {
    const vfx = createEffectsManager();
    const count = emitParticles(vfx, 100, 120, '#ffd166', { count: 6 });
    const active = vfx.getActiveParticleCount();
    assert.equal(count, 6);
    assert.equal(active, 6);
  });

  it('11. automatically removes expired particles as elapsed time advances', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    emitNoteCollectionEffect(vfx, { type: 'normal', color: '#38f2e5' }, 100, 100, '+10');
    assert.ok(vfx.getActiveParticleCount() > 0);

    for (let i = 0; i < 30; i += 1) {
      updateEffectsManager(vfx, game.state, i * 0.1, 0.1);
    }
    assert.equal(vfx.getActiveParticleCount(), 0);
  });

  it('12. enforces hard particle cap (never exceeds MAX_PARTICLE_POOL_SIZE)', () => {
    const vfx = createEffectsManager();
    for (let i = 0; i < 40; i += 1) {
      emitNoteCollectionEffect(vfx, { type: 'bonus', color: '#ffd166' }, 200, 200, '+50');
    }
    assert.ok(vfx.particles.length <= MAX_PARTICLE_POOL_SIZE);
    assert.ok(vfx.getActiveParticleCount() <= MAX_PARTICLE_POOL_SIZE);
  });

  it('13. produces Level 1 Melody Garden ambient petals & sunlight glow', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel1(game.state);
    const frame = getLevelEffectFrame(vfx, game.state, 0.8);

    assert.equal(frame.theme, 'garden');
    assert.ok(frame.ambientGlow >= 0);
  });

  it('14. produces Level 2 Neon Beat City beat-synchronized pulse and lane activation flash', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel2(game.state);
    game.state.beatPulse = 0.85;
    triggerLanePulse(vfx, 2);

    const frame = getLevelEffectFrame(vfx, game.state, 0.5);
    assert.equal(frame.theme, 'neon');
    assert.ok(frame.laneAlphas[2] > 0);
    assert.ok(frame.beatGlow > 0);
  });

  it('15. produces Level 3 Echo Forest firefly luminescence and pattern pulse', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel3(game.state);
    const frame = getLevelEffectFrame(vfx, game.state, 1.2);

    assert.equal(frame.theme, 'forest');
    assert.ok(frame.fireflyIntensity > 0);
  });

  it('16. produces Level 4 Cosmic Rhythm starlight twinkle and gravity-shift effect', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel4(game.state);
    activateGravityShift(game.state);
    const frame = getLevelEffectFrame(vfx, game.state, 0.7);

    assert.equal(frame.theme, 'cosmic');
    assert.equal(frame.gravityActive, true);
    assert.ok(frame.gravityAlpha > 0);
  });

  it('17. produces Level 5 The Final Symphony royal spotlight beams and celebration readiness', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state);
    game.state.beatPulse = 0.9;
    const frame = getLevelEffectFrame(vfx, game.state, 1.0);

    assert.equal(frame.theme, 'symphony');
    assert.ok(frame.spotlightAlpha > 0);
  });

  it('18. emits dedicated combo milestone ring and burst without modifying score state', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel1(game.state);
    game.state.score = 150;

    emitComboMilestoneEffect(vfx, 300, 320, 2);
    assert.equal(game.state.score, 150);
    assert.ok(vfx.floatingTexts.some((t) => t.active && t.text.includes('COMBO x2')));
    assert.ok(vfx.rings.some((r) => r.active));
  });

  it('19. emits score increase popup without duplicating points', () => {
    const vfx = createEffectsManager();
    emitScorePopupEffect(vfx, 250, 310, '+50 BONUS!', '#ffd166');
    const popups = vfx.floatingTexts.filter((t) => t.active && t.text === '+50 BONUS!');
    assert.equal(popups.length, 1);
  });

  it('20. triggers smooth level transitions cleanly and blocks duplicate overlapping transitions', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    startLevel1(game.state);

    const started = startLevelTransition(vfx, 'Level 1: Melody Garden', 'Catch the sequence!');
    const duplicate = startLevelTransition(vfx, 'Level 1: Melody Garden', 'Catch the sequence!');

    assert.equal(started, true);
    assert.equal(duplicate, false);
    assert.equal(vfx.transition.active, true);

    updateEffectsManager(vfx, game.state, 1.0, 0.8);
    assert.equal(vfx.transition.active, false);
  });

  it('21. reduced-effects mode scales down particles/blurs and persists safely', () => {
    const storage = createMockStorage();
    const vfx = createEffectsManager();
    setReducedEffects(vfx, true, storage);

    assert.equal(vfx.reducedEffects, true);
    assert.equal(loadReducedEffectsSetting(storage), true);

    const normalVfx = createEffectsManager();
    emitNoteCollectionEffect(normalVfx, { type: 'bonus', color: '#ffd166' }, 200, 200, '+50');
    emitNoteCollectionEffect(vfx, { type: 'bonus', color: '#ffd166' }, 200, 200, '+50');

    assert.ok(vfx.getActiveParticleCount() <= normalVfx.getActiveParticleCount());
    assert.equal(getNoteAnimationTransform({ id: 1, type: 'normal' }, 0.5, true).glowBlur <= 6, true);
  });

  it('22. preserves all Phase 1-16 systems alongside full Phase 17 VFX updates', () => {
    const vfx = createEffectsManager();
    const game = initializeGame();
    setDifficulty(game.state, 'normal');
    startLevel1(game.state);
    triggerPlayerAnimation(vfx, 'mistake');
    triggerPlayerAnimation(vfx, 'celebrate');
    updateEffectsManager(vfx, game.state, 0.1, 0.016);

    assert.equal(game.state.currentLevel, 1);
    assert.equal(game.state.status, 'playing');
  });
});

describe('NOTE CATCHER - Phase 18 Professional Win, Lose and Pause Screens', () => {
  it('1. Victory screen appears cleanly with level metadata after valid completion', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.score = 180;
    game.state.accuracy = 92;
    game.state.stars = 3;
    game.state.status = 'level-complete';
    game.state.levelsCompleted.push(1);
    finalizeLevelCompletion(game.state, createMockStorage());

    const vm = getVictoryScreenData(game.state);
    assert.equal(vm.visible, true);
    assert.equal(vm.levelNumber, 1);
    assert.equal(vm.levelName, 'Melody Garden');
    assert.equal(vm.tag, 'LEVEL 1 COMPLETE!');
    assert.equal(vm.heading, 'Melody Garden Cleared');
    assert.ok(vm.completionMessage.length > 0);
  });

  it('2. Victory screen completion reward does not award or trigger twice', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    startLevel2(game.state);
    game.state.score = 220;
    game.state.accuracy = 96;
    game.state.status = 'level-complete';
    game.state.levelsCompleted.push(2);

    finalizeLevelCompletion(game.state, storage);
    const scoreAfterFirst = game.state.score;
    const rewardAfterFirst = game.state.completionReward.total;

    finalizeLevelCompletion(game.state, storage);
    assert.equal(game.state.score, scoreAfterFirst);
    assert.equal(game.state.completionReward.total, rewardAfterFirst);
    assert.equal(game.state.completionRewardAwarded, true);
  });

  it('3. Victory screen displays the exact final score and base/bonus breakdown', () => {
    const game = initializeGame();
    startLevel1(game.state);
    addScore(game.state, 100, { applyCombo: false });
    game.state.accuracy = 90;
    game.state.status = 'level-complete';
    finalizeLevelCompletion(game.state, createMockStorage());

    const vm = getVictoryScreenData(game.state);
    assert.equal(vm.finalScore, game.state.score);
    assert.equal(vm.baseScore, game.state.baseScore);
    assert.equal(vm.bonusScore, game.state.bonusScore);
  });

  it('4. Victory screen displays accurate saved best score for the level', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.highScores.byLevel[1] = 750;
    game.state.score = 320;
    game.state.status = 'level-complete';

    const vm = getVictoryScreenData(game.state);
    assert.equal(vm.bestScore, 750);
  });

  it('5. Victory screen displays accuracy percentage, highest combo, and total mistakes', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.accuracy = 88;
    game.state.highestCombo = 14;
    game.state.totalMistakes = 2;
    game.state.status = 'level-complete';

    const vm = getVictoryScreenData(game.state);
    assert.equal(vm.accuracy, 88);
    assert.equal(vm.highestCombo, 14);
    assert.equal(vm.totalMistakes, 2);
  });

  it('6. Victory screen displays the correct earned S/A/B/C rating', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.accuracy = 96;
    game.state.status = 'level-complete';
    finalizeLevelCompletion(game.state, createMockStorage());
    assert.equal(getVictoryScreenData(game.state).rating.grade, 'S');

    game.state.accuracy = 87;
    game.state.levelRating = null;
    assert.equal(getVictoryScreenData(game.state).rating.grade, 'A');

    game.state.accuracy = 74;
    assert.equal(getVictoryScreenData(game.state).rating.grade, 'B');

    game.state.accuracy = 55;
    assert.equal(getVictoryScreenData(game.state).rating.grade, 'C');
  });

  it('7. Victory screen displays earned rewards and achievements unlocked during completion', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    startLevel1(game.state);
    game.state.caughtNotes = 1;
    game.state.score = 200;
    game.state.accuracy = 100;
    game.state.status = 'level-complete';
    game.state.levelsCompleted.push(1);

    finalizeLevelCompletion(game.state, storage);
    const vm = getVictoryScreenData(game.state);
    assert.ok(vm.rewardBonus > 0);
    assert.ok(vm.achievementsUnlocked.some((a) => a.id === 'MELODY_MASTER'));
    assert.ok(vm.achievementsUnlocked.some((a) => a.id === 'PERFECT_PERFORMANCE'));
  });

  it('8. Next Level advances only to unlocked levels and never starts a locked level', () => {
    const game = initializeGame();
    startLevel1(game.state);
    game.state.status = 'level-complete';

    // Without Level 1 completed, Level 2 is locked
    const blocked = safeNextLevelFromVictory(game.state);
    assert.equal(blocked.started, false);
    assert.equal(game.state.currentLevel, 1);

    // After Level 1 completes, Level 2 unlocks and starts safely
    game.state.levelsCompleted.push(1);
    const ctrl = createScreenController();
    const vfx = createEffectsManager();
    const allowed = ctrl.advanceNextLevel(game.state, vfx);
    assert.equal(allowed.started, true);
    assert.equal(game.state.currentLevel, 2);
    assert.equal(game.state.status, 'playing');
  });

  it('9. Final Level 5 completion renders the special Final Completion Screen with real saved stats', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    initLevel5(game.state);
    game.state.levelsCompleted = [1, 2, 3, 4, 5];
    game.state.score = 1200;
    game.state.caughtNotes = 42;
    game.state.totalMistakes = 1;
    game.state.accuracy = 97;
    game.state.highestCombo = 22;
    game.state.stars = 3;
    game.state.finalVictory = true;
    game.state.status = 'level-complete';
    finalizeLevelCompletion(game.state, storage);

    assert.equal(getVictoryScreenData(game.state).visible, false);
    const finalVm = getFinalCompletionScreenData(game.state);
    assert.equal(finalVm.visible, true);
    assert.equal(finalVm.heading, 'THE MUSIC WORLD IS RESTORED!');
    assert.equal(finalVm.completedLevelsCount, 5);
    assert.equal(finalVm.totalLevels, 5);
    assert.equal(finalVm.overallScore, game.state.score);
    assert.equal(finalVm.collectedNotes, 42);
    assert.equal(finalVm.rating.grade, 'S');
    assert.ok(finalVm.achievementsEarned.some((a) => a.id === 'FINAL_SYMPHONY'));
  });

  it('10. Replay restarts the completed level while preserving saved best scores, unlocks, and achievements', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    startLevel2(game.state);
    game.state.score = 410;
    game.state.accuracy = 95;
    game.state.status = 'level-complete';
    game.state.levelsCompleted = [1, 2];
    finalizeLevelCompletion(game.state, storage);

    const bestBefore = game.state.highScores.byLevel[2];
    const unlockedBefore = [...game.state.unlockedLevels];
    const achievementsBefore = [...game.state.unlockedAchievements];

    retryLevel2(game.state);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.currentLevel, 2);
    assert.equal(game.state.score, 0);
    assert.equal(game.state.highScores.byLevel[2], bestBefore);
    assert.deepEqual(syncUnlockedLevels(game.state), unlockedBefore);
    assert.deepEqual(game.state.unlockedAchievements, achievementsBefore);
  });

  it('11. Game Over appears cleanly on valid failure and resists duplicate Game Over calls', () => {
    const game = initializeGame();
    startLevel4(game.state);
    game.state.score = 135;
    game.state.highestCombo = 6;
    game.state.totalMistakes = 3;
    game.state.accuracy = 64;
    game.state.highScores.byLevel[4] = 500;

    triggerGameOver(game.state, 'Too many asteroid hits!');
    triggerGameOver(game.state, 'Duplicate failure should be ignored!');

    const vm = getGameOverScreenData(game.state);
    assert.equal(vm.visible, true);
    assert.equal(vm.levelName, 'Cosmic Rhythm');
    assert.equal(vm.heading, 'Orbit Lost');
    assert.equal(vm.retryMessage, 'Too many asteroid hits!');
    assert.equal(vm.finalScore, 135);
    assert.equal(vm.bestScore, 500);
    assert.equal(vm.highestCombo, 6);
    assert.equal(vm.accuracy, 64);
  });

  it('12. Failing a level does NOT unlock the next level', () => {
    const game = initializeGame();
    startLevel1(game.state);
    triggerGameOver(game.state, 'Time expired!');

    assert.equal(isLevelUnlocked(game.state, 2), false);
    assert.equal(game.state.levelsCompleted.includes(1), false);
  });

  it('13. Retry from Game Over restarts the failed level while keeping high scores and achievements', () => {
    const game = initializeGame();
    game.state.highScores.byLevel[1] = 350;
    game.state.unlockedAchievements = ['FIRST_NOTE'];
    startLevel1(game.state);
    game.state.score = 80;
    triggerGameOver(game.state, 'Out of health!');

    retryLevel1(game.state);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.score, 0);
    assert.equal(game.state.isGameOver, false);
    assert.equal(game.state.highScores.byLevel[1], 350);
    assert.deepEqual(game.state.unlockedAchievements, ['FIRST_NOTE']);
  });

  it('14. Pause controller opens Pause Screen cleanly and exposes level, score, and difficulty', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    const vfx = createEffectsManager();
    setDifficulty(game.state, 'hard');
    startLevel2(game.state);
    game.state.score = 245;

    assert.equal(ctrl.pause(game.state, vfx), true);
    assert.equal(ctrl.pause(game.state, vfx), false); // prevents duplicate pause

    const pauseVm = getPauseScreenData(game.state, ctrl.confirmRestartPending);
    assert.equal(pauseVm.visible, true);
    assert.equal(pauseVm.tag, 'PAUSED');
    assert.equal(pauseVm.levelName, 'Neon Beat City');
    assert.equal(pauseVm.currentScore, 245);
    assert.equal(pauseVm.difficulty, 'HARD');
  });

  it('15. Escape / Pause shortcut toggles cleanly between paused and playing states', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    startLevel1(game.state);

    assert.equal(ctrl.togglePause(game.state), true);
    assert.equal(game.state.status, 'paused');

    assert.equal(ctrl.togglePause(game.state), true);
    assert.equal(game.state.status, 'playing');
  });

  it('16. Gameplay timers freeze completely while paused', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    startLevel1(game.state);
    const timerBeforePause = game.state.levelTimer;
    const elapsedBeforePause = game.state.timer;

    ctrl.pause(game.state);
    updateLevel1(game.state, { left: false, right: false }, 2.5, 540);
    assert.equal(game.state.levelTimer, timerBeforePause);
    assert.equal(game.state.timer, elapsedBeforePause);
  });

  it('17. Active musical notes stop moving completely while paused', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    startLevel1(game.state);
    spawnLevel1Note(game.state);
    const noteBefore = { x: game.state.activeNotes[0].x, y: game.state.activeNotes[0].y };

    ctrl.pause(game.state);
    updateLevel1(game.state, { left: true, right: false }, 1.5, 540);

    assert.equal(game.state.activeNotes[0].x, noteBefore.x);
    assert.equal(game.state.activeNotes[0].y, noteBefore.y);
  });

  it('18. Resume restores exact score, health, combo, timer, and notes from before pausing', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    startLevel1(game.state);
    spawnLevel1Note(game.state);
    game.state.score = 190;
    game.state.currentHealth = 2;
    game.state.currentCombo = 7;
    game.state.levelTimer = 64.5;
    const snapshotY = game.state.activeNotes[0].y;

    ctrl.pause(game.state);
    ctrl.resume(game.state);

    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.isPaused, false);
    assert.equal(game.state.score, 190);
    assert.equal(game.state.currentHealth, 2);
    assert.equal(game.state.currentCombo, 7);
    assert.equal(game.state.levelTimer, 64.5);
    assert.equal(game.state.activeNotes[0].y, snapshotY);
  });

  it('19. Pause Restart Level confirmation requires confirmation before resetting the run', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    startLevel1(game.state);
    game.state.score = 140;
    ctrl.pause(game.state);

    // Without confirmation pending, confirmRestart must refuse to restart
    assert.equal(ctrl.confirmRestart(game.state, retryLevel1), false);
    assert.equal(game.state.score, 140);

    // Request confirmation, then cancel -> stays paused with score intact
    assert.equal(ctrl.requestRestartConfirm(game.state), true);
    assert.equal(getPauseScreenData(game.state, ctrl.confirmRestartPending).confirmRestartPending, true);
    ctrl.cancelRestartConfirm();
    assert.equal(ctrl.confirmRestartPending, false);
    assert.equal(game.state.status, 'paused');

    // Request confirmation, then confirm -> restarts cleanly
    ctrl.requestRestartConfirm(game.state);
    assert.equal(ctrl.confirmRestart(game.state, retryLevel1), true);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.score, 0);
    assert.equal(ctrl.confirmRestartPending, false);
  });

  it('20. Audio settings and pauseAudio state integrate cleanly across pause and resume', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    const storage = createMockStorage();
    setMusicVolume(0.45, game.state, storage);
    setSoundVolume(0.6, game.state, storage);
    startLevel1(game.state);

    ctrl.pause(game.state);
    assert.equal(game.state.audioPaused, true);
    assert.equal(game.state.musicVolume, 0.45);
    assert.equal(game.state.soundEffectsVolume, 0.6);

    ctrl.resume(game.state);
    assert.equal(game.state.audioPaused, false);
    assert.equal(game.state.musicVolume, 0.45);
    assert.equal(game.state.soundEffectsVolume, 0.6);
  });

  it('21. Level Selection navigation from Pause or Victory preserves progress without marking unfinished level complete', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    game.state.levelsCompleted = [1];
    syncUnlockedLevels(game.state);

    startLevel2(game.state);
    ctrl.pause(game.state);
    assert.equal(ctrl.navigateToLevelSelect(game.state), true);

    assert.equal(game.state.status, 'level-select');
    assert.equal(game.state.isPaused, false);
    assert.equal(game.state.levelsCompleted.includes(2), false);
    assert.equal(isLevelUnlocked(game.state, 3), false);
  });

  it('22. Main Menu navigation from Pause or Game Over exits safely without falsifying completion', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    startLevel1(game.state);
    ctrl.pause(game.state);

    assert.equal(ctrl.navigateToMenu(game.state), true);
    assert.equal(game.state.status, 'menu');
    assert.equal(game.state.isPaused, false);
    assert.equal(game.state.activeNotes.length, 0);
    assert.equal(game.state.levelsCompleted.includes(1), false);
  });

  it('23. Saved progress, high scores, and unlocked achievements remain intact across screens', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    startLevel1(game.state);
    game.state.score = 260;
    game.state.accuracy = 96;
    game.state.caughtNotes = 5;
    game.state.levelsCompleted = [1];
    game.state.status = 'level-complete';
    finalizeLevelCompletion(game.state, storage);

    const savedScore = game.state.highScores.byLevel[1];
    const savedAchievements = [...game.state.unlockedAchievements];

    safeExitToLevelSelect(game.state);
    safeExitToMenu(game.state);

    const reloaded = initializeGame();
    applySavedProgress(reloaded.state, storage);
    reloaded.state.highScores = loadHighScores(storage);
    reloaded.state.unlockedAchievements = loadUnlockedAchievements(storage);

    assert.equal(reloaded.state.highScores.byLevel[1], savedScore);
    assert.deepEqual(reloaded.state.unlockedAchievements, savedAchievements);
    assert.equal(isLevelUnlocked(reloaded.state, 2), true);
  });

  it('24. Repeated pause/resume cycles and Phase 1-17 systems remain rock-solid', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    const hud = createHudPresenter();
    startLevel3(game.state);

    for (let i = 0; i < 4; i += 1) {
      assert.equal(ctrl.pause(game.state), true);
      assert.equal(hud.render(game.state, {}).top.status, 'paused');
      assert.equal(ctrl.resume(game.state), true);
      assert.equal(hud.render(game.state, {}).top.status, 'playing');
    }

    assert.equal(game.state.currentLevel, 3);
    assert.equal(game.state.status, 'playing');
  });
});

describe('NOTE CATCHER - Phase 19 Complete Game Testing & Bug-Fix Regressions', () => {
  it('1. DOM integrity: every document.getElementById in game.js exists in index.html', () => {
    const rootDir = path.resolve(process.cwd());
    const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    const js = fs.readFileSync(path.join(rootDir, 'game.js'), 'utf8');
    const matches = [...js.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);
    assert.ok(matches.length >= 60);
    for (const id of matches) {
      assert.ok(
        html.includes(`id="${id}"`) || html.includes(`id='${id}'`),
        `Expected index.html to contain element id="${id}"`
      );
    }
  });

  it('2. Bug Fix Regression: game.js uses recentPowerUpTimer and activeLane (no stale playerLane/lastPowerUpTimer)', () => {
    const rootDir = path.resolve(process.cwd());
    const js = fs.readFileSync(path.join(rootDir, 'game.js'), 'utf8');
    assert.equal(js.includes('playerLane'), false);
    assert.equal(js.includes('lastPowerUpTimer'), false);
    assert.ok(js.includes('game.state.activeLane'));
    assert.ok(js.includes('game.state.recentPowerUpTimer'));
  });

  it('3. Bug Fix Regression: Level 5 Stage 3 completion syncs score, currentScore, and bonusScore identically', () => {
    const game = initializeGame();
    initLevel5(game.state);
    startFinalPerformance(game.state, () => 0.1);
    advanceFinalStage(game.state, 2, () => 0.1);
    advanceFinalStage(game.state, 3, () => 0.1);
    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;

    const seq = [...game.state.memorySequence];
    for (const pitch of seq) {
      submitFinalMemoryNote(game.state, pitch, () => 0.1);
    }

    assert.equal(game.state.finalStage, 4);
    assert.equal(game.state.score, game.state.currentScore);
    assert.equal(game.state.score, game.state.finalScore);
    assert.equal(game.state.baseScore + game.state.bonusScore, game.state.score);
  });

  it('4. Flow A: Menu -> Level Selection -> Level 1 Play -> Victory -> Level 2 Unlocked & Started', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    const ctrl = createScreenController();

    openLevelSelect(game.state);
    assert.equal(canStartLevel(game.state, 1).allowed, true);
    assert.equal(canStartLevel(game.state, 2).allowed, false);

    startLevel1(game.state, () => 0.15);
    assert.equal(game.state.status, 'playing');

    for (let r = 1; r <= 3; r += 1) {
      const seq = [...game.state.targetSequence];
      for (const pitch of seq) {
        const cx = game.state.player.catcher.x + 8;
        const cy = game.state.player.catcher.y + 2;
        spawnLevel1Note(game.state, { type: 'normal', pitch, x: cx, y: cy });
        updateLevel1(game.state, 0.016, 540, () => 0.15);
      }
    }

    assert.equal(game.state.status, 'level-complete');
    finalizeLevelCompletion(game.state, storage);
    const victoryVm = getVictoryScreenData(game.state);
    assert.equal(victoryVm.visible, true);
    assert.equal(victoryVm.nextLevelUnlocked, true);

    const nextRes = ctrl.advanceNextLevel(game.state);
    assert.equal(nextRes.started, true);
    assert.equal(game.state.currentLevel, 2);
    assert.equal(game.state.status, 'playing');
  });

  it('5. Flow B & C: Replay after Victory and Retry after Game Over preserve high scores and unlocks', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    startLevel1(game.state, () => 0.1);
    game.state.score = 320;
    game.state.accuracy = 95;
    game.state.levelsCompleted = [1];
    game.state.status = 'level-complete';
    finalizeLevelCompletion(game.state, storage);

    const savedBest = game.state.highScores.byLevel[1];
    retryLevel1(game.state);
    assert.equal(game.state.score, 0);
    assert.equal(game.state.highScores.byLevel[1], savedBest);
    assert.equal(isLevelUnlocked(game.state, 2), true);

    triggerGameOver(game.state, 'Simulated failure');
    const failVm = getGameOverScreenData(game.state);
    assert.equal(failVm.bestScore, savedBest);
    retryLevel1(game.state);
    assert.equal(game.state.status, 'playing');
    assert.equal(game.state.highScores.byLevel[1], savedBest);
  });

  it('6. Flow D & E: Pause freezes timer & notes, Resume continues, Level Select exit does not complete unfinished level', () => {
    const game = initializeGame();
    const ctrl = createScreenController();
    startLevel4(game.state);
    spawnLevel4Note(game.state, { pathIndex: 0, pathProgress: 0.25 });

    const notePosBefore = { x: game.state.activeNotes[0].x, y: game.state.activeNotes[0].y };
    const timerBefore = game.state.levelTimer;

    ctrl.pause(game.state);
    updateLevel4(game.state, { left: true }, 1.25, 540);
    assert.equal(game.state.levelTimer, timerBefore);
    assert.equal(game.state.activeNotes[0].x, notePosBefore.x);
    assert.equal(game.state.activeNotes[0].y, notePosBefore.y);

    ctrl.resume(game.state);
    assert.equal(game.state.status, 'playing');
    updateLevel4(game.state, {}, 0.2, 540);
    assert.ok(game.state.levelTimer < timerBefore);

    ctrl.pause(game.state);
    ctrl.navigateToLevelSelect(game.state);
    assert.equal(game.state.status, 'level-select');
    assert.equal(game.state.levelsCompleted.includes(4), false);
  });

  it('7. Flow F: End-to-End Level 5 Stages 1..4 + Final Melody -> Final Completion Screen', () => {
    const storage = createMockStorage();
    const game = initializeGame();
    game.state.levelsCompleted = [1, 2, 3, 4];
    initLevel5(game.state);
    startFinalPerformance(game.state, () => 0.1);

    // Stage 1: sequence
    for (const pitch of [...game.state.targetSequence]) {
      spawnFinalStageNote(game.state, {
        type: 'normal',
        pitch,
        x: game.state.player.catcher.x + 6,
        y: game.state.player.catcher.y + 2,
      });
      updateLevel5(game.state, {}, 0.016, 540, () => 0.1);
    }
    assert.equal(game.state.finalStage, 2);

    // Stage 2: lanes
    const s2Target = game.state.stageRequired;
    for (let i = 0; i < s2Target; i += 1) {
      spawnFinalStageNote(game.state, {
        type: 'normal',
        lane: game.state.activeLane,
        y: game.state.player.catcher.y + 2,
      });
      updateLevel5(game.state, {}, 0.016, 540, () => 0.1);
    }
    assert.equal(game.state.finalStage, 3);

    // Stage 3: memory
    game.state.memoryPreviewActive = false;
    game.state.memoryInputActive = true;
    for (const pitch of [...game.state.memorySequence]) {
      submitFinalMemoryNote(game.state, pitch, () => 0.1);
    }
    assert.equal(game.state.finalStage, 4);

    // Stage 4: cosmic curved paths
    const s4Target = game.state.stageRequired;
    for (let i = 0; i < s4Target; i += 1) {
      const n = spawnFinalStageNote(game.state, { type: 'normal', pathIndex: 0 });
      n.manualOverride = true;
      n.x = game.state.player.catcher.x + 6;
      n.y = game.state.player.catcher.y + 2;
      updateLevel5(game.state, {}, 0.016, 540, () => 0.1);
    }
    assert.equal(game.state.finalStage, 5);

    // Final Boss Melody (Stage 5)
    for (const pitch of [...game.state.finalMelody]) {
      spawnFinalStageNote(game.state, {
        type: 'golden',
        pitch,
        x: game.state.player.catcher.x + 6,
        y: game.state.player.catcher.y + 2,
      });
      updateLevel5(game.state, {}, 0.016, 540, () => 0.1);
    }

    finalizeLevelCompletion(game.state, storage);
    assert.equal(game.state.status, 'level-complete');
    assert.equal(game.state.finalVictory, true);
    assert.equal(game.state.score, game.state.currentScore);
    assert.equal(game.state.baseScore + game.state.bonusScore, game.state.score);

    const finalVm = getFinalCompletionScreenData(game.state);
    assert.equal(finalVm.visible, true);
    assert.equal(finalVm.completedLevelsCount, 5);
    assert.equal(finalVm.heading, 'THE MUSIC WORLD IS RESTORED!');
  });

  it('8. All 5 Note Types verify exact score, duration, shield, and mystery integration', () => {
    const game = initializeGame();
    startLevel2(game.state);

    // Normal (+10)
    const normal = createNote({ type: 'normal', lane: 1 });
    collectNote(game.state, normal);
    assert.equal(game.state.score, 10);

    // Bonus (+50, no duplicate)
    const bonus = createNote({ type: 'bonus', lane: 1 });
    collectNote(game.state, bonus);
    assert.equal(collectNote(game.state, bonus), false);
    assert.equal(game.state.score, 60);

    // Slow-Motion (5s, restores base speed, global timer unscaled)
    const slowMo = createNote({ type: 'slow-motion', lane: 1 });
    const movingNote = spawnLevel2Note(game.state, { lane: 1, type: 'normal', speed: 200 });
    const origSpeed = movingNote.baseSpeed;
    collectNote(game.state, slowMo);
    assert.equal(game.state.slowMotionActive, true);
    assert.equal(game.state.slowMotionTimer, SLOW_MOTION_DURATION);
    assert.equal(movingNote.speed, origSpeed * SLOW_MOTION_FACTOR);

    const timeBefore = game.state.levelTimer;
    updateLevel2(game.state, 5.1, 540);
    assert.equal(game.state.slowMotionActive, false);
    assert.equal(movingNote.speed, origSpeed);
    assert.ok(Math.abs((timeBefore - game.state.levelTimer) - 5.1) < 0.01);

    // Shield (blocks 1 mistake, no stacking)
    const shield1 = createNote({ type: 'shield', lane: 1 });
    const shield2 = createNote({ type: 'shield', lane: 1 });
    collectNote(game.state, shield1);
    assert.equal(game.state.shieldActive, true);
    assert.equal(activateShield(game.state), false);
    collectNote(game.state, shield2);
    const hpBefore = game.state.currentHealth;
    const blockRes = registerMistake(game.state, { kind: 'red-hazard' });
    assert.equal(blockRes.protectedByShield, true);
    assert.equal(game.state.currentHealth, hpBefore);
    assert.equal(game.state.shieldActive, false);

    // Mystery (exactly 1 effect: bonus-30)
    const mystery = createNote({ type: 'mystery', lane: 1 });
    const scoreBeforeMystery = game.state.score;
    collectNote(game.state, mystery, () => 0.1);
    assert.equal(game.state.score, scoreBeforeMystery + 30);
    assert.equal(game.state.shieldActive, false);
    assert.equal(game.state.slowMotionActive, false);
  });

  it('9. Audio, Rhythm, Effects, and Persistent Save/Restore hold under rapid transitions', () => {
    resetAudioManagerForTests();
    const storage = createMockStorage();
    const vfx = createEffectsManager({ reducedEffects: false });
    const game = initializeGame();
    const harness = createMockAudioHarness();
    initializeAudio(game.state, { AudioContextClass: harness.AudioContext, storage });

    setMusicVolume(0.55, game.state, storage);
    setSoundVolume(0.75, game.state, storage);
    setReducedEffects(vfx, true, storage);

    for (let lvl = 1; lvl <= 5; lvl += 1) {
      playBackgroundMusic(lvl, game.state);
      assert.equal(game.state.currentMusicTrack, LEVEL_MUSIC_TRACKS[lvl].id);
    }
    pauseBackgroundMusic(game.state);
    assert.equal(game.state.audioPaused, true);
    resumeBackgroundMusic(game.state);
    assert.equal(game.state.audioPaused, false);
    stopAllAudio(game.state);

    // Corrupted storage recovery
    const brokenStorage = {
      getItem: () => '{INVALID_JSON',
      setItem: () => true,
    };
    const safeProgress = loadProgress(brokenStorage);
    assert.deepEqual(safeProgress.unlockedLevels, [1]);
    assert.equal(loadReducedEffectsSetting(storage), true);
  });
});

describe('NOTE CATCHER - Phase 20 Release Build & GitHub Pages Readiness', () => {
  it('1. README.md exists and documents Game ID G0359, Genre, Controls, Levels, Scoring, and Setup', () => {
    const readme = fs.readFileSync(path.join(process.cwd(), 'README.md'), 'utf8');
    assert.ok(readme.includes('NOTE CATCHER'));
    assert.ok(readme.includes('G0359'));
    assert.ok(readme.includes('Rhythm'));
    for (const title of [
      'Melody Garden',
      'Neon Beat City',
      'Echo Forest',
      'Cosmic Rhythm',
      'The Final Symphony',
    ]) {
      assert.ok(readme.includes(title), `README should document ${title}`);
    }
  });

  it('2. .gitignore excludes node_modules, logs, and local IDE/env files cleanly', () => {
    const gitignore = fs.readFileSync(path.join(process.cwd(), '.gitignore'), 'utf8');
    assert.ok(gitignore.includes('node_modules/'));
    assert.ok(gitignore.includes('.env'));
    assert.ok(gitignore.includes('.DS_Store'));
  });

  it('3. index.html uses relative paths for GitHub Pages and clean release footer branding', () => {
    const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
    assert.ok(html.includes('href="./style.css"'));
    assert.ok(html.includes('src="./game.js"'));
    assert.ok(html.includes('NOTE CATCHER (G0359)'));
    assert.ok(html.includes('rel="icon"'));
    assert.equal(html.includes('Phase 18 &ndash;'), false);
    assert.equal(/localhost:|127\.0\.0\.1|C:\\/i.test(html), false);
  });

  it('4. all ES module imports across game.js and src/*.js resolve cleanly on disk', () => {
    const rootDir = process.cwd();
    const targets = [
      path.join(rootDir, 'game.js'),
      ...fs.readdirSync(path.join(rootDir, 'src'))
        .filter((f) => f.endsWith('.js'))
        .map((f) => path.join(rootDir, 'src', f)),
    ];
    for (const filePath of targets) {
      const code = fs.readFileSync(filePath, 'utf8');
      for (const m of code.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
        const spec = m[1];
        assert.ok(spec.startsWith('./'), `Expected relative module import in ${filePath}: ${spec}`);
        const resolved = path.resolve(path.dirname(filePath), spec);
        assert.ok(fs.existsSync(resolved), `Missing imported module: ${resolved}`);
      }
    }
  });
});
