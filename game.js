"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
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
const beginnerObjective = document.getElementById("beginner-objective");
const glazeSection = document.getElementById("glaze-section");
const heatSection = document.getElementById("heat-section");

const WIDTH = 960;
const HEIGHT = 540;
const ANGLE_MIN = 15;
const ANGLE_MAX = 80;
const HEAT_MIN = 25;
const HEAT_MAX = 100;
const AIM_TOLERANCE = 4;
const BEGINNER_AIM_TOLERANCE = 6;
const BEGINNER_START_ANGLE = 28;
const BEGINNER_TARGETS = [
  { angle: 35, label: "A" },
  { angle: 65, label: "B" }
];
const THERMAL_WARNING_TIME = 36;
const THERMAL_CRITICAL_TIME = 60;
const THERMAL_CRITICAL_AREAS = [
  { x: 128, y: 500, label: "SCOPE FOOTING" },
  { x: 755, y: 449, label: "SHELF SUPPORT" }
];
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
    description: "Learn to aim the theodolite and connect two glowing kiln targets.",
    room: "THE BEGINNER'S KILN",
    objectiveCount: 2,
    objectiveLabel: "TARGETS",
    vessels: []
  },
  {
    name: "Ember Gallery",
    icon: "✦",
    difficulty: "Steady",
    description: "Track the embers and finish three firings before thermal cracks reach the kiln supports.",
    room: "EMBER GALLERY",
    vessels: [
      { angle: 33, glaze: "iron", minHeat: 55, maxHeat: 67 },
      { angle: 56, glaze: "cobalt", minHeat: 67, maxHeat: 78 },
      { angle: 75, glaze: "celadon", minHeat: 76, maxHeat: 88 }
    ]
  },
  {
    name: "Cobalt Vault",
    icon: "◈",
    difficulty: "Focused",
    description: "Read the cool blue glazes against a shifting, high-heat kiln.",
    room: "COBALT VAULT",
    vessels: [
      { angle: 22, glaze: "cobalt", minHeat: 45, maxHeat: 58 },
      { angle: 45, glaze: "celadon", minHeat: 65, maxHeat: 75 },
      { angle: 69, glaze: "iron", minHeat: 77, maxHeat: 87 }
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
    name: "Celadon Crown",
    icon: "✺",
    difficulty: "Master",
    description: "Master the last chamber: precise angles and the hottest fire yet.",
    room: "CELADON CROWN",
    vessels: [
      { angle: 20, glaze: "celadon", minHeat: 54, maxHeat: 62 },
      { angle: 48, glaze: "iron", minHeat: 71, maxHeat: 79 },
      { angle: 78, glaze: "cobalt", minHeat: 83, maxHeat: 91 }
    ]
  }
];
const LEVEL_PROGRESS_KEY = "ceramic-theodolite-level-progress-v1";

let vessels = LEVELS[0].vessels;
let unlockedLevel = 1;
let completedLevels = [];
let progressStorageAvailable = true;

const state = {
  selectedLevel: 0,
  angle: 27,
  heat: 58,
  heatMode: "hold",
  glaze: "celadon",
  completed: 0,
  attempts: 0,
  score: 0,
  crackElapsed: 0,
  crackWarningShown: false,
  message: "Set the sight, choose a glaze, and fire when the kiln is ready.",
  finished: false,
  won: false,
  failed: false,
  elapsed: 0,
  hudElapsed: 0,
  soundEnabled: false
};

