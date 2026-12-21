# Development & Maintenance Guide — NOTE CATCHER (G0359)

A technical overview of how **NOTE CATCHER (G0359)** is structured, built, tested, and maintained using the project's actual files and technologies.

---

## 1. Development Overview

**NOTE CATCHER (G0359)** is a 2D browser-based rhythm arcade game organized around a clean split between **pure modular game logic** (`src/`) and **browser rendering, DOM wiring, audio, and input** (`index.html`, `style.css`, `game.js`).

This separation allows:
- Core rules (state transitions, player bounds, note movement/collisions, levels 1–5, difficulty scaling, scoring, health, HUD viewmodels, progression, and screen controllers) to be tested directly in Node.js without needing a live browser.
- Browser visuals, Canvas 2D drawing, pointer/keyboard inputs, and Web Audio synthesis to run cleanly via native ES Modules with **zero third-party runtime dependencies**.

---

## 2. Technology Stack

Only the following technologies and built-in platform APIs are used in the codebase:

- **HTML5 (`index.html`):** Semantic document structure, HUD bar, dialog overlays, touch/memory controls, and `<canvas id="gameCanvas" width="960" height="540">`.
- **CSS3 (`style.css`):** Responsive layout using CSS Grid, Flexbox, CSS variables, keyframe animations, focus-visible outlines, media queries (`<= 900px`, `<= 640px`), and reduced-motion rules (`body.is-reduced-effects`, `@media (prefers-reduced-motion: reduce)`).
- **JavaScript — ES Modules (`package.json`, `game.js`, `src/*.js`):** Vanilla modern JavaScript (`"type": "module"`), loaded natively in the browser via `<script type="module" src="./game.js">`.
- **HTML5 Canvas 2D API (`game.js`):** Renders all five world backgrounds, floating decorations, glowing notes, player character, catcher basket, cosmic paths, moving obstacles, pooled particles, shockwaves, and floating popups (`devicePixelRatio`-scaled).
- **Web Audio API (`src/audio.js`, `src/rhythm.js`):** Synthesizes level-specific background melodies and 20+ sound effects dynamically using oscillators and gain nodes, with BPM timing synced to the audio clock.
- **Browser `localStorage` (`src/levels.js`, `src/scoring.js`, `src/achievements.js`, `src/audio.js`, `src/effects.js`):** Persists level unlocks, completed levels, high scores, achievements, difficulty selection, audio preferences, and Reduced FX settings safely with fallbacks when unavailable.
- **Node.js Built-In Test Runner (`package.json`, `tests/game.test.js`):** Runs unit and integration tests using `node:test` and `node:assert/strict` (`"test": "node --test"`).

---

## 3. Main Project Structure

```text
Note Catcher/
├── index.html          # Main Canvas stage, top HUD, menus, Level Select, Pause & Result screens
├── style.css           # Arcade styling, responsive breakpoints & reduced-motion CSS
├── game.js             # Browser entry point, Canvas 2D drawing, RAF loop, DOM & input handlers
├── package.json        # Declares `"type": "module"` and `npm test` script
├── assets/             # Subdirectories (backgrounds/, images/, sounds/, sprites/)
├── src/
│   ├── state.js        # createInitialState() canonical game state object
│   ├── game.js         # initializeGame, startGame, advanceFromCompletedLevel, pause/resume, menu
│   ├── player.js       # Stage dimensions (960x540), player/catcher sizing & horizontal clamping
│   ├── notes.js        # Collectible/hazard note configs, spawning, AABB collision & cleanup
│   ├── powerups.js     # Bonus, 5s Slow-Motion speed scaling/restoration, 1-use Shield & Mystery
│   ├── level1.js       # Level 1: Melody Garden sequence-catching logic
│   ├── level2.js       # Level 2: Neon Beat City 4-lane logic & wave spawning
│   ├── level3.js       # Level 3: Echo Forest pattern preview & memory input logic
│   ├── level4.js       # Level 4: Cosmic Rhythm Bezier curves, gravity shift & obstacles
│   ├── level5.js       # Level 5: The Final Symphony (Stages 1-4 + Final Boss Melody)
│   ├── difficulty.js   # Central EASY/NORMAL/HARD settings & SAFE_LIMITS progression clamping
│   ├── rhythm.js       # BPM configuration & beat phase calculations
│   ├── audio.js        # Web Audio music tracks, SFX triggers, volume buses & storage
│   ├── scoring.js      # Centralized score math, x1-x4 combos, accuracy, S-C ratings & high scores
│   ├── achievements.js # 13 achievement rules & storage persistence
│   ├── health.js       # Player health, mistake deduplication, Shield blocking & Game Over
│   ├── hud.js          # computeHudSnapshot() and diff-cached createHudPresenter()
│   ├── levels.js       # Level metadata, sequential unlock checks & progress save/reset
│   ├── effects.js      # Pooled particles/rings/popups, player/note animations & Reduced FX
│   └── screens.js      # Victory, Final Completion, Game Over & Pause ViewModels & controller
└── tests/
    └── game.test.js    # Automated Node test suites covering game modules and regressions
```

---

## 4. Development & Maintenance Notes

1. **Always Serve Over HTTP for Local Browser Runs:**
   Because [index.html](file:///c:/Users/Hp/Desktop/Note%20Catcher/index.html) loads `./game.js` with `type="module"`, opening `index.html` directly via `file://` is blocked by browser CORS rules. Serve the project root using a local HTTP server (such as `npx serve .` or `python -m http.server 8080`).
2. **Keep `src/` Free of Browser Globals:**
   Modules inside `src/` are tested directly in Node.js via `npm test`. Guard or abstract any `window` / `localStorage` access (as done in `resolveStorage`) and keep DOM / Canvas 2D APIs confined to [game.js](file:///c:/Users/Hp/Desktop/Note%20Catcher/game.js).
3. **Preserve Relative Asset & Module Paths:**
   All stylesheets, scripts, and ES module imports use root-relative `./` paths so the game works smoothly when hosted from either `/` or a repository subpath (such as GitHub Pages).
4. **Performance & DOM Efficiency:**
   - Visual effects reuse pre-allocated fixed pools in [src/effects.js](file:///c:/Users/Hp/Desktop/Note%20Catcher/src/effects.js) (`96` particles, `16` rings, `16` popups) to minimize garbage collection.
   - HUD elements use `createHudPresenter()` ([src/hud.js](file:///c:/Users/Hp/Desktop/Note%20Catcher/src/hud.js)) and dataset render keys in [game.js](file:///c:/Users/Hp/Desktop/Note%20Catcher/game.js) to skip unchanged DOM writes.
   - Canvas backing resolution updates only on initialization, `resize`, and `orientationchange` rather than every animation frame.
5. **Browser Audio & Storage Safety:**
   - `AudioContext` initialization and `resume()` run lazily inside user-interaction handlers (`ensureBrowserAudioReady`) to comply with browser autoplay policies.
   - All `localStorage` reads/writes are wrapped in `try/catch` blocks so private browsing modes or corrupted JSON fall back cleanly to defaults without crashing gameplay.
6. **Before Committing Code Changes:**
   - Run `node --check` across modified `.js` files and execute `npm test` to confirm all automated suites pass, then verify live rendering, controls, and Web Audio in a browser.
