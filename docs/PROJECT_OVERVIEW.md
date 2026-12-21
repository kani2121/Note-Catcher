# Project Overview — NOTE CATCHER (G0359)

## 1. Identity & Vision

- **Project Name:** NOTE CATCHER
- **Game ID:** `G0359`
- **Genre:** 2D Rhythm Arcade
- **Runtime:** Browser-native HTML5 Canvas + ES2022 Modules + Web Audio API
- **Dependencies:** Zero third-party runtime dependencies (automated verification uses Node.js's built-in `node:test` and `node:assert`)

**NOTE CATCHER** tells a musical restoration story across five handcrafted worlds: *Melody Garden*, *Neon Beat City*, *Echo Forest*, *Cosmic Rhythm*, and *The Final Symphony*. Each world introduces a distinct gameplay twist—from target pitch sequences and four-lane arcade dodging to memory recall, cubic Bézier trajectories with gravity reversals, and a multi-stage grand finale.

---

## 2. Core Architectural Design

The codebase intentionally separates **pure, deterministic game-state modules** from **browser rendering and DOM presentation**:

1. **Pure Gameplay & Domain Modules (`src/*.js`):**
   - Own state initialization (`src/state.js`), player bounds (`src/player.js`), note math & collisions (`src/notes.js`), level rules (`src/level1.js`–`src/level5.js`), difficulty balancing (`src/difficulty.js`), scoring/achievements (`src/scoring.js`, `src/achievements.js`), health/mistakes (`src/health.js`), rhythm clock calculations (`src/rhythm.js`), and screen ViewModels (`src/screens.js`).
   - Run cleanly inside Node.js without needing a live browser DOM or Canvas context, enabling fast automated testing.
2. **Browser Bootstrap, Canvas & Input Layer (`game.js`, `index.html`, `style.css`):**
   - Handles `requestAnimationFrame` delta timing, `devicePixelRatio`-aware `<canvas>` drawing (`960×540` logical coordinate space), keyboard/pointer/touch input collection, Web Audio playback triggering, and DOM synchronization via cached presenters (`src/hud.js`, `src/levels.js`, `src/screens.js`).

---

## 3. High-Level Game Flow

```text
Main Menu ──► Level Selection (Worlds 1–5 + Difficulty)
    │                  │
    └──────► Active Level (Worlds 1–5) ◄──► Pause Overlay (Resume / Restart Confirm / Settings)
                   │
                   ├──► Victory Screen (Worlds 1–4) ──► Next Unlocked Level / Replay / Level Select / Menu
                   ├──► Final Completion Screen (World 5) ──► Replay / Level Select / Menu
                   └──► Game Over Screen ──► Retry / Level Select / Menu
```

---

## 4. Persistence Overview

All client-side progress is stored safely in browser `localStorage` with defensive fallbacks when storage is missing, blocked, or corrupted:

- `note_catcher_progress_v1` — Unlocked levels, completed levels, per-level best scores, and selected difficulty (`src/levels.js`)
- `note_catcher_high_scores_v1` — Overall best score, per-level bests, per-difficulty bests, highest combo, and best accuracy (`src/scoring.js`)
- `note_catcher_achievements_v1` — Unlocked achievement IDs (`src/achievements.js`)
- `note_catcher_audio_settings_v1` — Music & SFX mute flags and volume sliders (`src/audio.js`)
- `note_catcher_reduced_effects_v1` — Accessibility Reduced FX preference (`src/effects.js`)
