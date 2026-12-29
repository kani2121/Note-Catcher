export const NoteState = Object.freeze({
  ACTIVE: 'active',
  CAUGHT: 'caught',
  MISSED: 'missed',
});

export const NoteType = Object.freeze({
  STANDARD: 'standard',
  BONUS: 'bonus',
  FAST: 'fast',
});

export const NOTE_TYPE_CONFIG = Object.freeze({
  [NoteType.STANDARD]: {
    points: 1,
    speedMultiplier: 1,
    radius: 16,
  },
  [NoteType.BONUS]: {
    points: 2,
    speedMultiplier: 1.05,
    radius: 18,
  },
  [NoteType.FAST]: {
    points: 1,
    speedMultiplier: 1.35,
    radius: 15,
  },
});

let nextNoteId = 1;

export function resetNoteIdCounter() {
  nextNoteId = 1;
}

export function createNote({
  lane,
  sequenceValue,
  x,
  y,
  speed = 200,
  type = NoteType.STANDARD,
  id = null,
} = {}) {
  if (!Number.isInteger(lane) || lane < 0) {
    throw new Error(`Invalid note lane: ${lane}`);
  }
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new Error('Note position (x, y) must be finite numbers');
  }
  if (!Number.isFinite(speed) || speed <= 0) {
    throw new Error(`Invalid note speed: ${speed}`);
  }
  const resolvedType = NOTE_TYPE_CONFIG[type] ? type : NoteType.STANDARD;
  const config = NOTE_TYPE_CONFIG[resolvedType];

  return {
    id: id ?? `note-${nextNoteId++}`,
    lane,
    sequenceValue: sequenceValue ?? lane + 1,
    type: resolvedType,
    points: config.points,
    x,
    y,
    speed: speed * config.speedMultiplier,
    radius: config.radius,
    state: NoteState.ACTIVE,
  };
}

export function addNote(notes, note) {
  if (!note || !note.id) return false;
  if (notes.some((existing) => existing.id === note.id)) {
    return false;
  }
  notes.push(note);
  return true;
}

export function removeNoteById(notes, id) {
  const index = notes.findIndex((note) => note.id === id);
  if (index === -1) return null;
  const [removed] = notes.splice(index, 1);
  return removed;
}

export function pruneStaleNotes(notes, maxY = Infinity) {
  for (let i = notes.length - 1; i >= 0; i -= 1) {
    const note = notes[i];
    if (note.state !== NoteState.ACTIVE || note.y - note.radius > maxY) {
      notes.splice(i, 1);
    }
  }
  return notes;
}
