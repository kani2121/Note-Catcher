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

export const LEVELS = Object.freeze([LEVEL_1_MELODY_GARDEN]);

export function getLevelConfig(levelId = 1) {
  return LEVELS.find((level) => level.id === levelId) ?? LEVEL_1_MELODY_GARDEN;
}
