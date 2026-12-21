# Credits & Asset Information — NOTE CATCHER (G0359)

---

## Project Credits
- **Project Title:** NOTE CATCHER
- **Game ID:** `G0359`
- **Genre:** 2D Rhythm Arcade
- **Development Roadmap:** 20 Structured Phases (Core Foundation → Final Release Build)

---

## Graphics & Visual Assets
- **100% Original Procedural HTML5 Canvas 2D Art:**
  All backgrounds (Melody Garden, Neon Beat City, Echo Forest, Cosmic Rhythm space nebulae/planets/meteors, Royal Symphony Castle chandeliers & light beams), the Note Keeper character, catcher basket, musical note symbols, space obstacles, and particle/shockwave effects are drawn programmatically using HTML5 Canvas 2D geometry and gradients (`game.js`, `src/effects.js`, `src/level4.js`, `src/level5.js`).
- **Inline SVG Favicon:**
  Embedded directly as a minimal UTF-8 SVG musical-note data URI in `index.html`.
- **No External Stock Images or Copyrighted Sprites:**
  No external image files or third-party sprite packs are bundled or hotlinked.

---

## Audio & Sound Assets
- **100% Original Procedural Web Audio API Synthesis:**
  All five level soundtracks (*Melody Garden Breeze*, *Neon Arcade Pulse*, *Echoes in the Woods*, *Orbit & Starlight*, and *Royal Castle Symphony*) and all 20+ gameplay/UI sound effects are synthesized cleanly in real time using native Web Audio oscillators and gain envelopes (`src/audio.js`, `src/rhythm.js`).
- **No Copyrighted Commercial Music:**
  No external MP3/WAV commercial recordings or third-party audio samples are used.

---

## Technologies & Standards Acknowledgements
- Built using open web standards (**HTML5 Canvas**, **CSS3**, **JavaScript ES2022 Modules**, **Web Audio API**, **Web Storage API**).
- Automated unit, integration, and QA tests powered by the **Node.js** built-in test runner (`node:test` and `node:assert`).
