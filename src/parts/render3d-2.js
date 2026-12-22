// ===========================================================================
// 3D renderer, part 2: island decor (trees, buildings, towers, crystals...).
// Props are rebuilt only when the player arrives on a new island.
// ===========================================================================
const ROOF = new THREE.ConeGeometry(1, 1, 4);
const ROOF_COLORS = ['#d9574f', '#3f78b5', '#e59a3a', '#8c5bb5', '#3c9a78'];

function propPalm(g, p, t) {
  const leaf = ['#3aa35a', '#2b884c'];
  cy(g, 6.5, 24, '#9a6a3c', 0, 12, 0, { rz: 0.06 });
  cy(g, 5.5, 24, '#a87844', 3.5, 34, 0, { rz: -0.07 });
  cy(g, 4.5, 20, '#9a6a3c', 3, 54, 0, { rz: 0.05 });
  const crown = new THREE.Group();
  crown.position.set(5, 64, 0);
  g.add(crown);
  for (let i = 0; i < 7; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = -(i / 7) * TAU;
    bx(arm, 56, 3, 15, leaf[i % 2], 27, 0, 0, { rz: -0.42 - (i % 2) * 0.12 });
    bx(arm, 30, 2.4, 9, leaf[(i + 1) % 2], 46, -10, 4, { rz: -0.75, ry: 0.3 });
    crown.add(arm);
  }
  sp(crown, 6.5, '#6e4526', 0, -4, 6);
  sp(crown, 6.5, '#6e4526', 0, -5, -6);
  sp(crown, 8, '#4aa860', 0, 2, 0);
}

function propOak(g, p, th, snowy) {
  cy(g, 8, 36, '#7a5130', 0, 18, 0, { rz: 0.04 });
  const greens = ['#3f9e4e', '#54b95e', '#2f8343', '#63c46b'];
  sp(g, 27, greens[2], 0, 54, 0);
  sp(g, 21, greens[0], -20, 46, 4);
  sp(g, 21, greens[0], 20, 46, -4);
  sp(g, 16, greens[1], 2, 68, 2);
  sp(g, 13, greens[1], 16, 58, 12);
  sp(g, 12, greens[1], -14, 58, -12);
  if (snowy) {
    sp(g, 20, '#ffffff', 0, 70, 0, { sy: 0.5 });
    sp(g, 12, '#f2fbff', -20, 58, 4, { sy: 0.5 });
    sp(g, 12, '#f2fbff', 20, 58, -4, { sy: 0.5 });
  }
}

function propPine(g) {
  cy(g, 6, 26, '#6b4a33', 0, 13, 0);
  const cols = ['#2f7a5a', '#358667', '#3c9473'];
  [[34, 32, 30], [27, 28, 52], [20, 26, 72]].forEach(([r, h, y], i) => {
    co(g, r, h, cols[i], 0, y, 0);
    co(g, r * 0.42, h * 0.42, '#ffffff', 0, y + h * 0.36, 0);
  });
}

function propCactus(g, p) {
  const c = '#4e9e62';
  cy(g, 9, 48, c, 0, 24, 0);
  sp(g, 9, c, 0, 47, 0, { sy: 0.5 });
  cy(g, 5, 22, c, -18, 34, 0);
  sp(g, 5, c, -18, 45, 0, { sy: 0.5 });
  cy(g, 4.5, 14, c, -11, 26, 0, { rz: Math.PI / 2 });
  cy(g, 5, 20, c, 18, 40, 0);
  sp(g, 5, c, 18, 50, 0, { sy: 0.5 });
  cy(g, 4.5, 13, c, 11, 33, 0, { rz: Math.PI / 2 });
  if (p.seed % 2 === 0) {
    sp(g, 5, '#ff7a9c', 0, 50, 0);
    sp(g, 2.6, '#ffe27a', 0, 52, 0);
  }
}

function propRock(g, p, th, theme) {
  const dark = theme === 'magma' ? '#3a3034' : theme === 'snow' ? '#9ab8c9' : '#66727f';
  const light = theme === 'magma' ? '#5a464c' : theme === 'snow' ? '#d7eef8' : '#8e9dab';
  const m1 = new THREE.Mesh(GEO.dodeca, lam(dark, { flat: true }));
  m1.position.set(0, 12, 0); m1.scale.set(27, 20, 23); m1.rotation.set(0.2, p.seed, 0.1);
  g.add(m1);
  const m2 = new THREE.Mesh(GEO.dodeca, lam(light, { flat: true }));
  m2.position.set(14, 7, 10); m2.scale.set(15, 11, 13); m2.rotation.set(0.4, p.seed * 2, 0.2);
  g.add(m2);
  if (theme === 'magma') {
    sp(g, 3.2, '#ff7a2c', 4, 22, 8, { mat: bas('#ff7a2c') });
    sp(g, 2.4, '#ffd166', -8, 17, -6, { mat: bas('#ffd166') });
  }
}

