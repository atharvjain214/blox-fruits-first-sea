import {
  ISLANDS, ISLAND_ORDER, ENEMIES, BOSSES, QUESTS, FRUITS, FRUIT_ORDER, SWORDS, SWORD_ORDER,
  BOATS, BOAT_ORDER, THEMES, COMBAT_SKILLS, SWORD_SKILLS, BASIC_ATTACKS, SKILL_KEYS, WORLD,
  SAVE_KEY, MAX_LEVEL, RARITIES, xpNeed, questKey, targetName, isBossTarget, islandRangeText,
} from './data.js';
import {
  TAU, clamp, lerp, dist, dist2, rand, randInt, pick, shuffle, fmt, now, uid, normalize,
  seededRng, hashStr, sfx, angleDiff,
} from './utils.js';
import { renderWorld } from './render.js';

const MOVE_KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift']);
const BOSS_AGGRO = 215;
const RESPAWN_SECONDS = 6;
const BOSS_RESPAWN = 34;

// ===========================================================================
// Small math helpers shared with tests
// ===========================================================================
export function maxHpOf(p) { return 120 + (p.level - 1) * 16 + p.stats.defense * 12; }
export function maxEnergyOf(p) { return 100 + (p.level - 1) * 4 + p.stats.fruit * 2; }
export function defenseMultOf(p) { return 1 - clamp(p.stats.defense / (p.stats.defense + 220), 0, 0.55); }
export function levelPowerOf(p) { return 1 + p.level * 0.045; }
export function styleBonus(p, style) {
  const base = levelPowerOf(p);
  if (style === 'combat') return base * (1 + p.stats.melee * 0.012);
  if (style === 'sword') return base * (SWORDS[p.sword]?.dmg || 1) * (1 + p.stats.sword * 0.012);
  return base * (1 + p.stats.fruit * 0.014);
}
export function islandNorm(isl, x, y) {
  const dx = (x - isl.x) / isl.rx, dy = (y - isl.y) / isl.ry;
  return Math.hypot(dx, dy);
}
export function dockPoint(isl) { return { x: isl.x, y: isl.y + isl.ry * 0.84 }; }
export function bossSlot(isl, slot) {
  const dx = slot === 1 ? -0.54 : 0.54;
  return { x: isl.x + dx * isl.rx, y: isl.y + 0.42 * isl.ry };
}

