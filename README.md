# NOTE CATCHER

- **Game ID:** `G0359`
- **Genre:** Rhythm
- **Platform:** HTML5 Canvas + JavaScript (ES Modules) + Web Audio API
- **Worlds:** 5 Playable Musical Levels

---

## Short Game Description

**NOTE CATCHER** is a colourful 2D HTML5 Canvas rhythm arcade game where players control a rhythmic Note Keeper and catcher basket to catch falling, lane-based, remembered, and curved cosmic musical notes across five unique musical worlds.

## Main Objective

Restore harmony across all five musical worlds by collecting the required notes accurately, avoiding hazards, building combos for bonus points and high ratings (`S` / `A` / `B` / `C`), unlocking achievements, and completing **The Final Symphony** without running out of health or time.

---

## The Five Musical Worlds

1. **Level 1 – Melody Garden**
   - Catch falling musical notes matching the highlighted target pitch sequence (`C`–`B`) in exact order across 3 rounds.
2. **Level 2 – Neon Beat City**
   - Switch quickly across four glowing vertical neon lanes to collect beat notes while dodging red hazards.
3. **Level 3 – Echo Forest**
   - Observe and memorize magical glowing pitch patterns during the preview phase, then repeat them in exact order using the note pads or keyboard shortcuts.
4. **Level 4 – Cosmic Rhythm**
   - Follow musical notes travelling along smooth cubic Bézier curves in outer space, adapt to temporary gravity reversals inside the gravity zone, and dodge moving asteroids and barriers.
5. **Level 5 – The Final Symphony**
   - Face the grand royal castle finale combining all four previous mechanics in a sequential 4-stage challenge followed by a 5-note **Final Boss Melody** to restore the music world.

---

## Collectible Note Types & Hazards

| Note Type | Appearance | Score / Effect |
| :--- | :--- | :--- |
| **Normal Note** | Glowing pitch/lane badge | **+10 points** (multiplied by active combo) |
| **Golden Note** | Golden diamond note | **+25 points** |
| **Bonus Note** | Orbiting golden star (`+50`) | **+50 bonus points** + golden particle burst |
| **Slow-Motion Note** | Cyan time-wave orb | **+10 points** + slows notes & obstacles for **5 seconds** without altering the level timer |
| **Shield Note** | Emerald shield emblem | **+10 points** + activates a **1-use protective shield** blocking an eligible mistake |
| **Mystery Note** | Spinning violet `?` crystal | Grants **one** random reward: **+30 Bonus Points**, **5s Slow-Motion**, or **Protective Shield** |
| **Red Hazard** | Crimson spiked hazard | Costs health/mistake `-5 pts` unless blocked by an active Shield |

---

## Game Controls

- **Desktop Keyboard:**
  - `ArrowLeft` / `ArrowRight` or `A` / `D` — Move horizontally (Levels 1, 4, 5) or switch between the 4 lanes (Level 2 & Final Stage 2)
  - `ArrowUp` / `ArrowDown` or `W` / `S` — Controlled vertical positioning inside Cosmic Rhythm (Level 4 & Final Stage 4)
  - `1`–`7` or `C`, `D`, `E`, `F`, `G`, `A`, `B` — Select memory pitches in Echo Forest (Level 3 & Final Stage 3)
  - `Escape` or `P` — Pause / Resume gameplay
- **Mouse / Touch (Desktop, Tablet & Mobile):**
  - On-screen `LEFT` / `RIGHT` touch buttons during active levels
  - Tappable Echo Forest pitch pads during memory stages
  - Full pointer/touch support for Level Selection, Difficulty Selector, Audio/Visual FX settings, and Pause/Result screens

---

## Difficulty Options

Select **EASY**, **NORMAL** (default), or **HARD** on the Main Menu or Level Selection screen:

- **EASY:** Slower note speed, extra time, longer spawn intervals, 5 starting health points, forgiving missed-note grace, and shorter target patterns.
- **NORMAL:** Balanced arcade speed, standard timers, 3 starting health points, and moderate pattern complexity.
- **HARD:** Faster notes, tighter timers, 2 starting health points, stricter mistake limits, and longer musical sequences.

*(Safe clamping ensures Hard mode remains fair and completable through skill.)*

---

## Scoring, Combos, Ratings & Progression

- **Combo Multiplier:** Consecutive required catches increase your combo multiplier up to **x4** (`5` notes = `x2`, `10` = `x3`, `20+` = `x4`).
- **Performance Ratings:** Completed levels award **S** (`>= 95%` accuracy), **A** (`85–94%`), **B** (`70–84%`), or **C** (`< 70%`) plus time/accuracy/combo/difficulty completion bonuses.
- **13 Unlockable Achievements:** Includes *First Note*, *Perfect Five*, *Combo Master*, *Bonus Hunter*, *Shield Master*, *Mystery Explorer*, world-clear badges, *Perfect Performance*, and *Hard Mode Hero*.
- **Save & Restore (`localStorage`):** Automatically saves unlocked levels, completed levels, per-level & overall best scores, selected difficulty, audio preferences, Reduced FX mode, and unlocked achievements. Includes safe Reset Progress confirmation in Level Selection.

---

## How to Run the Game

Because NOTE CATCHER uses standard ES Modules (`<script type="module">`), serve the root folder over HTTP instead of opening `index.html` via `file://`:

### Option 1: Using Node.js (Recommended)
```bash
npx serve .
```
Then open the printed `http://localhost:...` URL in your browser.

