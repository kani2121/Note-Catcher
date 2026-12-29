import {
  GameMode,
  createArenaLanes,
  createInitialState,
  resetStateForPlay,
  setGameMode,
  transitionTo,
} from './state.js';
import { getLevelConfig } from './levels.js';
import { createInputController } from './input.js';
import { createAudioController } from './audio.js';
import { drawFrame, resizeCanvas } from './renderer.js';
import { NoteState, pruneStaleNotes, resetNoteIdCounter } from './note.js';
import { createSpawnerState, updateSpawner } from './spawner.js';
import {
  createScoringState,
  getAccuracy,
  getExpectedSequence,
  recordMissedNote,
  updateFeedback,
  validateAndScoreCatch,
} from './scoring.js';

export function findActiveLane(x, lanes) {
  if (!lanes || lanes.length === 0) return 0;
  let closestIndex = 0;
  let closestDist = Infinity;
  for (let i = 0; i < lanes.length; i += 1) {
    const dist = Math.abs(x - lanes[i].centerX);
    if (dist < closestDist) {
      closestDist = dist;
      closestIndex = i;
    }
  }
  return closestIndex;
}

export function getCatcherBounds(player) {
  const halfW = player.width / 2;
  const halfH = player.height / 2;
  return {
    left: player.x - halfW,
    right: player.x + halfW,
    top: player.y - halfH,
    bottom: player.y + halfH,
  };
}

export function isNoteCaught(note, player) {
  if (!note || note.state !== NoteState.ACTIVE) return false;
  const box = getCatcherBounds(player);
  const closestX = Math.max(box.left, Math.min(note.x, box.right));
  const closestY = Math.max(box.top, Math.min(note.y, box.bottom));
  const dx = note.x - closestX;
  const dy = note.y - closestY;
  return dx * dx + dy * dy <= note.radius * note.radius;
}

export function updateStageGeometry(state) {
  const { playfield, lanes, level, elapsedTime } = state;
  if (!lanes || lanes.length === 0) return;

  const laneCount = lanes.length;
  // Level 2 and Level 5 introduce gentle, safe horizontal stage shifting.
  const shiftAmount = state.level === 5
    ? Math.sin(elapsedTime * 1.1) * 30
    : state.level === 2
      ? Math.sin(elapsedTime * 0.9) * 24
      : 0;
  const maxUsableWidth = playfield.width - Math.abs(shiftAmount) * 2;
  const laneWidth = Math.max(80, maxUsableWidth / laneCount);
  const startLeft = playfield.left + (playfield.width - laneWidth * laneCount) / 2 + shiftAmount;

  for (let i = 0; i < laneCount; i += 1) {
    const lane = lanes[i];
    const left = Math.max(playfield.left, Math.min(startLeft + laneWidth * i, playfield.right - laneWidth));
    const right = Math.min(playfield.right, left + laneWidth);
    lane.left = left;
    lane.right = right;
    lane.width = right - left;
    lane.centerX = left + lane.width / 2;
  }
}

