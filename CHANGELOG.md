# Version History (Changelog) — NOTE CATCHER (G0359)

A summary of the 20-phase development progression for **NOTE CATCHER (G0359)**.

---

## Release Baseline — Complete Edition (Phases 18–20)
- **Phase 20 – Final Build, Optimization & GitHub Setup:**
  - Eliminated per-frame Canvas `getBoundingClientRect()` queries (`resize` / `orientationchange` gating).
  - Added inline SVG favicon to eliminate `/favicon.ico` console 404s, updated release footer copy, and added live keyboard/note quick guide inside Instructions.
  - Created `.gitignore`, `README.md`, `CHANGELOG.md`, `CREDITS.md`, `docs/*`, and `.github/ISSUE_TEMPLATE/bug_report.md`.
- **Phase 19 – Complete Testing & Bug Fixing:**
  - Audited all 5 levels, 5 note types, audio/rhythm, scoring/health, HUD, and screen flows.
  - Fixed stale state property reads (`recentPowerUpTimer`, `activeLane`), power-up popup matching order, Level 5 Stage 3 score synchronization, and stale memory-slot DOM cache keys.
- **Phase 18 – Professional Win, Lose & Pause Screens:**
  - Added modular ViewModels & controller (`src/screens.js`), unlock-guarded Next Level transition, Pause Restart confirmation prompt, Best Score / Mistakes / Levels Cleared displays, focus management, and mobile-scrollable dialogs.

## Gameplay Systems & Polish (Phases 10–17)
- **Phase 17 – Advanced Animations & Visual Effects:** Added `src/effects.js` with pooled particles (`96`), shockwave rings (`16`), floating score popups (`16`), squash-and-stretch player feedback, per-world ambiance, non-overlapping level transitions, and persistent **Reduced FX** mode.
- **Phase 16 – Professional Level Selection System:** Added `src/levels.js` with 5 level cards, detailed preview panel, sequential unlocking (`1 → 5`), `localStorage` persistence, and confirmation-guarded progress reset.
- **Phase 15 – Professional HUD System:** Added `src/hud.js` providing diff-cached real-time updates for Top, Status, Progress, and level-specific HUD panels.
- **Phase 14 – Health & Mistake System:** Added `src/health.js` unifying HP tracking, low-health warnings, duplicate-event guards, Shield mistake protection, and difficulty-based health limits.
- **Phase 13 – Score & Reward System:** Added `src/scoring.js` and `src/achievements.js` for centralized `addScore`, `x1–x4` combo multipliers, accuracy formulas, `S/A/B/C` ratings, completion bonuses, high scores, and 13 achievements.
- **Phase 12 – Sound & Rhythm System:** Added `src/audio.js` and `src/rhythm.js` featuring 5 original Web Audio synthesized tracks, 20+ SFX cues, BPM beat tracking, volume sliders, mute toggles, and autoplay handling.
- **Phase 11 – Difficulty System:** Added `src/difficulty.js` supporting **Easy**, **Normal**, and **Hard** modes with `SAFE_LIMITS` progressive scaling.
- **Phase 10 – Unique Note Types:** Added `src/powerups.js` and extended spawning for Normal, Bonus (`+50`), Slow-Motion (`5s`), Shield (1-use), and Mystery (`?`) notes.

## Core Engine & Five Playable Worlds (Phases 1–9)
- **Phase 9 – Level 5 (The Final Symphony):** Added `src/level5.js` combining Stages 1–4, Final Boss Melody, royal castle hall visuals, and celebration fireworks.
- **Phase 8 – Level 4 (Cosmic Rhythm):** Added `src/level4.js` with cubic Bézier paths, deep-space parallax visuals, gravity-shift zones, and moving obstacles.
- **Phase 7 – Level 3 (Echo Forest):** Added `src/level3.js` with pattern memory preview & recall pads.
- **Phase 6 – Level 2 (Neon Beat City):** Added `src/level2.js` with 4-lane glide controls and multi-lane waves.
- **Phase 5 – Level 1 (Melody Garden):** Added `src/level1.js` with `C`–`B` pitch sequence catching across 3 rounds.
- **Phases 1–4 – Core Foundation:** Established `src/state.js`, `src/game.js`, `src/player.js`, `src/notes.js`, Canvas stage, start screen, catcher controls, and Node.js test suite (`tests/game.test.js`).
