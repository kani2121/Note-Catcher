import { addScore } from './scoring.js';

export const SLOW_MOTION_DURATION = 5;
export const SLOW_MOTION_FACTOR = 0.5;
export const RECENT_MESSAGE_DURATION = 2.6;

export const MYSTERY_OUTCOMES = Object.freeze([
  'bonus-30',
  'slow-motion',
  'shield',
]);

/**
 * Records original speeds once and scales an entity's speeds by the active factor.
 *
 * @param {object} entity
 * @param {number} factor
 */
export function applySlowMotionToEntity(entity, factor) {
  if (!entity || typeof entity !== 'object') {
    return;
  }

  if (typeof entity.speed === 'number') {
    if (typeof entity.baseSpeed !== 'number') {
      entity.baseSpeed = entity.speed;
    }
    entity.speed = entity.baseSpeed * factor;
  }

  if (typeof entity.curveSpeed === 'number') {
    if (typeof entity.baseCurveSpeed !== 'number') {
      entity.baseCurveSpeed = entity.curveSpeed;
    }
    entity.curveSpeed = entity.baseCurveSpeed * factor;
  }

  if (typeof entity.vx === 'number') {
    if (typeof entity.baseVx !== 'number') {
      entity.baseVx = Math.abs(entity.vx);
    }
    const dirX = entity.vx === 0 ? 0 : Math.sign(entity.vx);
    entity.vx = dirX * entity.baseVx * factor;
  }

  if (typeof entity.vy === 'number') {
    if (typeof entity.baseVy !== 'number') {
      entity.baseVy = Math.abs(entity.vy);
    }
    const dirY = entity.vy === 0 ? 0 : Math.sign(entity.vy);
    entity.vy = dirY * entity.baseVy * factor;
  }
}

/**
 * Restores an entity's original speeds without losing its current movement sign.
 *
 * @param {object} entity
 */
export function restoreEntitySpeed(entity) {
  if (!entity || typeof entity !== 'object') {
    return;
  }

  if (typeof entity.baseSpeed === 'number') {
    entity.speed = entity.baseSpeed;
  }
  if (typeof entity.baseCurveSpeed === 'number') {
    entity.curveSpeed = entity.baseCurveSpeed;
  }
  if (typeof entity.baseVx === 'number') {
    const dirX = entity.vx === 0 ? 0 : Math.sign(entity.vx);
    entity.vx = dirX * entity.baseVx;
  }
  if (typeof entity.baseVy === 'number') {
    const dirY = entity.vy === 0 ? 0 : Math.sign(entity.vy);
    entity.vy = dirY * entity.baseVy;
  }
}

/**
 * Refreshes the active power-up label displayed in the HUD.
 *
 * @param {object} state
 */
function syncActivePowerUpName(state) {
  if (state.slowMotionActive && state.shieldActive) {
    state.activePowerUpName = 'Slow Motion + Shield';
  } else if (state.slowMotionActive) {
    state.activePowerUpName = 'Slow Motion';
  } else if (state.shieldActive) {
    state.activePowerUpName = 'Protective Shield';
  } else {
    state.activePowerUpName = '';
  }
}

/**
 * Sets a temporary HUD notification for recent power-up or bonus events.
 *
 * @param {object} state
 * @param {string} message
 */
export function setRecentPowerUpMessage(state, message) {
  state.recentPowerUpMessage = message;
  state.recentPowerUpTimer = RECENT_MESSAGE_DURATION;
}

/**
 * Activates slow-motion for 5 seconds, refreshing duration if already active without stacking.
 *
 * @param {object} state
 * @returns {object}
 */
