import { LEVEL_RHYTHM_CONFIGS, PITCH_FREQUENCIES } from './rhythm.js';

/**
 * Central Audio Manager & Web Audio Synthesizer for NOTE CATCHER (Phase 12).
 * Safely handles browser autoplay policies, missing assets, Node.js test environments,
 * master music/SFX volume buses, and non-overlapping per-level background music.
 */

export const AUDIO_SETTINGS_STORAGE_KEY = 'note_catcher_audio_settings_v1';

export const DEFAULT_AUDIO_SETTINGS = Object.freeze({
  musicEnabled: true,
  soundEffectsEnabled: true,
  musicVolume: 0.7,
  soundEffectsVolume: 0.8,
});

export const LEVEL_MUSIC_TRACKS = Object.freeze({
  1: Object.freeze({
    level: 1,
    id: 'melody-garden-theme',
    title: 'Melody Garden Breeze',
    bpm: LEVEL_RHYTHM_CONFIGS[1].bpm,
    leadType: 'triangle',
    bassType: 'sine',
    melody: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33],
    bass: [261.63, 261.63, 196.0, 196.0, 220.0, 220.0, 196.0, 261.63],
    leadGain: 0.055,
    bassGain: 0.04,
  }),
  2: Object.freeze({
    level: 2,
    id: 'neon-beat-city-theme',
    title: 'Neon Arcade Pulse',
    bpm: LEVEL_RHYTHM_CONFIGS[2].bpm,
    leadType: 'square',
    bassType: 'sawtooth',
    melody: [329.63, 392.0, 493.88, 659.25, 493.88, 392.0, 587.33, 493.88],
    bass: [164.81, 164.81, 196.0, 196.0, 146.83, 146.83, 196.0, 164.81],
    leadGain: 0.032,
    bassGain: 0.028,
  }),
  3: Object.freeze({
    level: 3,
    id: 'echo-forest-theme',
    title: 'Echoes in the Woods',
    bpm: LEVEL_RHYTHM_CONFIGS[3].bpm,
    leadType: 'sine',
    bassType: 'triangle',
    melody: [440.0, 523.25, 659.25, 587.33, 493.88, 523.25, 440.0, 392.0],
    bass: [220.0, 220.0, 196.0, 196.0, 174.61, 174.61, 196.0, 220.0],
    leadGain: 0.05,
    bassGain: 0.035,
  }),
  4: Object.freeze({
    level: 4,
    id: 'cosmic-rhythm-theme',
    title: 'Orbit & Starlight',
    bpm: LEVEL_RHYTHM_CONFIGS[4].bpm,
    leadType: 'sine',
    bassType: 'sine',
    melody: [293.66, 440.0, 587.33, 659.25, 587.33, 440.0, 523.25, 659.25],
    bass: [146.83, 146.83, 164.81, 164.81, 130.81, 130.81, 146.83, 164.81],
    leadGain: 0.05,
    bassGain: 0.04,
  }),
  5: Object.freeze({
    level: 5,
    id: 'final-symphony-theme',
    title: 'Royal Castle Symphony',
    bpm: LEVEL_RHYTHM_CONFIGS[5].bpm,
    leadType: 'triangle',
    bassType: 'sawtooth',
    melody: [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 880.0, 1046.5],
    bass: [130.81, 164.81, 196.0, 261.63, 196.0, 164.81, 174.61, 196.0],
    leadGain: 0.055,
    bassGain: 0.03,
  }),
});

const MIN_EFFECT_GAP_MS = 55;

const manager = {
  audioCtx: null,
  AudioContextClass: null,
  musicGainNode: null,
  sfxGainNode: null,
  cosmicOsc: null,
  cosmicGain: null,
  schedulerTimer: null,
  currentTrackId: null,
  currentTrackLevel: null,
  stepIndex: 0,
  paused: false,
  musicEnabled: DEFAULT_AUDIO_SETTINGS.musicEnabled,
  soundEffectsEnabled: DEFAULT_AUDIO_SETTINGS.soundEffectsEnabled,
  musicVolume: DEFAULT_AUDIO_SETTINGS.musicVolume,
  soundEffectsVolume: DEFAULT_AUDIO_SETTINGS.soundEffectsVolume,
  assetCache: new Map(),
  lastPlayedAt: new Map(),
};