function propBuilding(g, p) {
  const roof = ROOF_COLORS[p.variant % ROOF_COLORS.length];
  bx(g, 58, 44, 46, '#f2e3c5', 0, 22, 0);
  bx(g, 60, 4, 48, '#d9c6a2', 0, 2, 0);
  bx(g, 12, 20, 12, '#b58b6d', 17, 50, -10);
  const r = new THREE.Mesh(ROOF, lam(roof));
  r.position.set(0, 56, 0); r.scale.set(48, 27, 42); r.rotation.y = Math.PI / 4;
  g.add(r);
  bx(g, 16, 26, 3, '#6a462b', 0, 13, 23.2);
  bx(g, 12, 12, 2.4, '#ffd76a', -18, 30, 23.2, { mat: bas('#ffd76a') });
  bx(g, 12, 12, 2.4, '#ffd76a', 18, 30, 23.2, { mat: bas('#ffd76a') });
  bx(g, 3, 12, 2.6, '#8a6538', -18, 30, 23.4);
  bx(g, 3, 12, 2.6, '#8a6538', 18, 30, 23.4);
  // side windows
  bx(g, 2.4, 11, 11, '#ffd76a', 29.3, 30, -6, { mat: bas('#ffd76a') });
  bx(g, 2.4, 11, 11, '#ffd76a', -29.3, 30, -6, { mat: bas('#ffd76a') });
}

function propPillar(g, p, th, theme) {
  const stone = theme === 'colosseum' ? '#e0c188' : theme === 'prison' ? '#8f97a2' : '#a6b3bf';
  const shade = theme === 'colosseum' ? '#b99158' : theme === 'prison' ? '#4d545e' : '#74828f';
  const broken = p.seed % 3 === 0;
  bx(g, 40, 9, 40, shade, 0, 4.5, 0);
  const h = broken ? 38 : 70;
  bx(g, 26, h, 26, stone, 0, 9 + h / 2, 0);
  bx(g, 5, h - 4, 26.4, 'rgba(0,0,0,0.0)', 8, 9 + h / 2, 0, { mat: lam(shade) });
  if (!broken) {
    bx(g, 38, 9, 38, shade, 0, 9 + h + 4.5, 0);
    bx(g, 30, 5, 30, stone, 0, 9 + h + 11, 0);
  } else {
    bx(g, 20, 8, 20, stone, -2, 9 + h + 2, 2, { rz: 0.18, rx: 0.1 });
  }
}

function propCloud(g, p) {
  const m = lam('#ffffff', { emissive: '#ffffff', ei: 0.3 });
  const puff = (r, x, y, z, sy = 0.62) => sp(g, r, '#ffffff', x, y, z, { mat: m, sy });
  puff(30, 0, 6, 0); puff(22, -28, 0, 6); puff(24, 26, 1, -4);
  puff(18, -8, 18, -6); puff(16, 16, 15, 8);
  bx(g, 86, 3, 22, '#dff2ff', 0, -4, 0, { mat: lam('#dff2ff', { emissive: '#dff2ff', ei: 0.4 }) });
}

function propCoral(g, p, t) {
  const cols = ['#ff7d9c', '#ffb55c', '#7a6bff', '#4fe0cf'];
  const c = cols[p.seed % cols.length];
  const tip = '#ffffff';
  const branch = (x, y, z, h, rz, rx, col) => {
    cy(g, 5.5, h, col, x, y, z, { rz, rx, mat: lam(col, { emissive: col, ei: 0.35 }) });
    sp(g, 6, tip, x - Math.sin(rz) * h * 0.5, y + h * 0.5, z, { mat: lam(tip, { emissive: tip, ei: 0.3 }) });
  };
  branch(0, 20, 0, 40, 0.05, 0, c);
  branch(-9, 32, 2, 30, 0.55, 0, cols[(p.seed + 1) % 4]);
  branch(9, 34, -2, 30, -0.5, 0.15, cols[(p.seed + 2) % 4]);
  branch(0, 14, 8, 24, 0.1, 0.6, c);
  branch(0, 16, -8, 24, -0.1, -0.55, cols[(p.seed + 1) % 4]);
}

function propDead(g, p, t) {
  cy(g, 8, 44, '#2e2326', 0, 22, 0, { rz: 0.06 });
  cy(g, 4.5, 28, '#2e2326', -14, 48, 0, { rz: 0.75 });
  cy(g, 4.5, 28, '#2e2326', 13, 50, 2, { rz: -0.7 });
  cy(g, 3.5, 20, '#2e2326', -2, 62, -4, { rz: 0.2 });
  sv(g, 5, '#ff8a3c', -26, 58, 0);
  sv(g, 5, '#ff8a3c', 24, 61, 2);
  sv(g, 4, '#ffd166', -4, 72, -4);
}
function sv(g, r, color, x, y, z) {
  return sp(g, r, color, x, y, z, { mat: bas(color) });
}

