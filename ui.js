// ui.js
import { initQuiz } from "./quiz.js";
import { createScene } from "./scene.js";
import {
  evalE,
  polarizationType,
  rotationSense,
  axialRatio,
  tiltAngle,
  delta,
  malusTransmittedIntensity,
} from "./physics.js";
import * as THREE from "three";

// ---------- Estado ----------
const state = {
  E0x: 1,
  E0y: 1,
  phiX: 0,
  phiY: -Math.PI / 2,
  k: 1,
  omega: 1,
  t: 0,
  playing: true,
  showH: false,
  showS: false,
  showFilter: false,
  theta: 0,
};

// ---------- Escena ----------
const container = document.getElementById("scene3d");
const S = createScene(container);

// ---------- Elementos UI ----------
const el = (id) => document.getElementById(id);
const sliderE0x = el("E0x");
const sliderE0y = el("E0y");
const sliderPhiX = el("phiX");
const sliderPhiY = el("phiY");
const valE0x = el("valE0x");
const valE0y = el("valE0y");
const valPhiX = el("valPhiX");
const valPhiY = el("valPhiY");
const resType = el("resType");
const resSense = el("resSense");
const resAR = el("resAR");
const resTau = el("resTau");
const resMalus = el("resMalus");
const togglePlay = el("togglePlay");
const showHChk = el("showH");
const showSChk = el("showS");
const showFilterChk = el("showFilter");
const filterWrap = el("filterAngleWrap");
const thetaSlider = el("theta");
const valTheta = el("valTheta");

// ---------- Sincronizar sliders con estado ----------
function syncFromSliders() {
  state.E0x = parseFloat(sliderE0x.value);
  state.E0y = parseFloat(sliderE0y.value);
  state.phiX = parseFloat(sliderPhiX.value);
  state.phiY = parseFloat(sliderPhiY.value);
  state.theta = (parseFloat(thetaSlider.value) * Math.PI) / 180;

  valE0x.textContent = state.E0x.toFixed(2);
  valE0y.textContent = state.E0y.toFixed(2);
  valPhiX.textContent = state.phiX.toFixed(2) + " rad";
  valPhiY.textContent = state.phiY.toFixed(2) + " rad";
  valTheta.textContent = thetaSlider.value + "°";

  updateResults();
}

[sliderE0x, sliderE0y, sliderPhiX, sliderPhiY, thetaSlider].forEach((s) =>
  s.addEventListener("input", syncFromSliders)
);

togglePlay.addEventListener("click", () => {
  state.playing = !state.playing;
  togglePlay.textContent = state.playing ? "⏸ Pausar" : "▶ Reanudar";
});

showHChk.addEventListener("change", () => {
  state.showH = showHChk.checked;
  S.hLine.visible = state.showH;
});
showSChk.addEventListener("change", () => {
  state.showS = showSChk.checked;
  S.sArrows.forEach((a) => (a.visible = state.showS));
});
showFilterChk.addEventListener("change", () => {
  state.showFilter = showFilterChk.checked;
  filterWrap.style.display = state.showFilter ? "block" : "none";
});

// ---------- Presets ----------
document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.preset;
    const set = (e0x, e0y, px, py) => {
      sliderE0x.value = e0x;
      sliderE0y.value = e0y;
      sliderPhiX.value = px;
      sliderPhiY.value = py;
      syncFromSliders();
    };
    if (p === "linX") set(1, 0, 0, 0);
    if (p === "linY") set(0, 1, 0, 0);
    if (p === "lin45") set(1, 1, 0, 0);
    if (p === "circRH") set(1, 1, 0, Math.PI / 2);
    if (p === "circLH") set(1, 1, 0, -Math.PI / 2);
    if (p === "ellip") set(1.2, 0.6, 0, Math.PI / 3);
  });
});

// ---------- Resultados ----------
function updateResults() {
  const { E0x, E0y, phiX, phiY } = state;
  resType.textContent = polarizationType(E0x, E0y, phiX, phiY);
  resSense.textContent = rotationSense(E0x, E0y, phiX, phiY);

  const ar = axialRatio(E0x, E0y, phiX, phiY);
  resAR.textContent = isFinite(ar) ? ar.toFixed(2) : "∞";

  const tau = tiltAngle(E0x, E0y, phiX, phiY);
  resTau.textContent = ((tau * 180) / Math.PI).toFixed(1) + "°";

  if (state.showFilter) {
    const I = malusTransmittedIntensity(E0x, E0y, phiX, phiY, state.theta);
    resMalus.textContent = I.toFixed(3);
  } else {
    resMalus.textContent = "—";
  }
}

// ---------- Loop de animación ----------
let lastT = performance.now();
const Z_MAX = 8;
const Z_MIN = 0;

