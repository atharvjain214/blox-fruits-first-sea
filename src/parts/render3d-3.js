// ===========================================================================
// 3D renderer, part 3: blocky humanoid characters, special enemies, boats.
// ===========================================================================
const NPC_COLORS3D = { quest: '#ffcf5c', healer: '#69e39a', fruit: '#ff8a5c', sword: '#b9c9dd', boat: '#63c5ff' };
const NPC_HATS3D = { quest: 'tricorn', healer: 'cap', fruit: 'bandana', sword: 'bandana', boat: 'marine' };
const NPC_SKINS3D = ['#f2bd93', '#d79a6c', '#b87a50', '#8a5a3a', '#f6cfae'];

function addLeg(rig, x, y, w, h, d, color, shoe) {
  const p = new THREE.Group(); p.position.set(x, y, 0); rig.add(p);
  bx(p, w, h, d, color, 0, -h / 2, 0);
  bx(p, w + 2, 7, d + 4, shoe, 0, -h + 3.5, 2);
  return p;
}

function addArm(rig, x, y, w, h, d, color, skin) {
  const p = new THREE.Group(); p.position.set(x, y, 0); rig.add(p);
  bx(p, w, h, d, color, 0, -h / 2, 0);
  sp(p, w * 0.56, skin || '#f2bd93', 0, -h - 1, 0);
  return p;
}

function addHat(rig, o, accent) {
  const hat = o.hat;
  const hair = o.hair || '#3b2a23';
  if (o.hood) {
    bx(rig, 26, 21, 25, o.body || '#2b2140', 0, 82, -2);
    bx(rig, 18, 17, 3, o.skin || '#8a7aa8', 0, 78, 10.6);
    return;
  }
  // hair base for most hats
  bx(rig, 23.5, 6, 22.5, hair, 0, 88, 0);
  switch (hat) {
    case 'tricorn':
      bx(rig, 38, 4, 28, '#28232d', 0, 92, 0);
      bx(rig, 24, 11, 22, '#28232d', 0, 97, 0);
      bx(rig, 25, 3, 23, accent, 0, 92.6, 0);
      break;
    case 'marine':
      bx(rig, 26, 10, 24, '#f6f8fb', 0, 96, 0);
      bx(rig, 34, 4, 28, '#f6f8fb', 0, 90.5, 2);
      bx(rig, 27, 4, 25, accent, 0, 91.5, 0);
      break;
    case 'bandana':
      bx(rig, 24, 8, 23, accent, 0, 88, 0);
      bx(rig, 8, 5, 3, accent, 12, 86, -8, { rz: 0.4 });
      break;
    case 'cap':
      bx(rig, 25, 8, 23, o.body || '#4d5870', 0, 94, 0);
      bx(rig, 24, 3.5, 12, accent, 0, 90.5, 15);
      break;
    case 'chef':
      bx(rig, 26, 9, 25, '#fbf8f2', 0, 95, 0);
      sp(rig, 14, '#fbf8f2', 0, 104, 0, { sy: 0.8 });
      sp(rig, 9, '#fbf8f2', -11, 103, 0, { sy: 0.8 });
      sp(rig, 9, '#fbf8f2', 11, 103, 0, { sy: 0.8 });
      break;
    case 'crown':
      bx(rig, 26, 6, 24, '#ffd166', 0, 93, 0, { mat: bas('#ffd166') });
      for (const x of [-10, 0, 10]) co(rig, 4.5, 12, '#ffd166', x, 101, 0, { mat: bas('#ffd166') });
      break;
    case 'helmet':
      bx(rig, 26, 13, 25, o.helmetColor || '#aeb9c7', 0, 92, 0);
      bx(rig, 27, 4, 26, accent, 0, 86.5, 2);
      bx(rig, 27, 13, 25, o.helmetColor || '#aeb9c7', 0, 92, 0);
      bx(rig, 4, 13, 17, accent, 0, 99, 0);
      break;
    case 'tophat':
      bx(rig, 36, 5, 30, '#20202a', 0, 89, 0);
      bx(rig, 24, 22, 22, '#20202a', 0, 102, 0);
      bx(rig, 25, 4, 23, accent, 0, 93, 0);
      break;
    case 'icecrown':
      bx(rig, 24, 5, 23, '#c9efff', 0, 92, 0, { mat: bas('#c9efff') });
      for (const [x, h] of [[-10, 16], [0, 22], [10, 16]]) co(rig, 4.5, h, '#e6f8ff', x, 93 + h / 2, 0, { mat: bas('#e6f8ff') });
      break;
    case 'halo':
      {
        const m = new THREE.Mesh(new THREE.TorusGeometry(15, 2.6, 8, 24), bas('#ffe27a'));
        m.position.set(0, 102, 0); m.rotation.x = Math.PI / 2; rig.add(m);
      }
      break;
    case 'horns':
      co(rig, 4.5, 18, accent, -11, 97, 0, { rz: 0.45 });
      co(rig, 4.5, 18, accent, 11, 97, 0, { rz: -0.45 });
      break;
    case 'fin':
      co(rig, 8, 22, accent, 0, 101, -2, { rz: -0.2 });
      break;
    case 'fishcrown':
      co(rig, 8, 20, accent, 0, 101, -2, { rz: -0.2 });
      bx(rig, 26, 6, 24, '#ffd166', 0, 93, 0, { mat: bas('#ffd166') });
      break;
    case 'mask':
      bx(rig, 24.5, 20, 23.5, '#cfd6e2', 0, 78, 0.5);
      bx(rig, 18, 4, 2, '#2c2f3a', 0, 79, 12.4);
      bx(rig, 24, 8, 24, accent, 0, 90, 0);
      break;
    case 'cyborg':
      bx(rig, 25, 10, 24, '#7d8999', 0, 94, 0);
      bx(rig, 8, 6, 2.5, accent, 4, 81, 12.4, { mat: bas(accent) });
      co(rig, 3.5, 16, '#4a5565', 10, 104, -2);
      break;
    case 'lightning':
      co(rig, 6, 22, '#fff7c2', -8, 100, 0, { rz: 0.35, mat: bas('#fff7c2') });
      co(rig, 6, 26, '#fff7c2', 3, 102, 0, { rz: -0.1, mat: bas('#fff7c2') });
      co(rig, 5, 18, '#fff7c2', 12, 99, 0, { rz: -0.4, mat: bas('#fff7c2') });
      break;
    default:
      bx(rig, 23, 9, 12, hair, 0, 85, -8);
      break;
  }
}

