# Musical Worlds & Level Guide — NOTE CATCHER

A beginner-friendly guide to all **five playable levels** in **NOTE CATCHER (G0359)**, covering each level's visual environment, gameplay mechanics, round progression, and winning/losing challenges.

---

## How Level Unlocking Works

- **Level 1 (*Melody Garden*)** is unlocked from the start.
- Completing each level unlocks the next one in order:
  `Level 1 → Level 2 → Level 3 → Level 4 → Level 5`
- Your difficulty mode (**Easy**, **Normal**, or **Hard**) scales speeds, timers, mistake limits, pattern lengths, and obstacle speeds across every world.

---

## Level 1 — Melody Garden

### Environment
- Bright daytime blue sky fading into sunlit lime-green meadow hills, a glowing sun halo, drifting clouds, swaying musical trees, grassy ground, blooming flowers, and floating musical notes (`♪ ♫ ♩ ♬`).
- Cheerful, calm synthesized garden background music (**92 BPM**).

### Gameplay Mechanics
- **Sequence Catching:** A target sequence of musical pitches (`C`, `D`, `E`, `F`, `G`, `A`, `B`) is shown in the HUD, with the next required note highlighted on screen.
- Move the Note Keeper left and right along the ground to catch the matching pitch in **exact order**.
- Special power-up notes (**Bonus**, **Slow-Motion**, **Shield**, **Mystery**) can also appear alongside sequence and distractor notes.

### Challenges & Progression
- **Rounds:** 3 rounds (`90s` base timer, `100` required score to clear).
  - **Round 1:** 3-note base sequence, slower falling speed (`155`), lower distractor chance (`0.25`), `+30` round bonus.
  - **Round 2:** 4-note base sequence, moderate speed (`190`), `0.40` distractor chance, `+50` round bonus.
  - **Round 3:** 5-note base sequence, faster speed (`225`), `0.55` distractor chance, `+75` round bonus.
- **Mistakes:** Catching a wrong pitch or a red hazard resets your current sequence progress to step 1 and costs health (unless blocked by an active Shield). Missing the currently needed target pitch counts toward missed notes.

---

## Level 2 — Neon Beat City

### Environment
- Midnight dark skyline silhouettes (`CITY_BUILDINGS`) with blinking neon windows, twinkling night stars, glowing vertical lane rails, illuminated neon floor pads labeled **LANE 1** through **LANE 4**, and a multi-colour horizon line.
- Energetic electronic arcade soundtrack (**128 BPM**) with beat-synchronized screen edge flashes and lane activation pulses when switching lanes.

### Gameplay Mechanics
- **Four-Lane Switching:** Instead of free horizontal walking, the Note Keeper glides smoothly between **4 fixed vertical lanes**:
  - **Lane 1** (Pink), **Lane 2** (Cyan), **Lane 3** (Violet), **Lane 4** (Gold).
- Switch lanes left/right using `ArrowLeft`/`ArrowRight`, `A`/`D`, or the `◀ LEFT` / `RIGHT ▶` touch buttons to intercept falling notes in the matching lane.

### Challenges & Progression
- **Rounds:** 3 rounds (`90s` base timer, `120` required score to clear).
  - **Round 1:** Collect `6` base lane notes (`180` speed, single-note waves, `+40` bonus).
  - **Round 2:** Collect `8` base lane notes (`225` speed, multi-lane waves begin where hazards can drop alongside collectible notes, `+65` bonus).
  - **Round 3:** Collect `10` base lane notes (`270` speed, `0.50` multi-spawn chance, higher red hazard frequency, `+100` bonus).

---

## Level 3 — Echo Forest

### Environment
- Deep dark-green enchanted forest sky lit by glowing emerald, violet, and blue auras, bioluminescent pine tree silhouettes, swaying glowing plants, mossy ground, and 24 drifting fireflies.
- In the center of the clearing sits the glowing **Echo Crystal** ring, which illuminates each pitch during previews and switches to **`Your Turn!`** during input.
- Soft, mysterious woodland music (**84 BPM**).

### Gameplay Mechanics
- **Memory Pattern Recall:** Each round has two phases:
  1. **Preview Phase:** The Echo Crystal highlights and plays each pitch in the pattern one by one while the pads stay locked.
  2. **Input Phase:** Repeat the exact pitch pattern from memory by tapping the colour-coded **Note Pads** (`C ♪`–`B ♪`) or pressing keys `C–B` / `1–7`.

