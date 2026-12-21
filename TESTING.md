# Manual Testing Checklist — NOTE CATCHER (G0359)

A practical manual QA checklist for testing **NOTE CATCHER (G0359)** in a live web browser (served over HTTP, e.g., `npx serve .`, Python `http.server`, or GitHub Pages).

> **Important:** All manual checks below are marked **`Not tested`** initially. Update each row only after executing the check in a live browser.

---

## Test Session Details

- **Tester Name:** ________________________
- **Date:** ________________________
- **Browser & Version:** ________________________
- **Device / Screen Size:** ________________________
- **Deployment / URL Tested:** ________________________

---

## 1. Starting the Game & Main Menu

| ID | Test Check | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| ST-01 | Open the game in a browser via HTTP server | Main Menu loads cleanly; Canvas renders animated background; browser console shows no errors | `Not tested` |
| ST-02 | Inspect Main Menu elements | Title (**NOTE CATCHER**), subtitle (**Catch the Rhythm!**), world chips (1–5), Difficulty cards, **PLAY**, **LEVEL SELECT**, **INSTRUCTIONS**, **SOUND ON/OFF**, and **AUDIO SETTINGS** appear cleanly | `Not tested` |
| ST-03 | Open **INSTRUCTIONS** and click **BACK** | Instructions panel and Controls/Notes quick guide appear clearly; **BACK** returns to Main Menu | `Not tested` |
| ST-04 | Select difficulty (**EASY**, **NORMAL**, **HARD**) | Selected card highlights properly and updates gameplay difficulty when starting | `Not tested` |
| ST-05 | Click **▶ PLAY** on unlocked Level 1 | Transitions cleanly from Main Menu into Level 1 gameplay with active HUD | `Not tested` |

---

## 2. Controls (Keyboard, Mouse & Touch)

| ID | Test Check | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| CT-01 | Press `ArrowLeft` / `ArrowRight` or `A` / `D` in Levels 1, 4, and 5 | Player and catcher glide smoothly inside left/right stage bounds without scrolling the page | `Not tested` |
| CT-02 | Hold `ArrowLeft` / `ArrowRight` against stage edges | Player stops cleanly at left and right Canvas boundaries | `Not tested` |
| CT-03 | Switch lanes with `ArrowLeft`/`ArrowRight` or `A`/`D` in Level 2 & Level 5 Stage 2 | Catcher snaps between Lanes 1–4 and highlights the active lane | `Not tested` |
| CT-04 | Press `ArrowUp`/`ArrowDown` or `W`/`S` in Level 4 | Player adjusts vertical position within cosmic lower bounds | `Not tested` |
| CT-05 | Tap/click **`◀ LEFT` / `RIGHT ▶`** on-screen buttons | Movement and lane switching respond accurately on touch and mouse devices | `Not tested` |
| CT-06 | Use `C`–`B` keys, `1`–`7` keys, or pitch pads in Level 3 & Level 5 Stage 3 | Input pads unlock after preview ends and accept selected notes accurately | `Not tested` |

---

## 3. Catching Notes & Special Note Types

| ID | Test Check | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| NT-01 | Catch a **Normal Note** | Collectible removes on impact, awards `+10` base points (scaled by combo), and triggers catch feedback | `Not tested` |
| NT-02 | Catch a **Golden Note** | Collectible awards `+25` base points with golden visual feedback | `Not tested` |
| NT-03 | Catch a **Bonus Note** | Awards `+50` bonus points once, displays `+50 BONUS!` popup, and bursts golden star particles | `Not tested` |
| NT-04 | Catch a **Slow-Motion Note** | Slows notes and cosmic obstacles for 5 seconds while keeping the level countdown timer running normally, then restores speeds cleanly | `Not tested` |
| NT-05 | Catch a **Shield Note** | Activates green protective shield barrier around player; does not stack if already active | `Not tested` |
| NT-06 | Take an eligible mistake while Shield is active | Shield absorbs the mistake (`SHIELD BLOCKED!`), consumes the shield, and preserves health | `Not tested` |
| NT-07 | Catch a **Mystery Note** (`?`) | Triggers exactly one valid outcome (`+30` Bonus, `5s` Slow-Motion, or Shield) with clear message | `Not tested` |
| NT-08 | Catch a **Red Hazard** (without Shield) | Reduces score (`-5` pts), resets combo, and deducts health / adds mistake | `Not tested` |

---

## 4. Scoring, Combos, Health & Progression

| ID | Test Check | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| SC-01 | Catch consecutive required notes (`5+`, `10+`, `20+`) | Combo counter increments and multiplier steps (`x1 → x2 → x3 → x4`), displaying combo popup at milestones | `Not tested` |
| SC-02 | Miss a required note or catch a wrong note | Combo resets to `0 (x1)`, accuracy updates, and mistakes counter increments | `Not tested` |
| SC-03 | Drop to `1` remaining Health Point | Heart HUD shows low-health warning state (`1/maxHealth`) and **! LOW HEALTH !** badge | `Not tested` |
| SC-04 | Unlock achievements (e.g., *First Note*, *Perfect Five*) | Achievement toast appears and persists on completion summary | `Not tested` |
| SC-05 | Complete Level 1, refresh browser, and reopen **LEVEL SELECT** | Level 1 completion, best score, Level 2 unlock, and achievements persist in `localStorage` | `Not tested` |