// Build a blocky Roblox-style character. Front faces +Z; feet at y = 0.
function makeHumanoid(o) {
  const root = new THREE.Group();
  shadowBlob(root, 26, 20, 0.25, 0.3);
  const rig = new THREE.Group();
  root.add(rig);
  const body = o.body || '#d64545';
  const accent = o.accent || '#ffd166';
  const skin = o.skin || '#f2bd93';
  const pants = o.pants || '#3a3442';
  const arms = o.arms || body;
  const bw = o.bulk ? 20 : 16; // half torso width
  const armW = o.bulk ? 10.5 : 8.5;

  const legL = addLeg(rig, -bw * 0.42, 34, bw * 0.56, 34, 12, pants, o.shoes || '#241d22');
  const legR = addLeg(rig, bw * 0.42, 34, bw * 0.56, 34, 12, pants, o.shoes || '#241d22');

  bx(rig, bw * 2, 33, 17, body, 0, 50, 0);
  bx(rig, bw * 2 + 1, 6, 18, accent, 0, 37, 0);
  bx(rig, 12, 9, 2, accent, 0, 54, 8.8);
  if (o.armor) bx(rig, bw * 2 + 2, 20, 18.6, o.armor, 0, 55, 0.6);

  const armL = addArm(rig, -bw - armW * 0.5 - 1.5, 64, armW, 28, 10, arms, skin);
  const armR = addArm(rig, bw + armW * 0.5 + 1.5, 64, armW, 28, 10, arms, skin);

  // head
  bx(rig, 22, 22, 21, skin, 0, 78, 0);
  if (o.glowEyes) {
    bx(rig, 6, 3.6, 1.4, o.eyeColor || accent, -5, 80, 10.8, { mat: bas(o.eyeColor || accent) });
    bx(rig, 6, 3.6, 1.4, o.eyeColor || accent, 5, 80, 10.8, { mat: bas(o.eyeColor || accent) });
  } else {
    bx(rig, 3.2, 4.4, 1.2, '#1b1a22', -5, 80, 10.7);
    bx(rig, 3.2, 4.4, 1.2, '#1b1a22', 5, 80, 10.7);
  }
  if (o.monkey) {
    sp(rig, 6, skin, -12, 79, 0);
    sp(rig, 6, skin, 12, 79, 0);
    bx(rig, 16, 10, 3, o.accent || '#e6b27a', 0, 74, 10.4);
    cy(rig, 2.6, 26, body, 0, 44, -12, { rz: 0.5 });
  }
  addHat(rig, o, accent);

  if (o.cape) bx(rig, 28, 46, 2.5, o.cape, 0, 44, -11.5, { rx: 0.12 });
  let wings = null;
  if (o.wings) {
    wings = [];
    const wingMat = bas(o.wings || '#fff4d6', { side: 'double' });
    const wl = bx(rig, 30, 44, 1.8, '#ffffff', -22, 62, -10, { mat: wingMat || lam(o.wings || '#fff4d6') });
    const wr = bx(rig, 30, 44, 1.8, '#ffffff', 22, 62, -10, { mat: lam(o.wings || '#fff4d6') });
    wl.rotation.z = 0.55; wr.rotation.z = -0.55;
    wings.push(wl, wr);
  }

  // Held items, attached to the right arm (pivot at the shoulder).
  const armColor = o.weapon === 'sword' ? '#ffd166' : accent;
  if (o.shield) {
    bx(armL, 6, 26, 22, o.shield, -4, -12, 4, { rz: 0.1 });
    bx(armL, 6.6, 8, 23, accent, -4.4, -12, 4);
  }
  if (o.saw) {
    bx(armR, 4, 22, 4, '#5d6470', 0, -32, 0);
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.6, 12), bas(accent));
    blade.rotation.x = Math.PI / 2; blade.position.set(0, -48, 0); blade.scale.set(24, 1, 24);
    armR.add(blade);
    co(armR, 8, 14, '#cfd6e2', 0, -48, 3, { rx: Math.PI / 2 });
  } else if (o.trident) {
    cy(armR, 2.4, 80, '#8b95a3', 2, -34, 4);
    bx(armR, 22, 3.5, 3.5, accent, 2, -70, 4);
    co(armR, 3.5, 12, accent, -8, -78, 4, { mat: bas(accent) });
    co(armR, 3.5, 14, accent, 2, -82, 4, { mat: bas(accent) });
    co(armR, 3.5, 12, accent, 12, -78, 4, { mat: bas(accent) });
  } else if (o.cannon) {
    bx(armR, 18, 14, 18, '#4e5867', 4, -28, 4, { rx: -0.25 });
    cy(armR, 6.5, 12, '#2d3542', 4, -34, 20, { rx: Math.PI / 2 });
    sp(armR, 3.4, accent, 4, -34, 27, { mat: bas(accent) });
  } else if (o.weapon === 'sword') {
    bx(armR, 4, 14, 4, '#4a3426', 0, -30, 3);
    bx(armR, 16, 4, 6, armColor, 0, -37, 3);
    bx(armR, 6.5, 46, 2.6, o.swordColor || '#e6edf5', 0, -62, 3);
    bx(armR, 2.2, 42, 3, '#ffffff', -1.6, -61, 3, { mat: bas('#ffffff', { opacity: 0.5 }) });
  } else if (o.orbColor) {
    sp(armR, 9, o.orbColor, 2, -32, 9, { mat: bas(o.orbColor) });
    sp(armR, 14, o.orbColor, 2, -32, 9, { mat: bas(o.orbColor, { opacity: 0.28, add: true }) });
  } else if (o.staff) {
    cy(armR, 2.4, 66, '#4c3a52', 2, -32, 5);
    sp(armR, 7.5, accent, 2, -66, 5, { mat: bas(accent) });
    sp(armR, 13, accent, 2, -66, 5, { mat: bas(accent, { opacity: 0.25, add: true }) });
  }

  return {
    root, rig, legL, legR, armL, armR, wings,
    baseScale: (o.bulk ? 1.14 : 1) * 1.04,
    armRestL: -0.12,
    armRestR: o.weapon === 'sword' ? -0.62 : (o.staff ? -0.4 : (o.saw ? -0.5 : -0.12)),
    seed: o.seed || 0,
  };
}

