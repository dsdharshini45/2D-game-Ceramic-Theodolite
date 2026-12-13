"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const angleSlider = document.getElementById("angle-slider");
const angleReadout = document.getElementById("angle-readout");
const heatReadout = document.getElementById("heat-readout");
const heatMeter = document.getElementById("heat-meter");
const heatFill = document.getElementById("heat-fill");
const heatBand = document.getElementById("heat-band");
const heatRange = document.getElementById("heat-range");
const progressValue = document.getElementById("progress-value");
const gameMessage = document.getElementById("game-message");
const fireButton = document.getElementById("fire-button");
const nextLevelButton = document.getElementById("next-level-button");
const thermalPanel = document.getElementById("thermal-panel");
const thermalMeter = document.getElementById("thermal-meter");
const thermalFill = document.getElementById("thermal-fill");
const thermalStatus = document.getElementById("thermal-status");
const thermalHint = document.getElementById("thermal-hint");
const levelResult = document.getElementById("level-result");
const resultKicker = document.getElementById("result-kicker");
const resultTitle = document.getElementById("result-title");
const resultSummary = document.getElementById("result-summary");
const resultScore = document.getElementById("result-score");
const resultBonus = document.getElementById("result-bonus");
const retryLevelButton = document.getElementById("retry-level-button");
const resultNextButton = document.getElementById("result-next-button");
const bridgeObjective = document.getElementById("bridge-objective");
const bridgeInstructions = document.getElementById("bridge-instructions");
const vaultObjective = document.getElementById("vault-objective");
const vaultInstructions = document.getElementById("vault-instructions");
const alignmentFeedback = document.getElementById("alignment-feedback");
const alignmentFeedbackText = document.getElementById("alignment-feedback-text");
const beginnerHazardWarning = document.getElementById("beginner-hazard-warning");
const beginnerHazardWarningText = document.getElementById("beginner-hazard-warning-text");
const foundryWarning = document.getElementById("foundry-warning");
const foundryWarningText = document.getElementById("foundry-warning-text");
const scoutControls = document.getElementById("scout-controls");
const scoutPositionReadout = document.getElementById("scout-position");
const gameTitle = document.getElementById("game-title");
const mainMenu = document.getElementById("main-menu");
const gameScreen = document.getElementById("game-screen");
const menuCanvas = document.getElementById("menu-kiln");
const menuContext = menuCanvas.getContext("2d");
const menuDialog = document.getElementById("menu-dialog");
const dialogTitle = document.getElementById("dialog-title");
const dialogEyebrow = document.getElementById("dialog-eyebrow");
const dialogContent = document.getElementById("dialog-content");
const soundButton = document.getElementById("menu-sound");
const soundLabel = document.getElementById("sound-label");
const progressLabel = document.getElementById("progress-label");
const scoreReadout = document.getElementById("score-readout");
const scoreValue = document.getElementById("score-value");
const scoreLabel = document.getElementById("score-label");
const scoreMax = document.getElementById("score-max");
const beginnerObjective = document.getElementById("beginner-objective");
const foundryObjective = document.getElementById("foundry-objective");
const glazeSection = document.getElementById("glaze-section");
const heatSection = document.getElementById("heat-section");

const WIDTH = 960;
const HEIGHT = 540;
const ANGLE_MIN = 15;
const ANGLE_MAX = 80;
const HEAT_MIN = 25;
const HEAT_MAX = 100;
const AIM_TOLERANCE = 4;
const FOUNDRY_AIM_TOLERANCE = 3;
const BEGINNER_AIM_TOLERANCE = 6;
const BEGINNER_START_ANGLE = 28;
const BEGINNER_MAX_SCORE = 600;
const BEGINNER_TARGETS = [
  { angle: 22, y: 338, label: "A" },
  { angle: 43, y: 320, label: "B" },
  { angle: 62, y: 326, label: "C" },
  { angle: 78, y: 218, label: "D" }
];
const BEGINNER_OBSTACLES = [
  { x: 314, y: 286, width: 58, height: 54, label: "ARCH" },
  { x: 496, y: 410, width: 92, height: 42, label: "SCREEN" },
  { x: 674, y: 420, width: 64, height: 40, label: "SILOS" }
];
const BEGINNER_MOVING_BARRIERS = [
  { baseX: 382, y: 318, width: 72, height: 18, axis: "x", range: 42, speed: 0.75, label: "SWIVEL" },
  { x: 588, baseY: 244, width: 18, height: 82, axis: "y", range: 48, speed: 0.62, label: "SHUTTER" }
];
const BEGINNER_HAZARDS = [
  { x: 372, y: 410, width: 78, height: 24, label: "EMBER VENT A" },
  { x: 690, y: 388, width: 72, height: 24, label: "EMBER VENT B" }
];
const THERMAL_WARNING_TIME = 36;
const THERMAL_CRITICAL_TIME = 60;
const THERMAL_STAGES = [
  { threshold: 0, label: "I", rate: 1 },
  { threshold: 18, label: "II", rate: 1.25 },
  { threshold: 36, label: "III", rate: 1.5 }
];
const LEVEL_TWO_MAX_SCORE = 1000;
const ANCHOR_SCORE = 150;
const VIADUCT_SCORE = 50;
const THERMAL_TIME_SCORE = 5;
const VAULT_CRITICAL_TIME = 48;
const VAULT_WARNING_TIME = 36;
const VAULT_ANCHOR_SCORE = 120;
const VAULT_VIADUCT_SCORE = 60;
const VAULT_TIME_SCORE = 5;
const VAULT_MAX_TIME_BONUS = 150;
const THERMAL_CRITICAL_AREAS = [
  { x: 322, y: 430, label: "GAP ONE" },
  { x: 685, y: 430, label: "GAP TWO" }
];
const CRACKED_PLATFORMS = [
  { x: 105, y: 365, width: 225, height: 32 },
  { x: 410, y: 332, width: 150, height: 32 },
  { x: 680, y: 365, width: 190, height: 32 }
];
const CRACKED_CHASMS = [
  { x: 330, width: 80, top: 365 },
  { x: 560, width: 120, top: 332 }
];
const CRACKED_ANCHORS = [
  { id: "A", angle: 25.8, x: 330, y: 365, platform: 0, side: "right" },
  { id: "B", angle: 36, x: 410, y: 332, platform: 1, side: "left" },
  { id: "C", angle: 55.1, x: 560, y: 332, platform: 1, side: "right" },
  { id: "D", angle: 70.4, x: 680, y: 365, platform: 2, side: "left" }
];
const CRACKED_ANCHOR_RADIUS = 5.5;
const VAULT_PLATFORMS = [
  { x: 120, y: 372, width: 130, height: 34 },
  { x: 340, y: 336, width: 95, height: 34 },
  { x: 530, y: 374, width: 90, height: 34 },
  { x: 735, y: 330, width: 130, height: 34 }
];
const VAULT_CHASMS = [
  { x: 250, width: 90, top: 372 },
  { x: 435, width: 95, top: 336 },
  { x: 620, width: 115, top: 374 }
];
const VAULT_ANCHORS = [
  { id: "A", angle: 15.6, x: 250, y: 372, platform: 0, side: "right" },
  { id: "B", angle: 27.1, x: 340, y: 336, platform: 1, side: "left" },
  { id: "C", angle: 39.2, x: 435, y: 336, platform: 1, side: "right" },
  { id: "D", angle: 51.3, x: 530, y: 374, platform: 2, side: "left" },
  { id: "E", angle: 62.8, x: 620, y: 374, platform: 2, side: "right" },
  { id: "F", angle: 77.4, x: 735, y: 330, platform: 3, side: "left" }
];
const VAULT_ANCHOR_RADIUS = 3.5;
const LEVEL_THREE_MAX_SCORE = 1050;
const GRAND_KILN_PLATFORMS = [
  { x: 95, y: 380, width: 150, height: 36 },
  { x: 400, y: 320, width: 70, height: 36 },
  { x: 585, y: 365, width: 70, height: 36 },
  { x: 755, y: 310, width: 155, height: 36 }
];
const GRAND_KILN_CHASMS = [
  { x: 245, width: 155, top: 380 },
  { x: 470, width: 115, top: 320 },
  { x: 655, width: 100, top: 365 }
];
const GRAND_KILN_BARRIERS = [
  { baseX: 430, y: 400, width: 86, height: 12, axis: "x", range: 230, speed: 0.72, label: "CROWN SWEEP" },
  { x: 185, baseY: 350, width: 14, height: 60, axis: "y", range: 90, speed: 0.46, phase: -Math.PI / 2, label: "FOG SHUTTER" }
];
const GRAND_KILN_ANCHORS = [
  { id: "A", angle: 15, x: 245, y: 380, platform: 0, side: "right" },
  { id: "B", angle: 34.75, x: 400, y: 320, platform: 1, side: "left" },
  { id: "C", angle: 43.63, x: 470, y: 320, platform: 1, side: "right" },
  { id: "D", angle: 58.33, x: 585, y: 365, platform: 2, side: "left" },
  { id: "E", angle: 67.25, x: 655, y: 365, platform: 2, side: "right" },
  { id: "F", angle: 80, x: 755, y: 310, platform: 3, side: "left" }
];
const GRAND_KILN_ANCHOR_RADIUS = 4;
const GRAND_KILN_CRITICAL_TIME = 72;
const GRAND_KILN_WARNING_TIME = 46;
const GRAND_KILN_FOG_PERIOD = 14;
const GRAND_KILN_FOG_WARNING_START = 4.5;
const GRAND_KILN_FOG_DENSE_START = 5.8;
const GRAND_KILN_FOG_CLEAR_START = 9.6;
const GRAND_KILN_ANCHOR_SCORE = 190;
const GRAND_KILN_VIADUCT_SCORE = 90;
const GRAND_KILN_TIME_SCORE = 4;
const GRAND_KILN_MAX_TIME_BONUS = 280;
const GRAND_KILN_MAX_SCORE = 1690;
const FOUNDRY_MAX_SCORE = 1000;
const FOUNDRY_BARRIERS = [
  { baseX: 260, y: 320, width: 90, height: 16, axis: "x", range: 92, speed: 0.88, label: "PENDULUM GATE" },
  { x: 545, baseY: 338, width: 18, height: 82, axis: "y", range: 46, speed: 1.04, label: "SLIDING SHUTTER" }
];
const AIM_EASING_SPEED = 10;
const SCOUT_RADIUS = 8;
const SCOUT_STEP = 16;
const SCOUT_START_X = 160;
const SCOUT_EXIT_X = 835;
const THERMAL_CRACKS = [
  { delay: 0, points: [[960, 529], [914, 519], [879, 493], [839, 502], [808, 482], [778, 475], [755, 449]] },
  { delay: 0.12, points: [[960, 487], [923, 482], [896, 460], [867, 458], [841, 438], [807, 444], [778, 475]] },
  { delay: 0, points: [[0, 532], [49, 523], [81, 503], [108, 510], [128, 500], [161, 488], [201, 492]] },
  { delay: 0, points: [[365, 540], [407, 526], [439, 533], [472, 511], [507, 500], [550, 504], [589, 480]] },
  { delay: 0.39, points: [[518, 540], [542, 524], [574, 531], [604, 512], [641, 516], [675, 489], [716, 494], [755, 449]] },
  { delay: 0.53, points: [[0, 480], [45, 480], [77, 465], [109, 469], [128, 500]] }
];
const GLAZES = {
  celadon: { color: "#91aa88", dark: "#536e5c", label: "Celadon" },
  iron: { color: "#c78355", dark: "#754b39", label: "Iron ash" },
  cobalt: { color: "#819cb7", dark: "#455d7c", label: "Cobalt" }
};

const LEVELS = [
  {
    name: "The Beginner's Kiln",
    icon: "◒",
    difficulty: "Beginner",
    description: "Learn to aim the theodolite and connect four glowing kiln targets in sequence.",
    room: "THE BEGINNER'S KILN",
    objectiveCount: 4,
    objectiveLabel: "TARGETS",
    vessels: []
  },
  {
    name: "Cracked Chamber",
    icon: "⌁",
    difficulty: "Steady",
    description: "Build two laser viaducts across hot chasms, then guide the kiln scout to the exit.",
    room: "CRACKED CHAMBER",
    objectiveCount: 4,
    objectiveLabel: "ANCHORS",
    vessels: []
  },
  {
    name: "Cobalt Crossing",
    icon: "◈",
    difficulty: "Focused",
    description: "Lock six laser targets in order to span three chasms through a fogbound cobalt vault.",
    room: "COBALT VAULT",
    objectiveCount: 6,
    objectiveLabel: "TARGETS",
    vessels: []
  },
  {
    name: "Pendulum Foundry",
    icon: "⟲",
    difficulty: "Advanced",
    description: "Fire five precision vessels while moving gates cross the sight line. Score up to 1,000 points and open the Ashen Kiln.",
    room: "PENDULUM FOUNDRY",
    objectiveCount: 5,
    objectiveLabel: "FIRINGS",
    vessels: [
      { angle: 22, glaze: "cobalt", minHeat: 48, maxHeat: 56 },
      { angle: 35, glaze: "celadon", minHeat: 61, maxHeat: 69 },
      { angle: 48, glaze: "iron", minHeat: 70, maxHeat: 78 },
      { angle: 62, glaze: "cobalt", minHeat: 78, maxHeat: 86 },
      { angle: 76, glaze: "celadon", minHeat: 86, maxHeat: 94 }
    ]
  },
  {
    name: "Ashen Kiln",
    icon: "≋",
    difficulty: "Demanding",
    description: "Austere ash glazes leave little room for a wavering sight or flame.",
    room: "ASHEN KILN",
    vessels: [
      { angle: 18, glaze: "iron", minHeat: 56, maxHeat: 66 },
      { angle: 42, glaze: "cobalt", minHeat: 69, maxHeat: 78 },
      { angle: 62, glaze: "celadon", minHeat: 80, maxHeat: 88 }
    ]
  },
  {
    name: "Grand Kiln",
    icon: "✺",
    difficulty: "Master",
    description: "Read the fog and time moving golden gates while linking six nodes across deep chasms. Guide the scout to the crown before eruption.",
    room: "THE GRAND KILN",
    objectiveCount: 6,
    objectiveLabel: "NODES",
    vessels: []
  }
];
const LEVEL_PROGRESS_KEY = "ceramic-theodolite-level-progress-v2";
const PREVIOUS_LEVEL_PROGRESS_KEY = "ceramic-theodolite-level-progress-v1";

let vessels = LEVELS[0].vessels;
let unlockedLevel = 1;
let completedLevels = [];
let progressStorageAvailable = true;

const state = {
  selectedLevel: 0,
  angle: 27,
  aimTargetAngle: 27,
  heat: 58,
  heatMode: "hold",
  glaze: "celadon",
  completed: 0,
  attempts: 0,
  score: 0,
  timeBonus: 0,
  bridgeSpans: [],
  vaultSpans: [],
  scoutX: SCOUT_START_X,
  scoutY: CRACKED_PLATFORMS[0].y,
  crackElapsed: 0,
  crackWarningShown: false,
  message: "Set the sight, choose a glaze, and fire when the kiln is ready.",
  finished: false,
  won: false,
  failed: false,
  elapsed: 0,
  victoryElapsed: 0,
  barrierElapsed: 0,
  hudElapsed: 0,
  particles: [],
  soundEnabled: false
};

function loadLevelProgress() {
  try {
    let savedProgress = window.localStorage.getItem(LEVEL_PROGRESS_KEY);
    const shouldMigrate = savedProgress === null;
    if (shouldMigrate) savedProgress = window.localStorage.getItem(PREVIOUS_LEVEL_PROGRESS_KEY);
    if (!savedProgress) return;
    const savedLevels = new Set(savedProgress
      .split(",")
      .map(Number)
      .filter((level) => Number.isInteger(level) && level >= 1 && level <= (shouldMigrate ? LEVELS.length - 1 : LEVELS.length))
      .map((level) => shouldMigrate && level >= 3 ? level + 1 : level));
    completedLevels = Array.from(savedLevels).sort((a, b) => a - b);
    unlockedLevel = Math.min(LEVELS.length, Math.max(1, ...completedLevels) + 1);
    if (shouldMigrate) window.localStorage.setItem(LEVEL_PROGRESS_KEY, completedLevels.join(","));
  } catch (error) {
    progressStorageAvailable = false;
    console.warn("Level progress could not be loaded from browser storage.", error);
  }
}

function saveLevelProgress() {
  try {
    window.localStorage.setItem(LEVEL_PROGRESS_KEY, completedLevels.join(","));
  } catch (error) {
    progressStorageAvailable = false;
    console.error("Level progress could not be saved to browser storage.", error);
  }
}

function activeVessel() {
  return vessels[state.completed] || null;
}

function isFoundryLevel() {
  return state.selectedLevel === 3;
}

function getFoundryMovingBarriers() {
  return FOUNDRY_BARRIERS.map((barrier) => {
    const offset = reducedMotionPreference.matches
      ? barrier.range
      : Math.sin(state.elapsed * barrier.speed) * barrier.range;
    return barrier.axis === "x"
      ? { ...barrier, x: barrier.baseX + offset }
      : { ...barrier, y: barrier.baseY + offset };
  });
}

function getGrandKilnMovingBarriers() {
  return GRAND_KILN_BARRIERS.map((barrier) => {
    const offset = reducedMotionPreference.matches
      ? barrier.range
      : Math.sin(state.elapsed * barrier.speed + (barrier.phase || 0)) * barrier.range;
    return barrier.axis === "x"
      ? { ...barrier, x: barrier.baseX + offset }
      : { ...barrier, y: barrier.baseY + offset };
  });
}

function getGrandKilnFogCycle() {
  if (reducedMotionPreference.matches) return { dense: false, warning: false };
  const cycle = state.elapsed % GRAND_KILN_FOG_PERIOD;
  return {
    dense: cycle >= GRAND_KILN_FOG_DENSE_START && cycle < GRAND_KILN_FOG_CLEAR_START,
    warning: cycle >= GRAND_KILN_FOG_WARNING_START && cycle < GRAND_KILN_FOG_DENSE_START
  };
}

function isGrandKilnLaserBlocked() {
  const anchor = getRouteGeometry().anchors[state.completed];
  if (!anchor) return false;
  const origin = { x: 128, y: 442 };
  const destination = { x: targetX(state.angle), y: anchor.y };
  return getGrandKilnMovingBarriers().some((barrier) =>
    segmentIntersectsRect(origin, destination, barrier)
  );
}

function isFoundryLaserBlocked() {
  const origin = { x: 128, y: 442 };
  const destination = { x: targetX(state.angle), y: 314 };
  return getFoundryMovingBarriers().some((barrier) =>
    segmentIntersectsRect(origin, destination, barrier)
  );
}

function isLaserRouteLevel() {
  return state.selectedLevel === 1 || state.selectedLevel === 2 || isGrandKilnLevel();
}

function isVaultLevel() {
  return state.selectedLevel === 2;
}

function isGrandKilnLevel() {
  return state.selectedLevel === 5;
}

