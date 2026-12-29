import { createGameApp } from './game.js';

function getRequiredElement(id) {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing required element: #${id}`);
  }
  return element;
}

function bootstrap() {
  const app = createGameApp({
    container: getRequiredElement('game-container'),
    canvas: getRequiredElement('game-canvas'),
    hud: getRequiredElement('hud'),
    hudScore: getRequiredElement('hud-score'),
    hudAccuracy: getRequiredElement('hud-accuracy'),
    hudCombo: getRequiredElement('hud-combo'),
    hudNext: getRequiredElement('hud-next'),
    hudLives: getRequiredElement('hud-lives'),
    hudTimer: getRequiredElement('hud-timer'),
    hudFeedback: getRequiredElement('hud-feedback'),
    winScore: getRequiredElement('win-score'),
    winAccuracy: getRequiredElement('win-accuracy'),
    loseScore: getRequiredElement('lose-score'),
    loseAccuracy: getRequiredElement('lose-accuracy'),
    screens: {
      menu: getRequiredElement('menu-screen'),
      pause: getRequiredElement('pause-screen'),
      win: getRequiredElement('win-screen'),
      lose: getRequiredElement('lose-screen'),
    },
    buttons: {
      start: getRequiredElement('start-btn'),
      startLevel2: getRequiredElement('start-level2-btn'),
      startLevel3: getRequiredElement('start-level3-btn'),
      startLevel4: getRequiredElement('start-level4-btn'),
      startLevel5: getRequiredElement('start-level5-btn'),
      mute: getRequiredElement('mute-btn'),
      pause: getRequiredElement('pause-btn'),
      resume: getRequiredElement('resume-btn'),
      restartFromPause: getRequiredElement('restart-from-pause-btn'),
      menuFromPause: getRequiredElement('menu-from-pause-btn'),
      continueWin: getRequiredElement('continue-win-btn'),
      playAgainWin: getRequiredElement('play-again-win-btn'),
      menuFromWin: getRequiredElement('menu-from-win-btn'),
      retryLose: getRequiredElement('retry-lose-btn'),
      menuFromLose: getRequiredElement('menu-from-lose-btn'),
    },
  });

  app.init();
  window.addEventListener('beforeunload', () => app.cleanup(), { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