export function updateGame(state, input, deltaSeconds) {
  if (state.mode !== GameMode.PLAYING) return;

  state.elapsedTime += deltaSeconds;
  if (typeof state.timeRemaining === 'number' && Number.isFinite(state.timeRemaining)) {
    state.timeRemaining = Math.max(0, state.timeRemaining - deltaSeconds);
  }
  updateStageGeometry(state);

  const { player, playfield, lanes } = state;
  const halfWidth = player.width / 2;
  const minX = playfield.left + halfWidth;
  const maxX = playfield.right - halfWidth;
  const prevX = player.x;

  if (input.pointerActive && input.pointerX !== null) {
    const target = Math.min(Math.max(input.pointerX, minX), maxX);
    const smoothing = Math.min(1, deltaSeconds * 18);
    player.x += (target - player.x) * smoothing;
    player.targetX = target;
  } else if (input.targetLane !== null && lanes[input.targetLane]) {
    const target = Math.min(Math.max(lanes[input.targetLane].centerX, minX), maxX);
    const smoothing = Math.min(1, deltaSeconds * 14);
    player.x += (target - player.x) * smoothing;
    player.targetX = target;
  } else {
    let direction = 0;
    if (input.left) direction -= 1;
    if (input.right) direction += 1;
    player.x += direction * player.speed * deltaSeconds;
    player.targetX = player.x;
  }

  // Strictly prevent moving outside the playable area or invalid NaN positions
  if (!Number.isFinite(player.x)) {
    player.x = playfield.left + playfield.width / 2;
  }
  player.x = Math.min(Math.max(player.x, minX), maxX);

  player.vx = deltaSeconds > 0 ? (player.x - prevX) / deltaSeconds : 0;
  const speedRatio = Math.min(1, Math.abs(player.vx) / player.speed);
  player.moveGlow += (speedRatio - player.moveGlow) * Math.min(1, deltaSeconds * 12);
  player.activeLane = findActiveLane(player.x, lanes);

  // Visual beat pulse decay for rhythm feedback
  if (typeof state.beatPulse === 'number' && state.beatPulse > 0) {
    state.beatPulse = Math.max(0, state.beatPulse - deltaSeconds * 3.5);
  }

  // Spawn and advance active notes using delta time, resolving each note only once
  if (state.spawner) {
    const spawned = updateSpawner(state, state.spawner, deltaSeconds);
    if (spawned) {
      state.beatPulse = 1;
    }
  }
  for (let i = 0; i < state.notes.length; i += 1) {
    const note = state.notes[i];
    if (note.state !== NoteState.ACTIVE) continue;

    note.y += note.speed * deltaSeconds;
    const activeLaneObj = lanes[note.lane];
    if (activeLaneObj && Number.isFinite(activeLaneObj.centerX)) {
      note.x = activeLaneObj.centerX;
    }

    if (isNoteCaught(note, player)) {
      note.state = NoteState.CAUGHT;
      if (note.isBomb) {
        state.lives = 0;
        state.mode = GameMode.LOSE;
      } else if (state.level === 3 && note.lane !== player.activeLane) {
        // Level 3 color-match rule: catching a different lane color is an instant out.
        state.lives = 0;
        state.mode = GameMode.LOSE;
      } else if (note.isHazard) {
        recordMissedNote(state, note);
      } else {
        validateAndScoreCatch(state, note);
      }
    } else if (note.y - note.radius > playfield.bottom) {
      note.state = NoteState.MISSED;
      // Dodging a hazard avoids penalty; missing a normal note applies a penalty.
      if (!note.isHazard) {
        if (state.level === 5) {
          // Level 5 fiery symbol rule: missing any symbol is an instant out.
          state.lives = 0;
          state.mode = GameMode.LOSE;
        } else {
          recordMissedNote(state, note);
        }
      }
    }
  }
  pruneStaleNotes(state.notes, playfield.bottom);
  updateFeedback(state, deltaSeconds);

  if (state.score >= state.targetScore) {
    state.mode = GameMode.WIN;
  } else if (
    state.lives <= 0 ||
    (typeof state.timeRemaining === 'number' && state.timeRemaining <= 0)
  ) {
    state.mode = GameMode.LOSE;
  }
}