function getRouteGeometry() {
  const isGrand = isGrandKilnLevel();
  const isVault = isVaultLevel();
  return {
    anchors: isGrand ? GRAND_KILN_ANCHORS : isVault ? VAULT_ANCHORS : CRACKED_ANCHORS,
    platforms: isGrand ? GRAND_KILN_PLATFORMS : isVault ? VAULT_PLATFORMS : CRACKED_PLATFORMS,
    chasms: isGrand ? GRAND_KILN_CHASMS : isVault ? VAULT_CHASMS : CRACKED_CHASMS,
    spans: isGrand || isVault ? state.vaultSpans : state.bridgeSpans,
    radius: isGrand ? GRAND_KILN_ANCHOR_RADIUS : isVault ? VAULT_ANCHOR_RADIUS : CRACKED_ANCHOR_RADIUS
  };
}

function routeCriticalTime() {
  return isGrandKilnLevel()
    ? GRAND_KILN_CRITICAL_TIME
    : isVaultLevel() ? VAULT_CRITICAL_TIME : THERMAL_CRITICAL_TIME;
}

function routeWarningTime() {
  return isGrandKilnLevel()
    ? GRAND_KILN_WARNING_TIME
    : isVaultLevel() ? VAULT_WARNING_TIME : THERMAL_WARNING_TIME;
}

function setMessage(message) {
  state.message = message;
  gameMessage.textContent = message;
}

const BACKGROUND_MUSIC = [
  { pads: [110, 164.81, 220], melody: [440, 392, 329.63, 392] },
  { pads: [87.31, 130.81, 174.61], melody: [349.23, 392, 440, 523.25] },
  { pads: [130.81, 164.81, 196], melody: [392, 329.63, 261.63, 329.63] },
  { pads: [98, 146.83, 196], melody: [392, 440, 493.88, 440] }
];
let audioContext = null;
let masterGain = null;
let musicGain = null;
let musicTimer = null;
let musicStep = 0;
const musicSources = new Set();

function ensureAudioGraph() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return false;
  if (audioContext) return true;

  try {
    audioContext = new AudioContextConstructor();
  } catch (error) {
    console.error("Background audio could not be initialized.", error);
    return false;
  }
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.0001;
  masterGain.connect(audioContext.destination);
  musicGain = audioContext.createGain();
  musicGain.gain.value = 1;
  musicGain.connect(masterGain);
  return true;
}

function scheduleMusicTone(frequency, start, duration, volume, waveform, attack) {
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, start);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + attack);
  envelope.gain.setValueAtTime(volume, start + duration * 0.65);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope);
  envelope.connect(musicGain);
  oscillator.onended = () => {
    musicSources.delete(oscillator);
    oscillator.disconnect();
    envelope.disconnect();
  };
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
  musicSources.add(oscillator);
}

function scheduleBackgroundMusic() {
  if (!state.soundEnabled || !audioContext || musicTimer !== null) return;
  const chord = BACKGROUND_MUSIC[musicStep % BACKGROUND_MUSIC.length];
  const start = audioContext.currentTime + 0.04;
  chord.pads.forEach((frequency, index) => {
    scheduleMusicTone(frequency, start, 4.35, [0.027, 0.012, 0.009][index], index === 1 ? "triangle" : "sine", 0.75);
  });
  chord.melody.forEach((frequency, index) => {
    scheduleMusicTone(frequency, start + 0.35 + index * 0.92, 0.72, 0.008, "sine", 0.025);
  });
  musicStep += 1;
  musicTimer = window.setTimeout(() => {
    musicTimer = null;
    scheduleBackgroundMusic();
  }, 4100);
}

function stopBackgroundMusic() {
  if (musicTimer !== null) {
    window.clearTimeout(musicTimer);
    musicTimer = null;
  }
  musicSources.forEach((oscillator) => oscillator.stop());
  musicSources.clear();
}

function syncSoundButton() {
  soundButton.setAttribute("aria-pressed", String(state.soundEnabled));
  soundButton.setAttribute(
    "aria-label",
    state.soundEnabled ? "Disable background music and sound effects" : "Enable background music and sound effects"
  );
  soundLabel.textContent = state.soundEnabled ? "Audio on" : "Audio off";
  document.getElementById("sound-icon").textContent = state.soundEnabled ? "♫" : "♪";
}

function setSoundEnabled(enabled) {
  if (enabled === state.soundEnabled) return;
  if (!enabled) {
    state.soundEnabled = false;
    syncSoundButton();
    if (audioContext && masterGain) {
      masterGain.gain.cancelScheduledValues(audioContext.currentTime);
      masterGain.gain.setTargetAtTime(0.0001, audioContext.currentTime, 0.06);
      stopBackgroundMusic();
    }
    return;
  }
  if (!ensureAudioGraph()) {
    soundLabel.textContent = "Audio unavailable";
    soundButton.setAttribute("aria-label", "Audio playback is unavailable in this browser");
    return;
  }

  state.soundEnabled = true;
  syncSoundButton();
  masterGain.gain.cancelScheduledValues(audioContext.currentTime);
  masterGain.gain.setTargetAtTime(0.48, audioContext.currentTime, 0.1);
  audioContext.resume().then(() => {
    if (!state.soundEnabled) return;
    scheduleBackgroundMusic();
    playUiSound(620, 0.12);
  }).catch((error) => {
    console.warn("Background audio could not be resumed.", error);
  });
}

function playUiSound(frequency, duration) {
  if (!state.soundEnabled) return;
  if (!ensureAudioGraph()) return;
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      console.warn("A sound effect could not be resumed.", error);
    });
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const start = audioContext.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.72, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.07, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function spawnParticleBurst(x, y, count, color) {
  if (reducedMotionPreference.matches) return;
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2 + state.elapsed * 0.7;
    const speed = 28 + (index * 37) % 76;
    const life = 0.55 + (index % 5) * 0.12;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 16,
      life,
      maxLife: life,
      size: 1.2 + (index % 3) * 0.65,
      color
    });
  }
  if (state.particles.length > 220) state.particles.splice(0, state.particles.length - 220);
}

