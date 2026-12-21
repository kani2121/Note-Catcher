# Implemented Features — NOTE CATCHER (G0359)

A complete overview of the actual implemented features in **NOTE CATCHER (G0359)**, verified directly against the current codebase.

---

## 1. Core Gameplay & Five Musical Worlds

- **Main Menu & Navigation:** Launch directly into an animated start screen with world selector chips, difficulty cards, **PLAY**, **LEVEL SELECT**, **INSTRUCTIONS** (including a live controls & note guide), **SOUND ON/OFF**, and **AUDIO SETTINGS**.
- **Five Progressive Levels (`src/level1.js` – `src/level5.js`):**
  - **Level 1 – Melody Garden:** Sequence catching (`C`–`B` target pitches) across 3 rounds.
  - **Level 2 – Neon Beat City:** Four vertical lanes (`LANE 1`–`LANE 4`) with smooth lane switching and multi-lane waves.
  - **Level 3 – Echo Forest:** Memory pattern preview & recall via colour-coded Note Pads or keyboard shortcuts (`C–B` / `1–7`).
  - **Level 4 – Cosmic Rhythm:** Cubic Bézier curved note paths (`left-to-right` and `right-to-left`), 2D movement, timed Gravity-Shift zones, and moving cosmic obstacles.
  - **Level 5 – The Final Symphony:** Story introduction (`START PERFORMANCE`), 4 combined stages echoing Levels 1–4, plus a 5-note **Final Boss Melody** finale.

---

## 2. Collectible Note Types & Hazards (`src/notes.js`, `src/powerups.js`)

| Note Type | Points / Gameplay Effect | Implemented Behavior |
| :--- | :--- | :--- |
| **Normal Note** | `+10` base points | Scaled by active combo multiplier (`x1`–`x4`). Spawn weight `0.70` in special collectible table. |
| **Golden Note** | `+25` base points | High-value golden diamond collectible; featured heavily in Level 5's Final Boss Melody. |
| **Bonus Note** | `+50` bonus points | Orbiting golden star triggering star burst particles, shockwave ring, and `+50 BONUS!` popup without duplicate awards. Spawn weight `0.08`. |
| **Slow-Motion Note** | `+10` pts + `5s` Slow-Mo | Cyan orb that halves movement speed (`0.5x` factor) of eligible notes & obstacles while preserving original `baseSpeed` for exact restoration, without slowing the level countdown timer. Spawn weight `0.09`. |
| **Shield Note** | `+10` pts + 1-Use Shield | Emerald shield granting a glowing protective barrier around the Note Keeper; absorbs 1 eligible mistake without stacking multiple shields. Spawn weight `0.08`. |
| **Mystery Note** | 1 random outcome (`?`) | Spinning violet crystal granting **exactly one** of: **+30 Bonus Points**, **5s Slow-Motion**, or **Protective Shield**. Spawn weight `0.05`. |
| **Red Hazard** | `-5` pts + 1 Mistake | Crimson hazard note to avoid; resets combos (and sequence progress in sequence stages) unless blocked by an active Shield. |

---

## 3. Difficulty System (`src/difficulty.js`)

Three selectable modes available on both the Main Menu and Level Selection screen (`NORMAL` default), persisted across sessions:

- **EASY:** `0.8x` note speed, `1.22x` spawn interval, `1.25x` level timer, `5` starting health points, forgiving missed-note grace (`2` misses per HP lost), shorter target sequences (`-1`), slower obstacles (`0.8x`), and longer Echo previews (`1.25x`).
- **NORMAL:** Balanced `1.0x` multipliers, `3` starting health points, and `5` mistake limit.
- **HARD:** `1.24x` note speed, `0.82x` spawn interval, `0.85x` level timer, `2` starting health points, strict `4` mistake cap (`5` in Level 5), longer target sequences (`+1`), faster obstacles (`1.22x`), and round health restoration disabled.
- **Safety Clamping & Progressive Ramping:** Every round/stage ramps challenge gradually while clamping speeds, intervals, previews, and gravity cooldowns inside `SAFE_LIMITS`.

---

## 4. Scoring, Combos, Ratings, Rewards & High Scores (`src/scoring.js`, `src/achievements.js`)

- **Combo System:** Consecutive required catches grow your streak and apply bounded multipliers (`x1` for `0–4`, `x2` for `5+`, `x3` for `10+`, `x4` max for `20+`). Applicable mistakes reset current streak without erasing `highestCombo`.
- **Accuracy Calculation:** Live percentage calculated from successful required actions vs. total required actions (`calculateRequiredAccuracy`).
- **Performance Ratings (`S / A / B / C`):** Awarded upon level completion (`S >= 95%`, `A >= 85%`, `B >= 70%`, `C < 70%`); never awarded to failed runs.
- **Completion Rewards:** Calculated once per completion (`completionRewardAwarded` guard) using base completion bonus, remaining time, accuracy, best combo, and difficulty multiplier (`0.85x` Easy / `1.0x` Normal / `1.25x` Hard).
- **High Scores (`localStorage`):** Tracks `overallBest`, `byLevel` (`1`–`5`), `byDifficulty` (`easy`/`normal`/`hard`), `highestCombo`, and `bestAccuracy`.
- **13 Unlockable Achievements:** *First Note*, *Perfect Five*, *Combo Master*, *Bonus Hunter*, *Shield Master*, *Mystery Explorer*, *Melody Master*, *Neon Champion*, *Echo Expert*, *Cosmic Explorer*, *Final Symphony*, *Perfect Performance*, and *Hard Mode Hero*, displayed via live achievement toasts and completion chips.

---

## 5. Health & Mistake Management (`src/health.js`)

