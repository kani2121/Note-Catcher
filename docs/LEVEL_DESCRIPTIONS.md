# Level Descriptions — NOTE CATCHER (G0359)

NOTE CATCHER features **five progressive musical worlds**, unlocked sequentially as each world is completed (`Level 1 → Level 2 → Level 3 → Level 4 → Level 5`).

---

## Level 1 — Melody Garden
- **Theme:** Bright emerald meadow, blooming flowers, glowing sunbeams, and floating pitch notes.
- **Core Mechanic:** **Sequence Catching** — Catch falling notes matching the highlighted target sequence (`C`–`B`) in exact order.
- **Structure:** 3 Rounds (`90s` base timer, `92 BPM`, required score threshold `100` to clear).
  - Round 1: 3-note base sequence, `155` base note speed, `+30` round bonus.
  - Round 2: 4-note base sequence, `190` base note speed, `+50` round bonus.
  - Round 3: 5-note base sequence, `225` base note speed, `+75` round bonus.
- **Mistake Rules:** Catching a Red Hazard or wrong out-of-order pitch resets your current sequence progress and triggers a mistake (unless blocked by an active Shield). Missing the currently required target pitch also counts toward misses.

---

## Level 2 — Neon Beat City
- **Theme:** Midnight cyberpunk skyline, glowing cyan/magenta/violet/gold vertical lanes, and beat-reactive borders.
- **Core Mechanic:** **Four-Lane Switching** — Snap between 4 distinct lanes (`LANE 1`–`LANE 4`) to intercept falling notes and evade hazards.
- **Structure:** 3 Rounds (`90s` base timer, `128 BPM`, required score threshold `120` to clear).
  - Round 1: Collect `6` base lane notes (`180` speed, single lane spawns, `+40` bonus).
  - Round 2: Collect `8` base lane notes (`225` speed, multi-lane wave spawns begin, `+65` bonus).
  - Round 3: Collect `10` base lane notes (`270` speed, higher multi-lane pressure, `+100` bonus).

---

## Level 3 — Echo Forest
- **Theme:** Enchanted forest clearing, ancient ruins, drifting fireflies, and luminous pitch pads.
- **Core Mechanic:** **Memory Pattern Recall** — Watch and listen as the forest illuminates a sequence of pitches, then repeat the pattern from memory once the preview ends.
- **Structure:** 3 Rounds (`90s` base timer, `84 BPM`).
  - Round 1: 3-note base sequence, `0.9s` step preview, `15` pts/note, `+40` bonus.
  - Round 2: 4-note base sequence, `0.7s` step preview, `20` pts/note, `+65` bonus.
  - Round 3: 5-note base sequence, `0.55s` step preview, `25` pts/note, `+100` bonus.
- **Mistake Rules:** Pure memory challenge — Shield protection does not bypass memory mistakes (`bypassShield: true`), and round health restoration is disabled in Level 3.

---

## Level 4 — Cosmic Rhythm
- **Theme:** Deep-space midnight sky, parallax twinkling stars, nebulae, drifting ringed planets, galaxies, and shooting meteors.
- **Core Mechanic:** **Cubic Bézier Paths, Gravity Shifts & Moving Obstacles** — Follow left-to-right and right-to-left curved paths across space while navigating moving barriers, asteroids, and energy orbs.
- **Structure:** 3 Rounds (`95s` base timer, `108 BPM`, required score threshold `150` to clear).
  - Round 1 (*Orbital Introduction*): `6` base notes, slower curve speed (`0.22`), vertical barrier obstacle, gravity steady.
  - Round 2 (*Gravity Distortion*): `8` base notes, `0.27` curve speed, adds horizontal asteroid, enables timed gravity warnings (`1.2s`) and `4.0s` gravity reversals inside the distortion zone (`y: 150..390`).
  - Round 3 (*Cosmic Storm*): `10` base notes, `0.32` curve speed, dual vertical barriers + horizontal asteroid + gravity shifts.

---

## Level 5 — The Final Symphony
- **Theme:** Grand royal musical castle hall with animated chandeliers, golden light beams, sparkles, and firework victory bursts.
- **Core Mechanic:** **Multi-Stage Finale** (`150s` base timer, `120 BPM`) beginning from a dedicated introduction screen (`START PERFORMANCE`):
  1. **Stage 1 – Melody Recognition** (4-note base sequence, `+50` bonus)
  2. **Stage 2 – Neon Lane Performance** (`6` base 4-lane catches, `+70` bonus)
  3. **Stage 3 – Echo Memory Performance** (4-note base pattern recall, `+80` bonus)
  4. **Stage 4 – Cosmic Final Performance** (`6` base curved-path catches with gravity shifts & barriers, `+100` bonus)
  5. **Stage 5 – Final Boss Melody** (5-note golden sequence, `+150` completion bonus)
- **Completion:** Restores the music world and opens the dedicated **Final Game Completion Screen** (`THE MUSIC WORLD IS RESTORED!`).