function updateParticleEffects(delta) {
  for (const particle of state.particles) {
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vy += 34 * delta;
    particle.life -= delta;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
}

function drawParticleEffects() {
  if (!state.particles.length) return;
  const ctx = context;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  state.particles.forEach((particle) => {
    const opacity = Math.max(0, particle.life / particle.maxLife);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = particle.color;
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * opacity, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function showMenuDialog(kind) {
  menuDialog.classList.toggle("is-level-picker", kind === "levels");
  if (kind === "levels") {
    dialogEyebrow.textContent = "SELECT A FIELD NOTE";
    dialogTitle.textContent = "Choose your level";
    const levelCards = LEVELS.map((level, index) => {
      const levelNumber = index + 1;
      const isLocked = levelNumber > unlockedLevel;
      const isCompleted = completedLevels.includes(levelNumber);
      const stateLabel = isLocked ? "LOCKED" : isCompleted ? "CLEARED" : "AVAILABLE";
      const accessibleState = isLocked ? "locked" : isCompleted ? "completed" : "unlocked";
      return `
        <button class="level-card${isLocked ? " is-locked" : ""}${isCompleted ? " is-completed" : ""}"
          type="button" data-level-index="${index}" ${isLocked ? "disabled" : ""}
          aria-label="Level ${levelNumber}: ${level.name}, ${level.difficulty} difficulty, ${accessibleState}">
          <span class="level-card-top">
            <span class="level-card-number">LEVEL ${levelNumber}</span>
            <span class="level-card-status">${stateLabel}</span>
          </span>
          <span class="level-card-icon level-icon-${levelNumber}" aria-hidden="true">${level.icon}</span>
          <span class="level-card-name">${level.name}</span>
          <span class="level-card-difficulty">${level.difficulty.toUpperCase()} · ${level.objectiveCount || level.vessels.length} ${level.objectiveLabel || "FIRINGS"}</span>
          <span class="level-card-description">${level.description}</span>
          <span class="level-card-action">${isLocked ? "Complete the previous level" : isCompleted ? "Play again" : "Begin level"} <span aria-hidden="true">${isLocked ? "⌑" : "→"}</span></span>
        </button>`;
    }).join("");
    const persistenceNote = progressStorageAvailable
      ? "Level progress is saved in this browser."
      : "Browser storage is unavailable; unlocks last only for this visit.";
    dialogContent.innerHTML = `
      <p class="dialog-copy">Complete each chamber to unlock the next. Every field note brings a different kiln challenge.</p>
      <div class="level-grid">${levelCards}</div>
      <div class="level-selection-footer">
        <p class="level-storage-note">${persistenceNote}</p>
        <button class="dialog-action dialog-action-secondary" id="level-back" type="button"><span aria-hidden="true">←</span> Back</button>
      </div>`;
  } else if (kind === "instructions") {
    dialogEyebrow.textContent = "A MOMENT BEFORE THE SURVEY";
    dialogTitle.textContent = "How to play";
    dialogContent.innerHTML = `
      <p class="dialog-copy">Follow each chamber's objective. Your controls and success conditions change with the field note.</p>
      <ol class="instruction-list">
        <li><span>01</span><span><strong>Beginner's Kiln.</strong> Plan and connect four elevated nodes in A → B → C → D order. Masonry obstacles can block the laser, so find a clear sight line before locking.</span></li>
        <li><span>02</span><span><strong>Cracked Chamber.</strong> Aim at A → B, then C → D. Wait for the green ALIGNED signal before locking each node to build the viaducts.</span></li>
        <li><span>03</span><span><strong>Cobalt Crossing.</strong> Lock A → B, C → D, and E → F to span three chasms, then guide the scout to the exit before the vault collapses. Precise anchors, completed spans, and a fast escape earn up to 1,050 points.</span></li>
        <li><span>04</span><span><strong>Pendulum Foundry.</strong> Fire five vessels within 3° of their bearing using the correct glaze and heat. Moving shutters block the laser; wait for a clear sight line. Precise shots score up to 1,000 points and unlock the Ashen Kiln.</span></li>
        <li><span>05</span><span><strong>Ashen Kiln.</strong> Match each vessel's bearing, glaze, and heat range. Use ← / → to aim, 1 / 2 / 3 for glaze, ↑ / ↓ for heat, then Space to fire.</span></li>
        <li><span>06</span><span><strong>Grand Kiln.</strong> Read fog banks and time moving golden gates while linking A → B, C → D, and E → F across three deep gulfs. Reach the crown before eruption.</span></li>
      </ol>
      <div class="dialog-actions"><button class="dialog-action" id="instructions-play" type="button">Ready to fire</button></div>`;
  } else {
    dialogEyebrow.textContent = "LEAVE THE FIRING ROOM";
    dialogTitle.textContent = "Step away from the kiln?";
    dialogContent.innerHTML = `
      <p class="dialog-copy">Your survey progress will stay here until you close this tab. The browser may not allow a game page to close itself.</p>
      <div class="dialog-actions">
        <button class="dialog-action dialog-action-secondary" id="stay-here" type="button">Stay awhile</button>
        <button class="dialog-action" id="close-tab" type="button">Close tab</button>
      </div>
      <p class="exit-notice" id="exit-notice" aria-live="polite"></p>`;
  }
  menuDialog.showModal();
}

function startSurvey(levelIndex = 0) {
  state.selectedLevel = levelIndex;
  vessels = LEVELS[levelIndex].vessels;
  const isBeginnerLevel = levelIndex === 0;
  const isCrackedLevel = levelIndex === 1;
  const isVault = levelIndex === 2;
  const isFoundry = levelIndex === 3;
  const isGrand = levelIndex === 5;
  const isRouteLevel = isCrackedLevel || isVault || isGrand;
  gameScreen.classList.toggle("is-beginner-level", isBeginnerLevel);
  gameScreen.classList.toggle("is-cracked-level", isRouteLevel);
  gameScreen.classList.toggle("is-vault-level", isVault);
  gameScreen.classList.toggle("is-grand-kiln-level", isGrand);
  beginnerObjective.hidden = !isBeginnerLevel;
  foundryObjective.hidden = !isFoundry;
  foundryWarning.hidden = !isFoundry && !isGrand;
  bridgeObjective.hidden = !isCrackedLevel;
  vaultObjective.hidden = !isVault && !isGrand;
  document.getElementById("vault-title").textContent = isGrand ? "GOLDEN VIADUCTS" : "COBALT ROUTE";
  vaultObjective.querySelector(".micro-label").textContent = isGrand
    ? "3 DEEP SPANS · 6 NODES"
    : "A → B · C → D · E → F";
  if (isGrand) {
    const grandTargetNames = ["First crown ledge", "North landing", "North rim", "Deep landing", "East rim", "Crown platform"];
    vaultObjective.querySelectorAll("li span:nth-child(2)").forEach((label, index) => {
      label.textContent = grandTargetNames[index];
    });
  } else if (isVault) {
    const vaultTargetNames = ["West lip", "High ledge", "High lip", "Deep ledge", "Deep lip", "Exit ledge"];
    vaultObjective.querySelectorAll("li span:nth-child(2)").forEach((label, index) => {
      label.textContent = vaultTargetNames[index];
    });
  }
  alignmentFeedback.hidden = false;
  scoutControls.hidden = !isRouteLevel;
  scoreReadout.hidden = !isBeginnerLevel && !isRouteLevel && !isFoundry;
  thermalPanel.hidden = !isRouteLevel;
  angleSlider.step = isRouteLevel ? "0.01" : "0.1";
  glazeSection.hidden = isBeginnerLevel || isRouteLevel;
  heatSection.hidden = isBeginnerLevel || isRouteLevel;
  document.getElementById("alignment-label").textContent = isBeginnerLevel ? "Aiming scope" : isGrand ? "Crown aim" : isRouteLevel ? "Anchor aim" : isFoundry ? "Gate timing" : "Alignment";
  document.getElementById("legend-aim-label").textContent = isBeginnerLevel || isRouteLevel ? "LASER SIGHT" : "SIGHT LINE";
  document.getElementById("legend-target-label").textContent = isBeginnerLevel ? "KILN NODE" : isGrand ? "GOLDEN NODE" : isRouteLevel ? isVault ? "VAULT ANCHOR" : "BRIDGE ANCHOR" : "ACTIVE VESSEL";
  document.getElementById("angle-hint").textContent = isBeginnerLevel ? "← → AIM SCOPE" : "← → ANGLE";
  document.getElementById("scout-hint").hidden = !isRouteLevel;
  document.getElementById("panel-title").textContent = isBeginnerLevel ? "AIMING CONSOLE" : isGrand ? "GRAND KILN CONSOLE" : isRouteLevel ? isVault ? "VAULT CONSOLE" : "VIADUCT CONSOLE" : isFoundry ? "FOUNDRY CONSOLE" : "SURVEY CONSOLE";
  document.getElementById("control-panel").setAttribute("aria-label", isRouteLevel ? isGrand ? "Grand Kiln golden bridge and scout controls" : "Viaduct and kiln scout controls" : isBeginnerLevel || isFoundry ? "Theodolite aiming controls" : "Firing controls");
  document.getElementById("restart-label").textContent = isBeginnerLevel || isRouteLevel || isFoundry ? "Restart level" : "Restart survey";
  document.getElementById("fuel-hint").hidden = isBeginnerLevel || isRouteLevel;
  document.getElementById("vent-hint").hidden = isBeginnerLevel || isRouteLevel;
  canvas.setAttribute(
    "aria-label",
    isBeginnerLevel
      ? "The Beginner's Kiln: aim theodolite laser at targets A, B, C, and D"
      : isFoundry
        ? "Pendulum Foundry: fire five vessels while moving gates cross the laser sight line"
      : isGrand
        ? "Grand Kiln: solve six laser alignments through sweeping fog and moving gates, build three golden spans, then reach the crown before eruption"
      : isCrackedLevel
        ? "Cracked Chamber: build laser viaducts between ceramic platforms and guide the scout across two chasms"
        : isVault
          ? "Cobalt Crossing: lock six laser anchors to bridge three chasms and guide the scout to the exit before the vault collapses"
          : "A kiln room with ceramic vessels and a theodolite aiming line"
  );
  gameTitle.innerHTML = `Level ${levelIndex + 1} <span>· ${LEVELS[levelIndex].name}</span>`;
  restartGame();
  mainMenu.hidden = true;
  gameScreen.hidden = false;
  window.scrollTo(0, 0);
}

function drawMenuKiln(time) {
  const width = menuCanvas.clientWidth;
  const height = menuCanvas.clientHeight;
  if (!width || !height) return;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);
  if (menuCanvas.width !== pixelWidth || menuCanvas.height !== pixelHeight) {
    menuCanvas.width = pixelWidth;
    menuCanvas.height = pixelHeight;
  }

  const ctx = menuContext;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const scale = Math.max(height / 800, width / 1450);
  const centerX = width * 0.77;
  const centerY = height * 0.59;
  const kilnWidth = Math.min(width * 0.57, 700 * scale);
  const kilnHeight = Math.min(height * 0.82, 590 * scale);
  const left = centerX - kilnWidth / 2;
  const top = centerY - kilnHeight / 2;
  const pulse = 0.82 + Math.sin(time / 740) * 0.08 + Math.sin(time / 1370) * 0.05;

  const wall = ctx.createLinearGradient(left, top, left + kilnWidth, top + kilnHeight);
  wall.addColorStop(0, "#342b24");
  wall.addColorStop(0.48, "#57402e");
  wall.addColorStop(1, "#241e19");
  ctx.fillStyle = wall;
  roundedRect(ctx, left, top, kilnWidth, kilnHeight, 14 * scale);
  ctx.fill();

  ctx.strokeStyle = "rgba(231, 195, 150, 0.17)";
  ctx.lineWidth = Math.max(1, scale);
  roundedRect(ctx, left + 10 * scale, top + 10 * scale, kilnWidth - 20 * scale, kilnHeight - 20 * scale, 10 * scale);
  ctx.stroke();

  for (let row = 0; row < 7; row += 1) {
    const y = top + (38 + row * 57) * scale;
    ctx.strokeStyle = "rgba(235, 201, 164, 0.085)";
    ctx.lineWidth = Math.max(0.7, scale);
    ctx.beginPath();
    ctx.moveTo(left + (row % 2 ? 18 : 48) * scale, y);
    ctx.lineTo(left + kilnWidth - 22 * scale, y);
    ctx.stroke();
  }

  const mouthWidth = kilnWidth * 0.65;
  const mouthHeight = kilnHeight * 0.67;
  const mouthLeft = centerX - mouthWidth / 2;
  const mouthTop = top + kilnHeight * 0.24;
  const fireGlow = ctx.createRadialGradient(centerX, mouthTop + mouthHeight * 0.72, 4, centerX, mouthTop + mouthHeight * 0.72, mouthWidth * 0.82);
  fireGlow.addColorStop(0, `rgba(255, 169, 79, ${0.38 * pulse})`);
  fireGlow.addColorStop(0.48, `rgba(207, 89, 39, ${0.22 * pulse})`);
  fireGlow.addColorStop(1, "rgba(207, 89, 39, 0)");
  ctx.fillStyle = fireGlow;
  ctx.fillRect(mouthLeft - mouthWidth * 0.55, mouthTop - 20 * scale, mouthWidth * 2.1, mouthHeight * 1.5);

  ctx.fillStyle = "#181512";
  ctx.beginPath();
  ctx.moveTo(mouthLeft, mouthTop + mouthHeight);
  ctx.lineTo(mouthLeft, mouthTop + mouthWidth * 0.48);
  ctx.quadraticCurveTo(centerX, mouthTop - mouthWidth * 0.15, mouthLeft + mouthWidth, mouthTop + mouthWidth * 0.48);
  ctx.lineTo(mouthLeft + mouthWidth, mouthTop + mouthHeight);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(mouthLeft + 8 * scale, mouthTop + mouthHeight);
  ctx.lineTo(mouthLeft + 8 * scale, mouthTop + mouthWidth * 0.47);
  ctx.quadraticCurveTo(centerX, mouthTop - mouthWidth * 0.13, mouthLeft + mouthWidth - 8 * scale, mouthTop + mouthWidth * 0.47);
  ctx.lineTo(mouthLeft + mouthWidth - 8 * scale, mouthTop + mouthHeight);
  ctx.closePath();
  ctx.clip();

  const fireBase = mouthTop + mouthHeight * 0.89;
  const flameHeight = mouthHeight * 0.7 * pulse;
  const flame = ctx.createLinearGradient(0, fireBase - flameHeight, 0, fireBase);
  flame.addColorStop(0, "rgba(255, 204, 119, 0.1)");
  flame.addColorStop(0.43, "rgba(247, 137, 54, 0.62)");
  flame.addColorStop(1, "rgba(164, 56, 27, 0.86)");
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(mouthLeft, fireBase);
  ctx.quadraticCurveTo(mouthLeft + mouthWidth * 0.08, fireBase - flameHeight * 0.58, mouthLeft + mouthWidth * 0.24, fireBase - flameHeight * 0.36);
  ctx.quadraticCurveTo(mouthLeft + mouthWidth * 0.38, fireBase - flameHeight * (0.95 + Math.sin(time / 280) * 0.07), centerX, fireBase - flameHeight * 0.28);
  ctx.quadraticCurveTo(mouthLeft + mouthWidth * 0.65, fireBase - flameHeight * (0.88 + Math.sin(time / 360) * 0.08), mouthLeft + mouthWidth * 0.78, fireBase - flameHeight * 0.39);
  ctx.quadraticCurveTo(mouthLeft + mouthWidth * 0.94, fireBase - flameHeight * 0.64, mouthLeft + mouthWidth, fireBase - flameHeight * 0.34);
  ctx.lineTo(mouthLeft + mouthWidth, fireBase);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(236, 186, 128, 0.4)";
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(mouthLeft - 7 * scale, mouthTop + mouthHeight);
  ctx.lineTo(mouthLeft - 7 * scale, mouthTop + mouthWidth * 0.47);
  ctx.quadraticCurveTo(centerX, mouthTop - mouthWidth * 0.17, mouthLeft + mouthWidth + 7 * scale, mouthTop + mouthWidth * 0.47);
  ctx.lineTo(mouthLeft + mouthWidth + 7 * scale, mouthTop + mouthHeight);
  ctx.stroke();

  const shelfY = top + kilnHeight * 0.77;
  ctx.fillStyle = "#71563f";
  roundedRect(ctx, left + 24 * scale, shelfY, kilnWidth - 48 * scale, 11 * scale, 2 * scale);
  ctx.fill();
  ctx.fillStyle = "rgba(221, 175, 116, 0.18)";
  ctx.fillRect(left + 25 * scale, shelfY, kilnWidth - 50 * scale, Math.max(1, scale));

  const emberTime = time / 1000;
  for (let i = 0; i < 26; i += 1) {
    const phase = i * 2.399;
    const rise = (emberTime * (18 + (i % 5) * 5) + i * 31) % (height * 0.68);
    const x = centerX + Math.sin(phase + emberTime * 0.45) * mouthWidth * (0.28 + (i % 4) * 0.08);
    const y = fireBase - rise;
    const alpha = Math.max(0, 0.52 * (1 - rise / (height * 0.72)));
    ctx.fillStyle = `rgba(255, ${156 + (i % 3) * 25}, ${75 + (i % 4) * 16}, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, (0.8 + (i % 3) * 0.45) * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(231, 182, 110, 0.34)";
  ctx.font = `${Math.max(8, 10 * scale)}px monospace`;
  ctx.fillText("CONE 6  /  REDUCTION", left + 21 * scale, top + kilnHeight - 19 * scale);
}

function setAngle(value) {
  const requestedAngle = Number(value);
  if (!Number.isFinite(requestedAngle)) return;
  const angle = Math.max(ANGLE_MIN, Math.min(ANGLE_MAX, requestedAngle));
  state.aimTargetAngle = angle;
  angleSlider.value = String(angle);
  angleReadout.textContent = formatAngle(state.angle);
  updateAlignmentFeedback();
}

function formatAngle(angle) {
  return `${angle.toFixed(isLaserRouteLevel() ? 2 : 1)}°`;
}

function adjustAngle(direction, fine = false) {
  const step = isLaserRouteLevel() ? (fine ? 0.1 : 0.5) : (fine ? 0.1 : 1);
  setAngle(state.aimTargetAngle + direction * step);
}

function getCrackedAlignment() {
  const { anchors, radius } = getRouteGeometry();
  const anchor = anchors[state.completed];
  if (!anchor) return null;
  const horizontalError = Math.abs(targetX(state.angle) - anchor.x);
  const pixelsPerDegree = 510 / (ANGLE_MAX - ANGLE_MIN);
  return {
    anchor,
    horizontalError,
    errorDegrees: horizontalError / pixelsPerDegree,
    aligned: horizontalError <= radius
  };
}

function updateAlignmentFeedback() {
  alignmentFeedback.hidden = false;
  let status = "is-off";
  let message;
  if (state.selectedLevel === 0) {
    const target = BEGINNER_TARGETS[state.completed];
    if (state.won) {
      status = "is-aligned";
      message = "ALL TARGETS CONNECTED · GREAT AIM";
    } else if (target) {
      const error = Math.abs(state.angle - target.angle);
      const blocked = isBeginnerLaserBlocked(target);
      if (blocked) {
        status = "is-off";
        message = `LASER BLOCKED · CLEAR OBSTACLE FOR ${target.label}`;
      } else if (error <= BEGINNER_AIM_TOLERANCE) {
        status = "is-aligned";
        message = `ALIGNED TO ${target.label} · READY TO LOCK`;
      } else if (error <= BEGINNER_AIM_TOLERANCE * 2) {
        status = "is-near";
        message = `NEAR ${target.label} · ${error.toFixed(1)}° OFF`;
      } else {
        message = `AIM AT ${target.label} · ${error.toFixed(1)}° OFF`;
      }
    } else {
      status = "is-aligned";
      message = "ALL TARGETS CONNECTED";
    }
  } else if (isLaserRouteLevel()) {
    const alignment = getCrackedAlignment();
    if (state.won) {
      status = "is-aligned";
      message = isGrandKilnLevel()
        ? "GRAND KILN MASTERED · CROWN REACHED"
        : isVaultLevel() ? "COBALT ROUTE COMPLETE · EXIT REACHED" : "ROUTE COMPLETE · EXIT REACHED";
    } else if (state.failed) {
      message = isGrandKilnLevel()
        ? "GRAND KILN ERUPTION · RETRY LEVEL"
        : isVaultLevel() ? "VAULT BREACH · RETRY LEVEL" : "THERMAL BREACH · RESTART LEVEL";
    } else if (isGrandKilnLevel() && isGrandKilnLaserBlocked()) {
      message = "GOLDEN GATE BLOCKS SIGHT · WAIT FOR CLEAR WINDOW";
    } else if (!alignment) {
      status = "is-aligned";
      message = isGrandKilnLevel()
        ? "ALL SIX GOLDEN NODES LINKED · REACH THE CROWN"
        : isVaultLevel() ? "ALL SIX ANCHORS LOCKED · REACH THE EXIT" : "ALL ANCHORS LOCKED · WALK TO EXIT";
    } else if (alignment.aligned) {
      status = "is-aligned";
      const action = state.completed % 2 === 0 ? "LOCK ANCHOR" : "BUILD VIADUCT";
      message = `ALIGNED TO ${alignment.anchor.id} · READY TO ${action}`;
    } else if (alignment.horizontalError <= 24) {
      status = "is-near";
      message = `NEAR ${alignment.anchor.id} · ${alignment.errorDegrees.toFixed(1)}° OFF`;
    } else {
      message = `AIM AT ${alignment.anchor.id} · ${alignment.errorDegrees.toFixed(1)}° OFF`;
    }
  } else {
    const vessel = activeVessel();
    if (!vessel) {
      status = "is-aligned";
      message = "ALL VESSELS FIRED";
    } else if (isFoundryLevel() && isFoundryLaserBlocked()) {
      message = "MOVING GATE BLOCKING SIGHT · WAIT FOR CLEAR";
    } else {
      const error = Math.abs(state.angle - vessel.angle);
      const tolerance = isFoundryLevel() ? FOUNDRY_AIM_TOLERANCE : AIM_TOLERANCE;
      if (error <= tolerance) {
        status = "is-aligned";
        message = `ALIGNED TO VESSEL ${state.completed + 1} · READY TO FIRE`;
      } else if (error <= tolerance * 2) {
        status = "is-near";
        message = `NEAR VESSEL ${state.completed + 1} · ${error.toFixed(1)}° OFF`;
      } else {
        message = `AIM AT VESSEL ${state.completed + 1} · ${error.toFixed(1)}° OFF`;
      }
    }
  }
  if (state.selectedLevel === 0) {
    const hazard = getBeginnerHazardCycle();
    beginnerHazardWarning.hidden = state.finished;
    beginnerHazardWarning.classList.toggle("is-active", hazard.active);
    beginnerHazardWarningText.textContent = hazard.active
      ? "EMBER VENTS ACTIVE · LASER HAZARD"
      : hazard.warning
        ? "EMBER VENTS CHARGING · MOVE CLEAR"
        : "EMBER VENTS STABLE";
  } else {
    beginnerHazardWarning.hidden = true;
  }
  const foundryBlocked = isFoundryLevel() && isFoundryLaserBlocked();
  const grandBlocked = isGrandKilnLevel() && isGrandKilnLaserBlocked();
  const grandFog = isGrandKilnLevel() ? getGrandKilnFogCycle() : null;
  foundryWarning.hidden = (!isFoundryLevel() && !isGrandKilnLevel()) || state.finished;
  foundryWarning.classList.toggle("is-active", foundryBlocked || grandBlocked || Boolean(grandFog && (grandFog.dense || grandFog.warning)));
  foundryWarningText.textContent = isGrandKilnLevel()
    ? grandBlocked
      ? "GATE BLOCKS SIGHT · WAIT FOR THE CLEAR WINDOW"
      : grandFog.dense
        ? "DENSE FOG · TRUST THE GREEN ALIGNMENT"
        : grandFog.warning
          ? "FOG BANK APPROACHING · GATES STILL MOVING"
          : reducedMotionPreference.matches
            ? "GATES PARKED · SIGHT PATHS CLEAR"
            : "GOLDEN GATES SWEEP · WATCH FOR AN OPENING"
    : foundryBlocked
      ? "SIGHT LINE BLOCKED · WAIT FOR GATE"
      : "GATES MOVING · WATCH FOR CLEAR WINDOW";
  angleReadout.textContent = formatAngle(state.angle);
  alignmentFeedback.classList.remove("is-off", "is-near", "is-aligned");
  alignmentFeedback.classList.add(status);
  alignmentFeedbackText.textContent = message;
}

function thermalStageFor(progress) {
  for (let index = THERMAL_STAGES.length - 1; index >= 0; index -= 1) {
    if (progress >= THERMAL_STAGES[index].threshold) return THERMAL_STAGES[index];
  }
  return THERMAL_STAGES[0];
}

function updateLevelResult() {
  const showResult = isLaserRouteLevel() && state.finished;
  levelResult.hidden = !showResult;
  if (!showResult) return;

  const levelNumber = state.selectedLevel + 1;
  const isGrand = isGrandKilnLevel();
  const scoreLimit = isGrand
    ? GRAND_KILN_MAX_SCORE
    : isVaultLevel() ? LEVEL_THREE_MAX_SCORE : LEVEL_TWO_MAX_SCORE;
  levelResult.classList.toggle("is-victory", state.won);
  levelResult.classList.toggle("is-defeat", state.failed);
  levelResult.classList.toggle("is-grand-victory", isGrand && state.won);
  levelResult.classList.toggle("is-grand-defeat", isGrand && state.failed);
  resultKicker.textContent = isGrand && state.won
    ? "FINAL CHAMBER · SURVEY COMPLETE"
    : `LEVEL ${levelNumber} · ${state.won ? "VICTORY" : "DEFEAT"}`;
  resultTitle.textContent = state.won
    ? isGrand ? "The kiln is yours" : isVaultLevel() ? "Vault conquered" : "Chamber clear"
    : isGrand ? "Grand Kiln eruption" : isVaultLevel() ? "Vault collapsed" : "Thermal breach";
  resultSummary.textContent = state.won
    ? isGrand
      ? "Fog, moving gates, and the thermal surge conquered. The kiln scout reached the crown; the entire survey is complete."
      : `The kiln scout reached the exit before ${isVaultLevel() ? "the cobalt vault collapsed" : "the thermal cracks breached the chamber"}. ${levelNumber < LEVELS.length ? `Level ${levelNumber + 1} is unlocked.` : "Every chamber is complete."}`
    : `${isGrand ? "The Grand Kiln erupted" : isVaultLevel() ? "The cobalt vault collapsed" : "The thermal cracks reached critical supports"} before the scout escaped. Retry to start a fresh run.`;
  resultScore.textContent = String(state.score);
  resultBonus.textContent = state.won
    ? isGrand ? `CROWN REACHED · TIME BONUS +${state.timeBonus}` : `Time bonus +${state.timeBonus}`
    : "No exit bonus — try a faster route";
  resultScore.nextElementSibling.textContent = ` / ${scoreLimit}`;
  retryLevelButton.textContent = `Retry Level ${levelNumber}`;
  resultNextButton.hidden = !state.won || state.selectedLevel >= LEVELS.length - 1;
  if (!resultNextButton.hidden) {
    resultNextButton.firstChild.textContent = `Next Level · ${LEVELS[state.selectedLevel + 1].name} `;
  }
}

function setGlaze(glaze) {
  if (!GLAZES[glaze]) return;
  state.glaze = glaze;
  document.querySelectorAll(".glaze-option").forEach((button) => {
    const selected = button.dataset.glaze === glaze;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function setHeatMode(mode) {
  state.heatMode = state.heatMode === mode ? "hold" : mode;
  document.getElementById("fuel-button").setAttribute("aria-pressed", String(state.heatMode === "fuel"));
  document.getElementById("vent-button").setAttribute("aria-pressed", String(state.heatMode === "vent"));
}

function updateHud() {
  const isBeginnerLevel = state.selectedLevel === 0;
  const isFoundry = isFoundryLevel();
  const isGrand = isGrandKilnLevel();
  const isThermalLevel = isLaserRouteLevel();
  const isVault = isVaultLevel();
  const route = isThermalLevel ? getRouteGeometry() : null;
  const vessel = isBeginnerLevel || isThermalLevel ? null : activeVessel();
  const roundedHeat = Math.round(state.heat);
  const objectiveCount = isBeginnerLevel
    ? BEGINNER_TARGETS.length
    : isThermalLevel ? route.anchors.length : vessels.length;
  angleReadout.textContent = formatAngle(state.angle);
  heatReadout.textContent = `${roundedHeat}°`;
  heatFill.style.width = `${((state.heat - HEAT_MIN) / (HEAT_MAX - HEAT_MIN)) * 100}%`;
  heatMeter.setAttribute("aria-valuenow", String(roundedHeat));
  progressLabel.textContent = isBeginnerLevel
    ? "TARGETS CONNECTED"
    : isGrand ? "GOLDEN NODES LINKED" : isThermalLevel ? "ANCHORS LOCKED" : "VESSELS FIRED";
  progressValue.innerHTML = `${state.completed} <span>/ ${objectiveCount}</span>`;
  scoreReadout.hidden = !isBeginnerLevel && !isThermalLevel && !isFoundry;
  scoreLabel.textContent = isFoundry
    ? "FOUNDRY SCORE"
    : isGrand ? "GRAND KILN SCORE" : isThermalLevel ? (isVault ? "VAULT SCORE" : "CHAMBER SCORE") : "ACCURACY SCORE";
  scoreMax.textContent = isThermalLevel
    ? ` / ${isGrand ? GRAND_KILN_MAX_SCORE : isVault ? LEVEL_THREE_MAX_SCORE : LEVEL_TWO_MAX_SCORE}`
    : ` / ${isFoundry ? FOUNDRY_MAX_SCORE : isBeginnerLevel ? BEGINNER_MAX_SCORE : 300}`;
  scoreValue.textContent = String(state.score);
  document.getElementById("fire-label").textContent = isBeginnerLevel
    ? state.finished ? "Targets connected" : "Lock target"
    : isThermalLevel
      ? state.completed >= route.anchors.length
        ? isGrand ? "Golden route built" : isVault ? "Vault route built" : "Viaducts built"
        : state.completed % 2 === 0 ? "Lock anchor" : "Build viaduct"
      : "Fire vessel";
  document.querySelector(".fire-icon").textContent = isBeginnerLevel || isThermalLevel ? "⌖" : "✳";
  beginnerObjective.hidden = !isBeginnerLevel;
  foundryObjective.hidden = !isFoundry;
  bridgeObjective.hidden = !isThermalLevel || isVault || isGrand;
  vaultObjective.hidden = !isVault && !isGrand;
  alignmentFeedback.hidden = false;
  scoutControls.hidden = !isThermalLevel || state.won;
  thermalPanel.hidden = !isThermalLevel;
  fireButton.hidden = isThermalLevel && state.completed >= route.anchors.length;
  document.getElementById("scout-left").disabled = state.finished;
  document.getElementById("scout-right").disabled = state.finished;
  for (let index = 0; index < BEGINNER_TARGETS.length; index += 1) {
    const node = document.getElementById(`beginner-node-${index + 1}`);
    const connected = index < state.completed;
    const active = index === state.completed && !state.finished;
    const error = Math.abs(state.angle - BEGINNER_TARGETS[index].angle);
    const blocked = active && isBeginnerLaserBlocked(BEGINNER_TARGETS[index]);
    const aligned = active && !blocked && error <= BEGINNER_AIM_TOLERANCE;
    const near = active && !blocked && !aligned && error <= BEGINNER_AIM_TOLERANCE * 2;
    node.classList.toggle("is-connected", connected);
    node.classList.toggle("is-current", active);
    node.classList.toggle("is-aligned", aligned);
    node.classList.toggle("is-near", near);
    node.classList.toggle("is-blocked", blocked);
    node.querySelector("strong").textContent = connected
      ? "CONNECTED"
      : blocked ? "BLOCKED" : aligned ? "ALIGNED" : near ? "NEAR" : active ? "AIM HERE" : "WAITING";
  }
  if (isThermalLevel) {
    for (let index = 0; index < route.anchors.length; index += 1) {
      const anchor = route.anchors[index];
      const objectivePrefix = isVault || isGrand ? "vault" : "bridge";
      const item = document.getElementById(`${objectivePrefix}-anchor-${anchor.id}`);
      const connected = index < state.completed;
      const active = index === state.completed && !state.finished;
      const alignment = active ? getCrackedAlignment() : null;
      const blocked = Boolean(active && isGrand && isGrandKilnLaserBlocked());
      const aligned = Boolean(alignment && alignment.aligned && !blocked);
      const near = Boolean(alignment && !aligned && !blocked && alignment.horizontalError <= 24);
      item.classList.toggle("is-connected", connected);
      item.classList.toggle("is-current", active);
      item.classList.toggle("is-aligned", aligned);
      item.classList.toggle("is-near", near);
      item.classList.toggle("is-blocked", blocked);
      item.querySelector("strong").textContent = connected
        ? "LOCKED"
        : blocked ? "BLOCKED" : aligned ? "ALIGNED" : near ? "NEAR" : active ? "AIM HERE" : "WAITING";
    }
  }
  bridgeInstructions.textContent = state.won
    ? "The kiln scout reached the exit. The Cracked Chamber is complete."
    : state.completed >= CRACKED_ANCHORS.length
      ? "Both viaducts are complete. Guide the scout to the kiln gate with A / D or the arrow buttons."
      : "Aim with the slider or ← / → and wait for the green ALIGNED signal. Lock A → B and C → D to build each span; unsupported chasms block the scout.";
  vaultInstructions.textContent = state.won
    ? isGrand
      ? "Fog, moving gates, and the thermal surge are overcome. The kiln scout has reached the Grand Kiln crown."
      : "All six anchors are locked and the scout has escaped the cobalt vault."
    : state.completed >= VAULT_ANCHORS.length
      ? isGrand
        ? "All three golden viaducts are complete. Guide the scout through the shifting fog to the crown before eruption."
        : "All three viaducts are complete. Guide the scout to the exit before the vault collapses."
      : isGrand
        ? "Link A → B, C → D, and E → F. Moving gates block the laser; fog veils the nodes, while the console reports aim and gate status. Reach the crown before eruption."
        : "Lock A → B, C → D, and E → F in order. The vault collapses faster than the Cracked Chamber, so move quickly.";
  let scoutPosition = "ON PLATFORM 1";
  if (state.won) {
    scoutPosition = isGrand ? "AT GRAND CROWN" : "AT KILN EXIT";
  } else if (isThermalLevel) {
    const spanIndex = route.spans.findIndex((span) => state.scoutX >= span.from.x && state.scoutX <= span.to.x);
    if (spanIndex >= 0) {
      scoutPosition = `VIADUCT ${spanIndex + 1}`;
    } else {
      const platformIndex = route.platforms.findIndex((platform) =>
        state.scoutX >= platform.x && state.scoutX <= platform.x + platform.width
      );
      if (platformIndex >= 0) scoutPosition = `PLATFORM ${platformIndex + 1}`;
    }
  }
  scoutPositionReadout.textContent = scoutPosition;
  heatRange.textContent = vessel
    ? `Vessel range ${vessel.minHeat}–${vessel.maxHeat}°`
    : isBeginnerLevel
      ? "Aim within 6° of the glowing node"
      : isThermalLevel
        ? isGrand
          ? "Three golden spans · six nodes · crown escape"
          : isVault ? "Three spans · six anchors · timed exit" : "Aim at A → B, then C → D"
        : "All vessels fired";
  heatBand.style.left = vessel ? `${((vessel.minHeat - HEAT_MIN) / (HEAT_MAX - HEAT_MIN)) * 100}%` : "100%";
  heatBand.style.width = vessel ? `${((vessel.maxHeat - vessel.minHeat) / (HEAT_MAX - HEAT_MIN)) * 100}%` : "0";
  const deadline = isThermalLevel ? routeCriticalTime() : THERMAL_CRITICAL_TIME;
  const warningTime = isThermalLevel ? routeWarningTime() : THERMAL_WARNING_TIME;
  const crackProgress = isThermalLevel
    ? Math.min(1, state.crackElapsed / deadline)
    : 0;
  const crackPercent = Math.round(crackProgress * 100);
  const crackWarning = isThermalLevel && state.crackElapsed >= warningTime && !state.won && !state.failed;
  const thermalStage = thermalStageFor(state.crackElapsed);
  thermalFill.style.width = `${crackPercent}%`;
  thermalMeter.setAttribute("aria-valuenow", String(crackPercent));
  thermalMeter.setAttribute("aria-valuetext", `${crackPercent}% spread toward the critical supports`);
  thermalPanel.classList.toggle("is-warning", crackWarning);
  thermalPanel.classList.toggle("is-critical", state.failed);
  thermalStatus.textContent = `STAGE ${thermalStage.label} · ${state.failed ? (isGrand ? "ERUPTED" : isVault ? "COLLAPSED" : "BREACHED") : state.won ? "SAFE" : crackWarning ? "WARNING" : "STABLE"}`;
  document.getElementById("thermal-title").textContent = isGrand ? "KILN ERUPTION" : isVault ? "VAULT COLLAPSE" : "THERMAL CRACKS";
  thermalMeter.setAttribute("aria-label", isGrand ? "Grand Kiln eruption progress" : isVault ? "Cobalt vault collapse progress" : "Thermal crack spread toward critical supports");
  thermalHint.textContent = state.failed
    ? isGrand
      ? "The Grand Kiln erupted before the scout reached the crown. Retry and link the golden spans faster."
      : isVault
        ? "The cobalt vault collapsed before the scout escaped. Retry and lock each anchor more quickly."
        : "The cracks reached a critical chamber support. Restart Level 2 and build the viaducts sooner."
    : state.won
      ? isGrand
        ? "The scout has reached the crown with all three golden viaducts intact."
        : isVault
          ? "The scout escaped with all three viaducts intact."
          : "The kiln scout reached the exit before the cracks reached critical areas."
      : crackWarning
        ? `Warning: Stage III spread is accelerating ×${thermalStage.rate.toFixed(2)}. ${isGrand ? "Reach the crown" : "Reach the exit"} now.`
        : `Stage ${thermalStage.label} · collapse speed ×${thermalStage.rate.toFixed(2)}. Build the route and ${isGrand ? "reach the crown" : "reach the exit"} before breach.`;
  updateAlignmentFeedback();
  updateLevelResult();
  fireButton.disabled = state.finished;
  nextLevelButton.hidden = !state.won || state.selectedLevel >= LEVELS.length - 1 || isThermalLevel;
}

function lockBeginnerTarget() {
  const target = BEGINNER_TARGETS[state.completed];
  if (!target || state.finished) return;

  state.attempts += 1;
  const angleDifference = Math.abs(state.angle - target.angle);
  if (isBeginnerLaserBlocked(target)) {
    playUiSound(150, 0.18);
    setMessage(`Obstacle collision on route to ${target.label}. Shift the aim to a clear sight line, then lock again.`);
    updateHud();
    return;
  }
  if (angleDifference > BEGINNER_AIM_TOLERANCE) {
    playUiSound(170, 0.16);
    setMessage(`Move the scope closer to target ${target.label}. Aim within ${BEGINNER_AIM_TOLERANCE}° and lock again.`);
    updateHud();
    return;
  }

  const points = 150 - angleDifference * 10;
  const awardedPoints = Math.round(points);
  state.score += awardedPoints;
  state.completed += 1;
  spawnParticleBurst(targetX(target.angle), target.y, 22, "#c3f19e");
  playUiSound(620, 0.18);

  if (state.completed === BEGINNER_TARGETS.length) {
    state.finished = true;
    state.won = true;
    state.victoryElapsed = 0;
    if (!completedLevels.includes(1)) completedLevels.push(1);
    unlockedLevel = Math.max(unlockedLevel, 2);
    saveLevelProgress();
    setMessage(`Both targets aligned and connected! ${state.score} points — Level 2, Cracked Chamber, is now unlocked.`);
  } else {
    const nextTarget = BEGINNER_TARGETS[state.completed];
    setMessage(`Target ${target.label} aligned and connected! +${awardedPoints} points. Now aim for target ${nextTarget.label} at ${nextTarget.angle}°.`);
  }
  updateHud();
}

function segmentIntersectsRect(start, end, rect) {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  let minimum = 0;
  let maximum = 1;
  const boundaries = [
    [-deltaX, start.x - rect.x],
    [deltaX, rect.x + rect.width - start.x],
    [-deltaY, start.y - rect.y],
    [deltaY, rect.y + rect.height - start.y]
  ];

  for (const [direction, distance] of boundaries) {
    if (direction === 0) {
      if (distance < 0) return false;
      continue;
    }
    const ratio = distance / direction;
    if (direction < 0) {
      if (ratio > maximum) return false;
      minimum = Math.max(minimum, ratio);
    } else {
      if (ratio < minimum) return false;
      maximum = Math.min(maximum, ratio);
    }
  }
  return minimum <= maximum;
}

function isAnchorOnPlatform(anchor, platforms) {
  const platform = platforms[anchor.platform];
  if (!platform || Math.abs(anchor.y - platform.y) > 1) return false;
  const expectedX = anchor.side === "left" ? platform.x : platform.x + platform.width;
  return Math.abs(anchor.x - expectedX) <= 1;
}

function canBuildViaduct(from, to, platforms) {
  if (
    from.side !== "right" ||
    to.side !== "left" ||
    to.platform !== from.platform + 1 ||
    !isAnchorOnPlatform(from, platforms) ||
    !isAnchorOnPlatform(to, platforms)
  ) {
    return false;
  }

  const inset = 0.08;
  const spanInterior = {
    start: {
      x: from.x + (to.x - from.x) * inset,
      y: from.y + (to.y - from.y) * inset
    },
    end: {
      x: to.x - (to.x - from.x) * inset,
      y: to.y - (to.y - from.y) * inset
    }
  };
  return !platforms.some((platform) =>
    segmentIntersectsRect(spanInterior.start, spanInterior.end, platform)
  );
}

function lockRouteAnchor() {
  const route = getRouteGeometry();
  const anchor = route.anchors[state.completed];
  if (!anchor || state.finished) return;

  const alignment = getCrackedAlignment();
  if (!alignment || !alignment.aligned) {
    playUiSound(170, 0.16);
    const error = alignment ? alignment.errorDegrees.toFixed(1) : "—";
    setMessage(`The laser is ${error}° off anchor ${anchor.id}. Fine-tune the scope and wait for the aligned signal.`);
    updateHud();
    return;
  }

  if (isGrandKilnLevel() && isGrandKilnLaserBlocked()) {
    playUiSound(150, 0.18);
    setMessage("A golden gate crosses the laser sight. Wait until the console shows a clear window, then lock the node.");
    updateHud();
    return;
  }

  let spanBonus = 0;
  const isGrand = isGrandKilnLevel();
  const isVault = isVaultLevel();
  if (state.completed % 2 === 1) {
    const startAnchor = route.anchors[state.completed - 1];
    if (!canBuildViaduct(startAnchor, anchor, route.platforms)) {
      setMessage(`Collision detected: the span from ${startAnchor.id} to ${anchor.id} intersects a ceramic platform. Re-align the anchors.`);
      updateHud();
      return;
    }
    route.spans.push({ from: startAnchor, to: anchor });
    spawnParticleBurst((startAnchor.x + anchor.x) / 2, (startAnchor.y + anchor.y) / 2, 20, isGrand ? "#ffd45b" : isVault ? "#8fcaff" : "#c7f09a");
    spanBonus = isGrand
      ? GRAND_KILN_VIADUCT_SCORE
      : isVault ? VAULT_VIADUCT_SCORE : VIADUCT_SCORE;
  }

  const anchorPoints = isGrand
    ? Math.max(100, Math.round(GRAND_KILN_ANCHOR_SCORE - alignment.errorDegrees * 100))
    : isVault
      ? Math.max(60, Math.round(VAULT_ANCHOR_SCORE - alignment.errorDegrees * 100))
      : Math.max(80, Math.round(ANCHOR_SCORE - alignment.errorDegrees * 100));
  state.score += anchorPoints + spanBonus;
  const lockedId = anchor.id;
  state.completed += 1;
  spawnParticleBurst(anchor.x, anchor.y, isGrand ? 26 : 18, isGrand ? "#ffd45b" : isVault ? "#8fcaff" : "#c7f09a");
  playUiSound(620, 0.18);
  if (state.completed >= route.anchors.length) {
    setMessage(isGrand
      ? `The three golden viaducts are complete! +${anchorPoints + spanBonus} points. Guide the scout to the crown before eruption.`
      : isVault
        ? `All three cobalt viaducts built! +${anchorPoints + spanBonus} points. Guide the scout to the exit before collapse.`
        : `Both viaducts built! +${anchorPoints + spanBonus} points. Guide the scout to the exit.`);
  } else if (state.completed % 2 === 1) {
    const nextAnchor = route.anchors[state.completed];
    const spanNumber = Math.ceil(state.completed / 2);
    setMessage(`Anchor ${lockedId} locked! +${anchorPoints} points. Aim at ${nextAnchor.id} to build ${isGrand ? "golden viaduct" : isVault ? "cobalt viaduct" : "viaduct"} ${spanNumber}.`);
  } else {
    const spanNumber = state.completed / 2;
    const nextAnchor = route.anchors[state.completed];
    setMessage(`${isGrand ? "Golden viaduct" : isVault ? "Cobalt viaduct" : "Viaduct"} ${spanNumber} built! +${anchorPoints + spanBonus} points. Aim at ${nextAnchor.id} for the next span.`);
  }
  updateHud();
}

function walkSurfaceAt(x) {
  const route = getRouteGeometry();
  for (const platform of route.platforms) {
    if (x >= platform.x && x <= platform.x + platform.width) return platform.y;
  }
  for (const span of route.spans) {
    const { from, to } = span;
    if (x < from.x || x > to.x) continue;
    const ratio = (x - from.x) / (to.x - from.x);
    return from.y + (to.y - from.y) * ratio;
  }
  return null;
}

function scoutSupportAt(x) {
  const footPositions = [x - SCOUT_RADIUS, x, x + SCOUT_RADIUS];
  const surfaces = footPositions.map(walkSurfaceAt);
  if (surfaces.some((surface) => surface === null)) return null;
  if (Math.max(...surfaces) - Math.min(...surfaces) > 12) return null;
  return (surfaces[0] + surfaces[2]) / 2;
}

function moveKilnScout(direction) {
  if (!isLaserRouteLevel() || state.finished) return;
  const nextX = state.scoutX + direction * SCOUT_STEP;
  const supportY = scoutSupportAt(nextX);
  if (supportY === null) {
    const { chasms } = getRouteGeometry();
    const blockedGap = chasms.find((gap) => nextX > gap.x - SCOUT_RADIUS && nextX < gap.x + gap.width + SCOUT_RADIUS);
    setMessage(
      blockedGap
        ? `Chasm collision: no viaduct supports the scout here. Build the span across this gap first.`
        : "Platform edge collision: the scout is safely stopped at the ledge."
    );
    updateHud();
    return;
  }

  state.scoutX = nextX;
  state.scoutY = supportY;
  spawnParticleBurst(state.scoutX, state.scoutY - 7, 5, isGrandKilnLevel() ? "#ffe28a" : isVaultLevel() ? "#9bcfff" : "#c7f09a");
  if (state.scoutX >= SCOUT_EXIT_X) {
    state.finished = true;
    state.won = true;
    state.victoryElapsed = 0;
    const isGrand = isGrandKilnLevel();
    const isVault = isVaultLevel();
    state.timeBonus = isGrand
      ? Math.min(GRAND_KILN_MAX_TIME_BONUS, Math.max(0, Math.floor((GRAND_KILN_CRITICAL_TIME - state.crackElapsed) * GRAND_KILN_TIME_SCORE)))
      : isVault
        ? Math.min(VAULT_MAX_TIME_BONUS, Math.max(0, Math.floor((VAULT_CRITICAL_TIME - state.crackElapsed) * VAULT_TIME_SCORE)))
        : Math.max(0, Math.round((THERMAL_CRITICAL_TIME - state.crackElapsed) * THERMAL_TIME_SCORE));
    state.score += state.timeBonus;
    spawnParticleBurst(state.scoutX, state.scoutY - 18, isGrand ? 84 : 48, isGrand ? "#ffd45b" : "#c7f09a");
    const completedLevel = state.selectedLevel + 1;
    if (!completedLevels.includes(completedLevel)) completedLevels.push(completedLevel);
    unlockedLevel = Math.min(LEVELS.length, Math.max(unlockedLevel, completedLevel + 1));
    saveLevelProgress();
    playUiSound(760, 0.25);
    const scoreLimit = isGrand
      ? GRAND_KILN_MAX_SCORE
      : isVault ? LEVEL_THREE_MAX_SCORE : LEVEL_TWO_MAX_SCORE;
    setMessage(isGrand
      ? `The kiln scout reached the Grand Kiln crown! Score ${state.score} / ${scoreLimit} (+${state.timeBonus} time bonus). Every chamber is complete.`
      : `The kiln scout reached the exit! Score ${state.score} / ${scoreLimit} (+${state.timeBonus} time bonus). Level ${completedLevel + 1} unlocked.`);
  } else {
    playUiSound(340, 0.05);
    setMessage("Scout moved safely across the ceramic path. Keep to the platforms and completed viaducts.");
  }
  updateHud();
}

function fireVessel() {
  if (state.selectedLevel === 0) {
    lockBeginnerTarget();
    return;
  }
  if (isLaserRouteLevel()) {
    lockRouteAnchor();
    return;
  }
  const vessel = activeVessel();
  if (!vessel || state.finished) return;
  if (isFoundryLevel() && isFoundryLaserBlocked()) {
    playUiSound(150, 0.18);
    setMessage("A moving gate crosses the laser sight. Wait for a clear window, then fire.");
    updateHud();
    return;
  }

  playUiSound(220, 0.22);
  state.attempts += 1;
  const angleDifference = Math.abs(state.angle - vessel.angle);
  const aimTolerance = isFoundryLevel() ? FOUNDRY_AIM_TOLERANCE : AIM_TOLERANCE;
  const angleGood = angleDifference <= aimTolerance;
  const glazeGood = state.glaze === vessel.glaze;
  const firingHeat = state.heat;
  const heatGood = firingHeat >= vessel.minHeat && firingHeat <= vessel.maxHeat;
  state.heat = Math.min(HEAT_MAX, state.heat + 7);

  if (angleGood && glazeGood && heatGood) {
    spawnParticleBurst(targetX(vessel.angle), 314, 22, GLAZES[vessel.glaze].color);
    let awardedPoints = 0;
    if (isFoundryLevel()) {
      const angleAccuracy = Math.max(0, 1 - angleDifference / aimTolerance);
      const heatCenter = (vessel.minHeat + vessel.maxHeat) / 2;
      const heatHalfRange = (vessel.maxHeat - vessel.minHeat) / 2;
      const heatAccuracy = 1 - Math.abs(firingHeat - heatCenter) / heatHalfRange;
      awardedPoints = 100 + Math.round(angleAccuracy * 50) + Math.round(heatAccuracy * 50);
      state.score += awardedPoints;
    }
    state.completed += 1;
    if (state.completed === vessels.length) {
      state.finished = true;
      state.won = true;
      state.victoryElapsed = 0;
      const completedLevel = state.selectedLevel + 1;
      if (!completedLevels.includes(completedLevel)) completedLevels.push(completedLevel);
      if (completedLevel < LEVELS.length) {
        unlockedLevel = Math.max(unlockedLevel, completedLevel + 1);
        saveLevelProgress();
        setMessage(isFoundryLevel()
          ? `Pendulum Foundry cleared! +${awardedPoints} points; ${state.score} / ${FOUNDRY_MAX_SCORE}. Level 5, ${LEVELS[completedLevel].name}, unlocked.`
          : `Level ${completedLevel} complete — ${LEVELS[completedLevel].name} unlocked.`);
      } else {
        saveLevelProgress();
        setMessage("The Grand Kiln is yours — every chamber is complete.");
      }
    } else {
      const next = activeVessel();
      setMessage(isFoundryLevel()
        ? `Clean firing! +${awardedPoints} points. Next vessel: ${next.glaze} glaze at ${next.minHeat}–${next.maxHeat}°.`
        : `Clean firing. Next vessel: ${next.glaze} glaze at ${next.minHeat}–${next.maxHeat}°.`);
    }
  } else {
    const issues = [];
    if (!angleGood) issues.push(`${Math.round(angleDifference)}° off target`);
    if (!glazeGood) issues.push(`${GLAZES[vessel.glaze].label} glaze required`);
    if (!heatGood) issues.push(`heat must be ${vessel.minHeat}–${vessel.maxHeat}°`);
    setMessage(`Firing missed: ${issues.join(" · ")}. Adjust and try again.`);
  }

  updateHud();
}

function restartGame() {
  const firstVessel = vessels[0];
  const isBeginnerLevel = state.selectedLevel === 0;
  const isRouteLevel = isLaserRouteLevel();
  const route = isRouteLevel ? getRouteGeometry() : null;
  state.angle = isBeginnerLevel
    ? BEGINNER_START_ANGLE
    : isRouteLevel ? route.anchors[0].angle : firstVessel.angle;
  state.heat = isBeginnerLevel || isRouteLevel ? 58 : (firstVessel.minHeat + firstVessel.maxHeat) / 2;
  state.heatMode = "hold";
  state.glaze = isBeginnerLevel || isRouteLevel ? "celadon" : firstVessel.glaze;
  state.completed = 0;
  state.attempts = 0;
  state.score = 0;
  state.timeBonus = 0;
  state.bridgeSpans = [];
  state.vaultSpans = [];
  state.scoutX = SCOUT_START_X;
  state.scoutY = isRouteLevel ? route.platforms[0].y : CRACKED_PLATFORMS[0].y;
  state.crackElapsed = 0;
  state.crackWarningShown = false;
  state.elapsed = 0;
  state.victoryElapsed = 0;
  state.barrierElapsed = 0;
  state.hudElapsed = 0;
  state.particles = [];
  state.finished = false;
  state.won = false;
  state.failed = false;
  setAngle(state.angle);
  setGlaze(state.glaze);
  setHeatMode("hold");
  setMessage(isBeginnerLevel
    ? `Alignment puzzle: connect A → B → C → D with clear laser paths. Aim within ${BEGINNER_AIM_TOLERANCE}° and avoid every masonry obstacle.`
    : isRouteLevel
      ? isGrandKilnLevel()
        ? "Grand Kiln: use the green alignment through the fog, wait for the moving gates to clear each laser, and guide the scout across three golden spans before eruption."
        : isVaultLevel()
          ? "Cobalt Crossing: lock A → B, C → D, and E → F, then guide the scout to the exit before the vault collapses. Fine aim earns more points."
          : "Cracked Chamber: aim at A → B, then C → D, and wait for the green ALIGNED signal before locking each point. Move the scout with A / D or the arrow buttons; reach the exit before the cracks spread."
      : isFoundryLevel()
        ? "Pendulum Foundry: fire five vessels within 3° using the correct glaze and heat. Wait for moving gates to clear the laser path and score up to 1,000 points."
        : "Set the sight, choose a glaze, and fire when the kiln is ready.");
  updateHud();
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBackground() {
  const ctx = context;
  const backdrop = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  backdrop.addColorStop(0, "#342b24");
  backdrop.addColorStop(0.58, "#49382b");
  backdrop.addColorStop(1, "#2a2520");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glow = ctx.createRadialGradient(510, 292, 20, 510, 292, 460);
  glow.addColorStop(0, "rgba(227, 151, 77, 0.24)");
  glow.addColorStop(1, "rgba(227, 151, 77, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "rgba(24, 21, 19, 0.58)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(WIDTH, 0);
  ctx.lineTo(WIDTH, 335);
  ctx.quadraticCurveTo(900, 78, 480, 70);
  ctx.quadraticCurveTo(60, 78, 0, 335);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(222, 179, 126, 0.13)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(35, 326);
  ctx.quadraticCurveTo(100, 103, 480, 96);
  ctx.quadraticCurveTo(860, 103, 925, 326);
  ctx.stroke();

  for (let row = 0; row < 5; row += 1) {
    const y = 140 + row * 37;
    ctx.strokeStyle = "rgba(224, 188, 144, 0.075)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(75 + (row % 2) * 55, y);
    ctx.lineTo(885 - (row % 2) * 55, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#342c25";
  ctx.fillRect(0, 419, WIDTH, 121);
  ctx.fillStyle = "rgba(17, 15, 14, 0.28)";
  ctx.fillRect(0, 420, WIDTH, 4);
  const floorGlow = ctx.createLinearGradient(0, 419, 0, 540);
  floorGlow.addColorStop(0, "rgba(216, 145, 75, 0.13)");
  floorGlow.addColorStop(1, "rgba(216, 145, 75, 0)");
  ctx.fillStyle = floorGlow;
  ctx.fillRect(0, 419, WIDTH, 121);

  ctx.fillStyle = "rgba(239, 218, 183, 0.48)";
  ctx.font = "10px monospace";
  ctx.fillText(`KILN 0${state.selectedLevel + 1}  /  ${LEVELS[state.selectedLevel].room}`, 24, 29);
  ctx.fillStyle = "rgba(239, 218, 183, 0.3)";
  const chamberStatus = state.selectedLevel === 0
    ? "GUIDED AIM  ·  TWO NODES"
    : state.selectedLevel === 1
      ? "THERMAL WATCH  ·  SUPPORTS"
      : state.selectedLevel === 3
        ? "PENDULUM FOUNDRY  ·  MOVING GATES"
        : "CONE 6  ·  REDUCTION";
  ctx.fillText(chamberStatus, WIDTH - 220, 29);
}

function drawKilnFog() {
  const ctx = context;
  const time = reducedMotionPreference.matches ? 0 : state.elapsed;
  const layers = [
    { offset: 0, y: 205, width: 470, height: 36, speed: 15, opacity: 0.07 },
    { offset: 330, y: 280, width: 610, height: 44, speed: -10, opacity: 0.055 },
    { offset: 720, y: 348, width: 390, height: 30, speed: 19, opacity: 0.065 }
  ];

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(32, 326);
  ctx.quadraticCurveTo(115, 117, 480, 98);
  ctx.quadraticCurveTo(846, 117, 928, 326);
  ctx.lineTo(928, 419);
  ctx.lineTo(32, 419);
  ctx.closePath();
  ctx.clip();

  layers.forEach((layer, index) => {
    const travel = time * layer.speed;
    const span = WIDTH + layer.width;
    const x = ((layer.offset + travel) % span + span) % span - layer.width;
    const y = layer.y + Math.sin(time * 0.32 + index * 2.1) * 7;
    const gradient = ctx.createLinearGradient(x, y, x + layer.width, y);
    gradient.addColorStop(0, "rgba(224, 207, 183, 0)");
    gradient.addColorStop(0.28, `rgba(224, 207, 183, ${layer.opacity * 0.55})`);
    gradient.addColorStop(0.55, `rgba(224, 207, 183, ${layer.opacity})`);
    gradient.addColorStop(0.82, `rgba(224, 207, 183, ${layer.opacity * 0.48})`);
    gradient.addColorStop(1, "rgba(224, 207, 183, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(
      x + layer.width * 0.2, y - layer.height * 0.55,
      x + layer.width * 0.28, y + layer.height * 0.66,
      x + layer.width * 0.5, y + layer.height * 0.18
    );
    ctx.bezierCurveTo(
      x + layer.width * 0.72, y - layer.height * 0.36,
      x + layer.width * 0.82, y + layer.height * 0.7,
      x + layer.width, y
    );
    ctx.lineTo(x + layer.width, y + layer.height);
    ctx.bezierCurveTo(
      x + layer.width * 0.77, y + layer.height * 0.56,
      x + layer.width * 0.65, y + layer.height * 1.15,
      x + layer.width * 0.45, y + layer.height * 0.72
    );
    ctx.bezierCurveTo(
      x + layer.width * 0.22, y + layer.height * 1.04,
      x + layer.width * 0.14, y + layer.height * 0.52,
      x, y + layer.height
    );
    ctx.closePath();
    ctx.fill();
  });

  ctx.restore();
}

function drawAmbientEmbers() {
  if (reducedMotionPreference.matches) return;
  const ctx = context;
  const color = isGrandKilnLevel()
    ? "#ffd45b"
    : isVaultLevel() ? "#8fcaff" : "#f2a05b";
  ctx.save();
  for (let index = 0; index < 26; index += 1) {
    const speed = 8 + (index % 6) * 3;
    const travel = (state.elapsed * speed + index * 49) % (HEIGHT + 50);
    const y = HEIGHT - travel;
    if (y < 42 || y > HEIGHT - 18) continue;
    const drift = Math.sin(state.elapsed * 0.62 + index * 1.7) * 16;
    const x = (index * 179 + drift + WIDTH) % WIDTH;
    const pulse = 0.55 + Math.sin(state.elapsed * 2.8 + index) * 0.28;
    ctx.globalAlpha = pulse * (0.32 + (index % 3) * 0.1);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(x, y, 1 + (index % 3) * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function targetX(angle) {
  return 245 + ((angle - ANGLE_MIN) / (ANGLE_MAX - ANGLE_MIN)) * 510;
}

function getBeginnerMovingBarriers() {
  return BEGINNER_MOVING_BARRIERS.map((barrier) => {
    const offset = reducedMotionPreference.matches
      ? 0
      : Math.sin(state.barrierElapsed * barrier.speed) * barrier.range;
    return barrier.axis === "x"
      ? { ...barrier, x: barrier.baseX + offset }
      : { ...barrier, y: barrier.baseY + offset };
  });
}

function getBeginnerHazardCycle() {
  const cycle = state.barrierElapsed % 6;
  return {
    active: cycle >= 3.1 && cycle < 5.4,
    warning: cycle >= 2.45 && cycle < 3.1,
    cycle
  };
}

function isBeginnerLaserBlocked(target = null) {
  if (!target) return false;
  const origin = { x: 128, y: 442 };
  const destination = { x: targetX(state.angle), y: target.y };
  const hazards = getBeginnerHazardCycle();
  const obstacles = [...BEGINNER_OBSTACLES, ...getBeginnerMovingBarriers()];
  if (hazards.active) {
    obstacles.push(...BEGINNER_HAZARDS.map((hazard) => ({
      ...hazard,
      y: hazard.y - 26,
      height: hazard.height + 26
    })));
  }
  return obstacles.some((obstacle) =>
    segmentIntersectsRect(origin, destination, obstacle)
  );
}

function drawShelf() {
  const ctx = context;
  const shelf = ctx.createLinearGradient(0, 399, 0, 425);
  shelf.addColorStop(0, "#88715b");
  shelf.addColorStop(0.35, "#69533f");
  shelf.addColorStop(1, "#392c23");
  ctx.fillStyle = shelf;
  roundedRect(ctx, 183, 399, 594, 23, 4);
  ctx.fill();
  ctx.strokeStyle = "rgba(232, 199, 157, 0.34)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "rgba(28, 23, 19, 0.45)";
  ctx.fillRect(199, 425, 11, 25);
  ctx.fillRect(750, 425, 11, 25);
  ctx.fillStyle = "rgba(236, 218, 191, 0.38)";
  ctx.font = "9px monospace";
  ctx.fillText("SHELF A", 187, 464);
}

function drawVessel(vessel, index, elapsed) {
  const ctx = context;
  const x = targetX(vessel.angle);
  const isActive = index === state.completed;
  const isDone = index < state.completed;
  const glaze = GLAZES[vessel.glaze];
  const y = 397;

  if (isActive && !state.finished) {
    const pulse = 0.55 + Math.sin(elapsed * 3.1) * 0.18;
    ctx.strokeStyle = `rgba(236, 189, 111, ${pulse})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, 345, 43, 61, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(240, 197, 125, 0.83)";
    ctx.font = "9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("ACTIVE", x, 274);
    ctx.textAlign = "left";
  }

  ctx.fillStyle = "rgba(13, 11, 10, 0.38)";
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 35, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const ceramic = ctx.createLinearGradient(x - 29, 0, x + 29, 0);
  if (isDone) {
    ceramic.addColorStop(0, glaze.dark);
    ceramic.addColorStop(0.42, glaze.color);
    ceramic.addColorStop(1, glaze.dark);
  } else {
    ceramic.addColorStop(0, "#795c45");
    ceramic.addColorStop(0.42, "#c19a70");
    ceramic.addColorStop(1, "#765740");
  }
  ctx.fillStyle = ceramic;
  ctx.beginPath();
  ctx.moveTo(x - 13, 308);
  ctx.quadraticCurveTo(x - 11, 320, x - 27, 345);
  ctx.quadraticCurveTo(x - 35, 365, x - 29, 389);
  ctx.quadraticCurveTo(x - 27, 398, x - 18, 398);
  ctx.lineTo(x + 18, 398);
  ctx.quadraticCurveTo(x + 27, 398, x + 29, 389);
  ctx.quadraticCurveTo(x + 35, 365, x + 27, 345);
  ctx.quadraticCurveTo(x + 11, 320, x + 13, 308);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isDone ? glaze.dark : "#8a674c";
  ctx.beginPath();
  ctx.ellipse(x, 308, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 224, 194, 0.34)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, 308, 12, 3.2, 0, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = isDone ? "rgba(255,255,255,0.2)" : "rgba(245, 224, 194, 0.24)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 23, 364);
  ctx.quadraticCurveTo(x, 370, x + 23, 364);
  ctx.stroke();

  if (isDone) {
    ctx.fillStyle = "#f3d9a7";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✓", x, 357);
    ctx.textAlign = "left";
  } else {
    ctx.fillStyle = "rgba(238, 225, 204, 0.82)";
    ctx.font = "9px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${index + 1}  /  ${vessel.angle}°`, x, 440);
    ctx.textAlign = "left";
  }
}

function drawFoundryMovingBarriers() {
  const ctx = context;
  getFoundryMovingBarriers().forEach((barrier) => {
    ctx.save();
    const horizontal = barrier.axis === "x";
    const rail = horizontal
      ? { x: barrier.baseX - barrier.range, y: barrier.y + barrier.height / 2, width: barrier.range * 2 + barrier.width, height: 3 }
      : { x: barrier.x + barrier.width / 2, y: barrier.baseY - barrier.range, width: 3, height: barrier.range * 2 + barrier.height };
    ctx.fillStyle = "rgba(25, 22, 23, 0.78)";
    ctx.fillRect(rail.x, rail.y, rail.width, rail.height);
    ctx.fillStyle = "rgba(235, 162, 91, 0.58)";
    if (horizontal) {
      ctx.fillRect(rail.x, rail.y - 2, 5, 7);
      ctx.fillRect(rail.x + rail.width - 5, rail.y - 2, 5, 7);
    } else {
      ctx.fillRect(rail.x - 2, rail.y, 7, 5);
      ctx.fillRect(rail.x - 2, rail.y + rail.height - 5, 7, 5);
    }

    const metal = ctx.createLinearGradient(
      barrier.x,
      barrier.y,
      horizontal ? barrier.x : barrier.x + barrier.width,
      horizontal ? barrier.y + barrier.height : barrier.y
    );
    metal.addColorStop(0, "#d79753");
    metal.addColorStop(0.5, "#76503b");
    metal.addColorStop(1, "#372b29");
    ctx.shadowColor = "#ed9e55";
    ctx.shadowBlur = 13;
    ctx.fillStyle = metal;
    roundedRect(ctx, barrier.x, barrier.y, barrier.width, barrier.height, 4);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255, 215, 159, 0.94)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(38, 29, 27, 0.82)";
    ctx.lineWidth = 2;
    const slots = horizontal ? 5 : 6;
    for (let index = 0; index < slots; index += 1) {
      const ratio = (index + 1) / (slots + 1);
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(barrier.x + barrier.width * ratio, barrier.y + 3);
        ctx.lineTo(barrier.x + barrier.width * ratio, barrier.y + barrier.height - 3);
      } else {
        ctx.moveTo(barrier.x + 3, barrier.y + barrier.height * ratio);
        ctx.lineTo(barrier.x + barrier.width - 3, barrier.y + barrier.height * ratio);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255, 216, 164, 0.88)";
    ctx.font = "7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(barrier.label, barrier.x + barrier.width / 2, barrier.y - 7);
    ctx.restore();
  });
}

function drawBeginnerTarget(target, index) {
  const ctx = context;
  const x = targetX(target.angle);
  const y = target.y;
  const connected = index < state.completed;
  const active = index === state.completed && !state.finished;
  const error = Math.abs(state.angle - target.angle);
  const aligned = active && error <= BEGINNER_AIM_TOLERANCE;
  const near = active && !aligned && error <= BEGINNER_AIM_TOLERANCE * 2;
  const pulse = 0.74 + Math.sin(state.elapsed * 3.2 + index) * 0.14;
  const color = connected || aligned ? "#a8c991" : near ? "#f0c06f" : "#f1bd72";

  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = active ? 20 * pulse : connected ? 12 : 4;
  ctx.fillStyle = connected ? "rgba(117, 153, 94, 0.54)" : "rgba(73, 48, 29, 0.93)";
  ctx.strokeStyle = connected ? `rgba(186, 218, 158, ${0.9 * pulse})` : `rgba(245, 196, 123, ${active ? pulse : 0.62})`;
  ctx.lineWidth = active ? 2 : 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 25 + (active ? Math.sin(state.elapsed * 3.2) * 1.2 : 0), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = connected ? "rgba(213, 235, 187, 0.82)" : "rgba(246, 209, 157, 0.72)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.moveTo(x - 9, y);
  ctx.lineTo(x + 9, y);
  ctx.moveTo(x, y - 9);
  ctx.lineTo(x, y + 9);
  ctx.stroke();

  ctx.fillStyle = connected || aligned ? "#e1f0cf" : near ? "#ffe0a2" : "#f6d29c";
  ctx.font = "bold 11px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(connected ? "✓" : target.label, x, y);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = connected || aligned
    ? "rgba(211, 235, 186, 0.9)"
    : near ? "rgba(255, 224, 162, 0.9)" : "rgba(245, 221, 188, 0.82)";
  ctx.font = "9px monospace";
  ctx.fillText(
    connected ? `TARGET ${target.label} · CONNECTED` : aligned ? `TARGET ${target.label} · ALIGNED` : near ? `TARGET ${target.label} · NEAR` : `TARGET ${target.label}  /  ${target.angle}°`,
    x,
    y + 44
  );
  ctx.textAlign = "left";
  ctx.restore();
}

function drawBeginnerFrame() {
  const ctx = context;
  drawBackground();
  drawKilnFog();
  drawShelf();

  BEGINNER_OBSTACLES.forEach((obstacle, index) => {
    ctx.save();
    const brick = ctx.createLinearGradient(obstacle.x, obstacle.y, obstacle.x, obstacle.y + obstacle.height);
    brick.addColorStop(0, "#8b6848");
    brick.addColorStop(1, "#49382e");
    ctx.fillStyle = brick;
    ctx.strokeStyle = "rgba(238, 190, 130, 0.48)";
    ctx.lineWidth = 1.5;
    ctx.shadowColor = "rgba(224, 174, 108, 0.18)";
    ctx.shadowBlur = 8;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(52, 38, 30, 0.58)";
    ctx.beginPath();
    ctx.moveTo(obstacle.x, obstacle.y + obstacle.height * 0.5);
    ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height * 0.5);
    ctx.moveTo(obstacle.x + obstacle.width * 0.32, obstacle.y);
    ctx.lineTo(obstacle.x + obstacle.width * 0.32, obstacle.y + obstacle.height);
    ctx.moveTo(obstacle.x + obstacle.width * 0.68, obstacle.y);
    ctx.lineTo(obstacle.x + obstacle.width * 0.68, obstacle.y + obstacle.height);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 218, 167, 0.62)";
    ctx.font = "7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(obstacle.label, obstacle.x + obstacle.width / 2, obstacle.y - 8);
    ctx.restore();
  });

  drawBeginnerMovingBarriers();
  drawBeginnerHazards();

  for (let index = 0; index < BEGINNER_TARGETS.length - 1; index += 1) {
    const from = BEGINNER_TARGETS[index];
    const to = BEGINNER_TARGETS[index + 1];
    const connected = index < state.completed;
    const active = index === state.completed - 1;
    const pulse = 0.78 + Math.sin(state.elapsed * 5 + index) * 0.18;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(targetX(from.angle), from.y);
    ctx.lineTo(targetX(to.angle), to.y);
    if (connected) {
      ctx.strokeStyle = `rgba(176, 218, 145, ${0.72 + pulse * 0.2})`;
      ctx.shadowColor = "#b9f08f";
      ctx.shadowBlur = 16 + pulse * 7;
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
    } else if (active) {
      ctx.strokeStyle = "rgba(245, 196, 123, 0.5)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
    } else {
      ctx.strokeStyle = "rgba(239, 207, 159, 0.16)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 7]);
    }
    ctx.stroke();
    ctx.restore();
  }

  BEGINNER_TARGETS.forEach(drawBeginnerTarget);
  const activeBeginnerTarget = BEGINNER_TARGETS[state.completed];
  drawTheodolite(activeBeginnerTarget ? activeBeginnerTarget.y : 308, true);
}

