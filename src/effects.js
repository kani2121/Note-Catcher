/**
 * Modular Animation, Pooled Particle, & Visual-Effects Manager for NOTE CATCHER (Phase 17).
 * Strictly isolated from core gameplay logic; honors reduced-effects accessibility settings
 * and keeps allocations bounded via fixed-size object pools.
 */

export const MAX_PARTICLE_POOL_SIZE = 96;
export const MAX_RING_POOL_SIZE = 16;
export const MAX_FLOATING_TEXT_POOL = 16;
export const REDUCED_EFFECTS_STORAGE_KEY = 'note_catcher_reduced_effects_v1';

function resolveStorage(explicitStorage = null) {
  if (explicitStorage) {
    return explicitStorage;
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Loads the persisted Reduced Effects preference safely, honoring OS prefers-reduced-motion.
 *
 * @param {Storage|null} [explicitStorage=null]
 * @returns {boolean}
 */
export function loadReducedEffectsSetting(explicitStorage = null) {
  const storage = resolveStorage(explicitStorage);
  if (storage && typeof storage.getItem === 'function') {
    try {
      const raw = storage.getItem(REDUCED_EFFECTS_STORAGE_KEY);
      if (raw === 'true') return true;
      if (raw === 'false') return false;
    } catch {
      // Ignore storage read failure cleanly
    }
  }

  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return true;
    }
  } catch {
    // Ignore matchMedia unavailability
  }

  return false;
}

/**
 * Saves the Reduced Effects preference safely to storage.
 *
 * @param {boolean} enabled
 * @param {Storage|null} [explicitStorage=null]
 * @returns {boolean}
 */
export function saveReducedEffectsSetting(enabled, explicitStorage = null) {
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }
  try {
    storage.setItem(REDUCED_EFFECTS_STORAGE_KEY, String(Boolean(enabled)));
    return true;
  } catch {
    return false;
  }
}

/**
 * Creates a fresh VFX manager with pre-allocated reusable pools.
 *
 * @param {object} [options={}]
 * @returns {object} VFX manager state
 */
export function createEffectsManager(options = {}) {
  const reduced =
    typeof options.reducedEffects === 'boolean' ? options.reducedEffects : false;

  const particles = Array.from({ length: MAX_PARTICLE_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    gravity: 0,
    life: 0,
    maxLife: 0.5,
    color: '#38f2e5',
    size: 4,
    shape: 'circle',
    rotation: 0,
    vr: 0,
  }));

  const rings = Array.from({ length: MAX_RING_POOL_SIZE }, () => ({
    active: false,
    x: 0,
    y: 0,
    radius: 10,
    maxRadius: 64,
    life: 0,
    maxLife: 0.45,
    color: '#ffd166',
    lineWidth: 3,
  }));

  const floatingTexts = Array.from({ length: MAX_FLOATING_TEXT_POOL }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -46,
    life: 0,
    maxLife: 1.0,
    text: '',
    color: '#ffd166',
    scale: 1,
  }));

  return {
    reducedEffects: reduced,
    particles,
    rings,
    floatingTexts,
    playerAnim: {
      mode: 'idle',
      catchFlash: 0,
      mistakeShake: 0,
      shieldPulse: 0,
      damageFlash: 0,
      celebrateTimer: 0,
    },
    lanePulses: [0, 0, 0, 0],
    transition: {
      active: false,
      title: '',
      subtitle: '',
      elapsed: 0,
      duration: 0.5,
      alpha: 0,
    },
    winLoseOverlay: {
      mode: null,
      intensity: 0,
    },
    getActiveParticleCount() {
      let count = 0;
      for (const p of particles) {
        if (p.active) count += 1;
      }
      return count;
    },
    clearAll() {
      for (const p of particles) p.active = false;
      for (const r of rings) r.active = false;
      for (const t of floatingTexts) t.active = false;
      this.lanePulses.fill(0);
    },
  };
}

/**
 * Toggles Reduced Effects mode on/off and persists the setting cleanly.
 *
 * @param {object} vfx
 * @param {boolean} enabled
 * @param {Storage|null} [storage=null]
 * @returns {boolean}
 */
export function setReducedEffects(vfx, enabled, storage = null) {
  const next = Boolean(enabled);
  if (vfx) {
    vfx.reducedEffects = next;
  }
  saveReducedEffectsSetting(next, storage);
  return next;
}