// Position + animate a humanoid or special actor. baseY is the ground height.
function poseActor(c, x, z, dir, walk, t, pop = 1, cast = false, baseY = GY) {
  c.root.position.set(x, baseY, z);
  c.root.rotation.y = Math.PI / 2 - (dir || 0);
  c.root.scale.setScalar(c.baseScale * pop);
  if (c.special) {
    if (c.gorillaArms) {
      const sw = Math.sin(walk || 0) * 0.55;
      c.armAL.rotation.x = cast ? -2.1 : -sw;
      c.armAR.rotation.x = cast ? -2.1 : sw;
      c.rig.position.y = Math.abs(Math.sin(walk || t * 1.5)) * 3;
      c.rig.rotation.z = cast ? Math.sin(t * 30) * 0.04 : 0;
    } else {
      c.rig.position.y = Math.sin(t * 2 + c.seed) * 1.4;
      c.rig.rotation.z = Math.sin(t * 1.6 + c.seed) * 0.05;
    }
    return;
  }
  const sw = Math.sin(walk || 0) * 0.7;
  c.legL.rotation.x = sw; c.legR.rotation.x = -sw;
  c.armL.rotation.x = c.armRestL - sw * 0.5;
  c.armR.rotation.x = cast ? -2.5 : c.armRestR + sw * 0.5;
  c.rig.position.y = walk ? Math.abs(Math.sin(walk)) * 2.2 : Math.sin(t * 2 + c.seed) * 1.1;
  if (c.wings) {
    const f = Math.sin(t * 4 + c.seed) * 0.22;
    c.wings[0].rotation.z = 0.55 + f; c.wings[1].rotation.z = -0.55 - f;
  }
}

