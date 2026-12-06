import { DIFFICULTY_MODES } from './difficulty.js';
import { LANE_CONFIGS } from './level2.js';
import { getFinalStageConfig } from './level5.js';
import { getLevelRhythmConfig } from './rhythm.js';
import { LEVEL_NAMES } from './scoring.js';

/**
 * Modular Professional HUD Presentation Layer for NOTE CATCHER (Phase 15).
 * Reads existing game state cleanly without mutating gameplay logic or creating duplicate state.
 */

export const LOW_TIME_WARNING_SECONDS = 15;

/**
 * Formats seconds cleanly as MM:SS without mutating state.
 *
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatHudTime(totalSeconds) {
  const clamped = Math.max(0, Math.ceil(Number(totalSeconds) || 0));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function clampPercent(done, total) {
  const safeTotal = Math.max(0, Number(total) || 0);
  if (safeTotal === 0) {
    return 0;
  }
  const safeDone = Math.max(0, Math.min(safeTotal, Number(done) || 0));
  return Math.round((safeDone / safeTotal) * 100);
}

/**
 * Computes an immutable HUD snapshot from the active game state across all 5 levels.
 *
 * @param {object} state
 * @returns {object} Structured ViewModel for Top, Player Status, Progress, Level-Specific, and Controls
 */