/**
 * Emits a bounded burst of pooled particles without exceeding MAX_PARTICLE_POOL_SIZE.
 *
 * @param {object} vfx
 * @param {number} x
 * @param {number} y
 * @param {string} color
 * @param {object} [options={}]
 * @returns {number} Number of emitted particles
 */
export function emitParticles(vfx, x, y, color = '#38f2e5', options = {}) {
  if (!vfx || !Array.isArray(vfx.particles)) {
    return 0;
  }

  const requested = Math.max(1, Number(options.count) || 8);
  const targetCount = vfx.reducedEffects ? Math.max(2, Math.ceil(requested * 0.4)) : requested;
  const shape = options.shape || 'circle';
  const gravity = Number(options.gravity) || 0;
  const speedBase = Number(options.speed) || 85;
  const life = Math.max(0.15, Number(options.life) || 0.48);

  let spawned = 0;
  for (const p of vfx.particles) {
    if (!p.active) {
      const angle = (spawned / targetCount) * Math.PI * 2 + (spawned % 2) * 0.22;
      const speed = speedBase + (spawned % 4) * 28;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.gravity = gravity;
      p.life = life;
      p.maxLife = life;
      p.color = color;
      p.size = 3.2 + (spawned % 3);
      p.shape = shape;
      p.rotation = angle;
      p.vr = (spawned % 2 === 0 ? 1 : -1) * 4.5;
      spawned += 1;
      if (spawned >= targetCount) {
        break;
      }
    }
  }
  return spawned;
}

/**
 * Emits a lightweight expanding shockwave ring from the ring pool.
 *
 * @param {object} vfx
 * @param {number} x
 * @param {number} y
 * @param {string} [color='#ffd166']
 * @param {number} [maxRadius=62]
 */
export function emitShockwaveRing(vfx, x, y, color = '#ffd166', maxRadius = 62) {
  if (!vfx || !Array.isArray(vfx.rings)) {
    return;
  }
  const scaledRadius = vfx.reducedEffects ? maxRadius * 0.65 : maxRadius;
  for (const r of vfx.rings) {
    if (!r.active) {
      r.active = true;
      r.x = x;
      r.y = y;
      r.radius = 10;
      r.maxRadius = scaledRadius;
      r.life = 0.42;
      r.maxLife = 0.42;
      r.color = color;
      r.lineWidth = vfx.reducedEffects ? 2 : 3;
      break;
    }
  }
}

/**
 * Emits a non-blocking floating text callout from the floating text pool.
 *
 * @param {object} vfx
 * @param {number} x
 * @param {number} y
 * @param {string} text
 * @param {string} [color='#ffd166']
 * @param {number} [scale=1]
 */
export function emitScorePopupEffect(vfx, x, y, text, color = '#ffd166', scale = 1) {
  if (!vfx || !Array.isArray(vfx.floatingTexts) || !text) {
    return;
  }
  for (const item of vfx.floatingTexts) {
    if (!item.active) {
      item.active = true;
      item.x = x;
      item.y = y;
      item.vy = -46;
      item.life = 1.05;
      item.maxLife = 1.05;
      item.text = text;
      item.color = color;
      item.scale = scale;
      break;
    }
  }
}

/**
 * Triggers a named player/catcher animation state smoothly without blocking controls.
 *
 * @param {object} vfx
 * @param {'catch'|'mistake'|'shield'|'damage'|'celebrate'} kind
 */
export function triggerPlayerAnimation(vfx, kind) {
  if (!vfx?.playerAnim) return;
  const anim = vfx.playerAnim;
  if (kind === 'catch') {
    anim.catchFlash = 1.0;
  } else if (kind === 'mistake') {
    anim.mistakeShake = 1.0;
  } else if (kind === 'shield') {
    anim.shieldPulse = 1.0;
  } else if (kind === 'damage') {
    anim.damageFlash = 1.0;
    anim.mistakeShake = 1.0;
  } else if (kind === 'celebrate') {
    anim.celebrateTimer = 2.0;
  }
}

/**
 * Computes frame-ready transform values for the player & catcher from state + animation timers.
 *
 * @param {object} vfx
 * @param {object} state
 * @param {number} elapsed
 * @param {number} [dt=0]
 * @returns {{ mode: string, bobY: number, tiltRad: number, scaleX: number, scaleY: number, shakeX: number, catchFlash: number, damageFlash: number, shieldPulse: number }}
 */
