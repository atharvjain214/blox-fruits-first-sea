// ===========================================================================
// 3D renderer, part 4: dynamic views (players, NPCs, enemies, pickups, FX,
// projectiles, particles), the 2D name/health overlay, and the render loop.
// ===========================================================================
import { FRUITS, SWORDS } from './data.js';

const PLAYER_KEY = '@player';
let menuBoat = null;

// ------------------------------ View registry ------------------------------
function dynGet(obj, kind, make) {
  let e = R.dyn.get(obj);
  if (!e || e.kind !== kind) {
    if (e) removeDyn(obj);
    e = make();
    e.kind = kind; e.seen = R.frame;
    if (e.group) R.scene.add(e.group);
    R.dyn.set(obj, e);
  }
  e.seen = R.frame;
  if (e.group) e.group.visible = true;
  return e;
}

function removeDyn(key) {
  const e = R.dyn.get(key);
  if (!e) return;
  if (e.group) R.scene.remove(e.group);
  if (e.own) for (const m of e.own) { try { m.dispose(); } catch { /* ignore */ } }
  R.dyn.delete(key);
}

function oMat(e, color, opacity, add = true) {
  const m = new THREE.MeshBasicMaterial({ color: THREE_COLOR(color), transparent: true, opacity, depthWrite: false });
  if (add) m.blending = THREE.AdditiveBlending;
  e.own.push(m);
  return m;
}