export function activateSlowMotion(state) {
  if (!state) {
    return state;
  }

  state.slowMotionActive = true;
  state.slowMotionTimer = SLOW_MOTION_DURATION;
  state.slowMotionFactor = SLOW_MOTION_FACTOR;

  if (Array.isArray(state.activeNotes)) {
    for (const note of state.activeNotes) {
      applySlowMotionToEntity(note, SLOW_MOTION_FACTOR);
    }
  }

  if (Array.isArray(state.movingObstacles)) {
    for (const obs of state.movingObstacles) {
      applySlowMotionToEntity(obs, SLOW_MOTION_FACTOR);
    }
  }

  syncActivePowerUpName(state);
  setRecentPowerUpMessage(state, 'Slow Motion (5s)!');
  return state;
}

/**
 * Deactivates slow-motion and restores original speeds across active notes and obstacles.
 *
 * @param {object} state
 * @returns {object}
 */
export function deactivateSlowMotion(state) {
  if (!state) {
    return state;
  }

  state.slowMotionActive = false;
  state.slowMotionTimer = 0;
  state.slowMotionFactor = 1;

  if (Array.isArray(state.activeNotes)) {
    for (const note of state.activeNotes) {
      restoreEntitySpeed(note);
    }
  }

  if (Array.isArray(state.movingObstacles)) {
    for (const obs of state.movingObstacles) {
      restoreEntitySpeed(obs);
    }
  }

  syncActivePowerUpName(state);
  return state;
}

/**
 * Activates a single-use protective shield if one is not already active.
 *
 * @param {object} state
 * @returns {boolean} True if newly activated, false if already shielded.
 */
export function activateShield(state) {
  if (!state || state.shieldActive) {
    return false;
  }

  state.shieldActive = true;
  syncActivePowerUpName(state);
  setRecentPowerUpMessage(state, 'Protective Shield Ready!');
  return true;
}

/**
 * Consumes an active shield to block one eligible gameplay mistake.
 *
 * @param {object} state
 * @param {string} [reason='']
 * @returns {boolean} True if shield blocked the mistake, false otherwise.
 */
export function tryConsumeShield(state, reason = '') {
  if (!state || !state.shieldActive) {
    return false;
  }

  state.shieldActive = false;
  state.shieldUsedFlash = 1.0;
  if (state.scoreStats) {
    state.scoreStats.shieldsUsedCount = (state.scoreStats.shieldsUsedCount || 0) + 1;
  }
  syncActivePowerUpName(state);
  setRecentPowerUpMessage(
    state,
    reason ? `Shield Blocked: ${reason}` : 'Shield Blocked Mistake!'
  );
  return true;
}

/**
 * Selects one defined Mystery Note outcome using the provided RNG.
 *
 * @param {() => number} [randomFn=Math.random]
 * @returns {'bonus-30'|'slow-motion'|'shield'}
 */
export function selectMysteryOutcome(randomFn = Math.random) {
  const roll = Math.max(0, Math.min(0.999999, Number(randomFn()) || 0));
  const index = Math.floor(roll * MYSTERY_OUTCOMES.length);
  return MYSTERY_OUTCOMES[index];
}

/**
 * Executes exactly one random Mystery Note effect.
 *
 * @param {object} state
 * @param {() => number} [randomFn=Math.random]
 * @returns {{ outcome: string, popupText: string, popupColor: string, soundEffect: string }}
 */
export function applyMysteryEffect(state, randomFn = Math.random) {
  const outcome = selectMysteryOutcome(randomFn);

  if (outcome === 'slow-motion') {
    activateSlowMotion(state);
    setRecentPowerUpMessage(state, 'Mystery: Slow Motion (5s)!');
    return {
      outcome,
      popupText: 'SLOW-MO!',
      popupColor: '#38bdf8',
      soundEffect: 'slow-motion',
    };
  }

  if (outcome === 'shield') {
    const activated = activateShield(state);
    setRecentPowerUpMessage(
      state,
      activated ? 'Mystery: Shield Activated!' : 'Mystery: Shield Already Active!'
    );
    return {
      outcome,
      popupText: 'SHIELD!',
      popupColor: '#34d399',
      soundEffect: 'shield',
    };
  }

  addScore(state, 30, { applyCombo: false, isPureBonus: true });
  setRecentPowerUpMessage(state, 'Mystery: +30 Bonus Points!');
  return {
    outcome: 'bonus-30',
    popupText: '+30 MYSTERY!',
    popupColor: '#c084fc',
    soundEffect: 'bonus',
  };
}

