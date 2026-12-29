import { GameMode, createInitialState, resetStateForPlay, setGameMode } from './state.js';
import { createInputController } from './input.js';
import { drawFrame, resizeCanvas } from './renderer.js';

export function updateGame(state, input, deltaSeconds) {
  if (state.mode !== GameMode.PLAYING) return;

  state.elapsedTime += deltaSeconds;

  const { player, playfield } = state;
  const halfWidth = player.width / 2;
  const minX = playfield.left + halfWidth;
  const maxX = playfield.right - halfWidth;

  if (input.pointerActive && input.pointerX !== null) {
    player.x = Math.min(Math.max(input.pointerX, minX), maxX);
  } else {
    let direction = 0;
    if (input.left) direction -= 1;
    if (input.right) direction += 1;
    player.x += direction * player.speed * deltaSeconds;
    player.x = Math.min(Math.max(player.x, minX), maxX);
  }
}

export function createGameApp(elements) {
  const {
    container,
    canvas,
    hud,
    hudScore,
    hudLives,
    hudTarget,
    winScore,
    loseScore,
    screens,
    buttons,
  } = elements;

  const ctx = canvas.getContext('2d');
  const state = createInitialState({
    width: canvas.width,
    height: canvas.height,
  });

  let rafId = null;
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

  function syncUI() {
    const isPlaying = state.mode === GameMode.PLAYING;
    const showHud = isPlaying || state.mode === GameMode.PAUSED;

    hud.classList.toggle('hidden', !showHud);
    screens.menu.classList.toggle('hidden', state.mode !== GameMode.MENU);
    screens.pause.classList.toggle('hidden', state.mode !== GameMode.PAUSED);
    screens.win.classList.toggle('hidden', state.mode !== GameMode.WIN);
    screens.lose.classList.toggle('hidden', state.mode !== GameMode.LOSE);

    hudScore.textContent = String(state.score);
    hudLives.textContent = String(state.lives);
    hudTarget.textContent = String(state.targetScore);
    winScore.textContent = String(state.score);
    loseScore.textContent = String(state.score);
  }

  function start() {
    resetStateForPlay(state);
    inputController.reset();
    syncUI();
  }

  function pause() {
    if (state.mode !== GameMode.PLAYING) return;
    setGameMode(state, GameMode.PAUSED);
    syncUI();
  }

  function resume() {
    if (state.mode !== GameMode.PAUSED) return;
    setGameMode(state, GameMode.PLAYING);
    syncUI();
  }

  function returnToMenu() {
    setGameMode(state, GameMode.MENU);
    inputController.reset();
    syncUI();
  }

  function endGame(result) {
    setGameMode(state, result === 'win' ? GameMode.WIN : GameMode.LOSE);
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
    if (!lastTimestamp) lastTimestamp = timestamp;
    const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;

    updateGame(state, inputController.state, deltaSeconds);
    if (ctx) {
      drawFrame(ctx, state);
    }

    rafId = window.requestAnimationFrame(gameLoop);
  }

  function bindButtons() {
    buttons.start.addEventListener('click', start);
    buttons.pause.addEventListener('click', pause);
    buttons.resume.addEventListener('click', resume);
    buttons.restartFromPause.addEventListener('click', start);
    buttons.menuFromPause.addEventListener('click', returnToMenu);
    buttons.playAgainWin.addEventListener('click', start);
    buttons.menuFromWin.addEventListener('click', returnToMenu);
    buttons.retryLose.addEventListener('click', start);
    buttons.menuFromLose.addEventListener('click', returnToMenu);
  }

  function unbindButtons() {
    buttons.start.removeEventListener('click', start);
    buttons.pause.removeEventListener('click', pause);
    buttons.resume.removeEventListener('click', resume);
    buttons.restartFromPause.removeEventListener('click', start);
    buttons.menuFromPause.removeEventListener('click', returnToMenu);
    buttons.playAgainWin.removeEventListener('click', start);
    buttons.menuFromWin.removeEventListener('click', returnToMenu);
    buttons.retryLose.removeEventListener('click', start);
    buttons.menuFromLose.removeEventListener('click', returnToMenu);
  }

  function init() {
    handleResize();
    inputController.init();
    bindButtons();
    window.addEventListener('resize', handleResize);
    syncUI();
    lastTimestamp = 0;
    rafId = window.requestAnimationFrame(gameLoop);
  }

  function cleanup() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('resize', handleResize);
    unbindButtons();
    inputController.cleanup();
  }

  return {
    state,
    init,
    start,
    pause,
    resume,
    returnToMenu,
    endGame,
    cleanup,
  };
}
