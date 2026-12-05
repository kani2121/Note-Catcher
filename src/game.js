import { createInitialState } from './state.js';
import { startLevel1 } from './level1.js';
import { startLevel2 } from './level2.js';
import { startLevel3 } from './level3.js';
import { startLevel4 } from './level4.js';
import { initLevel5 } from './level5.js';

export const GAME_TITLE = 'NOTE CATCHER';
export const GAME_SUBTITLE = 'Catch the Rhythm!';
export const TOTAL_LEVELS = 5;
export const LEVEL_ONE_PLACEHOLDER = 'Melody Garden \u2013 Coming Soon';
export const LEVEL_TWO_PLACEHOLDER = 'Neon Beat City \u2013 Coming Soon';
export const LEVEL_THREE_PLACEHOLDER = 'Echo Forest \u2013 Coming Soon';
export const LEVEL_FOUR_PLACEHOLDER = 'Cosmic Rhythm \u2013 Coming Soon';
export const LEVEL_FIVE_PLACEHOLDER = 'The Final Symphony \u2013 Coming Soon';

export const INSTRUCTIONS_ITEMS = Object.freeze([
  'Catch musical notes in the correct sequence.',
  'Avoid incorrect notes.',
  'Earn points for correct catches.',
  'Complete all five musical worlds.',
  'Use keyboard controls during future gameplay.',
]);

/**
 * Ensures state transition functions receive a valid state object.
 *
 * @param {object} state
 */
function assertValidState(state) {
  if (!state || typeof state !== 'object') {
    throw new TypeError('Expected a valid game state object.');
  }
}

/**
 * Initializes the core NOTE CATCHER game session without touching browser globals.
 * Keeping this pure lets Node.js automated tests verify game startup reliably.
 *
 * @returns {object} Initialized game object containing metadata and fresh state.
 */
export function initializeGame() {
  const state = createInitialState();

  return {
    title: GAME_TITLE,
    subtitle: GAME_SUBTITLE,
    totalLevels: TOTAL_LEVELS,
    initialized: true,
    state,
  };
}

/**
 * Transitions the game from the start menu into Level 1 placeholder state.
 *
 * @param {object} state
 * @returns {object} Updated game state.
 */
export function startGame(state) {
  assertValidState(state);
  return startLevel1(state);
}

/**
 * Advances from a completed level to the next playable level or placeholder.
 *
 * @param {object} state
 * @returns {object}
 */
export function advanceFromCompletedLevel(state) {
  assertValidState(state);
  if (state.currentLevel === 1) {
    return startLevel2(state);
  }
  if (state.currentLevel === 2) {
    return startLevel3(state);
  }
  if (state.currentLevel === 3) {
    return startLevel4(state);
  }
  if (state.currentLevel === 4) {
    return initLevel5(state);
  }
  return returnToMenu(state);
}

/**
 * Transitions from a completed level to the next unimplemented level placeholder.
 *
 * @param {object} state
 * @returns {object}
 */
export function openNextLevelPlaceholder(state) {
  assertValidState(state);
  if (state.currentLevel === 1) {
    state.status = 'level2-placeholder';
  } else if (state.currentLevel === 2) {
    state.status = 'level3-placeholder';
  } else if (state.currentLevel === 3) {
    state.status = 'level4-placeholder';
  } else {
    state.status = 'level5-placeholder';
  }
  state.activeNotes = [];
  if (state.player) {
    state.player.direction = 'idle';
  }
  return state;
}

/**
 * Pauses active gameplay without losing level progress.
 *
 * @param {object} state
 * @returns {object}
 */
export function pauseGame(state) {
  assertValidState(state);
  if (state.status === 'playing') {
    state.status = 'paused';
    state.isPaused = true;
    state.audioPaused = true;
    if (state.player) {
      state.player.direction = 'idle';
    }
  }
  return state;
}

/**
 * Resumes paused gameplay cleanly.
 *
 * @param {object} state
 * @returns {object}
 */
export function resumeGame(state) {
  assertValidState(state);
  if (state.status === 'paused') {
    state.status = 'playing';
    state.isPaused = false;
    state.audioPaused = false;
  }
  return state;
}

/**
 * Switches the UI state to display the instructions panel.
 *
 * @param {object} state
 * @returns {object} Updated game state.
 */
export function openInstructions(state) {
  assertValidState(state);
  state.status = 'instructions';
  return state;
}

/**
 * Returns the UI state back to the main menu.
 *
 * @param {object} state
 * @returns {object} Updated game state.
 */
export function returnToMenu(state) {
  assertValidState(state);
  state.status = 'menu';
  state.activeNotes = [];
  state.currentMusicTrack = null;
  state.audioPaused = false;
  if (state.player) {
    state.player.direction = 'idle';
  }
  return state;
}

/**
 * Toggles soundEnabled (and soundEffectsEnabled) cleanly in the game state.
 *
 * @param {object} state
 * @returns {object} Updated game state.
 */
export function toggleSound(state) {
  assertValidState(state);
  state.soundEnabled = !state.soundEnabled;
  state.soundEffectsEnabled = state.soundEnabled;
  return state;
}