/**
 * Applies score and power-up effects for a collected special or normal note.
 *
 * @param {object} state
 * @param {object} note
 * @param {() => number} [randomFn=Math.random]
 * @returns {{ popupText: string, popupColor: string, soundEffect: string, isSpecialEffect: boolean }}
 */
export function applyCollectedNoteEffect(state, note, randomFn = Math.random) {
  if (!state || !note) {
    return {
      popupText: '',
      popupColor: '#38f2e5',
      soundEffect: 'catch',
      isSpecialEffect: false,
    };
  }

  if (note.type === 'mystery') {
    if (state.scoreStats) {
      state.scoreStats.totalMysteryNotesCaught =
        (state.scoreStats.totalMysteryNotesCaught || 0) + 1;
    }
    const mystery = applyMysteryEffect(state, randomFn);
    return {
      popupText: mystery.popupText,
      popupColor: mystery.popupColor,
      soundEffect: mystery.soundEffect,
      isSpecialEffect: true,
    };
  }

  if (note.type === 'bonus' && state.scoreStats) {
    state.scoreStats.totalBonusNotesCaught =
      (state.scoreStats.totalBonusNotesCaught || 0) + 1;
  }

  const earned = addScore(state, note.points, {
    applyCombo: true,
    isPureBonus: note.type === 'bonus',
  });

  if (note.type === 'bonus') {
    setRecentPowerUpMessage(state, `Bonus Note +${earned.totalAdded}!`);
    return {
      popupText: `+${earned.totalAdded} BONUS!`,
      popupColor: '#ffd166',
      soundEffect: 'bonus',
      isSpecialEffect: true,
    };
  }

  if (note.type === 'slow-motion') {
    activateSlowMotion(state);
    return {
      popupText: 'SLOW-MO!',
      popupColor: '#38bdf8',
      soundEffect: 'slow-motion',
      isSpecialEffect: true,
    };
  }

  if (note.type === 'shield') {
    activateShield(state);
    return {
      popupText: 'SHIELD!',
      popupColor: '#34d399',
      soundEffect: 'shield',
      isSpecialEffect: true,
    };
  }

  return {
    popupText: `+${earned.totalAdded}`,
    popupColor: note.type === 'golden' ? '#ffd166' : '#38f2e5',
    soundEffect: note.type === 'golden' ? 'golden' : 'catch',
    isSpecialEffect: false,
  };
}

/**
 * Updates active power-up timers cleanly while respecting pause state.
 *
 * @param {object} state
 * @param {number} dt
 */
export function updatePowerUps(state, dt = 0) {
  if (!state || state.status !== 'playing' || state.isPaused) {
    return;
  }

  const safeDt = Math.max(0, Number(dt) || 0);

  if (state.slowMotionActive) {
    state.slowMotionTimer = Math.max(0, state.slowMotionTimer - safeDt);
    if (state.slowMotionTimer === 0) {
      deactivateSlowMotion(state);
    }
  }

  if (state.shieldUsedFlash > 0) {
    state.shieldUsedFlash = Math.max(0, state.shieldUsedFlash - safeDt * 2.5);
  }

  if (state.recentPowerUpTimer > 0) {
    state.recentPowerUpTimer = Math.max(0, state.recentPowerUpTimer - safeDt);
    if (state.recentPowerUpTimer === 0) {
      state.recentPowerUpMessage = '';
    }
  }
}

/**
 * Resets all active power-ups and restores normal speeds on restart or level change.
 *
 * @param {object} state
 */
export function resetPowerUps(state) {
  if (!state) {
    return;
  }

  deactivateSlowMotion(state);
  state.shieldActive = false;
  state.shieldUsedFlash = 0;
  state.activePowerUpName = '';
  state.recentPowerUpMessage = '';
  state.recentPowerUpTimer = 0;
}