- **Visual Heart Indicator:** Displays filled/empty hearts (`♥`/`♡`) plus numeric ratio (e.g., `♥♥♥ 3/3`) and triggers a **LOW HEALTH** warning at `1 HP`.
- **Mistake Tracking & Duplicate Guard:** Tracks total/round/level mistakes, missed notes, incorrect actions, and shield-protected mistakes, ignoring duplicate `eventId` triggers.
- **Shield & Restoration Integration:** Active Shields block eligible mistakes cleanly without dropping HP; non-Hard, non-Level-3 rounds can restore `1 HP` once per round transition up to `maxHealth`.

---

## 6. Sound & Rhythm System (`src/audio.js`, `src/rhythm.js`)

- **Central Web Audio Manager:** Synthesizes all music and sound effects using the Web Audio API with zero external audio dependencies and safe fallback when audio is disabled or unsupported.
- **Level-Specific Music & BPMs:** 5 original tracks tuned to each world (`92 BPM` Melody Garden, `128 BPM` Neon Beat City, `84 BPM` Echo Forest, `108 BPM` Cosmic Rhythm + ambient synth pad, `120 BPM` Final Symphony).
- **20+ Sound Effects:** Distinct short audio cues for UI clicks, game start, pitched/normal catches, golden/bonus, slow-motion, shield activation/block, mystery, wrong/missed notes, obstacle hits, gravity warnings, round/level completion, high scores, achievements, health warnings/restores, pause/resume, and failure.
- **Controls & Persistence:** Music ON/OFF, SFX ON/OFF, independent Music & SFX volume sliders (`0%`–`100%`), beat-indicator BPM badge in the HUD, browser autoplay unlock on first user interaction, and `localStorage` settings persistence.

---

## 7. Animations & Visual Effects (`src/effects.js`, `game.js`, `style.css`)

- **Fixed-Size Object Pools:** Pre-allocated pools of **96 particles** (`circle`, `star`, `spark`), **16 shockwave rings**, and **16 floating text popups** eliminate per-frame garbage collection overhead.
- **Player & Note Animations:** Smooth idle breathing, walk stride/tilt, squash-and-stretch on catch, damage shake/flash, shield barrier pulse, victory celebration bounce, and distinct glows/sparkles/halos across all collectible note types.
- **World-Specific Visuals & Transitions:** Ambient sunlit glow (Level 1), beat-reactive lane flashes (Level 2), drifting fireflies & preview border glow (Level 3), parallax starfield & gravity distortion aura (Level 4), stage spotlights & victory fireworks (Level 5), plus non-overlapping world/stage title fade transitions.
- **Reduced FX Accessibility Mode:** Toggleable **`REDUCED FX: OFF / ON`** in both Audio Settings and Pause menus (honoring OS `prefers-reduced-motion: reduce`), scaling down particles, shadow blurs, shakes, and CSS transition durations.

---

## 8. Professional HUD (`src/hud.js`)

- **Diff-Cached Presentation Layer:** `createHudPresenter` tracks prior values and dataset render keys so DOM nodes only update when values actually change.
- **Organized Sections:**
  - **Top HUD Bar:** Level number & name, Difficulty badge, Health, Round, Score, Combo & multiplier, Best Score, Accuracy, formatted `MM:SS` Timer (with low-time warning under `15s`), Status, and Pause button.
  - **Active Objective Banner:** World tag, Round/Stage counter, BPM badge, Combo, Mistakes/Missed counters, active Shield/Low-Health pills, active Slow-Motion countdown bar, progress bar, and level-specific panels (Sequence pills, 4-Lane pills, Memory slots, Cosmic gravity indicator, or Final Symphony overall stage progress).

---

## 9. Level Selection & Save/Restore System (`src/levels.js`)

- **Five Level Cards & Live Preview:** Displays unique themed cards with level number, unlock/cleared status, difficulty label, best score, campaign summary bar, and a preview panel showing mechanic and unlock requirements.
- **Safe Sequential Unlocking:** Selecting a locked card shows its requirement without launching gameplay; completing Level `N` immediately unlocks Level `N + 1`.
- **Save, Restore & Reset:** Persists campaign progress, best scores, difficulty, achievements, audio settings, and Reduced FX mode in `localStorage` with corrupted-storage recovery and a two-step **Reset Progress** confirmation.

---

## 10. Victory, Final Completion, Game Over & Pause Screens (`src/screens.js`, `index.html`)

- **Pause Overlay:** Triggered via `Escape`, `P`, or HUD/banner **PAUSE** buttons; freezes timers, notes, and gameplay inputs while preserving exact state, offering **RESUME**, confirmation-guarded **RESTART LEVEL** (`CONFIRM RESTART` / `CANCEL`), in-game Audio/Visual FX settings, **LEVEL SELECTION**, and **MAIN MENU**.
- **Victory Screen (Levels 1–4):** Displays rating (`S/A/B/C`), stars, Final Score, Best Score, Base/Bonus breakdown, Reward Bonus, Best Combo, Accuracy, Mistakes, Time Left, Achievements Unlocked, unlock-checked **NEXT LEVEL**, **REPLAY LEVEL**, **LEVEL SELECTION**, and **MAIN MENU**.
- **Final Game Completion Screen (Level 5):** Celebratory **`THE MUSIC WORLD IS RESTORED!`** screen showing Final Score, Best Score, Levels Cleared (`5 / 5`), Base/Bonus breakdown, Notes Collected, Accuracy, Mistakes, Best Combo, Earned Achievements, **REPLAY FINAL**, **LEVEL SELECTION**, and **MAIN MENU**.
- **Game Over Screen:** Shows failure reason, Final Score, Best Score, Accuracy, Best Combo, Mistakes, Stages Done (in Level 5), **RETRY LEVEL**, **LEVEL SELECTION**, and **MAIN MENU** without falsely unlocking the next level.
