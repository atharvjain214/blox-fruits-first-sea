    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
    const dir = Math.atan2(dy, dx);
    e.dir = dir;
    if (d > 104) {
      const sp = e.speed * slowMult;
      const nx = e.x + (dx / d) * sp * dt, ny = e.y + (dy / d) * sp * dt;
      const c = clampToIsland(isl, nx, ny, 0.9); e.x = c.x; e.y = c.y;
      e.walkPhase += dt * 8 * slowMult;
    } else e.walkPhase = 0;

    if (t >= e.basicReadyAt && d < 132) {
      e.basicReadyAt = t + rand(1.65, 1.95);
      e.state = 'cast'; e.castUntil = t + 0.42;
      const radius = 132;
      addTelegraph(game, {
        shape: 'circle', x: e.x, y: e.y, radius, color: '#ff6a55', friendly: false, start: t, until: t + 0.62,
        onTrigger: () => {
          if (game.state !== s || e.dead) return;
          if (dist(p.x, p.y, e.x, e.y) <= radius + 14) damagePlayer(game, e.dmg * 0.9, { iframe: 0.3, shake: 6 });
          ringFx(game, e.x, e.y, 20, radius, e.accent, 8, 0.35);
          burst(game, e.x, e.y, [e.accent, '#ffffff'], 12, 200, 4, 0.45);
          sfx.play('explode');
        },
      });
      return;
    }
    if (t >= e.patternReadyAt && d < 640) {
      const pattern = e.patterns[e.patternIdx % e.patterns.length];
      e.patternIdx++;
      bossPattern(game, e, pattern, dir);
    }
  }

  function bossPattern(game, e, pattern, dir) {
    const s = game.state, p = s.player, t = game.time;
    e.state = 'cast';
    if (pattern === 'slam') {
      const tx = p.x, ty = p.y, radius = 152;
      e.castUntil = t + 0.55;
      e.patternReadyAt = t + 2.15;
      addTelegraph(game, {
        shape: 'circle', x: tx, y: ty, radius, color: '#ff6a55', friendly: false, start: t, until: t + 1.05,
        onTrigger: () => {
          if (game.state !== s || e.dead) return;
          if (dist(p.x, p.y, tx, ty) <= radius + 14) damagePlayer(game, e.dmg * 1.2, { iframe: 0.34, shake: 9, knock: 110, fromX: tx, fromY: ty });
          ringFx(game, tx, ty, 22, radius * 1.08, e.accent, 11, 0.45);
          burst(game, tx, ty, [e.accent, '#ffffff', '#ffb347', '#ff7a4d'], 24, 280, 5.5, 0.7);
          shaInBlast(game, e, tx, ty);
          sfx.play('explode');
        },
      });
      addFloatText(game, e.x, e.y - 148, 'SLAM!', '#ffb3a3', 18, 0.8);
    } else if (pattern === 'fan') {
      e.castUntil = t + 0.52;
      e.patternReadyAt = t + 2.3;
      const length = 520;
      addTelegraph(game, {
        shape: 'line', x: e.x, y: e.y, angle: dir, length, width: 130, color: '#ff6a55', friendly: false, start: t, until: t + 0.86,
        onTrigger: () => {
          if (game.state !== s || e.dead) return;
          const n = 9;
          for (let i = 0; i < n; i++) {
            const a = dir + (i / (n - 1) - 0.5) * 1.12;
            spawnProjectile(game, {
              friendly: false, x: e.x + Math.cos(a) * (e.radius + 8), y: e.y - 24 + Math.sin(a) * (e.radius + 8),
              vx: Math.cos(a) * 345, vy: Math.sin(a) * 345, radius: 13, color: e.accent, life: 1.65, dmg: e.dmg * 0.68, shape: 'orb',
            });
          }
          burst(game, e.x + Math.cos(dir) * 30, e.y - 24 + Math.sin(dir) * 30, [e.accent, '#ffffff'], 12, 170, 4, 0.4);
          sfx.play('shoot');
          shake(game, 3.5);
        },
      });
    } else if (pattern === 'charge') {
      e.castUntil = t + 0.8;
      e.patternReadyAt = t + 2.25;
      const length = 430;
      addTelegraph(game, {
        shape: 'line', x: e.x, y: e.y, angle: dir, length, width: 92, color: '#ff6a55', friendly: false, start: t, until: t + 0.9,
        onTrigger: () => {
          if (game.state !== s || e.dead) return;
          e.charge = { dir, until: t + 0.46, hit: false };
          e.state = 'charge';
          sfx.play('slash');
          shake(game, 5);
          burst(game, e.x, e.y, [e.accent, '#ffffff'], 14, 200, 4.5, 0.45);
        },
      });
    } else if (pattern === 'rain') {
      e.castUntil = t + 0.55;
      e.patternReadyAt = t + 2.65;
      const isl = ISLANDS[s.currentIsland];
      const count = 6, radius = 100;
      for (let i = 0; i < count; i++) {
        const a = rand(TAU), r = i === 0 ? 0 : Math.sqrt(Math.random()) * 150;
        let tx = p.x + Math.cos(a) * r, ty = p.y + Math.sin(a) * r * 0.8;
        const c = clampToIsland(isl, tx, ty, 0.9); tx = c.x; ty = c.y;
        const delay = i * 0.14;
        addTelegraph(game, {
          shape: 'circle', x: tx, y: ty, radius, color: '#ff8a45', friendly: false, start: t + delay, until: t + delay + 0.95,
          onTrigger: () => {
            if (game.state !== s || e.dead) return;
            if (dist(p.x, p.y, tx, ty) <= radius + 12) damagePlayer(game, e.dmg * 0.9, { iframe: 0.22, shake: 5 });
            ringFx(game, tx, ty, 12, radius * 1.05, e.accent, 8, 0.35);
            burst(game, tx, ty, [e.accent, '#ffe08a', '#ff8a45'], 14, 220, 4.5, 0.55);
            sfx.play('explode');
            shake(game, 3);
          },
        });
      }
      addFloatText(game, e.x, e.y - 148, 'METEOR RAIN!', '#ffcf9e', 18, 0.9);
    } else {
      e.castUntil = t + 0.4;
      e.patternReadyAt = t + 2.0;
    }
  }

  function shaInBlast(game, e, tx, ty) {
    // Small camera kick when the player is close to a boss blast.
    const p = game.state.player;
    if (dist(p.x, p.y, tx, ty) < 420) shake(game, 8);
  }

  // -----------------------------------------------------------------------
  // Per-frame systems
  // -----------------------------------------------------------------------
  function updateTelegraphs(game, dt) {
    for (const tg of game.telegraphs.slice()) {
      if (tg.done || tg.cancelled) continue;
      if (game.time >= tg.until) {
        tg.done = true;
        if (tg.onTrigger) {
          try { tg.onTrigger(); } catch (err) { console.error(err); }
        }
      }
    }
    if (game.telegraphs.some((tg) => tg.done || tg.cancelled)) game.telegraphs = game.telegraphs.filter((tg) => !tg.done && !tg.cancelled);
  }

  function explodeProjectile(game, pr) {
    const x = pr.arc ? pr.tx : pr.x, y = pr.arc ? pr.ty : pr.y;
    const radius = pr.explodeRadius || 80;
    const s = game.state, p = s.player;
    if (pr.friendly) {
      applyAoe(game, x, y, radius, pr.dmg * 0.88, pr.def, pr.color);
    } else if (game.playerMode === 'land' && p.hp > 0 && dist(p.x, p.y, x, y) <= radius + 14) {
      damagePlayer(game, pr.dmg, { iframe: 0.3, shake: 5 });
    }
    ringFx(game, x, y, 14, radius * 1.06, pr.color, 8, 0.38);
    burst(game, x, y, [pr.color || '#ff8a45', '#ffffff', '#ffb347'], 16, 230, 4.5, 0.55);
    if (game.time - (game._lastBoomSfx || 0) > 0.08) { game._lastBoomSfx = game.time; sfx.play('explode'); }
    shake(game, 4.5);
  }

  function updateProjectiles(game, dt) {
    const s = game.state, p = s.player, t = game.time;
    for (const pr of game.projectiles) {
      if (pr.dead) continue;
      if (pr.arc) {
        pr.x += pr.vx * dt; pr.y += pr.vy * dt;
        pr.life -= dt;
        pr.h = clamp(1 - pr.life / pr.maxLife, 0, 1);
        if (pr.life <= 0) { pr.h = 1; explodeProjectile(game, pr); pr.dead = true; }
        continue;
      }
      pr.life -= dt;
      if (pr.life <= 0) {
        if (pr.explodeRadius) explodeProjectile(game, pr);
        else burst(game, pr.x, pr.y, [pr.color, '#ffffff'], 3, 80, 2.5, 0.25);
        pr.dead = true;
        continue;
      }
      if (pr.homing && pr.friendly) {
        const target = nearestEnemy(game, 460, false, pr.x, pr.y);
        if (target) {
          const speed = Math.hypot(pr.vx, pr.vy) || pr.speed || 600;
          const cur = Math.atan2(pr.vy, pr.vx);
          const want = Math.atan2(target.y - pr.y, target.x - pr.x);
          const diff = angleDiff(cur, want);
          const turn = 5.2 * dt;
          const na = cur + clamp(diff, -turn, turn);
          pr.vx = Math.cos(na) * speed; pr.vy = Math.sin(na) * speed;
        }
      }
      pr.x += pr.vx * dt; pr.y += pr.vy * dt;
      if (pr.x < -60 || pr.x > WORLD.w + 60 || pr.y < -60 || pr.y > WORLD.h + 60) { pr.dead = true; continue; }

      if (pr.friendly) {
        for (const e of game.enemies.slice()) {
          if (e.dead || e.hp <= 0 || pr.hitIds.has(e.id)) continue;
          if (dist(pr.x, pr.y, e.x, e.y - 8) > pr.radius + e.radius * 0.85 + 6) continue;
          pr.hitIds.add(e.id);
          hitEnemy(game, e, pr.dmg, pr.def, pr.color);
          if (pr.explodeRadius) { pr.x = e.x; pr.y = e.y - 8; explodeProjectile(game, pr); pr.dead = true; break; }
          burst(game, pr.x, pr.y, [pr.color, '#ffffff'], 4, 110, 3, 0.25);
          if (!pr.pierce) { pr.dead = true; break; }
        }
      } else if (game.playerMode === 'land' && p.hp > 0 && t >= p.invulnUntil && dist(pr.x, pr.y, p.x, p.y - 6) <= pr.radius + 18) {
        damagePlayer(game, pr.dmg, { iframe: 0.3, shake: 4 });
        burst(game, pr.x, pr.y, [pr.color, '#ffffff'], 5, 120, 3, 0.3);
        pr.dead = true;
      }
    }
    if (game.projectiles.some((pr) => pr.dead)) game.projectiles = game.projectiles.filter((pr) => !pr.dead);
  }

  function updatePickups(game, dt) {
    const s = game.state, p = s.player, t = game.time;
    for (const pk of game.pickups) {
      if (pk.collected) continue;
      pk.life -= dt;
      if (pk.life <= 0) continue;
      if (game.playerMode !== 'land' || p.hp <= 0) continue;
      if (dist(p.x, p.y, pk.x, pk.y) > 52) continue;
      pk.collected = true;
      if (pk.type === 'coin') {
        p.beli += pk.amount;
        addFloatText(game, pk.x, pk.y - 18, `+${pk.amount} Beli`, '#ffd166', 15, 0.8);
        if (t - (game._lastCoinSfx || 0) > 0.07) { game._lastCoinSfx = t; sfx.play('coin'); }
        burst(game, pk.x, pk.y, ['#ffd166', '#fff3b0'], 4, 70, 2.5, 0.3);
      } else if (pk.type === 'heal') {
        p.hp = Math.min(maxHpOf(p), p.hp + maxHpOf(p) * 0.25);
        p.energy = Math.min(maxEnergyOf(p), p.energy + 30);
        addFloatText(game, pk.x, pk.y - 22, '+25% HP', '#8ff5b5', 17, 1.0);
        sfx.play('pickup');
        burst(game, pk.x, pk.y, ['#7ff0a8', '#ffffff'], 8, 100, 3.5, 0.45);
      } else if (pk.type === 'fruit') {
        const fr = FRUITS[pk.fruitId];
        if (!fr) continue;
        const isNew = !p.fruitsOwned.includes(pk.fruitId);
        if (isNew) p.fruitsOwned.push(pk.fruitId);
        addFloatText(game, pk.x, pk.y - 46, isNew ? `NEW FRUIT: ${fr.name}!` : `${fr.name} (already owned)`, fr.color, 22, 1.9);
        if (isNew) game.notify(`You obtained the ${fr.name} Fruit (${fr.rarity})! Open Captain [Tab] to equip it.`, 'fruit');
        else game.notify(`${fr.name} Fruit collected. You already know this power.`, 'info');
        game.hooks.onFruitFound?.(fr);
        sfx.play('quest');
        ringFx(game, pk.x, pk.y, 10, 74, fr.color, 8, 0.55);
        burst(game, pk.x, pk.y - 10, [fr.color, fr.color2, '#ffffff'], 22, 190, 4.5, 0.8, { vy: -50 });
        game.save();
      }
    }
    if (game.pickups.some((pk) => pk.collected || pk.life <= 0)) game.pickups = game.pickups.filter((pk) => !pk.collected && pk.life > 0);
  }

  function updateParticles(game, dt) {
    if (!game.particles.length) return;
    for (const pt of game.particles) {
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      const dragK = Math.pow(pt.drag ?? 0.9, dt * 60);
      pt.vx *= dragK; pt.vy *= dragK;
      pt.vy += (pt.gravity || 0) * dt;
      pt.life -= dt;
    }
    if (game.particles.some((pt) => pt.life <= 0)) game.particles = game.particles.filter((pt) => pt.life > 0);
  }

  function updateFx(game, dt) {
    if (game.fx.length) {
      for (const fx of game.fx) fx.life -= dt;
      if (game.fx.some((fx) => fx.life <= 0)) game.fx = game.fx.filter((fx) => fx.life > 0);
    }
    if (game.floatTexts.length) {
      for (const ft of game.floatTexts) ft.life -= dt;
      if (game.floatTexts.some((ft) => ft.life <= 0)) game.floatTexts = game.floatTexts.filter((ft) => ft.life > 0);
    }
  }

  function updateSpawns(game) {
    const s = game.state;
    if (!s) return;
    if (game.pendingSpawns.length) {
      const keep = [];
      for (const q of game.pendingSpawns) {
        if (q.islandId !== s.currentIsland) continue;
        if (q.at > game.time) { keep.push(q); continue; }
        const isl = ISLANDS[s.currentIsland];
        const grp = isl.enemies.find((g) => g.id === q.enemyId);
        if (!grp) continue;
        const alive = game.enemies.filter((e) => !e.isBoss && e.enemyId === q.enemyId).length;
        if (alive < grp.count) spawnEnemy(game, isl, q.enemyId);
      }
      game.pendingSpawns = keep;
    }
    spawnBosses(game, false);
  }

  function updateBossBar(game) {
    const p = game.state.player, t = game.time;
    let best = null, bd = 9999;
    if (game.playerMode === 'land' && p.hp > 0) {
      for (const e of game.enemies) {
        if (!e.isBoss || !e.aggro || e.dead || e.hp <= 0) continue;
        const d = dist(p.x, p.y, e.x, e.y);
        if (d < 900 && d < bd) { bd = d; best = e; }
      }
    }
    game.activeBoss = best;
  }

  // -----------------------------------------------------------------------
  // Quests
  // -----------------------------------------------------------------------
  game.questStateFor = (islandId) => {
    const s = game.state;
    if (!s) return { mode: 'none' };
    const p = s.player;
    const quests = QUESTS[islandId] || [];
    const active = s.activeQuest;
    const nextIndex = quests.findIndex((q, i) => !s.completedQuests.includes(questKey(islandId, i)));
    const next = nextIndex >= 0 ? { index: nextIndex, quest: quests[nextIndex], locked: p.level < quests[nextIndex].req } : null;
    if (active) {
      if (active.islandId === islandId) {
        return { mode: 'active', active, quest: quests[active.index], next, giver: ISLANDS[islandId]?.giver };
      }
      return { mode: 'busy', active, activeIsland: active.islandId, activeIslandName: ISLANDS[active.islandId]?.name, next, giver: ISLANDS[islandId]?.giver };
    }
    if (!next) return { mode: 'done', giver: ISLANDS[islandId]?.giver };
    return { mode: 'offer', next, nextIndex, giver: ISLANDS[islandId]?.giver };
  };

  function questProgress(game, target, e) {
    const s = game.state;
    const a = s?.activeQuest;
    if (!a || a.ready) return;
    const q = QUESTS[a.islandId]?.[a.index];
    if (!q || q.target !== target) return;
    a.progress = Math.min(q.count, (a.progress || 0) + 1);
    if (a.progress >= q.count) {
      a.ready = true;
      const isl = ISLANDS[a.islandId];
      game.notify(`Quest ready! Return to ${isl.giver.name} on ${isl.name} to claim your reward.`, 'quest');
      sfx.play('quest');
      addFloatText(game, s.player.x, s.player.y - 112, 'QUEST COMPLETE!', '#8ff5b5', 22, 1.8);
      refreshNpcMarkers(game);
      game.save();
    }
  }

  game.acceptQuest = (islandId, index) => {
    const s = game.state;
    if (!s) return false;
    if (s.activeQuest) { game.notify('Finish your current quest first.', 'warn'); return false; }
    const q = QUESTS[islandId]?.[index];
    if (!q) return false;
    if (s.completedQuests.includes(questKey(islandId, index))) return false;
    if (s.player.level < q.req) {
      game.notify(`You need to be Lv. ${q.req} to take this quest.`, 'warn');
      sfx.play('error');
      return false;
    }
    s.activeQuest = { islandId, index, progress: 0, ready: false };
    game.notify(`Quest accepted: Defeat ${q.count} ${targetName(q.target)}.`, 'quest');
    sfx.play('click');
    refreshNpcMarkers(game);
    game.save();
    return true;
  };

  game.claimQuest = () => {
    const s = game.state;
    const a = s?.activeQuest;
    if (!a || !a.ready) return { ok: false };
    const q = QUESTS[a.islandId]?.[a.index];
    if (!q) return { ok: false };
    const key = questKey(a.islandId, a.index);
    if (!s.completedQuests.includes(key)) s.completedQuests.push(key);
    const islandId = a.islandId;
    s.activeQuest = null;
    s.player.beli += q.beli;
    const beforeLevel = s.player.level;
    gainXp(game, q.xp);
    sfx.play('quest');
    game.notify(`Quest complete! +${fmt(q.xp)} XP · +${fmt(q.beli)} Beli`, 'quest');
    addFloatText(game, s.player.x, s.player.y - 98, `+${fmt(q.beli)} Beli`, '#ffd166', 22, 1.6);
    burst(game, s.player.x, s.player.y - 26, ['#ffe08a', '#8ff5b5', '#ffffff'], 22, 200, 4.5, 0.9, { vy: -60 });
    ringFx(game, s.player.x, s.player.y, 14, 92, '#ffe08a', 9, 0.6);
    refreshNpcMarkers(game);
    game.save();
    const qs = game.questStateFor(islandId);
    return { ok: true, quest: q, islandId, xp: q.xp, beli: q.beli, leveled: s.player.level > beforeLevel, next: qs.next || null };
  };

  game.abandonQuest = () => {
    const s = game.state;
    if (!s?.activeQuest) return;
    s.activeQuest = null;
    refreshNpcMarkers(game);
    game.notify('Quest abandoned.', 'info');
    game.save();
  };

  // -----------------------------------------------------------------------
  // Fast travel + shop
  // -----------------------------------------------------------------------
  game.travelTo = (islandId) => {
    const s = game.state;
    if (!s || !ISLANDS[islandId]) return false;
    if (!s.discovered.includes(islandId)) {
      game.notify('You have not discovered that island yet. Sail there first!', 'warn');
      sfx.play('error');
      return false;
    }
    game.playerMode = 'land';
    loadIsland(game, islandId, { pos: dockPoint(ISLANDS[islandId]), announce: true });
    sfx.play('sail');
    game.save();
    return true;
  };

  game.buyFruit = (id) => {
    const s = game.state, p = s?.player, fr = FRUITS[id];
    if (!p || !fr) return { ok: false, msg: 'Unknown fruit.' };
    if (!s.fruitStock.includes(id)) return { ok: false, msg: 'That fruit is no longer in stock.' };
    if (p.fruitsOwned.includes(id)) return { ok: false, msg: 'You already know this fruit power.' };
    if (p.beli < fr.price) { sfx.play('error'); game.notify(`You need ${fmt(fr.price - p.beli)} more Beli for the ${fr.name} Fruit.`, 'warn'); return { ok: false, msg: 'Not enough Beli.' }; }
    p.beli -= fr.price;
    p.fruitsOwned.push(id);
    p.fruit = id; p.style = 'fruit';
    sfx.play('buy');
    game.notify(`You learned the ${fr.name} Fruit! It is equipped and ready to use.`, 'fruit');
    addFloatText(game, p.x, p.y - 96, `${fr.name.toUpperCase()} FRUIT!`, fr.color, 24, 2.0);
    ringFx(game, p.x, p.y, 12, 86, fr.color, 9, 0.6);
    burst(game, p.x, p.y - 28, [fr.color, fr.color2, '#ffffff'], 24, 210, 4.5, 0.9, { vy: -60 });
    game.save();
    return { ok: true, msg: 'Fruit learned!' };
  };

  game.rerollFruits = () => {
    const s = game.state, p = s?.player;
    if (!p) return false;
    if (p.beli < 150) { sfx.play('error'); game.notify('Rerolling the stock costs 150 Beli.', 'warn'); return false; }
    p.beli -= 150;
    rollFruitStock(game, false);
    sfx.play('buy');
    game.notify('The Fruit Dealer rolled a fresh stock!', 'info');
    game.save();
    return true;
  };

  game.buySword = (id) => {
    const s = game.state, p = s?.player, sw = SWORDS[id];
    if (!p || !sw) return { ok: false, msg: 'Unknown blade.' };
    if (p.swordOwned.includes(id)) return { ok: false, msg: 'Already owned.' };
    if (p.level < sw.req) { sfx.play('error'); game.notify(`${sw.name} requires Lv. ${sw.req}.`, 'warn'); return { ok: false, msg: 'Level too low.' }; }
    if (p.beli < sw.price) { sfx.play('error'); game.notify(`You need ${fmt(sw.price - p.beli)} more Beli for ${sw.name}.`, 'warn'); return { ok: false, msg: 'Not enough Beli.' }; }
    p.beli -= sw.price;
    p.swordOwned.push(id); p.sword = id; p.style = 'sword';
    sfx.play('buy');
    game.notify(`${sw.name} purchased and equipped!`, 'good');
    addFloatText(game, p.x, p.y - 92, `${sw.name.toUpperCase()}!`, sw.color, 23, 1.8);
    ringFx(game, p.x, p.y, 12, 74, sw.color, 8, 0.5);
    game.save();
    return { ok: true, msg: 'Sword equipped!' };
  };

  game.buyBoat = (id) => {
    const s = game.state, p = s?.player, bt = BOATS[id];
    if (!p || !bt) return { ok: false, msg: 'Unknown boat.' };
    if (p.boatsOwned.includes(id)) return { ok: false, msg: 'Already owned.' };
    if (p.beli < bt.price) { sfx.play('error'); game.notify(`You need ${fmt(bt.price - p.beli)} more Beli for the ${bt.name}.`, 'warn'); return { ok: false, msg: 'Not enough Beli.' }; }
    p.beli -= bt.price;
    p.boatsOwned.push(id); p.boat = id;
    sfx.play('buy');
    game.notify(`${bt.name} purchased and set as your ship!`, 'good');
    game.save();
    return { ok: true, msg: 'Boat equipped!' };
  };

  game.equipBoat = (id) => {
    const p = game.state?.player;
    if (!p || !BOATS[id] || !p.boatsOwned.includes(id)) return false;
    p.boat = id; sfx.play('click'); game.save(); return true;
  };

  game.getBossRespawnLeft = (bossId) => {
    const s = game.state;
    if (!s) return 0;
    return Math.max(0, (s.bossDeadAt[bossId] || 0) - game.time);
  };

}