### Option 2: Using Python
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080`.

### Option 3: VS Code Live Server
Open the project folder in VS Code and click **Go Live** on `index.html`.

### Running Automated Tests
Requires **Node.js 18+** (uses built-in `node:test` and `node:assert`, zero external npm dependencies):
```bash
npm test
```

---

## Project Structure

```text
Note Catcher/
├── index.html          # Main HTML5 Canvas stage, HUD, Menus, Level Select & Result dialogs
├── style.css           # Responsive arcade styling, animations, & Reduced Motion rules
├── game.js             # Main browser bootstrap, Canvas renderer, input & animation loop
├── package.json        # Node ES module & `npm test` configuration
├── README.md           # Project documentation
├── .gitignore          # Git exclusion rules
├── src/
│   ├── state.js        # Canonical initial game state factory
│   ├── game.js         # Core game lifecycle, pause/resume & world transitions
│   ├── player.js       # Player & catcher geometry and movement physics
│   ├── notes.js        # Collectible/hazard note factory, collision & spawning rules
│   ├── powerups.js     # Bonus, Slow-Motion, Shield & Mystery note effects
│   ├── level1.js       # Level 1: Melody Garden (sequence catching)
│   ├── level2.js       # Level 2: Neon Beat City (4-lane arcade)
│   ├── level3.js       # Level 3: Echo Forest (memory pattern recall)
│   ├── level4.js       # Level 4: Cosmic Rhythm (cubic Bezier curves, gravity shift, obstacles)
│   ├── level5.js       # Level 5: The Final Symphony (4 combined stages + Final Boss Melody)
│   ├── difficulty.js   # Central Easy/Normal/Hard configuration & safe progressive scaling
│   ├── rhythm.js       # BPM rhythm tracker & audio clock synchronization
│   ├── audio.js        # Web Audio API music synthesizer, SFX & persistent audio settings
│   ├── scoring.js      # Centralized scoring, combo multipliers, S-C ratings & high scores
│   ├── achievements.js # 13 unlockable achievements & persistence
│   ├── health.js       # Player health, mistake tracking, shield blocking & restoration
│   ├── hud.js          # Cached HUD snapshot & DOM presenter
│   ├── levels.js       # Level cards metadata, sequential unlock progression & save/load
│   ├── effects.js      # Pooled particle bursts, shockwaves, floating popups & Reduced FX
│   └── screens.js      # Victory, Final Completion, Game Over & Pause screen controllers
└── tests/
    └── game.test.js    # Complete automated test suite (Node built-in test runner)
```

---

## Technologies Used

- **HTML5 Canvas 2D API** — All backgrounds, glowing stars, cosmic paths, player character, catcher basket, notes, obstacles, and particle bursts rendered procedurally at 60 FPS with `devicePixelRatio` scaling.
- **Vanilla JavaScript (ES2022+ Modules)** — Zero external runtime dependencies.
- **CSS3 Grid, Flexbox & Keyframe Animations** — Responsive desktop/tablet/mobile interface with `prefers-reduced-motion` and in-game `Reduced FX` accessibility support.
- **Web Audio API** — Original procedural synthesized background music tracks and sound effects per level, handling browser autoplay restrictions safely.
- **Browser `localStorage`** — Client-side persistence for campaign unlocks, high scores, and player preferences.
- **Node.js `node:test`** — Automated unit, integration, and end-to-end regression testing.

---

## Credits & Asset Acknowledgements

- **Game Design & Code:** Developed as the 20-phase **NOTE CATCHER (G0359)** project.
- **Visuals & Sound:** All 2D artwork, stage backgrounds, note sprites, particle effects, background melodies, and sound effects are 100% original procedural Canvas drawings and Web Audio API synthesizers created inside the codebase—no copyrighted commercial audio or external asset packs are used.

---

## Project Documentation Suite

For deeper technical guides, player references, and repository maintenance templates, explore the documentation files included in this repository:

- [Project Overview](./docs/PROJECT_OVERVIEW.md) — High-level vision, architecture principles, and system interactions.
- [Game Controls Guide](./docs/CONTROLS_GUIDE.md) — Complete keyboard, mouse, and mobile/touch control reference.
- [Level Descriptions](./docs/LEVEL_DESCRIPTIONS.md) — Detailed mechanics, rounds, stages, and goals for all 5 musical worlds.
- [Game Features](./docs/GAME_FEATURES.md) — Note types, difficulty scaling, scoring, combos, ratings, achievements, audio, and VFX.
- [Folder Structure Guide](./docs/FOLDER_STRUCTURE.md) — Breakdown of every directory and `src/` module in the repository.
- [Testing Checklist](./docs/TESTING_CHECKLIST.md) — Automated and manual QA checklist across desktop, tablet, and mobile.
- [Development Notes](./docs/DEVELOPMENT_NOTES.md) — Architectural notes, state isolation rules, and bug-fix lessons learned.
- [GitHub Publishing Guide](./docs/GITHUB_PUBLISHING_GUIDE.md) — Step-by-step GitHub Desktop and GitHub Pages publishing instructions.
- [Version History](./CHANGELOG.md) — Milestone history across the 20-phase development roadmap.
- [Credits & Asset Info](./CREDITS.md) — Procedural visuals, Web Audio synthesis, and asset licensing notes.
- [Documentation Summary](./docs/DOCUMENTATION_SUMMARY.md) — Complete inventory of project docs and review index.
- [Bug Report Template](./.github/ISSUE_TEMPLATE/bug_report.md) — Standardized issue template for reporting bugs cleanly.
