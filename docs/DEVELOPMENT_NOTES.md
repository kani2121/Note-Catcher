# Development Notes — NOTE CATCHER (G0359)

Engineering notes documenting how **NOTE CATCHER** was built across 20 incremental phases and key lessons preserved in the codebase.

---

## 1. Architecture & Decoupling Principles
- **Headless Testability (`src/*.js` vs `game.js`):**
  All game rules—state creation, player bounds, note math, level updates, difficulty clamping, scoring, achievements, health, HUD viewmodels, and screen controllers—live under `src/` with **zero dependency on `window` or `document`**. Only `game.js` binds DOM elements, keyboard/pointer events, Canvas 2D drawing, and `requestAnimationFrame`.
- **Canonical State Compatibility:**
  `src/state.js` exposes the full flat + nested initial game state tested since Phase 1 (`createInitialState()`). All later modules (`effects`, `hud`, `screens`, `levels`, `audio`, `scoring`, `health`) read/extend that contract without breaking earlier Phase 1–19 state snapshots.
- **No Unnecessary Runtime Dependencies:**
  Zero external npm packages or CDN scripts are used. Everything runs natively on browser ES Modules + Canvas 2D + Web Audio API, and tests run natively via Node.js (`node:test`, `node:assert`).

---

## 2. Audio & Browser Autoplay Handling
- Web browsers block `AudioContext` sound output until a user gesture occurs. `ensureBrowserAudioReady()` in `game.js` calls `initializeAudio(game.state)` lazily inside button and key event handlers, and resumes suspended `AudioContext` instances automatically.
- `src/audio.js` maintains explicit master gain buses (`musicGainNode`, `sfxGainNode`), enforces a `55ms` per-effect cooldown (`MIN_EFFECT_GAP_MS`) to stop sound spam, and uses Web Audio `currentTime` for beat tracking (`src/rhythm.js`) with safe delta-time fallback when audio is unavailable or muted.

---

## 3. Performance & Visual-Effects Pooling
- `src/effects.js` pre-allocates fixed object pools (`MAX_PARTICLE_POOL_SIZE = 96`, `MAX_RING_POOL_SIZE = 16`, `MAX_FLOATING_TEXT_POOL = 16`) so particle bursts and floating score popups never trigger unbounded garbage collection.
- `src/hud.js` (`createHudPresenter`) and `renderSequencePills` / `renderLanePills` / `renderMemorySlots` cache rendered keys and previous text values to skip redundant DOM mutations on frames where numbers/states have not changed.
- `resizeCanvas` in `game.js` is gated behind `canvasNeedsResize` (`resize` and `orientationchange` events) so `getBoundingClientRect()` is not invoked on every animation frame.

---

## 4. Notable Bugs Caught & Resolved During Phase 19 QA
1. **Stale Property Names in `game.js`:** Early UI hooks referenced `lastPowerUpTimer` and `playerLane` instead of canonical `recentPowerUpTimer` and `activeLane`. Fixed and locked with regression tests in `tests/game.test.js`.
2. **Power-Up Toast Matching Order:** Matching `'Slow Motion'` and `'Mystery'` explicitly before `'Shield'` / `'bonus'` resolved mislabeled popups and audio cues in Levels 1–5.
3. **Level 5 Stage 3 Score Sync:** Routing Stage 3's `+80` bonus through `addScore(..., { applyCombo: false, isPureBonus: true })` ensured `score`, `currentScore`, `finalScore`, and `baseScore + bonusScore` remain identical.
4. **Pause Guard Consistency:** Routed Level 5 timer failure through `triggerGameOver` and added duplicate-call protection inside `triggerGameOver` and `confirmRestart`.
