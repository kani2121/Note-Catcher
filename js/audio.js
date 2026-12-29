const LANE_FREQUENCIES = [261.63, 329.63, 392.0, 523.25]; // C4, E4, G4, C5

export function createAudioController() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(frequency, duration = 0.12, type = 'sine', volume = 0.12) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    isMuted: () => muted,
    setMuted: (value) => {
      muted = Boolean(value);
      return muted;
    },
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    playCatch: (laneIndex = 0, isBonus = false) => {
      const base = LANE_FREQUENCIES[laneIndex % LANE_FREQUENCIES.length] ?? 329.63;
      playTone(isBonus ? base * 1.25 : base, isBonus ? 0.2 : 0.13, 'triangle', 0.14);
    },
    playWrong: () => {
      playTone(146.83, 0.18, 'sawtooth', 0.08);
    },
    playBeat: () => {
      playTone(110, 0.06, 'sine', 0.05);
    },
    playWin: () => {
      playTone(523.25, 0.18, 'triangle', 0.12);
    },
    playLose: () => {
      playTone(130.81, 0.25, 'sawtooth', 0.09);
    },
    cleanup: () => {
      if (ctx && typeof ctx.close === 'function') {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