// ------------------------------ Player -------------------------------------
function buildPlayerView(game) {
  const p = game.state.player;
  const marine = p.faction === 'marine';
  const sword = SWORDS[p.sword] || SWORDS.cutlass;
  const fruit = p.fruit ? FRUITS[p.fruit] : null;
  const sail = game.playerMode === 'sail';
  const body = marine ? '#eef3fa' : '#d64545';
  const accent = marine ? '#2f5fa3' : '#ffd166';
  const spec = {
    body, accent, pants: marine ? '#2f4d7d' : '#3a3442', shoes: '#241d22',
    hair: marine ? '#4a3426' : '#3b2a23', skin: '#f2bd93', hat: marine ? 'marine' : 'tricorn',
    weapon: p.style === 'sword' ? 'sword' : null, swordColor: sword.color,
    orbColor: p.style === 'fruit' && fruit ? fruit.color : null,
  };
  const model = makeHumanoid(spec);
  model.baseScale = sail ? 0.86 : 1.1;
  const group = new THREE.Group();
  group.add(model.root);
  const e = { group, model, boat: null, aura: null, own: [] };

  if (sail) {
    e.boat = makeBoat(marine ? '#3f6fb5' : '#d64545', accent);
    e.boat.scale.setScalar(1 + Math.max(0, ['dinghy', 'sloop', 'brig', 'galleon'].indexOf(p.boat)) * 0.07);
    group.add(e.boat);
    model.root.position.set(0, 15, -12);
  }
  if (fruit) {
    const mat = new THREE.MeshBasicMaterial({ color: THREE_COLOR(fruit.color), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    e.own.push(mat);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 40, 1, 0, Math.PI * 1.15), mat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.8; ring.scale.set(34, 34, 1);
    e.aura = ring; group.add(ring);
  }
  return e;
}

function syncPlayer(game, t) {
  const p = game.state.player;
  const sig = `${p.faction}|${p.style}|${p.sword}|${p.fruit}|${game.playerMode}`;
  const existing = R.dyn.get(PLAYER_KEY);
  if (existing && existing.sig !== sig) removeDyn(PLAYER_KEY);
  const e = dynGet(PLAYER_KEY, 'player', () => {
    const v = buildPlayerView(game);
    v.sig = sig;
    return v;
  });
  e.sig = sig;
  const sail = game.playerMode === 'sail';
  if (sail) {
    e.group.position.set(p.x, 2 + Math.sin(t * 2.2) * 2.4, p.y);
    e.group.rotation.set(Math.sin(t * 1.8) * 0.03, Math.PI / 2 - (p.dir || 0), 0);
    e.model.root.position.set(0, 15, -12);
    poseActor(e.model, 0, 0, 0, 0, t, 1, false, 0);
  } else {
    e.group.position.set(p.x, GY, p.y);
    e.group.rotation.set(0, Math.PI / 2 - (p.dir || 0), 0);
    e.model.root.position.set(0, 0, 0);
    poseActor(e.model, 0, 0, 0, p.walk || 0, t, 1, false, 0);
    if (e.aura) e.aura.rotation.z = t * 1.4;
  }
  if (e.aura) e.aura.visible = !sail && p.style === 'fruit';
}

// ------------------------------ NPCs ---------------------------------------
function syncNpcs(game, t) {
  for (const npc of game.npcs) {
    const e = dynGet(npc, 'npc', () => {
      const model = makeHumanoid(npcSpec(npc));
      model.baseScale = 1.05;
      const group = new THREE.Group();
      group.position.set(npc.x, GY, npc.y);
      group.add(model.root);
      if (npc.role !== 'quest') {
        const stall = makeStall(NPC_COLORS3D[npc.role] || '#ffcf5c');
        stall.position.set(0, 0, -30);
        group.add(stall);
      }
      return { group, model };
    });
    const m = e.model;
    m.root.position.set(0, 0, 0);
    m.root.rotation.y = Math.sin(t * 1.3 + npc.seed) * 0.12;
    m.armL.rotation.x = m.armRestL + Math.sin(t * 2 + npc.seed) * 0.1;
    m.armR.rotation.x = m.armRestR + Math.sin(t * 2 + npc.seed + 1.4) * 0.14;
    m.rig.position.y = Math.sin(t * 2 + npc.seed) * 1.1;
  }
}

// ------------------------------ Enemies ------------------------------------
function syncEnemies(game, t) {
  for (const en of game.enemies) {
    if (en.dead || en.hp <= 0) { removeDyn(en); continue; }
    const e = dynGet(en, 'enemy', () => {
      const model = buildEnemyModel(en);
      model.baseScale *= en.scale || 1;
      model.root.userData.enemy = true;
      return { group: model.root, model };
    });
    const m = e.model;
    const pop = clamp((t - (en.spawnedAt ?? -10)) * 5, 0.05, 1);
    const cast = en.state === 'windup' || en.state === 'cast';
    poseActor(m, en.x, en.y, en.dir, en.walkPhase || 0, t, pop, cast);
  }
}

// ------------------------------ Pickups ------------------------------------
function syncPickups(game, t) {
  for (const pk of game.pickups) {
    const e = dynGet(pk, 'pickup', () => {
      const group = new THREE.Group();
      const own = [];
      const v = { group, own, fruit: null };
      if (pk.type === 'fruit') {
        const fr = FRUITS[pk.fruitId] || FRUITS.bomb;
        v.fruit = fr;
        sp(group, 19, fr.color, 0, 0, 0, { mat: lam(fr.color, { emissive: fr.color, ei: 0.65 }) });
        sp(group, 26, fr.color, 0, 0, 0, { mat: bas(fr.color, { opacity: 0.22, add: true }) });
        bx(group, 9, 4, 5, '#4bb86a', 5, 20, 0, { rz: -0.5 });
        cy(group, 2, 8, '#6b4526', 0, 20, 0);
        bx(group, 26, 3, 26, fr.color2, 0, -6, 0);
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(26, 10, 130, 16, 1, true), oMat(v, '#ffffff', 0.16));
        beam.position.y = 60; group.add(beam);
        const halo = sp(group, 48, fr.color, 0, 0, 0, { mat: oMat(v, fr.color, 0.25) });
        v.halo = halo;
      } else if (pk.type === 'heal') {
        sp(group, 12, '#58d68d', 0, 0, 0, { mat: lam('#58d68d', { emissive: '#58d68d', ei: 0.6 }) });
        bx(group, 4.5, 14, 14, '#ffffff', 0, 0, 0, { mat: bas('#ffffff') });
        bx(group, 14, 4.5, 14, '#ffffff', 0, 0, 0, { mat: bas('#ffffff') });
      } else {
        cy(group, 11, 3.5, '#ffd166', 0, 0, 0, { rx: Math.PI / 2, mat: lam('#ffd166', { emissive: '#ffb347', ei: 0.7 }) });
        sp(group, 15, '#ffd166', 0, 0, 0, { mat: bas('#ffd166', { opacity: 0.25, add: true }) });
      }
      return v;
    });
    const bob = Math.sin(t * 3 + (pk.seed || 0)) * 5;
    const y = pk.type === 'fruit' ? 44 + bob : 28 + bob;
    e.group.position.set(pk.x, GY + y, pk.y);
    e.group.rotation.y = t * 1.6;
    e.group.visible = pk.life > 2 || Math.sin(pk.life * 12) > -0.2;
  }
}

