# About NOTE CATCHER (G0359)

---

## 1. Introduction

- **Game Title:** NOTE CATCHER
- **Game ID:** `G0359`
- **Genre:** 2D Rhythm Arcade
- **Format:** Browser-based HTML5 Canvas game

**NOTE CATCHER (G0359)** is an interactive rhythm arcade game built to run directly in modern web browsers across desktop, laptop, tablet, and mobile devices without requiring external downloads or plugins.

---

## 2. Purpose & Rhythm-Game Concept

The goal of **NOTE CATCHER** is to restore harmony across a magical musical universe by guiding the **Note Keeper** and catcher basket through **five unique musical worlds**. Each world combines colourful Canvas visuals, level-specific synthesized music (`84–128 BPM`), and a distinct rhythm-arcade challenge:

1. **Level 1 – Melody Garden:** Catch falling notes matching a target pitch sequence (`C`–`B`) in order.
2. **Level 2 – Neon Beat City:** Switch across four glowing vertical neon lanes to catch beat notes and avoid red hazards.
3. **Level 3 – Echo Forest:** Watch and listen to glowing musical patterns, then repeat them accurately from memory.
4. **Level 4 – Cosmic Rhythm:** Follow curved Bézier note paths in outer space while adapting to gravity reversals and moving obstacles.
5. **Level 5 – The Final Symphony:** Complete a multi-stage finale uniting all four earlier mechanics, followed by a 5-note **Final Boss Melody** to restore the music world.

---

## 3. Intended Audience

- **Casual & Arcade Players:** Players who enjoy accessible, colourful reflex and memory games that can be learned in seconds.
- **Beginners & Young Learners:** **Easy Mode** offers slower note speeds, extra time, `5` starting health points, and forgiving mistake grace.
- **Experienced Rhythm Players:** **Normal** and **Hard** modes introduce faster speeds, tighter timers, stricter mistake limits, and high-score/rating challenges (`S / A / B / C`) plus 13 achievements.
- **Desktop & Mobile Users:** Playable with keyboard controls (`Arrow` keys, `A`/`D`, `W`/`S`, keys `1–7` / `C–B`, `Esc`/`P`), mouse clicks, or on-screen touch buttons and note pads.

---

## 4. Basic Gameplay

1. **Choose a World & Difficulty:** Start from **Level 1** (or pick any unlocked level in **Level Select**) and choose **EASY**, **NORMAL**, or **HARD**.
2. **Collect Target Notes & Power-Ups:**
   - **Normal Notes (`+10` base points)** and **Golden Notes (`+25`)** build consecutive combos up to a **`x4`** multiplier.
   - Special notes add variety and strategy: **Bonus Notes (`+50`)**, **Slow-Motion Notes** (`5s` speed slowdown without altering the level timer), **Shield Notes** (block 1 eligible mistake), and **Mystery Notes** (`+30` bonus, `5s` Slow-Motion, or Shield).
3. **Avoid Mistakes:** Watch out for **Red Hazards**, out-of-order pitches, missed required notes, and cosmic obstacles—running out of health or time triggers **Game Over** (`Retry` restarts the current level without erasing saved records).
4. **Complete Levels & Save Progress:** Clearing a level awards an **S/A/B/C** rating, unlocks the next world, and saves high scores, unlocked levels, achievements, and audio/Reduced FX preferences in browser `localStorage`.

---

## 5. Technologies Used

- **HTML5 (`index.html`):** Page structure, HUD bar, menus, dialogs, touch controls, and `<canvas>` stage (`960×540`).
- **CSS3 (`style.css`):** Responsive desktop/tablet/mobile layouts, keyframe animations, focus indicators, and reduced-motion accessibility styling.
- **Vanilla JavaScript – ES Modules (`game.js`, `src/*.js`):** Modular game logic and rendering with zero external runtime dependencies.
- **HTML5 Canvas 2D API:** Procedural drawing for all backgrounds, characters, notes, obstacles, shockwave rings, and pooled particle effects.
- **Web Audio API (`src/audio.js`, `src/rhythm.js`):** Procedural synthesized music tracks and 20+ sound effects with BPM beat synchronization and volume controls.
- **Browser `localStorage`:** Client-side persistence for campaign unlocks, high scores, achievements, difficulty, and audio/visual preferences.
- **Node.js Built-In Test Runner (`tests/game.test.js`):** Automated unit and integration tests using `node:test` and `node:assert`.
