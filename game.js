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

const WIDTH = 960;
const HEIGHT = 540;
const ANGLE_MIN = 15;
const ANGLE_MAX = 80;
const HEAT_MIN = 25;
const HEAT_MAX = 100;
const AIM_TOLERANCE = 4;
const GLAZES = {
  celadon: { color: "#91aa88", dark: "#536e5c", label: "Celadon" },
  iron: { color: "#c78355", dark: "#754b39", label: "Iron ash" },
  cobalt: { color: "#819cb7", dark: "#455d7c", label: "Cobalt" }
};

const vessels = [
  { angle: 27, glaze: "celadon", minHeat: 50, maxHeat: 66 },
  { angle: 50, glaze: "iron", minHeat: 62, maxHeat: 78 },
  { angle: 73, glaze: "cobalt", minHeat: 72, maxHeat: 88 }
];

const state = {
  angle: 27,
  heat: 58,
  heatMode: "hold",
  glaze: "celadon",
  completed: 0,
  attempts: 0,
  message: "Set the sight, choose a glaze, and fire when the kiln is ready.",
  finished: false,
  elapsed: 0,
  hudElapsed: 0
};

function activeVessel() {
  return vessels[state.completed] || null;
}

function setMessage(message) {
  state.message = message;
  gameMessage.textContent = message;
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
  const vessel = activeVessel();
  const roundedHeat = Math.round(state.heat);
  angleReadout.textContent = `${state.angle}°`;
  heatReadout.textContent = `${roundedHeat}°`;
  heatFill.style.width = `${((state.heat - HEAT_MIN) / (HEAT_MAX - HEAT_MIN)) * 100}%`;
  heatMeter.setAttribute("aria-valuenow", String(roundedHeat));
  progressValue.innerHTML = `${state.completed} <span>/ ${vessels.length}</span>`;
  heatRange.textContent = vessel
    ? `Vessel range ${vessel.minHeat}–${vessel.maxHeat}°`
    : "All vessels fired";
  heatBand.style.left = vessel ? `${((vessel.minHeat - HEAT_MIN) / (HEAT_MAX - HEAT_MIN)) * 100}%` : "100%";
  heatBand.style.width = vessel ? `${((vessel.maxHeat - vessel.minHeat) / (HEAT_MAX - HEAT_MIN)) * 100}%` : "0";
  fireButton.disabled = state.finished;
}

function fireVessel() {
  const vessel = activeVessel();
  if (!vessel || state.finished) return;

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
      setMessage(`Survey complete — all ${vessels.length} vessels fired true.`);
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
  state.angle = 27;
  state.heat = 58;
  state.heatMode = "hold";
  state.glaze = "celadon";
  state.completed = 0;
  state.attempts = 0;
  state.finished = false;
  setAngle(state.angle);
  setGlaze(state.glaze);
  setHeatMode("hold");
  setMessage("Set the sight, choose a glaze, and fire when the kiln is ready.");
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
  ctx.fillText("KILN 01  /  WEST CHAMBER", 24, 29);
  ctx.fillStyle = "rgba(239, 218, 183, 0.3)";
  ctx.fillText("CONE 6  ·  REDUCTION", WIDTH - 182, 29);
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

function drawTheodolite() {
  const ctx = context;
  const originX = 128;
  const originY = 480;
  const aimX = targetX(state.angle);
  const aimY = 314;
  const beam = ctx.createLinearGradient(originX, originY - 38, aimX, aimY);
  beam.addColorStop(0, "rgba(248, 217, 153, 0.04)");
  beam.addColorStop(0.65, "rgba(248, 217, 153, 0.58)");
  beam.addColorStop(1, "rgba(255, 229, 174, 0.83)");
  ctx.strokeStyle = beam;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(originX, originY - 38);
  ctx.lineTo(aimX, aimY);
  ctx.stroke();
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

function drawFrame() {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground();
  drawShelf();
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
  update(delta);
  drawFrame();
  window.requestAnimationFrame(gameLoop);
}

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
  if (event.target instanceof HTMLInputElement) return;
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

updateHud();
window.requestAnimationFrame(gameLoop);
