function drawCoral(ctx, s, seed) {
  ctx.scale(s, s);
  const cols = ['#ff7d9c', '#ffb55c', '#7a6bff', '#4fe0cf'];
  const c = cols[seed % cols.length];
  groundShadow(ctx, 4, 2, 24, 7, 0.18);
  ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.moveTo(0, -16); ctx.lineTo(-16, -34); ctx.moveTo(0, -22); ctx.lineTo(15, -42); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-16, -34); ctx.lineTo(-24, -48); ctx.moveTo(15, -42); ctx.lineTo(24, -52); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.arc(-24, -48, 4, 0, TAU); ctx.arc(24, -52, 4, 0, TAU); ctx.arc(0, -30, 4, 0, TAU); ctx.fill();
}

function drawDeadTree(ctx, s, seed, t) {
  ctx.scale(s, s);
  groundShadow(ctx, 4, 2, 24, 8);
  ctx.strokeStyle = '#2e2326'; ctx.lineCap = 'round';
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-3, -46); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-3, -26); ctx.lineTo(-22, -44); ctx.moveTo(-22, -44); ctx.lineTo(-28, -62);
  ctx.moveTo(-2, -34); ctx.lineTo(18, -56); ctx.moveTo(18, -56); ctx.lineTo(24, -70);
  ctx.moveTo(-3, -46); ctx.lineTo(-8, -68);
  ctx.stroke();
  const glow = 0.5 + 0.5 * Math.sin(t * 3 + seed);
  ctx.fillStyle = `rgba(255,107,44,${0.5 + glow * 0.4})`;
  ctx.shadowColor = '#ff6b2c'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(-28, -62, 4, 0, TAU); ctx.arc(24, -70, 4, 0, TAU); ctx.arc(-8, -68, 3, 0, TAU); ctx.fill();
  ctx.shadowBlur = 0;
}