// ------------------------------ Telegraphs ---------------------------------
function syncTelegraphs(game, t) {
  for (const tg of game.telegraphs) {
    if (tg.done || tg.cancelled) { removeDyn(tg); continue; }
    const p = clamp(1 - (tg.until - t) / Math.max(0.05, tg.until - tg.start), 0, 1);
    const color = tg.color || '#ff6a55';
    const e = dynGet(tg, 'tele', () => {
      const own = [];
      const v = { own };
      if (tg.shape === 'line') {
        const group = new THREE.Group();
        const len = tg.length, w = tg.width;
        bx(group, len, 0.8, w, color, len / 2, 0, 0, { mat: oMat(v, color, 0.2, false) });
        const prog = bx(group, 1, 0.9, w, color, 0.5, 0.3, 0, { mat: oMat(v, color, 0.42, false) });
        bx(group, len, 1, 3, color, len / 2, 0.6, w / 2, { mat: oMat(v, color, 0.85, false) });
        bx(group, len, 1, 3, color, len / 2, 0.6, -w / 2, { mat: oMat(v, color, 0.85, false) });
        bx(group, 3, 1, w, color, len, 0.6, 0, { mat: oMat(v, color, 0.85, false) });
        v.group = group; v.prog = prog;
        return v;
      }
      const group = new THREE.Group();
      const r = tg.radius;
      const fill = disc(group, r, r, 0, oMat(v, color, 0.18, false));
      const prog = disc(group, 1, 1, 0.25, oMat(v, color, 0.34, false));
      const edge = new THREE.Mesh(GEO.ring, oMat(v, color, 0.9, false));
      edge.rotation.x = -Math.PI / 2; edge.position.y = 0.5; edge.scale.set(r, r, 1);
      group.add(edge);
      v.group = group; v.prog = prog; v.radius = r; v.fill = fill;
      return v;
    });
    e.group.position.set(tg.x, GY + 1.1, tg.y);
    if (tg.shape === 'line') {
      e.group.rotation.y = -(tg.angle || 0);
      e.prog.scale.x = Math.max(0.01, tg.length * p);
      e.prog.position.x = (tg.length * p) / 2;
    } else {
      const k = 0.2 + 0.8 * p;
      e.prog.scale.set(e.radius * k, e.radius * k, 1);
      if (e.fill) e.fill.material.opacity = 0.14 + 0.08 * Math.sin(t * 14);
    }
  }
}

