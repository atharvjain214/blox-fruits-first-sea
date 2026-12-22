// ===========================================================================
// 3D renderer (Three.js), part 1: core scene, sky, ocean, islands, helpers.
// World coords (x, y) from the game logic map to Three.js (x, 0, y).
// ===========================================================================
import * as THREE from 'three';
import { ISLANDS, ISLAND_ORDER, THEMES, WORLD } from './data.js';
import { TAU, clamp, lerp } from './utils.js';

const GY = 11.2;          // height where characters stand on an island
const ISLAND_TOP = 10;    // beach height above the sea
const _v = new THREE.Vector3();
const _ray = new THREE.Raycaster();
const _ndc = new THREE.Vector2();

// Shared renderer state (one scene per page).
let R = null;

// ------------------------------ Materials --------------------------------
const matCache = new Map();
const colCache = new Map();

function normColor(c) {
  const s = String(c || '#ffffff');
  const m = s.match(/^rgba?\(([^)]+)\)$/);
  if (!m) return s;
  const p = m[1].split(',').map((v) => parseFloat(v));
  return `rgb(${p[0] | 0},${p[1] | 0},${p[2] | 0})`;
}

function alphaOf(c) {
  const m = String(c || '').match(/^rgba\(([^)]+)\)$/);
  if (!m) return 1;
  const p = m[1].split(',').map((v) => parseFloat(v));
  return Number.isFinite(p[3]) ? p[3] : 1;
}

function THREE_COLOR(c) {
  const k = String(c);
  let v = colCache.get(k);
  if (!v) { v = new THREE.Color(normColor(k)); colCache.set(k, v); }
  return v;
}

// Opaque lit material (cached).
function lam(color, o = {}) {
  const key = `l|${color}|${o.emissive || ''}|${o.ei ?? ''}|${o.opacity ?? ''}|${o.flat ? 1 : 0}|${o.side || ''}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color: THREE_COLOR(color), flatShading: Boolean(o.flat) });
    if (o.emissive) { m.emissive = THREE_COLOR(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
    if (o.opacity != null) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = false; }
    if (o.side === 'double') m.side = THREE.DoubleSide;
    matCache.set(key, m);
  }
  return m;
}

// Unlit bright material (cached). Use for glowing or flat-colored things.
function bas(color, o = {}) {
  const key = `b|${color}|${o.opacity ?? ''}|${o.add ? 1 : 0}|${o.side || ''}|${o.depthTest === false ? 0 : 1}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: THREE_COLOR(color) });
    if (o.opacity != null || o.add) { m.transparent = true; m.opacity = o.opacity ?? 1; m.depthWrite = false; }
    if (o.add) m.blending = THREE.AdditiveBlending;
    if (o.side === 'double') m.side = THREE.DoubleSide;
    if (o.depthTest === false) m.depthTest = false;
    matCache.set(key, m);
  }
  return m;
}

// Unique fading material owned by one effect (dispose when the effect ends).
function fadeMat(kind, color, opacity, add = true) {
  const m = kind === 'basic'
    ? new THREE.MeshBasicMaterial({ color: THREE_COLOR(color) })
    : new THREE.MeshLambertMaterial({ color: THREE_COLOR(color) });
  m.transparent = true; m.opacity = opacity; m.depthWrite = false;
  if (add) m.blending = THREE.AdditiveBlending;
  if (kind === 'lam') m.emissive = THREE_COLOR(color);
  return m;
}

// ------------------------------ Geometries -------------------------------
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 16),
  cone: new THREE.ConeGeometry(1, 1, 14),
  sphere: new THREE.SphereGeometry(1, 16, 12),
  octa: new THREE.OctahedronGeometry(1, 0),
  dodeca: new THREE.DodecahedronGeometry(1, 0),
  circle: new THREE.CircleGeometry(1, 44),
  ring: new THREE.RingGeometry(0.88, 1, 48),
};