// ------------------------------ Special enemies ----------------------------
function makeGorilla(e, yeti) {
  const root = new THREE.Group();
  shadowBlob(root, 44, 34, 0.25, 0.32);
  const rig = new THREE.Group(); root.add(rig);
  const body = e.color || '#5d4638', accent = e.accent || '#c9b39c';
  const fur = yeti ? '#f4fbff' : body, face = yeti ? '#9fd9ef' : '#d9b79c';
  bx(rig, 30, 30, 34, yeti ? '#cfe7f3' : '#3f2c25', -18, 16, 2);
  bx(rig, 30, 30, 34, yeti ? '#cfe7f3' : '#3f2c25', 18, 16, 2);
  bx(rig, 34, 9, 38, yeti ? '#e2f3fb' : '#2f231f', -19, 4, 6);
  bx(rig, 34, 9, 38, yeti ? '#e2f3fb' : '#2f231f', 19, 4, 6);
  sp(rig, 38, fur, 0, 58, 0, { sx: 1.02, sy: 1.0, sz: 0.9 });
  sp(rig, 27, face, 0, 54, 24, { sx: 1, sy: 0.95, sz: 0.5 });
  sp(rig, 25, fur, 0, 96, 2);
  sp(rig, 19, face, 0, 94, 20, { sy: 0.9, sz: 0.55 });
  for (const sx of [-1, 1]) {
    sp(rig, 5, e.isBoss ? '#ffd166' : '#1d1a1f', sx * 8, 99, 31, { mat: bas(e.isBoss ? '#ffd166' : '#1d1a1f') });
    bx(rig, 15, 4, 4, '#3b2620', sx * 10, 105, 29, { rz: sx * 0.28 });
  }
  bx(rig, 18, 4, 4, '#3b2620', 0, 87, 31);
  if (yeti) {
    co(rig, 7, 24, '#e8f6ff', -16, 118, 0, { rz: 0.35, mat: lam('#e8f6ff', { emissive: '#bfe9ff', ei: 0.3 }) });
    co(rig, 7, 24, '#e8f6ff', 16, 118, 0, { rz: -0.35, mat: lam('#e8f6ff', { emissive: '#bfe9ff', ei: 0.3 }) });
    bx(rig, 60, 12, 10, '#ffffff', 0, 84, 10);
  }
  if (!yeti && e.bossId === 'gorilla_king') {
    bx(rig, 38, 8, 30, '#ffd166', 0, 120, 4, { mat: bas('#ffd166') });
    for (const x of [-14, 0, 14]) co(rig, 6, 16, '#ffd166', x, 130, 4, { mat: bas('#ffd166') });
  }
  const armAL = addArm(rig, -48, 84, 24, 62, 26, fur, yeti ? '#f4fbff' : accent);
  const armAR = addArm(rig, 48, 84, 24, 62, 26, fur, yeti ? '#f4fbff' : accent);
  return { root, rig, armAL, armAR, gorillaArms: true, baseScale: 0.98, seed: e.seed || 0, special: true };
}