// ===========================================================================
// Game factory
// ===========================================================================
export function createGame(canvas, hooks = {}) {
  const game = {
    canvas, hooks, time: 0, state: null, paused: false, menu: true,
    view: { w: 1280, h: 720, dpr: 1 },
    camera: { x: ISLANDS.starter.x + 150, y: ISLANDS.starter.y + 40, zoom: 0.95 },
    baseZoom: 1, shake: 0, shakeX: 0, shakeY: 0,
    playerMode: 'land', playerDeadUntil: 0, nearestNpc: null, activeBoss: null, sailTarget: null,
    props: {}, npcs: [], enemies: [], projectiles: [], telegraphs: [], pickups: [], particles: [],
    fx: [], floatTexts: [], delayed: [], pendingSpawns: [],
    input: { keys: new Set(), joyX: 0, joyY: 0, touch: false, mouse: { sx: 0, sy: 0, active: false, down: false }, basicHeld: false },
    bossCastFx: 0,
  };

  game.ctx = canvas.getContext('2d');
  game.notify = (text, type) => hooks.notify?.(text, type);

  // -------------------------------------------------------------------------
  // Save / new / continue
  // -------------------------------------------------------------------------
  game.hasSave = () => Boolean(readSave());
  game.getSaveSummary = () => {
    const s = readSave();
    if (!s || !s.player) return null;
    return {
      name: s.player.name, level: s.player.level, faction: s.player.faction, beli: s.player.beli,
      island: ISLANDS[s.currentIsland]?.name || 'Pirate Starter', discovered: (s.discovered || []).length,
    };
  };

  game.startNew = ({ name, faction }) => {
    const cleanName = (name || 'Captain').trim().slice(0, 16) || 'Captain';
    const player = makePlayer(cleanName, faction === 'marine' ? 'marine' : 'piracy');
    const state = {
      version: 2, player, currentIsland: 'starter', discovered: ['starter'],
      activeQuest: null, completedQuests: [], fruitStock: [], fruitStockAt: now(),
      firstBossKills: [], bossDeadAt: {}, playTime: 0, victoryShown: false,
    };
    game.state = state;
    game.menu = false;
    game.paused = false;
    game.playerMode = 'land';
    game.playerDeadUntil = 0;
    game.bossCastFx = 0;
    state.fruitStock = pickStock(game, true);
    game.safeUntil = game.time + 6;
    const isl = ISLANDS.starter;
    loadIsland(game, 'starter', { pos: dockPoint(isl) });
    snapCamera(game);
    game.save();
  };

  game.continueSaved = () => {
    const snap = readSave();
    if (!snap || !snap.player) return false;
    const base = makePlayer(snap.player.name || 'Captain', snap.player.faction);
    const player = {
      ...base, ...snap.player,
      stats: { ...base.stats, ...(snap.player.stats || {}) },
      cooldowns: { combat: [0, 0, 0, 0], sword: [0, 0, 0, 0], fruit: [0, 0, 0, 0] },
      basicReadyAt: 0, invulnUntil: 0, aiming: false, walk: 0,
      swordOwned: Array.isArray(snap.player.swordOwned) && snap.player.swordOwned.length ? snap.player.swordOwned : ['cutlass'],
      boatsOwned: Array.isArray(snap.player.boatsOwned) && snap.player.boatsOwned.length ? snap.player.boatsOwned : ['dinghy'],
      fruitsOwned: Array.isArray(snap.player.fruitsOwned) ? snap.player.fruitsOwned : [],
    };
    player.level = clamp(player.level || 1, 1, MAX_LEVEL);
    player.hp = clamp(player.hp ?? maxHpOf(player), 1, maxHpOf(player));
    player.energy = clamp(player.energy ?? maxEnergyOf(player), 0, maxEnergyOf(player));
    if (!SWORDS[player.sword] || !player.swordOwned.includes(player.sword)) player.sword = 'cutlass';
    if (player.fruit && !FRUITS[player.fruit]) player.fruit = null;
    if (!BOATS[player.boat] || !player.boatsOwned.includes(player.boat)) player.boat = 'dinghy';
    const state = {
      version: 2, player,
      currentIsland: ISLANDS[snap.currentIsland] ? snap.currentIsland : 'starter',
      discovered: Array.isArray(snap.discovered) && snap.discovered.length ? snap.discovered.filter((id) => ISLANDS[id]) : ['starter'],
      activeQuest: snap.activeQuest && ISLANDS[snap.activeQuest.islandId] && QUESTS[snap.activeQuest.islandId]?.[snap.activeQuest.index] ? snap.activeQuest : null,
      completedQuests: Array.isArray(snap.completedQuests) ? snap.completedQuests : [],
      fruitStock: Array.isArray(snap.fruitStock) && snap.fruitStock.length ? snap.fruitStock.filter((id) => FRUITS[id]) : [],
      fruitStockAt: snap.fruitStockAt || now(),
      firstBossKills: Array.isArray(snap.firstBossKills) ? snap.firstBossKills : [],
      bossDeadAt: {}, playTime: snap.playTime || 0, victoryShown: Boolean(snap.victoryShown),
    };
    if (!state.discovered.includes(state.currentIsland)) state.discovered.push(state.currentIsland);
    if (state.fruitStock.length < 3 || now() - state.fruitStockAt > 180000) {
      state.fruitStock = pickStock(game, true);
      state.fruitStockAt = now();
    }
    game.state = state;
    game.menu = false;
    game.paused = false;
    game.playerMode = 'land';
    game.playerDeadUntil = 0;
    game.safeUntil = game.time + 6;
    loadIsland(game, state.currentIsland, { pos: dockPoint(ISLANDS[state.currentIsland]) });
    snapCamera(game);
    return true;
  };

  game.save = () => {
    if (!game.state) return;
    try {
      const s = game.state;
      const { bossDeadAt, ...rest } = s;
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...rest, savedAt: now() }));
    } catch { /* storage can fail in private mode; play continues */ }
  };

  game.resetSave = () => {
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    game.state = null;
    game.menu = true;
    game.paused = false;
    clearWorld(game);
  };

  game.toTitle = () => {
    game.save();
    game.state = null;
    game.menu = true;
    game.paused = false;
    clearWorld(game);
  };

  // -------------------------------------------------------------------------
  // Resize + rendering
  // -------------------------------------------------------------------------
  game.resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    game.view = { w, h, dpr };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    game.baseZoom = clamp(Math.min(w / 1250, h / 770), 0.6, 1.12);
  };

  game.render = () => {
    renderWorld(game.ctx, game, game.view.w, game.view.h, game.view.dpr);
  };

  game.setPaused = (v) => { game.paused = Boolean(v); };

  // -------------------------------------------------------------------------
  // Mouse + keyboard for movement (UI handles action keys and modals)
  // -------------------------------------------------------------------------
  const onPointerMove = (ev) => {
    if (ev.pointerType === 'touch') return;
    const r = canvas.getBoundingClientRect();
    game.input.mouse.sx = ev.clientX - r.left;
    game.input.mouse.sy = ev.clientY - r.top;
    game.input.mouse.active = true;
  };
  const onPointerDown = (ev) => {
    if (ev.pointerType === 'touch') { game.input.touch = true; return; }
    if (ev.button !== 0) return;
    game.input.mouse.down = true;
    onPointerMove(ev);
    if (hooks.isBlocked?.()) return;
    if (game.state && !game.paused) game.useBasic();
  };
  const onPointerUp = () => { game.input.mouse.down = false; game.input.touch = false; };
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    if (hooks.isBlocked?.()) return;
    const k = e.key.toLowerCase();
    if (MOVE_KEYS.has(k)) {
      game.input.keys.add(k);
      if (k.startsWith('arrow') || k === ' ') e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    game.input.keys.delete(k);
    if (k === 'shift') game.input.keys.delete('shift');
  });
  window.addEventListener('blur', () => {
    game.input.keys.clear();
    game.input.mouse.down = false;
    game.input.basicHeld = false;
    game.input.joyX = 0;
    game.input.joyY = 0;
  });

  // -------------------------------------------------------------------------
  // Animation loop
  // -------------------------------------------------------------------------
  let lastTs = performance.now();
  game.raf = 0;
  game.loop = (ts) => {
    game.raf = requestAnimationFrame(game.loop);
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    if (!game.paused) game.update(dt);
    game.render();
    hooks.onFrame?.(dt);
  };

  buildAllProps(game);
  game.resize();
  window.addEventListener('resize', game.resize);

  attachGameMethods(game);
  game.start = () => {
    lastTs = performance.now();
    requestAnimationFrame(game.loop);
  };
  return game;
}