function drawBeginnerMovingBarriers() {
  const ctx = context;
  getBeginnerMovingBarriers().forEach((barrier) => {
    ctx.save();
    const horizontal = barrier.axis === "x";
    const rail = horizontal
      ? { x: barrier.baseX - barrier.range, y: barrier.y + barrier.height / 2, width: barrier.range * 2 + barrier.width, height: 2 }
      : { x: barrier.x + barrier.width / 2, y: barrier.baseY - barrier.range, width: 2, height: barrier.range * 2 + barrier.height };

    ctx.fillStyle = "rgba(35, 29, 25, 0.68)";
    ctx.fillRect(rail.x, rail.y, rail.width, rail.height);
    ctx.fillStyle = "rgba(238, 167, 91, 0.55)";
    if (horizontal) {
      ctx.fillRect(rail.x, rail.y - 2, 4, 6);
      ctx.fillRect(rail.x + rail.width - 4, rail.y - 2, 4, 6);
    } else {
      ctx.fillRect(rail.x - 2, rail.y, 6, 4);
      ctx.fillRect(rail.x - 2, rail.y + rail.height - 4, 6, 4);
    }

    const metal = ctx.createLinearGradient(
      barrier.x,
      barrier.y,
      horizontal ? barrier.x : barrier.x + barrier.width,
      horizontal ? barrier.y + barrier.height : barrier.y
    );
    metal.addColorStop(0, "#d08b4d");
    metal.addColorStop(0.45, "#694735");
    metal.addColorStop(1, "#372b26");
    ctx.shadowColor = "rgba(255, 133, 71, 0.62)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = metal;
    roundedRect(ctx, barrier.x, barrier.y, barrier.width, barrier.height, 4);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255, 211, 147, 0.9)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(38, 29, 25, 0.8)";
    ctx.lineWidth = 2;
    const slots = horizontal ? 4 : 5;
    for (let index = 0; index < slots; index += 1) {
      const ratio = (index + 1) / (slots + 1);
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(barrier.x + barrier.width * ratio, barrier.y + 4);
        ctx.lineTo(barrier.x + barrier.width * ratio, barrier.y + barrier.height - 4);
      } else {
        ctx.moveTo(barrier.x + 4, barrier.y + barrier.height * ratio);
        ctx.lineTo(barrier.x + barrier.width - 4, barrier.y + barrier.height * ratio);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255, 207, 142, 0.82)";
    ctx.font = "7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(barrier.label, barrier.x + barrier.width / 2, barrier.y - 7);
    ctx.restore();
  });
}

