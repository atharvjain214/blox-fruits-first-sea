// ===========================================================================
// Enemies and bosses
// ===========================================================================
function drawAuraRing(ctx, x, y, r, color, t, strong = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.5);
  ctx.rotate(t * (strong ? 1.1 : 0.6));
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.globalAlpha = strong ? 0.85 : 0.55;
  ctx.lineWidth = strong ? 4 : 3;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 1.15); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, TAU / 3, TAU / 3 + 1.15); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, (TAU * 2) / 3, (TAU * 2) / 3 + 1.15); ctx.stroke();
  if (strong) {
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

function enemyLook(e, t) {
  const k = e.kind, c = e.color, a = e.accent;
  const facing = Math.abs(Math.cos(e.facing || 0)) > 0.2 ? (Math.cos(e.facing) > 0 ? 1 : -1) : 1;
  const base = {
    body: c, accent: a, pants: '#3a3442', shoes: '#241d22', hair: '#2b2320', skin: '#f2bd93',
    facing, walk: e.walkPhase || 0, idle: t * 2 + (e.seed || 0),
  };
  switch (k) {
    case 'bandit': return { ...base, hat: 'bandana', weapon: 'sword', swordColor: '#cfd8e2' };
    case 'pirate': return { ...base, hat: 'bandana', weapon: 'sword', swordColor: a };
    case 'brute': return { ...base, bulk: true, arms: c, weapon: 'sword', swordColor: a, hat: null };
    case 'officer': return { ...base, hat: 'cap', bulk: true, weapon: 'sword', swordColor: '#e8d8a8' };
    case 'marine': return { ...base, hat: 'marine', weapon: 'sword', swordColor: a, bulk: e.isBoss };
    case 'prisoner': return { ...base, hat: 'bandana', accent: a, pants: '#5b5f69' };
    case 'gladiator': return { ...base, hat: 'helmet', crest: true, helmetColor: '#c9a35a', armor: '#c9a35a', shield: '#b8863b', weapon: 'sword', swordColor: '#f0e0b8' };
    case 'soldier': return { ...base, hat: 'helmet', helmetColor: '#5a3a34', armor: '#6e3c32', weapon: 'sword', swordColor: a, bulk: true };
    case 'sky': {
      if (e.bossId === 'sky_warlord') return { ...base, hat: 'halo', wings: true, wingsColor: 'rgba(240,225,255,0.9)', cape: true, capeColor: a, bulk: true, weapon: 'sword', swordColor: a };
      return { ...base, hat: 'halo', wings: true, wingsColor: 'rgba(255,248,220,0.92)', weapon: 'sword', swordColor: a };
    }
    case 'royal': return { ...base, hat: 'halo', wings: true, wingsColor: 'rgba(240,220,255,0.86)', cape: true, capeColor: a, armor: '#d8b862', weapon: 'sword', swordColor: '#f2d98a' };
    case 'fishman': return { ...base, hat: 'fin', skin: '#9fe6ef', weapon: e.bossId === 'fishman_lord' ? 'trident' : null, trident: e.bossId === 'fishman_lord', glowEyes: e.isBoss, eyeColor: a, bulk: e.isBoss };
    case 'dark': return { ...base, hood: true, hoodColor: '#2b2140', body: '#2b2140', glowEyes: true, eyeColor: a, staff: true, skin: '#8a7aa8' };
    case 'monkey': return { ...base, monkey: true, skin: '#d7a272', arms: c, accent: '#e6b27a' };
    case 'chef': return { ...base, hat: 'chef', apron: '#d64545', bulk: true, body: '#f0e4d0' };
    case 'saw': return { ...base, hat: 'mask', saw: true, bulk: true, body: '#586170' };
    case 'saber': return { ...base, body: '#2e2e3a', cape: true, capeColor: '#191922', weapon: 'sword', swordColor: a, accent: a, bulk: false, hair: '#f0f0f0' };
    case 'warden': return { ...base, hat: 'tophat', cape: true, capeColor: '#2c2f3c', bulk: true, glowEyes: true, eyeColor: a, weapon: 'sword', swordColor: a };
    case 'magma': return { ...base, hat: 'horns', armor: '#3b2420', cape: true, capeColor: '#ff6b2c', glow: 'rgba(255,107,44,0.36)', glowEyes: true, eyeColor: a, bulk: true, skin: '#ff9a66' };
    case 'lightning': return { ...base, hat: 'lightning', body: '#e8c455', accent: '#fff7c2', cape: true, capeColor: '#fff3c4', glow: 'rgba(255,230,120,0.36)', glowEyes: true, eyeColor: '#fffbe0' };
    case 'cyborg': return { ...base, hat: 'cyborg', body: '#7f8b9c', armor: '#5b6677', arms: '#697586', cannon: true, bulk: true, pants: '#3f4958', skin: '#b8c3d0' };
    case 'ice': return { ...base, hat: 'icecrown', body: '#e6f4ff', accent: '#5bb8ff', cape: true, capeColor: '#3d7fc4', weapon: 'sword', swordColor: '#bdeaff', glow: 'rgba(120,210,255,0.32)', glowEyes: true, eyeColor: '#bdeaff', bulk: true };
    default: return { ...base, hat: 'bandana' };
  }
}

function drawGorilla(ctx, x, y, s, t, e, yeti = false) {
  const pop = Math.min(1, (t - (e.spawnedAt || -10)) * 5);
  ctx.save();
  ctx.scale(pop, pop);
  ctx.translate(x, y);
  ctx.scale(s, s);
  const body = e.color, light = yeti ? '#f8fdff' : e.accent, face = yeti ? '#9fd9ef' : '#d9b79c';
  const idle = t * 2 + (e.seed || 0);
  ctx.fillStyle = yeti ? '#b8dcec' : '#3f2c25';
  rr(ctx, -27, -22, 22, 22, 8); ctx.fill(); rr(ctx, 5, -22, 22, 22, 8); ctx.fill();
  ctx.fillStyle = yeti ? '#d4ecf7' : '#2f231f';
  rr(ctx, -30, -7, 27, 8, 4); ctx.fill(); rr(ctx, 3, -7, 27, 8, 4); ctx.fill();
  // arms
  ctx.fillStyle = body;
  rr(ctx, -47, -68 + Math.sin(idle) * 1.5, 23, 60, 12); ctx.fill();
  rr(ctx, 24, -68 - Math.sin(idle) * 1.5, 23, 60, 12); ctx.fill();
  ctx.fillStyle = yeti ? '#f5fbff' : light;
  ctx.beginPath(); ctx.arc(-35, -10 + Math.sin(idle) * 1.5, 12, 0, TAU); ctx.arc(35, -10 - Math.sin(idle) * 1.5, 12, 0, TAU); ctx.fill();
  // body
  ctx.fillStyle = body;
  rr(ctx, -33, -78, 66, 62, 26); ctx.fill();
  if (yeti) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + (i / 6) * Math.PI;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 30, -60 + Math.sin(a) * 15); ctx.lineTo(Math.cos(a) * 40, -48 + Math.sin(a) * 15); ctx.lineTo(Math.cos(a + 0.25) * 30, -44 + Math.sin(a + 0.25) * 15); ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.ellipse(0, -48, 22, 20, 0, 0, TAU); ctx.fill();
  // head
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(0, -92, 23, 0, TAU); ctx.fill();
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.ellipse(0, -88, 17, 14, 0, 0, TAU); ctx.fill();
  // horns for yeti
  if (yeti) {
    ctx.fillStyle = '#cfe7f3';
    ctx.beginPath(); ctx.moveTo(-16, -106); ctx.quadraticCurveTo(-34, -116, -28, -132); ctx.quadraticCurveTo(-22, -118, -8, -112); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(16, -106); ctx.quadraticCurveTo(34, -116, 28, -132); ctx.quadraticCurveTo(22, -118, 8, -112); ctx.closePath(); ctx.fill();
  }
  // face details
  ctx.fillStyle = e.isBoss ? '#ffd166' : '#1d1a1f';
  if (e.isBoss) { ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 9; }
  ctx.beginPath(); ctx.arc(-7, -93, 3, 0, TAU); ctx.arc(7, -93, 3, 0, TAU); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#3b2620'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-15, -101); ctx.lineTo(-3, -97); ctx.moveTo(15, -101); ctx.lineTo(3, -97); ctx.stroke();
  ctx.fillStyle = '#3b2620';
  ctx.beginPath(); ctx.arc(-3, -85, 1.8, 0, TAU); ctx.arc(3, -85, 1.8, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3b2620'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-7, -79); ctx.quadraticCurveTo(0, -75, 7, -79); ctx.stroke();
  // crown for Gorilla King
  if (!yeti && e.bossId === 'gorilla_king') {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(-18, -110); ctx.lineTo(-21, -130); ctx.lineTo(-9, -120); ctx.lineTo(0, -138); ctx.lineTo(9, -120); ctx.lineTo(21, -130); ctx.lineTo(18, -110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(0, -117, 3.5, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawSnowman(ctx, e, t) {
  const pop = Math.min(1, (t - (e.spawnedAt || -10)) * 5);
  const s = e.scale || 1;
  ctx.save();
  ctx.scale(pop, pop);
  ctx.translate(e.x, e.y);
  ctx.scale(s, s);
  const wob = Math.sin(t * 2 + (e.seed || 0)) * 1.5;
  // stick arms
  ctx.strokeStyle = '#6b4a30'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, -49); ctx.lineTo(-40, -62 + wob); ctx.moveTo(-32, -56); ctx.lineTo(-38, -44); ctx.moveTo(18, -49); ctx.lineTo(40, -62 - wob); ctx.moveTo(32, -56); ctx.lineTo(38, -44); ctx.stroke();
  // snow balls
  const g = ctx.createRadialGradient(-8, -28, 4, 0, -22, 30);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#eef8ff'); g.addColorStop(1, '#c5dfed');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -24, 27, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -55, 19, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -80, 14, 0, TAU); ctx.fill();
  // scarf
  ctx.fillStyle = e.accent; rr(ctx, -15, -70, 30, 8, 4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -66); ctx.lineTo(19, -50); ctx.lineTo(11, -47); ctx.lineTo(5, -64); ctx.closePath(); ctx.fill();
  // buttons
  ctx.fillStyle = '#2b3440'; ctx.beginPath(); ctx.arc(0, -56, 2.6, 0, TAU); ctx.arc(0, -45, 2.6, 0, TAU); ctx.arc(0, -33, 2.8, 0, TAU); ctx.fill();
  // face
  ctx.fillStyle = '#22262e'; ctx.beginPath(); ctx.arc(-5, -83, 2.2, 0, TAU); ctx.arc(5, -83, 2.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(14, -77); ctx.lineTo(0, -75); ctx.closePath(); ctx.fill();
  // hat
  ctx.fillStyle = '#262d38'; rr(ctx, -15, -94, 30, 5, 2); ctx.fill(); rr(ctx, -10, -110, 20, 17, 3); ctx.fill();
  ctx.fillStyle = e.accent; rr(ctx, -10, -98, 20, 4); ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx, e, t) {
  const s = e.scale || 1, kind = e.kind;
  const pop = Math.min(1, (t - (e.spawnedAt || -10)) * 5);
  let topBase = 58;
  if (e.isBoss) drawAuraRing(ctx, e.x, e.y + 3, 34 * s * 0.82, e.accent, t, true);
  groundShadow(ctx, e.x, e.y + 3, 22 * s, 8 * s, 0.28);

  if (kind === 'gorilla') {
    if (e.bossId === 'gorilla_king') {
      drawGorilla(ctx, e.x, e.y, s, t, e, false);
    } else {
      drawGorilla(ctx, e.x, e.y, s, t, e, false);
    }
    topBase = 108;
  } else if (kind === 'yeti') {
    drawGorilla(ctx, e.x, e.y, s, t, e, true);
    topBase = 108;
  } else if (kind === 'snowman') {
    drawSnowman(ctx, e, t);
    topBase = 100;
  } else {
    const look = enemyLook(e, t);
    const alivePop = Math.min(1, (t - (e.spawnedAt || -10)) * 5);
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(alivePop, alivePop);
    ctx.translate(-e.x, -e.y);
    drawHumanoid(ctx, e.x, e.y, s, look);
    ctx.restore();
  }

  if (e.state === 'windup' || e.state === 'cast') {
    // Small charge glint so players can read an incoming attack.
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = e.accent;
    ctx.beginPath(); ctx.arc(e.x, e.y - topBase * s - 4, 4.5 + Math.sin(t * 22) * 1.5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // status effects
  if (e.frozenUntil > t) {
    const top = e.y - (topBase + 6) * s;
    ctx.save();
    ctx.fillStyle = 'rgba(150,225,255,0.32)';
    ctx.strokeStyle = 'rgba(225,250,255,0.8)'; ctx.lineWidth = 3;
    const w = 56 * s, h = (topBase + 16) * s;
    rr(ctx, e.x - w / 2, top, w, h, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(e.x - w * 0.25, top + h * 0.2); ctx.lineTo(e.x - w * 0.05, top + h * 0.42); ctx.moveTo(e.x + w * 0.28, top + h * 0.5); ctx.lineTo(e.x + w * 0.12, top + h * 0.72); ctx.stroke();
    // snow cap
    ctx.fillStyle = 'rgba(245,252,255,0.92)';
    rr(ctx, e.x - w * 0.42, top - 4, w * 0.84, 9, 4); ctx.fill();
    ctx.restore();
  }
  if (e.burnUntil > t) {
    const by = e.y - topBase * s - 6;
    for (let i = 0; i < 3; i++) {
      const fx = e.x - 14 + i * 14, fh = 13 + Math.sin(t * 12 + i * 2) * 5;
      ctx.fillStyle = i === 1 ? '#ffd166' : '#ff6b2c';
      ctx.beginPath(); ctx.moveTo(fx - 6, by); ctx.quadraticCurveTo(fx - 2, by - fh * 0.6, fx, by - fh); ctx.quadraticCurveTo(fx + 2, by - fh * 0.5, fx + 6, by); ctx.closePath(); ctx.fill();
    }
  }
  drawEnemyLabel(ctx, e, t, topBase);
}

function drawEnemyLabel(ctx, e, t, topBase) {
  const s = e.scale || 1;
  const pop = Math.min(1, (t - (e.spawnedAt || -10)) * 5);
  const top = e.y - (topBase + 8) * s * pop - 10;
  if (e.isBoss) {
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 13px Nunito, sans-serif';
    const title = `◆ ${e.name}  ·  Lv. ${e.level}`;
    const tw = ctx.measureText(title).width;
    ctx.fillStyle = 'rgba(7,18,30,0.82)';
    rr(ctx, e.x - tw / 2 - 10, top - 13, tw + 20, 21, 10); ctx.fill();
    ctx.fillStyle = '#ffe6a3'; ctx.fillText(title, e.x, top - 2);
    // health bar
    const w = 128, h = 9;
    ctx.fillStyle = 'rgba(5,15,26,0.85)'; rr(ctx, e.x - w / 2 - 2, top + 12, w + 4, h + 4, 6); ctx.fill();
    ctx.fillStyle = '#3a1f1f'; rr(ctx, e.x - w / 2, top + 14, w, h, 4); ctx.fill();
    const pct = clamp(e.hp / e.maxHp, 0, 1);
    const g = ctx.createLinearGradient(e.x - w / 2, 0, e.x + w / 2, 0);
    g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#ff5a4a');
    ctx.fillStyle = g; rr(ctx, e.x - w / 2, top + 14, Math.max(2, w * pct), h, 4); ctx.fill();
    ctx.restore();
  } else if (e.aggro || e.hp < e.maxHp) {
    const w = 52;
    ctx.save();
    ctx.fillStyle = 'rgba(5,15,26,0.78)'; rr(ctx, e.x - w / 2 - 2, top, w + 4, 8, 4); ctx.fill();
    ctx.fillStyle = '#ff6b5a'; rr(ctx, e.x - w / 2, top + 2, Math.max(1, w * clamp(e.hp / e.maxHp, 0, 1)), 4, 2); ctx.fill();
    ctx.font = '800 10px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const txt = `${e.name} · Lv.${e.level}`;
    const tw = ctx.measureText(txt).width;
    ctx.fillStyle = 'rgba(5,16,28,0.72)'; rr(ctx, e.x - tw / 2 - 7, top - 18, tw + 14, 16, 8); ctx.fill();
    ctx.fillStyle = '#ffe9dd'; ctx.fillText(txt, e.x, top - 10);
    ctx.restore();
  }
}

// ===========================================================================
// Player + boats
// ===========================================================================
function drawBoat(ctx, x, y, dir, color, accent, t, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dir);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(4,24,40,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 6, 48, 18, 0, 0, TAU); ctx.fill();
  // hull
  ctx.fillStyle = '#80512f';
  ctx.beginPath();
  ctx.moveTo(46, 0);
  ctx.quadraticCurveTo(30, -19, 8, -19); ctx.lineTo(-28, -17);
  ctx.quadraticCurveTo(-44, -9, -44, 0);
  ctx.quadraticCurveTo(-44, 9, -28, 17); ctx.lineTo(8, 19);
  ctx.quadraticCurveTo(30, 19, 46, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4b2d18'; ctx.lineWidth = 3.5; ctx.stroke();
  // deck
  ctx.fillStyle = '#c38f55';
  rr(ctx, -32, -10, 62, 20, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(90,55,28,0.45)'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 11 - 2, -9); ctx.lineTo(i * 11 - 2, 9); ctx.stroke(); }
  // accent rail
  ctx.strokeStyle = accent; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-34, -9); ctx.lineTo(14, -9); ctx.stroke();
  // mast + sail
  ctx.fillStyle = '#5a3a22'; rr(ctx, -5, -66, 7, 62, 3); ctx.fill();
  const billow = Math.sin(t * 3.2) * 3;
  ctx.fillStyle = '#fbf6e8';
  ctx.beginPath();
  ctx.moveTo(2, -63); ctx.quadraticCurveTo(42 + billow, -46, 38, -8); ctx.lineTo(2, -12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,80,60,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.moveTo(2, -26); ctx.quadraticCurveTo(28 + billow, -24, 36 + billow * 0.4, -14); ctx.lineTo(2, -18); ctx.closePath(); ctx.fill();
  // flag
  const wave = Math.sin(t * 5) * 2.5;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-2, -66); ctx.lineTo(19, -59 + wave); ctx.lineTo(-2, -52); ctx.closePath(); ctx.fill();
  // bow spar
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(58, 0); ctx.stroke();
  ctx.restore();
}