function makeSnowman(e) {
  const root = new THREE.Group();
  shadowBlob(root, 34, 28, 0.25, 0.28);
  const rig = new THREE.Group(); root.add(rig);
  const white = lam('#f6fbff', { emissive: '#bfe2f5', ei: 0.25 });
  sp(rig, 29, '#ffffff', 0, 26, 0, { mat: white });
  sp(rig, 21, '#ffffff', 0, 58, 0, { mat: white });
  sp(rig, 15, '#ffffff', 0, 84, 0, { mat: white });
  cy(rig, 3, 34, '#6b4a30', -30, 62, 0, { rz: 1.15 });
  cy(rig, 3, 34, '#6b4a30', 30, 62, 0, { rz: -1.15 });
  bx(rig, 30, 7, 29, e.accent || '#ff8a3d', 0, 71, 0);
  bx(rig, 7, 18, 4, e.accent || '#ff8a3d', 12, 62, 22, { rz: -0.25 });
  co(rig, 4.5, 16, '#ff8a3d', 0, 83, 19, { rx: Math.PI / 2 });
  co(rig, 17, 24, '#262d38', 0, 104, 0);
  cy(rig, 21, 4, '#262d38', 0, 93, 0);
  bx(rig, 22, 4, 23, e.accent || '#ff8a3d', 0, 97, 0);
  for (const sx of [-6, 6]) sp(rig, 2.8, '#22262e', sx, 87, 14.2, { mat: bas('#22262e') });
  for (const y of [52, 60, 30]) sp(rig, 3, '#2b3440', 0, y, 20.5, { mat: bas('#2b3440') });
  return { root, rig, baseScale: 1.0, special: 'snowman', seed: e.seed || 0 };
}

function enemySpec(e) {
  const k = e.kind, c = e.color, a = e.accent, boss = Boolean(e.isBoss || e.bossId);
  const base = { body: c, accent: a, pants: '#3a3442', skin: '#f2bd93', hair: '#2b2320' };
  switch (k) {
    case 'bandit': return { ...base, hat: 'bandana', weapon: 'sword', swordColor: '#cfd8e2' };
    case 'pirate': return { ...base, hat: 'bandana', weapon: 'sword', swordColor: a };
    case 'brute': return { ...base, bulk: true, arms: c, weapon: 'sword', swordColor: a, hat: null };
    case 'officer': return { ...base, hat: 'cap', bulk: true, weapon: 'sword', swordColor: '#e8d8a8' };
    case 'marine': return { ...base, hat: 'marine', weapon: 'sword', swordColor: a, bulk: boss };
    case 'prisoner': return { ...base, hat: 'bandana', pants: '#5b5f69' };
    case 'gladiator': return { ...base, hat: 'helmet', helmetColor: '#c9a35a', armor: '#c9a35a', shield: '#b8863b', weapon: 'sword', swordColor: '#f0e0b8' };
    case 'soldier': return { ...base, hat: 'helmet', helmetColor: '#5a3a34', armor: '#6e3c32', weapon: 'sword', swordColor: a, bulk: true };
    case 'sky': return { ...base, hat: 'halo', wings: '#fff4d6', cape: e.bossId === 'sky_warlord' ? a : null, bulk: boss, weapon: 'sword', swordColor: a };
    case 'royal': return { ...base, hat: 'halo', wings: '#efe0ff', cape: a, armor: '#d8b862', weapon: 'sword', swordColor: '#f2d98a' };
    case 'fishman': return { ...base, hat: 'fin', skin: '#9fe6ef', weapon: e.bossId === 'fishman_lord' ? 'trident' : null, trident: e.bossId === 'fishman_lord', glowEyes: boss, eyeColor: a, bulk: boss };
    case 'dark': return { ...base, hood: true, body: '#2b2140', glowEyes: true, eyeColor: a, staff: true, skin: '#8a7aa8' };
    case 'monkey': return { ...base, monkey: true, skin: '#d7a272', arms: c, accent: '#e6b27a', hat: null };
    case 'chef': return { ...base, hat: 'chef', body: '#f0e4d0', bulk: true, accent: a };
    case 'saw': return { ...base, hat: 'mask', saw: true, bulk: true, body: '#586170', accent: a };
    case 'saber': return { ...base, body: '#2e2e3a', cape: '#191922', weapon: 'sword', swordColor: a, accent: a, hair: '#f0f0f0' };
    case 'warden': return { ...base, hat: 'tophat', cape: '#2c2f3c', bulk: true, glowEyes: true, eyeColor: a, weapon: 'sword', swordColor: a };
    case 'magma': return { ...base, hat: 'horns', armor: '#3b2420', cape: '#ff6b2c', glowEyes: true, eyeColor: a, bulk: true, skin: '#ff9a66' };
    case 'lightning': return { ...base, hat: 'lightning', body: '#e8c455', accent: '#fff7c2', cape: '#fff3c4', glowEyes: true, eyeColor: '#fffbe0' };
    case 'cyborg': return { ...base, hat: 'cyborg', body: '#7f8b9c', armor: '#5b6677', arms: '#697586', cannon: true, bulk: true, pants: '#3f4958', skin: '#b8c3d0', accent: a };
    case 'ice': return { ...base, hat: 'icecrown', body: '#e6f4ff', accent: '#5bb8ff', cape: '#3d7fc4', weapon: 'sword', swordColor: '#bdeaff', glowEyes: true, eyeColor: '#bdeaff', bulk: true };
    default: return { ...base, hat: 'bandana' };
  }
}

