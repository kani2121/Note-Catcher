export const GameMode = Object.freeze({
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  WIN: 'win',
  LOSE: 'lose',
});

export function createInitialState(config = {}) {
  const width = config.width ?? 900;
  const height = config.height ?? 600;
  const targetScore = config.targetScore ?? 20;
  const initialLives = config.initialLives ?? 3;

  return {
    mode: GameMode.MENU,
    width,
    height,
    score: 0,
    lives: initialLives,
    targetScore,
    elapsedTime: 0,
    player: {
      x: width / 2,
      y: height - 60,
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