export function createGameApp(elements) {
  const {
    container,
    canvas,
    hud,
    hudScore,
    hudAccuracy,
    hudCombo,
    hudNext,
    hudLives,
    hudTimer,
    hudFeedback,
    winScore,
    winAccuracy,
    loseScore,
    loseAccuracy,
    screens,
    buttons,
  } = elements;

  const ctx = canvas.getContext('2d');
  const audio = createAudioController();
  const state = createInitialState({
    width: canvas.width,
    height: canvas.height,
  });

  let rafId = null;
  let loopRunning = false;
  let lastTimestamp = 0;

  const inputController = createInputController(canvas, {
    logicalWidth: state.width,
    onPauseToggle: () => {
      if (state.mode === GameMode.PLAYING) {
        pause();
      } else if (state.mode === GameMode.PAUSED) {
        resume();
      }
    },
  });

  function formatTimer(totalSeconds) {
    const secs = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function syncUI() {
    const isPlaying = state.mode === GameMode.PLAYING;
    const showHud = isPlaying || state.mode === GameMode.PAUSED;

    hud.classList.toggle('hidden', !showHud);
    screens.menu.classList.toggle('hidden', state.mode !== GameMode.MENU);
    screens.pause.classList.toggle('hidden', state.mode !== GameMode.PAUSED);
    screens.win.classList.toggle('hidden', state.mode !== GameMode.WIN);
    screens.lose.classList.toggle('hidden', state.mode !== GameMode.LOSE);

    hudScore.textContent = String(state.score);
    hudAccuracy.textContent = `${getAccuracy(state)}%`;
    hudCombo.textContent = `${state.scoring?.multiplier ?? 1}x`;
    const nextVal = getExpectedSequence(state);
    const level5Symbols = ['★', '♦', '▲', '●', '♣', '♥'];
    hudNext.textContent = state.level === 4
      ? String.fromCharCode(64 + (((nextVal - 1) % 26) + 1))
      : state.level === 5
        ? level5Symbols[(nextVal - 1) % level5Symbols.length]
        : String(nextVal);
    hudLives.textContent = String(state.lives);
    const displayTime = typeof state.timeRemaining === 'number'
      ? state.timeRemaining
      : state.elapsedTime;
    hudTimer.textContent = formatTimer(displayTime);
    hudTimer.classList.toggle(
      'timer-low',
      typeof state.timeRemaining === 'number' && state.timeRemaining <= 10
    );

    const fb = state.scoring?.feedback;
    if (hudFeedback) {
      if (fb) {
        hudFeedback.textContent = fb.message;
        hudFeedback.className = `hud-feedback ${fb.kind}`;
      } else {
        hudFeedback.textContent = '';
        hudFeedback.className = 'hud-feedback hidden';
      }
    }

    winScore.textContent = String(state.score);
    winAccuracy.textContent = `${getAccuracy(state)}%`;
    loseScore.textContent = String(state.score);
    loseAccuracy.textContent = `${getAccuracy(state)}%`;

    if (buttons.continueWin) {
      const levelConfig = getLevelConfig(state.level ?? 1);
      const stages = levelConfig.stages ?? [];
      const nextIndex = (state.stageIndex ?? 0) + 1;
      if (nextIndex < stages.length) {
        buttons.continueWin.textContent = `Next Stage: ${stages[nextIndex].name}`;
      } else if ((state.level ?? 1) < 5) {
        const nextLevel = getLevelConfig((state.level ?? 1) + 1);
        buttons.continueWin.textContent = `Next Level: ${nextLevel.name}`;
      } else {
        buttons.continueWin.textContent = 'Play Again from Level 1';
      }
    }
  }

  function startStage(stageIndex = 0, levelId = state.level ?? 1) {
    const levelConfig = getLevelConfig(levelId);
    const stages = levelConfig.stages ?? [];
    const safeIndex = Math.max(0, Math.min(stageIndex, Math.max(0, stages.length - 1)));
    const stageConfig = stages[safeIndex] ?? null;

    resetNoteIdCounter();
    resetStateForPlay(state, {
      targetScore: stageConfig?.targetScore ?? levelConfig.targetScore,
      initialLives: levelConfig.initialLives,
    });
    state.level = levelConfig.id;
    state.levelName = levelConfig.name;
    state.lanes = createArenaLanes(state.playfield, 4, levelConfig.laneColors);
    state.stageIndex = safeIndex;
    state.stageName = stageConfig?.name ?? levelConfig.name;
    state.timeRemaining = stageConfig?.timeLimit ?? (levelConfig.id >= 2 ? 50 : 60);
    state.spawner = createSpawnerState({
      difficulty: levelConfig.id >= 2 ? 'normal' : 'beginner',
      bpm: stageConfig?.bpm ?? levelConfig.bpm,
      beatsPerSpawn: levelConfig.beatsPerSpawn,
      baseSpeed: stageConfig?.baseSpeed ?? levelConfig.baseSpeed,
      patterns: stageConfig?.patterns ?? levelConfig.patterns,
    });
    state.scoring = createScoringState({
      sequenceLength: stageConfig?.sequenceLength ?? 4,
    });
    inputController.reset();
    syncUI();
  }

  function start() {
    startStage(0, 1);
  }

  function startLevel2() {
    startStage(0, 2);
  }

  function startLevel3() {
    startStage(0, 3);
  }

  function startLevel4() {
    startStage(0, 4);
  }

  function startLevel5() {
    startStage(0, 5);
  }

  function continueNextStage() {
    const levelConfig = getLevelConfig(state.level ?? 1);
    const stages = levelConfig.stages ?? [];
    const nextIndex = (state.stageIndex ?? 0) + 1;
    if (nextIndex < stages.length) {
      startStage(nextIndex, state.level ?? 1);
    } else if ((state.level ?? 1) < 5) {
      startStage(0, (state.level ?? 1) + 1);
    } else {
      startStage(0, 1);
    }
  }

  function restart() {
    startStage(state.stageIndex ?? 0, state.level ?? 1);
  }

  function pause() {
    if (!transitionTo(state, GameMode.PAUSED)) return;
    syncUI();
  }

  function resume() {
    if (!transitionTo(state, GameMode.PLAYING)) return;
    lastTimestamp = 0;
    syncUI();
  }

  function returnToMenu() {
    setGameMode(state, GameMode.MENU);
    inputController.reset();
    syncUI();
  }

  function endGame(result) {
    transitionTo(state, result === 'win' ? GameMode.WIN : GameMode.LOSE);
    inputController.reset();
    syncUI();
  }

  function handleResize() {
    resizeCanvas(canvas, container, state);
    if (ctx) {
      drawFrame(ctx, state);
    }
  }

  function gameLoop(timestamp) {
    if (!loopRunning) return;
    if (!lastTimestamp) lastTimestamp = timestamp;
    const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;

    const prevMode = state.mode;
    const prevScore = state.score;
    const prevLives = state.lives;
    const prevSec = Math.floor(
      typeof state.timeRemaining === 'number' ? state.timeRemaining : state.elapsedTime
    );
    const prevFb = state.scoring?.feedback?.message ?? '';
    updateGame(state, inputController.state, deltaSeconds);
    const currSec = Math.floor(
      typeof state.timeRemaining === 'number' ? state.timeRemaining : state.elapsedTime
    );
    const currFb = state.scoring?.feedback?.message ?? '';
    if (
      state.mode !== prevMode ||
      state.score !== prevScore ||
      state.lives !== prevLives ||
      currSec !== prevSec ||
      currFb !== prevFb
    ) {
      syncUI();
    }
    if (ctx) {
      drawFrame(ctx, state);
    }

    rafId = window.requestAnimationFrame(gameLoop);
  }

  function handleMuteToggle() {
    const isMuted = audio.toggleMute();
    if (buttons.mute) {
      buttons.mute.textContent = isMuted ? 'Muted' : 'Sound On';
    }
  }

  function bindButtons() {
    buttons.start.addEventListener('click', start);
    if (buttons.startLevel2) buttons.startLevel2.addEventListener('click', startLevel2);
    if (buttons.startLevel3) buttons.startLevel3.addEventListener('click', startLevel3);
    if (buttons.startLevel4) buttons.startLevel4.addEventListener('click', startLevel4);
    if (buttons.startLevel5) buttons.startLevel5.addEventListener('click', startLevel5);
    if (buttons.mute) buttons.mute.addEventListener('click', handleMuteToggle);
    buttons.pause.addEventListener('click', pause);
    buttons.resume.addEventListener('click', resume);
    buttons.restartFromPause.addEventListener('click', start);
    buttons.menuFromPause.addEventListener('click', returnToMenu);
    buttons.continueWin.addEventListener('click', continueNextStage);
    buttons.playAgainWin.addEventListener('click', () => startStage(state.stageIndex ?? 0));
    buttons.menuFromWin.addEventListener('click', returnToMenu);
    buttons.retryLose.addEventListener('click', () => startStage(state.stageIndex ?? 0));
    buttons.menuFromLose.addEventListener('click', returnToMenu);
  }

  function unbindButtons() {
    buttons.start.removeEventListener('click', start);
    if (buttons.startLevel2) buttons.startLevel2.removeEventListener('click', startLevel2);
    if (buttons.startLevel3) buttons.startLevel3.removeEventListener('click', startLevel3);
    if (buttons.startLevel4) buttons.startLevel4.removeEventListener('click', startLevel4);
    if (buttons.startLevel5) buttons.startLevel5.removeEventListener('click', startLevel5);
    if (buttons.mute) buttons.mute.removeEventListener('click', handleMuteToggle);
    buttons.pause.removeEventListener('click', pause);
    buttons.resume.removeEventListener('click', resume);
    buttons.restartFromPause.removeEventListener('click', start);
    buttons.menuFromPause.removeEventListener('click', returnToMenu);
    buttons.continueWin.removeEventListener('click', continueNextStage);
    buttons.playAgainWin.removeEventListener('click', () => startStage(state.stageIndex ?? 0));
    buttons.menuFromWin.removeEventListener('click', returnToMenu);
    buttons.retryLose.removeEventListener('click', () => startStage(state.stageIndex ?? 0));
    buttons.menuFromLose.removeEventListener('click', returnToMenu);
  }

  function handleVisibilityChange() {
    if (document.hidden && state.mode === GameMode.PLAYING) {
      pause();
    } else if (!document.hidden) {
      lastTimestamp = 0;
    }
  }

  function handleWindowBlur() {
    if (state.mode === GameMode.PLAYING) {
      pause();
    }
  }

  function init() {
    if (loopRunning) return;
    handleResize();
    inputController.init();
    bindButtons();
    window.addEventListener('resize', handleResize);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    syncUI();
    lastTimestamp = 0;
    loopRunning = true;
    rafId = window.requestAnimationFrame(gameLoop);
  }

  function cleanup() {
    loopRunning = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('blur', handleWindowBlur);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    unbindButtons();
    inputController.cleanup();
    audio.cleanup();
  }

  return {
    state,
    init,
    start,
    restart,
    pause,
    resume,
    returnToMenu,
    endGame,
    cleanup,
  };
}