function drawBeginnerHazards() {
  const ctx = context;
  const cycle = getBeginnerHazardCycle();
  const active = cycle.active;
  const charging = cycle.warning;
  const pulse = reducedMotionPreference.matches
    ? 1
    : 0.78 + Math.sin(state.elapsed * 8) * 0.22;

  BEGINNER_HAZARDS.forEach((hazard) => {
    ctx.save();
    const color = active ? "#ff7247" : charging ? "#f5b75f" : "#8a6a4b";
    const vent = ctx.createLinearGradient(hazard.x, hazard.y, hazard.x, hazard.y + hazard.height);
    vent.addColorStop(0, active ? "#ffb363" : charging ? "#a77a44" : "#4d4034");
    vent.addColorStop(1, "#211c19");
    ctx.shadowColor = active || charging ? color : "transparent";
    ctx.shadowBlur = active ? 17 * pulse : charging ? 8 : 0;
    ctx.fillStyle = vent;
    roundedRect(ctx, hazard.x, hazard.y, hazard.width, hazard.height, 4);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = active || charging ? color : "rgba(214, 174, 123, 0.45)";
    ctx.stroke();
    ctx.shadowBlur = 0;

    const slots = 5;
    ctx.strokeStyle = active ? "rgba(255, 221, 152, 0.94)" : "rgba(31, 25, 21, 0.9)";
    ctx.lineWidth = 2;
    for (let index = 0; index < slots; index += 1) {
      const x = hazard.x + 10 + index * ((hazard.width - 20) / (slots - 1));
      ctx.beginPath();
      ctx.moveTo(x, hazard.y + 7);
      ctx.lineTo(x, hazard.y + hazard.height - 7);
      ctx.stroke();
    }

    if (active) {
      const flameHeight = 16 + 9 * pulse;
      ctx.fillStyle = `rgba(255, 113, 56, ${0.42 + pulse * 0.3})`;
      ctx.beginPath();
      ctx.moveTo(hazard.x + 6, hazard.y + 3);
      ctx.lineTo(hazard.x + 17, hazard.y - flameHeight);
      ctx.lineTo(hazard.x + 28, hazard.y + 3);
      ctx.lineTo(hazard.x + 39, hazard.y - flameHeight * 0.72);
      ctx.lineTo(hazard.x + 51, hazard.y + 3);
      ctx.lineTo(hazard.x + hazard.width - 6, hazard.y + 3);
      ctx.closePath();
      ctx.fill();
    } else if (charging) {
      ctx.fillStyle = `rgba(255, 188, 94, ${0.35 + pulse * 0.3})`;
      ctx.fillRect(hazard.x + 4, hazard.y - 3, hazard.width - 8, 3);
    }

    ctx.fillStyle = active ? "#ffd0a0" : charging ? "#f4c27d" : "rgba(244, 211, 174, 0.7)";
    ctx.font = "7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(
      active ? "VENT ACTIVE" : charging ? "VENT CHARGING" : "EMBER VENT",
      hazard.x + hazard.width / 2,
      hazard.y + hazard.height + 11
    );
    ctx.restore();
  });
}

