# Game Features — NOTE CATCHER (G0359)

---

## 1. Five Collectible Note Types & Hazards
1. **Normal Note (`+10` pts):** Standard pitch/lane collectible scaled by your active combo multiplier.
2. **Golden Note (`+25` pts):** Higher-value diamond note appearing in action rounds and the Final Boss Melody.
3. **Bonus Note (`+50` pts):** Orbiting golden star triggering a star burst, shockwave ring, and floating `+50 BONUS!` popup without duplicate awards.
4. **Slow-Motion Note (`+10` pts + `5s` Slow-Mo):** Slows falling/curved notes and cosmic obstacles (`0.5x` factor) while preserving original base speeds for accurate restoration—and without slowing down the level countdown timer.
5. **Shield Note (`+10` pts + 1-Use Shield):** Wraps the player in a glowing emerald barrier that blocks one eligible mistake (hazard, obstacle, or wrong-catch penalty) without stacking unlimited shields.
6. **Mystery Note:** Spinning violet `?` crystal granting **exactly one** random outcome on collection:
   - `+30` Bonus Points (`bonus-30`)
   - `5s` Slow-Motion (`slow-motion`)
   - Protective Shield (`shield`)
7. **Red Hazard (`-5` pts + 1 Mistake):** Crimson spiked note to avoid unless shielded.

---

## 2. Three Difficulty Modes (`src/difficulty.js`)
Centralized configuration adjusts note speeds, spawn intervals, timer scaling, starting health, mistake limits, pattern lengths, preview times, and gravity cooldowns within safe bounds (`SAFE_LIMITS`):

- **EASY:** `0.8x` note speed, `1.25x` level time, `1.22x` spawn interval, `5` starting health, forgiving missed-note grace (`2` misses per HP lost), shorter patterns (`-1`).
- **NORMAL (Default):** `1.0x` balanced multipliers, `3` starting health, standard limits (`5` mistakes).
- **HARD:** `1.24x` note speed, `0.85x` level time, `0.82x` spawn interval, `2` starting health, stricter mistake cap (`4`), longer sequences (`+1`), faster obstacles.

---

## 3. Scoring, Combos, Ratings & Achievements (`src/scoring.js`, `src/achievements.js`)
- **Combo Multipliers:** Streak thresholds award `x1` (`0–4`), `x2` (`5–9`), `x3` (`10–19`), and `x4` (`20+` max cap) on base collectible points.
- **Accuracy:** Computed as `(Successful / Total Required Actions) × 100`.
- **Performance Ratings:** Completed levels earn **S** (`>= 95%`), **A** (`85–94%`), **B** (`70–84%`), or **C** (`< 70%`) plus end-of-level rewards factoring remaining time, accuracy, best combo, and difficulty multiplier (`0.85x` Easy / `1.0x` Normal / `1.25x` Hard).
- **13 Unlockable Achievements:**
  1. `FIRST_NOTE` (*First Note*)
  2. `PERFECT_FIVE` (*Perfect Five* — 5 consecutive notes)
  3. `COMBO_MASTER` (*Combo Master* — 20 combo)
  4. `BONUS_HUNTER` (*Bonus Hunter* — 10 Bonus notes)
  5. `SHIELD_MASTER` (*Shield Master* — block 1 mistake with Shield)
  6. `MYSTERY_EXPLORER` (*Mystery Explorer* — 5 Mystery notes)
  7. `MELODY_MASTER` (*Melody Master* — clear Level 1)
  8. `NEON_CHAMPION` (*Neon Champion* — clear Level 2)
  9. `ECHO_EXPERT` (*Echo Expert* — clear Level 3)
  10. `COSMIC_EXPLORER` (*Cosmic Explorer* — clear Level 4)
  11. `FINAL_SYMPHONY` (*Final Symphony* — clear Level 5)
  12. `PERFECT_PERFORMANCE` (*Perfect Performance* — clear any level with 100% accuracy)
  13. `HARD_MODE_HERO` (*Hard Mode Hero* — clear any level on Hard difficulty)

---

## 4. Health, HUD, Audio, VFX & Screens
- **Health & Mistake System (`src/health.js`):** Heart display (`♥`), low-health warnings at `1 HP`, duplicate-event guard (`lastMistakeEventKey`), and optional per-round 1 HP restoration (disabled in Level 3 and Hard mode).
- **Audio & Rhythm Engine (`src/audio.js`, `src/rhythm.js`):** 5 synthesized level soundtracks (`92`, `128`, `84`, `108`, `120 BPM`), 20+ distinct SFX cues, beat-pulse indicator, independent Music/SFX volume sliders, mute toggles, and autoplay safety.
- **Pooled Animations & Accessibility (`src/effects.js`):** Pre-allocated object pools (`96` particles, `16` shockwave rings, `16` popups), player squash/stretch/shake/celebrate transforms, world-specific background effects, and persistent **Reduced FX** mode + OS `prefers-reduced-motion` support.
- **Professional Screens (`src/screens.js`):** Unified HUD, Level Selection & Preview screen with safe progress reset, Victory Screen, Grand Final Completion Screen, Game Over Screen, and Pause Overlay with Restart Confirmation.