function loadLevelProgress() {
  try {
    const savedProgress = window.localStorage.getItem(LEVEL_PROGRESS_KEY);
    if (!savedProgress) return;
    const savedLevels = new Set(savedProgress
      .split(",")
      .map(Number)
      .filter((level) => Number.isInteger(level) && level >= 1 && level <= LEVELS.length));
    for (let level = 1; level <= LEVELS.length && savedLevels.has(level); level += 1) {
      completedLevels.push(level);
    }
    unlockedLevel = Math.min(LEVELS.length, completedLevels.length + 1);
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

function setMessage(message) {
  state.message = message;
  gameMessage.textContent = message;
}

let audioContext = null;
function playUiSound(frequency, duration) {
  if (!state.soundEnabled) return;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return;
  if (!audioContext) audioContext = new AudioContextConstructor();
  if (audioContext.state === "suspended") audioContext.resume();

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
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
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
      <p class="dialog-copy">Complete a chamber to unlock the next. Your kiln skills will be tested a little more with every firing.</p>
      <div class="level-grid">${levelCards}</div>
      <div class="level-selection-footer">
        <p class="level-storage-note">${persistenceNote}</p>
        <button class="dialog-action dialog-action-secondary" id="level-back" type="button"><span aria-hidden="true">←</span> Back</button>
      </div>`;
  } else if (kind === "instructions") {
    dialogEyebrow.textContent = "A MOMENT BEFORE THE FIRE";
    dialogTitle.textContent = "How to play";
    dialogContent.innerHTML = `
      <p class="dialog-copy">Fire each vessel true by matching its bearing, glaze, and temperature window.</p>
      <ol class="instruction-list">
        <li><span>01</span><span><strong>Align the sight.</strong> Move the angle slider or use ← / → until you are within 4° of the vessel.</span></li>
        <li><span>02</span><span><strong>Choose its glaze.</strong> Select celadon, iron ash, or cobalt; keys 1, 2, and 3 work too.</span></li>
        <li><span>03</span><span><strong>Tend the kiln.</strong> Hold Add fuel / ↑ to raise heat, or Vent kiln / ↓ to cool it. Match the vessel's range.</span></li>
        <li><span>04</span><span><strong>Make the firing.</strong> Press Fire vessel or Space. A missed firing costs heat, so tend the kiln between attempts.</span></li>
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
  const isThermalLevel = levelIndex === 1;
  gameScreen.classList.toggle("is-beginner-level", isBeginnerLevel);
  beginnerObjective.hidden = !isBeginnerLevel;
  scoreReadout.hidden = !isBeginnerLevel;
  thermalPanel.hidden = levelIndex !== 1;
  glazeSection.hidden = isBeginnerLevel;
  heatSection.hidden = isBeginnerLevel;
  document.getElementById("alignment-label").textContent = isBeginnerLevel ? "Aiming scope" : "Alignment";
  document.getElementById("legend-aim-label").textContent = isBeginnerLevel ? "LASER SIGHT" : "SIGHT LINE";
  document.getElementById("legend-target-label").textContent = isBeginnerLevel ? "KILN NODE" : "ACTIVE VESSEL";
  document.getElementById("angle-hint").textContent = isBeginnerLevel ? "← → AIM SCOPE" : "← → ANGLE";
  document.getElementById("panel-title").textContent = isBeginnerLevel ? "AIMING CONSOLE" : "SURVEY CONSOLE";
  document.getElementById("control-panel").setAttribute("aria-label", isBeginnerLevel ? "Theodolite aiming controls" : "Firing controls");
  document.getElementById("restart-label").textContent = isBeginnerLevel ? "Restart level" : "Restart survey";
  document.getElementById("fuel-hint").hidden = isBeginnerLevel;
  document.getElementById("vent-hint").hidden = isBeginnerLevel;
  canvas.setAttribute(
    "aria-label",
    isBeginnerLevel
      ? "The Beginner's Kiln: aim theodolite laser at target A and target B"
      : isThermalLevel
        ? "Ember Gallery: fire three ceramic vessels while glowing thermal cracks spread across the kiln floor"
        : "A kiln room with three ceramic vessels and a theodolite aiming line"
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
  state.angle = Math.max(ANGLE_MIN, Math.min(ANGLE_MAX, Number(value)));
  angleSlider.value = String(state.angle);
  angleReadout.textContent = `${state.angle}°`;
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
  const isThermalLevel = state.selectedLevel === 1;
  const vessel = isBeginnerLevel ? null : activeVessel();
  const roundedHeat = Math.round(state.heat);
  const objectiveCount = isBeginnerLevel ? BEGINNER_TARGETS.length : vessels.length;
  angleReadout.textContent = `${state.angle}°`;
  heatReadout.textContent = `${roundedHeat}°`;
  heatFill.style.width = `${((state.heat - HEAT_MIN) / (HEAT_MAX - HEAT_MIN)) * 100}%`;
  heatMeter.setAttribute("aria-valuenow", String(roundedHeat));
  progressLabel.textContent = isBeginnerLevel ? "TARGETS CONNECTED" : "VESSELS FIRED";
  progressValue.innerHTML = `${state.completed} <span>/ ${objectiveCount}</span>`;
  scoreReadout.hidden = !isBeginnerLevel;
  scoreValue.textContent = String(state.score);
  document.getElementById("fire-label").textContent = isBeginnerLevel
    ? state.finished ? "Targets connected" : "Lock target"
    : "Fire vessel";
  document.querySelector(".fire-icon").textContent = isBeginnerLevel ? "⌖" : "✳";
  beginnerObjective.hidden = !isBeginnerLevel;
  thermalPanel.hidden = !isThermalLevel;
  for (let index = 0; index < BEGINNER_TARGETS.length; index += 1) {
    const node = document.getElementById(`beginner-node-${index + 1}`);
    const connected = index < state.completed;
    const active = index === state.completed && !state.finished;
    node.classList.toggle("is-connected", connected);
    node.classList.toggle("is-current", active);
    node.querySelector("strong").textContent = connected ? "CONNECTED" : active ? "AIM HERE" : "WAITING";
  }
  heatRange.textContent = vessel
    ? `Vessel range ${vessel.minHeat}–${vessel.maxHeat}°`
    : isBeginnerLevel ? "Aim within 6° of the glowing node" : "All vessels fired";
  heatBand.style.left = vessel ? `${((vessel.minHeat - HEAT_MIN) / (HEAT_MAX - HEAT_MIN)) * 100}%` : "100%";
  heatBand.style.width = vessel ? `${((vessel.maxHeat - vessel.minHeat) / (HEAT_MAX - HEAT_MIN)) * 100}%` : "0";
  const crackProgress = isThermalLevel
    ? Math.min(1, state.crackElapsed / THERMAL_CRITICAL_TIME)
    : 0;
  const crackPercent = Math.round(crackProgress * 100);
  const crackWarning = isThermalLevel && state.crackElapsed >= THERMAL_WARNING_TIME && !state.won && !state.failed;
  thermalFill.style.width = `${crackPercent}%`;
  thermalMeter.setAttribute("aria-valuenow", String(crackPercent));
  thermalMeter.setAttribute("aria-valuetext", `${crackPercent}% spread toward the critical supports`);
  thermalPanel.classList.toggle("is-warning", crackWarning);
  thermalPanel.classList.toggle("is-critical", state.failed);
  const thermalState = state.failed ? "BREACHED" : state.won ? "SAFE" : crackWarning ? "WARNING" : "STABLE";
  thermalStatus.textContent = `${thermalState} · ${crackPercent}%`;
  thermalHint.textContent = state.failed
    ? "The cracks reached a kiln support. Restart Level 2 and align the vessels sooner."
    : state.won
      ? "All three vessels fired before the cracks reached the supports."
      : crackWarning
        ? "Warning: cracks are nearing the critical supports. Finish the alignment now."
        : "Cracks spread over time. Complete all three firings before they reach the supports.";
  fireButton.disabled = state.finished;
  nextLevelButton.hidden = !state.won || state.selectedLevel >= LEVELS.length - 1;
}

function lockBeginnerTarget() {
  const target = BEGINNER_TARGETS[state.completed];
  if (!target || state.finished) return;

  state.attempts += 1;
  const angleDifference = Math.abs(state.angle - target.angle);
  if (angleDifference > BEGINNER_AIM_TOLERANCE) {
    playUiSound(170, 0.16);
    setMessage(`Move the scope closer to target ${target.label}. Aim within ${BEGINNER_AIM_TOLERANCE}° and lock again.`);
    updateHud();
    return;
  }

  const points = 150 - angleDifference * 10;
  state.score += points;
  state.completed += 1;
  playUiSound(620, 0.18);

  if (state.completed === BEGINNER_TARGETS.length) {
    state.finished = true;
    state.won = true;
    if (!completedLevels.includes(1)) completedLevels.push(1);
    unlockedLevel = Math.max(unlockedLevel, 2);
    saveLevelProgress();
    setMessage(`Both targets connected! ${state.score} points — Level 2, Ember Gallery, is now unlocked.`);
  } else {
    const nextTarget = BEGINNER_TARGETS[state.completed];
    setMessage(`Target ${target.label} connected! +${points} points. Now aim for target ${nextTarget.label} at ${nextTarget.angle}°.`);
  }
  updateHud();
}

function fireVessel() {
  if (state.selectedLevel === 0) {
    lockBeginnerTarget();
    return;
  }
  const vessel = activeVessel();
  if (!vessel || state.finished) return;

  playUiSound(220, 0.22);
  state.attempts += 1;
  const angleDifference = Math.abs(state.angle - vessel.angle);
  const angleGood = angleDifference <= AIM_TOLERANCE;
  const glazeGood = state.glaze === vessel.glaze;
  const heatGood = state.heat >= vessel.minHeat && state.heat <= vessel.maxHeat;
  state.heat = Math.min(HEAT_MAX, state.heat + 7);

  if (angleGood && glazeGood && heatGood) {
    state.completed += 1;
    if (state.completed === vessels.length) {
      state.finished = true;
      state.won = true;
      const completedLevel = state.selectedLevel + 1;
      if (!completedLevels.includes(completedLevel)) completedLevels.push(completedLevel);
      if (completedLevel < LEVELS.length) {
        unlockedLevel = Math.max(unlockedLevel, completedLevel + 1);
        saveLevelProgress();
        setMessage(`Level ${completedLevel} complete — ${LEVELS[completedLevel].name} unlocked.`);
      } else {
        saveLevelProgress();
        setMessage("The Celadon Crown is yours — every chamber is complete.");
      }
    } else {
      const next = activeVessel();
      setMessage(`Clean firing. Next vessel: ${next.glaze} glaze at ${next.minHeat}–${next.maxHeat}°.`);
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
  state.angle = isBeginnerLevel ? BEGINNER_START_ANGLE : firstVessel.angle;
  state.heat = isBeginnerLevel ? 58 : (firstVessel.minHeat + firstVessel.maxHeat) / 2;
  state.heatMode = "hold";
  state.glaze = isBeginnerLevel ? "celadon" : firstVessel.glaze;
  state.completed = 0;
  state.attempts = 0;
  state.score = 0;
  state.crackElapsed = 0;
  state.crackWarningShown = false;
  state.finished = false;
  state.won = false;
  state.failed = false;
  setAngle(state.angle);
  setGlaze(state.glaze);
  setHeatMode("hold");
  setMessage(isBeginnerLevel
    ? `Tutorial 1/2: move the aiming scope with the slider or ← →, line it up within ${BEGINNER_AIM_TOLERANCE}° of target A, and press Lock target or Space.`
    : state.selectedLevel === 1
      ? "Thermal objective: align and fire all three vessels before the glowing cracks reach the marked kiln supports."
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
      : "CONE 6  ·  REDUCTION";
  ctx.fillText(chamberStatus, WIDTH - 220, 29);
}

function targetX(angle) {
  return 245 + ((angle - ANGLE_MIN) / (ANGLE_MAX - ANGLE_MIN)) * 510;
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

function drawBeginnerTarget(target, index) {
  const ctx = context;
  const x = targetX(target.angle);
  const y = 308;
  const connected = index < state.completed;
  const active = index === state.completed && !state.finished;
  const pulse = 0.74 + Math.sin(state.elapsed * 3.2 + index) * 0.14;
  const color = connected ? "#a8c991" : "#f1bd72";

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

  ctx.fillStyle = connected ? "#e1f0cf" : "#f6d29c";
  ctx.font = "bold 11px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(connected ? "✓" : target.label, x, y);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = connected ? "rgba(211, 235, 186, 0.9)" : "rgba(245, 221, 188, 0.82)";
  ctx.font = "9px monospace";
  ctx.fillText(`TARGET ${target.label}  /  ${target.angle}°`, x, y + 44);
  ctx.textAlign = "left";
  ctx.restore();
}

function drawBeginnerFrame() {
  const ctx = context;
  drawBackground();
  drawShelf();

  const first = BEGINNER_TARGETS[0];
  const second = BEGINNER_TARGETS[1];
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(targetX(first.angle), 308);
  ctx.lineTo(targetX(second.angle), 308);
  if (state.completed > 0) {
    ctx.strokeStyle = "rgba(176, 218, 145, 0.82)";
    ctx.shadowColor = "#a8c991";
    ctx.shadowBlur = 13;
    ctx.lineWidth = 3;
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = "rgba(239, 207, 159, 0.24)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 7]);
  }
  ctx.stroke();
  ctx.restore();

  BEGINNER_TARGETS.forEach(drawBeginnerTarget);
  drawTheodolite(308, true);
}

function drawTheodolite(aimY = 314, isLaser = false) {
  const ctx = context;
  const originX = 128;
  const originY = 480;
  const aimX = targetX(state.angle);
  const beam = ctx.createLinearGradient(originX, originY - 38, aimX, aimY);
  beam.addColorStop(0, isLaser ? "rgba(255, 158, 91, 0.12)" : "rgba(248, 217, 153, 0.04)");
  beam.addColorStop(0.65, isLaser ? "rgba(255, 151, 81, 0.78)" : "rgba(248, 217, 153, 0.58)");
  beam.addColorStop(1, isLaser ? "rgba(255, 228, 166, 0.98)" : "rgba(255, 229, 174, 0.83)");
  ctx.save();
  ctx.strokeStyle = beam;
  ctx.lineWidth = isLaser ? 2.5 : 1.5;
  if (isLaser) {
    ctx.shadowColor = "#f4a766";
    ctx.shadowBlur = 12;
  } else {
    ctx.setLineDash([6, 6]);
  }
  ctx.beginPath();
  ctx.moveTo(originX, originY - 38);
  ctx.lineTo(aimX, aimY);
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);

  ctx.strokeStyle = "rgba(255, 222, 157, 0.78)";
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
  const progress = Math.min(1, state.crackElapsed / THERMAL_CRITICAL_TIME);
  const warning = state.crackElapsed >= THERMAL_WARNING_TIME;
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
    ctx.shadowColor = "#e24b20";
    ctx.shadowBlur = warning ? 7 + pulse * 8 : 3 + progress * 5;
    drawPartialCrack(crack.points, reveal);

    ctx.strokeStyle = warning
      ? `rgba(255, ${Math.round(104 + pulse * 74)}, 56, ${0.72 + pulse * 0.25})`
      : `rgba(255, ${Math.round(119 + progress * 72)}, 83, ${0.4 + progress * 0.4})`;
    ctx.lineWidth = warning ? 2 + pulse * 0.8 : 1.6;
    ctx.shadowColor = warning ? "#ff5425" : "#f07835";
    ctx.shadowBlur = warning ? 10 + pulse * 10 : 4 + progress * 7;
    drawPartialCrack(crack.points, reveal);
  }
  ctx.restore();
}

function drawThermalCriticalAreas() {
  const ctx = context;
  const warning = state.crackElapsed >= THERMAL_WARNING_TIME;
  const pulse = 0.58 + Math.sin(state.crackElapsed * 7) * 0.3;

  for (const area of THERMAL_CRITICAL_AREAS) {
    ctx.save();
    ctx.strokeStyle = warning
      ? `rgba(255, 104, 49, ${0.48 + pulse * 0.45})`
      : "rgba(238, 195, 142, 0.19)";
    ctx.fillStyle = warning ? `rgba(235, 87, 39, ${0.12 + pulse * 0.08})` : "rgba(238, 195, 142, 0.035)";
    ctx.lineWidth = warning ? 1.5 : 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(area.x, area.y, warning ? 13 + pulse * 3 : 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    if (warning) {
      ctx.fillStyle = `rgba(255, 183, 126, ${0.7 + pulse * 0.25})`;
      ctx.font = "8px monospace";
      ctx.textAlign = "center";
      ctx.fillText(area.label, area.x, area.y - 17);
      ctx.textAlign = "left";
    }
    ctx.restore();
  }
}

function drawFrame() {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  if (state.selectedLevel === 0) {
    drawBeginnerFrame();
    return;
  }
  drawBackground();
  if (state.selectedLevel === 1) drawThermalCracks();
  drawShelf();
  if (state.selectedLevel === 1) drawThermalCriticalAreas();
  vessels.forEach((vessel, index) => drawVessel(vessel, index, state.elapsed));
  drawTheodolite();
}

function update(delta) {
  if (state.heatMode === "fuel") {
    state.heat += 7 * delta;
  } else if (state.heatMode === "vent") {
    state.heat -= 10 * delta;
  } else {
    state.heat -= 1.6 * delta;
  }
  state.heat = Math.max(HEAT_MIN, Math.min(HEAT_MAX, state.heat));
  state.elapsed += delta;
  if (state.selectedLevel === 1 && !state.finished) {
    state.crackElapsed += delta;
    if (!state.crackWarningShown && state.crackElapsed >= THERMAL_WARNING_TIME) {
      state.crackWarningShown = true;
      playUiSound(260, 0.3);
      setMessage("Thermal warning: cracks are nearing the critical supports. Finish the alignment now!");
    }
    if (state.crackElapsed >= THERMAL_CRITICAL_TIME) {
      state.finished = true;
      state.failed = true;
      setMessage("Thermal breach! The cracks reached the kiln supports. Restart Level 2 and align the vessels sooner.");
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
  state.soundEnabled = !state.soundEnabled;
  soundButton.setAttribute("aria-pressed", String(state.soundEnabled));
  soundLabel.textContent = state.soundEnabled ? "Sound on" : "Sound off";
  document.getElementById("sound-icon").textContent = state.soundEnabled ? "♫" : "♪";
  playUiSound(620, 0.12);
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
nextLevelButton.addEventListener("click", () => {
  if (!state.finished || state.selectedLevel >= LEVELS.length - 1) return;
  playUiSound(620, 0.12);
  startSurvey(state.selectedLevel + 1);
});

angleSlider.addEventListener("input", () => setAngle(angleSlider.value));
document.getElementById("angle-left").addEventListener("click", () => setAngle(state.angle - 1));
document.getElementById("angle-right").addEventListener("click", () => setAngle(state.angle + 1));
document.querySelectorAll(".glaze-option").forEach((button) => {
  button.addEventListener("click", () => setGlaze(button.dataset.glaze));
});
document.getElementById("fuel-button").addEventListener("click", () => setHeatMode("fuel"));
document.getElementById("vent-button").addEventListener("click", () => setHeatMode("vent"));
fireButton.addEventListener("click", fireVessel);
document.getElementById("restart-button").addEventListener("click", restartGame);

document.addEventListener("keydown", (event) => {
  if (!gameScreen.hidden && menuDialog.open) return;
  if (gameScreen.hidden) return;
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
  if (event.code === "ArrowLeft") setAngle(state.angle - 1);
  if (event.code === "ArrowRight") setAngle(state.angle + 1);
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
