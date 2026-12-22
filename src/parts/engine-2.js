// Small shared helpers used by engine + UI
function addFloatText(game, x, y, text, color = '#ffffff', size = 18, life = 1.0) {
  game.floatTexts.push({ x, y, text, color, size, life, maxLife: life });
  if (game.floatTexts.length > 60) game.floatTexts.shift();
}
function addFx(game, fx) { game.fx.push(fx); if (game.fx.length > 120) game.fx.shift(); }
function ringFx(game, x, y, r0, r1, color, width = 8, life = 0.35) {
  addFx(game, { kind: 'ring', x, y, r0, r1, color, width, life, maxLife: life });
}
function burst(game, x, y, color, count = 10, speed = 170, size = 4, life = 0.5, opts = {}) {
  for (let i = 0; i < count; i++) {
    const a = rand(TAU), sp = speed * rand(0.25, 1);
    const lf = life * rand(0.55, 1);
    game.particles.push({
      x: x + rand(-6, 6), y: y + rand(-6, 6), vx: Math.cos(a) * sp + (opts.vx || 0), vy: Math.sin(a) * sp + (opts.vy || 0),
      life: lf, maxLife: lf, size: size * rand(0.6, 1.3), color: Array.isArray(color) ? pick(color) : color,
      drag: opts.drag ?? 0.9, gravity: opts.gravity || 0, shape: opts.shape || 'circle',
    });
  }
  if (game.particles.length > 420) game.particles.splice(0, game.particles.length - 420);
}
function shake(game, amount) { game.shake = Math.min(18, Math.max(game.shake, amount)); }
function schedule(game, delay, fn) { game.delayed.push({ at: game.time + Math.max(0, delay), fn }); }
function addTelegraph(game, tg) {
  const start = tg.start ?? game.time;
  const until = tg.until ?? (start + (tg.duration || 0.8));
  game.telegraphs.push({ ...tg, start, until });
}
function spawnPickup(game, obj) {
  game.pickups.push({ id: uid('pk'), type: 'coin', life: 60, seed: rand(100), ...obj });
}

function clampToIsland(isl, x, y, maxNorm = 0.95) {
  const nx = (x - isl.x) / isl.rx, ny = (y - isl.y) / isl.ry;
  const n = Math.hypot(nx, ny);
  if (n <= maxNorm) return { x, y };
  const f = maxNorm / n;
  return { x: isl.x + nx * f * isl.rx, y: isl.y + ny * f * isl.ry };
}

