export function createScoringState(config = {}) {
  return {
    sequenceLength: config.sequenceLength ?? 4,
    expectedSequence: 1,
    streak: 0,
    maxStreak: 0,
    multiplier: 1,
    correctCount: 0,
    wrongCount: 0,
    missedCount: 0,
    scoredNoteIds: new Set(),
    feedback: null, // { kind: 'correct' | 'wrong' | 'missed', message: string, timer: number, x: number, y: number }
  };
}

export function getComboMultiplier(streak) {
  if (streak >= 10) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export function getMistakeCount(state) {
  if (!state.scoring) return 0;
  return state.scoring.wrongCount + state.scoring.missedCount;
}

export function getAccuracy(state) {
  if (!state.scoring) return 100;
  const total = state.scoring.correctCount + getMistakeCount(state);
  if (total === 0) return 100;
  return Math.round((state.scoring.correctCount / total) * 100);
}

export function getExpectedSequence(state) {
  return state.scoring ? state.scoring.expectedSequence : 1;
}

export function advanceSequence(state) {
  if (!state.scoring) return;
  const max = state.scoring.sequenceLength;
  state.scoring.expectedSequence = (state.scoring.expectedSequence % max) + 1;
}

export function setFeedback(state, kind, message, x, y, duration = 0.85) {
  if (!state.scoring) return;
  state.scoring.feedback = {
    kind,
    message,
    x,
    y,
    timer: duration,
    duration,
  };
}

export function validateAndScoreCatch(state, note) {
  if (!state.scoring) {
    state.score += note.points ?? 1;
    return { valid: true, points: note.points ?? 1, multiplier: 1 };
  }

  // Prevent duplicate scoring for the same note ID
  if (note.id && state.scoring.scoredNoteIds.has(note.id)) {
    return { valid: false, duplicate: true, points: 0, multiplier: state.scoring.multiplier };
  }
  if (note.id) {
    state.scoring.scoredNoteIds.add(note.id);
  }

  const expected = state.scoring.expectedSequence;
  if (note.sequenceValue === expected) {
    state.scoring.streak += 1;
    state.scoring.maxStreak = Math.max(state.scoring.maxStreak, state.scoring.streak);
    const multiplier = getComboMultiplier(state.scoring.streak);
    state.scoring.multiplier = multiplier;

    const basePoints = note.points ?? 1;
    const points = basePoints * multiplier;
    state.score += points;
    state.scoring.correctCount += 1;
    advanceSequence(state);

    const label = multiplier > 1 ? `+${points} (${multiplier}x)` : `+${points} PERFECT`;
    setFeedback(state, 'correct', label, note.x, state.player.y - 34);
    return { valid: true, points, multiplier };
  }

  // Wrong sequence catch: reject scoring, reset streak & multiplier, deduct a life
  state.scoring.streak = 0;
  state.scoring.multiplier = 1;
  state.scoring.wrongCount += 1;
  state.lives = Math.max(0, state.lives - 1);
  setFeedback(
    state,
    'wrong',
    `WRONG! Need ${expected}`,
    note.x,
    state.player.y - 34
  );
  return { valid: false, points: 0, multiplier: 1 };
}

export function recordMissedNote(state, note) {
  if (note.id && state.scoring?.scoredNoteIds.has(note.id)) {
    return;
  }
  if (note.id && state.scoring) {
    state.scoring.scoredNoteIds.add(note.id);
  }

  state.lives = Math.max(0, state.lives - 1);
  if (!state.scoring) return;

  state.scoring.streak = 0;
  state.scoring.multiplier = 1;
  state.scoring.missedCount += 1;
  setFeedback(state, 'missed', 'MISSED!', note.x, state.playfield.bottom - 56);
}

export function updateFeedback(state, deltaSeconds) {
  const fb = state.scoring?.feedback;
  if (!fb) return;
  fb.timer -= deltaSeconds;
  if (fb.timer <= 0) {
    state.scoring.feedback = null;
  }
}
