import { NoteType } from './note.js';

export const LEVEL_1_MELODY_GARDEN = Object.freeze({
  id: 1,
  name: 'The Melody Garden',
  theme: 'garden',
  targetScore: 15,
  initialLives: 4,
  bpm: 70,
  beatsPerSpawn: 1,
  baseSpeed: 195,
  initialDelayBeats: 0.6,
  laneColors: Object.freeze([
    '#4ade80', // Bright meadow green
    '#facc15', // Sunbeam yellow
    '#fb923c', // Warm marigold
    '#34d399', // Fresh emerald
  ]),
  stages: Object.freeze([
    {
      stage: 1,
      name: 'Morning Bloom',
      sequenceLength: 4,
      targetScore: 10,
      bpm: 70,
      baseSpeed: 195,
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
      bpm: 78,
      baseSpeed: 215,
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
      bpm: 86,
      baseSpeed: 235,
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
  targetScore: 10,
  initialLives: 6,
  bpm: 56,
  beatsPerSpawn: 1,
  baseSpeed: 155,
  initialDelayBeats: 0.75,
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
      sequenceLength: 4,
      targetScore: 10,
      bpm: 56,
      baseSpeed: 155,
      patterns: [
        {
          name: 'skyline-cross',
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
      name: 'Neon Overdrive',
      sequenceLength: 5,
      targetScore: 15,
      bpm: 62,
      baseSpeed: 170,
      patterns: [
        {
          name: 'overdrive-switch',
          steps: [
            { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 2, type: NoteType.STANDARD },
            { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 4, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 5, type: NoteType.BONUS },
          ],
        },
      ],
    },
    {
      stage: 3,
      name: 'Cyber Finale',
      sequenceLength: 6,
      targetScore: 20,
      bpm: 68,
      baseSpeed: 185,
      patterns: [
        {
          name: 'cyber-finale',
          steps: [
            { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
            { lane: 1, sequenceValue: 2, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 3, type: NoteType.FAST },
            { lane: 1, sequenceValue: 4, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 5, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 6, type: NoteType.BONUS },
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
        { lane: 1, sequenceValue: 2, type: NoteType.STANDARD },
        { lane: 2, sequenceValue: 3, type: NoteType.STANDARD },
        { lane: 3, sequenceValue: 4, type: NoteType.BONUS },
      ],
    },
  ]),
});

export const LEVEL_3_SOLAR_COAST = Object.freeze({
  id: 3,
  name: 'Solar Coast',
  theme: 'sunset',
  targetScore: 10,
  initialLives: 6,
  bpm: 58,
  beatsPerSpawn: 1,
  baseSpeed: 155,
  initialDelayBeats: 0.75,
  laneColors: Object.freeze([
    '#fb7185', // Coral sunset
    '#fdba74', // Warm peach
    '#fde047', // Solar gold
    '#2dd4bf', // Ocean aqua
  ]),
  stages: Object.freeze([
    {
      stage: 1,
      name: 'Golden Tide',
      sequenceLength: 4,
      targetScore: 10,
      bpm: 58,
      baseSpeed: 155,
      patterns: [
        {
          name: 'golden-tide',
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
      name: 'Coral Breeze',
      sequenceLength: 5,
      targetScore: 15,
      bpm: 64,
      baseSpeed: 170,
      patterns: [
        {
          name: 'coral-breeze',
          steps: [
            { lane: 3, sequenceValue: 1, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 2, type: NoteType.STANDARD },
            { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 4, type: NoteType.STANDARD },
            { lane: 0, sequenceValue: 5, type: NoteType.BONUS },
          ],
        },
      ],
    },
    {
      stage: 3,
      name: 'Horizon Drift',
      sequenceLength: 6,
      targetScore: 20,
      bpm: 70,
      baseSpeed: 185,
      patterns: [
        {
          name: 'horizon-drift',
          steps: [
            { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 2, type: NoteType.STANDARD },
            { lane: 1, sequenceValue: 3, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 4, type: NoteType.STANDARD },
            { lane: 2, sequenceValue: 5, type: NoteType.STANDARD },
            { lane: 3, sequenceValue: 6, type: NoteType.BONUS },
          ],
        },
      ],
    },
  ]),
  patterns: Object.freeze([
    {
      name: 'golden-tide',
      steps: [
        { lane: 0, sequenceValue: 1, type: NoteType.STANDARD },
        { lane: 1, sequenceValue: 2, type: NoteType.STANDARD },
        { lane: 2, sequenceValue: 3, type: NoteType.STANDARD },
        { lane: 3, sequenceValue: 4, type: NoteType.BONUS },
      ],
    },
  ]),
});

export const LEVELS = Object.freeze([
  LEVEL_1_MELODY_GARDEN,
  LEVEL_2_NEON_BEAT_CITY,
  LEVEL_3_SOLAR_COAST,
]);

export function getLevelConfig(levelId = 1) {
  return LEVELS.find((level) => level.id === levelId) ?? LEVEL_1_MELODY_GARDEN;
}
