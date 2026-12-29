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

export const DIFFICULTY_PRESETS = Object.freeze({
  beginner: {
    bpm: 56,
    beatsPerSpawn: 1,
    baseSpeed: 165,
    initialDelayBeats: 0.75,
  },
  normal: {
    bpm: 72,
    beatsPerSpawn: 1,
    baseSpeed: 210,
    initialDelayBeats: 0.5,
  },
  challenge: {
    bpm: 92,
    beatsPerSpawn: 1,
    baseSpeed: 255,
    initialDelayBeats: 0.5,
  },
});

export function getBeatInterval(bpm) {
  if (!Number.isFinite(bpm) || bpm <= 0) {
    return 60 / DIFFICULTY_PRESETS.beginner.bpm;
  }
  return 60 / bpm;
}

export function createSpawnerState(config = {}) {
  const preset = DIFFICULTY_PRESETS[config.difficulty] ?? DIFFICULTY_PRESETS.beginner;
  const bpm = config.bpm ?? preset.bpm;
  const beatInterval = getBeatInterval(bpm);
  const beatsPerSpawn = config.beatsPerSpawn ?? preset.beatsPerSpawn;
  const spawnInterval = config.spawnInterval ?? beatInterval * beatsPerSpawn;

  return {
    difficulty: config.difficulty ?? 'beginner',
    bpm,
    beatInterval,
    beatsPerSpawn,
    spawnInterval,
    timer: config.initialDelay ?? beatInterval * preset.initialDelayBeats,
    beatCount: 0,
    baseSpeed: config.baseSpeed ?? preset.baseSpeed,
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

  // In Levels 2, 3, and 5, occasionally spawn a bomb hazard in a different lane.
  if (
    (state.level === 2 || state.level === 3 || state.level === 5) &&
    spawner.beatCount > 0 &&
    spawner.beatCount % 7 === 0
  ) {
    const bombLaneIndex = (step.lane + 2) % state.lanes.length;
    const bombLane = state.lanes[bombLaneIndex];
    if (bombLane) {
      const bomb = createNote({
        lane: bombLaneIndex,
        sequenceValue: 0,
        x: bombLane.centerX,
        y: state.playfield.top + 16,
        speed: spawner.baseSpeed * 0.8,
        type: NoteType.STANDARD,
      });
      bomb.isHazard = true;
      bomb.isBomb = true;
      addNote(state.notes, bomb);
    }
  }

  spawner.stepIndex += 1;
  if (spawner.stepIndex >= pattern.steps.length) {
    spawner.stepIndex = 0;
    spawner.patternIndex = (spawner.patternIndex + 1) % spawner.patterns.length;
  }

  return added ? note : null;
}

export function updateSpawner(state, spawner, deltaSeconds) {
  if (!spawner || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return null;

  spawner.timer -= deltaSeconds;
  if (spawner.timer > 0) return null;

  // Keep beat grid synchronized without spawning a burst after interruptions.
  const stepsPassed = Math.floor(Math.abs(spawner.timer) / spawner.spawnInterval) + 1;
  spawner.timer += stepsPassed * spawner.spawnInterval;
  spawner.beatCount += 1;
  return spawnNoteFromPattern(state, spawner);
}
