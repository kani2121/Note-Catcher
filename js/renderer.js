import { GameMode } from './state.js';

export function resizeCanvas(canvas, container, state) {
  const rect = container.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  state.width = rect.width;
  state.height = rect.height;
  state.player.y = Math.max(80, state.height - 54);
  state.player.x = Math.min(
    Math.max(state.player.x, state.player.width / 2),
    state.width - state.player.width / 2
  );
}

export function clearCanvas(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
}

export function drawBackground(ctx, width, height, elapsedTime) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#0f172a');
  gradient.addColorStop(1, '#1e293b');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal musical staff lines
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
  ctx.lineWidth = 1;
  const lineGap = Math.max(36, height / 10);
  const offset = (elapsedTime * 12) % lineGap;
  for (let y = offset; y < height; y += lineGap) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPlayer(ctx, player) {
  const left = player.x - player.width / 2;
  const top = player.y - player.height / 2;

  ctx.save();
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.5)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.roundRect(left, top, player.width, player.height, 11);
  ctx.fill();
  ctx.restore();
}

export function drawFrame(ctx, state) {
  clearCanvas(ctx, state.width, state.height);
  drawBackground(ctx, state.width, state.height, state.elapsedTime);

  if (
    state.mode === GameMode.PLAYING ||
    state.mode === GameMode.PAUSED ||
    state.mode === GameMode.WIN ||
    state.mode === GameMode.LOSE
  ) {
    drawPlayer(ctx, state.player);
  }
}