// ===========================================================================
// State helpers
// ===========================================================================
function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !data.player) return null;
    return data;
  } catch { return null; }
}

function makePlayer(name, faction) {
  return {
    name, faction, level: 1, xp: 0, hp: 120, energy: 100, beli: 300, statPoints: 0,
    stats: { melee: 0, defense: 0, sword: 0, fruit: 0 },
    style: 'combat', sword: 'cutlass', swordOwned: ['cutlass'], fruit: null, fruitsOwned: [],
    boat: 'dinghy', boatsOwned: ['dinghy'],
    cooldowns: { combat: [0, 0, 0, 0], sword: [0, 0, 0, 0], fruit: [0, 0, 0, 0] },
    basicReadyAt: 0, invulnUntil: 0, lastCombatAt: -99, aiming: false,
    dir: 0, x: 0, y: 0, walk: 0, cannonReadyAt: 0,
  };
}

function clearWorld(game) {
  game.npcs = []; game.enemies = []; game.projectiles = []; game.telegraphs = []; game.pickups = [];
  game.particles = []; game.fx = []; game.floatTexts = []; game.delayed = []; game.pendingSpawns = [];
  game.nearestNpc = null; game.activeBoss = null; game.sailTarget = null; game.playerMode = 'land';
}

// ===========================================================================
// Fruit stock
// ===========================================================================
const FRUIT_WEIGHTS = { Uncommon: 42, Rare: 34, Legendary: 18, Mythical: 6 };

function weightOfFruit(id) { return FRUIT_WEIGHTS[FRUITS[id].rarity] || 10; }

