# Project Structure Guide — NOTE CATCHER (G0359)

A reference map of every existing folder and file in the **NOTE CATCHER (G0359)** repository and what each one does.

---

## 1. Directory Tree

```text
Note Catcher/
├── .gitattributes
├── .gitignore
├── .github/
│   └── ISSUE_TEMPLATE/
│       └── bug_report.md
├── assets/
│   ├── backgrounds/
│   ├── images/
│   ├── sounds/
│   └── sprites/
├── docs/
│   ├── CONTROLS_GUIDE.md
│   ├── DEVELOPMENT_NOTES.md
│   ├── DOCUMENTATION_SUMMARY.md
│   ├── FOLDER_STRUCTURE.md
│   ├── GAME_FEATURES.md
│   ├── GITHUB_PUBLISHING_GUIDE.md
│   ├── LEVEL_DESCRIPTIONS.md
│   ├── PROJECT_OVERVIEW.md
│   └── TESTING_CHECKLIST.md
├── src/
│   ├── achievements.js
│   ├── audio.js
│   ├── difficulty.js
│   ├── effects.js
│   ├── game.js
│   ├── health.js
│   ├── hud.js
│   ├── level1.js
│   ├── level2.js
│   ├── level3.js
│   ├── level4.js
│   ├── level5.js
│   ├── levels.js
│   ├── notes.js
│   ├── player.js
│   ├── powerups.js
│   ├── rhythm.js
│   ├── scoring.js
│   ├── screens.js
│   └── state.js
├── tests/
│   └── game.test.js
├── BUG_REPORT.md
├── CHANGELOG.md
├── CONTROLS.md
├── CREDITS.md
├── DEVELOPMENT.md
├── FEATURES.md
├── game.js
├── index.html
├── LEVELS.md
├── package.json
├── PROJECT_STRUCTURE.md
├── README.md
├── style.css
└── TESTING.md
```

---

## 2. Core Application Files (Root)

| File | Purpose |
| :--- | :--- |
| `index.html` | Main HTML entry point containing the `<canvas id="gameCanvas">` stage (`960×540`), top HUD bar, Main Menu, Instructions, Audio Settings, Level Selection, Pause dialog, Victory/Final Completion/Game Over screens, Echo Forest note pads, and mobile touch buttons. |
| `style.css` | Stylesheet defining arcade colours, HUD badges, responsive Grid/Flexbox layouts, dialog reveal animations, keyboard `:focus-visible` states, mobile breakpoints (`<= 900px`, `<= 640px`), and reduced-motion rules. |
| `game.js` | Main browser script that loads all `src/` modules, binds DOM elements and keyboard/pointer/touch inputs, draws all 5 level worlds and characters onto Canvas 2D, and runs the `requestAnimationFrame` loop. |
| `package.json` | Node.js project manifest setting `"type": "module"` and `"test": "node --test"`. |
| `.gitignore` | Specifies ignored directories and local/temporary files (`node_modules/`, logs, `.env`, editor files) so they are excluded from Git commits. |
| `.gitattributes` | Git repository attribute configuration for text line endings. |

---

## 3. Game Engine Modules (`src/`)

All core gameplay, state, scoring, audio synthesis, HUD data, and screen ViewModels live inside `src/`:

