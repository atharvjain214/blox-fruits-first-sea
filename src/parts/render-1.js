import { ISLANDS, ISLAND_ORDER, THEMES, SWORDS, FRUITS, BOSSES, WORLD, islandRangeText } from './data.js';
import { TAU, clamp, lerp, rr, seededRng, fmt } from './utils.js';

const OCEAN_TOP = '#125f8b';
const OCEAN_BOTTOM = '#082f4f';

// ===========================================================================
// World renderer. Called every animation frame by the engine.
// ===========================================================================
export function renderWorld(ctx, game, W, H, dpr = 1) {
  const t = game.time;
  const zoom = game.camera.zoom;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // Ocean base
  const og = ctx.createLinearGradient(0, 0, W * 0.35, H);
  og.addColorStop(0, OCEAN_TOP);
  og.addColorStop(1, OCEAN_BOTTOM);
  ctx.fillStyle = og;
  ctx.fillRect(0, 0, W, H);

  // Light shaft from the sun
  const sg = ctx.createRadialGradient(W * 0.18, -H * 0.1, 20, W * 0.18, -H * 0.1, Math.max(W, H) * 0.8);
  sg.addColorStop(0, 'rgba(160,230,255,0.20)');
  sg.addColorStop(1, 'rgba(160,230,255,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);

  // World transform
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-(game.camera.x + (game.shakeX || 0)), -(game.camera.y + (game.shakeY || 0)));

  const view = {
    x0: game.camera.x - W / 2 / zoom - 140,
    x1: game.camera.x + W / 2 / zoom + 140,
    y0: game.camera.y - H / 2 / zoom - 140,
    y1: game.camera.y + H / 2 / zoom + 140,
  };

  drawWaves(ctx, view, t);

  // Islands + docks
  for (const id of ISLAND_ORDER) {
    const isl = ISLANDS[id];
    if (isl.x + isl.rx + 190 < view.x0 || isl.x - isl.rx - 190 > view.x1 || isl.y + isl.ry + 190 < view.y0 || isl.y - isl.ry - 190 > view.y1) continue;
    drawIsland(ctx, isl, t);
    drawDock(ctx, isl);
  }

  const isMenu = !game.state;
  const currentIsland = isMenu ? ISLANDS.starter : ISLANDS[game.state.currentIsland];

  // Props (decor) of visible islands
  for (const id of ISLAND_ORDER) {
    const isl = ISLANDS[id];
    if (isl.x + isl.rx + 190 < view.x0 || isl.x - isl.rx - 190 > view.x1 || isl.y + isl.ry + 190 < view.y0 || isl.y - isl.ry - 190 > view.y1) continue;
    const props = game.props[id] || [];
    const th = THEMES[isl.theme];
    for (const p of props) drawProp(ctx, p, t, th, isl.theme);
  }

  if (!isMenu) {
    // Ground telegraphs
    for (const tg of game.telegraphs) drawTelegraph(ctx, tg, t);

    // Pickups
    for (const pk of game.pickups) drawPickup(ctx, pk, t);

    // Loose particles (sparks, splashes, dust)
    for (const pt of game.particles) {
      const a = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      if (pt.shape === 'square') {
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      } else {
        ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(0.5, pt.size * a), 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // NPCs on the current island
    for (const npc of game.npcs) drawNPC(ctx, npc, t, game);

    // Enemies
    for (const e of game.enemies) drawEnemy(ctx, e, t, game);

    // Player
    drawPlayer(ctx, game, t);

    // Projectiles
    for (const p of game.projectiles) drawProjectile(ctx, p);

    // Visual effects above actors
    for (const fx of game.fx) drawFx(ctx, fx);

    // Floating damage / reward text
    for (const ft of game.floatTexts) drawFloatText(ctx, ft);
  } else {
    // Idle, lively menu world: a small boat drifting near Starter Island
    drawMenuBoat(ctx, t);
  }

  ctx.restore();

  // Soft vignette for readability
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.38, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(3,14,26,0)');
  vg.addColorStop(1, 'rgba(3,14,26,0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

function drawWaves(ctx, view, t) {
  const cell = 190;
  const i0 = Math.floor(view.x0 / cell) - 1, i1 = Math.floor(view.x1 / cell) + 1;
  const j0 = Math.floor(view.y0 / cell) - 1, j1 = Math.floor(view.y1 / cell) + 1;
  ctx.lineCap = 'round';
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      const seed = ((i * 73856093) ^ (j * 19349663)) >>> 0;
      const r1 = (seed % 1000) / 1000;
      const r2 = ((seed >> 7) % 1000) / 1000;
      const x = i * cell + r1 * cell * 0.6 + Math.sin(t * 0.45 + seed) * 16;
      const y = j * cell + r2 * cell * 0.55 + Math.cos(t * 0.38 + seed * 0.5) * 10;
      const a = 0.07 + 0.06 * (0.5 + 0.5 * Math.sin(t * 0.8 + seed));
      ctx.strokeStyle = `rgba(190,238,255,${a.toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(x - 34, y);
      ctx.quadraticCurveTo(x - 17, y - 11, x, y);
      ctx.quadraticCurveTo(x + 17, y + 11, x + 34, y);
      ctx.stroke();
      if (seed % 3 === 0) {
        ctx.beginPath();
        ctx.moveTo(x + 44, y + 26);
        ctx.quadraticCurveTo(x + 54, y + 20, x + 64, y + 26);
        ctx.stroke();
      }
      if (seed % 5 === 0) {
        ctx.fillStyle = `rgba(230,250,255,${(a * 2.2).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x + 58, y - 24 + Math.sin(t * 1.3 + r1 * 9) * 4, 2.4, 0, TAU);
        ctx.fill();
      }
    }
  }
}

function drawIsland(ctx, isl, t) {
  const th = THEMES[isl.theme];
  ctx.save();
  ctx.translate(isl.x, isl.y);

  // Shallow-water glow
  ctx.save();
  ctx.scale(1, isl.ry / isl.rx);
  const g = ctx.createRadialGradient(0, 0, isl.rx * 0.82, 0, 0, isl.rx + 150);
  g.addColorStop(0, 'rgba(105,222,245,0.40)');
  g.addColorStop(0.55, 'rgba(105,222,245,0.15)');
  g.addColorStop(1, 'rgba(105,222,245,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, isl.rx + 150, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Animated foam rings
  const wob = Math.sin(t * 1.5 + isl.x * 0.012) * 4;
  ctx.strokeStyle = 'rgba(238,252,255,0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, isl.rx + 17 + wob, isl.ry + 17 + wob * 0.8, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(238,252,255,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, isl.rx + 33, isl.ry + 31, 0, 0, TAU);
  ctx.stroke();

  // Wet sand + beach
  ctx.fillStyle = th.sand2;
  ctx.beginPath();
  ctx.ellipse(0, 5, isl.rx + 9, isl.ry + 9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = th.sand;
  ctx.beginPath();
  ctx.ellipse(0, 0, isl.rx, isl.ry, 0, 0, TAU);
  ctx.fill();

  // Inner ground
  const gg = ctx.createRadialGradient(-isl.rx * 0.3, -isl.ry * 0.35, 12, 0, 0, isl.rx);
  gg.addColorStop(0, th.ground);
  gg.addColorStop(0.6, th.ground2);
  gg.addColorStop(1, th.dark);
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.ellipse(0, -4, isl.rx * 0.86, isl.ry * 0.82, 0, 0, TAU);
  ctx.fill();

  // Theme details clipped to inner ground
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, -4, isl.rx * 0.86, isl.ry * 0.82, 0, 0, TAU);
  ctx.clip();
  const rng = seededRng(isl.x * 7 + isl.y * 13 + 11);
  const grx = isl.rx * 0.86, gry = isl.ry * 0.82;
  switch (isl.theme) {
    case 'snow': {
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = `rgba(255,255,255,${(0.25 + rng() * 0.3).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse((rng() * 2 - 1) * grx, (rng() * 2 - 1) * gry, 26 + rng() * 42, 10 + rng() * 16, rng() * 3, 0, TAU);
        ctx.fill();
      }
      break;
    }
    case 'desert': {
      ctx.strokeStyle = 'rgba(160,104,42,0.22)';
      ctx.lineWidth = 5;
      for (let i = 0; i < 7; i++) {
        const y = (rng() * 2 - 1) * gry * 0.85, x = (rng() * 2 - 1) * grx * 0.8;
        ctx.beginPath();
        ctx.moveTo(x - 120, y);
        ctx.quadraticCurveTo(x, y - 34 - rng() * 24, x + 130, y + 6);
        ctx.stroke();
      }
      break;
    }
    case 'magma': {
      ctx.strokeStyle = 'rgba(255,107,44,0.55)';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ff6b2c';
      ctx.shadowBlur = 14;
      for (let i = 0; i < 6; i++) {
        let x = (rng() * 2 - 1) * grx * 0.9, y = (rng() * 2 - 1) * gry * 0.9;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          x += (rng() * 2 - 1) * 55; y += (rng() * 2 - 1) * 34 + 12;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      break;
    }
    case 'underwater': {
      for (let i = 0; i < 10; i++) {
        ctx.strokeStyle = `rgba(190,248,255,${(0.10 + rng() * 0.12).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse((rng() * 2 - 1) * grx * 0.85, (rng() * 2 - 1) * gry * 0.85, 24 + rng() * 46, 12 + rng() * 22, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(160,240,255,0.09)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-grx + i * grx * 0.45, -gry);
        ctx.lineTo(-grx + i * grx * 0.45 + 46, -gry);
        ctx.lineTo(-grx + i * grx * 0.45 - 50, gry);
        ctx.lineTo(-grx + i * grx * 0.45 - 96, gry);
        ctx.fill();
      }
      break;
    }
    case 'sky':
    case 'upper': {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = `rgba(255,255,255,${(0.14 + rng() * 0.2).toFixed(2)})`;
        const x = (rng() * 2 - 1) * grx * 0.9, y = (rng() * 2 - 1) * gry * 0.9;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(x + k * 22 - 22, y + (k % 2) * 6, 20 + rng() * 14, 0, TAU);
          ctx.fill();
        }
      }
      break;
    }
    case 'marine':
    case 'prison': {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 3;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(i * 72, -gry); ctx.lineTo(i * 72, gry); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-grx, i * 54); ctx.lineTo(grx, i * 54); ctx.stroke();
      }
      break;
    }
    case 'town':
    case 'fountain':
    case 'village':
    case 'colosseum': {
      ctx.strokeStyle = 'rgba(255,248,220,0.18)';
      ctx.lineWidth = 26;
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI * 0.82 + i * Math.PI * 0.22;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * grx * 1.1, Math.sin(a) * gry * 1.1);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(0, -4, grx * 0.68, gry * 0.64, 0, 0, TAU);
      ctx.stroke();
      break;
    }
    default: {
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle = `rgba(255,255,255,${(0.04 + rng() * 0.07).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse((rng() * 2 - 1) * grx, (rng() * 2 - 1) * gry, 18 + rng() * 30, 8 + rng() * 12, rng() * 3, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Town square plaza where the captain arrives
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.ellipse(0, -4, isl.rx * 0.36, isl.ry * 0.26, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 10]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

function drawDock(ctx, isl) {
  ctx.save();
  ctx.translate(isl.x, isl.y + isl.ry - 12);
  // shadows on the water
  ctx.fillStyle = 'rgba(4,24,40,0.25)';
  rr(ctx, -27, 6, 66, 104, 10);
  ctx.fill();
  // planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#9a6a3e' : '#8a5c35';
    ctx.fillRect(-32, i * 12, 64, 10);
  }
  ctx.fillStyle = '#6f482a';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-30, i * 23 + 6, 5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(30, i * 23 + 6, 5, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#b07a47';
  ctx.fillRect(-32, 0, 64, 6);
  ctx.restore();
}

// ===========================================================================
// Decor props
// ===========================================================================
function drawProp(ctx, p, t, th, theme) {
  const s = p.s || 1;
  ctx.save();
  ctx.translate(p.x, p.y);
  switch (p.kind) {
    case 'palm': drawPalm(ctx, s, t, p.seed); break;
    case 'oak': drawOak(ctx, s, t, p.seed, theme); break;
    case 'pine': drawPine(ctx, s, t, p.seed); break;
    case 'cactus': drawCactus(ctx, s, p.seed); break;
    case 'rock': drawRock(ctx, s, p.seed, theme); break;
    case 'building': drawBuilding(ctx, s, p.variant, p.seed); break;
    case 'pillar': drawPillar(ctx, s, p.seed, theme); break;
    case 'cloud': drawCloudProp(ctx, s, t, p.seed); break;
    case 'coral': drawCoral(ctx, s, p.seed); break;
    case 'dead': drawDeadTree(ctx, s, p.seed, t); break;
    case 'tower': drawTower(ctx, s, theme); break;
    case 'crystal': drawCrystal(ctx, s, p.seed, theme, t); break;
    case 'fountain': drawFountain(ctx, s, t); break;
    default: drawBush(ctx, s, th, p.seed);
  }
  ctx.restore();
}

function groundShadow(ctx, x, y, rx, ry, a = 0.22) {
  ctx.fillStyle = `rgba(5,25,35,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function drawPalm(ctx, s, t, seed) {
  ctx.scale(s, s);
  groundShadow(ctx, 6, 2, 34, 11);
  const sway = Math.sin(t * 1.2 + seed) * 0.06;
  ctx.save();
  ctx.translate(0, 0);
  ctx.rotate(sway);
  // trunk
  ctx.strokeStyle = '#9a6a3c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -34, 8, -68);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,40,18,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-6 + i * 1.5, -i * 14);
    ctx.lineTo(6 + i * 1.2, -i * 14 - 3);
    ctx.stroke();
  }
  // fronds
  const cx = 8, cy = -70;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI + Math.sin(t * 1.4 + i + seed) * 0.05;
    const len = 52 + (i % 2) * 10;
    const ex = cx + Math.cos(a) * len;
    const ey = cy + Math.sin(a) * len * 0.6 + 18;
    ctx.fillStyle = i % 2 ? '#3aa35a' : '#2b884c';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.55, cy + Math.sin(a) * len * 0.6 - 24, ex, ey);
    ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.55, cy + Math.sin(a) * len * 0.6 + 14, cx, cy + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#6e4526';
  ctx.beginPath(); ctx.arc(cx - 6, cy + 8, 7, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 7, cy + 9, 7, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawOak(ctx, s, t, seed, theme) {
  ctx.scale(s, s);
  groundShadow(ctx, 6, 2, 38, 12);
  const sway = Math.sin(t * 1.0 + seed) * 2;
  ctx.fillStyle = '#7a5130';
  rr(ctx, -8, -30, 16, 32, 4); ctx.fill();
  const cx = sway, cy = -58;
  const greens = theme === 'fountain' ? ['#3a9f68', '#4fba7c', '#2f8657'] : ['#3f9e4e', '#54b95e', '#2f8343'];
  ctx.fillStyle = greens[2];
  ctx.beginPath(); ctx.arc(cx - 22, cy + 8, 24, 0, TAU); ctx.arc(cx + 22, cy + 8, 24, 0, TAU); ctx.arc(cx, cy - 8, 30, 0, TAU); ctx.fill();
  ctx.fillStyle = greens[0];
  ctx.beginPath(); ctx.arc(cx - 10, cy - 10, 23, 0, TAU); ctx.arc(cx + 14, cy - 2, 21, 0, TAU); ctx.fill();
  ctx.fillStyle = greens[1];
  ctx.beginPath(); ctx.arc(cx + 2, cy - 18, 16, 0, TAU); ctx.fill();
  // highlights
  ctx.fillStyle = 'rgba(220,255,180,0.22)';
  ctx.beginPath(); ctx.arc(cx - 8, cy - 20, 7, 0, TAU); ctx.arc(cx + 14, cy - 12, 5, 0, TAU); ctx.fill();
}

function drawPine(ctx, s, t, seed) {
  ctx.scale(s, s);
  groundShadow(ctx, 5, 2, 30, 10);
  const sway = Math.sin(t * 1.1 + seed) * 2;
  ctx.fillStyle = '#6b4a33';
  rr(ctx, -6, -24, 12, 25, 3); ctx.fill();
  const cx = sway;
  for (let i = 0; i < 3; i++) {
    const y = -26 - i * 27;
    const w = 38 - i * 8;
    ctx.fillStyle = i === 0 ? '#2f7a5a' : i === 1 ? '#358667' : '#3c9473';
    ctx.beginPath();
    ctx.moveTo(cx, y - 42);
    ctx.lineTo(cx + w, y + 2);
    ctx.lineTo(cx - w, y + 2);
    ctx.closePath();
    ctx.fill();
    // snow cap
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(cx, y - 42);
    ctx.lineTo(cx + w * 0.42, y - 18);
    ctx.quadraticCurveTo(cx + w * 0.15, y - 12, cx, y - 21);
    ctx.quadraticCurveTo(cx - w * 0.2, y - 12, cx - w * 0.42, y - 18);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCactus(ctx, s, seed) {
  ctx.scale(s, s);
  groundShadow(ctx, 5, 2, 22, 8);
  ctx.fillStyle = '#4e9e62';
  rr(ctx, -10, -58, 20, 60, 10); ctx.fill();
  rr(ctx, -26, -42, 12, 28, 6); ctx.fill();
  rr(ctx, -26, -20, 24, 11, 5); ctx.fill();
  rr(ctx, 14, -50, 12, 26, 6); ctx.fill();
  rr(ctx, 4, -32, 22, 11, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-3, -52); ctx.lineTo(-3, -6); ctx.moveTo(3, -52); ctx.lineTo(3, -6); ctx.stroke();
  if (seed % 2 === 0) {
    ctx.fillStyle = '#ff7a9c';
    ctx.beginPath(); ctx.arc(0, -60, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath(); ctx.arc(0, -60, 2.5, 0, TAU); ctx.fill();
  }
}

function drawRock(ctx, s, seed, theme) {
  ctx.scale(s, s);
  groundShadow(ctx, 4, 2, 32, 9);
  const dark = theme === 'magma' ? '#3a3034' : theme === 'snow' ? '#9ab8c9' : '#66727f';
  const light = theme === 'magma' ? '#50434a' : theme === 'snow' ? '#d7eef8' : '#909dab';
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-28, 0); ctx.lineTo(-22, -24); ctx.lineTo(-6, -36); ctx.lineTo(14, -30); ctx.lineTo(28, -8); ctx.lineTo(22, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(-20, -22); ctx.lineTo(-6, -34); ctx.lineTo(10, -28); ctx.lineTo(2, -16); ctx.lineTo(-12, -12); ctx.closePath(); ctx.fill();
  if (theme === 'magma') {
    ctx.strokeStyle = '#ff6b2c'; ctx.lineWidth = 2.5; ctx.shadowColor = '#ff6b2c'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(-2, -4); ctx.lineTo(8, -8); ctx.stroke(); ctx.shadowBlur = 0;
  }
}

function drawBuilding(ctx, s, variant, seed) {
  ctx.scale(s, s);
  groundShadow(ctx, 8, 4, 40, 10, 0.25);
  const roofs = ['#d9574f', '#3f78b5', '#e59a3a', '#8c5bb5', '#3c9a78'];
  const roof = roofs[variant % roofs.length];
  // chimney
  ctx.fillStyle = '#b58b6d';
  ctx.fillRect(15, -74, 11, 22);
  // wall
  ctx.fillStyle = '#f2e3c5';
  rr(ctx, -30, -46, 60, 46, 4); ctx.fill();
  ctx.fillStyle = 'rgba(120,84,48,0.15)';
  ctx.fillRect(-30, -10, 60, 10);
  // roof
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(-38, -44); ctx.lineTo(0, -78); ctx.lineTo(38, -44); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(38, -44); ctx.lineTo(10, -44); ctx.closePath(); ctx.fill();
  // door + windows
  ctx.fillStyle = '#6a462b';
  rr(ctx, -8, -26, 16, 26, 3); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  rr(ctx, -23, -36, 11, 12, 2); ctx.fill();
  rr(ctx, 12, -36, 11, 12, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,30,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-17.5, -36); ctx.lineTo(-17.5, -24); ctx.moveTo(17.5, -36); ctx.lineTo(17.5, -24); ctx.stroke();
}

function drawPillar(ctx, s, seed, theme) {
  ctx.scale(s, s);
  groundShadow(ctx, 4, 2, 26, 8);
  const stone = theme === 'colosseum' ? '#e0c188' : theme === 'prison' ? '#7f8792' : '#a6b3bf';
  const shade = theme === 'colosseum' ? '#b99158' : theme === 'prison' ? '#4d545e' : '#74828f';
  const broken = seed % 3 === 0;
  ctx.fillStyle = shade;
  rr(ctx, -20, -10, 40, 11, 3); ctx.fill();
  ctx.fillStyle = stone;
  rr(ctx, -13, broken ? -48 : -76, 26, broken ? 38 : 66, 3); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(2, broken ? -48 : -76, 6, broken ? 38 : 66);
  ctx.fillStyle = shade;
  if (!broken) rr(ctx, -19, -86, 38, 11, 3); ctx.fill();
  if (broken) {
    ctx.fillStyle = stone;
    ctx.beginPath(); ctx.moveTo(-13, -48); ctx.lineTo(-2, -58); ctx.lineTo(8, -50); ctx.lineTo(13, -48); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(-9, broken ? -44 : -72, 3, broken ? 30 : 58);
}

function drawCloudProp(ctx, s, t, seed) {
  ctx.scale(s, s);
  const bob = Math.sin(t * 1.2 + seed) * 3;
  ctx.translate(0, bob);
  ctx.fillStyle = 'rgba(5,40,60,0.14)';
  ctx.beginPath(); ctx.ellipse(4, 4, 34, 10, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.beginPath();
  ctx.arc(-22, -8, 18, 0, TAU); ctx.arc(0, -20, 25, 0, TAU); ctx.arc(24, -8, 19, 0, TAU); ctx.arc(2, -4, 24, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(0, 4, 34, 9, 0, 0, TAU); ctx.fill();
}