function weightedFruit(exclude = [], preferUnowned = false, game = null) {
  let pool = FRUIT_ORDER.filter((id) => !exclude.includes(id));
  if (preferUnowned && game?.state) {
    const fresh = pool.filter((id) => !game.state.player.fruitsOwned.includes(id));
    if (fresh.length) pool = fresh;
  }
  if (!pool.length) pool = FRUIT_ORDER.slice();
  const total = pool.reduce((s, id) => s + weightOfFruit(id), 0);
  let r = Math.random() * total;
  for (const id of pool) { r -= weightOfFruit(id); if (r <= 0) return id; }
  return pool[pool.length - 1];
}

function pickStock(game, initial = false) {
  const out = [];
  if (initial) {
    out.push('bomb');
    out.push(weightedFruit(out, true, game));
    out.push(weightedFruit(out, true, game));
    return out;
  }
  while (out.length < 3) out.push(weightedFruit(out, true, game));
  return out;
}

export function rollFruitStock(game, free = true) {
  if (!game.state) return;
  game.state.fruitStock = pickStock(game, false);
  game.state.fruitStockAt = now();
}

// ===========================================================================
// Island layout, props, and spawning
// ===========================================================================
export function npcLayout(isl) {
  const list = [];
  if (isl.giver) list.push({ role: 'quest', dx: -0.46 * isl.rx, dy: -0.33 * isl.ry });
  const shops = isl.shops || [];
  list.push({ role: 'healer', dx: -0.05 * isl.rx, dy: -0.48 * isl.ry });
  const spots = [[0.25, -0.40], [0.52, -0.28], [0.60, 0.02]];
  shops.forEach((role, i) => {
    const [px, py] = spots[i % spots.length];
    list.push({ role, dx: px * isl.rx, dy: py * isl.ry });
  });
  return list;
}

const NPC_NAMES = { healer: 'Island Healer', fruit: 'Fruit Dealer', sword: 'Sword Dealer', boat: 'Boat Dealer' };

function buildPropsForIsland(isl) {
  const rng = seededRng(hashStr(isl.id) * 7 + 113);
  const anchors = [];
  for (const slot of npcLayout(isl)) anchors.push({ x: isl.x + slot.dx, y: isl.y + slot.dy + 8, r: 100 });
  for (const b of isl.bosses || []) { const s = bossSlot(isl, BOSSES[b].slot); anchors.push({ x: s.x, y: s.y, r: 95 }); }
  anchors.push({ x: isl.x, y: isl.y + isl.ry * 0.55, r: 75 });
  anchors.push({ x: isl.x, y: isl.y + isl.ry - 20, r: 65 });
  anchors.push({ x: isl.x, y: isl.y + 10, r: 42 });

  const plan = {
    starter: [['palm', 8], ['bush', 4], ['rock', 2], ['building', 3]],
    jungle: [['palm', 11], ['bush', 5], ['rock', 3], ['building', 1]],
    village: [['oak', 5], ['bush', 4], ['building', 5], ['rock', 2]],
    desert: [['cactus', 8], ['rock', 5], ['pillar', 2], ['bush', 2]],
    snow: [['pine', 11], ['rock', 4], ['bush', 2]],
    marine: [['tower', 2], ['pillar', 5], ['rock', 3], ['bush', 2]],
    sky: [['cloud', 7], ['pillar', 4], ['crystal', 3], ['bush', 2]],
    prison: [['tower', 4], ['rock', 5], ['pillar', 3]],
    colosseum: [['pillar', 7], ['bush', 4], ['rock', 2]],
    town: [['building', 6], ['oak', 4], ['bush', 4], ['fountain', 1]],
    magma: [['dead', 7], ['rock', 6], ['crystal', 3]],
    underwater: [['coral', 11], ['crystal', 4], ['rock', 4]],
    upper: [['cloud', 7], ['pillar', 5], ['crystal', 3], ['oak', 2]],
    fountain: [['building', 6], ['oak', 4], ['fountain', 2], ['bush', 3]],
  }[isl.theme] || [['oak', 6], ['bush', 4], ['rock', 3]];

  const props = [];
  let variant = 0;
  for (const [kind, count] of plan) {
    for (let i = 0; i < count; i++) {
      let placed = false;
      for (let tries = 0; tries < 26 && !placed; tries++) {
        const a = rng() * TAU;
        const nr = 0.46 + rng() * 0.40;
        const dyFactor = kind === 'fountain' ? 0.30 : nr;
        const px = isl.x + Math.cos(a) * nr * isl.rx * 0.86;
        const py = isl.y + Math.sin(a) * dyFactor * isl.ry * 0.84;
        if (anchors.some((an) => dist(px, py, an.x, an.y) < an.r)) continue;
        if (props.some((q) => dist(px, py, q.x, q.y) < 58)) continue;
        props.push({
          kind, x: px, y: py, s: 0.82 + rng() * 0.36 + (kind === 'building' || kind === 'tower' || kind === 'fountain' || kind === 'pillar' ? 0.2 : 0),
          seed: Math.floor(rng() * 10000), variant: variant++,
        });
        placed = true;
      }
    }
  }
  // Sort by y so lower props overlap upper ones naturally
  props.sort((a, b) => a.y - b.y);
  return props;
}

