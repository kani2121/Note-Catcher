export const STAGE_WIDTH = 960;
export const STAGE_HEIGHT = 540;

export const DEFAULT_PLAYER_WIDTH = 84;
export const DEFAULT_PLAYER_HEIGHT = 74;
export const DEFAULT_PLAYER_SPEED = 420;

export const DEFAULT_CATCHER_WIDTH = 78;
export const DEFAULT_CATCHER_HEIGHT = 24;

/**
 * Aligns the catcher basket position relative to the player.
 * Keeping this in one helper prepares exact coordinates for future collision checks.
 *
 * @param {object} player
 * @returns {object} Catcher bounding box.
 */
export function syncCatcherPosition(player) {
  player.catcher.x = player.x + (player.width - player.catcher.width) / 2;
  player.catcher.y = player.y + player.height - player.catcher.height - 2;
  return player.catcher;
}

/**
 * Creates a fresh player state object with nested catcher basket dimensions.
 *
 * @param {number} [stageWidth=STAGE_WIDTH]
 * @param {number} [stageHeight=STAGE_HEIGHT]
 * @returns {object} Initial player state.
 */
export function createInitialPlayer(
  stageWidth = STAGE_WIDTH,
  stageHeight = STAGE_HEIGHT
) {
  const width = DEFAULT_PLAYER_WIDTH;
  const height = DEFAULT_PLAYER_HEIGHT;
  const x = (stageWidth - width) / 2;
  const y = stageHeight - height - 24;

  const player = {
    x,
    y,
    width,
    height,
    speed: DEFAULT_PLAYER_SPEED,
    direction: 'idle',
    facing: 'right',
    animTime: 0,
    turnFlash: 0,
    catcher: {
      x: 0,
      y: 0,
      width: DEFAULT_CATCHER_WIDTH,
      height: DEFAULT_CATCHER_HEIGHT,
    },
  };

  syncCatcherPosition(player);
  return player;
}

/**
 * Updates horizontal player movement, animation timers, and canvas boundaries.
 * Movement only occurs while state.status === 'playing'.
 *
 * @param {object} state - Full game state.
 * @param {{ left?: boolean, right?: boolean }} input - Active movement flags.
 * @param {number} dt - Frame delta time in seconds.
 * @param {number} [stageWidth=STAGE_WIDTH] - Logical stage width for boundary checks.
 * @returns {object|undefined} Updated player object.
 */
export function updatePlayerMovement(
  state,
  input = {},
  dt = 0,
  stageWidth = STAGE_WIDTH
) {
  if (!state || !state.player) {
    return undefined;
  }

  const { player } = state;

  if (state.status !== 'playing') {
    player.direction = 'idle';
    return player;
  }

  const movingLeft = Boolean(input.left);
  const movingRight = Boolean(input.right);

  let moveAxis = 0;
  let nextDirection = 'idle';

  if (movingLeft && !movingRight) {
    moveAxis = -1;
    nextDirection = 'left';
  } else if (movingRight && !movingLeft) {
    moveAxis = 1;
    nextDirection = 'right';
  }

  if (nextDirection !== 'idle' && nextDirection !== player.facing) {
    player.facing = nextDirection;
    player.turnFlash = 1;
  }

  player.direction = nextDirection;

  const safeDt = Math.max(0, Number(dt) || 0);
  if (moveAxis !== 0) {
    player.x += moveAxis * player.speed * safeDt;
    player.animTime += safeDt;
  }

  const maxX = Math.max(0, stageWidth - player.width);
  if (player.x < 0) {
    player.x = 0;
  } else if (player.x > maxX) {
    player.x = maxX;
  }

  if (player.turnFlash > 0) {
    player.turnFlash = Math.max(0, player.turnFlash - safeDt * 5.5);
  }

  syncCatcherPosition(player);
  return player;
}
