# Note Catcher

A responsive 2D rhythm sequence game built with HTML5 Canvas, CSS, and vanilla JavaScript ES modules.

## Features

- **Two Progressive Levels**
  - **Level 1 — The Melody Garden**: Calm garden theme with floating fireflies, 3 progressive stages (`Morning Bloom`, `Gentle Breeze`, `Petal Cascade`), moderate BPM (`56 → 64 → 74`), and sequences of 4–6 notes.
  - **Level 2 — Neon Beat City**: Futuristic neon theme with shifting stage geometry, 3 escalating stages (`Skyline Pulse`, `Neon Overdrive`, `Cyber Finale`), faster BPM (`84 → 94 → 104`), cross-lane jumps, and sequences of 6–8 notes.
- **Responsive Canvas & HUD**
  - Aspect-ratio-preserving DPR canvas scaling across desktop and mobile viewports.
  - Live HUD displaying **Score**, **Accuracy**, **Combo Multiplier**, **Next Expected Note**, **Lives**, **Countdown Timer** (with low-time warning), **Feedback**, **Sound On/Muted**, and **Pause**.
- **Core Gameplay Systems**
  - Smooth delta-time note movement and accurate circle-vs-AABB collision detection.
  - Centralized scoring with sequence validation, combo multipliers (`1×`–`4×`), mistake penalties, accuracy tracking, and duplicate-scoring prevention.
  - Stage countdown challenges, hazard notes (`!`) to dodge, and auto-pause on tab blur/visibility change.
  - Game state transition manager (`menu`, `playing`, `paused`, `win`, `lose`) with duplicate-loop protection.
  - Built-in Web Audio API rhythm sound effects with a mute toggle (no external audio assets required).

## Controls

| Action | Input |
| --- | --- |
| Move Left / Right | `ArrowLeft` / `ArrowRight` or `A` / `D` |
| Jump to Lane 1–4 | `1`, `2`, `3`, `4` |
| Pointer / Touch | Click/drag across the canvas |
| Pause / Resume | `P` or `Esc` (or HUD **Pause** button) |
| Toggle Sound | HUD **Sound On / Muted** button |

## Project Structure

```text
index.html        # App layout, canvas, HUD, and overlay screens
css/style.css     # Responsive styling and dark musical themes
js/
  main.js         # DOM bootstrap and cleanup hook
  state.js        # GameMode enum, transition manager, logical playfield/lanes
  input.js        # Keyboard and pointer/touch input controller
  note.js         # Reusable note data model and lifecycle helpers
  spawner.js      # BPM-synced beat scheduler and sequence pattern spawner
  scoring.js      # Sequence validation, multipliers, penalties, accuracy
  levels.js       # Level 1 (Melody Garden) & Level 2 (Neon Beat City) configs
  renderer.js     # Theme-aware Canvas 2D rendering and beat pulse effects
  audio.js        # Web Audio API sound effects with mute support
  game.js         # Game loop, stage shifting, collision, countdown, UI sync
```

## Running Locally

Because the project uses ES modules (`type="module"`), serve it over a local HTTP server instead of opening `index.html` directly via `file://`:

```bash
# Using Python
python -m http.server 8000

# Or using Node.js (npx)
npx serve .
```

Then open `http://localhost:8000` in your browser.