function updateWaveGeometry() {
  const N = S.N;
  const pos = S.eLine.geometry.attributes.position.array;
  const posH = S.hLine.geometry.attributes.position.array;

  for (let i = 0; i < N; i++) {
    const z = Z_MIN + ((Z_MAX - Z_MIN) * i) / (N - 1);
    const E = evalE(
      z,
      state.t,
      state.E0x,
      state.E0y,
      state.phiX,
      state.phiY,
      state.k,
      state.omega
    );

    pos[i * 3 + 0] = E.x;
    pos[i * 3 + 1] = E.y;
    pos[i * 3 + 2] = z;

    // H en el vacío: H = (1/η) ẑ × E  →  ( -E.y, E.x, 0 ) escalado
    // Usamos factor 1 para visualización (el eje H no está escalado físicamente)
    const hx = -E.y;
    const hy = E.x;
    posH[i * 3 + 0] = hx;
    posH[i * 3 + 1] = hy;
    posH[i * 3 + 2] = z;
  }

  S.eLine.geometry.attributes.position.needsUpdate = true;
  S.hLine.geometry.attributes.position.needsUpdate = true;
  S.eLine.geometry.computeBoundingSphere();
  S.hLine.geometry.computeBoundingSphere();

  // Punta de la onda en z=0 (para el plano transversal y la flecha)
  const E0 = evalE(
    Z_MIN,
    state.t,
    state.E0x,
    state.E0y,
    state.phiX,
    state.phiY,
    state.k,
    state.omega
  );
  const mag = Math.hypot(E0.x, E0.y);
  S.eArrow.position.set(0, 0, Z_MIN);
  S.eArrow.setDirection(new THREE.Vector3(E0.x, E0.y, 0).normalize());
  S.eArrow.setLength(Math.max(mag, 0.001), 0.15, 0.08);

  // Línea de proyección desde punta E hasta eje z
  const projPos = S.projLine.geometry.attributes.position.array;
  projPos[0] = E0.x;
  projPos[1] = E0.y;
  projPos[2] = Z_MIN;
  projPos[3] = 0;
  projPos[4] = 0;
  projPos[5] = Z_MIN;
  S.projLine.geometry.attributes.position.needsUpdate = true;
  S.projLine.computeLineDistances();

  drawTransverse(E0);
    // Actualizar flechas de S (Poynting)
  if (state.showS) {
    const count = S.sArrows.length;
    for (let i = 0; i < count; i++) {
      const z = Z_MIN + ((Z_MAX - Z_MIN) * i) / (count - 1);
      const E = evalE(
        z, state.t,
        state.E0x, state.E0y, state.phiX, state.phiY,
        state.k, state.omega
      );
      // S = |E|^2 / η, con η = 1 para visualización
      const mag = E.x * E.x + E.y * E.y;
      const len = Math.max(mag * 0.5, 0.01);
      const arrow = S.sArrows[i];
      arrow.position.set(0, 0, z);
      arrow.setDirection(new THREE.Vector3(0, 0, 1));
      arrow.setLength(len, len * 0.25, len * 0.15);
    }
  }
}

// ---------- Vista transversal 2D ----------
const canvas2d = document.getElementById("transverse");
const ctx = canvas2d.getContext("2d");
const trail = []; // rastro de la punta de E en el plano xy

function drawTransverse(E0) {
  const W = canvas2d.width;
  const H = canvas2d.height;
  const cx = W / 2;
  const cy = H / 2;
  const scale = Math.min(W, H) / 5; // ajusta según rango de E (0..2)

  ctx.clearRect(0, 0, W, H);

  // Ejes
  ctx.strokeStyle = "#2a3441";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - W / 2 + 10, cy);
  ctx.lineTo(cx + W / 2 - 10, cy);
  ctx.moveTo(cx, cy - H / 2 + 10);
  ctx.lineTo(cx, cy + H / 2 - 10);
  ctx.stroke();

  // Etiquetas
  ctx.fillStyle = "#8b949e";
  ctx.font = "12px monospace";
  ctx.fillText("x", cx + W / 2 - 22, cy - 6);
  ctx.fillText("y", cx + 6, cy - H / 2 + 18);

  // Rastro
  trail.push({ x: E0.x, y: E0.y });
  if (trail.length > 250) trail.shift();

  ctx.strokeStyle = "rgba(76, 201, 240, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  trail.forEach((p, i) => {
    const px = cx + p.x * scale;
    const py = cy - p.y * scale; // y hacia arriba
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  // Punto actual
  const px = cx + E0.x * scale;
  const py = cy - E0.y * scale;
  ctx.fillStyle = "#4cc9f0";
  ctx.beginPath();
  ctx.arc(px, py, 5, 0, 2 * Math.PI);
  ctx.fill();

  // Vector desde el origen
  ctx.strokeStyle = "#4cc9f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(px, py);
  ctx.stroke();
    // Eje del filtro polarizador
  if (state.showFilter) {
    const L = 200;
    const ux = Math.cos(state.theta);
    const uy = Math.sin(state.theta);
    ctx.strokeStyle = "#f72585";
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - ux * L, cy + uy * L);
    ctx.lineTo(cx + ux * L, cy - uy * L);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// ---------- Loop principal ----------
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = (now - lastT) / 1000;
  lastT = now;

  if (state.playing) {
    state.t += dt;
  }

  updateWaveGeometry();
  S.controls.update();
  S.renderer.render(S.scene, S.camera);
}

// ---------- Arranque ----------
syncFromSliders();
animate();
initQuiz();