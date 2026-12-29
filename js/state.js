export const GameMode = Object.freeze({
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  WIN: 'win',
  LOSE: 'lose',
});

export const LOGICAL_WIDTH = 900;
export const LOGICAL_HEIGHT = 600;

export const HUD_HEIGHT = 64;
export const PLAYFIELD_PADDING = 28;

export function createPlayfield(width = LOGICAL_WIDTH, height = LOGICAL_HEIGHT) {
  const left = PLAYFIELD_PADDING;
  const right = width - PLAYFIELD_PADDING;
  const top = HUD_HEIGHT + 12;
  const bottom = height - PLAYFIELD_PADDING;

  return {
    left,
    right,
    top,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}

export function createInitialState(config = {}) {
  const width = config.width ?? LOGICAL_WIDTH;
  const height = config.height ?? LOGICAL_HEIGHT;
  const targetScore = config.targetScore ?? 20;
  const initialLives = config.initialLives ?? 3;
  const playfield = createPlayfield(width, height);

  return {
    mode: GameMode.MENU,
    width,
    height,
    hudHeight: HUD_HEIGHT,
    playfield,
    score: 0,
    lives: initialLives,
    targetScore,
    elapsedTime: 0,
    player: {
      x: playfield.left + playfield.width / 2,
      y: playfield.bottom - 30,
      width: 110,
      height: 22,
      speed: 480,
    },
    notes: [],
  };
}

export function setGameMode(state, mode) {
  if (!Object.values(GameMode).includes(mode)) {
    throw new Error(`Invalid game mode: ${mode}`);
  }
  state.mode = mode;
  return state;
}

export function resetStateForPlay(state, config = {}) {
  const fresh = createInitialState({
    width: state.width,
    height: state.height,
    targetScore: config.targetScore ?? state.targetScore,
    initialLives: config.initialLives ?? 3,
  });

  Object.assign(state, fresh, { mode: GameMode.PLAYING });
  return state;
}