function drawTheodolite(aimY = 314, isLaser = false) {
  const ctx = context;
  const originX = 128;
  const originY = 480;
  const aimX = targetX(state.angle);
  const bridgeAlignment = isLaserRouteLevel() && isLaser ? getCrackedAlignment() : null;
  const grandKiln = isGrandKilnLevel();
  const grandBlocked = grandKiln && isLaser && isGrandKilnLaserBlocked();
  const bridgeAligned = Boolean(bridgeAlignment?.aligned && !grandBlocked);
  const bridgeNear = bridgeAlignment && bridgeAlignment.horizontalError <= 24 && !grandBlocked;
  const beginnerTarget = state.selectedLevel === 0 && isLaser ? BEGINNER_TARGETS[state.completed] : null;
  const beginnerError = beginnerTarget ? Math.abs(state.angle - beginnerTarget.angle) : Infinity;
  const beginnerBlocked = Boolean(beginnerTarget && isBeginnerLaserBlocked(beginnerTarget));
  const foundryBlocked = isFoundryLevel() && isFoundryLaserBlocked();
  const beginnerAligned = Boolean(beginnerTarget && !beginnerBlocked && beginnerError <= BEGINNER_AIM_TOLERANCE);
  const beginnerNear = Boolean(beginnerTarget && !beginnerAligned && beginnerError <= BEGINNER_AIM_TOLERANCE * 2);
  const scopeAligned = bridgeAlignment ? bridgeAligned : beginnerAligned;
  const scopeNear = bridgeAlignment ? bridgeNear : beginnerNear && !beginnerBlocked;
  const pulse = 0.82 + Math.sin(state.elapsed * 8) * 0.18;
  const beam = ctx.createLinearGradient(originX, originY - 38, aimX, aimY);
  if (bridgeAlignment) {
    const tone = grandKiln
      ? bridgeAligned
        ? ["rgba(255, 195, 66, 0.12)", "rgba(255, 209, 94, 0.88)", "rgba(255, 245, 185, 0.98)"]
        : bridgeNear
          ? ["rgba(255, 174, 84, 0.12)", "rgba(255, 177, 82, 0.78)", "rgba(255, 224, 159, 0.98)"]
          : ["rgba(251, 102, 67, 0.1)", "rgba(255, 116, 72, 0.7)", "rgba(255, 194, 139, 0.96)"]
      : bridgeAligned
        ? ["rgba(185, 241, 150, 0.12)", "rgba(190, 245, 153, 0.82)", "rgba(231, 255, 205, 0.98)"]
        : bridgeNear
          ? ["rgba(255, 174, 84, 0.12)", "rgba(255, 177, 82, 0.78)", "rgba(255, 224, 159, 0.98)"]
          : ["rgba(251, 102, 67, 0.1)", "rgba(255, 116, 72, 0.7)", "rgba(255, 194, 139, 0.96)"];
    beam.addColorStop(0, tone[0]);
    beam.addColorStop(0.65, tone[1]);
    beam.addColorStop(1, tone[2]);
  } else if (beginnerTarget) {
    const tone = beginnerBlocked
      ? ["rgba(102, 57, 63, 0.12)", "rgba(220, 74, 63, 0.78)", "rgba(255, 130, 103, 0.98)"]
      : beginnerAligned
        ? ["rgba(185, 241, 150, 0.12)", "rgba(190, 245, 153, 0.82)", "rgba(231, 255, 205, 0.98)"]
        : beginnerNear
          ? ["rgba(255, 174, 84, 0.12)", "rgba(255, 177, 82, 0.78)", "rgba(255, 224, 159, 0.98)"]
          : ["rgba(251, 102, 67, 0.1)", "rgba(255, 116, 72, 0.7)", "rgba(255, 194, 139, 0.96)"];
    beam.addColorStop(0, tone[0]);
    beam.addColorStop(0.65, tone[1]);
    beam.addColorStop(1, tone[2]);
  } else if (foundryBlocked) {
    beam.addColorStop(0, "rgba(102, 57, 63, 0.12)");
    beam.addColorStop(0.65, "rgba(220, 74, 63, 0.78)");
    beam.addColorStop(1, "rgba(255, 130, 103, 0.98)");
  } else if (grandBlocked) {
    beam.addColorStop(0, "rgba(102, 57, 63, 0.12)");
    beam.addColorStop(0.65, "rgba(220, 74, 63, 0.78)");
    beam.addColorStop(1, "rgba(255, 130, 103, 0.98)");
  } else {
    beam.addColorStop(0, isLaser ? "rgba(255, 158, 91, 0.12)" : "rgba(248, 217, 153, 0.04)");
    beam.addColorStop(0.65, isLaser ? "rgba(255, 151, 81, 0.78)" : "rgba(248, 217, 153, 0.58)");
    beam.addColorStop(1, isLaser ? "rgba(255, 228, 166, 0.98)" : "rgba(255, 229, 174, 0.83)");
  }
  ctx.save();
  ctx.strokeStyle = beam;
  ctx.lineWidth = isLaser ? 2.5 : 1.5;
  if (isLaser) {
    ctx.shadowColor = beginnerBlocked || foundryBlocked || grandBlocked
      ? "#ff7652"
      : grandKiln && scopeAligned ? "#ffdb70" : scopeAligned ? "#b9f08f" : scopeNear ? "#ffb35f" : "#ff7652";
    ctx.shadowBlur = bridgeAlignment || beginnerTarget ? (scopeAligned ? 22 : scopeNear ? 17 : 12) * pulse : 12;
  } else {
    ctx.setLineDash([6, 6]);
  }
  ctx.beginPath();
  ctx.moveTo(originX, originY - 38);
  ctx.lineTo(aimX, aimY);
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);

  ctx.strokeStyle = foundryBlocked || grandBlocked
    ? "rgba(255, 130, 103, 0.96)"
    : bridgeAlignment || beginnerTarget
    ? grandKiln
      ? scopeAligned ? "rgba(255, 237, 159, 0.98)" : scopeNear ? "rgba(255, 219, 158, 0.92)" : "rgba(255, 190, 150, 0.82)"
      : scopeAligned ? "rgba(211, 255, 181, 0.95)" : scopeNear ? "rgba(255, 219, 158, 0.92)" : "rgba(255, 190, 150, 0.82)"
    : "rgba(255, 222, 157, 0.78)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(aimX, aimY, 15, 0, Math.PI * 2);
  ctx.moveTo(aimX - 22, aimY);
  ctx.lineTo(aimX - 9, aimY);
  ctx.moveTo(aimX + 9, aimY);
  ctx.lineTo(aimX + 22, aimY);
  ctx.moveTo(aimX, aimY - 22);
  ctx.lineTo(aimX, aimY - 9);
  ctx.moveTo(aimX, aimY + 9);
  ctx.lineTo(aimX, aimY + 22);
  ctx.stroke();

  ctx.fillStyle = "#322b24";
  ctx.beginPath();
  ctx.arc(originX, originY - 37, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b89462";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#c8a572";
  ctx.beginPath();
  ctx.arc(originX, originY - 37, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#8b7559";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(originX, originY - 21);
  ctx.lineTo(originX, originY);
  ctx.moveTo(originX - 18, originY);
  ctx.lineTo(originX + 18, originY);
  ctx.moveTo(originX - 12, originY + 2);
  ctx.lineTo(originX - 21, originY + 20);
  ctx.moveTo(originX + 12, originY + 2);
  ctx.lineTo(originX + 21, originY + 20);
  ctx.stroke();
}

function drawPartialCrack(points, reveal) {
  if (reveal <= 0) return;
  const segments = [];
  let totalLength = 0;
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    segments.push({ from, to, length });
    totalLength += length;
  }

  let remaining = totalLength * Math.min(reveal, 1);
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (const segment of segments) {
    if (remaining <= 0) break;
    if (remaining >= segment.length) {
      context.lineTo(segment.to[0], segment.to[1]);
      remaining -= segment.length;
    } else {
      const ratio = remaining / segment.length;
      context.lineTo(
        segment.from[0] + (segment.to[0] - segment.from[0]) * ratio,
        segment.from[1] + (segment.to[1] - segment.from[1]) * ratio
      );
      break;
    }
  }
  context.stroke();
}

function drawThermalCracks() {
  const ctx = context;
  const isGrand = isGrandKilnLevel();
  const isVault = isVaultLevel();
  const progress = Math.min(1, state.crackElapsed / routeCriticalTime());
  const warning = state.crackElapsed >= routeWarningTime();
  const pulse = 0.58 + Math.sin(state.crackElapsed * 7) * 0.3;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 419, WIDTH, 121);
  ctx.clip();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const crack of THERMAL_CRACKS) {
    const reveal = crack.delay === 0
      ? 0.08 + progress * 0.92
      : (progress - crack.delay) / (1 - crack.delay);
    if (reveal <= 0) continue;

    ctx.strokeStyle = "rgba(55, 17, 8, 0.9)";
    ctx.lineWidth = 6;
    ctx.shadowColor = isGrand ? "#f5a928" : isVault ? "#458ad1" : "#e24b20";
    ctx.shadowBlur = warning ? 7 + pulse * 8 : 3 + progress * 5;
    drawPartialCrack(crack.points, reveal);

    ctx.strokeStyle = isGrand
      ? warning
        ? `rgba(255, ${Math.round(198 + pulse * 42)}, 73, ${0.78 + pulse * 0.2})`
        : `rgba(255, ${Math.round(164 + progress * 62)}, 55, ${0.45 + progress * 0.45})`
      : isVault
        ? warning ? `rgba(91, 177, 255, ${0.72 + pulse * 0.25})` : `rgba(84, 150, 224, ${0.4 + progress * 0.4})`
        : warning
          ? `rgba(255, ${Math.round(104 + pulse * 74)}, 56, ${0.72 + pulse * 0.25})`
          : `rgba(255, ${Math.round(119 + progress * 72)}, 83, ${0.4 + progress * 0.4})`;
    ctx.lineWidth = warning ? 2 + pulse * 0.8 : 1.6;
    ctx.shadowColor = isGrand
      ? warning ? "#ffd34f" : "#efaa37"
      : isVault ? warning ? "#4ca9ff" : "#528bd0" : warning ? "#ff5425" : "#f07835";
    ctx.shadowBlur = warning ? 10 + pulse * 10 : 4 + progress * 7;
    drawPartialCrack(crack.points, reveal);
  }
  ctx.restore();
}