// ===========================================================================
// Runtime methods (movement, sailing, combat, AI, quests, shop, loop)
// ===========================================================================
function attachGameMethods(game) {
  const isBlocked = () => Boolean(game.hooks.isBlocked?.());

  // -----------------------------------------------------------------------
  // Main update
  // -----------------------------------------------------------------------
  game.update = (dt) => {
    game.time += dt;
    if (!game.state) { updateCamera(game, dt); return; }
    const s = game.state, p = s.player;
    s.playTime += dt;

    updatePlayer(game, dt);
    updateCamera(game, dt);
    updateDelayed(game, dt);
    updateEnemies(game, dt);
    updateProjectiles(game, dt);
    updateTelegraphs(game, dt);
    updatePickups(game, dt);
    updateParticles(game, dt);
    updateFx(game, dt);
    updateSpawns(game);
    updateBossBar(game);

    // Fruit stock rotates every 3 minutes
    if (now() - s.fruitStockAt > 180000) {
      s.fruitStock = pickStock(game, false);
      s.fruitStockAt = now();
      game.notify('The Fruit Dealer restocked! New powers are in stock.', 'info');
    }
    // Auto-save every 10 seconds
    game._saveTimer = (game._saveTimer || 0) + dt;
    if (game._saveTimer > 10) { game._saveTimer = 0; game.save(); }
  };

  // -----------------------------------------------------------------------
  // Player movement + sailing
  // -----------------------------------------------------------------------
  function updatePlayer(game, dt) {
    const s = game.state, p = s.player;
    const isl = ISLANDS[s.currentIsland];
    if (p.hp <= 0) {
      if (game.time >= game.playerDeadUntil) respawnPlayer(game);
      return;
    }
    // Passive regeneration
    const inCombat = game.time - p.lastCombatAt < 5;
    p.energy = Math.min(maxEnergyOf(p), p.energy + (inCombat ? 5 : 11) * dt);
    if (!inCombat) p.hp = Math.min(maxHpOf(p), p.hp + maxHpOf(p) * 0.03 * dt);

    const keys = game.input.keys;
    let mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0) + game.input.joyX;
    let my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0) + game.input.joyY;
    if (Math.abs(mx) < 0.08) mx = 0;
    if (Math.abs(my) < 0.08) my = 0;
    const mag = Math.hypot(mx, my);
    if (mag > 1) { mx /= mag; my /= mag; }
    const moving = mag > 0.05;

    if (game.playerMode === 'sail') {
      updateSailing(game, dt, mx, my, moving);
      return;
    }

    const sprint = keys.has('shift');
    const speed = 288 * (sprint ? 1.32 : 1);
    if (moving) {
      const nx = p.x + mx * speed * dt, ny = p.y + my * speed * dt;
      const pos = clampToIsland(isl, nx, ny, 0.965);
      p.x = pos.x; p.y = pos.y;
      p.walk += dt * (sprint ? 13 : 10.5);
      if (!game.input.mouse.active || game.input.touch) p.dir = Math.atan2(my, mx);
    } else {
      p.walk = 0;
    }
    if (game.input.mouse.active && !game.input.touch) {
      const wm = screenToWorld(game, game.input.mouse.sx, game.input.mouse.sy);
      p.dir = Math.atan2(wm.y - p.y, wm.x - p.x);
    } else if (game.input.touch) {
      const target = nearestEnemy(game, 620, true);
      if (target) p.dir = Math.atan2(target.y - p.y, target.x - p.x);
    }

    // Held basic attack (desktop mouse hold or touch attack button)
    if (game.input.mouse.down || game.input.basicHeld) game.useBasic();

    // Footstep dust while sprinting
    if (moving && sprint && Math.random() < dt * 18) {
      burst(game, p.x, p.y + 2, 'rgba(240,230,200,0.55)', 1, 30, 3.5, 0.35, { vy: -12 });
    }
    // Burn tick (player can burn only from future hazards; kept for completeness)
    // Find nearby NPC
    let best = null, bd = 108;
    for (const npc of game.npcs) {
      const d = dist(p.x, p.y, npc.x, npc.y);
      if (d < bd) { bd = d; best = npc; }
    }
    game.nearestNpc = best;
  }

  function updateSailing(game, dt, mx, my, moving) {
    const s = game.state, p = s.player;
    const boat = BOATS[p.boat] || BOATS.dinghy;
    p.boatScale = 1.0 + (BOAT_ORDER.indexOf(p.boat) * 0.05);
    if (moving) {
      p.dir = Math.atan2(my, mx);
      const speed = boat.speed;
      const nx = clamp(p.x + mx * speed * dt, 50, WORLD.w - 50);
      const ny = clamp(p.y + my * speed * dt, 50, WORLD.h - 50);
      // Entering an island's shore docks automatically.
      let hitIsland = null;
      for (const id of ISLAND_ORDER) {
        const isl = ISLANDS[id];
        if (islandNorm(isl, nx, ny) <= 1.012) { hitIsland = isl; break; }
      }
      if (hitIsland) {
        dockAt(game, hitIsland, { x: nx, y: ny });
        return;
      }
      p.x = nx; p.y = ny;
      p.walk += dt * 6;
      // Wake
      if (Math.random() < dt * 26) {
        burst(game, p.x - Math.cos(p.dir) * 40, p.y - Math.sin(p.dir) * 40, 'rgba(230,248,255,0.7)', 2, 38, 3.2, 0.55, { vx: -Math.cos(p.dir) * 30, vy: -Math.sin(p.dir) * 30 });
      }
    }
    // Discover nearby islands
    let nearest = null, nd = 99;
    for (const id of ISLAND_ORDER) {
      const isl = ISLANDS[id];
      const n = islandNorm(isl, p.x, p.y);
      if (n < nd) { nd = n; nearest = isl; }
      if (!s.discovered.includes(id) && n <= 1.86) {
        s.discovered.push(id);
        game.notify(`New island discovered: ${isl.name}! ${islandRangeText(isl)}`, 'island');
        addFloatText(game, isl.x, isl.y - isl.ry - 20, `Discovered: ${isl.name}`, '#ffe08a', 22, 2.2);
        sfx.play('quest');
        ringFx(game, isl.x, isl.y, isl.rx * 0.9, isl.rx * 1.25, '#ffe08a', 10, 0.9);
      }
    }
    game.sailTarget = nearest && nd < 2.2 ? nearest : null;
    if (Math.random() < dt * 5) p.lastCombatAt = -99;
  }

  game.toggleBoat = () => {
    if (!game.state || game.playerDeadUntil > game.time) return;
    const s = game.state, p = s.player;
    const isl = ISLANDS[s.currentIsland];
    if (game.playerMode === 'sail') {
      let best = null, bd = 99;
      for (const id of ISLAND_ORDER) {
        const cand = ISLANDS[id];
        const n = islandNorm(cand, p.x, p.y);
        if (n < bd) { bd = n; best = cand; }
      }
      if (best && bd <= 1.62) { dockAt(game, best); }
      else game.notify('Sail closer to an island to dock. Check the map with M.', 'warn');
      return;
    }
    // Launch from the nearest shore in the direction the player is standing
    let dx = p.x - isl.x, dy = p.y - isl.y;
    if (Math.hypot(dx, dy) < 8) { dx = 0; dy = 1; }
    const nx = dx / isl.rx, ny = dy / isl.ry;
    const len = Math.hypot(nx, ny) || 1;
    const th = Math.atan2(ny / len, nx / len);
    p.x = isl.x + Math.cos(th) * isl.rx * 1.17;
    p.y = isl.y + Math.sin(th) * isl.ry * 1.17;
    p.dir = th;
    game.playerMode = 'sail';
    game.nearestNpc = null;
    game.pickups = game.pickups.filter((pk) => pk.type === 'fruit');
    sfx.play('sail');
    burst(game, p.x, p.y, 'rgba(235,250,255,0.85)', 16, 130, 4, 0.6);
    ringFx(game, p.x, p.y, 16, 70, '#d8f4ff', 5, 0.45);
    game.notify(`Set sail on your ${BOATS[p.boat]?.name || 'Dinghy'}! Sail into an island to dock.`, 'info');
    game.save();
  };

  function dockAt(game, isl, fromPoint = null) {
    const s = game.state, p = s.player;
    const pt = fromPoint || { x: p.x, y: p.y };
    let nx = (pt.x - isl.x) / isl.rx, ny = (pt.y - isl.y) / isl.ry;
    let th = Math.hypot(nx, ny) < 0.01 ? Math.PI / 2 : Math.atan2(ny, nx);
    const pos = { x: isl.x + Math.cos(th) * isl.rx * 0.82, y: isl.y + Math.sin(th) * isl.ry * 0.82 };
    game.playerMode = 'land';
    game.sailTarget = null;
    sfx.play('sail');
    ringFx(game, pos.x, pos.y, 10, 52, '#d8f4ff', 5, 0.5);
    if (s.currentIsland !== isl.id) {
      loadIsland(game, isl.id, { pos, announce: true });
    } else {
      const clamped = clampToIsland(isl, pos.x, pos.y, 0.9);
      p.x = clamped.x; p.y = clamped.y; p.dir = th + Math.PI;
      game.notify(`Docked at ${isl.name}`, 'info');
    }
    game.save();
  }

  // -----------------------------------------------------------------------
  // Interaction
  // -----------------------------------------------------------------------
  game.interact = () => {
    if (!game.state) return null;
    if (game.playerMode === 'sail') { game.notify('Dock at an island first, then talk to its people.', 'warn'); return null; }
    if (game.nearestNpc) {
      sfx.play('click');
      game.hooks.openNpc?.(game.nearestNpc);
      return game.nearestNpc;
    }
    return null;
  };

  game.heal = () => {
    const p = game.state.player;
    if (p.hp >= maxHpOf(p) - 0.5 && p.energy >= maxEnergyOf(p) - 0.5) {
      game.notify('You are already in top shape.', 'info');
      return false;
    }
    p.hp = maxHpOf(p); p.energy = maxEnergyOf(p);
    sfx.play('pickup');
    burst(game, p.x, p.y - 24, ['#7ff0a8', '#ffffff', '#58d68d'], 18, 130, 4, 0.8, { vy: -50 });
    ringFx(game, p.x, p.y, 12, 62, '#7ff0a8', 7, 0.5);
    addFloatText(game, p.x, p.y - 70, 'FULLY HEALED', '#8ff5b5', 18, 1.3);
    return true;
  };

  game.addStat = (key) => {
    const p = game.state?.player;
    if (!p || !(key in p.stats) || p.statPoints <= 0) return false;
    const before = key === 'defense' ? maxHpOf(p) : null;
    p.stats[key]++; p.statPoints--;
    if (key === 'defense') p.hp += maxHpOf(p) - before;
    else if (key === 'fruit') p.energy += 2;
    sfx.play('click');
    game.save();
    return true;
  };

  game.resetStats = () => {
    const p = game.state?.player;
    if (!p) return false;
    const spent = Object.values(p.stats).reduce((a, b) => a + b, 0);
    if (!spent) { game.notify('You have no stat points to reset.', 'info'); return false; }
    if (p.beli < 500) { game.notify('Resetting stats costs 500 Beli.', 'warn'); return false; }
    p.beli -= 500;
    p.statPoints += spent;
    p.stats = { melee: 0, defense: 0, sword: 0, fruit: 0 };
    p.hp = Math.min(p.hp, maxHpOf(p)); p.energy = Math.min(p.energy, maxEnergyOf(p));
    sfx.play('buy');
    game.notify('Stats reset. Your points are ready to spend again.', 'good');
    game.save();
    return true;
  };

  // -----------------------------------------------------------------------
  // Camera helpers
  // -----------------------------------------------------------------------
  function updateCamera(game, dt) {
    const cam = game.camera;
    if (!game.state) {
      const isl = ISLANDS.starter;
      cam.x = isl.x + 200 + Math.sin(game.time * 0.13) * 70;
      cam.y = isl.y + 90 + Math.cos(game.time * 0.17) * 34;
      cam.zoom = game.baseZoom * 1.02;
      game.shakeX = 0; game.shakeY = 0; game.shake = 0;
      return;
    }
    const p = game.state.player;
    const targetZoom = game.baseZoom * (game.playerMode === 'sail' ? 0.86 : 1);
    cam.zoom = lerp(cam.zoom, targetZoom, 1 - Math.exp(-dt * 4));
    let lookX = 0, lookY = 0;
    if (game.input.mouse.active && !game.input.touch && game.playerMode !== 'sail') {
      const wm = screenToWorld(game, game.input.mouse.sx, game.input.mouse.sy);
      const dx = wm.x - p.x, dy = wm.y - p.y, l = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, l / 220) * 34;
      lookX = (dx / l) * k; lookY = (dy / l) * k;
    }
    cam.x = lerp(cam.x, p.x + lookX, 1 - Math.exp(-dt * 6));
    cam.y = lerp(cam.y, p.y + lookY, 1 - Math.exp(-dt * 6));
    const halfW = game.view.w / 2 / cam.zoom, halfH = game.view.h / 2 / cam.zoom;
    cam.x = halfW >= WORLD.w / 2 ? WORLD.w / 2 : clamp(cam.x, halfW, WORLD.w - halfW);
    cam.y = halfH >= WORLD.h / 2 ? WORLD.h / 2 : clamp(cam.y, halfH, WORLD.h - halfH);
    game.shake *= Math.exp(-dt * 9);
    if (game.shake < 0.08) game.shake = 0;
    game.shakeX = (Math.random() * 2 - 1) * game.shake;
    game.shakeY = (Math.random() * 2 - 1) * game.shake;
  }

  function screenToWorld(game, sx, sy) {
    const cam = game.camera;
    return { x: cam.x + (sx - game.view.w / 2) / cam.zoom, y: cam.y + (sy - game.view.h / 2) / cam.zoom };
  }

  // -----------------------------------------------------------------------
  // Styles + skills
  // -----------------------------------------------------------------------
  game.setStyle = (style) => {
    const p = game.state?.player;
    if (!p || !['combat', 'sword', 'fruit'].includes(style)) return false;
    if (style === 'sword' && !SWORDS[p.sword]) { game.notify('You need a sword first.', 'warn'); return false; }
    if (style === 'fruit' && !p.fruit) { game.notify('You need a fruit power first. Visit a Fruit Dealer.', 'warn'); return false; }
    p.style = style;
    sfx.play('click');
    return true;
  };

  game.setFruit = (id) => {
    const p = game.state?.player;
    if (!p || !FRUITS[id] || !p.fruitsOwned.includes(id)) return false;
    p.fruit = id; p.style = 'fruit';
    sfx.play('skill');
    ringFx(game, p.x, p.y, 12, 60, FRUITS[id].color, 7, 0.5);
    burst(game, p.x, p.y - 26, FRUITS[id].color, 16, 150, 4, 0.6);
    return true;
  };

  game.setSword = (id) => {
    const p = game.state?.player;
    if (!p || !SWORDS[id] || !p.swordOwned.includes(id)) return false;
    p.sword = id; p.style = 'sword';
    sfx.play('slash');
    return true;
  };

  function activeStyleOf(p) {
    if (p.style === 'fruit' && !p.fruit) return 'combat';
    if (p.style === 'sword' && !SWORDS[p.sword]) return 'combat';
    return p.style;
  }
  function skillColorOf(game, style) {
    const p = game.state.player;
    if (style === 'sword') return SWORDS[p.sword]?.color || '#e6edf5';
    if (style === 'fruit') return (p.fruit && FRUITS[p.fruit]?.color) || '#ff9d5c';
    return '#ffb454';
  }
  function skillDefsOf(game, style) {
    const p = game.state.player;
    if (style === 'combat') return COMBAT_SKILLS;
    if (style === 'sword') return SWORD_SKILLS;
    return p.fruit && FRUITS[p.fruit] ? FRUITS[p.fruit].skills : [];
  }

  game.getSkills = () => {
    if (!game.state) return [];
    const p = game.state.player;
    const style = activeStyleOf(p);
    const color = skillColorOf(game, style);
    return skillDefsOf(game, style).map((d, i) => ({ ...d, key: SKILL_KEYS[i] || '?', index: i, style, color }));
  };

  game.useBasic = () => {
    const s = game.state, p = s?.player;
    if (!p || game.playerMode !== 'land' || p.hp <= 0 || game.time < p.basicReadyAt) return false;
    if (game.time < game.playerDeadUntil) return false;
    const style = activeStyleOf(p);
    const def = { ...BASIC_ATTACKS[style] };
    if (style === 'fruit' && p.energy < def.energy) return false;
    p.basicReadyAt = game.time + def.cd;
    p.energy = Math.max(0, p.energy - (def.energy || 0));
    p.lastCombatAt = game.time;
    castSkill(game, def, style, null);
    return true;
  };

  game.useSkill = (i) => {
    const s = game.state, p = s?.player;
    if (!p || game.playerMode !== 'land' || p.hp <= 0 || game.time < game.playerDeadUntil) return false;
    const style = activeStyleOf(p);
    const def = skillDefsOf(game, style)[i];
    if (!def) return false;
    const readyAt = p.cooldowns[style][i] || 0;
    if (game.time < readyAt) return false;
    if (p.energy < def.energy) {
      game.notify('Not enough energy!', 'warn');
      sfx.play('error');
      return false;
    }
    p.cooldowns[style][i] = game.time + def.cd;
    p.energy -= def.energy;
    p.lastCombatAt = game.time;
    p.aiming = true;
    setTimeout(() => { if (game.state) game.state.player.aiming = false; }, 140);
    castSkill(game, def, style, i);
    return true;
  };

  function nearestEnemy(game, maxDist = 99999, onlyAggro = false, ox = null, oy = null) {
    const p = game.state.player;
    const x = ox ?? p.x, y = oy ?? p.y;
    let best = null, bd = maxDist;
    for (const e of game.enemies) {
      if (e.hp <= 0 || e.dead) continue;
      if (onlyAggro && !e.aggro) continue;
      const d = dist(x, y, e.x, e.y);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  function getAimAngle(game) {
    const p = game.state.player;
    if (game.input.touch) {
      const target = nearestEnemy(game, 620, true) || nearestEnemy(game, 300, false);
      if (target) return Math.atan2(target.y - p.y, target.x - p.x);
      return p.dir;
    }
    if (game.input.mouse.active) {
      const wm = screenToWorld(game, game.input.mouse.sx, game.input.mouse.sy);
      return Math.atan2(wm.y - p.y, wm.x - p.x);
    }
    return p.dir;
  }

  function getAimPoint(game, maxRange = 440) {
    const s = game.state, p = s.player, isl = ISLANDS[s.currentIsland];
    let tx, ty;
    if (game.input.touch) {
      const target = nearestEnemy(game, 620, true) || nearestEnemy(game, 420, false);
      if (target) { tx = target.x; ty = target.y; }
      else { tx = p.x + Math.cos(p.dir) * maxRange * 0.65; ty = p.y + Math.sin(p.dir) * maxRange * 0.65; }
    } else if (game.input.mouse.active) {
      const wm = screenToWorld(game, game.input.mouse.sx, game.input.mouse.sy);
      tx = wm.x; ty = wm.y;
    } else {
      tx = p.x + Math.cos(p.dir) * maxRange * 0.65; ty = p.y + Math.sin(p.dir) * maxRange * 0.65;
    }
    let dx = tx - p.x, dy = ty - p.y;
    const l = Math.hypot(dx, dy);
    if (l > maxRange) { tx = p.x + (dx / l) * maxRange; ty = p.y + (dy / l) * maxRange; }
    return clampToIsland(isl, tx, ty, 0.93);
  }

  function castSkill(game, def, style, slot) {
    const s = game.state, p = s.player;
    const t = game.time;
    const aim = getAimAngle(game);
    p.dir = aim;
    const dx = Math.cos(aim), dy = Math.sin(aim);
    const color = skillColorOf(game, style);
    const dmg = def.dmg * styleBonus(p, style);
    const type = def.type;
    const isBasic = slot === null;
    const ox = p.x, oy = p.y - 14;

    switch (type) {
      case 'cone': {
        applyCone(game, p.x, oy, aim, def.range, def.angle, dmg, def, color);
        addFx(game, { kind: 'slash', x: p.x, y: oy, r: def.range * 0.9, arc: def.angle, angle: aim, color, life: 0.2, maxLife: 0.2, width: clamp(12 + def.range * 0.1, 12, 28) });
        if (style === 'combat') burst(game, p.x + dx * 46, oy + dy * 46, color, 5, 150, 3, 0.3);
        sfx.play(style === 'combat' ? 'hit' : 'slash');
        if (!isBasic) shake(game, 1.8);
        break;
      }
      case 'aoe': {
        applyAoe(game, p.x, p.y, def.radius, dmg, def, color);
        ringFx(game, p.x, p.y, 18, def.radius, color, 9, 0.4);
        burst(game, p.x, p.y - 10, [color, '#ffffff', color], Math.round(16 + def.radius * 0.06), Math.min(300, 120 + def.radius), 4.5, 0.55);
        addFx(game, { kind: 'ring', x: p.x, y: p.y, r0: def.radius * 0.4, r1: def.radius * 1.08, color: '#ffffff', width: 4, life: 0.28, maxLife: 0.28 });
        if (def.freeze) sfx.play('freeze'); else sfx.play('explode');
        shake(game, 5.5);
        break;
      }
      case 'dash': {
        applyDash(game, aim, def.dist, dmg, def, color, def.endRadius || 0);
        sfx.play('slash');
        shake(game, 3);
        break;
      }
      case 'beam': {
        applyBeam(game, ox, oy, aim, def.length, def.width, dmg, def, color);
        addFx(game, { kind: 'beam', x: ox, y: oy, angle: aim, length: def.length, width: def.width, color, life: 0.26, maxLife: 0.26 });
        burst(game, ox + dx * def.length * 0.7, oy + dy * def.length * 0.7, [color, '#ffffff'], 12, 190, 4, 0.45);
        sfx.play(def.dmg >= 80 ? 'explode' : 'skill');
        shake(game, 4);
        break;
      }
      case 'projectile': {
        spawnProjectile(game, {
          friendly: true, x: ox + dx * 28, y: oy + dy * 28, vx: dx * def.speed, vy: dy * def.speed,
          radius: def.radius || 16, life: def.life || 0.8, dmg, def, color, style, pierce: Boolean(def.pierce),
          homing: Boolean(def.homing), explosionColor: color,
          shape: def.shape || (def.radius >= 30 ? 'fist' : 'orb'),
        });
        sfx.play(isBasic ? 'shoot' : (def.speed > 750 ? 'shoot' : 'skill'));
        break;
      }
      case 'lob': {
        const target = getAimPoint(game, 460);
        const d = Math.max(80, dist(p.x, p.y, target.x, target.y));
        const dur = Math.max(0.3, d / 520);
        spawnProjectile(game, {
          friendly: true, arc: true, x: ox, y: oy, vx: (target.x - ox) / dur, vy: (target.y - oy) / dur,
          tx: target.x, ty: target.y, h: 0, life: dur, radius: 15, dmg, def, color, style,
          explodeRadius: def.radius, shape: 'bomb', dark: '#2a1820',
        });
        addTelegraph(game, { shape: 'circle', x: target.x, y: target.y, radius: def.radius, color, friendly: true, start: t, until: t + dur });
        sfx.play('shoot');
        break;
      }
      case 'rain': {
        const target = getAimPoint(game, 480);
        const count = def.count || 5;
        const spread = def.spread || 140;
        for (let i = 0; i < count; i++) {
          const offA = rand(TAU), offR = i === 0 ? 0 : Math.sqrt(Math.random()) * spread;
          let tx = target.x + Math.cos(offA) * offR, ty = target.y + Math.sin(offA) * offR * 0.8;
          const isl = ISLANDS[s.currentIsland];
          const c = clampToIsland(isl, tx, ty, 0.92); tx = c.x; ty = c.y;
          const delay = i * 0.13;
          addTelegraph(game, {
            shape: 'circle', x: tx, y: ty, radius: def.radius, color, friendly: true,
            start: t + delay, until: t + delay + 0.68,
            onTrigger: () => {
              if (game.state !== s) return;
              applyAoe(game, tx, ty, def.radius, dmg, def, color);
              ringFx(game, tx, ty, 12, def.radius * 1.05, color, 8, 0.35);
              burst(game, tx, ty, [color, '#ffffff', '#ffb347'], 14, 210, 4.5, 0.55);
              if (i === 0) sfx.play('explode');
              shake(game, 3.5);
            },
          });
        }
        sfx.play('skill');
        break;
      }
      case 'barrage': {
        const count = def.count || 5;
        const spread = def.spread ?? 0.44;
        const speed = def.speed || 760;
        const baseAim = aim;
        for (let i = 0; i < count; i++) {
          schedule(game, i * 0.065, () => {
            if (game.state !== s || s.player.hp <= 0) return;
            const a = baseAim + (count === 1 ? 0 : (i / (count - 1) - 0.5) * spread);
            const pp = s.player;
            spawnProjectile(game, {
              friendly: true, x: pp.x + Math.cos(a) * 26, y: pp.y - 16 + Math.sin(a) * 26,
              vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, radius: def.radius || 12, life: 1.5,
              dmg, def, color, style, pierce: false, homing: Boolean(def.homing), shape: 'orb',
            });
          });
        }
        sfx.play('shoot');
        break;
      }
      default: break;
    }
  }