function buildEnemyModel(e) {
  if (e.kind === 'gorilla') return makeGorilla(e, false);
  if (e.kind === 'yeti') return makeGorilla(e, true);
  if (e.kind === 'snowman') return makeSnowman(e);
  return makeHumanoid({ ...enemySpec(e), seed: e.seed || 0 });
}

// ------------------------------ Boats --------------------------------------
function makeBoat(color, accent) {
  const g = new THREE.Group();
  shadowBlob(g, 52, 86, 3.2, 0.22);
  bx(g, 46, 16, 86, '#80512f', 0, 8, 0);
  bx(g, 38, 6, 70, '#4b2d18', 0, 0, 4);
  bx(g, 34, 13, 40, '#80512f', 0, 11, 50, { rx: 0.25 });
  bx(g, 40, 4, 74, '#c38f55', 0, 17, 0);
  bx(g, 39, 2.4, 68, accent, 0, 19.4, 0, { mat: bas(accent) });
  cy(g, 4, 78, '#5a3a22', 0, 58, 4);
  bx(g, 2.6, 54, 48, '#fbf6e8', 3.5, 62, -14);
  bx(g, 3, 14, 44, accent, 5.2, 46, -14);
  bx(g, 1.8, 14, 26, color, 0, 92, -11);
  cy(g, 3, 26, '#5a3a22', 0, 18, 56, { rx: Math.PI / 2 });
  return g;
}

// NPC market stall placed behind the shopkeeper.
function makeStall(color) {
  const g = new THREE.Group();
  for (const x of [-34, 34]) {
    cy(g, 2.6, 78, '#6f4a2c', x, 39, 0);
    cy(g, 2.6, 78, '#6f4a2c', x, 39, -30);
  }
  bx(g, 74, 5, 38, '#8a6538', 0, 34, -15);
  bx(g, 66, 22, 16, 'rgba(0,0,0,0)', 0, 48, -24, { mat: lam('#3b3444') });
  bx(g, 60, 4, 18, '#ffffff', 0, 60, -24, { mat: bas('#ffffff', { opacity: 0.35 }) });
  bx(g, 84, 6, 48, color, 0, 80, -15);
  for (let i = -2; i <= 2; i++) bx(g, 10, 7, 50, '#fffaf0', i * 16, 77, -15);
  for (let i = -2; i <= 2; i++) bx(g, 10, 10, 8, color, i * 16, 70, 9);
  return g;
}

function npcSpec(npc) {
  const color = NPC_COLORS3D[npc.role] || '#ffcf5c';
  return {
    body: color, accent: '#fff6df', pants: '#3a3442', hair: '#4a3426',
    skin: NPC_SKINS3D[npc.seed % NPC_SKINS3D.length], hat: NPC_HATS3D[npc.role] || 'cap',
    weapon: npc.role === 'sword' ? 'sword' : null, swordColor: '#dbe7f2',
    orbColor: npc.role === 'fruit' ? '#ff8a4c' : null, seed: npc.seed || 0,
  };
}