function clampVolume(value, fallback = 0.7) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.max(0, Math.min(1, Number(num.toFixed(3))));
}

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
 * Loads audio preferences from storage safely.
 *
 * @param {Storage|null} [explicitStorage=null]
 * @returns {{ musicEnabled: boolean, soundEffectsEnabled: boolean, musicVolume: number, soundEffectsVolume: number }}
 */
export function loadAudioSettings(explicitStorage = null) {
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.getItem !== 'function') {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }

  try {
    const raw = storage.getItem(AUDIO_SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_AUDIO_SETTINGS };
    }
    const parsed = JSON.parse(raw);
    return {
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : DEFAULT_AUDIO_SETTINGS.musicEnabled,
      soundEffectsEnabled:
        typeof parsed.soundEffectsEnabled === 'boolean'
          ? parsed.soundEffectsEnabled
          : DEFAULT_AUDIO_SETTINGS.soundEffectsEnabled,
      musicVolume: clampVolume(parsed.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
      soundEffectsVolume: clampVolume(
        parsed.soundEffectsVolume,
        DEFAULT_AUDIO_SETTINGS.soundEffectsVolume
      ),
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

/**
 * Persists audio preferences safely to localStorage or provided mock storage.
 *
 * @param {object} settings
 * @param {Storage|null} [explicitStorage=null]
 * @returns {boolean}
 */
export function saveAudioSettings(settings, explicitStorage = null) {
  const storage = resolveStorage(explicitStorage);
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  const normalized = {
    musicEnabled:
      typeof settings?.musicEnabled === 'boolean'
        ? settings.musicEnabled
        : DEFAULT_AUDIO_SETTINGS.musicEnabled,
    soundEffectsEnabled:
      typeof settings?.soundEffectsEnabled === 'boolean'
        ? settings.soundEffectsEnabled
        : DEFAULT_AUDIO_SETTINGS.soundEffectsEnabled,
    musicVolume: clampVolume(settings?.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
    soundEffectsVolume: clampVolume(
      settings?.soundEffectsVolume,
      DEFAULT_AUDIO_SETTINGS.soundEffectsVolume
    ),
  };

  try {
    storage.setItem(AUDIO_SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

function getAudioContextClass(explicitClass = null) {
  if (explicitClass) {
    return explicitClass;
  }
  if (manager.AudioContextClass) {
    return manager.AudioContextClass;
  }
  if (typeof window !== 'undefined') {
    return window.AudioContext || window.webkitAudioContext || null;
  }
  return null;
}

function ensureMasterBuses(ctx) {
  if (!ctx) return;
  if (!manager.musicGainNode && typeof ctx.createGain === 'function') {
    manager.musicGainNode = ctx.createGain();
    manager.musicGainNode.gain.setValueAtTime(
      manager.musicEnabled && !manager.paused ? manager.musicVolume : 0,
      ctx.currentTime || 0
    );
    manager.musicGainNode.connect(ctx.destination);
  }
  if (!manager.sfxGainNode && typeof ctx.createGain === 'function') {
    manager.sfxGainNode = ctx.createGain();
    manager.sfxGainNode.gain.setValueAtTime(
      manager.soundEffectsEnabled ? manager.soundEffectsVolume : 0,
      ctx.currentTime || 0
    );
    manager.sfxGainNode.connect(ctx.destination);
  }
}

function syncAudioGains(state = null) {
  if (state) {
    manager.musicEnabled =
      typeof state.musicEnabled === 'boolean' ? state.musicEnabled : manager.musicEnabled;
    manager.soundEffectsEnabled =
      typeof state.soundEffectsEnabled === 'boolean'
        ? state.soundEffectsEnabled
        : manager.soundEffectsEnabled;
    if (typeof state.soundEnabled === 'boolean' && typeof state.soundEffectsEnabled !== 'boolean') {
      manager.soundEffectsEnabled = state.soundEnabled;
    }
    manager.musicVolume = clampVolume(state.musicVolume, manager.musicVolume);
    manager.soundEffectsVolume = clampVolume(
      state.soundEffectsVolume,
      manager.soundEffectsVolume
    );
  }

  const now = manager.audioCtx?.currentTime || 0;
  if (manager.musicGainNode) {
    const targetMusic = manager.musicEnabled && !manager.paused ? manager.musicVolume : 0;
    manager.musicGainNode.gain.setValueAtTime(targetMusic, now);
  }
  if (manager.sfxGainNode) {
    const targetSfx = manager.soundEffectsEnabled ? manager.soundEffectsVolume : 0;
    manager.sfxGainNode.gain.setValueAtTime(targetSfx, now);
  }
}

function getAudioContext(options = {}) {
  const AudioCtx = getAudioContextClass(options.AudioContextClass || null);
  if (!AudioCtx) {
    return null;
  }
  if (!manager.audioCtx) {
    try {
      manager.audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  ensureMasterBuses(manager.audioCtx);
  if (manager.audioCtx.state === 'suspended' && typeof manager.audioCtx.resume === 'function') {
    Promise.resolve(manager.audioCtx.resume()).catch(() => {});
  }
  return manager.audioCtx;
}

/**
 * Initializes Web Audio safely after user interaction and applies persisted settings.
 *
 * @param {object|null} [state=null]
 * @param {object} [options={}]
 * @returns {{ audioInitialized: boolean, context: object|null }}
 */
export function initializeAudio(state = null, options = {}) {
  if (options.AudioContextClass) {
    manager.AudioContextClass = options.AudioContextClass;
  }

  if (options.storage) {
    const stored = loadAudioSettings(options.storage);
    manager.musicEnabled = stored.musicEnabled;
    manager.soundEffectsEnabled = stored.soundEffectsEnabled;
    manager.musicVolume = stored.musicVolume;
    manager.soundEffectsVolume = stored.soundEffectsVolume;
    if (state) {
      state.musicEnabled = stored.musicEnabled;
      state.soundEffectsEnabled = stored.soundEffectsEnabled;
      state.soundEnabled = stored.soundEffectsEnabled;
      state.musicVolume = stored.musicVolume;
      state.soundEffectsVolume = stored.soundEffectsVolume;
    }
  } else if (state) {
    syncAudioGains(state);
  }

  const ctx = getAudioContext(options);
  const ready = Boolean(ctx);
  if (state) {
    state.audioInitialized = ready;
  }
  if (ready) {
    syncAudioGains(state);
  }

  return {
    audioInitialized: ready,
    context: ctx,
  };
}

/**
 * Safely attempts to load an optional audio file, falling back gracefully if missing.
 *
 * @param {string} url
 * @param {object} [options={}]
 * @returns {Promise<{ ok: boolean, url: string, fallback: string, buffer?: ArrayBuffer }>}
 */
export async function loadAudioAsset(url, options = {}) {
  if (!url) {
    return { ok: false, url: '', fallback: 'web-audio-synth' };
  }
  if (manager.assetCache.has(url)) {
    return manager.assetCache.get(url);
  }

  const fetchImpl = options.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!fetchImpl) {
    return { ok: false, url, fallback: 'web-audio-synth' };
  }

  try {
    const response = await fetchImpl(url);
    if (!response || response.ok === false) {
      return { ok: false, url, fallback: 'web-audio-synth' };
    }
    const buffer = typeof response.arrayBuffer === 'function' ? await response.arrayBuffer() : null;
    const entry = { ok: true, url, fallback: 'none', buffer };
    manager.assetCache.set(url, entry);
    return entry;
  } catch {
    return { ok: false, url, fallback: 'web-audio-synth' };
  }
}

/**
 * Returns the live Web Audio currentTime when running, or null cleanly.
 *
 * @returns {number|null}
 */
export function getAudioCurrentTime() {
  if (!manager.audioCtx || manager.audioCtx.state === 'suspended') {
    return null;
  }
  return typeof manager.audioCtx.currentTime === 'number' ? manager.audioCtx.currentTime : null;
}

function scheduleTone({
  freq,
  duration,
  delay = 0,
  type = 'sine',
  gain = 0.08,
  destinationBus = null,
}) {
  const ctx = manager.audioCtx;
  if (!ctx || typeof ctx.createOscillator !== 'function' || typeof ctx.createGain !== 'function') {
    return;
  }

  try {
    const now = ctx.currentTime || 0;
    const startAt = now + Math.max(0, delay);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);

    amp.gain.setValueAtTime(0.001, startAt);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.002, gain), startAt + 0.016);
    amp.gain.exponentialRampToValueAtTime(0.001, startAt + Math.max(0.03, duration));

    osc.connect(amp);
    amp.connect(destinationBus || ctx.destination);

    osc.start(startAt);
    osc.stop(startAt + duration + 0.025);
  } catch {
    // Ignore isolated Web Audio node errors cleanly
  }
}

function playToneSequence(notes, soundEnabledOrState = true) {
  const isEnabled =
    typeof soundEnabledOrState === 'object' && soundEnabledOrState !== null
      ? soundEnabledOrState.soundEffectsEnabled !== false && soundEnabledOrState.soundEnabled !== false
      : Boolean(soundEnabledOrState);

  if (!isEnabled || !manager.soundEffectsEnabled) {
    return false;
  }

  const ctx = getAudioContext();
  if (!ctx) {
    return false;
  }

  const volumeScale =
    typeof soundEnabledOrState === 'object' && typeof soundEnabledOrState?.soundEffectsVolume === 'number'
      ? clampVolume(soundEnabledOrState.soundEffectsVolume, manager.soundEffectsVolume)
      : manager.soundEffectsVolume;

  if (volumeScale <= 0) {
    return false;
  }

  for (const step of notes) {
    scheduleTone({
      freq: step.freq,
      duration: step.duration,
      delay: step.delay || 0,
      type: step.type || 'sine',
      gain: (step.gain || 0.08) * Math.max(0.15, volumeScale),
      destinationBus: manager.sfxGainNode || ctx.destination,
    });
  }
  return true;
}

function scheduleTrackStep(track) {
  if (!track || !manager.musicEnabled || manager.paused) {
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const beatDuration = 60 / track.bpm;
  const idx = manager.stepIndex % track.melody.length;
  const leadFreq = track.melody[idx];
  const bassFreq = track.bass[idx];

  scheduleTone({
    freq: leadFreq,
    duration: beatDuration * 0.42,
    delay: 0,
    type: track.leadType,
    gain: track.leadGain,
    destinationBus: manager.musicGainNode || ctx.destination,
  });

  if (idx % 2 === 0 || track.level === 2 || track.level === 5) {
    scheduleTone({
      freq: bassFreq,
      duration: beatDuration * 0.72,
      delay: 0,
      type: track.bassType,
      gain: track.bassGain,
      destinationBus: manager.musicGainNode || ctx.destination,
    });
  }

  manager.stepIndex += 1;
}

function clearSchedulerTimer() {
  if (manager.schedulerTimer !== null) {
    clearInterval(manager.schedulerTimer);
    manager.schedulerTimer = null;
  }
}

function startTrackScheduler(track, state = null) {
  clearSchedulerTimer();
  if (!track || !manager.musicEnabled || manager.paused) {
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }
  if (state) {
    state.audioInitialized = true;
    syncAudioGains(state);
  }
  scheduleTrackStep(track);

  const stepIntervalMs = Math.max(180, Math.round((60 / track.bpm) * 500));
  if (typeof setInterval === 'function') {
    manager.schedulerTimer = setInterval(() => {
      if (!manager.paused && manager.musicEnabled && manager.currentTrackId === track.id) {
        scheduleTrackStep(track);
      }
    }, stepIntervalMs);
  }
}

/**
 * Starts or switches to level-specific background music without creating duplicate tracks.
 *
 * @param {number} levelNumber
 * @param {object|null} [state=null]
 * @returns {object} Selected track descriptor
 */
export function playBackgroundMusic(levelNumber = 1, state = null) {
  const track = LEVEL_MUSIC_TRACKS[levelNumber] || LEVEL_MUSIC_TRACKS[1];

  if (state) {
    syncAudioGains(state);
  }

  if (manager.currentTrackId === track.id && !manager.paused && manager.schedulerTimer !== null) {
    if (state) {
      state.currentMusicTrack = track.id;
      state.currentBPM = track.bpm;
      state.audioPaused = false;
    }
    return track;
  }

  clearSchedulerTimer();
  manager.currentTrackId = track.id;
  manager.currentTrackLevel = track.level;
  manager.stepIndex = 0;
  manager.paused = false;

  if (state) {
    state.currentMusicTrack = track.id;
    state.currentBPM = track.bpm;
    state.audioPaused = false;
  }

  if (manager.musicEnabled) {
    startTrackScheduler(track, state);
  }

  return track;
}

/**
 * Stops background music cleanly and releases scheduled playback timers.
 *
 * @param {object|null} [state=null]
 */
export function stopBackgroundMusic(state = null) {
  clearSchedulerTimer();
  manager.currentTrackId = null;
  manager.currentTrackLevel = null;
  manager.paused = false;
  manager.stepIndex = 0;

  if (state) {
    state.currentMusicTrack = null;
    state.audioPaused = false;
  }
}

/**
 * Pauses background music without losing the current level track.
 *
 * @param {object|null} [state=null]
 */
export function pauseBackgroundMusic(state = null) {
  clearSchedulerTimer();
  manager.paused = true;
  if (state) {
    state.audioPaused = true;
  }
  syncAudioGains(state);
}

/**
 * Resumes background music from paused state without creating duplicate tracks.
 *
 * @param {object|null} [state=null]
 */
export function resumeBackgroundMusic(state = null) {
  manager.paused = false;
  if (state) {
    state.audioPaused = false;
  }
  syncAudioGains(state);

  const track =
    LEVEL_MUSIC_TRACKS[manager.currentTrackLevel || state?.currentLevel || 1] ||
    LEVEL_MUSIC_TRACKS[1];
  if (manager.currentTrackId && manager.musicEnabled && manager.schedulerTimer === null) {
    startTrackScheduler(track, state);
  }
}

/**
 * Sets master music volume cleanly (0.0 to 1.0) and persists preferences.
 *
 * @param {number} volume
 * @param {object|null} [state=null]
 * @param {Storage|null} [storage=null]
 * @returns {number} Clamped volume
 */
export function setMusicVolume(volume, state = null, storage = null) {
  const clamped = clampVolume(volume, DEFAULT_AUDIO_SETTINGS.musicVolume);
  manager.musicVolume = clamped;
  if (state) {
    state.musicVolume = clamped;
  }
  syncAudioGains(state);
  saveAudioSettings(
    {
      musicEnabled: manager.musicEnabled,
      soundEffectsEnabled: manager.soundEffectsEnabled,
      musicVolume: manager.musicVolume,
      soundEffectsVolume: manager.soundEffectsVolume,
    },
    storage
  );
  return clamped;
}

/**
 * Sets master sound-effects volume cleanly (0.0 to 1.0) and persists preferences.
 *
 * @param {number} volume
 * @param {object|null} [state=null]
 * @param {Storage|null} [storage=null]
 * @returns {number} Clamped volume
 */
export function setSoundVolume(volume, state = null, storage = null) {
  const clamped = clampVolume(volume, DEFAULT_AUDIO_SETTINGS.soundEffectsVolume);
  manager.soundEffectsVolume = clamped;
  if (state) {
    state.soundEffectsVolume = clamped;
  }
  syncAudioGains(state);
  saveAudioSettings(
    {
      musicEnabled: manager.musicEnabled,
      soundEffectsEnabled: manager.soundEffectsEnabled,
      musicVolume: manager.musicVolume,
      soundEffectsVolume: manager.soundEffectsVolume,
    },
    storage
  );
  return clamped;
}

/**
 * Toggles background music ON/OFF cleanly and persists preferences.
 *
 * @param {object|null} [state=null]
 * @param {Storage|null} [storage=null]
 * @returns {boolean} New musicEnabled value
 */
export function toggleMusic(state = null, storage = null) {
  const current = state && typeof state.musicEnabled === 'boolean' ? state.musicEnabled : manager.musicEnabled;
  const next = !current;
  manager.musicEnabled = next;
  if (state) {
    state.musicEnabled = next;
  }

  if (!next) {
    clearSchedulerTimer();
    stopCosmicAmbient();
  } else if (manager.currentTrackId && !manager.paused) {
    const track = LEVEL_MUSIC_TRACKS[manager.currentTrackLevel || state?.currentLevel || 1];
    startTrackScheduler(track, state);
  }

  syncAudioGains(state);
  saveAudioSettings(
    {
      musicEnabled: manager.musicEnabled,
      soundEffectsEnabled: manager.soundEffectsEnabled,
      musicVolume: manager.musicVolume,
      soundEffectsVolume: manager.soundEffectsVolume,
    },
    storage
  );
  return next;
}

/**
 * Toggles sound effects ON/OFF cleanly (synced with state.soundEnabled) and persists preferences.
 *
 * @param {object|null} [state=null]
 * @param {Storage|null} [storage=null]
 * @returns {boolean} New soundEffectsEnabled value
 */
export function toggleSoundEffects(state = null, storage = null) {
  const current =
    state && typeof state.soundEffectsEnabled === 'boolean'
      ? state.soundEffectsEnabled
      : manager.soundEffectsEnabled;
  const next = !current;
  manager.soundEffectsEnabled = next;
  if (state) {
    state.soundEffectsEnabled = next;
    state.soundEnabled = next;
  }

  syncAudioGains(state);
  saveAudioSettings(
    {
      musicEnabled: manager.musicEnabled,
      soundEffectsEnabled: manager.soundEffectsEnabled,
      musicVolume: manager.musicVolume,
      soundEffectsVolume: manager.soundEffectsVolume,
    },
    storage
  );
  return next;
}

/**
 * Stops all active music and ambient synth playback cleanly.
 *
 * @param {object|null} [state=null]
 */
export function stopAllAudio(state = null) {
  stopBackgroundMusic(state);
  stopCosmicAmbient();
}

/**
 * Plays a named game sound effect if sound effects are enabled.
 * Accepts either a boolean (`soundEnabled`) or the full game `state` object.
 *
 * @param {string} effect
 * @param {boolean|object} [soundEnabledOrState=true]
 * @param {object} [options={}]
 * @returns {boolean} True if sound playback was triggered
 */
export function playSoundEffect(effect, soundEnabledOrState = true, options = {}) {
  const isEnabled =
    typeof soundEnabledOrState === 'object' && soundEnabledOrState !== null
      ? soundEnabledOrState.soundEffectsEnabled !== false && soundEnabledOrState.soundEnabled !== false
      : Boolean(soundEnabledOrState);

  if (!isEnabled || !manager.soundEffectsEnabled) {
    return false;
  }

  if (!options.bypassCooldown) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const previousMs = manager.lastPlayedAt.get(effect) || 0;
    if (nowMs - previousMs < MIN_EFFECT_GAP_MS) {
      return false;
    }
    manager.lastPlayedAt.set(effect, nowMs);
  }

  const pitchFreq = options.pitch && PITCH_FREQUENCIES[options.pitch];

  switch (effect) {
    case 'button':
    case 'ui-select':
      return playToneSequence(
        [{ freq: 587.33, duration: 0.06, type: 'triangle', gain: 0.055 }],
        soundEnabledOrState
      );
    case 'game-start':
    case 'start':
      return playToneSequence(
        [
          { freq: 440.0, duration: 0.08, delay: 0, type: 'triangle', gain: 0.075 },
          { freq: 554.37, duration: 0.08, delay: 0.06, type: 'triangle', gain: 0.08 },
          { freq: 659.25, duration: 0.14, delay: 0.12, type: 'sine', gain: 0.085 },
        ],
        soundEnabledOrState
      );
    case 'catch':
    case 'normal':
      return playToneSequence(
        [{ freq: pitchFreq || 523.25, duration: 0.11, type: 'triangle', gain: 0.08 }],
        soundEnabledOrState
      );
    case 'golden':
    case 'bonus':
      return playToneSequence(
        [
          { freq: 659.25, duration: 0.09, delay: 0, type: 'triangle', gain: 0.09 },
          { freq: 987.77, duration: 0.14, delay: 0.06, type: 'sine', gain: 0.09 },
        ],
        soundEnabledOrState
      );
    case 'slow-motion':
      return playToneSequence(
        [
          { freq: 587.33, duration: 0.12, delay: 0, type: 'sine', gain: 0.08 },
          { freq: 392.0, duration: 0.18, delay: 0.09, type: 'sine', gain: 0.08 },
        ],
        soundEnabledOrState
      );
    case 'shield':
      return playToneSequence(
        [
          { freq: 440.0, duration: 0.09, delay: 0, type: 'triangle', gain: 0.08 },
          { freq: 554.37, duration: 0.12, delay: 0.07, type: 'triangle', gain: 0.08 },
        ],
        soundEnabledOrState
      );
    case 'shield-block':
      return playToneSequence(
        [
          { freq: 659.25, duration: 0.08, delay: 0, type: 'square', gain: 0.06 },
          { freq: 880.0, duration: 0.12, delay: 0.06, type: 'triangle', gain: 0.08 },
        ],
        soundEnabledOrState
      );
    case 'mystery':
      return playToneSequence(
        [
          { freq: 493.88, duration: 0.08, delay: 0, type: 'sine', gain: 0.08 },
          { freq: 739.99, duration: 0.14, delay: 0.07, type: 'triangle', gain: 0.09 },
        ],
        soundEnabledOrState
      );
    case 'missed':
      return playToneSequence(
        [
          { freq: 293.66, duration: 0.09, delay: 0, type: 'sine', gain: 0.055 },
          { freq: 220.0, duration: 0.13, delay: 0.07, type: 'sine', gain: 0.055 },
        ],
        soundEnabledOrState
      );
    case 'wrong':
      return playToneSequence(
        [{ freq: 196.0, duration: 0.16, type: 'sawtooth', gain: 0.06 }],
        soundEnabledOrState
      );
    case 'obstacle':
      return playToneSequence(
        [
          { freq: 150.0, duration: 0.14, delay: 0, type: 'square', gain: 0.07 },
          { freq: 110.0, duration: 0.18, delay: 0.08, type: 'sawtooth', gain: 0.06 },
        ],
        soundEnabledOrState
      );
    case 'gravity-warning':
      return playToneSequence(
        [
          { freq: 440.0, duration: 0.1, delay: 0, type: 'sine', gain: 0.06 },
          { freq: 622.25, duration: 0.14, delay: 0.12, type: 'sine', gain: 0.07 },
        ],
        soundEnabledOrState
      );
    case 'round-complete':
    case 'level-complete':
      return playToneSequence(
        [
          { freq: 523.25, duration: 0.1, delay: 0, type: 'triangle', gain: 0.08 },
          { freq: 659.25, duration: 0.1, delay: 0.09, type: 'triangle', gain: 0.08 },
          { freq: 783.99, duration: 0.16, delay: 0.18, type: 'triangle', gain: 0.09 },
        ],
        soundEnabledOrState
      );
    case 'lane-switch':
      return playToneSequence(
        [{ freq: 392.0, duration: 0.06, type: 'sine', gain: 0.04 }],
        soundEnabledOrState
      );
    case 'pause':
      return playToneSequence(
        [
          { freq: 440.0, duration: 0.07, delay: 0, type: 'sine', gain: 0.055 },
          { freq: 349.23, duration: 0.1, delay: 0.05, type: 'sine', gain: 0.055 },
        ],
        soundEnabledOrState
      );
    case 'resume':
      return playToneSequence(
        [
          { freq: 349.23, duration: 0.07, delay: 0, type: 'sine', gain: 0.055 },
          { freq: 440.0, duration: 0.1, delay: 0.05, type: 'sine', gain: 0.06 },
        ],
        soundEnabledOrState
      );
    case 'final-intro':
      return playToneSequence(
        [
          { freq: 392.0, duration: 0.12, delay: 0, type: 'triangle', gain: 0.07 },
          { freq: 523.25, duration: 0.12, delay: 0.12, type: 'triangle', gain: 0.08 },
          { freq: 659.25, duration: 0.18, delay: 0.24, type: 'sine', gain: 0.09 },
        ],
        soundEnabledOrState
      );
    case 'victory':
    case 'final-victory':
      return playToneSequence(
        [
          { freq: 523.25, duration: 0.11, delay: 0, type: 'triangle', gain: 0.09 },
          { freq: 659.25, duration: 0.11, delay: 0.1, type: 'triangle', gain: 0.09 },
          { freq: 783.99, duration: 0.11, delay: 0.2, type: 'triangle', gain: 0.09 },
          { freq: 1046.5, duration: 0.28, delay: 0.3, type: 'sine', gain: 0.1 },
        ],
        soundEnabledOrState
      );
    case 'combo-milestone':
      return playToneSequence(
        [
          { freq: 587.33, duration: 0.08, delay: 0, type: 'triangle', gain: 0.08 },
          { freq: 880.0, duration: 0.13, delay: 0.06, type: 'sine', gain: 0.085 },
        ],
        soundEnabledOrState
      );
    case 'achievement':
      return playToneSequence(
        [
          { freq: 659.25, duration: 0.08, delay: 0, type: 'triangle', gain: 0.085 },
          { freq: 783.99, duration: 0.08, delay: 0.07, type: 'triangle', gain: 0.085 },
          { freq: 1046.5, duration: 0.18, delay: 0.14, type: 'sine', gain: 0.09 },
        ],
        soundEnabledOrState
      );
    case 'high-score':
      return playToneSequence(
        [
          { freq: 523.25, duration: 0.09, delay: 0, type: 'triangle', gain: 0.085 },
          { freq: 783.99, duration: 0.09, delay: 0.08, type: 'triangle', gain: 0.09 },
          { freq: 1046.5, duration: 0.2, delay: 0.16, type: 'sine', gain: 0.095 },
        ],
        soundEnabledOrState
      );
    case 'health-lost':
      return playToneSequence(
        [
          { freq: 261.63, duration: 0.09, delay: 0, type: 'triangle', gain: 0.075 },
          { freq: 196.0, duration: 0.14, delay: 0.06, type: 'sawtooth', gain: 0.065 },
        ],
        soundEnabledOrState
      );
    case 'low-health':
      return playToneSequence(
        [
          { freq: 392.0, duration: 0.09, delay: 0, type: 'sine', gain: 0.07 },
          { freq: 523.25, duration: 0.09, delay: 0.1, type: 'sine', gain: 0.07 },
        ],
        soundEnabledOrState
      );
    case 'health-restore':
      return playToneSequence(
        [
          { freq: 523.25, duration: 0.09, delay: 0, type: 'sine', gain: 0.075 },
          { freq: 659.25, duration: 0.14, delay: 0.07, type: 'triangle', gain: 0.08 },
        ],
        soundEnabledOrState
      );
    case 'fail':
    case 'game-failed':
    case 'game-over':
      return playToneSequence(
        [
          { freq: 329.63, duration: 0.14, delay: 0, type: 'triangle', gain: 0.07 },
          { freq: 246.94, duration: 0.22, delay: 0.13, type: 'triangle', gain: 0.07 },
        ],
        soundEnabledOrState
      );
    default:
      return false;
  }
}

/**
 * Starts a gentle, low-volume ambient space synth pad while in Cosmic Rhythm.
 *
 * @param {boolean} soundEnabled
 */
export function startCosmicAmbient(soundEnabled) {
  if (!soundEnabled || !manager.musicEnabled || manager.cosmicOsc) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  manager.cosmicOsc = ctx.createOscillator();
  manager.cosmicGain = ctx.createGain();
  manager.cosmicOsc.type = 'sine';
  manager.cosmicOsc.frequency.setValueAtTime(110, ctx.currentTime || 0);
  manager.cosmicGain.gain.setValueAtTime(0.016, ctx.currentTime || 0);

  manager.cosmicOsc.connect(manager.cosmicGain);
  manager.cosmicGain.connect(manager.musicGainNode || ctx.destination);
  manager.cosmicOsc.start();
}

/**
 * Stops the ambient space synth pad cleanly.
 */
export function stopCosmicAmbient() {
  if (manager.cosmicOsc) {
    try {
      manager.cosmicOsc.stop();
      manager.cosmicOsc.disconnect();
    } catch {
      // Ignore already-stopped oscillator
    }
    manager.cosmicOsc = null;
  }
  if (manager.cosmicGain) {
    try {
      manager.cosmicGain.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    manager.cosmicGain = null;
  }
}

/**
 * Resets internal audio manager state cleanly for isolated unit tests.
 */
export function resetAudioManagerForTests() {
  stopAllAudio();
  manager.audioCtx = null;
  manager.AudioContextClass = null;
  manager.musicGainNode = null;
  manager.sfxGainNode = null;
  manager.musicEnabled = DEFAULT_AUDIO_SETTINGS.musicEnabled;
  manager.soundEffectsEnabled = DEFAULT_AUDIO_SETTINGS.soundEffectsEnabled;
  manager.musicVolume = DEFAULT_AUDIO_SETTINGS.musicVolume;
  manager.soundEffectsVolume = DEFAULT_AUDIO_SETTINGS.soundEffectsVolume;
  manager.lastPlayedAt.clear();
  manager.assetCache.clear();
}