// ------------------------------ FX -----------------------------------------
function syncFx(game, t) {
  for (const fx of game.fx) {
    if (!fx.kind) continue;
    const ratio = clamp(fx.life / fx.maxLife, 0, 1);
    const color = fx.color || '#ffffff';
    const e = dynGet(fx, 'fx', () => {
      const own = [];
      const v = { own };
      if (fx.kind === 'ring') {
        const group = new THREE.Group();
        const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), oMat(v, color, 0.9));
        m.rotation.x = -Math.PI / 2;
        group.add(m);
        v.group = group; v.mesh = m;
      } else if (fx.kind === 'slash') {
        const group = new THREE.Group();
        const geo = new THREE.RingGeometry(0.62, 1, 22, 1, -fx.arc / 2, fx.arc);
        const m = new THREE.Mesh(geo, oMat(v, color, ratio));
        m.rotation.x = -Math.PI / 2; m.scale.set(fx.r, fx.r, 1);
        group.add(m);
        const core = new THREE.Mesh(new THREE.RingGeometry(0.86, 0.98, 22, 1, -fx.arc / 2 + 0.08, fx.arc - 0.16), oMat(v, '#ffffff', ratio * 0.9));
        core.rotation.x = -Math.PI / 2; core.position.y = 1; core.scale.set(fx.r, fx.r, 1);
        group.add(core);
        group.rotation.y = -(fx.angle || 0);
        v.group = group; v.main = m; v.core = core;
      } else if (fx.kind === 'beam') {
        const group = new THREE.Group();
        bx(group, fx.length, 1.4, fx.width, color, fx.length / 2, 0, 0, { mat: oMat(v, color, ratio * 0.55) });
        bx(group, fx.length * 0.86, 1.8, fx.width * 0.42, '#ffffff', fx.length * 0.45, 0.6, 0, { mat: oMat(v, '#ffffff', ratio * 0.95) });
        sp(group, fx.width * 0.6, color, 8, 0, 0, { mat: oMat(v, color, ratio * 0.85) });
        group.rotation.y = -(fx.angle || 0);
        v.group = group;
      } else if (fx.kind === 'lightning') {
        const group = new THREE.Group();
        const pts = fx.points || [];
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
          const dx = x1 - x0, dz = y1 - y0, len = Math.hypot(dx, dz) + 2;
          const seg = new THREE.Group();
          seg.position.set((x0 + x1) / 2, GY + 30, (y0 + y1) / 2);
          seg.rotation.y = -Math.atan2(dz, dx);
          bx(seg, len, fx.width || 6, fx.width || 6, color, 0, 0, 0, { mat: oMat(v, color, ratio) });
          bx(seg, len, (fx.width || 6) * 0.45, (fx.width || 6) * 0.45, '#ffffff', 0, 0, 0, { mat: oMat(v, '#ffffff', ratio) });
          group.add(seg);
        }
        v.group = group;
      } else {
        const group = new THREE.Group();
        sp(group, fx.size || 6, color, 0, GY + 24, 0, { mat: oMat(v, color, ratio) });
        group.position.set(fx.x, 0, fx.y);
        v.group = group;
      }
      return v;
    });
    if (fx.kind === 'ring') {
      const p = 1 - ratio, r = lerp(fx.r0, fx.r1, p);
      e.group.position.set(fx.x, GY + 1.6, fx.y);
      e.mesh.scale.set(r, r, 1);
      e.mesh.material.opacity = ratio * 0.9;
    } else if (fx.kind === 'slash') {
      e.group.position.set(fx.x, GY + 30, fx.y);
      const k = 0.86 + 0.16 * ratio;
      e.main.scale.set(fx.r * k, fx.r * k, 1);
      e.main.material.opacity = ratio;
      e.core.scale.set(fx.r * k, fx.r * k, 1);
      e.core.material.opacity = ratio * 0.9;
    } else if (fx.kind === 'beam') {
      e.group.position.set(fx.x, GY + 32, fx.y);
      for (const m of e.own) m.opacity = ratio * (m === e.own[1] ? 0.95 : (m === e.own[0] ? 0.55 : 0.85));
    } else if (fx.kind === 'lightning') {
      for (const m of e.own) m.opacity = ratio;
    }
  }
}