export function computeHudSnapshot(state) {
  const levelNumber = state?.currentLevel || 1;
  const levelName = LEVEL_NAMES[levelNumber] || `Level ${levelNumber}`;
  const diffId = state?.selectedDifficulty || 'normal';
  const difficulty = diffId.toUpperCase();
  const status = state?.status || 'menu';
  const score = Math.max(0, Math.round(Number(state?.score ?? state?.currentScore) || 0));
  const storedHigh = Math.max(
    state?.highScores?.overallBest || 0,
    state?.highScores?.byLevel?.[levelNumber] || 0
  );
  const highScore = Math.max(storedHigh, score);
  const remainingTimeSeconds = Math.max(0, Number(state?.levelTimer) || 0);
  const formattedTime = formatHudTime(remainingTimeSeconds);
  const isLowTimeWarning =
    status === 'playing' && remainingTimeSeconds > 0 && remainingTimeSeconds <= LOW_TIME_WARNING_SECONDS;

  const maxHealth = Math.max(1, Number(state?.maxHealth) || 3);
  const currentHealth = Math.max(0, Math.min(maxHealth, Number(state?.currentHealth ?? maxHealth)));
  const healthText = `${'\u2665'.repeat(currentHealth)}${'\u2661'.repeat(maxHealth - currentHealth)} ${currentHealth}/${maxHealth}`;
  const lowHealthWarning = Boolean(state?.lowHealthWarning && currentHealth === 1);

  const shieldActive = Boolean(state?.shieldActive);
  const shieldText = shieldActive ? 'Shield Ready' : 'No Shield';

  const currentCombo = Math.max(0, Number(state?.currentCombo ?? state?.comboCount) || 0);
  const highestCombo = Math.max(currentCombo, Number(state?.highestCombo ?? state?.bestCombo) || 0);
  const comboMultiplier = Math.max(1, Number(state?.comboMultiplier) || 1);
  const comboText = `${currentCombo} (x${comboMultiplier})`;

  const accuracy = Math.max(0, Math.min(100, Math.round(Number(state?.accuracy) || 0)));
  const accuracyText = `${accuracy}%`;

  const totalMistakes =
    levelNumber === 3
      ? Math.max(0, Number(state?.incorrectSelections) || 0)
      : Math.max(0, Number(state?.totalMistakes ?? state?.incorrectCatches) || 0);
  const maxMistakes = Math.max(1, Number(state?.maxMistakes) || 5);
  const mistakesText =
    levelNumber === 5
      ? `Mistakes Left: ${Math.max(0, maxMistakes - totalMistakes)}`
      : `Mistakes: ${totalMistakes} / ${maxMistakes}`;

  const currentRound = Math.max(1, Number(state?.currentRound) || 1);
  const totalRounds = Math.max(1, Number(state?.totalRounds) || 3);
  const roundText = `${currentRound}/${totalRounds}`;
  const isLevel5 = levelNumber === 5;
  const finalStage = Math.max(1, Number(state?.finalStage) || 1);
  const totalStages = Math.max(1, Number(state?.totalStages) || 4);

  const isSequenceMode =
    levelNumber === 1 || (isLevel5 && (finalStage === 1 || finalStage === 5));
  const isLaneMode = levelNumber === 2 || (isLevel5 && finalStage === 2);
  const isMemoryMode = levelNumber === 3 || (isLevel5 && finalStage === 3);
  const isCosmicMode = levelNumber === 4 || (isLevel5 && finalStage === 4);

  let collectedRequired = 0;
  let totalRequired = 1;
  let objectiveText = 'Catch notes to the rhythm!';
  let levelSpecific = {};

  if (isLevel5) {
    const stageConfig = getFinalStageConfig(finalStage);
    collectedRequired = Math.max(0, Number(state?.stageProgress) || 0);
    totalRequired = Math.max(1, Number(state?.stageRequired) || 1);
    const completedStagesCount = Array.isArray(state?.completedStages)
      ? state.completedStages.length
      : 0;
    const melodyProgress = Math.max(0, Number(state?.finalMelodyProgress) || 0);
    const melodyTotal = Math.max(1, state?.finalMelody?.length || 5);
    const overallProgressPercent = clampPercent(
      completedStagesCount + (finalStage === 5 ? melodyProgress / melodyTotal : 0),
      totalStages + 1
    );
    objectiveText =
      finalStage === 5
        ? `Final Melody: Catch ${state?.finalMelody?.[melodyProgress] || 'all notes'} in order!`
        : `Stage ${finalStage}/4 (${stageConfig.title}): ${collectedRequired}/${totalRequired}`;
    levelSpecific = {
      mode: 'symphony',
      finalStage,
      totalStages,
      stageTitle: stageConfig.title,
      completedStagesCount,
      stageProgress: collectedRequired,
      stageRequired: totalRequired,
      finalMelodyProgress: melodyProgress,
      finalMelodyTotal: melodyTotal,
      overallProgressPercent,
      overallScore: score,
    };
  } else if (levelNumber === 4) {
    collectedRequired = Math.max(0, Number(state?.collectedNotes) || 0);
    totalRequired = Math.max(1, Number(state?.requiredNotes) || 1);
    const gravityDirection = state?.gravityDirection || 'normal';
    const gravityShiftActive = Boolean(state?.gravityShiftActive);
    const gravityWarningTimer = Math.max(0, Number(state?.gravityWarningTimer) || 0);
    const obstacleCount = Array.isArray(state?.movingObstacles) ? state.movingObstacles.length : 0;
    objectiveText = gravityShiftActive
      ? `Gravity Reversed! Collect ${Math.max(0, totalRequired - collectedRequired)} more!`
      : `Follow cosmic paths (${collectedRequired}/${totalRequired} notes)`;
    levelSpecific = {
      mode: 'cosmic',
      activePath: Number(state?.activeCosmicPath) || 0,
      gravityDirection,
      gravityShiftActive,
      gravityWarningTimer,
      obstacleCount,
      collected: collectedRequired,
      required: totalRequired,
      remaining: Math.max(0, totalRequired - collectedRequired),
      progressPercent: clampPercent(collectedRequired, totalRequired),
    };
  } else if (levelNumber === 3) {
    const seq = Array.isArray(state?.memorySequence) ? state.memorySequence : [];
    collectedRequired = Math.max(0, Number(state?.memoryProgress) || 0);
    totalRequired = Math.max(1, seq.length || 1);
    const phase = state?.memoryPreviewActive ? 'Watch Pattern' : 'Your Turn';
    objectiveText = state?.memoryPreviewActive
      ? 'Watch & memorize the forest melody!'
      : `Repeat the melody (${collectedRequired}/${totalRequired})`;
    levelSpecific = {
      mode: 'memory',
      phase,
      step: collectedRequired,
      total: seq.length,
      remaining: Math.max(0, seq.length - collectedRequired),
      progressPercent: clampPercent(collectedRequired, seq.length),
    };
  } else if (levelNumber === 2) {
    collectedRequired = Math.max(0, Number(state?.laneProgress) || 0);
    totalRequired = Math.max(1, Number(state?.requiredNotes) || 1);
    const activeLane = Math.max(0, Number(state?.activeLane) || 0);
    const totalLanes = Math.max(1, Number(state?.totalLanes) || 4);
    const laneStyle = LANE_CONFIGS[activeLane] || LANE_CONFIGS[0];
    objectiveText = `Switch 4 lanes to collect ${Math.max(0, totalRequired - collectedRequired)} notes`;
    levelSpecific = {
      mode: 'lanes',
      activeLane,
      totalLanes,
      laneLabel: laneStyle.label,
      collected: collectedRequired,
      required: totalRequired,
      remaining: Math.max(0, totalRequired - collectedRequired),
      progressPercent: clampPercent(collectedRequired, totalRequired),
    };
  } else {
    const seq = Array.isArray(state?.targetSequence) ? state.targetSequence : [];
    collectedRequired = Math.max(0, Number(state?.sequenceProgress) || 0);
    totalRequired = Math.max(1, seq.length || 1);
    const nextPitch = seq[collectedRequired] || null;
    objectiveText = nextPitch
      ? `Catch sequence note "${nextPitch}" (${collectedRequired}/${seq.length})`
      : 'Catch the musical sequence!';
    levelSpecific = {
      mode: 'sequence',
      sequence: seq,
      nextPitch,
      collected: collectedRequired,
      remaining: Math.max(0, seq.length - collectedRequired),
      total: seq.length,
      progressPercent: clampPercent(collectedRequired, seq.length),
    };
  }

  const remainingRequired = Math.max(0, totalRequired - collectedRequired);
  const progressPercent = clampPercent(collectedRequired, totalRequired);
  const progressSummaryText = `${collectedRequired}/${totalRequired} (Left: ${remainingRequired})`;

  const bannerRoundText = isLevel5
    ? finalStage === 5
      ? 'Final Boss Melody'
      : `Stage ${finalStage} / ${totalStages}: ${getFinalStageConfig(finalStage).title}`
    : `Round ${currentRound} / ${totalRounds}`;

  const bannerProgressText = isLevel5
    ? `Stage: ${collectedRequired} / ${totalRequired}`
    : levelNumber === 4
      ? `Notes: ${collectedRequired} / ${totalRequired}`
      : levelNumber === 3
        ? `Memory: ${collectedRequired} / ${totalRequired}`
        : levelNumber === 2
          ? `Notes: ${collectedRequired} / ${totalRequired}`
          : `Seq: ${collectedRequired} / ${totalRequired}`;

  const worldTagText = isLevel5
    ? 'THE FINAL SYMPHONY'
    : `LEVEL ${levelNumber} \u2022 ${levelName.toUpperCase()}`;

  const bpm = state?.currentBPM || getLevelRhythmConfig(levelNumber).bpm;

  return {
    top: {
      levelNumber,
      levelName,
      diffId,
      difficulty,
      score,
      highScore,
      remainingTimeSeconds,
      formattedTime,
      isLowTimeWarning,
      status,
    },
    status: {
      currentHealth,
      maxHealth,
      healthText,
      lowHealthWarning,
      shieldActive,
      shieldText,
      currentCombo,
      highestCombo,
      comboMultiplier,
      comboText,
      accuracy,
      accuracyText,
      totalMistakes,
      maxMistakes,
      mistakesText,
      missedNotes: Math.max(0, Number(state?.missedNotes) || 0),
    },
    progress: {
      roundText,
      bannerRoundText,
      bannerProgressText,
      worldTagText,
      collectedRequired,
      totalRequired,
      remainingRequired,
      progressPercent,
      progressSummaryText,
      objectiveText,
    },
    sections: {
      isSequenceMode,
      isLaneMode,
      isMemoryMode,
      isCosmicMode,
      isLevel5,
    },
    levelSpecific,
    rhythm: {
      bpm,
      bpmText: `\u266A ${bpm} BPM`,
      isBeat: (state?.beatPulse || 0) > 0.52,
    },
    powerUps: {
      slowMotionActive: Boolean(state?.slowMotionActive),
      slowMotionTimer: Math.max(0, Number(state?.slowMotionTimer) || 0),
      shieldActive,
      recentMessage: state?.recentPowerUpMessage || state?.lastPowerUpMessage || '',
      recentTimer: state?.recentPowerUpTimer || state?.lastPowerUpTimer || 0,
    },
    controls: {
      pauseAllowed: status === 'playing',
      isPaused: status === 'paused',
      isPlayingOrPaused: status === 'playing' || status === 'paused',
    },
  };
}