### Challenges & Progression
- **Rounds:** 3 rounds (`90s` base timer).
  - **Round 1:** 3-note base sequence, `0.9s` per step preview, `15` pts/note, `+40` round bonus.
  - **Round 2:** 4-note base sequence, `0.7s` per step preview, `20` pts/note, `+65` round bonus.
  - **Round 3:** 5-note base sequence, `0.55s` per step preview, `25` pts/note, `+100` round bonus.
- **Mistakes:** Selecting a wrong pitch resets your current round attempt back to step 1 and reduces health. Shield protection and round-clear health restoration do not apply in Level 3.

---

## Level 4 — Cosmic Rhythm

### Environment
- Deep outer-space midnight sky featuring purple/blue/violet nebula clouds, rotating distant spiral galaxies, parallax twinkling stars, slow-moving glowing planets (one with a cyan ring), decorative shooting meteors, 4 dashed **cubic Bézier curved paths** (*Nebula Wave West/East* & *Orbit Arc Alpha/Beta*), and a highlighted horizontal **Gravity-Shift Zone** (`y: 150–390`).
- Expansive cosmic music (**108 BPM**) plus a low-volume ambient space synth pad.

### Gameplay Mechanics
- **Curved-Path Movement & 2D Dodging:** Notes travel smoothly along curved left-to-right and right-to-left Bézier paths instead of falling straight down.
- Move **both horizontally** (`ArrowLeft`/`Right` or `A`/`D`) and **vertically** (`ArrowUp`/`Down` or `W`/`S`) within controlled bounds near the bottom to catch notes and dodge moving obstacles.
- **Gravity Shift Mechanic:** In Rounds 2 and 3, a **`⚡ GRAVITY SHIFT WARNING`** flashes (`1.2s`) before gravity reverses (`↑ GRAVITY SHIFT ZONE ↑`) for `4.0s`, smoothly reversing eligible notes inside the zone before stabilizing.

### Challenges & Progression
- **Rounds:** 3 rounds (`95s` base timer, `150` required score to clear).
  - **Round 1 (*Orbital Introduction*):** `6` base notes, curve speed `0.22`, gravity steady, 1 moving vertical cosmic barrier (`+50` bonus).
  - **Round 2 (*Gravity Distortion*):** `8` base notes, curve speed `0.27`, gravity shifts active, adds a horizontal moving asteroid (`+75` bonus).
  - **Round 3 (*Cosmic Storm*):** `10` base notes, curve speed `0.32`, gravity shifts active, 2 vertical energy/barrier obstacles + horizontal asteroid (`+120` bonus).
- **Obstacle Collisions:** Hitting a barrier/asteroid deducts health and triggers `1.2s` brief invulnerability (unless blocked by a Shield).

---

## Level 5 — The Final Symphony

### Environment
- Grand royal purple-and-gold musical castle hall with 5 towering golden-spired castle towers, animated swaying ceiling chandeliers, golden spotlight beams, rising royal sparkles, a glowing purple-gold stage floor, and dynamic stage guides (4 neon lanes in Stage 2, Echo Crystal in Stage 3, cosmic paths & gravity zone in Stage 4).
- Celebratory golden particle fireworks erupt continuously upon final victory.
- Orchestral-inspired royal soundtrack (**120 BPM**).

### Gameplay Mechanics & Five-Part Challenge
Before starting, Level 5 opens a story introduction screen showing objectives, max mistakes, and a **`02:30`** (`150s`) overall timer—press **`START PERFORMANCE`** to begin **4 sequential stages + the Final Boss Melody**:

1. **Stage 1 – Melody Recognition:** Catch a 4-note base sequence in exact order (`+50` stage bonus).
2. **Stage 2 – Neon Lane Performance:** Switch across the 4 royal lanes to collect `6` base notes while dodging red hazards (`+70` stage bonus).
3. **Stage 3 – Echo Memory Performance:** Observe the 4-note base royal echo pattern and repeat it from memory using pads or keys (`+80` stage bonus).
4. **Stage 4 – Cosmic Final Performance:** Collect `6` base notes along curved cosmic paths through gravity shifts and 2 moving obstacles (`+100` stage bonus).
5. **Final Boss Melody:** Catch the golden 5-note sequence in exact order (`+150` completion bonus) to restore the music world and unlock the **Grand Final Completion Screen (`THE MUSIC WORLD IS RESTORED!`)**.