function buildAllProps(game) {
  for (const id of ISLAND_ORDER) game.props[id] = buildPropsForIsland(ISLANDS[id]);
}

export function loadIsland(game, islandId, opts = {}) {
  const isl = ISLANDS[islandId];
  if (!isl) return;
  const s = game.state;
  s.currentIsland = islandId;
  if (!s.discovered.includes(islandId)) s.discovered.push(islandId);
  game.enemies = []; game.projectiles = []; game.telegraphs = []; game.pickups = [];
  game.particles = []; game.fx = []; game.floatTexts = []; game.delayed = []; game.pendingSpawns = [];
  game.activeBoss = null; game.nearestNpc = null; game.sailTarget = null;
  if (opts.mode) game.playerMode = opts.mode;

  // NPCs
  game.npcs = npcLayout(isl).map((slot, i) => {
    const role = slot.role;
    const name = role === 'quest' ? isl.giver.name : (NPC_NAMES[role] || 'Villager');
    const title = role === 'quest' ? isl.giver.title : { healer: 'Restores HP and energy for free', fruit: 'Sells mystery fruit powers', sword: 'Sells blades for every level', boat: 'Sells faster ships' }[role];
    return {
      id: `${isl.id}_${role}_${i}`, role, name, title, islandId, x: isl.x + slot.dx, y: isl.y + slot.dy * 0.94,
      seed: (i + 1) * 37 + islandId.length * 11, marker: '', markerColor: '#fff',
    };
  });

  // Player position
  const pos = opts.pos || dockPoint(isl);
  const p = s.player;
  p.x = pos.x; p.y = pos.y; p.dir = -Math.PI / 2;
  game.playerDeadUntil = 0;

  // Normal enemies
  for (const grp of isl.enemies) {
    for (let i = 0; i < grp.count; i++) spawnEnemy(game, isl, grp.id);
  }
  // Give the arriving captain some room: keep normal enemies away from the dock.
  for (const e of game.enemies) {
    if (e.isBoss) continue;
    let tries = 0;
    while (dist(e.x, e.y, p.x, p.y) < 190 && tries < 16) {
      const pt = randomIslandPoint(isl);
      e.x = pt.x; e.y = pt.y; e.homeX = pt.x; e.homeY = pt.y; tries++;
    }
  }
  // Bosses
  spawnBosses(game, true);
  refreshNpcMarkers(game);
  snapCamera(game);
  if (opts.announce) game.notify(`Arrived at ${isl.name} · ${islandRangeText(isl)}`, 'island');
}

function snapCamera(game) {
  const p = game.state.player;
  game.camera.x = p.x; game.camera.y = p.y;
  game.camera.zoom = game.baseZoom * (game.playerMode === 'sail' ? 0.86 : 1);
  game.shake = 0; game.shakeX = 0; game.shakeY = 0;
}

