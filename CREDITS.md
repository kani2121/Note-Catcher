# Credits & Asset Information — NOTE CATCHER (G0359)

An accurate, verified record of all visual, audio, font, and technical assets used in **NOTE CATCHER (G0359)**, based directly on an inspection of the repository files.

---

## 1. Project Overview

- **Project Name:** NOTE CATCHER
- **Game ID:** `G0359`
- **Genre:** 2D Rhythm Arcade
- **Development Structure:** Built iteratively across the 20-phase NOTE CATCHER development roadmap.

---

## 2. Original Project-Created Assets

All visual artwork, animations, background music, and sound effects currently rendered by the game are **100% original procedural assets** created inside the project codebase:

### A. Visuals, Backgrounds & Sprites (HTML5 Canvas 2D & SVG)
- **World Backgrounds & Environments (`game.js`):** Procedural Canvas 2D drawings for the Main Menu, Level 1 (*Melody Garden*), Level 2 (*Neon Beat City*), Level 3 (*Echo Forest*), Level 4 (*Cosmic Rhythm*), and Level 5 (*The Final Symphony*).
- **Characters, Notes & Obstacles (`game.js`):** Procedurally drawn Note Keeper character, catcher basket, collectible notes (Normal, Golden, Bonus, Slow-Motion, Shield, Mystery), Red Hazards, and cosmic obstacles (barriers, asteroids, energy orbs).
- **Visual Effects (`src/effects.js`, `game.js`):** Procedural particle bursts (`circle`, `star`, `spark`), expanding shockwave rings, stage spotlights, and floating score popups.
- **Browser Tab Icon (`index.html`):** Original inline SVG musical-note data URI favicon (`data:image/svg+xml`) embedded directly in `<head>`.

### B. Background Music & Sound Effects (Web Audio API)
- **Level Soundtracks (`src/audio.js`, `src/rhythm.js`):** Five original procedural Web Audio API synthesizer tracks (*Melody Garden Breeze*, *Neon Arcade Pulse*, *Echoes in the Woods*, *Orbit & Starlight*, and *Royal Castle Symphony*) plus cosmic ambient oscillator pad.
- **Sound Effects (`src/audio.js`):** 20+ short procedural Web Audio SFX cues (UI clicks, catches, golden/bonus chimes, slow-motion, shield activation/block, mystery chime, wrong/missed cues, obstacle hits, gravity warnings, round/level clear, achievements, high scores, health alerts, pause/resume, victory, and game over).

---

## 3. Fonts & Unicode Symbols

- **External / Bundled Fonts:** None. No `@font-face` files or external font CDNs (such as Google Fonts) are loaded.
- **System UI Fonts (`style.css`, `game.js`):** Typography relies solely on the player's operating system built-in system fonts:
  - CSS stack (`style.css`): `'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, Roboto, sans-serif`
  - Canvas stack (`game.js`): `"Segoe UI Symbol", "Segoe UI", system-ui, sans-serif`
- **Symbols:** Musical notes (`♪ ♫ ♩ ♬`), UI icons (`★ ♥`), and indicators use standard Unicode glyphs rendered by the operating system fonts.

---

## 4. External Assets, Packages & Licenses Audit

- **`assets/` Folders (`backgrounds/`, `images/`, `sounds/`, `sprites/`):** Verified empty on disk — no external image files, sprite sheets, or external MP3/WAV/OGG audio recordings are included in the repository.
- **External Network Assets:** None — verified zero external `http://` or `https://` asset URLs in `index.html`, `style.css`, `game.js`, or `src/`.
- **Third-Party Libraries / Dependencies (`package.json`):** Zero external runtime dependencies. Automated tests run using **Node.js**'s built-in `node:test` and `node:assert` modules.
- **Repository License:** No separate third-party asset license notices apply because no external asset packs are bundled. (No repository-wide `LICENSE` file is currently present in the root directory.)