// ------------------------------ Projectiles --------------------------------
function syncProjectiles(game, t) {
  for (const pr of game.projectiles) {
    if (pr.dead) { removeDyn(pr); continue; }
    const color = pr.color || '#ffffff';
    const r = pr.radius || 16;
    const e = dynGet(pr, 'proj', () => {
      const own = [];
      const root = new THREE.Group();
      const body = new THREE.Group();
      root.add(body);
      if (pr.shape === 'shard') {
        const m = new THREE.Mesh(GEO.octa, lam(color, { emissive: color, ei: 0.8, flat: true }));
        m.scale.set(r * 1.6, r * 0.8, r * 0.8); body.add(m);
      } else if (pr.shape === 'fist') {
        bx(body, r * 2, r * 1.5, r * 1.6, color, 0, 0, 0, { mat: lam(color, { emissive: color, ei: 0.55 }) });
        bx(body, r * 0.9, r * 0.5, r * 1.2, '#ffffff', 0, r * 0.45, 0, { mat: bas('#ffffff', { opacity: 0.5 }) });
      } else if (pr.shape === 'wave') {
        const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.3, 8, 22, Math.PI * 1.1), lam(color, { emissive: color, ei: 0.7 }));
        m.rotation.set(0, Math.PI / 2, Math.PI * 0.45); m.scale.set(r, r, r * 1.4); body.add(m);
      } else if (pr.shape === 'cannon') {
        sp(body, r, '#232c38', 0, 0, 0);
        sp(body, r * 0.4, '#ffffff', -r * 0.3, r * 0.3, 0, { mat: bas('#ffffff', { opacity: 0.35 }) });
      } else {
        sp(body, r, color, 0, 0, 0, { mat: lam(color, { emissive: color, ei: 0.75 }) });
        sp(body, r * 1.9, color, 0, 0, 0, { mat: bas(color, { opacity: 0.3, add: true }) });
        if (!pr.friendly) {
          const halo = new THREE.Mesh(GEO.ring, oMat({ own }, '#ffffff', 0.55, false));
          halo.rotation.x = -Math.PI / 2; halo.scale.set(r + 5, r + 5, 1); body.add(halo);
        }
      }
      let marker = null;
      if (pr.arc) {
        marker = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 44), oMat({ own }, color, 0.45, false));
        marker.rotation.x = -Math.PI / 2;
        root.add(marker);
      }
      return { group: root, body, marker, own };
    });
    const lift = pr.arc ? Math.sin(clamp(pr.h || 0, 0, 1) * Math.PI) * 120 : 0;
    e.body.position.set(pr.x, GY + 34 + lift, pr.y);
    if (!pr.arc || !pr.shape) e.body.rotation.y = t * 5;
    if (pr.arc) {
      const ang = Math.atan2(pr.vy || 0, pr.vx || 1);
      e.body.rotation.y = -ang;
      if (e.marker) {
        e.marker.position.set((pr.tx ?? pr.x) - pr.x, 1.2, (pr.ty ?? pr.y) - pr.y);
        const mr = pr.radius || 90;
        e.marker.scale.set(mr, mr, 1);
        e.marker.material.opacity = 0.4 * (1 - (pr.h || 0));
      }
    }
  }
}

// ------------------------------ Particles ----------------------------------
function syncParticles(game) {
  for (const pt of game.particles) {
    const e = dynGet(pt, 'particle', () => {
      const m = new THREE.Mesh(GEO.box, bas(pt.color, { add: true, opacity: 0.9 }));
      m.userData.base = pt.size;
      if (pt.shape === 'square') m.scale.setScalar(pt.size); else m.scale.setScalar(pt.size * 0.9);
      const group = new THREE.Group(); group.add(m);
      return { group, mesh: m };
    });
    const a = clamp(pt.life / pt.maxLife, 0, 1);
    const s = Math.max(0.4, (pt.size || 4) * (0.35 + a * 0.8));
    e.mesh.scale.setScalar(s);
    e.group.position.set(pt.x, GY + 24 + (1 - a) * 26, pt.y);
  }
}

// ------------------------------ Menu boat ----------------------------------
function syncMenuBoat(game, t) {
  if (!menuBoat) {
    menuBoat = makeBoat('#d64545', '#ffd166');
    R.scene.add(menuBoat);
  }
  const isl = ISLANDS.starter;
  const x = isl.x + 310 + Math.sin(t * 0.22) * 75;
  const z = isl.y + 175 + Math.cos(t * 0.31) * 38;
  const dir = 0.35 + Math.sin(t * 0.3) * 0.35;
  menuBoat.visible = true;
  menuBoat.position.set(x, 2 + Math.sin(t * 2) * 2.2, z);
  menuBoat.rotation.set(Math.sin(t * 1.7) * 0.03, Math.PI / 2 - dir, 0);
  const playerEntry = R.dyn.get(PLAYER_KEY);
  if (playerEntry && playerEntry.group) playerEntry.group.visible = false;
}

// ------------------------------ Overlay (2D text layer) --------------------
function rrect(ctx2, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx2.beginPath();
  ctx2.moveTo(x + rr, y);
  ctx2.arcTo(x + w, y, x + w, y + h, rr);
  ctx2.arcTo(x + w, y + h, x, y + h, rr);
  ctx2.arcTo(x, y + h, x, y, rr);
  ctx2.arcTo(x, y, x + w, y, rr);
  ctx2.closePath();
}

