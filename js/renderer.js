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

export function drawPlayfield(ctx, playfield, lanes = [], level = 1) {
  const { left, top, width, height, bottom, right } = playfield;

  ctx.save();
  // Inner playfield surface
  ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, 14);
  ctx.fill();

  // Clip interior arena elements cleanly to the playfield bounds
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, 14);
  ctx.clip();

  // Level 1 rhythm arena: clearly visible note paths & lane markings
  lanes.forEach((lane, index) => {
    // Alternating subtle lane track background
    ctx.fillStyle = index % 2 === 0
      ? 'rgba(30, 41, 59, 0.34)'
      : 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(lane.left, top, lane.width, height);

    // Subtle vertical note path center guide
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.setLineDash([6, 10]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lane.centerX, top + 20);
    ctx.lineTo(lane.centerX, lane.catchY - 22);
    ctx.stroke();
    ctx.setLineDash([]);

    // Lane divider line
    if (index > 0) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lane.left, top);
      ctx.lineTo(lane.left, bottom);
      ctx.stroke();
    }

    // Top note entry marker
    ctx.fillStyle = lane.color;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.roundRect(lane.centerX - 24, top + 6, 48, 5, 3);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Catch position receptor ring
    ctx.save();
    ctx.strokeStyle = lane.color;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(lane.centerX, lane.catchY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner dot marking exact catch center
    ctx.fillStyle = lane.color;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(lane.centerX, lane.catchY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Lane number label below the catch position
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.font = '600 12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`L${lane.label}`, lane.centerX, lane.catchY + 21);
  });

  // Catch zone horizontal line across all lanes
  const catchLineY = lanes[0]?.catchY ?? bottom - 34;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left + 12, catchLineY);
  ctx.lineTo(right - 12, catchLineY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle level badge in the top-left corner of the arena
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(left + 12, top + 16, 78, 22, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 11px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`LEVEL ${level}`, left + 51, top + 27);

  ctx.restore();

  // Clear outer playfield boundary
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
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
  // Fixed catcher theme: clean glowing bar with subtle inner highlight
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.roundRect(left, top, player.width, player.height, 11);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.roundRect(left + 10, top + 4, player.width - 20, 5, 3);
  ctx.fill();
  ctx.restore();
}

export function drawFrame(ctx, state) {
  clearCanvas(ctx, state.width, state.height);
  drawBackground(ctx, state.width, state.height, state.elapsedTime);
  drawHudSpace(ctx, state);
  drawPlayfield(ctx, state.playfield, state.lanes, state.level);

  if (
    state.mode === GameMode.PLAYING ||
    state.mode === GameMode.PAUSED ||
    state.mode === GameMode.WIN ||
    state.mode === GameMode.LOSE
  ) {
    drawPlayer(ctx, state.player);
  }
}
