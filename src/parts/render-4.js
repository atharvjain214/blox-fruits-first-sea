function drawPlayer(ctx, game, t) {
  const p = game.state.player;
  if (!p) return;
  const faction = p.faction === 'marine';
  const body = faction ? '#eef3fa' : '#d64545';
  const accent = faction ? '#2f5fa3' : '#ffd166';
  const sword = SWORDS[p.sword] || SWORDS.cutlass;
  const fruit = p.fruit ? FRUITS[p.fruit] : null;
  const facing = Math.abs(Math.cos(p.dir || 0)) > 0.2 ? (Math.cos(p.dir) > 0 ? 1 : -1) : 1;

  if (game.playerMode === 'sail') {
    const boatCol = faction ? '#3f6fb5' : '#d64545';
    drawBoat(ctx, p.x, p.y, p.dir || 0, boatCol, accent, t, p.boatScale || 1.05);
    drawHumanoid(ctx, p.x - 6, p.y + 14, 0.82, {
      body, accent, pants: faction ? '#2f4d7d' : '#3a3442', hair: '#3b2a23', skin: '#f2bd93',
      hat: faction ? 'marine' : 'tricorn', facing, walk: 0, idle: t,
      orbColor: fruit ? fruit.color : null,
    });
    drawNameTag(ctx, p.x, p.y - 92, `${p.name} · Lv. ${p.level}`, '#fff3d0', 'rgba(6,22,36,0.72)', 12);
    return;
  }

  if (fruit) drawAuraRing(ctx, p.x, p.y + 3, 32, fruit.color, t, p.style === 'fruit');
  groundShadow(ctx, p.x, p.y + 3, 24, 9, 0.3);

  const look = {
    body: faction ? body : body, accent, pants: faction ? '#2f4d7d' : '#3a3442', shoes: '#241d22',
    hair: faction ? '#4a3426' : '#3b2a23', skin: '#f2bd93', hat: faction ? 'marine' : 'tricorn',
    facing, walk: p.walk || 0, idle: t, bob: 0,
    weapon: p.style === 'sword' ? 'sword' : null, swordColor: sword.color,
    orbColor: p.style === 'fruit' && fruit ? fruit.color : null,
    gloves: p.style === 'combat' ? accent : null,
    bulk: p.style === 'combat' ? false : false,
  };
  drawHumanoid(ctx, p.x, p.y, 1.08, look);

  // Direction hint ring under the captain while aiming a skill
  if (p.aiming) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([5, 7]);
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 36, 14, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  drawNameTag(ctx, p.x, p.y - 78, `${p.name} · Lv. ${p.level}`, '#fff3d0', 'rgba(6,22,36,0.72)', 12);
}

function drawMenuBoat(ctx, t) {
  const isl = ISLANDS.starter;
  const x = isl.x + 310 + Math.sin(t * 0.22) * 75;
  const y = isl.y + 175 + Math.cos(t * 0.31) * 38;
  const dir = 0.35 + Math.sin(t * 0.3) * 0.35;
  drawBoat(ctx, x, y, dir, '#d64545', '#ffd166', t, 1.15);
  // wake
  ctx.strokeStyle = 'rgba(235,250,255,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x - Math.cos(dir) * (58 + i * 18), y - Math.sin(dir) * (58 + i * 18), 10 + i * 6, 5 + i * 3, dir, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
}

