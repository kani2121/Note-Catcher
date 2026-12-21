# Project Maintenance Guide — NOTE CATCHER (G0359)

A beginner-friendly guide explaining how to safely check, update, test, back up, and manage future changes to **NOTE CATCHER (G0359)** without breaking existing features.

---

## 1. Golden Rules for Safe Maintenance

1. **Preserve Working Gameplay Systems:**
   - Keep core logic inside `src/*.js` cleanly separated from browser DOM/Canvas rendering inside `game.js`.
   - Avoid changing scoring values, level unlock rules, health limits, or difficulty balancing unless you intentionally plan to rebalance and update the corresponding tests.
2. **Keep Relative `./` Paths Intact:**
   - `index.html`, `game.js`, and every module in `src/` rely on relative paths (`./style.css`, `./game.js`, `./src/...`). Never switch to absolute local disk paths (such as `C:\...`) or hardcoded `localhost` URLs, or GitHub Pages will break.
3. **Never Commit Secrets or Temporary Files:**
   - Confirm `.gitignore` excludes `node_modules/`, logs, `.env` files, and editor folders before making commits.

---

## 2. Checking Project Files Before Making Updates

Before editing any file, perform these quick checks so you know what is currently working and how files depend on one another:

1. **Review Current Changes (Version Control Check):**
   - Open **GitHub Desktop** (select `Note-Catcher` → `main` branch) or run `git status` if Git CLI is installed.
   - Make sure you understand any uncommitted edits before starting a new change.
2. **Run Baseline Automated Tests First:**
   - Run the existing test suite before making edits so you know the codebase starts in a passing state:
     ```bash
     npm test
     ```
3. **Inspect Dependent Files:**
   - If editing a DOM element ID in `index.html`, search `game.js` to make sure `document.getElementById(...)` matches the exact ID.
   - If editing a function signature or exported constant in `src/`, check where it is imported across `src/`, `game.js`, and `tests/game.test.js`.
   - Keep `src/*.js` independent of `window` and `document` so Node.js tests continue running cleanly.

---

## 3. Making & Testing Changes Safely

Work in small, focused steps—make one logical change at a time, then test right away.

### Step 1: Check JavaScript Syntax
Verify edited files have no syntax mistakes using Node.js:
```bash
node --check game.js
```
*(You can run `node --check` on any modified file in `src/` or `tests/game.test.js` as well.)*

### Step 2: Run the Automated Test Suite
Run the built-in Node.js test suite (`tests/game.test.js`):
```bash
npm test
```
- Confirm **all suites and tests pass** with `0` failures and `0` skipped tests before proceeding.
- Do **not** delete or weaken existing assertions to force tests to pass—fix the root cause instead.
- Add a new test in `tests/game.test.js` whenever you fix a bug or adjust game behavior.

### Step 3: Test Live in a Browser Over HTTP
Because the project uses ES Modules (`<script type="module">`), serve the folder over HTTP instead of double-clicking `index.html`:
```bash
npx serve .
```
*(Or `python -m http.server 8080`, or VS Code Live Server.)*

When testing in the browser:
- Open Developer Tools (`F12` → **Console**) and verify **0 JavaScript errors** and **0 missing file (`404`) errors**.
- Follow the checks in `TESTING.md` (Main Menu, Level Selection, Levels 1–5, Pause/Resume/Restart, Victory & Game Over screens, Audio & Reduced FX settings, `localStorage` persistence after refresh, and mobile viewport layout).

---

## 4. Backup & Version-Control Recommendations

### Regular Version Control with GitHub Desktop
- **Commit One Logical Update at a Time:** Avoid mixing unrelated edits (such as documentation updates and gameplay fixes) into a single giant commit.
- **Write Clear Commit Messages:** Use short, descriptive summaries (e.g., `Fix Level 2 lane highlight timing` or `Update TESTING.md checklist`).
- **Push Completed Commits to `origin`:** Pushing regularly keeps a remote copy on GitHub in case something happens to your local computer.

### Safe Rollbacks & Local Backups
- **Undo Unwanted Local Edits Before Committing:** In GitHub Desktop, you can right-click an accidentally modified file under **Changes** and choose **Discard changes** to restore the last committed version cleanly.
- **Use Branches for Experimental Changes:** Before trying risky refactors or large new features, create a new branch (e.g., `feature/experiment`) instead of editing `main` directly—test thoroughly first, then merge back into `main`.
- **Keep a Simple Archive Backup Before Major Milestones:** Optionally copy the clean `Note Catcher` project folder (excluding any large temporary folders) to a dated backup folder or cloud drive before major updates.

---

## 5. Pre-Publishing Maintenance Checklist

Before pushing an update intended for **GitHub Pages**:
- [ ] Only intended files appear in **GitHub Desktop → Changes** (no `.env`, logs, or temp files).
- [ ] `node --check` reports **0 syntax errors** on modified `.js` files.
- [ ] `npm test` passes completely with **0 failures**.
- [ ] Live browser smoke test over HTTP shows **0 Console errors** and working controls/audio/saves.
- [ ] Relevant documentation (`CHANGELOG.md`, `README.md`, `TESTING.md`) is updated if behavior or files changed.
