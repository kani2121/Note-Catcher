# Testing & QA Checklist — NOTE CATCHER (G0359)

Use this checklist before tagging a release or publishing updates to GitHub Pages.

---

## 1. Automated Verification (Node.js)

Run both syntax validation and the full built-in `node:test` suite from the repository root:

```bash
npm test
```

**Latest Verified Automated Status (Phase 20 Baseline):**
- `node --check` on all **22** JavaScript files: **0 syntax errors**
- `npm test`: **336 / 336 tests passed** across **22 suites** (`0 failed`, `0 skipped`, `0 cancelled`)

*(Automated Node tests cover game state, physics, all 5 levels, all 5 note types, difficulty bounds, rhythm/audio manager with mocked Web Audio, scoring/combos/ratings, achievements, health/shield logic, HUD presenter snapshots, level unlocks/persistence, VFX pooling, win/lose/pause screen controllers, DOM ID integrity between `game.js` and `index.html`, and relative module imports.)*

---

## 2. Manual Browser & Device Verification Checklist

*(Automated tests run in Node.js; complete these manual checks in a live browser served over HTTP whenever UI, audio, or rendering changes are made.)*

### A. Startup, Audio & Menus
- [ ] Serve project via HTTP (`npx serve .` or GitHub Pages) and open in Chrome, Edge, or Firefox.
- [ ] Open DevTools Console (`F12`) and confirm zero JS errors, zero missing modules, and zero `/favicon.ico` 404s.
- [ ] Confirm Web Audio unlocks cleanly when clicking **PLAY**, **LEVEL SELECT**, or toggling audio settings.
- [ ] Open **INSTRUCTIONS** and confirm clear controls and note guide appear; return with **BACK**.

### B. All Five Levels & Five Note Types
- [ ] **Level 1 (Melody Garden):** Sequence pills update live, correct pitches advance rounds 1→3, wrong catches reset sequence progress cleanly.
- [ ] **Level 2 (Neon Beat City):** Switching across 4 lanes flashes the active lane, multi-lane waves work in Rounds 2–3.
- [ ] **Level 3 (Echo Forest):** Preview highlights notes one-by-one, then clickable pads and keys `1–7` / `C–B` accept recall input.
- [ ] **Level 4 (Cosmic Rhythm):** Notes glide along curves, gravity distortion warning + reversal works in Rounds 2–3, moving obstacles trigger hurt feedback (or Shield block).
- [ ] **Level 5 (The Final Symphony):** Intro screen waits for **START PERFORMANCE**, progresses Stages 1→4 + Final Boss Melody, triggers celebration screen.
- [ ] Verify **Bonus** (`+50`), **Slow-Motion** (`5s`), **Shield** (`1-use block`), and **Mystery** (`?`) popups and SFX trigger accurately.

### C. Pause, Win, Lose & Persistence Flows
- [ ] Press `Escape` / `P` and click HUD **PAUSE**: confirm timer and falling notes freeze cleanly and **RESUME** restores exact values.
- [ ] Click **RESTART LEVEL** inside Pause: confirm confirmation prompt appears and **CANCEL** preserves paused run while **CONFIRM RESTART** resets cleanly.
- [ ] Complete Level 1 → confirm **Victory Screen** unlocks Level 2 and **NEXT LEVEL** launches Level 2.
- [ ] Trigger **Game Over** → confirm next level remains locked and **RETRY LEVEL** resets current-run values only.
- [ ] Toggle **Music/SFX** mute, volume sliders, **Difficulty**, and **REDUCED FX**, then refresh browser and verify `localStorage` restores settings, best scores, unlocks, and achievements.

### D. Responsive Desktop, Tablet & Mobile Checks
- [ ] Desktop (`>= 1280px`): HUD pills, 960×540 stage, Level Selection grid + preview side-by-side layout fit without clipping.
- [ ] Tablet (`~768px`) & Mobile Portrait/Landscape (`375px–430px`): On-screen touch buttons (`LEFT` / `RIGHT`), Echo pads, and scrollable modal dialogs (`Pause`, `Victory`, `Game Over`) fit without overlapping gameplay or hiding buttons.