export function computePlayerAnimation(vfx, state, elapsed = 0, dt = 0) {
  const player = state?.player;
  const anim = vfx?.playerAnim || {
    mode: 'idle',
    catchFlash: 0,
    mistakeShake: 0,
    shieldPulse: 0,
    damageFlash: 0,
    celebrateTimer: 0,
  };
  const reduced = Boolean(vfx?.reducedEffects);

  const isCompleted = state?.status === 'level-complete';
  const isMoving = Boolean(player && player.direction !== 'idle');

  let mode = 'idle';
  if (isCompleted || anim.celebrateTimer > 0) mode = 'celebrate';
  else if (anim.damageFlash > 0) mode = 'damage';
  else if (anim.catchFlash > 0.2) mode = 'catch';
  else if (isMoving) mode = 'move';
  anim.mode = mode;

  const stride = isMoving ? Math.sin((player?.animTime || 0) * 16) : 0;
  const bobY =
    mode === 'celebrate'
      ? Math.abs(Math.sin(elapsed * 7)) * (reduced ? 3 : 8)
      : isMoving
        ? Math.abs(stride) * 4
        : Math.sin(elapsed * 3) * (reduced ? 1 : 2.2);

  const tiltRad =
    player?.direction === 'left' ? -0.06 : player?.direction === 'right' ? 0.06 : 0;

  const catchStretch = reduced ? anim.catchFlash * 0.04 : anim.catchFlash * 0.14;
  const scaleX = Number((1 + catchStretch).toFixed(4));
  const scaleY = Number((1 - catchStretch * 0.7).toFixed(4));

  const shakeAmp = reduced ? 0 : anim.mistakeShake * 4;
  const shakeX = shakeAmp > 0 ? Math.sin(elapsed * 55) * shakeAmp : 0;

  return {
    mode,
    bobY,
    tiltRad,
    scaleX,
    scaleY,
    shakeX,
    catchFlash: anim.catchFlash,
    damageFlash: anim.damageFlash,
    shieldPulse: anim.shieldPulse,
  };
}

/**
 * Computes per-note animation transforms & glow styles for the 5 unique note types.
 *
 * @param {object} note
 * @param {number} elapsed
 * @param {boolean} [reducedEffects=false]
 * @returns {object} Visual transform descriptor
 */
export function getNoteAnimationTransform(note, elapsed = 0, reducedEffects = false) {
  const id = Number(note?.id) || 0;
  const type = note?.type || 'normal';
  const floatOffsetX = reducedEffects ? 0 : Math.sin(elapsed * 3.2 + id * 1.1) * 2.5;
  const pulseScale = 1 + Math.sin(elapsed * 5.5 + id) * (reducedEffects ? 0.02 : 0.055);
  const glowScale = reducedEffects ? 0.35 : 1;

  if (type === 'bonus') {
    return {
      offsetX: floatOffsetX,
      scale: pulseScale * 1.03,
      glowBlur: Math.round(20 * glowScale),
      sparklesCount: reducedEffects ? 1 : 4,
      sparkleAngle: elapsed * 4.2,
      timeRingAngle: 0,
      spinAngle: 0,
    };
  }
  if (type === 'slow-motion') {
    return {
      offsetX: floatOffsetX * 0.6,
      scale: pulseScale,
      glowBlur: Math.round(18 * glowScale),
      sparklesCount: 0,
      sparkleAngle: 0,
      timeRingAngle: elapsed * 2.4 + id,
      spinAngle: 0,
    };
  }
  if (type === 'shield') {
    return {
      offsetX: floatOffsetX * 0.5,
      scale: 1 + Math.sin(elapsed * 4 + id) * (reducedEffects ? 0.02 : 0.05),
      glowBlur: Math.round(18 * glowScale),
      sparklesCount: 0,
      sparkleAngle: 0,
      timeRingAngle: 0,
      spinAngle: 0,
    };
  }
  if (type === 'mystery') {
    return {
      offsetX: floatOffsetX * 1.1,
      scale: pulseScale,
      glowBlur: Math.round(18 * glowScale),
      sparklesCount: reducedEffects ? 1 : 2,
      sparkleAngle: -elapsed * 3.2,
      timeRingAngle: 0,
      spinAngle: -elapsed * 2.8 + 0.4,
    };
  }

  return {
    offsetX: floatOffsetX,
    scale: pulseScale,
    glowBlur: Math.round(12 * glowScale),
    sparklesCount: 0,
    sparkleAngle: 0,
    timeRingAngle: 0,
    spinAngle: 0,
  };
}