function tag(ctx2, x, y, text, color = '#fff', bg = 'rgba(6,20,32,0.74)', size = 12) {
  ctx2.font = `800 ${size}px Nunito, sans-serif`;
  const w = ctx2.measureText(text).width + 16;
  ctx2.fillStyle = bg;
  rrect(ctx2, x - w / 2, y - 10, w, 20, 10); ctx2.fill();
  ctx2.fillStyle = color;
  ctx2.fillText(text, x, y + 0.5);
}

function drawOverlay(game, t) {
  const ctx2 = game.ctx;
  const W = R.view.w, H = R.view.h, dpr = R.view.dpr;
  ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx2.clearRect(0, 0, W, H);
  const s = game.state;
  if (!s) return;
  const p = s.player;
  ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';

  // NPC names + quest markers
  for (const npc of game.npcs || []) {
    const q = project3d(npc.x, GY + 128 + Math.sin(t * 3 + npc.seed) * 2, npc.y);
    if (!q || q.behind) continue;
    if (npc.marker) {
      const my = q.y - 16;
      ctx2.fillStyle = 'rgba(6,20,32,0.82)';
      ctx2.beginPath(); ctx2.arc(q.x, my, 14, 0, TAU); ctx2.fill();
      ctx2.strokeStyle = npc.markerColor || '#ffffff'; ctx2.lineWidth = 2.5; ctx2.stroke();
      ctx2.fillStyle = npc.markerColor || '#ffffff';
      ctx2.font = '900 16px Nunito, sans-serif';
      ctx2.fillText(npc.marker, q.x, my + 1);
    }
    tag(ctx2, q.x, q.y, npc.name, '#fff8e6', 'rgba(5,20,32,0.74)', 12);
  }

  // Enemy name plates + health bars
  for (const en of game.enemies || []) {
    if (en.dead || en.hp <= 0) continue;
    const sc = en.scale || 1;
    const topH = en.kind === 'gorilla' || en.kind === 'yeti' ? 142 : en.kind === 'snowman' ? 124 : 104;
    const pop = clamp((t - (en.spawnedAt ?? -10)) * 5, 0, 1);
    const q = project3d(en.x, GY + topH * sc * pop + 16, en.y);
    if (!q || q.behind) continue;
    const pct = clamp(en.hp / en.maxHp, 0, 1);
    if (en.isBoss) {
      ctx2.font = '900 13px Nunito, sans-serif';
      const title = `◆ ${en.name}  ·  Lv. ${en.level}`;
      const tw = ctx2.measureText(title).width;
      ctx2.fillStyle = 'rgba(7,18,30,0.82)';
      rrect(ctx2, q.x - tw / 2 - 10, q.y - 30, tw + 20, 21, 10); ctx2.fill();
      ctx2.fillStyle = '#ffe6a3'; ctx2.fillText(title, q.x, q.y - 19);
      const w = 128, h = 9;
      ctx2.fillStyle = 'rgba(5,15,26,0.85)'; rrect(ctx2, q.x - w / 2 - 2, q.y - 5, w + 4, h + 4, 6); ctx2.fill();
      ctx2.fillStyle = '#3a1f1f'; rrect(ctx2, q.x - w / 2, q.y - 3, w, h, 4); ctx2.fill();
      const g = ctx2.createLinearGradient(q.x - w / 2, 0, q.x + w / 2, 0);
      g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#ff5a4a');
      ctx2.fillStyle = g; rrect(ctx2, q.x - w / 2, q.y - 3, Math.max(2, w * pct), h, 4); ctx2.fill();
    } else if (en.aggro || en.hp < en.maxHp) {
      const w = 56;
      ctx2.fillStyle = 'rgba(5,15,26,0.78)'; rrect(ctx2, q.x - w / 2 - 2, q.y + 2, w + 4, 8, 4); ctx2.fill();
      ctx2.fillStyle = '#ff6b5a'; rrect(ctx2, q.x - w / 2, q.y + 4, Math.max(1.5, w * pct), 4, 2); ctx2.fill();
      tag(ctx2, q.x, q.y - 10, `${en.name} · Lv.${en.level}`, '#ffe9dd', 'rgba(5,16,28,0.72)', 10);
    }
    if (en.frozenUntil > t) {
      ctx2.fillStyle = 'rgba(150,225,255,0.85)';
      ctx2.beginPath(); ctx2.arc(q.x - (en.aggro || en.hp < en.maxHp ? 46 : 0), q.y + 6, 4, 0, TAU); ctx2.fill();
    }
    if (en.burnUntil > t) {
      ctx2.fillStyle = '#ff9a3c';
      ctx2.beginPath(); ctx2.arc(q.x + (en.aggro || en.hp < en.maxHp ? 46 : 0), q.y + 6, 4, 0, TAU); ctx2.fill();
    }
  }

  // Fruit pickup labels
  for (const pk of game.pickups || []) {
    if (pk.type !== 'fruit') continue;
    const fr = FRUITS[pk.fruitId] || FRUITS.bomb;
    const q = project3d(pk.x, GY + 104, pk.y);
    if (q && !q.behind) tag(ctx2, q.x, q.y, `${fr.name} Fruit`, fr.color, 'rgba(6,18,30,0.85)', 12);
  }

  // Player name tag
  const sail = game.playerMode === 'sail';
  const pq = project3d(p.x, GY + (sail ? 150 : 116), p.y);
  if (pq && !pq.behind) {
    if (p.aiming && !sail) {
      ctx2.strokeStyle = 'rgba(255,255,255,0.45)'; ctx2.lineWidth = 2; ctx2.setLineDash([5, 7]);
      ctx2.beginPath(); ctx2.ellipse(pq.x, pq.y + 86, 36, 12, 0, 0, TAU); ctx2.stroke(); ctx2.setLineDash([]);
    }
    tag(ctx2, pq.x, pq.y, `${p.name} · Lv. ${p.level}`, '#fff3d0', 'rgba(6,22,36,0.72)', 12);
  }

  // Floating damage / reward text
  for (const ft of game.floatTexts || []) {
    const elapsed = ft.maxLife - ft.life;
    const q = project3d(ft.x, GY + 72 + elapsed * 50, ft.y);
    if (!q || q.behind) continue;
    const alpha = clamp(ft.life / 0.3, 0, 1);
    ctx2.save();
    ctx2.globalAlpha = alpha;
    ctx2.font = `900 ${ft.size || 18}px Nunito, sans-serif`;
    ctx2.lineJoin = 'round';
    ctx2.strokeStyle = 'rgba(6,14,24,0.9)'; ctx2.lineWidth = 5;
    ctx2.strokeText(ft.text, q.x, q.y);
    ctx2.fillStyle = ft.color || '#ffffff';
    ctx2.fillText(ft.text, q.x, q.y);
    ctx2.restore();
  }
}