function drawThermalCriticalAreas() {
  const ctx = context;
  const isGrand = isGrandKilnLevel();
  const isVault = isVaultLevel();
  const warning = state.crackElapsed >= routeWarningTime();
  const pulse = 0.58 + Math.sin(state.crackElapsed * 7) * 0.3;
  const chasms = isGrand ? GRAND_KILN_CHASMS : isVault ? VAULT_CHASMS : null;
  const areas = chasms
    ? chasms.map((chasm, index) => ({
      x: chasm.x + chasm.width / 2,
      y: Math.min(500, chasm.top + 105),
      label: `${isGrand ? "GULF" : "GAP"} 0${index + 1}`
    }))
    : THERMAL_CRITICAL_AREAS;

  for (const area of areas) {
    ctx.save();
    ctx.strokeStyle = warning
      ? isGrand
        ? `rgba(255, 204, 72, ${0.56 + pulse * 0.4})`
        : isVault ? `rgba(94, 177, 255, ${0.48 + pulse * 0.45})` : `rgba(255, 104, 49, ${0.48 + pulse * 0.45})`
      : "rgba(238, 195, 142, 0.19)";
    ctx.fillStyle = warning
      ? isGrand
        ? `rgba(227, 151, 34, ${0.15 + pulse * 0.1})`
        : isVault ? `rgba(45, 122, 214, ${0.12 + pulse * 0.08})` : `rgba(235, 87, 39, ${0.12 + pulse * 0.08})`
      : "rgba(238, 195, 142, 0.035)";
    ctx.lineWidth = warning ? 1.5 : 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(area.x, area.y, warning ? 13 + pulse * 3 : 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    if (warning) {
      ctx.fillStyle = isGrand
        ? `rgba(255, 229, 139, ${0.75 + pulse * 0.2})`
        : isVault
          ? `rgba(161, 210, 255, ${0.7 + pulse * 0.25})`
          : `rgba(255, 183, 126, ${0.7 + pulse * 0.25})`;
      ctx.font = "8px monospace";
      ctx.textAlign = "center";
      ctx.fillText(area.label, area.x, area.y - 17);
      ctx.textAlign = "left";
    }
    ctx.restore();
  }
}

function drawCrackedChamberBackground() {
  const ctx = context;
  const isGrand = isGrandKilnLevel();
  const isVault = isVaultLevel();
  const backdrop = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  backdrop.addColorStop(0, isGrand ? "#20150c" : isVault ? "#111a29" : "#1a1922");
  backdrop.addColorStop(0.52, isGrand ? "#3d2810" : isVault ? "#1d2b42" : "#302129");
  backdrop.addColorStop(1, isGrand ? "#100d0b" : isVault ? "#111722" : "#1a171b");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const kilnGlow = ctx.createRadialGradient(515, 390, 14, 515, 390, 480);
  kilnGlow.addColorStop(0, isGrand ? "rgba(255, 190, 53, 0.28)" : isVault ? "rgba(55, 142, 227, 0.2)" : "rgba(224, 88, 42, 0.18)");
  kilnGlow.addColorStop(0.48, isGrand ? "rgba(174, 105, 24, 0.18)" : isVault ? "rgba(46, 91, 158, 0.13)" : "rgba(151, 59, 39, 0.11)");
  kilnGlow.addColorStop(1, isGrand ? "rgba(174, 105, 24, 0)" : isVault ? "rgba(46, 91, 158, 0)" : "rgba(151, 59, 39, 0)");
  ctx.fillStyle = kilnGlow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = "rgba(13, 13, 19, 0.73)";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(WIDTH, 0);
  ctx.lineTo(WIDTH, 300);
  ctx.quadraticCurveTo(840, 88, 660, 78);
  ctx.lineTo(300, 78);
  ctx.quadraticCurveTo(120, 88, 0, 300);
  ctx.closePath();
  ctx.fill();

  const crownGlow = ctx.createRadialGradient(480, 208, 8, 480, 208, 175);
  crownGlow.addColorStop(0, isGrand ? "rgba(255, 220, 126, 0.18)" : "rgba(255, 220, 126, 0)");
  crownGlow.addColorStop(1, "rgba(255, 220, 126, 0)");
  ctx.fillStyle = crownGlow;
  ctx.fillRect(250, 28, 460, 360);

  ctx.strokeStyle = isGrand ? "rgba(255, 218, 126, 0.27)" : isVault ? "rgba(131, 175, 221, 0.16)" : "rgba(183, 133, 119, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 326);
  ctx.quadraticCurveTo(115, 117, 480, 98);
  ctx.quadraticCurveTo(846, 117, 928, 326);
  ctx.stroke();
  ctx.strokeStyle = isGrand ? "rgba(255, 184, 67, 0.24)" : isVault ? "rgba(87, 148, 214, 0.14)" : "rgba(226, 106, 57, 0.11)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(65, 349);
  ctx.quadraticCurveTo(170, 150, 480, 137);
  ctx.quadraticCurveTo(790, 150, 895, 349);
  ctx.stroke();

  for (let column = 0; column < 8; column += 1) {
    const x = 70 + column * 118;
    ctx.strokeStyle = isGrand ? "rgba(255, 206, 110, 0.1)" : isVault ? "rgba(155, 190, 228, 0.08)" : "rgba(204, 157, 145, 0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 104 + (column % 2) * 13);
    ctx.lineTo(x + 24, 311);
    ctx.stroke();
    ctx.fillStyle = isGrand ? "rgba(209, 146, 50, 0.13)" : isVault ? "rgba(88, 143, 203, 0.1)" : "rgba(225, 144, 102, 0.07)";
    ctx.fillRect(x - 5, 176, 34, 3);
  }

  ctx.fillStyle = "#29242a";
  ctx.fillRect(0, 419, WIDTH, 121);
  const floorGlow = ctx.createLinearGradient(0, 419, 0, 540);
  floorGlow.addColorStop(0, isGrand ? "rgba(255, 175, 38, 0.2)" : isVault ? "rgba(50, 124, 208, 0.18)" : "rgba(205, 88, 48, 0.14)");
  floorGlow.addColorStop(1, "rgba(205, 88, 48, 0)");
  ctx.fillStyle = floorGlow;
  ctx.fillRect(0, 419, WIDTH, 121);
  ctx.fillStyle = "rgba(10, 9, 12, 0.38)";
  ctx.fillRect(0, 419, WIDTH, 5);

  ctx.fillStyle = isGrand ? "rgba(255, 224, 157, 0.76)" : isVault ? "rgba(193, 215, 241, 0.64)" : "rgba(224, 193, 184, 0.58)";
  ctx.font = "10px monospace";
  ctx.fillText(isGrand ? "KILN 06  /  THE GRAND KILN" : isVault ? "KILN 03  /  COBALT CROSSING" : "KILN 02  /  CRACKED CHAMBER", 24, 29);
  ctx.fillStyle = isGrand ? "rgba(255, 204, 89, 0.86)" : isVault ? "rgba(112, 183, 255, 0.72)" : "rgba(243, 145, 91, 0.62)";
  ctx.textAlign = "right";
  ctx.fillText(isGrand ? "GOLDEN CROWN SPANS  ·  ERUPTION WATCH" : isVault ? "COBALT VIADUCTS  ·  COLLAPSE WATCH" : "LASER VIADUCT  ·  THERMAL WATCH", WIDTH - 24, 29);
  ctx.textAlign = "left";
}

function drawChasm(chasm, index, isVault = false, isGrand = false) {
  const ctx = context;
  const gradient = ctx.createLinearGradient(0, chasm.top, 0, HEIGHT);
  gradient.addColorStop(0, isGrand ? "#130e08" : isVault ? "#0e1520" : "#100f15");
  gradient.addColorStop(0.55, isGrand ? "#231707" : isVault ? "#131d2b" : "#171319");
  gradient.addColorStop(1, isGrand ? "#9b5715" : isVault ? "#182d4b" : "#4c1d17");
  ctx.fillStyle = gradient;
  ctx.fillRect(chasm.x, chasm.top, chasm.width, HEIGHT - chasm.top);

  const fire = ctx.createRadialGradient(
    chasm.x + chasm.width / 2,
    524,
    2,
    chasm.x + chasm.width / 2,
    524,
    chasm.width * 0.76
  );
  fire.addColorStop(0, isGrand ? "rgba(255, 225, 112, 0.82)" : isVault ? "rgba(97, 181, 255, 0.68)" : "rgba(255, 143, 59, 0.72)");
  fire.addColorStop(0.22, isGrand ? "rgba(236, 145, 30, 0.62)" : isVault ? "rgba(42, 105, 204, 0.45)" : "rgba(231, 74, 35, 0.48)");
  fire.addColorStop(1, isGrand ? "rgba(236, 145, 30, 0)" : isVault ? "rgba(42, 105, 204, 0)" : "rgba(231, 74, 35, 0)");
  ctx.fillStyle = fire;
  ctx.fillRect(chasm.x - 12, 470, chasm.width + 24, 70);

  ctx.strokeStyle = isGrand ? "rgba(255, 221, 110, 0.92)" : isVault ? "rgba(104, 189, 255, 0.7)" : "rgba(255, 139, 73, 0.64)";
  ctx.shadowColor = isGrand ? "#ffc43d" : isVault ? "#448df0" : "#e9562e";
  ctx.shadowBlur = 10;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(chasm.x, chasm.top + 2);
  ctx.lineTo(chasm.x + chasm.width, chasm.top + 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = isGrand ? "rgba(255, 226, 146, 0.72)" : isVault ? "rgba(161, 210, 255, 0.54)" : "rgba(251, 157, 95, 0.44)";
  ctx.font = "7px monospace";
  ctx.textAlign = "center";
  ctx.fillText(`${isGrand ? "GOLDEN GULF" : "CHASM"} 0${index + 1}`, chasm.x + chasm.width / 2, 450);
  ctx.textAlign = "left";
}

function drawCeramicPlatforms(platforms, isVault = false, isGrand = false) {
  const ctx = context;
  platforms.forEach((platform, index) => {
    const shadow = ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.height + 16);
    shadow.addColorStop(0, isGrand ? "rgba(255, 191, 55, 0.28)" : "rgba(255, 118, 58, 0.2)");
    shadow.addColorStop(1, "rgba(255, 118, 58, 0)");
    ctx.fillStyle = shadow;
    ctx.fillRect(platform.x - 8, platform.y, platform.width + 16, platform.height + 17);

    const ceramic = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + platform.height);
    ceramic.addColorStop(0, isGrand ? "#fff0a8" : isVault ? "#b1bfce" : "#b9a59a");
    ceramic.addColorStop(0.18, isGrand ? "#d39b3d" : isVault ? "#697f9a" : "#776b70");
    ceramic.addColorStop(1, isGrand ? "#604016" : isVault ? "#303d50" : "#3b343c");
    ctx.fillStyle = ceramic;
    roundedRect(ctx, platform.x, platform.y, platform.width, platform.height, 5);
    ctx.fill();
    ctx.strokeStyle = isGrand ? "rgba(255, 235, 169, 0.82)" : isVault ? "rgba(196, 220, 247, 0.58)" : "rgba(234, 207, 183, 0.54)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = isGrand ? "rgba(255, 247, 197, 0.8)" : isVault ? "rgba(197, 224, 255, 0.55)" : "rgba(247, 224, 194, 0.48)";
    roundedRect(ctx, platform.x + 4, platform.y + 3, platform.width - 8, 3, 1.5);
    ctx.fill();
    ctx.strokeStyle = "rgba(34, 26, 29, 0.42)";
    ctx.lineWidth = 1;
    for (let tile = 1; tile < Math.floor(platform.width / 36); tile += 1) {
      const tileX = platform.x + tile * 36;
      ctx.beginPath();
      ctx.moveTo(tileX, platform.y + 7);
      ctx.lineTo(tileX - 2, platform.y + platform.height - 4);
      ctx.stroke();
    }

    ctx.strokeStyle = isGrand
      ? "rgba(255, 203, 83, 0.5)"
      : isVault ? "rgba(115, 177, 238, 0.32)"
        : index === 1 ? "rgba(242, 178, 117, 0.32)" : "rgba(222, 130, 90, 0.26)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(platform.x + platform.width * 0.55, platform.y + 8);
    ctx.lineTo(platform.x + platform.width * 0.52, platform.y + 14);
    ctx.lineTo(platform.x + platform.width * 0.58, platform.y + 20);
    ctx.lineTo(platform.x + platform.width * 0.54, platform.y + 25);
    ctx.stroke();
  });
}

function drawViaductSpan(span, index) {
  const ctx = context;
  const isGrand = isGrandKilnLevel();
  const isVault = isVaultLevel();
  const { from, to } = span;
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const pulse = 0.78 + Math.sin(state.elapsed * 5 + index) * 0.22;
  ctx.save();
  ctx.lineCap = "round";
  ctx.shadowColor = isGrand ? "#ffd45b" : isVault ? "#76baff" : "#ffc17a";
  ctx.shadowBlur = 17 + pulse * 8;
  ctx.strokeStyle = isGrand
    ? `rgba(255, 191, 55, ${0.42 + pulse * 0.25})`
    : isVault
      ? `rgba(100, 177, 255, ${0.34 + pulse * 0.2})`
      : `rgba(237, 129, 70, ${0.34 + pulse * 0.2})`;
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y - 2);
  ctx.lineTo(to.x, to.y - 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#513a35";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.strokeStyle = isGrand ? "#ffd45b" : isVault ? "#79baff" : "#e4ad70";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y - 1);
  ctx.lineTo(to.x, to.y - 1);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 229, 174, 0.9)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y - 2);
  ctx.lineTo(to.x, to.y - 2);
  ctx.stroke();

  const plates = Math.max(2, Math.floor(distance / 16));
  for (let plate = 0; plate <= plates; plate += 1) {
    const ratio = plate / plates;
    const x = from.x + (to.x - from.x) * ratio;
    const y = from.y + (to.y - from.y) * ratio;
    ctx.save();
    ctx.translate(x, y - 1);
    ctx.rotate(angle);
    ctx.fillStyle = isGrand
      ? plate % 2 === 0 ? "#ffdf82" : "#c58a2c"
      : isVault
        ? plate % 2 === 0 ? "#8db7e3" : "#668db8"
        : plate % 2 === 0 ? "#c79a6c" : "#b1815d";
    roundedRect(ctx, -5, -5, 10, 10, 1.5);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 224, 173, 0.68)";
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }
  const sparkRatio = (state.elapsed * 0.38 + index * 0.43) % 1;
  const sparkX = from.x + (to.x - from.x) * sparkRatio;
  const sparkY = from.y + (to.y - from.y) * sparkRatio;
  ctx.shadowColor = "#fff0bd";
  ctx.shadowBlur = 15;
  ctx.fillStyle = `rgba(255, 246, 204, ${0.72 + pulse * 0.25})`;
  ctx.beginPath();
  ctx.arc(sparkX, sparkY - 2, 2.4 + pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = isGrand ? "rgba(255, 221, 123, 0.95)" : isVault ? "rgba(150, 203, 255, 0.82)" : "rgba(246, 202, 144, 0.75)";
  ctx.font = "7px monospace";
  ctx.textAlign = "center";
  ctx.fillText(`${isGrand ? "GOLDEN" : isVault ? "COBALT" : "VIADUCT"} 0${index + 1}`, (from.x + to.x) / 2, (from.y + to.y) / 2 - 13);
  ctx.textAlign = "left";
  ctx.restore();
}

