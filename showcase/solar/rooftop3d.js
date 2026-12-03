/* 3D rooftop (3D level only). Three.js r185 from jsDelivr (MIT licence). Everything is built in code:
   no model files to download, about 0 KB of assets beyond the library itself.
   A typical North Indian two-storey home: flat RCC roof, parapet, stair room ("mumty"), black water tank,
   and solar panels on a raised GI frame facing south. Panels appear one by one as the planner's size changes. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.min.js";

const DL = window.DL;
const host = document.querySelector("[data-scene]");
const ui = host && host.querySelector(".scene-ui");

function boot() {
  if (!host) return;
  host.classList.add("scene-loading");
  const canvas = document.createElement("canvas");
  canvas.className = "scene-canvas";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "3D model of a flat-roof house with rooftop solar panels. The number of panels follows the planner.");
  const stage = host.querySelector(".stage") || host;
  stage.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  } catch (e) { canvas.remove(); host.classList.remove("scene-loading"); return; }
  const mobile = DL.coarse || innerWidth < 760;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const sky = new THREE.Color("#fde9b8");
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 60, 140);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 300);

  /* ---------- materials ---------- */
  const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.9, metalness: 0 }, o));
  const mat = {
    ground: M("#cdd3b4"), road: M("#8f8c82"), wall: M("#f6e6c8"), band: M("#c8754b"), parapet: M("#f1dfbf"),
    roof: M("#d9cdb4"), glass: M("#4f6f83", { roughness: 0.35, metalness: 0.2 }), door: M("#8a5a3c"),
    tank: M("#1f2526", { roughness: 0.6 }), metal: M("#9aa4aa", { roughness: 0.45, metalness: 0.6 }),
    leaf: M("#86b97f"), leaf2: M("#a3cd95"), trunk: M("#7a5c3a"),
    n1: M("#e8dccb"), n2: M("#d9dee2"), n3: M("#ece4d3"), n4: M("#d3ddd3")
  };
  /* solar cell texture drawn on a canvas: blue cells, thin silver busbars */
  const tex = (() => {
    const c = document.createElement("canvas"); c.width = 128; c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#14284a"; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = "#7f98bd"; g.lineWidth = 2;
    for (let x = 0; x <= 128; x += 21.3) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    for (let y = 0; y <= 256; y += 21.3) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const cellMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.35, emissive: new THREE.Color("#3a6fb0"), emissiveIntensity: 0 });

  const box = (w, h, d, m, x, y, z, cast = true) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; scene.add(b); return b;
  };

  /* ---------- ground, street, neighbours, trees ---------- */
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), mat.ground);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  box(90, 0.05, 6, mat.road, 0, 0.03, 12.5, false);
  [[-17, 4.2, -6, 8, 8, mat.n1], [17, 3.6, -8, 8, 8, mat.n2], [-13, 3.4, -20, 10, 8, mat.n3], [11, 4.4, -21, 8, 8, mat.n4], [-1, 3.2, -24, 9, 7, mat.n2]]
    .forEach(([x, h, z, w, d, m]) => { box(w, h, d, m, x, h / 2, z); box(w + 0.3, 0.8, d + 0.3, m, x, h + 0.4, z); });
  const tree = (x, z, s, m) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 2.2 * s, 8), mat.trunk); t.position.set(x, 1.1 * s, z); t.castShadow = true; scene.add(t);
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 * s, 0), m); f.position.set(x, 3 * s, z); f.castShadow = true; scene.add(f);
  };
  tree(-8.5, 8, 1.1, mat.leaf); tree(8.8, 7.5, 0.9, mat.leaf2); tree(-21, 6, 1.2, mat.leaf2); tree(21, 5, 1, mat.leaf);

  /* ---------- the house: 9 m x 11 m footprint, two floors, flat roof at 6.4 m ---------- */
  const W = 9, D = 11, H = 6.4;
  box(W, H, D, mat.wall, 0, H / 2, 0);
  box(W + 0.12, 0.25, D + 0.12, mat.band, 0, 3.2, 0);
  box(W + 0.3, 0.18, D + 0.3, mat.band, 0, H, 0);
  const fz = D / 2 + 0.02; /* front face (south, +z) */
  [[-2.8, 4.8], [0, 4.8], [2.8, 4.8], [-2.8, 1.7], [2.8, 1.7]].forEach(([x, y]) => { box(1.4, 1.3, 0.08, mat.glass, x, y, fz, false); box(1.6, 0.12, 0.25, mat.band, x, y - 0.75, fz + 0.06, false); });
  box(1.3, 2.3, 0.08, mat.door, 0, 1.15, fz, false);
  box(3.2, 0.15, 1.2, mat.band, 0, 3.4, fz + 0.55); /* balcony slab */
  /* parapet */
  const P = 0.95, T = 0.2;
  box(W, P, T, mat.parapet, 0, H + P / 2, D / 2 - T / 2); box(W, P, T, mat.parapet, 0, H + P / 2, -D / 2 + T / 2);
  box(T, P, D, mat.parapet, W / 2 - T / 2, H + P / 2, 0); box(T, P, D, mat.parapet, -W / 2 + T / 2, H + P / 2, 0);
  /* stair room at the back-right, with the water tank on top */
  box(2.4, 2.8, 2.8, mat.parapet, 3.1, H + 1.4, -3.9);
  box(0.9, 2, 0.06, mat.door, 3.1, H + 1, -2.47, false);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.25, 20), mat.tank);
  tank.position.set(3.1, H + 2.8 + 0.7, -3.9); tank.castShadow = true; scene.add(tank);

  /* ---------- panel slots: 3 rows facing south, tilted 25 degrees on a raised frame ---------- */
  const PW = 1.13, PL = 2.28, tilt = THREE.MathUtils.degToRad(25);
  const rows = [{ z: 3.4, n: 7, x0: -3.54 }, { z: 0.2, n: 7, x0: -3.54 }, { z: -3.2, n: 5, x0: -3.54 }];
  const slots = [];
  rows.forEach(r => { for (let i = 0; i < r.n; i++) slots.push({ x: r.x0 + i * (PW + 0.05), z: r.z }); });
  const panelGeo = new THREE.BoxGeometry(PW, 0.04, PL);
  const frameGeo = new THREE.BoxGeometry(PW + 0.04, 0.05, PL + 0.04);
  const legGeo = new THREE.BoxGeometry(0.05, 1, 0.05);
  const panels = slots.map(s => {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(frameGeo, mat.metal); frame.castShadow = true;
    const cells = new THREE.Mesh(panelGeo, cellMat); cells.position.y = 0.03; cells.castShadow = true;
    const tiltG = new THREE.Group(); tiltG.add(frame, cells); tiltG.rotation.x = tilt; tiltG.position.y = 1.35;
    /* rear legs taller than front legs */
    const lf = new THREE.Mesh(legGeo, mat.metal); lf.scale.y = 0.85; lf.position.set(0, 0.43, PL / 2 * Math.cos(tilt) - 0.1);
    const lb = new THREE.Mesh(legGeo, mat.metal); lb.scale.y = 1.85; lb.position.set(0, 0.93, -PL / 2 * Math.cos(tilt) + 0.1);
    g.add(tiltG, lf, lb);
    g.position.set(s.x, H, s.z);
    g.scale.setScalar(0.001); g.visible = false;
    g.userData = { k: 0, target: 0 };
    scene.add(g); return g;
  });

  /* ---------- light and sun ---------- */
  const hemi = new THREE.HemisphereLight("#fff6e0", "#b9a780", 0.9); scene.add(hemi);
  const sunLight = new THREE.DirectionalLight("#fff1d0", 2.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sunLight.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 });
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight); scene.add(sunLight.target);
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 16), new THREE.MeshBasicMaterial({ color: "#ffcc33" }));
  scene.add(sunBall);

  const C_DAWN = new THREE.Color("#f6c48f"), C_NOON = new THREE.Color("#cfe6f5"), C_DUSK = new THREE.Color("#f2a77a");
  let tod = 0.33; /* 0 = 6:00, 1 = 18:00 */
  let kw = 3;
  const clockEl = document.getElementById("clock"), genEl = document.getElementById("genNow"), todEl = document.getElementById("tod");
  function applySun() {
    const a = Math.PI * tod, R = 55;
    const elev = Math.sin(a);
    sunBall.position.set(Math.cos(a) * R, 4 + elev * R * 0.62, 18 + elev * 16);
    sunLight.position.copy(sunBall.position);
    sunLight.intensity = 0.4 + 2.1 * Math.pow(elev, 0.8);
    hemi.intensity = 0.55 + 0.5 * elev;
    const c = tod < 0.5 ? C_DAWN.clone().lerp(C_NOON, Math.min(1, tod * 2.2)) : C_NOON.clone().lerp(C_DUSK, Math.max(0, (tod - 0.55) * 2.2));
    scene.background.copy(c); scene.fog.color.copy(c);
    cellMat.emissiveIntensity = 0.05 + 0.35 * Math.pow(elev, 2);
    const mins = Math.round(6 * 60 + tod * 12 * 60), hh = Math.floor(mins / 60), mm = mins % 60;
    if (clockEl) clockEl.textContent = (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
    /* illustrative output: a smooth bell curve, peaking a little under the rated size */
    const now = kw * 0.8 * Math.pow(Math.max(0, elev), 1.4);
    if (genEl) genEl.textContent = DL.t("genNow", { v: now.toFixed(1) });
    dirty = true;
  }

  /* ---------- camera orbit (own code: drag, swipe sideways, buttons; vertical swipes still scroll) ---------- */
  let theta = 0.62, thetaGoal = 0.62, auto = !DL.reduced, dirty = true;
  const target = new THREE.Vector3(0, 5.2, -0.5);
  function placeCamera() {
    const r = mobile ? 34 : 30;
    camera.position.set(Math.sin(theta) * r, 18.5, Math.cos(theta) * r);
    camera.lookAt(target);
  }
  let dragX = null;
  canvas.addEventListener("pointerdown", e => { dragX = e.clientX; auto = false; });
  addEventListener("pointerup", () => { dragX = null; });
  canvas.addEventListener("pointermove", e => {
    if (dragX === null) return;
    const dx = e.clientX - dragX; dragX = e.clientX;
    thetaGoal -= dx * 0.008; theta = thetaGoal; dirty = true;
  });
  canvas.addEventListener("pointercancel", () => { dragX = null; });
  if (ui) {
    ui.querySelectorAll("[data-rot]").forEach(b => b.addEventListener("click", () => { auto = false; thetaGoal += (+b.getAttribute("data-rot")) * Math.PI / 6; }));
    if (todEl) todEl.addEventListener("input", () => { tod = +todEl.value; playing = false; setPlay(false); applySun(); });
  }
  let playing = false;
  const playBtn = ui && ui.querySelector("[data-play]");
  function setPlay(on) { if (playBtn) playBtn.setAttribute("aria-pressed", String(on)); }
  if (playBtn) playBtn.addEventListener("click", () => {
    playing = !playing; setPlay(playing);
    if (playing && tod >= 0.99) tod = 0;
    if (playing && DL.reduced) { tod = 0.5; playing = false; setPlay(false); if (todEl) todEl.value = tod; applySun(); }
  });

  /* ---------- panels follow the planner ---------- */
  function setCount(n) {
    n = Math.min(n, panels.length);
    panels.forEach((p, i) => { p.userData.target = i < n ? 1 : 0; if (i < n) p.visible = true; });
    dirty = true;
  }
  DL.on("plan", p => { kw = p.kw; setCount(p.panels); applySun(); });
  DL.on("lang", applySun);

  /* ---------- size, visibility, loop ---------- */
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
  }
  new ResizeObserver(resize).observe(canvas);
  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.05 }).observe(canvas);

  let last = performance.now(), first = true;
  renderer.setAnimationLoop(now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    if (auto) { thetaGoal += dt * 0.12; }
    if (Math.abs(thetaGoal - theta) > 0.0005) { theta += (thetaGoal - theta) * Math.min(1, dt * 6); dirty = true; }
    if (playing) { tod = Math.min(1, tod + dt / 9); if (todEl) todEl.value = tod; applySun(); if (tod >= 1) { playing = false; setPlay(false); } }
    panels.forEach((p, i) => {
      const u = p.userData; if (u.k === u.target) return;
      const speed = DL.reduced ? 1 : dt * 3.2;
      u.k = u.target > u.k ? Math.min(u.target, u.k + speed * (1 + (i % 7) * 0.08)) : Math.max(0, u.k - speed * 1.6);
      const e = 1 - Math.pow(1 - u.k, 3);
      p.scale.setScalar(Math.max(0.001, e));
      p.position.y = H + (1 - e) * 2.2;
      if (u.k === 0) p.visible = false;
      dirty = true;
    });
    if (!dirty) return;
    placeCamera();
    renderer.render(scene, camera);
    dirty = false;
    if (first) { first = false; host.classList.remove("scene-loading"); host.classList.add("has-3d"); }
  });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); renderer.setAnimationLoop(null); canvas.remove(); host.classList.remove("has-3d"); if (ui) ui.hidden = true; });

  if (DL.plan) { kw = DL.plan.kw; setCount(DL.plan.panels); }
  applySun(); resize();
  window.__scene = { THREE, scene, renderer, camera, panels, get visiblePanels() { return panels.filter(p => p.userData.target === 1).length; } };
}

try { boot(); } catch (e) { console.error("3D scene failed, keeping the illustration", e); host && host.classList.remove("scene-loading", "has-3d"); }