// Small mesh helpers (all use shared unit geometry, scaled per mesh).
function bx(parent, w, h, d, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(GEO.box, o.mat || lam(color, o));
  m.position.set(x, y, z); m.scale.set(w, h, d);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  if (o.rz) m.rotation.z = o.rz;
  parent.add(m);
  return m;
}
function sp(parent, r, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(GEO.sphere, o.mat || lam(color, o));
  m.position.set(x, y, z); m.scale.set(r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1));
  parent.add(m);
  return m;
}
function cy(parent, r, h, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(GEO.cyl, o.mat || lam(color, o));
  m.position.set(x, y, z); m.scale.set(r, h, r);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  if (o.rz) m.rotation.z = o.rz;
  parent.add(m);
  return m;
}
function co(parent, r, h, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(GEO.cone, o.mat || lam(color, o));
  m.position.set(x, y, z); m.scale.set(r, h, r);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  if (o.rz) m.rotation.z = o.rz;
  parent.add(m);
  return m;
}
// Flat disc lying on the ground (y is the height above the feet base).
function disc(parent, rx, rz, y, mat, x = 0, z = 0) {
  const m = new THREE.Mesh(GEO.circle, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.scale.set(rx, rz, 1);
  parent.add(m);
  return m;
}
// Flat ring on the ground.
function flatRing(parent, r, y, mat, x = 0, z = 0, thin = 0.88) {
  const m = new THREE.Mesh(thin === 0.88 ? GEO.ring : new THREE.RingGeometry(thin, 1, 48), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.scale.set(r, r, 1);
  parent.add(m);
  return m;
}
function shadowBlob(parent, rx, rz, y = 0.12, opacity = 0.3) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x05141f, transparent: true, opacity, depthWrite: false });
  const m = disc(parent, rx, rz, y, mat);
  m.renderOrder = 1;
  return m;
}

