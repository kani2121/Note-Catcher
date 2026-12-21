# Project Folder Structure Guide — NOTE CATCHER (G0359)

A complete guide to every folder and file in the repository.

---

## Root Directory

| Path | Purpose |
| :--- | :--- |
| `index.html` | Main HTML page containing the HUD bar, `<canvas id="gameCanvas">`, Menu, Level Select, Instructions, Audio/FX settings, Pause/Victory/Game Over/Final Completion overlays, and mobile touch controls. |
| `style.css` | Arcade visual styling, responsive CSS Grid/Flexbox layouts, dialog reveal animations, `:focus-visible` states, and `@media (prefers-reduced-motion: reduce)` / `.is-reduced-effects` rules. |
| `game.js` | Browser entry point wiring DOM elements, input listeners, Canvas 2D rendering across all 5 environments, Web Audio calls, HUD sync, and screen controllers. |
| `package.json` | Defines `"type": "module"` and `"test": "node --test"` for Node.js. |
| `README.md` | Main project overview, setup guide, controls, and documentation links. |
| `CHANGELOG.md` | Chronological history across all 20 development phases. |
| `CREDITS.md` | Acknowledgements and procedural asset licensing details. |
| `.gitignore` | Excludes `node_modules/`, logs, temporary files, and editor folders from Git. |
| `.gitattributes` | Git text/line-ending configuration. |

---

## Modular Game Engine (`src/`)

| File | Responsibility |
| :--- | :--- |
| `src/state.js` | `createInitialState()` factory defining canonical game state fields. |
| `src/game.js` | Game initialization (`initializeGame`), level start/advance, `pauseGame`, `resumeGame`, `returnToMenu`, and sound toggles. |
| `src/player.js` | `STAGE_WIDTH` (`960`), `STAGE_HEIGHT` (`540`), player/catcher sizing, horizontal clamping, and catcher sync. |
| `src/notes.js` | Note definitions (`normal`, `golden`, `bonus`, `slow-motion`, `shield`, `mystery`, `red`), AABB collisions, spawning, and cleanup. |
| `src/powerups.js` | 5-second slow-motion speed preservation/restoration, 1-use Shield logic, Mystery outcome roller, and power-up HUD messages. |
| `src/level1.js` | Level 1 (*Melody Garden*) sequence generation, pitch validation, round scaling, and completion/fail checks. |
| `src/level2.js` | Level 2 (*Neon Beat City*) 4-lane layout, smooth lane switching, multi-lane waves, and completion checks. |
| `src/level3.js` | Level 3 (*Echo Forest*) pattern generation, timed step preview playback, recall pad evaluation, and round transitions. |
| `src/level4.js` | Level 4 (*Cosmic Rhythm*) cubic/quadratic Bézier paths, gravity-shift zone warnings/reversals, and moving space obstacles. |
| `src/level5.js` | Level 5 (*The Final Symphony*) intro flow, Stages 1–4 progression, Final Boss Melody, and grand victory rules. |
| `src/difficulty.js` | `EASY`, `NORMAL`, and `HARD` configurations plus `SAFE_LIMITS` clamping and progressive round scaling. |
| `src/rhythm.js` | Level BPM configs (`40–220 BPM`), beat interval math, and real-time beat pulse calculation. |
| `src/audio.js` | Web Audio API music tracks for Levels 1–5, 20+ synthesized SFX cues, volume buses, and `localStorage` settings. |
| `src/scoring.js` | Score math, combo multipliers (`x1–x4`), accuracy percentages, `S/A/B/C` ratings, completion rewards, and high scores. |
| `src/achievements.js` | Definitions, unlock predicates, and persistence for all 13 achievements. |
| `src/health.js` | Difficulty health configs, `registerMistake`, duplicate-event guard, shield consumption, restoration, and `triggerGameOver`. |
| `src/hud.js` | `computeHudSnapshot` ViewModel and `createHudPresenter` diff-cached DOM updater. |
| `src/levels.js` | Level card metadata, sequential unlocking (`1 → 5`), campaign progress stats, and `localStorage` save/reset helpers. |
| `src/effects.js` | Pre-allocated particle/ring/popup object pools, player & note animation math, level VFX frames, transitions, and Reduced FX toggle. |
| `src/screens.js` | ViewModels (`getVictoryScreenData`, `getFinalCompletionScreenData`, `getGameOverScreenData`, `getPauseScreenData`) and safe navigation/confirm-restart controller. |

---

## Tests, Assets, Templates & Documentation
- `tests/game.test.js` — Built-in `node:test` suite with **22 suites / 336 tests** covering Phases 1–20.
- `assets/` — Subdirectories (`backgrounds/`, `images/`, `sounds/`, `sprites/`) kept clean; all visuals & audio are synthesized procedurally at runtime.
- `.github/ISSUE_TEMPLATE/bug_report.md` — Standardized GitHub bug report template.
- `docs/` — Dedicated guides (`PROJECT_OVERVIEW.md`, `CONTROLS_GUIDE.md`, `LEVEL_DESCRIPTIONS.md`, `GAME_FEATURES.md`, `TESTING_CHECKLIST.md`, `DEVELOPMENT_NOTES.md`, `FOLDER_STRUCTURE.md`, `GITHUB_PUBLISHING_GUIDE.md`, `DOCUMENTATION_SUMMARY.md`).