---

## 5. Level-by-Level Checks (Worlds 1–5 & Level Select)

| ID | Test Check | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| LV-01 | **Level Select Screen:** Click locked vs unlocked cards | Locked cards show unlock requirement and disable Play button; clicking an unlocked card previews without auto-starting | `Not tested` |
| LV-02 | **Level 1 (Melody Garden):** Complete Rounds 1–3 | Target sequence highlights next required pitch; wrong catches reset sequence; completing Round 3 finishes Level 1 | `Not tested` |
| LV-03 | **Level 2 (Neon Beat City):** Complete Rounds 1–3 | Multi-lane spawns appear in Rounds 2–3; required lane catches advance rounds to completion | `Not tested` |
| LV-04 | **Level 3 (Echo Forest):** Complete Rounds 1–3 | Pattern preview plays cleanly before unlocking pads; accurate recall advances rounds to completion | `Not tested` |
| LV-05 | **Level 4 (Cosmic Rhythm):** Complete Rounds 1–3 | Curved path notes, moving obstacles, and Rounds 2–3 gravity warnings/reversals function smoothly without unfair collisions | `Not tested` |
| LV-06 | **Level 5 (The Final Symphony):** Play Intro → Stages 1–4 → Final Melody | Game waits on intro until **START PERFORMANCE**; advances Stage 1→2→3→4→Final Melody cleanly | `Not tested` |

---

## 6. Pause, Resume & Restart

| ID | Test Check | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| PR-01 | Press `Esc` / `P` or click **PAUSE** during gameplay | Pause overlay opens; timer, note movement, background music, and gameplay inputs freeze | `Not tested` |
| PR-02 | Press **RESUME** (or `Esc` / `P` again) | Overlay closes; exact score, health, combo, timer, and note positions resume without reset | `Not tested` |
| PR-03 | Click **RESTART LEVEL** inside Pause, then **CANCEL** | Confirmation prompt shows; **CANCEL** keeps run paused with progress intact | `Not tested` |
| PR-04 | Click **RESTART LEVEL** → **CONFIRM RESTART** | Level resets cleanly from Round 1 / Stage 1 with `0` score while keeping saved best scores and unlocks | `Not tested` |
| PR-05 | Exit via **LEVEL SELECTION** or **MAIN MENU** while paused | Returns safely to target screen without marking an unfinished level as completed | `Not tested` |

---

## 7. Win & Lose Screens

| ID | Test Check | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| WL-01 | Complete Levels 1, 2, 3, or 4 | Victory screen shows Level Complete tag, `S/A/B/C` rating, stars, Final Score, Best Score, Accuracy, Combo, Mistakes, Time Left, and Rewards | `Not tested` |
| WL-02 | Click **NEXT LEVEL** on Victory screen | Starts next unlocked level directly | `Not tested` |
| WL-03 | Click **REPLAY LEVEL** on Victory screen | Restarts completed level cleanly while keeping saved high scores and unlocks | `Not tested` |
| WL-04 | Complete Level 5 (*The Final Symphony*) | Displays **THE MUSIC WORLD IS RESTORED!** screen with overall stats, fireworks, **REPLAY FINAL**, **LEVEL SELECTION**, and **MAIN MENU** | `Not tested` |
| WL-05 | Let timer expire or run out of health to trigger **Game Over** | Displays Game Over screen with fail reason, stats, and **RETRY LEVEL**; does not unlock the next level | `Not tested` |
| WL-06 | Click **RETRY LEVEL** on Game Over screen | Restarts failed level cleanly with full starting health and timer | `Not tested` |

---

## 8. Sound, Audio Settings & Visual Effects

| ID | Test Check | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| AU-01 | Start a level after clicking UI buttons | Level-specific synthesized background music plays without overlapping tracks | `Not tested` |
| AU-02 | Test **Music ON/OFF**, **SFX ON/OFF**, and volume sliders (Menu & Pause) | Audio responds immediately and persists after page refresh | `Not tested` |
| AU-03 | Pause and Resume while music is active | Music pauses cleanly on Pause and resumes without duplicate audio loops on Resume | `Not tested` |
| AU-04 | Toggle **REDUCED FX: ON / OFF** | Particle counts, glows, and CSS motion scale down noticeably and persist after refresh | `Not tested` |
| AU-05 | Test responsive layout on Desktop, Tablet, and Mobile viewports | All HUD pills, buttons, level cards, and dialogs remain readable without overlapping or clipped buttons | `Not tested` |

---

## 9. Bugs & Observations Log

Record any issues, unexpected behaviors, console errors, or layout notes found during testing below:

| # | Test ID | Severity (Critical / High / Medium / Low) | Level / Screen | Description & Steps to Reproduce | Console Error / Screenshot Note |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |

### General Observations
- *(Add notes on audio feel, frame rate smoothness, difficulty balance, mobile touch ergonomics, or UI readability here.)*