// ===========================================================================
// Telegraphs, pickups, projectiles, effects, floating text
// ===========================================================================
function drawTelegraph(ctx, tg, t) {
  const now = performance.now() / 1000;
  const p = clamp(1 - (tg.until - now) / Math.max(0.05, tg.until - tg.start), 0, 1);
  ctx.save();
  if (tg.shape === 'line') {
    ctx.translate(tg.x, tg.y);
    ctx.rotate(tg.angle);
    const w = tg.width, len = tg.length;
    ctx.globalAlpha = 0.16; ctx.fillStyle = tg.color;
    rr(ctx, 0, -w / 2, len, w, 14); ctx.fill();
    ctx.globalAlpha = 0.32; rr(ctx, 0, -w / 2, len * p, w, 14); ctx.fill();
    ctx.globalAlpha = 0.8; ctx.strokeStyle = tg.color; ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]); rr(ctx, 0, -w / 2, len, w, 14); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff';
    if (p > 0.6) { ctx.beginPath(); ctx.moveTo(len - 26, 0); ctx.lineTo(len - 40, -12); ctx.lineTo(len - 40, 12); ctx.closePath(); ctx.fill(); }
  } else {
    const r = tg.radius;
    ctx.translate(tg.x, tg.y);
    ctx.globalAlpha = 0.16; ctx.fillStyle = tg.color;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.arc(0, 0, r * (0.2 + p * 0.8), 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.85; ctx.strokeStyle = tg.color; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 0.95; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r - 4, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.stroke();
    ctx.globalAlpha = 0.7; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawPickup(ctx, pk, t) {
  const bob = Math.sin(t * 3 + (pk.seed || 0)) * 4;
  const alpha = clamp(pk.life / 2, 0, 1);
  ctx.save();
  ctx.globalAlpha = alpha;
  const y = pk.y + bob;
  if (pk.type === 'fruit') {
    const fr = FRUITS[pk.fruitId] || FRUITS.bomb;
    // light beam
    const g0 = ctx.createLinearGradient(0, y - 130, 0, y);
    g0.addColorStop(0, 'rgba(255,255,255,0)');
    g0.addColorStop(1, 'rgba(255,255,255,0.22)');
    ctx.fillStyle = g0;
    ctx.beginPath(); ctx.moveTo(pk.x - 9, y); ctx.lineTo(pk.x - 28, y - 130); ctx.lineTo(pk.x + 28, y - 130); ctx.lineTo(pk.x + 9, y); ctx.closePath(); ctx.fill();
    groundShadow(ctx, pk.x, pk.y + 14, 20, 7, 0.22);
    // halo
    ctx.globalCompositeOperation = 'lighter';
    const gg = ctx.createRadialGradient(pk.x, y, 4, pk.x, y, 42);
    gg.addColorStop(0, fr.color); gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gg; ctx.globalAlpha = alpha * 0.55; ctx.beginPath(); ctx.arc(pk.x, y, 42, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = alpha;
    // fruit body
    const fg = ctx.createRadialGradient(pk.x - 6, y - 7, 2, pk.x, y, 21);
    fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.22, fr.color); fg.addColorStop(0.82, fr.color2); fg.addColorStop(1, '#20152a');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(pk.x, y, 19, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    // swirls
    ctx.save(); ctx.beginPath(); ctx.arc(pk.x, y, 18, 0, TAU); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.36)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(pk.x - 4, y + 2, 24, 3.4, 5.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(pk.x + 4, y - 3, 24, 0.4, 2.2); ctx.stroke();
    ctx.restore();
    // leaf
    ctx.fillStyle = '#4bb86a'; ctx.beginPath(); ctx.ellipse(pk.x + 5, y - 21, 9, 4, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6b4526'; rr(ctx, pk.x - 2, y - 25, 4, 8, 2); ctx.fill();
    // label
    drawNameTag(ctx, pk.x, y - 46, `${fr.name} Fruit`, fr.color, 'rgba(6,18,30,0.85)', 12);
    ctx.font = '800 10px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('Walk over to collect', pk.x, y + 36);
  } else if (pk.type === 'heal') {
    groundShadow(ctx, pk.x, pk.y + 10, 12, 5, 0.2);
    const g = ctx.createRadialGradient(pk.x - 2, y - 3, 1, pk.x, y, 14);
    g.addColorStop(0, '#eafff2'); g.addColorStop(0.5, '#58d68d'); g.addColorStop(1, '#1f8a55');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pk.x, y, 11, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; rr(ctx, pk.x - 2, y - 6, 4, 12, 1.5); ctx.fill(); rr(ctx, pk.x - 6, y - 2, 12, 4, 1.5); ctx.fill();
  } else {
    groundShadow(ctx, pk.x, pk.y + 9, 9, 4, 0.18);
    const g = ctx.createRadialGradient(pk.x - 2, y - 3, 1, pk.x, y, 11);
    g.addColorStop(0, '#fff7c2'); g.addColorStop(0.55, '#ffd166'); g.addColorStop(1, '#b5791d');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pk.x, y, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(pk.x, y, 6, 0.2, 2.1); ctx.stroke();
  }
  ctx.restore();
}

function drawProjectile(ctx, p) {
  const color = p.color || '#ffffff';
  if (p.arc) {
    // target marker
    ctx.save();
    ctx.globalAlpha = 0.28 * (1 - (p.h || 0));
    if (p.tx !== undefined) {
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.ellipse(p.tx, p.ty, p.radius || 90, (p.radius || 90) * 0.55, 0, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    const lift = Math.sin(clamp(p.h || 0, 0, 1) * Math.PI) * 78;
    const gy = p.y, y = gy - lift;
    groundShadow(ctx, p.x, gy, 14, 5, 0.22);
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = 20;
    const g = ctx.createRadialGradient(p.x - 5, y - 6, 2, p.x, y, 19);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, color); g.addColorStop(1, p.dark || '#2a1a22');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, y, 17, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, y, 17, 0, TAU); ctx.stroke();
    return;
  }
  const ang = Math.atan2(p.vy || 0, p.vx || 1);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.shadowColor = color; ctx.shadowBlur = p.friendly ? 16 : 12;
  if (p.shape === 'shard') {
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo((p.radius || 18) * 1.7, 0); ctx.lineTo(0, -(p.radius || 18) * 0.7); ctx.lineTo(-(p.radius || 18) * 1.2, 0); ctx.lineTo(0, (p.radius || 18) * 0.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.moveTo((p.radius || 18) * 1.1, 0); ctx.lineTo(0, -(p.radius || 18) * 0.28); ctx.lineTo(-(p.radius || 18) * 0.7, 0); ctx.lineTo(0, (p.radius || 18) * 0.28); ctx.closePath(); ctx.fill();
  } else if (p.shape === 'wave') {
    ctx.rotate(ang);
    const r = p.radius || 36;
    ctx.strokeStyle = color; ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.55; ctx.beginPath(); ctx.arc(-r * 0.6, 0, r, -0.95, 0.95); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = r * 0.2; ctx.beginPath(); ctx.arc(-r * 0.6, 0, r, -0.8, 0.8); ctx.stroke();
  } else if (p.shape === 'fist') {
    ctx.rotate(ang);
    const r = p.radius || 28;
    ctx.fillStyle = color; rr(ctx, -r, -r * 0.8, r * 1.8, r * 1.6, r * 0.65); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, -r * 0.4, -r * 0.75, r * 0.9, r * 0.45, r * 0.22); ctx.fill();
  } else if (p.shape === 'cannon') {
    const r = p.radius || 9;
    ctx.fillStyle = '#232c38'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.32, 0, TAU); ctx.fill();
  } else {
    const r = p.radius || 16;
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, color); g.addColorStop(0.85, color); g.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    if (!p.friendly) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, TAU); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFx(ctx, fx) {
  const ratio = clamp(fx.life / fx.maxLife, 0, 1);
  ctx.save();
  if (fx.kind === 'slash') {
    ctx.translate(fx.x, fx.y);
    ctx.globalAlpha = ratio;
    ctx.lineCap = 'round';
    ctx.strokeStyle = fx.color || '#ffffff';
    ctx.shadowColor = fx.color || '#ffffff'; ctx.shadowBlur = 12;
    ctx.lineWidth = (fx.width || 16) * (0.5 + ratio * 0.6);
    const from = fx.angle - fx.arc / 2 + (1 - ratio) * fx.arc * 0.35;
    const to = fx.angle + fx.arc / 2 + (1 - ratio) * fx.arc * 0.1;
    ctx.beginPath(); ctx.arc(0, 0, fx.r, from, to); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(2, (fx.width || 16) * 0.26); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(0, 0, fx.r, from + 0.05, to - 0.05); ctx.stroke();
    ctx.globalAlpha = ratio * 0.4; ctx.strokeStyle = fx.color || '#ffffff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, fx.r * 0.72, fx.angle - fx.arc * 0.34, fx.angle + fx.arc * 0.34); ctx.stroke();
  } else if (fx.kind === 'beam') {
    ctx.translate(fx.x, fx.y);
    ctx.rotate(fx.angle);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, 0, fx.length, 0);
    g.addColorStop(0, fx.color); g.addColorStop(0.7, fx.color); g.addColorStop(1, 'rgba(255,255,255,0.9)');
    ctx.globalAlpha = ratio * 0.5; ctx.fillStyle = g;
    rr(ctx, 0, -fx.width / 2, fx.length, fx.width, fx.width / 2); ctx.fill();
    ctx.globalAlpha = ratio * 0.95; ctx.fillStyle = '#ffffff';
    rr(ctx, 8, -fx.width * 0.2, fx.length - 12, fx.width * 0.4, fx.width * 0.2); ctx.fill();
    ctx.globalAlpha = ratio * 0.8; ctx.fillStyle = fx.color;
    ctx.beginPath(); ctx.arc(8, 0, fx.width * 0.55, 0, TAU); ctx.fill();
  } else if (fx.kind === 'ring') {
    const p = 1 - ratio;
    ctx.globalAlpha = ratio;
    ctx.strokeStyle = fx.color || '#ffffff'; ctx.lineWidth = (fx.width || 8) * (0.4 + ratio * 0.7);
    ctx.shadowColor = fx.color || '#ffffff'; ctx.shadowBlur = 13;
    ctx.beginPath(); ctx.ellipse(fx.x, fx.y, lerp(fx.r0, fx.r1, p), lerp(fx.r0, fx.r1, p) * 0.62, 0, 0, TAU); ctx.stroke();
  } else if (fx.kind === 'lightning') {
    ctx.globalAlpha = ratio;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = fx.color; ctx.shadowBlur = 16;
    ctx.strokeStyle = fx.color; ctx.lineWidth = (fx.width || 6) + 5;
    ctx.beginPath(); fx.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = fx.width || 6; ctx.stroke();
  } else if (fx.kind === 'spark') {
    ctx.globalAlpha = ratio;
    ctx.fillStyle = fx.color || '#ffffff';
    ctx.beginPath(); ctx.arc(fx.x, fx.y, (fx.size || 6) * ratio, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawFloatText(ctx, ft) {
  const elapsed = ft.maxLife - ft.life;
  const y = ft.y - elapsed * 46;
  const alpha = clamp(ft.life / 0.3, 0, 1);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `900 ${ft.size || 18}px Nunito, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(6,14,24,0.9)'; ctx.lineWidth = 5;
  ctx.strokeText(ft.text, ft.x, y);
  ctx.fillStyle = ft.color || '#ffffff';
  ctx.fillText(ft.text, ft.x, y);
  ctx.restore();
}

// ===========================================================================
// Map (used by minimap and the full world map)
// ===========================================================================
export function drawMapCanvas(canvas, game, detailed = false) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0f4c72');
  g.addColorStop(1, '#072a46');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const pad = detailed ? 34 : 8;
  const sc = Math.min((W - pad * 2) / WORLD.w, (H - pad * 2) / WORLD.h);
  const ox = (W - WORLD.w * sc) / 2, oy = (H - WORLD.h * sc) / 2;
  const X = (x) => ox + x * sc, Y = (y) => oy + y * sc;

  // nautical grid
  ctx.strokeStyle = 'rgba(160,220,255,0.08)'; ctx.lineWidth = 1;
  const step = detailed ? 400 : 800;
  for (let x = 0; x <= WORLD.w; x += step) { ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), H); ctx.stroke(); }
  for (let y = 0; y <= WORLD.h; y += step) { ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(W, Y(y)); ctx.stroke(); }

  const state = game.state;
  // Route between islands
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = detailed ? 2.5 : 1.5; ctx.setLineDash(detailed ? [8, 8] : [4, 5]);
  ctx.beginPath();
  ISLAND_ORDER.forEach((id, i) => { const isl = ISLANDS[id]; if (i) ctx.lineTo(X(isl.x), Y(isl.y)); else ctx.moveTo(X(isl.x), Y(isl.y)); });
  ctx.stroke(); ctx.setLineDash([]);

  for (const id of ISLAND_ORDER) {
    const isl = ISLANDS[id];
    const th = THEMES[isl.theme];
    const isDiscovered = state ? state.discovered.includes(id) : true;
    const isCurrent = state && state.currentIsland === id;
    const rx = Math.max((detailed ? 8 : 4), isl.rx * sc * 0.86);
    const ry = Math.max((detailed ? 6 : 3), isl.ry * sc * 0.86);
    const cx = X(isl.x), cy = Y(isl.y);
    if (isCurrent) {
      const pulse = 0.5 + 0.5 * Math.sin(game.time * 3);
      ctx.strokeStyle = `rgba(255,214,110,${0.45 + pulse * 0.5})`; ctx.lineWidth = detailed ? 4 : 2.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx + (detailed ? 9 : 4) + pulse * 3, ry + (detailed ? 7 : 3) + pulse * 2, 0, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = isDiscovered ? th.sand : '#3c566b';
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = isDiscovered ? th.ground2 : '#2e4558';
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.74, ry * 0.72, 0, 0, TAU); ctx.fill();
    if (isDiscovered) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    if (detailed) {
      // labels
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 13px Nunito, sans-serif';
      const label = isDiscovered ? isl.name : 'Unknown Isle';
      const tw = ctx.measureText(label).width;
      const ly = cy;
      ctx.fillStyle = 'rgba(5,18,30,0.78)';
      rr(ctx, cx - tw / 2 - 9, ly - 11, tw + 18, 22, 11); ctx.fill();
      ctx.fillStyle = isDiscovered ? '#fff6e0' : '#9fb4c4';
      ctx.fillText(label, cx, ly + 0.5);
      ctx.font = '800 11px Nunito, sans-serif';
      ctx.fillStyle = isDiscovered ? '#ffe09a' : '#71889a';
      ctx.fillText(isDiscovered ? islandRangeText(isl) : 'Sail nearby to discover', cx, cy + ry + 15);
      if (isDiscovered && isl.bosses.length) {
        const unlocked = isl.bosses.filter((b) => game.state.player.level >= BOSSES[b].unlock).length;
        ctx.fillStyle = unlocked ? '#ff6b5a' : '#6d7d8c';
        ctx.beginPath(); ctx.arc(cx + rx * 0.82, cy - ry * 0.82, 6, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '900 9px Nunito, sans-serif'; ctx.fillText(String(isl.bosses.length), cx + rx * 0.82, cy - ry * 0.82 + 0.5);
      }
    }
  }

  if (state && state.player) {
    const p = state.player;
    if (!state.discovered.includes(state.currentIsland)) {
      // no-op; current island is always discovered
    }
    const px = X(p.x), py = Y(p.y);
    // player pulse + arrow
    ctx.fillStyle = 'rgba(255,214,110,0.25)';
    const rp = ((game.time * 0.9) % 1) * (detailed ? 26 : 14) + 5;
    ctx.beginPath(); ctx.arc(px, py, rp, 0, TAU); ctx.fill();
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((p.dir || 0) + Math.PI / 2);
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#142131'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -(detailed ? 10 : 7)); ctx.lineTo(detailed ? 7 : 5, detailed ? 7 : 5); ctx.lineTo(0, 3); ctx.lineTo(detailed ? -7 : -5, detailed ? 7 : 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // frame
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5;
  rr(ctx, 1, 1, W - 2, H - 2, detailed ? 14 : 8); ctx.stroke();

  if (detailed) {
    // compass
    const cx = W - 58, cy = 56;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(5,18,30,0.65)'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ff8a6b'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d7e5ef'; ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 10px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -25);
    ctx.restore();
    // legend
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '800 12px Nunito, sans-serif';
    ctx.fillStyle = 'rgba(5,18,30,0.68)'; rr(ctx, 14, H - 42, 252, 28, 14); ctx.fill();
    ctx.fillStyle = '#ff6b5a'; ctx.beginPath(); ctx.arc(30, H - 28, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe6b8'; ctx.fillText('Number = bosses on the island', 42, H - 27);
  }
}

// <<RENDER_END>>
