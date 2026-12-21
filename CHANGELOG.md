# Changelog — NOTE CATCHER (G0359)

All notable verified milestones for **NOTE CATCHER (G0359)** are recorded in this file, organized by project version as defined in `package.json` (`1.0.0`), without fabricated dates or unverified releases.

---

## [Unreleased] — Future Updates

Planned space for upcoming maintenance and post-release updates:
- Track user-submitted bug reports and reproduction findings using `BUG_REPORT.md`.
- Record live browser / mobile verification notes completed using `TESTING.md`.
- Document any future balance tweaks, new visual/audio polish, or patch releases here before tagging new versions.

---

## [1.0.0] — Current Version (Phases 1–20 Roadmap Complete)

### Added — Core Engine & Playable Worlds (Phases 1–9)
- **Foundation & UI Stage (Phases 1–4):** Created canonical state factory (`src/state.js`), core game flow (`src/game.js`), player & catcher physics (`src/player.js`), note spawning & AABB collision system (`src/notes.js`), HTML5 Canvas 2D stage (`index.html`, `style.css`, `game.js`), and Node.js automated test suite (`tests/game.test.js`).
- **Level 1 – Melody Garden (`src/level1.js`, Phase 5):** Target `C`–`B` musical pitch sequence catching across 3 progressive rounds with daytime garden visuals.
- **Level 2 – Neon Beat City (`src/level2.js`, Phase 6):** Four-lane vertical glide controls, multi-lane note waves, and neon skyline visuals.
- **Level 3 – Echo Forest (`src/level3.js`, Phase 7):** Enchanted woodland setting with Echo Crystal sequence previews and memory-recall note pads/keys.
- **Level 4 – Cosmic Rhythm (`src/level4.js`, Phase 8):** Deep-space environment with cubic Bézier curved paths, 2D player movement, timed Gravity-Shift warning/reversal zones, and moving cosmic obstacles.
- **Level 5 – The Final Symphony (`src/level5.js`, Phase 9):** Story introduction (`START PERFORMANCE`), Stages 1–4 combining mechanics from Levels 1–4, 5-note Final Boss Melody, royal castle hall visuals, and celebration fireworks.

### Added — Gameplay Systems & Polish (Phases 10–18)
- **Unique Collectible Note Types (`src/powerups.js`, Phase 10):** Implemented Normal (`+10`), Golden (`+25`), Bonus (`+50`), Slow-Motion (`5s` / `0.5x` speed), Shield (1-use protection), Mystery (`?`), and Red Hazard (`-5`) mechanics.
- **Difficulty System (`src/difficulty.js`, Phase 11):** Added **EASY**, **NORMAL**, and **HARD** configurations with `SAFE_LIMITS` clamping and per-round scaling.
- **Sound & Rhythm Engine (`src/audio.js`, `src/rhythm.js`, Phase 12):** Added 5 synthesized Web Audio music tracks (`92`, `128`, `84`, `108`, `120 BPM`), 20+ SFX cues, BPM beat tracking, volume/mute controls, `localStorage` persistence, and autoplay handling.
- **Scoring, Rewards & Achievements (`src/scoring.js`, `src/achievements.js`, Phase 13):** Added centralized score math, `x1–x4` combo multipliers, accuracy percentage, `S/A/B/C` ratings, completion bonuses, high scores, and 13 unlockable achievements.
- **Health & Mistake Tracking (`src/health.js`, Phase 14):** Added heart indicators, low-health warnings, duplicate-event guards, Shield blocking integration, and round health restoration rules.
- **Professional HUD (`src/hud.js`, Phase 15):** Added diff-cached HUD presenter covering Top, Player Status, Progress, and level-specific status sections.
- **Level Selection & Progression (`src/levels.js`, Phase 16):** Added 5 themed level cards, live preview panel, sequential unlocking (`Level 1 → Level 5`), `localStorage` campaign saving, and confirmation-guarded progress reset.
- **Animations & Visual Effects (`src/effects.js`, Phase 17):** Added fixed-size object pools (`96` particles, `16` shockwave rings, `16` popups), player squash/stretch/shake/celebrate transforms, world-specific visuals, transitions, and persistent **Reduced FX** accessibility mode.
- **Win, Lose & Pause Screens (`src/screens.js`, Phase 18):** Added Pause overlay with timer/note freeze and Restart Confirmation, unlock-guarded Victory screen, Final Game Completion screen (`THE MUSIC WORLD IS RESTORED!`), and Game Over screen.

### Fixed & Optimized (Phases 19–20)
- **Phase 19 Bug Fixes:** Fixed stale state property reads (`recentPowerUpTimer`, `activeLane`) in `game.js`, corrected power-up popup/audio classification order, synchronized Level 5 Stage 3 completion bonus via `addScore()`, prevented duplicate `triggerGameOver()` transitions (`src/health.js`, `src/level5.js`), and included level/stage/input state in `renderMemorySlots` cache key.
- **Phase 20 Build Optimization:** Stopped calling `resizeCanvas` every animation frame by gating it to initial load, `resize`, and `orientationchange`; added an inline SVG favicon in `index.html` to eliminate `/favicon.ico` 404 console errors; added live keyboard & note reference copy inside Instructions; and configured `.gitignore`.

### Documentation
- Added `README.md`, `CONTROLS.md`, `LEVELS.md`, `FEATURES.md`, `TESTING.md`, `BUG_REPORT.md`, `DEVELOPMENT.md`, `PROJECT_STRUCTURE.md`, `GITHUB_GUIDE.md`, `CHANGELOG.md`, `CREDITS.md`, `docs/`, and `.github/ISSUE_TEMPLATE/bug_report.md`.
