  // -----------------------------------------------------------------------
  // Player damage shapes
  // -----------------------------------------------------------------------
  function applyCone(game, cx, cy, angle, range, arc, dmg, def, color) {
    for (const e of game.enemies.slice()) {
      if (e.dead || e.hp <= 0) continue;
      const dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy);
      if (d > range + e.radius * 0.8) continue;
      const da = Math.abs(angleDiff(angle, Math.atan2(dy, dx)));
      const tol = arc / 2 + Math.atan2(e.radius, Math.max(d, 1)) * 0.8;
      if (da > tol) continue;
      hitEnemy(game, e, dmg, def, color);
    }
  }

  function applyAoe(game, cx, cy, radius, dmg, def, color, hitSet = null, opts = {}) {
    let hits = 0;
    for (const e of game.enemies.slice()) {
      if (e.dead || e.hp <= 0) continue;
      if (hitSet && hitSet.has(e.id)) continue;
      if (dist(cx, cy, e.x, e.y) > radius + e.radius * 0.7) continue;
      hitSet?.add(e.id);
      hitEnemy(game, e, dmg, def, color, opts);
      hits++;
    }
    return hits;
  }

  function applyBeam(game, ox, oy, angle, length, width, dmg, def, color) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    for (const e of game.enemies.slice()) {
      if (e.dead || e.hp <= 0) continue;
      const rx = e.x - ox, ry = e.y - oy;
      const proj = clamp(rx * dx + ry * dy, 0, length);
      const px = ox + dx * proj, py = oy + dy * proj;
      if (dist(px, py, e.x, e.y) > width / 2 + e.radius + 8) continue;
      hitEnemy(game, e, dmg, def, color);
    }
  }

  function applyLine(game, x1, y1, x2, y2, width, dmg, def, color, hitSet) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    for (const e of game.enemies.slice()) {
      if (e.dead || e.hp <= 0 || hitSet.has(e.id)) continue;
      const rx = e.x - x1, ry = e.y - y1;
      const proj = clamp(rx * ux + ry * uy, 0, len);
      const px = x1 + ux * proj, py = y1 + uy * proj;
      if (dist(px, py, e.x, e.y) > width / 2 + e.radius) continue;
      hitSet.add(e.id);
      hitEnemy(game, e, dmg, def, color);
    }
  }

  function applyDash(game, angle, distance, dmg, def, color, endRadius) {
    const s = game.state, p = s.player, isl = ISLANDS[s.currentIsland];
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const sx = p.x, sy = p.y;
    let d = distance;
    for (let i = 0; i < 10; i++) {
      const ex = sx + dx * d, ey = sy + dy * d;
      if (islandNorm(isl, ex, ey) <= 0.93) break;
      d *= 0.84;
    }
    const ex = sx + dx * d, ey = sy + dy * d;
    const hitSet = new Set();
    applyLine(game, sx, sy, ex, ey, Math.max(58, endRadius * 0.6), dmg, def, color, hitSet);
    // Trail of particles
    const steps = Math.max(3, Math.floor(d / 34));
    for (let i = 0; i < steps; i++) {
      const k = i / steps;
      addFx(game, { kind: 'slash', x: sx + dx * d * k, y: sy - 16 + dy * d * k, r: 26, arc: 1.7, angle, color, life: 0.26, maxLife: 0.26, width: 10 });
    }
    for (let i = 0; i < 12; i++) {
      burst(game, sx + dx * d * rand(0.1, 1), sy - 16 + dy * d * rand(0.1, 1), [color, '#ffffff'], 2, 70, 3.5, 0.4);
    }
    p.x = ex; p.y = ey;
    p.invulnUntil = Math.max(p.invulnUntil, game.time + 0.18);
    if (endRadius > 0) {
      applyAoe(game, ex, ey, endRadius, dmg, def, color, hitSet);
      ringFx(game, ex, ey, 14, endRadius, color, 9, 0.38);
      burst(game, ex, ey - 10, [color, '#ffffff', color], 16, 240, 4.5, 0.5);
      shake(game, 4.5);
      if (endRadius > 120) sfx.play('explode');
    }
  }

  function spawnProjectile(game, o) {
    const pr = {
      friendly: true, shape: 'orb', radius: 14, life: 0.9, speed: 700, pierce: false, homing: false,
      hitIds: new Set(), dead: false, ...o,
    };
    pr.maxLife = pr.life;
    game.projectiles.push(pr);
    return pr;
  }

  // -----------------------------------------------------------------------
  // Damage to enemies + rewards
  // -----------------------------------------------------------------------
  function applyStatuses(game, e, def) {
    const t = game.time;
    if (def.freeze) {
      const dur = def.freeze * (e.isBoss ? 0.4 : 1);
      e.frozenUntil = Math.max(e.frozenUntil, t + dur);
      e.slowUntil = Math.max(e.slowUntil, e.frozenUntil);
    }
    if (def.slow) e.slowUntil = Math.max(e.slowUntil, t + def.slow);
    if (def.burn) {
      e.burnUntil = Math.max(e.burnUntil, t + 3.2);
      e.nextBurnAt = Math.min(e.nextBurnAt || 1e9, t + 0.65);
    }
  }

  function hitEnemy(game, e, dmg, def, color, opts = {}) {
    if (e.dead || e.hp <= 0) return 0;
    const s = game.state, p = s.player;
    const amount = Math.max(1, Math.round(dmg * rand(0.94, 1.06)));
    e.hp -= amount;
    e.lastHitAt = game.time;
    if (!e.aggro) {
      e.aggro = true; e.state = 'chase';
      if (e.isBoss) { e.patternReadyAt = game.time + 0.8; e.basicReadyAt = game.time + 0.9; }
    }
    const top = e.isBoss ? 54 * (e.scale || 1) + (['gorilla', 'yeti'].includes(e.kind) ? 74 * (e.scale || 1) : 0) : 48 * (e.scale || 1);
    const size = clamp(15 + Math.log10(amount + 1) * 3.2, 15, 26);
    addFloatText(game, e.x + rand(-10, 10), e.y - top - 8, (opts.dot ? '' : '') + fmt(amount), opts.dot ? '#ffb35c' : (color || '#fff1d6'), size, 0.72);
    if (def) {
      applyStatuses(game, e, def);
      if (def.lifesteal) {
        const before = p.hp;
        p.hp = Math.min(maxHpOf(p), p.hp + amount * def.lifesteal);
        if (p.hp - before > 1 && Math.random() < 0.35) addFloatText(game, p.x + rand(-10, 10), p.y - 74, `+${Math.round(p.hp - before)}`, '#8ff5b5', 16, 0.7);
      }
    }
    if (!opts.dot) {
      burst(game, e.x, e.y - 26, [color || '#ffffff', '#ffffff'], 3, 110, 3, 0.25);
      if (game.time - (game._lastHitSfx || 0) > 0.07) { game._lastHitSfx = game.time; sfx.play('hit'); }
    }
    if (e.hp <= 0) killEnemy(game, e);
    return amount;
  }

  function gainXp(game, amount) {
    const s = game.state, p = s.player;
    if (p.level >= MAX_LEVEL) return 0;
    p.xp += amount;
    let ups = 0;
    while (p.level < MAX_LEVEL && p.xp >= xpNeed(p.level)) {
      p.xp -= xpNeed(p.level);
      p.level++; p.statPoints += 3; ups++;
    }
    if (p.level >= MAX_LEVEL) p.xp = 0;
    if (ups > 0) {
      p.hp = maxHpOf(p); p.energy = maxEnergyOf(p);
      sfx.play('levelup');
      game.notify(`LEVEL UP! You reached Lv. ${p.level}. +${ups * 3} stat points ready to spend.`, 'level');
      addFloatText(game, p.x, p.y - 104, `LEVEL UP!  Lv. ${p.level}`, '#ffe08a', 26, 1.8);
      ringFx(game, p.x, p.y, 16, 112, '#ffe08a', 10, 0.7);
      ringFx(game, p.x, p.y, 8, 70, '#ffffff', 5, 0.5);
      burst(game, p.x, p.y - 28, ['#ffe08a', '#ffffff', '#ffb347'], 26, 220, 5, 1.0, { vy: -70 });
      spawnBosses(game, false);
      refreshNpcMarkers(game);
    }
    return ups;
  }
  game.gainXp = (amount) => gainXp(game, amount);

  function killEnemy(game, e) {
    const s = game.state, p = s.player;
    if (e.dead) return;
    e.dead = true; e.hp = 0;
    const colors = e.isBoss ? ['#ffd166', e.accent, '#ffffff', '#ff8a3d'] : [e.color, e.accent, '#ffffff'];
    burst(game, e.x, e.y - 24, colors, e.isBoss ? 42 : 14, e.isBoss ? 330 : 180, e.isBoss ? 6 : 4, e.isBoss ? 1.0 : 0.55);
    ringFx(game, e.x, e.y, 12, e.isBoss ? 170 : 56, e.isBoss ? '#ffd166' : e.color, e.isBoss ? 12 : 6, e.isBoss ? 0.7 : 0.4);
    shake(game, e.isBoss ? 10 : 2.5);
    sfx.play('explode');

    if (e.isBoss) {
      s.bossDeadAt[e.bossId] = game.time + (e.bossId === 'ice_admiral' ? 60 : BOSS_RESPAWN);
      const xp = Math.round(80 + e.level * 24);
      const beli = Math.round(160 + e.level * 20);
      p.beli += beli;
      addFloatText(game, e.x, e.y - 124, `+${fmt(beli)} Beli`, '#ffd166', 22, 1.5);
      addFloatText(game, e.x, e.y - 96, `+${fmt(xp)} XP`, '#ffe08a', 20, 1.5);
      game.notify(`Defeated ${e.name}! +${fmt(xp)} XP · +${fmt(beli)} Beli`, 'boss');
      gainXp(game, xp);
      questProgress(game, e.bossId, e);
      // Fruit drop: guaranteed the first time, 30% afterwards
      if (!s.firstBossKills.includes(e.bossId) || Math.random() < 0.3) {
        if (!s.firstBossKills.includes(e.bossId)) s.firstBossKills.push(e.bossId);
        const fid = weightedFruit([], true, game);
        spawnPickup(game, { type: 'fruit', fruitId: fid, x: e.x + rand(-18, 18), y: e.y + rand(26, 48), life: 9999 });
        addFloatText(game, e.x, e.y - 158, `${FRUITS[fid].name} Fruit dropped!`, '#ffe08a', 23, 2.4);
        sfx.play('levelup');
      }
      for (let i = 0; i < 6; i++) spawnPickup(game, { type: 'coin', amount: Math.max(3, Math.round(beli * 0.055)), x: e.x + rand(-58, 58), y: e.y + rand(22, 64), life: 40 });
      const def = BOSSES[e.bossId];
      if (def?.final) {
        s.victoryShown = true;
        schedule(game, 1.25, () => { game.hooks.onVictory?.(); });
      }
    } else {
      const xp = Math.round(5 + e.level * 1.3);
      const beli = Math.round(3 + e.level * 0.9);
      p.beli += beli;
      addFloatText(game, e.x, e.y - 56, `+${fmt(xp)} XP`, '#ffe08a', 15, 0.9);
      gainXp(game, xp);
      questProgress(game, e.enemyId, e);
      game.pendingSpawns.push({ islandId: e.islandId, enemyId: e.enemyId, at: game.time + RESPAWN_SECONDS });
      const r = Math.random();
      if (r < 0.22) spawnPickup(game, { type: 'heal', x: e.x + rand(-14, 14), y: e.y + rand(14, 34), life: 30 });
      else if (r < 0.95) {
        const coins = 1 + (Math.random() < 0.35 ? 1 : 0);
        for (let i = 0; i < coins; i++) spawnPickup(game, { type: 'coin', amount: Math.max(2, Math.round(4 + e.level * 0.8)), x: e.x + rand(-20, 20), y: e.y + rand(12, 36), life: 40 });
      } else {
        spawnPickup(game, { type: 'fruit', fruitId: weightedFruit([], false, game), x: e.x, y: e.y + 24, life: 120 });
        addFloatText(game, e.x, e.y - 82, 'Mystery Fruit!', '#ffe08a', 19, 1.8);
      }
    }
    game.enemies = game.enemies.filter((x) => x !== e);
    refreshNpcMarkers(game);
    if (game.activeBoss === e) game.activeBoss = null;
  }

  function damagePlayer(game, amount, opts = {}) {
    const s = game.state, p = s.player, t = game.time;
    if (!s || game.playerMode !== 'land' || p.hp <= 0 || t < p.invulnUntil) return 0;
    const dmg = Math.max(1, Math.round(amount * defenseMultOf(p)));
    p.hp -= dmg;
    p.invulnUntil = t + (opts.iframe ?? 0.32);
    p.lastCombatAt = t;
    if (p.hp <= 0) p.hp = 0;
    addFloatText(game, p.x + rand(-8, 8), p.y - 76, `-${fmt(dmg)}`, '#ff6b6b', 20, 0.9);
    shake(game, opts.shake ?? 6);
    sfx.play('hurt');
    burst(game, p.x, p.y - 26, ['#ff6b6b', '#ffb3b3'], 8, 130, 3.5, 0.4);
    if (opts.knock && opts.fromX !== undefined) {
      const a = Math.atan2(p.y - opts.fromY, p.x - opts.fromX);
      const isl = ISLANDS[s.currentIsland];
      p.x += Math.cos(a) * opts.knock; p.y += Math.sin(a) * opts.knock;
      const c = clampToIsland(isl, p.x, p.y, 0.92); p.x = c.x; p.y = c.y;
    }
    if (p.hp <= 0) playerDie(game);
    return dmg;
  }

  function playerDie(game) {
    const s = game.state, p = s.player;
    p.hp = 0;
    game.playerDeadUntil = game.time + 1.9;
    game.playerMode = 'land';
    const lost = Math.floor(p.beli * 0.1);
    p.beli -= lost;
    game.notify(`You were defeated! Lost ${fmt(lost)} Beli and washed back to shore.`, 'danger');
    sfx.play('boss');
    shake(game, 13);
    ringFx(game, p.x, p.y, 10, 96, '#ff6b6b', 9, 0.65);
    burst(game, p.x, p.y - 24, ['#ff6b6b', '#ffffff'], 20, 200, 4.5, 0.8);
    game.activeBoss = null;
    setTimeout(() => { if (game.state === s) game.save(); }, 0);
  }

  function respawnPlayer(game) {
    const s = game.state, p = s.player;
    if (!s) return;
    p.hp = maxHpOf(p); p.energy = maxEnergyOf(p);
    p.invulnUntil = game.time + 2; p.lastCombatAt = -99;
    const isl = ISLANDS[s.currentIsland];
    const c = clampToIsland(isl, dockPoint(isl).x, dockPoint(isl).y, 0.86);
    p.x = c.x; p.y = c.y;
    snapCamera(game);
    for (const e of game.enemies) {
      e.aggro = false; e.hp = e.maxHp; e.windupKind = null;
      e.state = e.isBoss ? 'idle' : 'return';
      if (e.isBoss) { e.patternReadyAt = game.time + 2; e.basicReadyAt = game.time + 2; }
    }
    for (const tg of game.telegraphs) tg.cancelled = true;
    game.telegraphs = [];
    burst(game, p.x, p.y - 24, ['#7ff0a8', '#ffffff'], 16, 120, 4, 0.7, { vy: -40 });
    ringFx(game, p.x, p.y, 12, 64, '#7ff0a8', 7, 0.5);
    game.notify('You wake up at the shore, fully rested.', 'info');
  }

  // -----------------------------------------------------------------------
  // Enemy AI
  // -----------------------------------------------------------------------
  function updateDelayed(game, dt) {
    if (!game.delayed.length) return;
    const due = [], rest = [];
    for (const d of game.delayed) (d.at <= game.time ? due : rest).push(d);
    game.delayed = rest;
    for (const d of due) {
      try { d.fn(); } catch (err) { console.error(err); }
    }
  }

  function beginAggro(game, e) {
    const t = game.time;
    e.aggro = true; e.state = 'chase'; e.lastHitAt = t;
    if (e.isBoss) {
      e.patternReadyAt = t + 1.5; e.basicReadyAt = t + 1.25; e.patternIdx = 0;
      if (!e.introShown) {
        e.introShown = true;
        sfx.play('boss');
        shake(game, 6);
        game.notify(`Boss encounter: ${e.name} · Lv. ${e.level}!`, 'boss');
        addFloatText(game, e.x, e.y - 168, e.name.toUpperCase(), e.accent, 25, 2.2);
        ringFx(game, e.x, e.y, 40, e.radius * 4.4, e.accent, 10, 0.85);
      }
    } else {
      e.attackReadyAt = Math.max(e.attackReadyAt, t + (e.ranged ? 0.5 : 0.25));
    }
  }

  function updateEnemies(game, dt) {
    const s = game.state, p = s.player, t = game.time;
    for (const e of game.enemies.slice()) {
      if (e.dead || e.hp <= 0) continue;
      // Damage over time (burn)
      if (e.burnUntil > t && t >= e.nextBurnAt) {
        e.nextBurnAt = t + 0.8;
        hitEnemy(game, e, e.maxHp * 0.018 + 4, null, '#ff9a4d', { dot: true });
        if (e.dead) continue;
      }
      if (t < e.frozenUntil) continue;
      const slowMult = t < e.slowUntil ? 0.55 : 1;
      const isl = ISLANDS[e.islandId] || ISLANDS[s.currentIsland];

      if (e.aggro) {
        if (p.hp <= 0 || game.playerMode !== 'land' || s.currentIsland !== e.islandId || dist(p.x, p.y, e.x, e.y) > 1150) {
          e.aggro = false; e.windupKind = null;
          e.state = e.isBoss ? 'idle' : 'return';
          if (e.isBoss) { e.hp = e.maxHp; e.patternReadyAt = t + 2; e.basicReadyAt = t + 2; e.charge = null; }
          continue;
        }
      } else {
        if (e.state === 'return') {
          const hx = e.homeX - e.x, hy = e.homeY - e.y, hd = Math.hypot(hx, hy);
          if (hd < 18) { e.state = 'idle'; e.hp = e.maxHp; }
          else {
            e.x += (hx / hd) * e.speed * 0.8 * dt * slowMult;
            e.y += (hy / hd) * e.speed * 0.8 * dt * slowMult;
            e.dir = Math.atan2(hy, hx);
            e.walkPhase += dt * 7;
            const c = clampToIsland(isl, e.x, e.y, 0.9); e.x = c.x; e.y = c.y;
          }
        }
        const canAggro = p.hp > 0 && game.playerMode === 'land' && s.currentIsland === e.islandId && (e.isBoss || t >= (game.safeUntil || 0));
        if (canAggro && dist(p.x, p.y, e.x, e.y) <= e.aggroRange) beginAggro(game, e);
        else continue;
      }

      if (e.isBoss) updateBoss(game, e, dt, slowMult);
      else updateNormalEnemy(game, e, dt, slowMult);
    }
  }

  function updateNormalEnemy(game, e, dt, slowMult) {
    const s = game.state, p = s.player, t = game.time, isl = ISLANDS[e.islandId];
    if (e.state === 'windup') {
      if (t >= e.windupUntil) {
        e.windupUntil = 0;
        const d = dist(p.x, p.y, e.x, e.y);
        if (e.windupKind === 'melee') {
          if (d <= e.attackRange + 34) {
            damagePlayer(game, e.dmg, { iframe: 0.3, shake: 4 });
            addFx(game, { kind: 'slash', x: e.x, y: e.y - 24, r: e.attackRange * 0.8, arc: 1.5, angle: Math.atan2(p.y - e.y, p.x - e.x), color: '#ff8a6b', life: 0.18, maxLife: 0.18, width: 10 });
          }
        } else {
          const a = Math.atan2(p.y - e.y, p.x - e.x);
          const sp = 310 + Math.min(120, e.level * 0.15);
          spawnProjectile(game, {
            friendly: false, x: e.x + Math.cos(a) * (e.radius + 10), y: e.y - 24 + Math.sin(a) * (e.radius + 10),
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, radius: 12, color: e.accent, life: 1.7, dmg: e.dmg * 0.9, shape: 'orb',
          });
          sfx.play('shoot');
        }
        e.state = 'chase'; e.windupKind = null;
        e.attackReadyAt = t + rand(1.25, 1.65) + (e.ranged ? 0.35 : 0);
      }
      return;
    }

    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
    e.dir = Math.atan2(dy, dx);
    if (d > e.attackRange - 10) {
      const sp = e.speed * slowMult;
      const nx = e.x + (dx / d) * sp * dt, ny = e.y + (dy / d) * sp * dt;
      const c = clampToIsland(isl, nx, ny, 0.9); e.x = c.x; e.y = c.y;
      e.walkPhase += dt * 9 * slowMult;
    } else {
      e.walkPhase = 0;
    }
    if (t >= e.attackReadyAt && d <= e.attackRange + 14) {
      e.state = 'windup';
      e.windupKind = e.ranged ? 'ranged' : 'melee';
      const dur = e.ranged ? 0.62 : 0.42;
      e.windupUntil = t + dur;
      addTelegraph(game, { shape: 'circle', x: e.x, y: e.y, radius: Math.max(34, e.radius + 20), color: '#ff6a5a', friendly: false, start: t, until: t + dur });
    }
  }

  function updateBoss(game, e, dt, slowMult) {
    const s = game.state, p = s.player, t = game.time, isl = ISLANDS[e.islandId];

    if (e.state === 'charge') {
      const c = e.charge;
      if (!c) { e.state = 'chase'; return; }
      const sp = 840;
      const nx = e.x + Math.cos(c.dir) * sp * dt, ny = e.y + Math.sin(c.dir) * sp * dt;
      const clamped = clampToIsland(isl, nx, ny, 0.9);
      const blocked = dist(clamped.x, clamped.y, nx, ny) > 2;
      e.x = clamped.x; e.y = clamped.y; e.walkPhase += dt * 14; e.dir = c.dir;
      if (Math.random() < dt * 45) burst(game, e.x, e.y - 10, [e.accent, e.color, '#ffffff'], 2, 70, 5, 0.4);
      if (!c.hit && dist(p.x, p.y, e.x, e.y) < e.radius + 36) {
        c.hit = true;
        damagePlayer(game, e.dmg * 1.15, { iframe: 0.35, shake: 9, knock: 120, fromX: e.x, fromY: e.y });
      }
      if (blocked || t >= c.until) {
        e.state = 'chase'; e.charge = null;
        e.patternReadyAt = Math.max(e.patternReadyAt, t + 1.4);
        burst(game, e.x, e.y, [e.accent, '#ffffff'], 16, 230, 5, 0.55);
        ringFx(game, e.x, e.y, 16, 90, e.accent, 8, 0.4);
      }
      return;
    }
    if (e.state === 'cast') {
      if (t >= e.castUntil) e.state = 'chase';
      return;
    }

