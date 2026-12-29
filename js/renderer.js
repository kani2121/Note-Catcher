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

export function drawBackground(ctx, width, height, elapsedTime, theme = 'garden') {
  const isNeon = theme === 'neon';
  const isSunset = theme === 'sunset';
  const isIce = theme === 'ice';
  const isSpace = theme === 'space';

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  if (isSpace) {
    gradient.addColorStop(0, '#020617');
    gradient.addColorStop(0.5, '#0f0728');
    gradient.addColorStop(1, '#1e1b4b');
  } else if (isIce) {
    gradient.addColorStop(0, '#082f49');
    gradient.addColorStop(0.5, '#0c4a6e');
    gradient.addColorStop(1, '#0284c7');
  } else if (isSunset) {
    gradient.addColorStop(0, '#2b1055');
    gradient.addColorStop(0.5, '#7c2d52');
    gradient.addColorStop(1, '#c2410c');
  } else if (isNeon) {
    gradient.addColorStop(0, '#090314');
    gradient.addColorStop(0.55, '#190a2e');
    gradient.addColorStop(1, '#261042');
  } else {
    gradient.addColorStop(0, '#071b18');
    gradient.addColorStop(0.55, '#0f2b27');
    gradient.addColorStop(1, '#163532');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    40,
    width / 2,
    height * 0.45,
    width * 0.55
  );
  glow.addColorStop(
    0,
    isSpace
      ? 'rgba(192, 132, 252, 0.2)'
      : isIce
        ? 'rgba(125, 211, 252, 0.22)'
        : isSunset
          ? 'rgba(253, 186, 116, 0.22)'
          : isNeon
            ? 'rgba(236, 72, 153, 0.16)'
            : 'rgba(52, 211, 153, 0.14)'
  );
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient particles (neon sparks or garden fireflies)
  ctx.save();
  for (let i = 0; i < 8; i += 1) {
    const x = ((i * 137) % width) + Math.sin(elapsedTime * 0.6 + i) * 18;
    const y = ((i * 89) % height) + Math.cos(elapsedTime * 0.5 + i * 1.4) * 12;
    const pulse = 0.25 + 0.25 * Math.sin(elapsedTime * (isNeon ? 4 : 2) + i);
    if (isNeon) {
      ctx.fillStyle = i % 2 === 0
        ? `rgba(34, 211, 238, ${pulse})`
        : `rgba(236, 72, 153, ${pulse})`;
    } else {
      ctx.fillStyle = i % 2 === 0
        ? `rgba(251, 191, 36, ${pulse})`
        : `rgba(52, 211, 153, ${pulse})`;
    }
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtle horizontal musical staff lines inside the playfield
  ctx.save();
  ctx.strokeStyle = isNeon ? 'rgba(34, 211, 238, 0.1)' : 'rgba(167, 243, 208, 0.08)';
  ctx.lineWidth = 1;
  const lineGap = 48;
  const offset = (elapsedTime * (isNeon ? 24 : 12)) % lineGap;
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

export function drawPlayfield(ctx, playfield, lanes = [], level = 1, activeLane = -1, beatPulse = 0) {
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
    const isActive = index === activeLane;

    // Alternating subtle lane track background + active lane highlight
    ctx.fillStyle = index % 2 === 0
      ? 'rgba(30, 41, 59, 0.34)'
      : 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(lane.left, top, lane.width, height);

    if (isActive) {
      const activeGrad = ctx.createLinearGradient(0, top, 0, bottom);
      activeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
      activeGrad.addColorStop(1, 'rgba(56, 189, 248, 0.16)');
      ctx.fillStyle = activeGrad;
      ctx.fillRect(lane.left, top, lane.width, height);
    }

    // Subtle vertical note path center guide
    ctx.strokeStyle = isActive ? lane.color : 'rgba(148, 163, 184, 0.14)';
    ctx.globalAlpha = isActive ? 0.45 : 1;
    ctx.setLineDash([6, 10]);
    ctx.lineWidth = isActive ? 2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(lane.centerX, top + 20);
    ctx.lineTo(lane.centerX, lane.catchY - 22);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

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
    ctx.globalAlpha = isActive ? 0.9 : 0.55;
    ctx.beginPath();
    ctx.roundRect(lane.centerX - 24, top + 6, 48, 5, 3);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Catch position receptor ring
    ctx.save();
    ctx.strokeStyle = lane.color;
    ctx.fillStyle = isActive ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.8)';
    ctx.lineWidth = isActive ? 3.5 : 2.5;
    if (isActive) {
      ctx.shadowColor = lane.color;
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.arc(lane.centerX, lane.catchY, isActive ? 20 : 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner dot marking exact catch center
    ctx.fillStyle = lane.color;
    ctx.globalAlpha = isActive ? 0.95 : 0.5;
    ctx.beginPath();
    ctx.arc(lane.centerX, lane.catchY, isActive ? 6 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Lane number label below the catch position
    ctx.fillStyle = isActive ? '#f8fafc' : 'rgba(226, 232, 240, 0.72)';
    ctx.font = isActive
      ? '700 12px system-ui, -apple-system, sans-serif'
      : '600 12px system-ui, -apple-system, sans-serif';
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
  const badgeMap = {
    1: { bg: 'rgba(7, 27, 24, 0.82)', border: 'rgba(52, 211, 153, 0.5)', text: '#d1fae5', label: 'MELODY GARDEN' },
    2: { bg: 'rgba(25, 10, 46, 0.85)', border: 'rgba(236, 72, 153, 0.55)', text: '#fae8ff', label: 'NEON BEAT CITY' },
    3: { bg: 'rgba(67, 20, 48, 0.85)', border: 'rgba(253, 186, 116, 0.65)', text: '#ffedd5', label: 'SOLAR COAST' },
    4: { bg: 'rgba(8, 47, 73, 0.85)', border: 'rgba(125, 211, 252, 0.65)', text: '#e0f2fe', label: 'FROST CAVERN' },
    5: { bg: 'rgba(15, 7, 40, 0.88)', border: 'rgba(192, 132, 252, 0.65)', text: '#f3e8ff', label: 'COSMIC VOID' },
  };
  const badge = badgeMap[level] ?? badgeMap[1];
  const isNeon = level === 2;
  ctx.fillStyle = badge.bg;
  ctx.strokeStyle = badge.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(left + 12, top + 16, 196, 22, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = badge.text;
  ctx.font = '700 11px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`LEVEL ${level} · ${badge.label}`, left + 110, top + 27);

  ctx.restore();

  // Clear outer playfield boundary with subtle beat pulse
  ctx.strokeStyle = isNeon ? 'rgba(236, 72, 153, 0.55)' : 'rgba(56, 189, 248, 0.5)';
  ctx.lineWidth = 2 + beatPulse * 2;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, 14);
  ctx.stroke();
  ctx.restore();
}

export function drawPlayer(ctx, player, elapsedTime = 0, activeLaneColor = '#38bdf8') {
  const pulse = 1 + Math.sin(elapsedTime * 5) * 0.02;
  const tilt = Math.max(-0.08, Math.min(0.08, (player.vx || 0) / 5000));
  const glow = 16 + (player.moveGlow || 0) * 14;
  const w = player.width * pulse;
  const h = player.height;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(tilt);

  // Fixed catcher theme with responsive movement glow
  ctx.fillStyle = activeLaneColor;
  ctx.shadowColor = activeLaneColor;
  ctx.shadowBlur = glow;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 11);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 10, -h / 2 + 4, w - 20, 5, 3);
  ctx.fill();
  ctx.restore();
}

const LEVEL_5_SYMBOLS = ['★', '♦', '▲', '●', '♣', '♥'];

export function drawNotes(ctx, notes = [], lanes = [], level = 1) {
  for (let i = 0; i < notes.length; i += 1) {
    const note = notes[i];
    const lane = lanes[note.lane];
    const isFireSymbol = level === 5 && !note.isBomb && !note.isHazard;
    const baseColor = note.isBomb
      ? '#111827'
      : note.isHazard
        ? '#ef4444'
        : isFireSymbol
          ? '#f97316'
          : note.type === 'bonus'
            ? '#fbbf24'
            : note.type === 'fast'
              ? '#fb7185'
              : lane?.color ?? '#38bdf8';

    ctx.save();
    if (isFireSymbol) {
      // Glowing fire aura trailing above the falling symbol
      const fireGrad = ctx.createRadialGradient(
        note.x,
        note.y - 6,
        2,
        note.x,
        note.y - 10,
        note.radius + 12
      );
      fireGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      fireGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.65)');
      fireGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.arc(note.x, note.y - 8, note.radius + 12, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = baseColor;
    ctx.shadowColor = note.isBomb || isFireSymbol ? '#ef4444' : baseColor;
    ctx.shadowBlur = note.isBomb || isFireSymbol ? 18 : note.type === 'bonus' ? 16 : 10;
    ctx.beginPath();
    ctx.arc(note.x, note.y, note.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.lineWidth = note.isBomb ? 3 : 2;
    ctx.strokeStyle = note.isBomb ? '#ef4444' : 'rgba(255, 255, 255, 0.75)';
    ctx.stroke();

    if (note.isBomb) {
      // Bomb fuse and spark
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(note.x, note.y - note.radius);
      ctx.lineTo(note.x + 5, note.y - note.radius - 7);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(note.x + 6, note.y - note.radius - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sequence label inside the note (alphabets in L4, fire symbols in L5)
    const noteLabel = note.isBomb
      ? '💣'
      : note.isHazard
        ? '!'
        : level === 4
          ? String.fromCharCode(64 + (((note.sequenceValue - 1) % 26) + 1))
          : level === 5
            ? LEVEL_5_SYMBOLS[(note.sequenceValue - 1) % LEVEL_5_SYMBOLS.length]
            : String(note.sequenceValue);
    ctx.fillStyle = note.isBomb || note.isHazard ? '#fef2f2' : '#0f172a';
    ctx.font = '800 13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(noteLabel, note.x, note.y + 0.5);
    ctx.restore();
  }
}

export function drawFeedback(ctx, scoring) {
  const fb = scoring?.feedback;
  if (!fb) return;

  const alpha = Math.max(0, Math.min(1, fb.timer / fb.duration));
  const color = fb.kind === 'correct'
    ? '#34d399'
    : fb.kind === 'wrong'
      ? '#fb7185'
      : '#fbbf24';

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '800 18px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 8;
  ctx.fillText(fb.message, fb.x, fb.y - (1 - alpha) * 24);
  ctx.restore();
}

export function drawFrame(ctx, state) {
  clearCanvas(ctx, state.width, state.height);
  const themeMap = { 1: 'garden', 2: 'neon', 3: 'sunset', 4: 'ice', 5: 'space' };
  const theme = themeMap[state.level] ?? 'garden';
  drawBackground(ctx, state.width, state.height, state.elapsedTime, theme);
  drawHudSpace(ctx, state);
  const showActive =
    state.mode === GameMode.PLAYING ||
    state.mode === GameMode.PAUSED;
  const activeLane = showActive ? state.player.activeLane : -1;
  drawPlayfield(ctx, state.playfield, state.lanes, state.level, activeLane, state.beatPulse ?? 0);

  if (
    state.mode === GameMode.PLAYING ||
    state.mode === GameMode.PAUSED ||
    state.mode === GameMode.WIN ||
    state.mode === GameMode.LOSE
  ) {
    drawNotes(ctx, state.notes, state.lanes, state.level);
    const laneColor = state.lanes[state.player.activeLane]?.color ?? '#38bdf8';
    drawPlayer(ctx, state.player, state.elapsedTime, laneColor);
    drawFeedback(ctx, state.scoring);
  }
}