function setTextIfChanged(el, nextText) {
  if (el && el.textContent !== nextText) {
    el.textContent = nextText;
    return true;
  }
  return false;
}

function setHiddenIfChanged(el, nextHidden) {
  if (el && el.hidden !== nextHidden) {
    el.hidden = nextHidden;
  }
}

/**
 * Creates a reusable HUD presenter that caches values to avoid redundant DOM writes.
 *
 * @returns {{ render: (state: object, elements: object) => object, resetCache: () => void }}
 */
export function createHudPresenter() {
  let prevScore = null;
  let prevCombo = null;
  let prevSnapshot = null;

  return {
    resetCache() {
      prevScore = null;
      prevCombo = null;
      prevSnapshot = null;
    },

    render(state, elements) {
      const snap = computeHudSnapshot(state);
      if (!elements || typeof elements !== 'object') {
        prevSnapshot = snap;
        return snap;
      }

      setTextIfChanged(elements.hudLevel, String(snap.top.levelNumber));
      setTextIfChanged(elements.hudLevelName, snap.top.levelName);
      setTextIfChanged(elements.hudHealth, snap.status.healthText);
      elements.hudHealthPill?.classList?.toggle('is-low-health', snap.status.lowHealthWarning);

      if (elements.hudDifficulty) {
        setTextIfChanged(elements.hudDifficulty, snap.top.difficulty);
        for (const mode of DIFFICULTY_MODES) {
          elements.hudDifficulty.classList?.toggle(`is-${mode}`, snap.top.diffId === mode);
        }
      }

      setTextIfChanged(elements.hudRound, snap.progress.roundText);

      if (setTextIfChanged(elements.hudScore, String(snap.top.score))) {
        const bumped = prevScore !== null && snap.top.score > prevScore;
        elements.hudScore?.classList?.toggle('is-bump', bumped);
        prevScore = snap.top.score;
      }

      if (setTextIfChanged(elements.hudCombo, snap.status.comboText)) {
        const popped = prevCombo !== null && snap.status.currentCombo > prevCombo;
        elements.hudCombo?.classList?.toggle('is-bump', popped);
        prevCombo = snap.status.currentCombo;
      }

      setTextIfChanged(elements.hudBest, String(snap.top.highScore));
      setTextIfChanged(elements.hudAccuracy, snap.status.accuracyText);
      setTextIfChanged(elements.hudTimer, snap.top.formattedTime);
      elements.hudTimerPill?.classList?.toggle('is-low-time', snap.top.isLowTimeWarning);
      setTextIfChanged(elements.hudStatus, snap.top.status);

      setHiddenIfChanged(elements.hudPauseBtn, !snap.controls.pauseAllowed);

      if (snap.controls.isPlayingOrPaused) {
        setHiddenIfChanged(
          elements.lowHealthPill,
          !snap.status.lowHealthWarning
        );
        setTextIfChanged(elements.levelWorldTag, snap.progress.worldTagText);
        setTextIfChanged(elements.roundLabel, snap.progress.bannerRoundText);
        setTextIfChanged(elements.objectiveLabel, snap.progress.objectiveText);
        setTextIfChanged(elements.levelProgressText, snap.progress.progressSummaryText);

        if (elements.levelProgressFill) {
          const w = `${snap.progress.progressPercent}%`;
          if (elements.levelProgressFill.style.width !== w) {
            elements.levelProgressFill.style.width = w;
          }
        }

        if (elements.progressLabel) {
          setHiddenIfChanged(elements.progressLabel, false);
          setTextIfChanged(elements.progressLabel, snap.progress.bannerProgressText);
        }

        if (elements.comboLabel) {
          setHiddenIfChanged(elements.comboLabel, false);
          setTextIfChanged(elements.comboLabel, `Combo: ${snap.status.comboText}`);
        }

        setTextIfChanged(elements.mistakesLabel, snap.status.mistakesText);

        if (elements.missedLabel) {
          setHiddenIfChanged(elements.missedLabel, snap.sections.isMemoryMode);
          if (!snap.sections.isMemoryMode) {
            setTextIfChanged(elements.missedLabel, `Missed: ${snap.status.missedNotes}`);
          }
        }

        if (elements.shieldHudPill) {
          setHiddenIfChanged(elements.shieldHudPill, !snap.status.shieldActive);
        }

        setHiddenIfChanged(elements.pauseBtn, !snap.controls.pauseAllowed);

        if (elements.beatIndicatorPill) {
          setTextIfChanged(elements.beatIndicatorPill, snap.rhythm.bpmText);
          elements.beatIndicatorPill.classList?.toggle('is-beat', snap.rhythm.isBeat);
        }

        setHiddenIfChanged(elements.sequenceRow, !snap.sections.isSequenceMode);
        setHiddenIfChanged(elements.laneRow, !snap.sections.isLaneMode);
        setHiddenIfChanged(elements.memoryRow, !snap.sections.isMemoryMode);
        setHiddenIfChanged(elements.cosmicRow, !snap.sections.isCosmicMode);
        setHiddenIfChanged(elements.finalProgressRow, !snap.sections.isLevel5);

        if (snap.sections.isLevel5) {
          setTextIfChanged(elements.finalStageFeedback, state.finalFeedback || '');
          setTextIfChanged(
            elements.finalStagesDoneLabel,
            `Stages: ${snap.levelSpecific.completedStagesCount} / ${snap.levelSpecific.totalStages}`
          );
          if (elements.finalOverallProgressFill) {
            const w = `${snap.levelSpecific.overallProgressPercent}%`;
            if (elements.finalOverallProgressFill.style.width !== w) {
              elements.finalOverallProgressFill.style.width = w;
            }
          }
        }

        const showSlowMo = snap.powerUps.slowMotionActive;
        const showShield = snap.powerUps.shieldActive;
        const showMsg = Boolean(snap.powerUps.recentTimer > 0 && snap.powerUps.recentMessage);

        if (elements.slowMoPill) {
          setHiddenIfChanged(elements.slowMoPill, !showSlowMo);
          if (showSlowMo) {
            setTextIfChanged(elements.slowMoPill, `Slow-Mo: ${snap.powerUps.slowMotionTimer.toFixed(1)}s`);
          }
        }
        setHiddenIfChanged(elements.shieldPill, !showShield);
        if (elements.powerUpMsgPill) {
          setHiddenIfChanged(elements.powerUpMsgPill, !showMsg);
          if (showMsg) {
            setTextIfChanged(elements.powerUpMsgPill, snap.powerUps.recentMessage);
          }
        }
        setHiddenIfChanged(elements.powerUpBar, !(showSlowMo || showShield || showMsg));
      } else {
        setHiddenIfChanged(elements.powerUpBar, true);
      }

      prevSnapshot = snap;
      return snap;
    },

    getLastSnapshot() {
      return prevSnapshot;
    },
  };
}