/**
 * Emits note-type-specific collection bursts, shockwaves, and score popups cleanly.
 *
 * @param {object} vfx
 * @param {object} note
 * @param {number} x
 * @param {number} y
 * @param {string} [popupText='']
 */
export function emitNoteCollectionEffect(vfx, note, x, y, popupText = '') {
  const type = note?.type || 'normal';
  const color = note?.color || '#38f2e5';

  if (type === 'bonus' || type === 'golden') {
    emitParticles(vfx, x, y, '#ffd166', { count: 14, shape: 'star', speed: 105 });
    emitShockwaveRing(vfx, x, y, '#ffd166', 70);
    if (popupText) emitScorePopupEffect(vfx, x, y - 14, popupText, '#fbbf24', 1.15);
  } else if (type === 'slow-motion') {
    emitParticles(vfx, x, y, '#38bdf8', { count: 10, shape: 'circle', speed: 70 });
    emitShockwaveRing(vfx, x, y, '#38bdf8', 74);
    if (popupText) emitScorePopupEffect(vfx, x, y - 14, popupText, '#7dd3fc', 1.05);
  } else if (type === 'shield') {
    emitParticles(vfx, x, y, '#4ade80', { count: 12, shape: 'spark', speed: 90 });
    emitShockwaveRing(vfx, x, y, '#4ade80', 68);
    if (popupText) emitScorePopupEffect(vfx, x, y - 14, popupText, '#86efac', 1.05);
  } else if (type === 'mystery') {
    emitParticles(vfx, x, y, '#e879f9', { count: 14, shape: 'star', speed: 110 });
    emitShockwaveRing(vfx, x, y, '#c084fc', 72);
    if (popupText) emitScorePopupEffect(vfx, x, y - 14, popupText, '#f0abfc', 1.15);
  } else {
    emitParticles(vfx, x, y, color, { count: 8, shape: 'circle', speed: 85 });
    if (popupText) emitScorePopupEffect(vfx, x, y - 12, popupText, color, 1);
  }

  triggerPlayerAnimation(vfx, type === 'shield' ? 'shield' : 'catch');
}

/**
 * Triggers a combo milestone celebration burst & shockwave ring without awarding points.
 *
 * @param {object} vfx
 * @param {number} x
 * @param {number} y
 * @param {number} multiplier
 */
export function emitComboMilestoneEffect(vfx, x, y, multiplier = 2) {
  emitParticles(vfx, x, y, '#ffd166', { count: 12, shape: 'star', speed: 95 });
  emitShockwaveRing(vfx, x, y, '#ffd166', 78);
  emitScorePopupEffect(vfx, x, y - 24, `COMBO x${multiplier}!`, '#ffd166', 1.2);
}

/**
 * Triggers a Level 2 Neon Beat City lane activation glow pulse.
 *
 * @param {object} vfx
 * @param {number} laneIndex
 */
export function triggerLanePulse(vfx, laneIndex) {
  if (!vfx || !Array.isArray(vfx.lanePulses)) return;
  if (laneIndex >= 0 && laneIndex < vfx.lanePulses.length) {
    vfx.lanePulses[laneIndex] = 1.0;
  }
}

/**
 * Computes level-specific background/ambient effect parameters per world.
 *
 * @param {object} vfx
 * @param {object} state
 * @param {number} elapsed
 * @returns {object} Level effect frame descriptor
 */
