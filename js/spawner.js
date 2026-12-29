import { NoteType, addNote, createNote } from './note.js';

export const DEFAULT_PATTERNS = Object.freeze([
  {
    name: 'ascending-scale',
    steps: [
      { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
      { lane: 1, sequenceValue: 2, type: NoteType.STANDARD },
      { lane: 2, sequenceValue: 3, type: NoteType.STANDARD },
      { lane: 3, sequenceValue: 4, type: NoteType.BONUS },
    ],
  },
  {
    name: 'descending-scale',
    steps: [
      { lane: 3, sequenceValue: 1, type: NoteType.STANDARD },
      { lane: 2, sequenceValue: 2, type: NoteType.STANDARD },
      { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
      { lane: 0, sequenceValue: 4, type: NoteType.BONUS },
    ],
  },
  {
    name: 'wave-pattern',
    steps: [
      { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
      { lane: 2, sequenceValue: 2, type: NoteType.FAST },
      { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
      { lane: 3, sequenceValue: 4, type: NoteType.BONUS },
    ],
  },
]);

export function createSpawnerState(config = {}) {
  return {
    spawnInterval: config.spawnInterval ?? 1.15,
    timer: config.initialDelay ?? 0.4,
    baseSpeed: config.baseSpeed ?? 175,
    patternIndex: 0,
    stepIndex: 0,
    patterns: config.patterns ?? DEFAULT_PATTERNS,
  };
}

export function spawnNoteFromPattern(state, spawner) {
  const pattern = spawner.patterns[spawner.patternIndex % spawner.patterns.length];
  if (!pattern || !pattern.steps || pattern.steps.length === 0) return null;

  const step = pattern.steps[spawner.stepIndex % pattern.steps.length];
  const lane = state.lanes[step.lane];
  if (!lane) return null;

  const note = createNote({
    lane: step.lane,
    sequenceValue: step.sequenceValue,
    x: lane.centerX,
    y: state.playfield.top + 16,
    speed: spawner.baseSpeed,
    type: step.type ?? NoteType.STANDARD,
  });

  const added = addNote(state.notes, note);

  spawner.stepIndex += 1;
  if (spawner.stepIndex >= pattern.steps.length) {
    spawner.stepIndex = 0;
    spawner.patternIndex = (spawner.patternIndex + 1) % spawner.patterns.length;
  }

  return added ? note : null;
}

export function updateSpawner(state, spawner, deltaSeconds) {
  if (!spawner) return null;
  spawner.timer -= deltaSeconds;
  if (spawner.timer > 0) return null;

  spawner.timer += spawner.spawnInterval;
  return spawnNoteFromPattern(state, spawner);
}
