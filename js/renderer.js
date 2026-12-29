import { GameMode } from './state.js';

export function resizeCanvas(canvas, container, state) {
  const rect = container.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Preserve the logical game area proportions across any viewport size.
  const scaleX = rect.width / state.width;
  const scaleY = rect.height / state.height;
  const scale = Math.min(scaleX, scaleY);
  const offsetX = (rect.width - state.width * scale) / 2;
  const offsetY = (rect.height - state.height * scale) / 2;

  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, offsetX * dpr, offsetY * dpr);
}

export function clearCanvas(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
}

export function drawBackground(ctx, width, height, elapsedTime) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#090e1d');
  gradient.addColorStop(0.55, '#111a33');
  gradient.addColorStop(1, '#182442');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Soft ambient glow behind the playfield center
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.48,
    40,
    width / 2,
    height * 0.48,
    width * 0.55
  );
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal musical staff lines inside the playfield
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  const lineGap = 48;
  const offset = (elapsedTime * 12) % lineGap;
  for (let y = offset; y < height; y += lineGap) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHudSpace(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(7, 11, 24, 0.72)';
  ctx.fillRect(0, 0, state.width, state.hudHeight);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, state.hudHeight);
  ctx.lineTo(state.width, state.hudHeight);
  ctx.stroke();
  ctx.restore();
}

export function drawPlayfield(ctx, playfield) {
  const { left, top, width, height, bottom, right } = playfield;

  ctx.save();
  // Inner playfield surface
  ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, 14);
  ctx.fill();

  // Subtle vertical lane guides for visual readability
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  const lanes = 4;
  for (let i = 1; i < lanes; i += 1) {
    const laneX = left + (width / lanes) * i;
    ctx.beginPath();
    ctx.moveTo(laneX, top + 12);
    ctx.lineTo(laneX, bottom - 12);
    ctx.stroke();
  }

  // Catch zone indicator line near the bottom of the playfield
  const catchLineY = bottom - 30;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left + 16, catchLineY);
  ctx.lineTo(right - 16, catchLineY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Clear outer playfield boundary
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, 14);
  ctx.stroke();
  ctx.restore();
}

export function drawPlayer(ctx, player) {
  const left = player.x - player.width / 2;
  const top = player.y - player.height / 2;

  ctx.save();
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.roundRect(left, top, player.width, player.height, 11);
  ctx.fill();
  ctx.restore();
}

export function drawFrame(ctx, state) {
  clearCanvas(ctx, state.width, state.height);
  drawBackground(ctx, state.width, state.height, state.elapsedTime);
  drawHudSpace(ctx, state);
  drawPlayfield(ctx, state.playfield);

  if (
    state.mode === GameMode.PLAYING ||
    state.mode === GameMode.PAUSED ||
    state.mode === GameMode.WIN ||
    state.mode === GameMode.LOSE
  ) {
    drawPlayer(ctx, state.player);
  }
}
