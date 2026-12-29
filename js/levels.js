import { NoteType } from './note.js';

export const LEVEL_1_MELODY_GARDEN = Object.freeze({
  id: 1,
  name: 'The Melody Garden',
  theme: 'garden',
  targetScore: 15,
  initialLives: 4,
  bpm: 56,
  beatsPerSpawn: 1,
  baseSpeed: 165,
  initialDelayBeats: 0.75,
  laneColors: Object.freeze([
    '#34d399', // Mint leaf
    '#2dd4bf', // Garden teal
    '#60a5fa', // Dewdrop blue
    '#fbbf24', // Sunbeam amber
  ]),
  stages: Object.freeze([
    {
      stage: 1,
      name: 'Morning Bloom',
      sequenceLength: 4,
      targetScore: 10,
      bpm: 56,
      baseSpeed: 165,
      patterns: [
        {
          name: 'morning-bloom',
          steps: [
            { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
            { lane: 1, sequenceValue: 2, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 3, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 4, type: NoteType.BONUS },
          ],
        },
      ],
    },
    {
      stage: 2,
      name: 'Gentle Breeze',
      sequenceLength: 5,
      targetScore: 20,
      bpm: 64,
      baseSpeed: 185,
      patterns: [
        {
          name: 'gentle-breeze',
          steps: [
            { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 2, type: NoteType.STANDARD },
            { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 4, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 5, type: NoteType.BONUS },
          ],
        },
      ],
    },
    {
      stage: 3,
      name: 'Petal Cascade',
      sequenceLength: 6,
      targetScore: 32,
      bpm: 74,
      baseSpeed: 210,
      patterns: [
        {
          name: 'petal-cascade',
          steps: [
            { lane: 3, sequenceValue: 1, type: NoteType.STANDARD },
            { lane: 1, sequenceValue: 2, type: NoteType.FAST },
            { lane: 2, sequenceValue: 3, type: NoteType.STANDARD },
            { lane: 0, sequenceValue: 4, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 5, type: NoteType.FAST },
            { lane: 3, sequenceValue: 6, type: NoteType.BONUS },
          ],
        },
      ],
    },
  ]),
  patterns: Object.freeze([
    {
      name: 'morning-bloom',
      steps: [
        { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
        { lane: 1, sequenceValue: 2, type: NoteType.STANDARD },
        { lane: 2, sequenceValue: 3, type: NoteType.STANDARD },
        { lane: 3, sequenceValue: 4, type: NoteType.BONUS },
      ],
    },
    {
      name: 'gentle-breeze',
      steps: [
        { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
        { lane: 2, sequenceValue: 2, type: NoteType.STANDARD },
        { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
        { lane: 3, sequenceValue: 4, type: NoteType.STANDARD },
      ],
    },
    {
      name: 'petal-cascade',
      steps: [
        { lane: 3, sequenceValue: 1, type: NoteType.STANDARD },
        { lane: 2, sequenceValue: 2, type: NoteType.STANDARD },
        { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
        { lane: 0, sequenceValue: 4, type: NoteType.BONUS },
      ],
    },
  ]),
});

export const LEVEL_2_NEON_BEAT_CITY = Object.freeze({
  id: 2,
  name: 'Neon Beat City',
  theme: 'neon',
  targetScore: 24,
  initialLives: 4,
  bpm: 84,
  beatsPerSpawn: 1,
  baseSpeed: 220,
  initialDelayBeats: 0.5,
  laneColors: Object.freeze([
    '#22d3ee', // Electric cyan
    '#a855f7', // Neon violet
    '#ec4899', // Cyber magenta
    '#facc15', // Laser yellow
  ]),
  stages: Object.freeze([
    {
      stage: 1,
      name: 'Skyline Pulse',
      sequenceLength: 6,
      targetScore: 24,
      bpm: 84,
      baseSpeed: 220,
      patterns: [
        {
          name: 'skyline-cross',
          steps: [
            { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 2, type: NoteType.FAST },
            { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 4, type: NoteType.FAST },
            { lane: 3, sequenceValue: 5, type: NoteType.STANDARD },
            { lane: 0, sequenceValue: 6, type: NoteType.BONUS },
          ],
        },
      ],
    },
    {
      stage: 2,
      name: 'Neon Overdrive',
      sequenceLength: 7,
      targetScore: 36,
      bpm: 94,
      baseSpeed: 245,
      patterns: [
        {
          name: 'overdrive-switch',
          steps: [
            { lane: 3, sequenceValue: 1, type: NoteType.FAST },
            { lane: 0, sequenceValue: 2, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 3, type: NoteType.FAST },
            { lane: 1, sequenceValue: 4, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 5, type: NoteType.FAST },
            { lane: 0, sequenceValue: 6, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 7, type: NoteType.BONUS },
          ],
        },
      ],
    },
    {
      stage: 3,
      name: 'Cyber Finale',
      sequenceLength: 8,
      targetScore: 50,
      bpm: 104,
      baseSpeed: 270,
      patterns: [
        {
          name: 'cyber-finale',
          steps: [
            { lane: 0, sequenceValue: 1, type: NoteType.FAST },
            { lane: 3, sequenceValue: 2, type: NoteType.FAST },
            { lane: 2, sequenceValue: 3, type: NoteType.STANDARD },
            { lane: 0, sequenceValue: 4, type: NoteType.FAST },
            { lane: 1, sequenceValue: 5, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 6, type: NoteType.FAST },
            { lane: 0, sequenceValue: 7, type: NoteType.FAST },
            { lane: 2, sequenceValue: 8, type: NoteType.BONUS },
          ],
        },
      ],
    },
  ]),
  patterns: Object.freeze([
    {
      name: 'skyline-cross',
      steps: [
        { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
        { lane: 3, sequenceValue: 2, type: NoteType.FAST },
        { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
        { lane: 2, sequenceValue: 4, type: NoteType.FAST },
        { lane: 3, sequenceValue: 5, type: NoteType.STANDARD },
        { lane: 0, sequenceValue: 6, type: NoteType.BONUS },
      ],
    },
  ]),
});

export const LEVELS = Object.freeze([LEVEL_1_MELODY_GARDEN, LEVEL_2_NEON_BEAT_CITY]);

export function getLevelConfig(levelId = 1) {
  return LEVELS.find((level) => level.id === levelId) ?? LEVEL_1_MELODY_GARDEN;
}
