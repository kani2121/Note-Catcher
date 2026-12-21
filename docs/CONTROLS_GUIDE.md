# Game Controls Guide — NOTE CATCHER (G0359)

NOTE CATCHER supports **Keyboard**, **Mouse**, and **Mobile/Tablet Touch** controls consistently across menus, all five worlds, and overlay screens.

---

## 1. Gameplay Movement & Action Controls

| Mode / Level | Desktop Keyboard | Mouse / Touch |
| :--- | :--- | :--- |
| **Level 1: Melody Garden** | `ArrowLeft` / `ArrowRight` or `A` / `D` to glide left and right | Hold on-screen **`◀ LEFT`** / **`RIGHT ▶`** touch buttons |
| **Level 2: Neon Beat City** | `ArrowLeft` / `ArrowRight` or `A` / `D` to switch across the 4 lanes | Tap on-screen **`◀ LEFT`** / **`RIGHT ▶`** touch buttons |
| **Level 3: Echo Forest** | Keys `1`–`7` or pitch letters `C`, `D`, `E`, `F`, `G`, `A`, `B` during input phase | Tap the colour-coded **Pitch Note Pads** (`C ♪` through `B ♪`) below the stage |
| **Level 4: Cosmic Rhythm** | `ArrowLeft` / `ArrowRight` (`A` / `D`) horizontally; `ArrowUp` / `ArrowDown` (`W` / `S`) for vertical adjustment | Hold on-screen **`◀ LEFT`** / **`RIGHT ▶`** touch buttons |
| **Level 5: Final Symphony** | Automatically adapts per active stage (Stages 1/5 sequence, Stage 2 lanes, Stage 3 pads/keys `1–7`/`C–B`, Stage 4 2D cosmic movement) | Automatically switches between **`◀ LEFT`** / **`RIGHT ▶`** and the **Pitch Note Pads** |

---

## 2. Pause, Menu & Overlay Controls

- **Pause / Resume Gameplay:** Press `Escape` or `P` anytime during active play, or click/tap **`PAUSE`** in the top HUD bar or level banner.
- **Pause Screen Options:**
  - **RESUME** — Immediately returns to active gameplay from the exact paused moment.
  - **RESTART LEVEL** — Opens an in-overlay confirmation (`CONFIRM RESTART` / `CANCEL`) so runs are never reset by an accidental click.
  - **Music / SFX / Reduced FX Toggles & Sliders** — Adjust music, effects volume, or Reduced Visual FX mid-run.
  - **LEVEL SELECTION / MAIN MENU** — Exit cleanly without marking an unfinished level complete.
- **Keyboard Focus Navigation:** Active dialog overlays (`Pause`, `Victory`, `Game Over`, `Final Completion`) focus their primary action button automatically and show high-contrast `:focus-visible` outlines for `Tab` + `Enter` / `Space` navigation.

---

## 3. Input Safety Rules

- Held keys are cleared automatically on window `blur`, pause, level completion, game over, and level exit to prevent stuck movement.
- Movement and pad inputs are locked during pause overlays, Level 3 pattern previews, Stage 5 intro banners, and Victory/Game Over screens.
- Audio initialization (`AudioContext`) triggers smoothly on your first valid click or key interaction to satisfy browser autoplay rules.
