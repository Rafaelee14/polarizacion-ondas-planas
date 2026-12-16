// scene.js
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0e12);

  const camera = new THREE.PerspectiveCamera(
    55,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(4, 3, 6);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  // Ejes
  const axes = new THREE.AxesHelper(3);
  scene.add(axes);

  // Eje z (propagación) más largo
  const zLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, -3),
      new THREE.Vector3(0, 0, 8),
    ]),
    new THREE.LineBasicMaterial({ color: 0x8b949e })
  );
  scene.add(zLine);

  // Curva E(z) — 200 puntos
  const N = 200;
  const eGeo = new THREE.BufferGeometry();
  const ePositions = new Float32Array(N * 3);
  eGeo.setAttribute("position", new THREE.BufferAttribute(ePositions, 3));
  const eLine = new THREE.Line(
    eGeo,
    new THREE.LineBasicMaterial({ color: 0x4cc9f0, linewidth: 2 })
  );
  scene.add(eLine);

  // Curva H(z) — opcional, mismo número de puntos
  const hGeo = new THREE.BufferGeometry();
  const hPositions = new Float32Array(N * 3);
  hGeo.setAttribute("position", new THREE.BufferAttribute(hPositions, 3));
  const hLine = new THREE.Line(
    hGeo,
    new THREE.LineBasicMaterial({ color: 0xf72585 })
  );
  hLine.visible = false;
  scene.add(hLine);

  // Vector E en z=0 (punta de la onda)
  const eArrow = new THREE.ArrowHelper(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 0, 0),
    1,
    0x4cc9f0
  );
  scene.add(eArrow);

  // Línea de proyección: punta de E hasta el eje z
  const projGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, 0),
  ]);
  const projLine = new THREE.Line(
    projGeo,
    new THREE.LineDashedMaterial({ color: 0x4cc9f0, dashSize: 0.1, gapSize: 0.05 })
  );
  scene.add(projLine);
    // Flechas del vector de Poynting S a lo largo de z
  const S_ARROW_COUNT = 20;
  const sArrows = [];
  for (let i = 0; i < S_ARROW_COUNT; i++) {
    const arrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, 1),        // dirección +z
      new THREE.Vector3(0, 0, 0),        // origen (se actualiza luego)
      1,                                  // longitud (se actualiza luego)
      0x00ff88                            // color verde
    );
    arrow.visible = false;
    scene.add(arrow);
    sArrows.push(arrow);
  }

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener("resize", resize);

  return {
    scene,
    camera,
    renderer,
    controls,
    eLine,
    hLine,
    eArrow,
    projLine,
    sArrows,
    N,
    resize,
  };
}