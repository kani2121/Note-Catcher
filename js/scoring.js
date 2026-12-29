export function createScoringState(config = {}) {
  return {
    sequenceLength: config.sequenceLength ?? 4,
    expectedSequence: 1,
    streak: 0,
    correctCount: 0,
    wrongCount: 0,
    missedCount: 0,
    feedback: null, // { kind: 'correct' | 'wrong' | 'missed', message: string, timer: number, x: number, y: number }
  };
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
    return { valid: true, points: note.points ?? 1 };
  }

  const expected = state.scoring.expectedSequence;
  if (note.sequenceValue === expected) {
    const points = note.points ?? 1;
    state.score += points;
    state.scoring.streak += 1;
    state.scoring.correctCount += 1;
    advanceSequence(state);
    setFeedback(state, 'correct', `+${points} PERFECT`, note.x, state.player.y - 34);
    return { valid: true, points };
  }

  // Wrong sequence catch: reject scoring, reset streak, deduct a life
  state.scoring.streak = 0;
  state.scoring.wrongCount += 1;
  state.lives = Math.max(0, state.lives - 1);
  setFeedback(
    state,
    'wrong',
    `WRONG! Need ${expected}`,
    note.x,
    state.player.y - 34
  );
  return { valid: false, points: 0 };
}

export function recordMissedNote(state, note) {
  state.lives = Math.max(0, state.lives - 1);
  if (!state.scoring) return;

  state.scoring.streak = 0;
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