function drawTower(ctx, s, theme) {
  ctx.scale(s, s);
  groundShadow(ctx, 6, 3, 36, 10, 0.25);
  const base = theme === 'marine' ? '#889dae' : '#646d7a';
  const dark = theme === 'marine' ? '#5e7384' : '#434a55';
  ctx.fillStyle = base;
  rr(ctx, -24, -72, 48, 72, 3); ctx.fill();
  ctx.fillStyle = dark;
  for (let i = 0; i < 4; i++) ctx.fillRect(-24 + i * 14, -82, 9, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(8, -72, 16, 72);
  ctx.fillStyle = '#ffd76a';
  rr(ctx, -6, -56, 12, 18, 5); ctx.fill();
  ctx.fillStyle = '#3c2f2a';
  rr(ctx, -9, -20, 18, 20, 2); ctx.fill();
  // flag
  ctx.strokeStyle = '#4b3a2c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(0, -112); ctx.stroke();
  ctx.fillStyle = theme === 'marine' ? '#3f78b5' : '#c43b3b';
  ctx.beginPath(); ctx.moveTo(0, -112); ctx.lineTo(26, -105); ctx.lineTo(0, -96); ctx.closePath(); ctx.fill();
}

function drawCrystal(ctx, s, seed, theme, t = 0) {
  ctx.scale(s, s);
  groundShadow(ctx, 4, 2, 26, 8, 0.2);
  const pal = theme === 'underwater' ? ['#62f0e0', '#2fb9d6', '#b8fff4'] : ['#c39bff', '#8c6bff', '#ecdcff'];
  const cols = [pal[1], pal[0], pal[2]];
  [[-16, -34, -10], [2, -58, 0], [17, -38, 11]].forEach(([dx, h, tilt], i) => {
    ctx.save();
    ctx.translate(dx, 0);
    ctx.rotate((tilt * Math.PI) / 180);
    ctx.fillStyle = cols[i];
    ctx.beginPath();
    ctx.moveTo(-9, 0); ctx.lineTo(-10, h + 10); ctx.lineTo(0, h); ctx.lineTo(10, h + 12); ctx.lineTo(8, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(-5, h + 8); ctx.lineTo(0, h + 2); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill();
    ctx.restore();
  });
  const sh = 0.5 + 0.5 * Math.sin(t * 2 + seed);
  if (sh > 0.6) {
    ctx.fillStyle = `rgba(255,255,255,${(sh - 0.6) * 1.2})`;
    ctx.beginPath(); ctx.arc(2, -62, 3, 0, TAU); ctx.fill();
  }
}

function drawFountain(ctx, s, t) {
  ctx.scale(s, s);
  groundShadow(ctx, 4, 4, 46, 13, 0.2);
  ctx.fillStyle = '#cfd6db';
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7fd2f0';
  ctx.beginPath(); ctx.ellipse(0, -1, 35, 11, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#bfc8cf';
  rr(ctx, -9, -34, 18, 34, 4); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -34, 21, 8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#9be2f8';
  ctx.beginPath(); ctx.ellipse(0, -35, 16, 5.5, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(200,245,255,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + t * 0.4;
    const r = 16 + Math.sin(t * 3 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, -40);
    ctx.quadraticCurveTo(Math.cos(a) * r, -58, Math.cos(a) * r * 1.1, -24 + Math.sin(t * 4 + i) * 3);
    ctx.stroke();
  }
}

function drawBush(ctx, s, th, seed) {
  ctx.scale(s, s);
  groundShadow(ctx, 4, 2, 24, 7, 0.16);
  ctx.fillStyle = th.dark;
  ctx.beginPath(); ctx.arc(-14, -8, 14, 0, TAU); ctx.arc(12, -8, 15, 0, TAU); ctx.arc(0, -16, 16, 0, TAU); ctx.fill();
  ctx.fillStyle = th.ground;
  ctx.beginPath(); ctx.arc(-7, -14, 11, 0, TAU); ctx.arc(8, -13, 10, 0, TAU); ctx.fill();
  const flower = ['#ff8fa8', '#ffe27a', '#ffffff', '#c9a7ff'][seed % 4];
  ctx.fillStyle = flower;
  ctx.beginPath(); ctx.arc(-7, -18, 3.5, 0, TAU); ctx.arc(10, -16, 3.5, 0, TAU); ctx.arc(1, -8, 3, 0, TAU); ctx.fill();
}

// ===========================================================================
// NPCs, stalls, and the blocky humanoid base used by nearly every character
// ===========================================================================
const NPC_COLORS = { quest: '#ffcf5c', healer: '#69e39a', fruit: '#ff8a5c', sword: '#b9c9dd', boat: '#63c5ff' };
const NPC_HATS = { quest: 'tricorn', healer: 'cap', fruit: 'bandana', sword: 'bandana', boat: 'marine' };
const NPC_SKINS = ['#f2bd93', '#d79a6c', '#b87a50', '#8a5a3a', '#f6cfae'];

function drawNPC(ctx, npc, t, game) {
  const color = NPC_COLORS[npc.role] || '#ffcf5c';
  if (npc.role !== 'quest') drawStall(ctx, npc.x, npc.y, color);
  groundShadow(ctx, npc.x, npc.y + 2, 24, 9);
  const bob = Math.sin(t * 2 + npc.seed) * 1.2;
  const look = {
    body: color, accent: '#fff6df', pants: '#3a3442', shoes: '#241d22', hair: '#4a3426',
    skin: NPC_SKINS[npc.seed % NPC_SKINS.length], hat: NPC_HATS[npc.role] || 'cap',
    facing: 1, walk: 0, bob, idle: t + npc.seed,
    weapon: npc.role === 'sword' ? 'sword' : null, swordColor: '#dbe7f2',
    orbColor: npc.role === 'fruit' ? '#ff8a4c' : null,
  };
  drawHumanoid(ctx, npc.x, npc.y, 1.05, look);

  if (npc.marker) {
    const by = npc.y - 118 + Math.sin(t * 3 + npc.seed) * 3;
    ctx.save();
    ctx.fillStyle = 'rgba(6,20,32,0.78)';
    ctx.beginPath(); ctx.arc(npc.x, by, 14, 0, TAU); ctx.fill();
    ctx.strokeStyle = npc.markerColor || '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = npc.markerColor || '#ffffff';
    ctx.font = '900 17px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(npc.marker, npc.x, by + 1);
    ctx.restore();
  }
  drawNameTag(ctx, npc.x, npc.y + 26, npc.name, '#fff8e6', 'rgba(5,20,32,0.72)');
}

function drawStall(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y - 4);
  groundShadow(ctx, 0, 4, 38, 11, 0.22);
  // poles
  ctx.strokeStyle = '#6f4a2c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-32, -72); ctx.lineTo(-32, -8); ctx.moveTo(32, -72); ctx.lineTo(32, -8); ctx.stroke();
  // back shelf and wares
  ctx.fillStyle = 'rgba(26,22,32,0.55)';
  rr(ctx, -27, -42, 54, 22, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  rr(ctx, -22, -40, 44, 5, 2); ctx.fill();
  // canopy
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-41, -76); ctx.lineTo(41, -76); ctx.lineTo(34, -96); ctx.lineTo(-34, -96); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 19 - 6, -74); ctx.lineTo(i * 19 + 3, -74); ctx.lineTo(i * 19 + 6 + 2, -98); ctx.lineTo(i * 19 - 3 + 2, -98); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // scalloped edge
  ctx.fillStyle = color;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 17, -75, 8.5, 0, Math.PI); ctx.fill(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-41, -76); ctx.lineTo(41, -76); ctx.stroke();
  ctx.restore();
}

function drawNameTag(ctx, x, y, text, color = '#fff', bg = 'rgba(6,20,32,0.72)', size = 12) {
  ctx.save();
  ctx.font = `800 ${size}px Nunito, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = bg;
  rr(ctx, x - w / 2, y - 10, w, 20, 10); ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

// Generic blocky character. (x,y) is the feet position. Options:
// body, accent, pants, shoes, hair, skin, hat, facing, walk, bob, idle, hood,
// glowEyes, weapon, swordColor, orbColor, shield, wings, wingsColor, cape,
// capeColor, monkey, crown, darkAura, bulk, trident, staff, cannon, saw.
function drawHumanoid(ctx, x, y, s, o) {
  const f = o.facing === -1 ? -1 : 1;
  ctx.save();
  ctx.translate(x, y + (o.bob || 0));
  ctx.scale(f * s, s);
  const sw = Math.sin(o.walk || 0);
  const idle = o.idle || 0;
  const body = o.body || '#d64545';
  const accent = o.accent || '#ffd166';
  const skin = o.skin || '#f2bd93';

  if (o.wings) {
    ctx.fillStyle = o.wingsColor || 'rgba(255,255,255,0.85)';
    const flap = Math.sin(idle * 3) * 3;
    ctx.beginPath(); ctx.moveTo(-12, -38); ctx.quadraticCurveTo(-40, -62 - flap, -46, -30); ctx.quadraticCurveTo(-32, -28, -12, -20); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -38); ctx.quadraticCurveTo(40, -62 + flap, 46, -30); ctx.quadraticCurveTo(32, -28, 12, -20); ctx.closePath(); ctx.fill();
  }
  if (o.cape) {
    ctx.fillStyle = o.capeColor || '#8c2f39';
    ctx.beginPath();
    ctx.moveTo(-14, -40); ctx.lineTo(14, -40);
    ctx.quadraticCurveTo(26 + Math.sin(idle * 2.2) * 4, -14, 20, 6);
    ctx.lineTo(-22, 6); ctx.quadraticCurveTo(-28 + Math.sin(idle * 2.2) * 4, -16, -14, -40);
    ctx.closePath(); ctx.fill();
  }
  if (o.tail) {
    ctx.strokeStyle = o.body; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-9, -24); ctx.quadraticCurveTo(-30, -28, -26 + Math.sin(idle * 4) * 4, -50); ctx.stroke();
  }

  // legs
  ctx.fillStyle = o.pants || '#3a3442';
  rr(ctx, -11 + sw * 2.5, -18, 9, 18, 3); ctx.fill();
  rr(ctx, 2 - sw * 2.5, -18, 9, 18, 3); ctx.fill();
  ctx.fillStyle = o.shoes || '#241d22';
  rr(ctx, -12 + sw * 2.5, -5, 11, 5, 2.5); ctx.fill();
  rr(ctx, 1 - sw * 2.5, -5, 11, 5, 2.5); ctx.fill();

  // torso
  const bw = o.bulk ? 20 : 15;
  ctx.fillStyle = body;
  rr(ctx, -bw, -43, bw * 2, 29, 8); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  rr(ctx, 2, -43, bw - 2, 29, 7); ctx.fill();
  // belt / sash
  ctx.fillStyle = accent;
  rr(ctx, -bw, -21, bw * 2, 6, 2.5); ctx.fill();
  if (o.apron) {
    ctx.fillStyle = o.apron;
    rr(ctx, -10, -39, 20, 23, 5); ctx.fill();
  }
  if (o.armor) {
    ctx.fillStyle = o.armor;
    ctx.beginPath(); ctx.moveTo(-bw + 2, -42); ctx.lineTo(bw - 2, -42); ctx.lineTo(bw - 5, -28); ctx.lineTo(0, -22); ctx.lineTo(-bw + 5, -28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.moveTo(-bw + 5, -41); ctx.lineTo(-2, -41); ctx.lineTo(-6, -27); ctx.lineTo(-bw + 7, -29); ctx.closePath(); ctx.fill();
  }

  // arms
  const armSwing = sw * 3;
  ctx.fillStyle = o.arms || body;
  rr(ctx, -bw - 7, -41 + armSwing * 0.4, 8, 24, 4); ctx.fill();
  rr(ctx, bw - 1, -41 - armSwing * 0.4, 8, 24, 4); ctx.fill();
  ctx.fillStyle = o.gloves || skin;
  ctx.beginPath(); ctx.arc(-bw - 3, -17 + armSwing * 0.4, 4.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(bw + 3, -17 - armSwing * 0.4, 4.5, 0, TAU); ctx.fill();

  // shield (left side)
  if (o.shield) {
    ctx.fillStyle = o.shield; ctx.beginPath(); ctx.ellipse(-bw - 8, -28, 9, 13, 0.15, 0, TAU); ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(-bw - 8, -28, 3, 0, TAU); ctx.fill();
  }

  // head
  if (o.hood) {
    ctx.fillStyle = o.hoodColor || body;
    ctx.beginPath(); ctx.arc(0, -53, 15, 0, TAU); ctx.fill();
    ctx.fillStyle = skin;
    rr(ctx, -9, -60, 19, 18, 7); ctx.fill();
  } else {
    ctx.fillStyle = skin;
    rr(ctx, -11, -64, 22, 21, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    rr(ctx, 4, -64, 7, 21, 6); ctx.fill();
    if (o.monkey) {
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(-12, -56, 6, 0, TAU); ctx.arc(12, -56, 6, 0, TAU); ctx.fill();
      ctx.fillStyle = o.accent || '#e6b27a';
      ctx.beginPath(); ctx.ellipse(0, -49, 9, 7, 0, 0, TAU); ctx.fill();
    }
  }

  // eyes (glowing for dark creatures / bosses)
  if (o.glowEyes) {
    ctx.fillStyle = o.eyeColor || accent;
    ctx.shadowColor = o.eyeColor || accent; ctx.shadowBlur = 8;
    rr(ctx, -7, -55, 6, 3, 1.5); ctx.fill();
    rr(ctx, 2, -55, 6, 3, 1.5); ctx.fill();
    ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = '#1b1a22';
    ctx.beginPath(); ctx.arc(-4, -53, 2.3, 0, TAU); ctx.arc(5, -53, 2.3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(-3.2, -53.8, 0.8, 0, TAU); ctx.arc(5.8, -53.8, 0.8, 0, TAU); ctx.fill();
  }

  // hair + headgear
  drawHeadgear(ctx, o, accent);

  // emblems / extras
  if (o.monkey) {
    ctx.fillStyle = '#6b4226';
    rr(ctx, -10, -66, 20, 6, 3); ctx.fill();
  }

  // held items (right hand)
  const wx = bw + 4, wy = -21;
  if (o.saw) {
    ctx.save();
    ctx.translate(wx + 2, wy - 4);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#5d6470'; rr(ctx, -3, -8, 6, 22, 2); ctx.fill();
    ctx.translate(0, -26); ctx.rotate(idle * 14);
    ctx.fillStyle = o.accent || '#ff5a3c';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a + 0.18) * 22, Math.sin(a + 0.18) * 22);
      ctx.lineTo(Math.cos(a + 0.36) * 13, Math.sin(a + 0.36) * 13);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#cfd6e2'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6d7684'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
    ctx.restore();
  } else if (o.trident) {
    ctx.save(); ctx.translate(wx + 3, wy + 8); ctx.rotate(-0.12 + Math.sin(idle * 2) * 0.04);
    ctx.strokeStyle = '#8b95a3'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -66); ctx.stroke();
    ctx.strokeStyle = o.accent || '#7fffe1'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-11, -52); ctx.lineTo(-11, -68); ctx.moveTo(0, -64); ctx.lineTo(0, -78); ctx.moveTo(11, -52); ctx.lineTo(11, -68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, -54); ctx.quadraticCurveTo(0, -46, 11, -54); ctx.stroke();
    ctx.restore();
  } else if (o.cannon) {
    ctx.fillStyle = '#4e5867'; rr(ctx, wx - 2, wy - 15, 17, 12, 4); ctx.fill();
    ctx.fillStyle = '#2d3542'; ctx.beginPath(); ctx.arc(wx + 14, wy - 9, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = o.accent || '#ff5a3c'; ctx.shadowColor = o.accent || '#ff5a3c'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(wx + 15, wy - 9, 3, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  } else if (o.weapon === 'sword') {
    ctx.save();
    ctx.translate(wx + 1, wy);
    ctx.rotate(-0.42 + Math.sin(idle * 2) * 0.05 + (o.swing || 0));
    ctx.fillStyle = '#4a3426'; rr(ctx, -2.5, -4, 5, 14, 2); ctx.fill();
    ctx.fillStyle = accent; rr(ctx, -8, -7, 16, 4, 2); ctx.fill();
    ctx.fillStyle = o.swordColor || '#e6edf5';
    ctx.beginPath(); ctx.moveTo(-3, -7); ctx.lineTo(3, -7); ctx.lineTo(4, -52); ctx.lineTo(0, -61); ctx.lineTo(-3, -52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(-1.5, -9); ctx.lineTo(0.5, -9); ctx.lineTo(0.5, -50); ctx.lineTo(-0.5, -54); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (o.orbColor) {
    const bobO = Math.sin(idle * 3) * 3;
    const g = ctx.createRadialGradient(wx + 2, wy - 2 + bobO, 1, wx + 2, wy - 2 + bobO, 13);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, o.orbColor); g.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = g; ctx.shadowColor = o.orbColor; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(wx + 2, wy - 2 + bobO, 10, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  } else if (o.staff) {
    ctx.strokeStyle = '#4c3a52'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(wx + 2, 2); ctx.lineTo(wx + 2, -56); ctx.stroke();
    ctx.fillStyle = accent; ctx.shadowColor = accent; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(wx + 2, -60, 7, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  }

  // extra glow layer for magma / lightning bosses
  if (o.glow) {
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(0, -34, 4, 0, -34, 52);
    gr.addColorStop(0, o.glow); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, -34, 52, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

function drawHeadgear(ctx, o, accent) {
  const hair = o.hair || '#3b2a23';
  switch (o.hat) {
    case 'tricorn': {
      ctx.fillStyle = hair; rr(ctx, -11, -67, 22, 8, 4); ctx.fill();
      ctx.fillStyle = '#28232d';
      ctx.beginPath(); ctx.moveTo(-22, -64); ctx.quadraticCurveTo(0, -76, 22, -64); ctx.quadraticCurveTo(10, -68, 0, -67); ctx.quadraticCurveTo(-10, -68, -22, -64); ctx.closePath(); ctx.fill();
      rr(ctx, -11, -78, 22, 12, 4); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-21, -65); ctx.quadraticCurveTo(0, -74, 21, -65); ctx.stroke();
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, -72, 2.6, 0, TAU); ctx.fill();
      break;
    }
    case 'marine': {
      ctx.fillStyle = hair; rr(ctx, -11, -66, 22, 7, 3); ctx.fill();
      ctx.fillStyle = '#f6f8fb'; rr(ctx, -12, -76, 24, 12, 5); ctx.fill();
      ctx.fillStyle = accent; rr(ctx, -16, -67, 32, 5, 2.5); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -71, 2.4, 0, TAU); ctx.fill();
      break;
    }
    case 'bandana': {
      ctx.fillStyle = hair; rr(ctx, -11, -67, 22, 7, 3); ctx.fill();
      ctx.fillStyle = accent; rr(ctx, -12, -67, 24, 8, 4); ctx.fill();
      ctx.beginPath(); ctx.moveTo(11, -63); ctx.lineTo(22, -60); ctx.lineTo(18, -54); ctx.lineTo(10, -59); ctx.closePath(); ctx.fill();
      break;
    }
    case 'cap': {
      ctx.fillStyle = hair; rr(ctx, -11, -67, 22, 7, 3); ctx.fill();
      ctx.fillStyle = o.body || '#4d5870'; rr(ctx, -12, -74, 24, 9, 4); ctx.fill();
      ctx.fillStyle = accent; rr(ctx, -3, -66, 20, 4, 2); ctx.fill();
      break;
    }
    case 'chef': {
      ctx.fillStyle = '#fbf8f2'; rr(ctx, -12, -66, 24, 6, 3); ctx.fill();
      rr(ctx, -14, -86, 28, 20, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(-9, -85, 8, 0, TAU); ctx.arc(9, -85, 8, 0, TAU); ctx.arc(0, -89, 9, 0, TAU); ctx.fill();
      break;
    }
    case 'crown': {
      ctx.fillStyle = hair; rr(ctx, -11, -67, 22, 7, 3); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(-13, -65); ctx.lineTo(-15, -82); ctx.lineTo(-6, -74); ctx.lineTo(0, -86); ctx.lineTo(6, -74); ctx.lineTo(15, -82); ctx.lineTo(13, -65); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(0, -72, 2.5, 0, TAU); ctx.fill();
      break;
    }
    case 'helmet': {
      ctx.fillStyle = o.helmetColor || '#aeb9c7';
      ctx.beginPath(); ctx.arc(0, -55, 13.5, Math.PI, TAU); ctx.fill();
      rr(ctx, -13.5, -57, 27, 7, 2); ctx.fill();
      ctx.fillStyle = accent; rr(ctx, -2.5, -58, 5, 13, 2); ctx.fill();
      if (o.crest) {
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.moveTo(-3, -67); ctx.quadraticCurveTo(-10, -84, 4, -82); ctx.quadraticCurveTo(12, -80, 10, -67); ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'tophat': {
      ctx.fillStyle = '#20202a';
      rr(ctx, -17, -67, 34, 5, 2.5); ctx.fill();
      rr(ctx, -11, -86, 22, 21, 3); ctx.fill();
      ctx.fillStyle = accent; rr(ctx, -11, -71, 22, 4); ctx.fill();
      break;
    }
    case 'icecrown': {
      ctx.fillStyle = hair; rr(ctx, -11, -67, 22, 7, 4); ctx.fill();
      ctx.fillStyle = '#c9efff'; ctx.shadowColor = '#5bb8ff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(-13, -64); ctx.lineTo(-16, -84); ctx.lineTo(-6, -74); ctx.lineTo(-1, -90); ctx.lineTo(4, -74); ctx.lineTo(15, -85); ctx.lineTo(13, -64); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -72, 2.5, 0, TAU); ctx.fill();
      break;
    }
    case 'halo': {
      ctx.fillStyle = hair; rr(ctx, -11, -67, 22, 7, 4); ctx.fill();
      ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3.5; ctx.shadowColor = '#ffe27a'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(0, -80, 15, 5, 0, 0, TAU); ctx.stroke(); ctx.shadowBlur = 0;
      break;
    }
    case 'horns': {
      ctx.fillStyle = hair; rr(ctx, -11, -67, 22, 7, 4); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(-10, -63); ctx.quadraticCurveTo(-24, -70, -17, -86); ctx.quadraticCurveTo(-14, -73, -5, -67); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -63); ctx.quadraticCurveTo(24, -70, 17, -86); ctx.quadraticCurveTo(14, -73, 5, -67); ctx.closePath(); ctx.fill();
      break;
    }
    case 'fin': {
      ctx.fillStyle = o.accent || '#7fffe1';
      ctx.beginPath(); ctx.moveTo(-2, -64); ctx.lineTo(0, -86); ctx.lineTo(10, -68); ctx.lineTo(16, -66); ctx.lineTo(2, -60); ctx.closePath(); ctx.fill();
      break;
    }
    case 'fishcrown': {
      ctx.fillStyle = hair; rr(ctx, -11, -67, 22, 7, 4); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.moveTo(-4, -64); ctx.lineTo(0, -86); ctx.lineTo(9, -68); ctx.lineTo(16, -66); ctx.lineTo(2, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(-13, -64); ctx.lineTo(-14, -78); ctx.lineTo(-6, -71); ctx.lineTo(0, -80); ctx.lineTo(6, -71); ctx.lineTo(14, -79); ctx.lineTo(13, -64); ctx.closePath(); ctx.fill();
      break;
    }
    case 'mask': {
      ctx.fillStyle = '#2c2f3a'; rr(ctx, -12, -67, 24, 8, 4); ctx.fill();
      ctx.fillStyle = '#cfd6e2'; rr(ctx, -12, -64, 24, 19, 7); ctx.fill();
      ctx.fillStyle = '#2c2f3a'; rr(ctx, -8, -56, 16, 4, 2); ctx.fill();
      ctx.fillStyle = o.accent || '#ff5a3c'; ctx.beginPath(); ctx.arc(-4, -54, 1.6, 0, TAU); ctx.arc(4, -54, 1.6, 0, TAU); ctx.fill();
      break;
    }
    case 'cyborg': {
      ctx.fillStyle = '#7d8999'; ctx.beginPath(); ctx.arc(0, -55, 13, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = '#aab6c4'; rr(ctx, -13, -58, 26, 5, 2); ctx.fill();
      ctx.fillStyle = o.accent || '#ff5a3c'; ctx.shadowColor = o.accent || '#ff5a3c'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(4, -54, 3.4, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#4a5565'; ctx.beginPath(); ctx.moveTo(8, -67); ctx.lineTo(11, -84); ctx.lineTo(14, -67); ctx.closePath(); ctx.fill();
      break;
    }
    case 'lightning': {
      ctx.fillStyle = '#f8f4e6';
      ctx.beginPath(); ctx.moveTo(-12, -63); ctx.lineTo(-18, -76); ctx.lineTo(-6, -70); ctx.lineTo(-2, -86); ctx.lineTo(4, -70); ctx.lineTo(16, -80); ctx.lineTo(11, -63); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3.5; ctx.shadowColor = '#ffe27a'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(0, -82, 15, 4.5, 0, 0, TAU); ctx.stroke(); ctx.shadowBlur = 0;
      break;
    }
    default: {
      if (o.hood) break;
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.moveTo(-11.5, -58); ctx.quadraticCurveTo(-13, -70, 0, -69); ctx.quadraticCurveTo(13, -70, 11.5, -58); ctx.quadraticCurveTo(5, -63, -11.5, -58); ctx.closePath(); ctx.fill();
    }
  }
}