export function getLevelEffectFrame(vfx, state, elapsed = 0) {
  const level = state?.currentLevel || 1;
  const reduced = Boolean(vfx?.reducedEffects);
  const beatPulse = Math.max(0, Number(state?.beatPulse) || 0);
  const beatGlow = reduced ? beatPulse * 0.25 : beatPulse;

  if (level === 2) {
    return {
      theme: 'neon',
      beatGlow,
      laneAlphas: [...(vfx?.lanePulses || [0, 0, 0, 0])],
      scanlineShift: (elapsed * 24) % 40,
    };
  }
  if (level === 3) {
    return {
      theme: 'forest',
      fireflyIntensity: reduced ? 0.3 : 0.65 + Math.sin(elapsed * 2.2) * 0.2,
      previewGlow: state?.memoryPreviewActive ? 0.85 : 0,
    };
  }
  if (level === 4) {
    return {
      theme: 'cosmic',
      gravityActive: Boolean(state?.gravityShiftActive),
      gravityAlpha: state?.gravityShiftActive ? (reduced ? 0.22 : 0.45 + Math.sin(elapsed * 6) * 0.1) : 0,
      starTwinkle: reduced ? 0.2 : 0.6 + Math.sin(elapsed * 3) * 0.25,
    };
  }
  if (level === 5) {
    return {
      theme: 'symphony',
      spotlightAlpha: (reduced ? 0.12 : 0.28) + beatGlow * 0.22,
      celebrationActive: state?.status === 'level-complete',
    };
  }

  return {
    theme: 'garden',
    ambientGlow: (reduced ? 0.1 : 0.22) + Math.sin(elapsed * 1.4) * 0.05,
  };
}

/**
 * Starts a non-overlapping level/stage visual transition banner.
 *
 * @param {object} vfx
 * @param {string} title
 * @param {string} [subtitle='']
 * @returns {boolean} True if started cleanly, false if already transitioning
 */
export function startLevelTransition(vfx, title, subtitle = '') {
  if (!vfx?.transition || vfx.transition.active) {
    return false;
  }

  const duration = vfx.reducedEffects ? 0.2 : 0.55;
  vfx.transition.active = true;
  vfx.transition.title = title || '';
  vfx.transition.subtitle = subtitle || '';
  vfx.transition.elapsed = 0;
  vfx.transition.duration = duration;
  vfx.transition.alpha = 1;
  return true;
}

/**
 * Updates all particle, shockwave ring, floating text, player anim, and transition timers cleanly.
 *
 * @param {object} vfx
 * @param {object} state
 * @param {number} elapsed
 * @param {number} dt
 */
export function updateEffectsManager(vfx, state, elapsed = 0, dt = 0) {
  if (!vfx) return;
  const safeDt = Math.max(0, Number(dt) || 0);

  for (const p of vfx.particles) {
    if (!p.active) continue;
    p.life -= safeDt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    p.vy += p.gravity * safeDt;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.rotation += p.vr * safeDt;
  }

  for (const r of vfx.rings) {
    if (!r.active) continue;
    r.life -= safeDt;
    if (r.life <= 0) {
      r.active = false;
      continue;
    }
    const progress = 1 - r.life / r.maxLife;
    r.radius = 10 + (r.maxRadius - 10) * progress;
  }

  for (const t of vfx.floatingTexts) {
    if (!t.active) continue;
    t.life -= safeDt;
    if (t.life <= 0) {
      t.active = false;
      continue;
    }
    t.y += t.vy * safeDt;
  }

  const anim = vfx.playerAnim;
  if (anim) {
    anim.catchFlash = Math.max(0, anim.catchFlash - safeDt * 4.5);
    anim.mistakeShake = Math.max(0, anim.mistakeShake - safeDt * 4.0);
    anim.shieldPulse = Math.max(0, anim.shieldPulse - safeDt * 2.2);
    anim.damageFlash = Math.max(0, anim.damageFlash - safeDt * 3.0);
    anim.celebrateTimer = Math.max(0, anim.celebrateTimer - safeDt);
  }

  if (Array.isArray(vfx.lanePulses)) {
    for (let i = 0; i < vfx.lanePulses.length; i += 1) {
      if (vfx.lanePulses[i] > 0) {
        vfx.lanePulses[i] = Math.max(0, vfx.lanePulses[i] - safeDt * 3.2);
      }
    }
  }

  if (vfx.transition?.active) {
    vfx.transition.elapsed += safeDt;
    const pct = Math.min(1, vfx.transition.elapsed / Math.max(0.05, vfx.transition.duration));
    vfx.transition.alpha = Math.max(0, 1 - pct);
    if (pct >= 1) {
      vfx.transition.active = false;
      vfx.transition.alpha = 0;
    }
  }

  computePlayerAnimation(vfx, state, elapsed, safeDt);
}