// ------------------------------ Sky + ocean -------------------------------
function skyTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#1a63b0'); g.addColorStop(0.42, '#4b9fdc'); g.addColorStop(0.72, '#9bd7f2'); g.addColorStop(1, '#d6f1fb');
  x.fillStyle = g; x.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildOcean(scene) {
  const time = { value: 0 };
  const mat = new THREE.MeshPhongMaterial({ color: 0x1878a8, specular: 0xbfeeff, shininess: 70 });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       transformed.z += sin(transformed.x * 0.011 + uTime * 1.25) * 3.4
                      + sin(transformed.y * 0.016 + uTime * 0.9) * 2.6
                      + sin((transformed.x + transformed.y) * 0.028 + uTime * 1.7) * 1.4;`
    );
  };
  const geo = new THREE.PlaneGeometry(15000, 13000, 130, 112);
  const ocean = new THREE.Mesh(geo, mat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(WORLD.w / 2, 0, WORLD.h / 2);
  scene.add(ocean);
  return time;
}

function buildClouds(scene) {
  const group = new THREE.Group();
  const mat = lam('#ffffff', { emissive: '#ffffff', ei: 0.25 });
  const mats = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, emissive: 0x99bbcc, emissiveIntensity: 0.35 });
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group();
    for (let k = 0; k < 5; k++) {
      const m = new THREE.Mesh(GEO.sphere, mats);
      m.position.set((k - 2) * 46 + (i % 3) * 12, (k % 2) * 16, ((k * 7 + i * 3) % 5 - 2) * 22);
      const r = 42 + ((k * 13 + i * 7) % 26);
      m.scale.set(r * 1.25, r * 0.62, r);
      g.add(m);
    }
    g.position.set(200 + ((i * 733) % 5600), 330 + (i % 4) * 46, 120 + ((i * 427) % 3000));
    g.userData.speed = 6 + (i % 4) * 3;
    group.add(g);
  }
  scene.add(group);
  return group;
}

// ------------------------------ Islands -----------------------------------
// Static parts: sand base, ground, foam rings and the wooden dock.
function buildIsland(isl) {
  const th = THEMES[isl.theme];
  const g = new THREE.Group();
  g.position.set(isl.x, 0, isl.y);

  // Body: a wide cylinder whose top sits above the water.
  const body = new THREE.Mesh(GEO.cyl, lam(th.sand2));
  body.position.set(0, (ISLAND_TOP - 14) / 2, 0);
  body.scale.set(isl.rx * 1.02, ISLAND_TOP + 14, isl.ry * 1.02);
  g.add(body);

  // Shallow water halo + foam ring.
  const halo = new THREE.Mesh(GEO.circle, bas('#7fe4f4', { opacity: 0.22 }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 5.2; halo.scale.set(isl.rx * 1.42, isl.ry * 1.46, 1);
  halo.renderOrder = 2;
  g.add(halo);
  const foam = new THREE.Mesh(new THREE.RingGeometry(0.985, 1.07, 64), bas('#f2fdff', { opacity: 0.62 }));
  foam.rotation.x = -Math.PI / 2; foam.position.y = 6.4; foam.scale.set(isl.rx, isl.ry, 1);
  foam.renderOrder = 3;
  foam.userData.foam = true;
  foam.userData.rx = isl.rx; foam.userData.ry = isl.ry;
  g.add(foam);

  // Beach top + green ground + inner ground + plaza.
  const beach = disc(g, isl.rx, isl.ry, ISLAND_TOP + 0.06, lam(th.sand));
  beach.renderOrder = 0;
  disc(g, isl.rx * 0.86, isl.ry * 0.82, ISLAND_TOP + 0.2, lam(th.ground));
  disc(g, isl.rx * 0.62, isl.ry * 0.58, ISLAND_TOP + 0.34, lam(th.ground2));
  disc(g, isl.rx * 0.36, isl.ry * 0.26, ISLAND_TOP + 0.5, bas('#ffffff', { opacity: 0.16 }));

  // Small theme details.
  if (isl.theme === 'magma') {
    const pool = bas('#ff7a2c', { opacity: 0.85 });
    [[-0.42, 0.3, 0.16], [0.38, -0.34, 0.12], [0.1, 0.46, 0.1]].forEach(([dx, dz, r]) => {
      disc(g, isl.rx * r, isl.ry * r * 0.7, ISLAND_TOP + 0.42, pool, dx * isl.rx, dz * isl.ry);
    });
  } else if (isl.theme === 'desert') {
    const dune = lam(th.ground2);
    [[-0.36, -0.2, 0.26, 9], [0.34, 0.26, 0.22, 7], [0.02, 0.1, 0.2, 8]].forEach(([dx, dz, r, h]) => {
      const m = sp(g, 1, th.ground, dx * isl.rx, ISLAND_TOP + 0.3, dz * isl.ry, { mat: dune });
      m.scale.set(isl.rx * r, h, isl.ry * r * 0.7);
    });
  } else if (isl.theme === 'colosseum') {
    const wall = lam('#d8b983');
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      if (Math.abs(Math.sin(a) - 1) < 0.2) continue; // gap at the dock side
      bx(g, 26, 34, 14, th.ground2, Math.cos(a) * isl.rx * 0.8, ISLAND_TOP + 17, Math.sin(a) * isl.ry * 0.8, { mat: wall, ry: -a + Math.PI / 2 });
    }
  } else if (isl.theme === 'snow') {
    const ice = bas('#dff6ff', { opacity: 0.35 });
    disc(g, isl.rx * 0.9, isl.ry * 0.86, ISLAND_TOP + 1.4, ice);
  }

  // Dock: planks run south from the beach towards open water.
  const dock = new THREE.Group();
  const dz0 = isl.ry - 14;
  for (let i = 0; i < 9; i++) {
    bx(dock, 64, 2.4, 11, i % 2 ? '#9a6a3e' : '#8a5c35', 0, 9.6, dz0 + 8 + i * 12);
  }
  bx(dock, 5, 14, 5, '#6f482a', -30, 4, dz0 + 112);
  bx(dock, 5, 14, 5, '#6f482a', 30, 4, dz0 + 112);
  bx(dock, 5, 14, 5, '#6f482a', -30, 4, dz0 + 62);
  bx(dock, 5, 14, 5, '#6f482a', 30, 4, dz0 + 62);
  g.add(dock);

  return g;
}

// ------------------------------ Renderer factory --------------------------
export function createRenderer3D(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0xbfe6f5, 1);
  const scene = new THREE.Scene();
  scene.background = skyTexture();
  scene.fog = new THREE.Fog(0xc6e9f7, 1900, 5600);

  const camera = new THREE.PerspectiveCamera(46, 1, 5, 12000);
  camera.position.set(700, 800, 3300);

  const hemi = new THREE.HemisphereLight(0xd4efff, 0x4a6b7c, 1.35);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2d0, 1.75);
  sun.position.set(0.55, 1, 0.45);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x9fd8ff, 0.45);
  fill.position.set(-0.6, 0.5, -0.5);
  scene.add(fill);

  R = {
    renderer, scene, camera, canvas,
    view: { w: 1, h: 1, dpr: 1 },
    oceanTime: buildOcean(scene),
    clouds: buildClouds(scene),
    islands: new Map(),
    foams: [],
    islandGroups: null,
    props: { id: null, group: null, seen: 0 },
    dyn: new Map(),
    frame: 0,
    overlay: null,
    ownDispose: new Set(),
  };

  for (const id of ISLAND_ORDER) {
    const g = buildIsland(ISLANDS[id]);
    g.traverse((o) => { if (o.userData && o.userData.foam) R.foams.push(o); });
    R.islands.set(id, g);
    scene.add(g);
  }

  const api = {
    canvas,
    render: (game) => renderFrame(game),
    resize: (w, h, dpr) => resize3d(w, h, dpr),
    screenToWorld: (sx, sy) => screenToWorld3d(sx, sy),
    dispose: () => { try { renderer.dispose(); } catch { /* ignore */ } },
  };
  return api;
}

function resize3d(w, h, dpr) {
  if (!R) return;
  R.view = { w, h, dpr };
  R.renderer.setPixelRatio(Math.min(dpr || 1, 2));
  R.renderer.setSize(w, h, false);
  R.canvas.style.width = w + 'px';
  R.canvas.style.height = h + 'px';
  R.camera.aspect = w / Math.max(1, h);
  R.camera.updateProjectionMatrix();
}

// Camera follows game.camera (x, y, zoom). It looks north and down at an angle,
// so screen-up always means "north" and mouse aiming stays natural.
function syncCamera3d(game) {
  const cam = game.camera;
  const z = cam.zoom || 1;
  const sx = (game.shakeX || 0) * 0.7, sz = (game.shakeY || 0) * 0.7;
  const tx = cam.x + sx, tz = cam.y + sz;
  const sail = game.state && game.playerMode === 'sail';
  const h = (sail ? 860 : 760) / z;
  const d = (sail ? 780 : 700) / z;
  R.camera.position.set(tx, GY + h, tz + d);
  // Look slightly south of the captain so the hero sits above the bottom HUD.
  _v.set(tx, GY, tz + 80 / z);
  R.camera.lookAt(_v);
  R.camera.updateMatrixWorld();
}

function screenToWorld3d(sx, sy) {
  if (!R) return null;
  const { w, h } = R.view;
  _ndc.set((sx / w) * 2 - 1, -(sy / h) * 2 + 1);
  R.camera.updateMatrixWorld();
  _ray.setFromCamera(_ndc, R.camera);
  const o = _ray.ray.origin, dir = _ray.ray.direction;
  if (dir.y > -0.0005) return null;
  const t = (GY - o.y) / dir.y;
  if (t < 0 || t > 9000) return null;
  return { x: o.x + dir.x * t, y: o.z + dir.z * t };
}

// Project a world point to screen pixels. Returns null when behind the camera.
function project3d(x, y, z) {
  _v.set(x, y, z).project(R.camera);
  if (_v.z > 1) return null;
  return { x: (_v.x * 0.5 + 0.5) * R.view.w, y: (-_v.y * 0.5 + 0.5) * R.view.h, behind: _v.z < -1 };
}
