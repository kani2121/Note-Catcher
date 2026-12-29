import { getLevelConfig } from './levels.js';

export const GameMode = Object.freeze({
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  WIN: 'win',
  LOSE: 'lose',
});

const ALLOWED_TRANSITIONS = Object.freeze({
  [GameMode.MENU]: [GameMode.PLAYING],
  [GameMode.PLAYING]: [GameMode.PAUSED, GameMode.WIN, GameMode.LOSE, GameMode.MENU],
  [GameMode.PAUSED]: [GameMode.PLAYING, GameMode.MENU],
  [GameMode.WIN]: [GameMode.PLAYING, GameMode.MENU],
  [GameMode.LOSE]: [GameMode.PLAYING, GameMode.MENU],
});

export function canTransition(fromMode, toMode) {
  const allowed = ALLOWED_TRANSITIONS[fromMode];
  return Array.isArray(allowed) && allowed.includes(toMode);
}

export function transitionTo(state, nextMode) {
  if (!Object.values(GameMode).includes(nextMode)) {
    throw new Error(`Invalid game mode: ${nextMode}`);
  }
  if (state.mode === nextMode) return false;
  if (!canTransition(state.mode, nextMode)) return false;
  state.mode = nextMode;
  return true;
}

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

export const LANE_COLORS = Object.freeze([
  '#38bdf8', // Lane 1 - sky
  '#818cf8', // Lane 2 - indigo
  '#c084fc', // Lane 3 - purple
  '#f472b6', // Lane 4 - pink
]);

export function createArenaLanes(playfield, count = 4, colors = LANE_COLORS) {
  const laneWidth = playfield.width / count;
  const catchY = playfield.bottom - 34;

  return Array.from({ length: count }, (_, index) => {
    const left = playfield.left + laneWidth * index;
    const right = left + laneWidth;
    return {
      index,
      label: String(index + 1),
      left,
      right,
      centerX: left + laneWidth / 2,
      width: laneWidth,
      catchY,
      color: colors[index % colors.length],
    };
  });
}

export function createInitialState(config = {}) {
  const levelConfig = getLevelConfig(config.level ?? 1);
  const width = config.width ?? LOGICAL_WIDTH;
  const height = config.height ?? LOGICAL_HEIGHT;
  const targetScore = config.targetScore ?? levelConfig.targetScore;
  const initialLives = config.initialLives ?? levelConfig.initialLives;
  const playfield = createPlayfield(width, height);
  const lanes = createArenaLanes(playfield, config.laneCount ?? 4, levelConfig.laneColors);
  const catchY = playfield.bottom - 34;

  return {
    mode: GameMode.MENU,
    level: levelConfig.id,
    levelName: levelConfig.name,
    width,
    height,
    hudHeight: HUD_HEIGHT,
    playfield,
    lanes,
    catchY,
    score: 0,
    lives: initialLives,
    targetScore,
    elapsedTime: 0,
    player: {
      x: playfield.left + playfield.width / 2,
      y: catchY,
      targetX: playfield.left + playfield.width / 2,
      vx: 0,
      width: 110,
      height: 22,
      speed: 520,
      activeLane: 1,
      moveGlow: 0,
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