// ------------------------------ Main render --------------------------------
function renderFrame(game) {
  if (!R) return;
  R.frame++;
  const t = game.time || 0;
  syncCamera3d(game);
  R.oceanTime.value = t;

  // drifting clouds
  for (const c of R.clouds.children) {
    c.position.x += c.userData.speed * 0.016;
    if (c.position.x > 6400) c.position.x = -400;
  }
  // breathing foam around every island
  R.foams.forEach((f, i) => {
    const wob = 1 + Math.sin(t * 1.4 + i * 0.7) * 0.012;
    f.scale.set(f.userData.rx * wob, f.userData.ry * wob, 1);
  });
  if (R.foams.length) R.foams[0].material.opacity = 0.5 + 0.16 * Math.sin(t * 1.7);

  const state = game.state;
  const islandId = state ? state.currentIsland : 'starter';
  ensureProps3d(game, islandId);

  if (state) {
    if (menuBoat) menuBoat.visible = false;
    syncPlayer(game, t);
    syncNpcs(game, t);
    syncEnemies(game, t);
    syncPickups(game, t);
    syncTelegraphs(game, t);
    syncProjectiles(game, t);
    syncFx(game, t);
    syncParticles(game);
  } else {
    syncMenuBoat(game, t);
  }

  // Drop views for things that are gone.
  for (const key of [...R.dyn.keys()]) {
    const e = R.dyn.get(key);
    if (e && e.seen !== R.frame) removeDyn(key);
  }

  R.renderer.render(R.scene, R.camera);
  drawOverlay(game, t);
}