function refreshNpcMarkers(game) {
  if (!game.state) return;
  for (const npc of game.npcs) {
    if (npc.role === 'quest') {
      const qs = game.questStateFor(npc.islandId);
      if (qs.mode === 'active') {
        npc.marker = qs.active.ready ? '?' : '…';
        npc.markerColor = qs.active.ready ? '#8ff5b5' : '#ffd166';
      } else if (qs.mode === 'offer') {
        npc.marker = '!'; npc.markerColor = qs.next.locked ? '#9db0c1' : '#ffd166';
      } else if (qs.mode === 'busy') {
        npc.marker = '…'; npc.markerColor = '#9db0c1';
      } else if (qs.mode === 'done') {
        npc.marker = '✓'; npc.markerColor = '#8ff5b5';
      }
    } else if (npc.role === 'healer') { npc.marker = '+'; npc.markerColor = '#8ff5b5'; }
    else if (npc.role === 'fruit') { npc.marker = '✦'; npc.markerColor = '#ffad86'; }
    else if (npc.role === 'sword') { npc.marker = '⚔'; npc.markerColor = '#d5e2f2'; }
    else if (npc.role === 'boat') { npc.marker = '⛵'; npc.markerColor = '#8bd8ff'; }
  }
}

function randomIslandPoint(isl, rng = Math.random, minN = 0.42, maxN = 0.80) {
  const a = rng() * TAU;
  const nr = minN + rng() * (maxN - minN);
  return { x: isl.x + Math.cos(a) * nr * isl.rx * 0.86, y: isl.y + Math.sin(a) * nr * isl.ry * 0.82 };
}

function spawnEnemy(game, isl, enemyId, at = null) {
  const def = ENEMIES[enemyId];
  if (!def) return null;
  const pt = at || randomIslandPoint(isl);
  const hp = Math.round(32 + def.level * 6.5);
  const e = {
    id: uid('e'), enemyId, islandId: isl.id, name: def.name, level: def.level, kind: def.kind,
    color: def.color, accent: def.accent, scale: def.scale || 1, radius: def.radius || 18,
    x: pt.x, y: pt.y, homeX: pt.x, homeY: pt.y, dir: rand(TAU), walkPhase: rand(TAU),
    hp, maxHp: hp, dmg: 5 + def.level * 0.35, speed: def.speed || 100,
    aggroRange: def.aggro || 300, attackRange: def.ranged ? 290 : (def.radius || 18) + 44,
    ranged: Boolean(def.ranged), isBoss: false, aggro: false, state: 'idle', stateUntil: 0,
    attackReadyAt: 0, windupUntil: 0, windupKind: null, spawnedAt: game.time, seed: rand(100),
    slowUntil: 0, frozenUntil: 0, burnUntil: 0, nextBurnAt: 0, lastHitAt: -99,
  };
  game.enemies.push(e);
  return e;
}

function spawnBosses(game, initial = false) {
  const s = game.state;
  if (!s) return;
  const isl = ISLANDS[s.currentIsland];
  if (!isl) return;
  for (const bossId of isl.bosses || []) {
    const def = BOSSES[bossId];
    if (!def) continue;
    if (s.player.level < def.unlock) continue;
    if (game.enemies.some((e) => e.isBoss && e.bossId === bossId && e.hp > 0)) continue;
    const deadAt = s.bossDeadAt[bossId] || 0;
    if (game.time < deadAt) continue;
    const slot = bossSlot(isl, def.slot);
    const hp = Math.round((380 + def.level * 38) * (def.hp || 1));
    const e = {
      id: uid('boss'), bossId, islandId: isl.id, name: def.name, level: def.level, kind: def.kind,
      color: def.color, accent: def.accent, scale: def.scale || 1.6, radius: def.radius || 30,
      x: slot.x, y: slot.y, homeX: slot.x, homeY: slot.y, dir: Math.PI / 2, walkPhase: 0,
      hp, maxHp: hp, dmg: 10 + def.level * 0.45, speed: def.speed || 126,
      aggroRange: BOSS_AGGRO, attackRange: 100, ranged: true, isBoss: true, aggro: false,
      state: 'idle', stateUntil: 0, attackReadyAt: 0, basicReadyAt: 0, windupUntil: 0,
      patterns: (def.patterns || ['slam', 'fan']).slice(), patternIdx: 0, patternReadyAt: 0,
      spawnedAt: game.time, seed: rand(100), slowUntil: 0, frozenUntil: 0, burnUntil: 0, nextBurnAt: 0,
      lastHitAt: -99, charge: null, homeIsl: isl,
    };
    game.enemies.push(e);
    if (!initial && !game.enemies.some((x) => x.isBoss && x.aggro)) {
      addFloatText(game, slot.x, slot.y - 90, `${def.name} appeared!`, '#ffb3a3', 18, 1.8);
    }
  }
}