function drawViaductPreview() {
  if (state.completed % 2 !== 1 || state.finished) return;
  const anchors = getRouteGeometry().anchors;
  const from = anchors[state.completed - 1];
  const target = anchors[state.completed];
  if (!from || !target) return;

  const alignment = getCrackedAlignment();
  const pulse = 0.78 + Math.sin(state.elapsed * 9) * 0.22;
  const end = { x: targetX(state.angle), y: target.y };
  const isGrand = isGrandKilnLevel();
  context.save();
  context.lineCap = "round";
  context.strokeStyle = alignment?.aligned
    ? isGrand
      ? `rgba(255, 229, 132, ${0.86 + pulse * 0.14})`
      : isVaultLevel() ? `rgba(182, 226, 255, ${0.82 + pulse * 0.18})` : `rgba(215, 255, 172, ${0.82 + pulse * 0.18})`
    : alignment && alignment.horizontalError <= 24
      ? isGrand
        ? `rgba(255, 190, 81, ${0.7 + pulse * 0.2})`
        : isVaultLevel() ? `rgba(255, 209, 137, ${0.64 + pulse * 0.2})` : `rgba(255, 197, 116, ${0.64 + pulse * 0.2})`
      : isGrand
        ? `rgba(217, 139, 43, ${0.5 + pulse * 0.2})`
        : isVaultLevel() ? `rgba(97, 169, 239, ${0.45 + pulse * 0.2})` : `rgba(255, 133, 87, ${0.45 + pulse * 0.2})`;
  context.shadowColor = alignment?.aligned
    ? isGrand ? "#ffe27a" : isVaultLevel() ? "#9dd2ff" : "#b9f08f"
    : isGrand ? "#d99938" : isVaultLevel() ? "#559de8" : "#f28a50";
  context.shadowBlur = alignment?.aligned ? 20 + pulse * 9 : 12 + pulse * 5;
  context.lineWidth = alignment?.aligned ? 4 : 2.5;
  if (!alignment?.aligned) context.setLineDash([7, 6]);
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.setLineDash([]);

  if (alignment?.aligned) {
    const sparkRatio = (state.elapsed * 0.65) % 1;
    const sparkX = from.x + (end.x - from.x) * sparkRatio;
    const sparkY = from.y + (end.y - from.y) * sparkRatio;
    context.fillStyle = "#fff3c2";
    context.shadowColor = isGrand ? "#ffe27a" : isVaultLevel() ? "#a5d9ff" : "#c8ff9b";
    context.shadowBlur = 16;
    context.beginPath();
    context.arc(sparkX, sparkY, 3 + pulse, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawCrackedAnchors() {
  const ctx = context;
  const isGrand = isGrandKilnLevel();
  const { anchors } = getRouteGeometry();
  anchors.forEach((anchor, index) => {
    const connected = index < state.completed;
    const active = index === state.completed && !state.finished;
    const alignment = active ? getCrackedAlignment() : null;
    const aligned = alignment?.aligned || false;
    const pulse = 0.7 + Math.sin(state.elapsed * 3.4 + index) * 0.18;
    const color = connected || aligned
      ? isGrand ? "#ffe48a" : isVaultLevel() ? "#9ccfff" : "#b9e99c"
      : isGrand ? "#f5bf51" : isVaultLevel() ? "#92b8e4" : "#ffd08b";
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = active ? (aligned ? 28 : 17) * pulse : connected ? 10 : 4;
    ctx.fillStyle = connected || aligned
      ? isGrand ? "rgba(173, 112, 28, 0.94)" : isVaultLevel() ? "rgba(67, 117, 168, 0.9)" : "rgba(102, 143, 91, 0.84)"
      : "rgba(39, 43, 55, 0.94)";
    ctx.strokeStyle = connected || aligned
      ? isGrand ? "#fff0a8" : isVaultLevel() ? "#b5ddff" : "#c6f0a8"
      : isGrand
        ? `rgba(255, 220, 111, ${active ? pulse : 0.82})`
        : isVaultLevel() ? `rgba(154, 204, 255, ${active ? pulse : 0.78})` : `rgba(255, 207, 137, ${active ? pulse : 0.78})`;
    ctx.lineWidth = active ? aligned ? 2.5 : 2 : 1.5;
    ctx.beginPath();
    ctx.arc(anchor.x, anchor.y, active ? (aligned ? 15 : 12) + pulse : 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = connected || aligned
      ? isGrand ? "#fff9dc" : isVaultLevel() ? "#e0f2ff" : "#e4f2d3"
      : isGrand ? "#fff0bc" : isVaultLevel() ? "#d4e9ff" : "#ffe3b2";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(connected ? "✓" : anchor.id, anchor.x, anchor.y);
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = isGrand ? "rgba(255, 229, 153, 0.95)" : isVaultLevel() ? "rgba(190, 219, 250, 0.86)" : "rgba(245, 220, 187, 0.82)";
    ctx.font = "7px monospace";
    ctx.fillText(`ANCHOR ${anchor.id}`, anchor.x, anchor.y - 21);
    ctx.restore();
  });
}

function drawKilnExit() {
  const ctx = context;
  const isGrand = isGrandKilnLevel();
  const { platforms } = getRouteGeometry();
  const x = SCOUT_EXIT_X + 9;
  const baseY = platforms[platforms.length - 1].y;
  const pulse = 0.72 + Math.sin(state.elapsed * 3.2) * 0.2;
  ctx.save();
  ctx.strokeStyle = state.won
    ? isGrand
      ? `rgba(255, 237, 165, ${pulse})`
      : isVaultLevel() ? `rgba(187, 224, 255, ${pulse})` : `rgba(187, 224, 158, ${pulse})`
    : isGrand
      ? `rgba(255, 199, 73, ${pulse})`
      : isVaultLevel() ? `rgba(116, 188, 255, ${pulse})` : `rgba(238, 193, 126, ${pulse})`;
  ctx.shadowColor = state.won
    ? isGrand ? "#fff0ad" : isVaultLevel() ? "#8ac6ff" : "#9cc77c"
    : isGrand ? "#f4b52f" : isVaultLevel() ? "#438be0" : "#ef9854";
  ctx.shadowBlur = 14 * pulse;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 21, baseY);
  ctx.lineTo(x - 21, baseY - 43);
  ctx.quadraticCurveTo(x, baseY - 70, x + 21, baseY - 43);
  ctx.lineTo(x + 21, baseY);
  ctx.stroke();
  ctx.fillStyle = state.won
    ? isGrand
      ? "rgba(255, 213, 92, 0.22)"
      : isVaultLevel() ? "rgba(105, 169, 232, 0.18)" : "rgba(156, 199, 124, 0.15)"
    : isGrand
      ? "rgba(233, 155, 34, 0.22)"
      : isVaultLevel() ? "rgba(52, 126, 209, 0.16)" : "rgba(229, 132, 72, 0.12)";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(247, 216, 173, 0.86)";
  ctx.font = "8px monospace";
  ctx.textAlign = "center";
  ctx.fillText(isGrand ? "GRAND CROWN" : "KILN EXIT", x, baseY - 77);
  ctx.restore();
}

function drawKilnScout() {
  const ctx = context;
  const isGrand = isGrandKilnLevel();
  const isVault = isVaultLevel();
  const x = state.scoutX;
  const y = state.scoutY - SCOUT_RADIUS;
  ctx.fillStyle = "rgba(10, 9, 11, 0.5)";
  ctx.beginPath();
  ctx.ellipse(x, state.scoutY + 2, 12, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const ceramic = ctx.createRadialGradient(x - 3, y - 4, 1, x, y, SCOUT_RADIUS + 4);
  ceramic.addColorStop(0, state.won ? "#f0e2bd" : "#f1d6b1");
  ceramic.addColorStop(0.55, state.won
    ? isGrand ? "#fff0a8" : isVault ? "#86bce9" : "#97b881"
    : isGrand ? "#dfab46" : isVault ? "#6d9fcf" : "#d59b68");
  ceramic.addColorStop(1, "#59453e");
  ctx.fillStyle = ceramic;
  ctx.strokeStyle = state.won
    ? isGrand ? "#fff4c2" : isVault ? "#d7edff" : "#d9f0c2"
    : isGrand ? "#ffe59a" : isVault ? "#a9d8ff" : "#f4c985";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, SCOUT_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#49332d";
  ctx.beginPath();
  ctx.arc(x, y - 1, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawGrandKilnMovingBarriers() {
  const ctx = context;
  const anchor = getRouteGeometry().anchors[state.completed];
  const origin = { x: 128, y: 442 };
  const destination = anchor ? { x: targetX(state.angle), y: anchor.y } : null;
  getGrandKilnMovingBarriers().forEach((barrier) => {
    const horizontal = barrier.axis === "x";
    const rail = horizontal
      ? { x: barrier.baseX - barrier.range, y: barrier.y + barrier.height / 2, width: barrier.range * 2 + barrier.width, height: 3 }
      : { x: barrier.x + barrier.width / 2, y: barrier.baseY - barrier.range, width: 3, height: barrier.range * 2 + barrier.height };
    const blocking = Boolean(destination && segmentIntersectsRect(origin, destination, barrier));
    ctx.save();
    ctx.fillStyle = "rgba(25, 17, 12, 0.8)";
    ctx.fillRect(rail.x, rail.y, rail.width, rail.height);
    ctx.fillStyle = blocking ? "rgba(255, 114, 75, 0.9)" : "rgba(255, 214, 104, 0.76)";
    if (horizontal) {
      ctx.fillRect(rail.x, rail.y - 2, 5, 7);
      ctx.fillRect(rail.x + rail.width - 5, rail.y - 2, 5, 7);
    } else {
      ctx.fillRect(rail.x - 2, rail.y, 7, 5);
      ctx.fillRect(rail.x - 2, rail.y + rail.height - 5, 7, 5);
    }

    const metal = ctx.createLinearGradient(
      barrier.x,
      barrier.y,
      horizontal ? barrier.x : barrier.x + barrier.width,
      horizontal ? barrier.y + barrier.height : barrier.y
    );
    metal.addColorStop(0, blocking ? "#ffb27b" : "#ffe7a0");
    metal.addColorStop(0.5, blocking ? "#bd573b" : "#ad7728");
    metal.addColorStop(1, "#49321e");
    ctx.shadowColor = blocking ? "#ff7652" : "#ffd45b";
    ctx.shadowBlur = blocking ? 17 : 12;
    ctx.fillStyle = metal;
    roundedRect(ctx, barrier.x, barrier.y, barrier.width, barrier.height, 4);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = blocking ? "rgba(255, 195, 160, 0.96)" : "rgba(255, 235, 174, 0.92)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(49, 32, 18, 0.86)";
    ctx.lineWidth = 2;
    const slots = horizontal ? 6 : 4;
    for (let index = 0; index < slots; index += 1) {
      const ratio = (index + 1) / (slots + 1);
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(barrier.x + barrier.width * ratio, barrier.y + 3);
        ctx.lineTo(barrier.x + barrier.width * ratio, barrier.y + barrier.height - 3);
      } else {
        ctx.moveTo(barrier.x + 3, barrier.y + barrier.height * ratio);
        ctx.lineTo(barrier.x + barrier.width - 3, barrier.y + barrier.height * ratio);
      }
      ctx.stroke();
    }
    ctx.fillStyle = blocking ? "#ffb394" : "rgba(255, 232, 175, 0.92)";
    ctx.font = "7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(blocking ? "SIGHT BLOCKED" : barrier.label, barrier.x + barrier.width / 2, barrier.y - 5);
    ctx.restore();
  });
}

function drawGrandKilnFogVeil() {
  const fog = getGrandKilnFogCycle();
  if (!fog.dense && !fog.warning) return;
  const ctx = context;
  const time = reducedMotionPreference.matches ? 0 : state.elapsed;
  const alpha = fog.dense ? 0.25 + Math.sin(time * 2.2) * 0.03 : 0.1;
  const offset = ((time * 24) % (WIDTH + 680)) - 680;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(32, 326);
  ctx.quadraticCurveTo(115, 117, 480, 98);
  ctx.quadraticCurveTo(846, 117, 928, 326);
  ctx.lineTo(928, 419);
  ctx.lineTo(32, 419);
  ctx.closePath();
  ctx.clip();
  const veil = ctx.createLinearGradient(0, 170, 0, 420);
  veil.addColorStop(0, `rgba(222, 220, 207, ${alpha * 0.1})`);
  veil.addColorStop(0.55, `rgba(224, 222, 205, ${alpha})`);
  veil.addColorStop(1, `rgba(236, 191, 121, ${alpha * 0.16})`);
  ctx.fillStyle = veil;
  ctx.fillRect(0, 170, WIDTH, 250);
  const bank = ctx.createLinearGradient(offset, 0, offset + 680, 0);
  bank.addColorStop(0, "rgba(232, 225, 209, 0)");
  bank.addColorStop(0.45, `rgba(231, 227, 213, ${alpha})`);
  bank.addColorStop(1, "rgba(232, 225, 209, 0)");
  ctx.fillStyle = bank;
  ctx.fillRect(0, 240, WIDTH, 128);
  ctx.restore();
}

function drawCrackedChamberFrame() {
  const isGrand = isGrandKilnLevel();
  const isVault = isVaultLevel();
  const route = getRouteGeometry();
  drawCrackedChamberBackground();
  drawKilnFog();
  drawThermalCracks();
  route.chasms.forEach((chasm, index) => drawChasm(chasm, index, isVault, isGrand));
  drawThermalCriticalAreas();
  drawCeramicPlatforms(route.platforms, isVault, isGrand);
  route.spans.forEach(drawViaductSpan);
  drawViaductPreview();
  drawKilnExit();
  drawCrackedAnchors();
  if (isGrandKilnLevel()) {
    drawGrandKilnMovingBarriers();
    drawGrandKilnFogVeil();
  }
  drawKilnScout();
  const activeAnchor = route.anchors[Math.min(state.completed, route.anchors.length - 1)];
  drawTheodolite(activeAnchor.y, true);
}

function drawFrame() {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  if (state.selectedLevel === 0) {
    drawBeginnerFrame();
  } else if (isLaserRouteLevel()) {
    drawCrackedChamberFrame();
  } else {
    drawBackground();
    drawKilnFog();
    drawShelf();
    vessels.forEach((vessel, index) => drawVessel(vessel, index, state.elapsed));
    drawTheodolite();
    if (isFoundryLevel()) drawFoundryMovingBarriers();
  }
  drawAmbientEmbers();
  drawParticleEffects();
  if (state.won) drawVictoryAnimation();
}

function drawVictoryAnimation() {
  const ctx = context;
  const grand = isGrandKilnLevel();
  if (reducedMotionPreference.matches) {
    const glow = ctx.createRadialGradient(480, 340, 12, 480, 340, 250);
    glow.addColorStop(0, grand ? "rgba(255, 213, 92, 0.2)" : "rgba(245, 214, 146, 0.12)");
    glow.addColorStop(1, grand ? "rgba(255, 213, 92, 0)" : "rgba(245, 214, 146, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    return;
  }

  const elapsed = state.victoryElapsed;
  const duration = grand ? 4.2 : 2.8;
  if (elapsed >= duration) return;
  const opacity = 1 - elapsed / duration;
  const colors = grand
    ? ["#fff0ae", "#ffd45c", "#e7a532", "#fff9dc"]
    : ["#f3d28e", "#c5e1a2", "#a9c8e8", "#f0a86f"];
  const burstCount = grand ? 3 : 2;
  const particlesPerBurst = grand ? 30 : 27;
  ctx.save();
  for (let burst = 0; burst < burstCount; burst += 1) {
    ctx.globalAlpha = opacity * 0.72;
    ctx.strokeStyle = grand ? colors[burst] : burst === 0 ? "#f3d28e" : "#c5e1a2";
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 17;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(burst === 0 ? 300 : burst === 1 ? 660 : 480, burst === 2 ? 190 : 280, elapsed * (125 + burst * 24), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  for (let index = 0; index < burstCount * particlesPerBurst; index += 1) {
    const burst = Math.floor(index / particlesPerBurst);
    const localIndex = index % particlesPerBurst;
    const angle = (localIndex / particlesPerBurst) * Math.PI * 2 + burst * 0.13;
    const speed = 55 + (index * 29) % 76;
    const originX = burst === 0 ? 300 : burst === 1 ? 660 : 480;
    const originY = (burst === 2 ? 190 : 280) + (index * 17) % 54;
    const x = originX + Math.cos(angle) * speed * elapsed;
    const y = originY + Math.sin(angle) * speed * elapsed + 28 * elapsed * elapsed;
    if (x < 0 || x > WIDTH || y < 0 || y > HEIGHT) continue;
    ctx.globalAlpha = opacity;
    ctx.fillStyle = colors[index % colors.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + elapsed * 2);
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();
  }
  ctx.restore();
}

function update(delta) {
  const remainingAngle = state.aimTargetAngle - state.angle;
  const ease = reducedMotionPreference.matches ? 1 : 1 - Math.exp(-AIM_EASING_SPEED * delta);
  state.angle += remainingAngle * ease;
  if (Math.abs(remainingAngle) < 0.01) state.angle = state.aimTargetAngle;
  angleReadout.textContent = formatAngle(state.angle);
  updateAlignmentFeedback();
  if (state.heatMode === "fuel") {
    state.heat += 7 * delta;
  } else if (state.heatMode === "vent") {
    state.heat -= 10 * delta;
  } else {
    state.heat -= 1.6 * delta;
  }
  state.heat = Math.max(HEAT_MIN, Math.min(HEAT_MAX, state.heat));
  state.elapsed += delta;
  updateParticleEffects(delta);
  if (state.won) state.victoryElapsed += delta;
  if (state.selectedLevel === 0 && !state.finished) {
    state.barrierElapsed += delta;
  }
  if (isLaserRouteLevel() && !state.finished) {
    state.crackElapsed += delta * thermalStageFor(state.crackElapsed).rate;
    if (!state.crackWarningShown && state.crackElapsed >= routeWarningTime()) {
      state.crackWarningShown = true;
      playUiSound(260, 0.3);
      setMessage(isVaultLevel()
        ? "Vault warning: cobalt fissures are spreading. Finish the three spans and escape now!"
        : isGrandKilnLevel()
          ? "Grand Kiln warning: molten gold is nearing the upper terraces. Link the spans and reach the crown now!"
          : "Thermal warning: cracks are nearing the gap supports. Finish the viaduct route now!");
    }
    if (state.crackElapsed >= routeCriticalTime()) {
      state.finished = true;
      state.failed = true;
      setMessage(isVaultLevel()
        ? "The cobalt vault collapsed! Retry Level 3 and build the route faster."
        : isGrandKilnLevel()
          ? "The Grand Kiln erupted! Retry and link the golden spans before the crown is lost."
          : "Thermal breach! The cracks reached the chamber supports. Restart Level 2 and build the viaducts sooner.");
      updateHud();
    }
  }
  state.hudElapsed += delta;
  if (state.hudElapsed >= 0.15) {
    updateHud();
    state.hudElapsed = 0;
  }
}

let previousTime = 0;
function gameLoop(time) {
  const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
  previousTime = time;
  if (gameScreen.hidden) {
    drawMenuKiln(time);
  } else {
    update(delta);
    drawFrame();
  }
  window.requestAnimationFrame(gameLoop);
}

document.getElementById("menu-play").addEventListener("click", () => {
  playUiSound(520, 0.1);
  startSurvey();
});
document.getElementById("menu-levels").addEventListener("click", () => {
  playUiSound(470, 0.09);
  showMenuDialog("levels");
});
document.getElementById("menu-instructions").addEventListener("click", () => {
  playUiSound(470, 0.09);
  showMenuDialog("instructions");
});
document.getElementById("menu-exit").addEventListener("click", () => {
  playUiSound(350, 0.1);
  showMenuDialog("exit");
});
soundButton.addEventListener("click", () => {
  setSoundEnabled(!state.soundEnabled);
});
document.addEventListener("visibilitychange", () => {
  if (!audioContext || !state.soundEnabled) return;
  if (document.hidden) {
    stopBackgroundMusic();
    audioContext.suspend().catch((error) => {
      console.warn("Background audio could not be paused.", error);
    });
  } else {
    audioContext.resume().then(() => {
      if (state.soundEnabled) scheduleBackgroundMusic();
    }).catch((error) => {
      console.warn("Background audio could not be resumed.", error);
    });
  }
});
document.getElementById("dialog-close").addEventListener("click", () => menuDialog.close());
menuDialog.addEventListener("click", (event) => {
  if (event.target === menuDialog) menuDialog.close();
});
dialogContent.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button");
  if (!button) return;
  playUiSound(520, 0.1);
  if (button.hasAttribute("data-level-index")) {
    const levelIndex = Number(button.dataset.levelIndex);
    if (levelIndex + 1 > unlockedLevel) return;
    menuDialog.close();
    startSurvey(levelIndex);
  } else if (button.id === "level-back" || button.id === "stay-here") {
    menuDialog.close();
  } else if (button.id === "instructions-play") {
    menuDialog.close();
    startSurvey(0);
  } else if (button.id === "close-tab") {
    window.close();
    const notice = document.getElementById("exit-notice");
    if (notice) notice.textContent = "Your browser won't allow this page to close itself. You can close this tab manually.";
  }
});
document.getElementById("home-button").addEventListener("click", () => {
  playUiSound(420, 0.1);
  gameScreen.hidden = true;
  mainMenu.hidden = false;
  window.scrollTo(0, 0);
});
function goToNextLevel() {
  if (!state.finished || !state.won || state.selectedLevel >= LEVELS.length - 1) return;
  playUiSound(620, 0.12);
  startSurvey(state.selectedLevel + 1);
}

nextLevelButton.addEventListener("click", goToNextLevel);
resultNextButton.addEventListener("click", goToNextLevel);
retryLevelButton.addEventListener("click", () => {
  playUiSound(420, 0.1);
  restartGame();
});

angleSlider.addEventListener("input", () => setAngle(angleSlider.value));
document.getElementById("angle-left").addEventListener("click", () => adjustAngle(-1, true));
document.getElementById("angle-right").addEventListener("click", () => adjustAngle(1, true));
document.querySelectorAll(".glaze-option").forEach((button) => {
  button.addEventListener("click", () => setGlaze(button.dataset.glaze));
});
document.getElementById("fuel-button").addEventListener("click", () => setHeatMode("fuel"));
document.getElementById("vent-button").addEventListener("click", () => setHeatMode("vent"));
document.getElementById("scout-left").addEventListener("click", () => moveKilnScout(-1));
document.getElementById("scout-right").addEventListener("click", () => moveKilnScout(1));
fireButton.addEventListener("click", fireVessel);
document.getElementById("restart-button").addEventListener("click", restartGame);

document.addEventListener("keydown", (event) => {
  if (!gameScreen.hidden && menuDialog.open) return;
  if (gameScreen.hidden) return;
  if (isLaserRouteLevel() && (event.key.toLowerCase() === "a" || event.key.toLowerCase() === "d")) {
    event.preventDefault();
    moveKilnScout(event.key.toLowerCase() === "a" ? -1 : 1);
    return;
  }
  if (event.target instanceof HTMLInputElement) {
    if (event.code === "Space") {
      event.preventDefault();
      fireVessel();
    }
    return;
  }
  if (event.code === "ArrowLeft" || event.code === "ArrowRight" || event.code === "ArrowUp" || event.code === "ArrowDown" || event.code === "Space") {
    event.preventDefault();
  }
  if (event.code === "ArrowLeft") adjustAngle(-1);
  if (event.code === "ArrowRight") adjustAngle(1);
  if (event.code === "ArrowUp") setHeatMode("fuel");
  if (event.code === "ArrowDown") setHeatMode("vent");
  if (event.code === "Space") fireVessel();
  if (event.key === "1") setGlaze("celadon");
  if (event.key === "2") setGlaze("iron");
  if (event.key === "3") setGlaze("cobalt");
  if (event.key.toLowerCase() === "r") restartGame();
});

loadLevelProgress();
updateHud();
window.requestAnimationFrame(gameLoop);