| File | Purpose |
| :--- | :--- |
| `src/state.js` | Exports `createInitialState()`, creating fresh default state objects cleanly for initialization and resets. |
| `src/game.js` | Core lifecycle helpers: `initializeGame`, `startGame`, `advanceFromCompletedLevel`, `pauseGame`, `resumeGame`, `openInstructions`, `returnToMenu`, and sound toggles. |
| `src/player.js` | Defines `STAGE_WIDTH` (`960`), `STAGE_HEIGHT` (`540`), Note Keeper & catcher dimensions, boundary clamping, and horizontal movement. |
| `src/notes.js` | Defines note configs (`normal`, `golden`, `bonus`, `slow-motion`, `shield`, `mystery`, `red`), spawn weights, AABB collision checks (`checkRectCollision`), collection, and cleanup. |
| `src/powerups.js` | Implements Bonus rewards, 5-second Slow-Motion speed scaling/restoration (`0.5x`), 1-use Protective Shield activation/consumption, and Mystery Note outcomes. |
| `src/level1.js` | **Level 1 (Melody Garden):** Target `C`–`B` pitch sequence generation, pitch-order validation, 3-round progression, and completion/fail rules. |
| `src/level2.js` | **Level 2 (Neon Beat City):** 4 vertical lanes (`LANE 1`–`LANE 4`), smooth lane switching, single/multi-lane wave spawning, and round completion rules. |
| `src/level3.js` | **Level 3 (Echo Forest):** Memory pattern generation, timed step preview playback, pad evaluation, and round progression. |
| `src/level4.js` | **Level 4 (Cosmic Rhythm):** Cubic/quadratic Bézier curved paths, 2D player bounds, gravity-shift zone warnings & reversals, and moving space obstacles. |
| `src/level5.js` | **Level 5 (The Final Symphony):** Story intro flow, sequential Stages 1–4 combining mechanics from Levels 1–4, 5-note Final Boss Melody, and final victory handling. |
| `src/difficulty.js` | Central **EASY**, **NORMAL**, and **HARD** settings, `SAFE_LIMITS` validation clamping, and progressive per-round scaling. |
| `src/rhythm.js` | Level-specific BPM configurations (`40–220 BPM` bounds), beat intervals, and audio-clock beat synchronization. |
| `src/audio.js` | Procedural Web Audio API music synthesizer for Levels 1–5, 20+ sound effects, master gain buses, autoplay safety, and `localStorage` audio settings. |
| `src/scoring.js` | Centralized scoring (`addScore`, `subtractScore`), `x1`–`x4` combo multipliers, accuracy calculations, `S/A/B/C` ratings, completion bonuses, and high scores. |
| `src/achievements.js` | Rules, unlock tracking, and `localStorage` persistence for all 13 achievements. |
| `src/health.js` | Difficulty health limits, `registerMistake` with duplicate-event prevention, Shield blocking, round health restoration, and `triggerGameOver`. |
| `src/hud.js` | Computes immutable HUD snapshots (`computeHudSnapshot`) and caches prior values in `createHudPresenter` to avoid redundant DOM writes. |
| `src/levels.js` | Level metadata for Levels 1–5, sequential unlocking logic, preview card ViewModels, and `localStorage` campaign progress save/reset helpers. |
| `src/effects.js` | Pre-allocated pools (`96` particles, `16` rings, `16` floating texts), player/note animation transforms, level VFX frames, transitions, and **Reduced FX** persistence. |
| `src/screens.js` | Builds Victory, Final Completion, Game Over, and Pause ViewModels plus `createScreenController()` for duplicate-transition guards and restart confirmation. |

---

## 4. Tests, Assets, Templates & Documentation

- **`tests/game.test.js`:** Automated test suite using Node.js's built-in `node:test` and `node:assert/strict` framework (`npm test`).
- **`assets/` (`backgrounds/`, `images/`, `sounds/`, `sprites/`):** Asset folders organized cleanly in the repository (all current game graphics and sound effects are synthesized procedurally via Canvas 2D and Web Audio API).
- **`.github/ISSUE_TEMPLATE/bug_report.md`:** GitHub issue template for submitting structured bug reports.
- **Root Documentation Files:**
  - `README.md` — Main project overview, setup steps, and documentation links.
  - `CONTROLS.md` — Complete beginner-friendly keyboard, mouse, touch, pause, and restart controls guide.
  - `LEVELS.md` — Detailed descriptions of all 5 worlds, environments, mechanics, and challenges.
  - `FEATURES.md` — Overview of implemented gameplay, note types, difficulty, scoring, audio, animations, HUD, level selection, and screens.
  - `TESTING.md` — Manual browser QA checklist and bugs/observations log.
  - `BUG_REPORT.md` — Copy-ready bug report template.
  - `DEVELOPMENT.md` — Technical overview, verified stack, structure, and maintenance notes.
  - `PROJECT_STRUCTURE.md` — This folder and file structure guide.
  - `CHANGELOG.md` — Chronological version history across the 20-phase roadmap.
  - `CREDITS.md` — Procedural Canvas/Web Audio attribution and asset notes.
- **`docs/`:** Detailed companion reference guides (`PROJECT_OVERVIEW.md`, `CONTROLS_GUIDE.md`, `LEVEL_DESCRIPTIONS.md`, `GAME_FEATURES.md`, `TESTING_CHECKLIST.md`, `DEVELOPMENT_NOTES.md`, `FOLDER_STRUCTURE.md`, `GITHUB_PUBLISHING_GUIDE.md`, and `DOCUMENTATION_SUMMARY.md`).