function propTower(g, p, th, theme) {
  const base = theme === 'marine' ? '#889dae' : '#646d7a';
  const dark = theme === 'marine' ? '#5e7384' : '#434a55';
  const flag = theme === 'marine' ? '#3f78b5' : '#c43b3b';
  cy(g, 25, 68, base, 0, 34, 0, { ry: Math.PI / 16 });
  cy(g, 28, 8, dark, 0, 69, 0);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    bx(g, 12, 12, 12, dark, Math.cos(a) * 20, 76, Math.sin(a) * 20);
  }
  bx(g, 10, 18, 6, '#ffd76a', 0, 46, 23, { mat: bas('#ffd76a') });
  bx(g, 16, 22, 4, '#3c2f2a', 0, 11, 24.2);
  cy(g, 1.8, 30, '#4b3a2c', 0, 96, 0);
  bx(g, 22, 12, 1.6, flag, 11, 104, 0);
}

function propCrystal(g, p, th, theme) {
  const pal = theme === 'underwater' ? ['#62f0e0', '#2fb9d6', '#b8fff4'] : ['#c39bff', '#8c6bff', '#ecdcff'];
  const defs = [[-15, 9, 25, -0.28, pal[1]], [1, 12, 42, 0.05, pal[0]], [16, 8, 27, 0.3, pal[2]]];
  for (const [x, r, h, tilt, col] of defs) {
    const m = new THREE.Mesh(GEO.octa, lam(col, { emissive: col, ei: 0.5, flat: true }));
    m.position.set(x, h * 0.55, (p.seed % 5) - 2); m.scale.set(r, h * 0.62, r); m.rotation.z = tilt;
    g.add(m);
  }
}

function propFountain(g, p, t) {
  cy(g, 40, 8, '#cfd6db', 0, 4, 0);
  disc(g, 34, 34, 8.3, bas('#7fd2f0', { opacity: 0.92 }));
  cy(g, 9, 26, '#bfc8cf', 0, 20, 0);
  cy(g, 20, 5, '#cfd6db', 0, 34, 0);
  disc(g, 16, 16, 36.7, bas('#9be2f8', { opacity: 0.95 }));
  cy(g, 4, 12, '#bfc8cf', 0, 42, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    sp(g, 3.4, '#d8f6ff', Math.cos(a) * 18, 44 + (i % 3) * 4, Math.sin(a) * 18, { mat: bas('#d8f6ff', { opacity: 0.8 }) });
  }
}

function propBush(g, p, th) {
  sp(g, 16, th.dark, 0, 11, 0, { sy: 0.8 });
  sp(g, 12, th.ground, -13, 9, 4, { sy: 0.8 });
  sp(g, 12, th.ground, 13, 9, -3, { sy: 0.8 });
  sp(g, 9, th.ground2, 0, 20, 0, { sy: 0.8 });
  const flower = ['#ff8fa8', '#ffe27a', '#ffffff', '#c9a7ff'][p.seed % 4];
  const fm = bas(flower);
  sp(g, 3.4, flower, -8, 22, 6, { mat: fm });
  sp(g, 3.4, flower, 11, 19, 4, { mat: fm });
  sp(g, 3, flower, 2, 15, 13, { mat: fm });
}

function buildProp3d(p, isl, th) {
  const g = new THREE.Group();
  const theme = isl.theme;
  switch (p.kind) {
    case 'palm': propPalm(g, p); break;
    case 'oak': propOak(g, p, th, theme === 'snow'); break;
    case 'pine': propPine(g, p); break;
    case 'cactus': propCactus(g, p); break;
    case 'rock': propRock(g, p, th, theme); break;
    case 'building': propBuilding(g, p); break;
    case 'pillar': propPillar(g, p, th, theme); break;
    case 'cloud': propCloud(g, p); break;
    case 'coral': propCoral(g, p, th); break;
    case 'dead': propDead(g, p, th); break;
    case 'tower': propTower(g, p, th, theme); break;
    case 'crystal': propCrystal(g, p, th, theme); break;
    case 'fountain': propFountain(g, p, th); break;
    default: propBush(g, p, th);
  }
  if (p.kind === 'building' || p.kind === 'tower') g.rotation.y = (p.variant % 4) * (Math.PI / 2);
  else if (p.kind === 'rock' || p.kind === 'crystal') g.rotation.y = (p.seed % 360) * 0.02;
  const s = p.s || 1;
  if (p.kind === 'cloud') g.position.set(p.x, 66 + s * 16, p.y);
  else g.position.set(p.x, GY - 0.25, p.y);
  g.scale.setScalar(p.kind === 'cloud' ? s * 1.15 : s);
  return g;
}

// Rebuild decor when the current island changes.
function ensureProps3d(game, islandId) {
  if (R.props.id === islandId) return;
  if (R.props.group) {
    R.scene.remove(R.props.group);
    R.props.group.traverse((o) => { if (o.isMesh && R.ownDispose.has(o.material)) { o.material.dispose(); R.ownDispose.delete(o.material); } });
  }
  const isl = ISLANDS[islandId];
  const th = THEMES[isl.theme];
  const group = new THREE.Group();
  for (const p of game.props[islandId] || []) group.add(buildProp3d(p, isl, th));
  R.scene.add(group);
  R.props = { id: islandId, group, seen: 0 };
}
