import {
  ISLANDS, ISLAND_ORDER, QUESTS, FRUITS, SWORDS, BOATS, BOSSES, SKILL_KEYS, MAX_LEVEL, xpNeed,
  questKey, targetName, islandRangeText,
} from './data.js';
import { maxHpOf, maxEnergyOf } from './engine.js';
import { renderPanel } from './panels.js';
import { drawMapCanvas } from './render.js';
import { sfx, fmt, fmtTime, clamp, escapeHtml } from './utils.js';

const $ = (id) => document.getElementById(id);

export function initUI(game) {
  const ui = {
    game, modal: null, invTab: 'stats', resetArmed: false,
    landingVisible: true, createVisible: false,
    cache: {}, faction: 'piracy',
  };
  const isTouch = window.matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints || 0) > 0;
  document.body.classList.toggle('is-touch', isTouch);
  try { sfx.muted = localStorage.getItem('bfs-muted') === '1'; } catch { /* ignore */ }

  const dom = {
    hud: $('hud'), landing: $('landing'), create: $('create-screen'), modalRoot: $('modal-root'), toasts: $('toasts'),
    touch: $('touch-controls'), joystick: $('joystick'), joyKnob: $('joystick-knob'), touchButtons: $('touch-buttons'),
    level: $('level-value'), playerName: $('player-name'), faction: $('player-faction'), statPill: $('stat-pill'),
    hpFill: $('hp-fill'), hpText: $('hp-text'), energyFill: $('energy-fill'), energyText: $('energy-text'),
    xpFill: $('xp-fill'), xpText: $('xp-text'), beli: $('beli-value'), combatTag: $('combat-tag'),
    questBody: $('quest-tracker-body'), locationName: $('location-name'), locationSub: $('location-sub'),
    bossBar: $('boss-bar'), bossName: $('boss-name'), bossSub: $('boss-sub'), bossFill: $('boss-fill'),
    sailingBanner: $('sailing-banner'), sailIsland: $('sail-island'), interactPrompt: $('interact-prompt'), interactLabel: $('interact-label'),
    minimap: $('minimap'), skillsRow: $('skills-row'), tabSword: $('tab-sword'), tabFruit: $('tab-fruit'),
    styleTabs: $('style-tabs'),
  };
  ui.dom = dom;
  ui.isMuted = () => sfx.muted;
  ui.isBlocked = () => ui.landingVisible || ui.createVisible || Boolean(ui.modal);
  ui.openNpc = (npc) => {
    if (npc.role === 'quest' || npc.role === 'healer') openModal('npc', { npc });
    else openModal('shop', { shop: npc.role, npc });
  };
  ui.notify = (text, type = 'info') => toast(text, type);
  ui.showVictory = () => { if (game.state) { openModal('victory', {}); game.save(); } };
  ui.toggleMute = () => {
    sfx.muted = !sfx.muted;
    try { localStorage.setItem('bfs-muted', sfx.muted ? '1' : '0'); } catch { /* ignore */ }
    if (!sfx.muted) sfx.play('click');
  };

  // -------------------------------------------------------------------------
  // Toasts
  // -------------------------------------------------------------------------
  function toast(text, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    const icons = { info: 'ℹ', good: '✓', level: '★', quest: '✓', boss: '◆', fruit: '✦', danger: '!', warn: '!', island: '⚓' };
    el.innerHTML = `<span class="toast-ico">${icons[type] || '•'}</span><span class="toast-text">${escapeHtml(text)}</span>`;
    dom.toasts.appendChild(el);
    while (dom.toasts.children.length > 4) dom.toasts.firstElementChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 380); }, 4600);
  }

  // -------------------------------------------------------------------------
  // Landing + character creation
  // -------------------------------------------------------------------------
  function refreshLanding() {
    const sum = game.getSaveSummary();
    const cont = $('btn-continue'), start = $('btn-start'), summary = $('save-summary');
    if (sum) {
      cont.classList.remove('hidden');
      start.innerHTML = '<span>⚓</span> New Voyage';
      summary.classList.remove('hidden');
      summary.innerHTML = `<span class="ss-label">Saved captain</span> <b>${escapeHtml(sum.name)}</b> · Lv. ${sum.level} ${sum.faction === 'marine' ? 'Marine' : 'Pirate'} · ${sum.island} · ${sum.discovered}/14 islands · ${fmt(sum.beli)} Beli`;
    } else {
      cont.classList.add('hidden');
      start.innerHTML = '<span>⚓</span> Set Sail';
      summary.classList.add('hidden');
      summary.innerHTML = '';
    }
  }

  function showLanding() {
    ui.landingVisible = true; ui.createVisible = false; ui.modal = null; ui.resetArmed = false;
    dom.modalRoot.innerHTML = '';
    dom.landing.classList.remove('hidden');
    dom.create.classList.add('hidden');
    dom.hud.classList.add('hidden');
    dom.touch.classList.add('hidden');
    game.input.basicHeld = false; game.input.mouse.down = false;
    game.setPaused(false);
    refreshLanding();
  }

  function showCreate() {
    sfx.play('click');
    ui.landingVisible = false; ui.createVisible = true;
    dom.landing.classList.add('hidden');
    dom.create.classList.remove('hidden');
    const existing = game.getSaveSummary();
    const note = $('overwrite-note');
    if (existing) {
      note.innerHTML = `Starting a new voyage will replace your saved captain <b>${escapeHtml(existing.name)}</b> (Lv. ${existing.level}).`;
      note.classList.add('warn');
    } else {
      note.textContent = 'This starts a new save at Pirate Starter. Progress saves automatically in this browser.';
      note.classList.remove('warn');
    }
    const nameInput = $('captain-name');
    nameInput.value = 'Captain';
    setTimeout(() => { nameInput.focus(); nameInput.select(); }, 40);
  }

  function finishCreate() {
    const nameInput = $('captain-name');
    let name = (nameInput.value || '').trim().slice(0, 16);
    if (!name) name = 'Captain';
    sfx.play('click');
    game.startNew({ name, faction: ui.faction });
    enterGame();
    ui.notify(`Welcome to the First Sea, ${name}! Your voyage begins on Pirate Starter.`, 'good');
    setTimeout(() => { if (game.state) ui.notify('Find the Bandit Quest Giver (gold ! marker) and press E to take your first quest.', 'quest'); }, 1400);
    setTimeout(() => { if (game.state) ui.notify('Open Captain [Tab] to spend stat points, and press M for the world map.', 'info'); }, 3200);
  }

  function enterGame() {
    ui.landingVisible = false; ui.createVisible = false;
    dom.landing.classList.add('hidden');
    dom.create.classList.add('hidden');
    dom.hud.classList.remove('hidden');
    dom.touch.classList.toggle('hidden', !isTouch);
    if (isTouch) game.input.touch = true;
    ui.cache = {};
    game.setPaused(false);
    updateHud();
  }

  $('btn-start').addEventListener('click', () => { sfx.play('click'); showCreate(); });
  $('btn-continue').addEventListener('click', () => {
    sfx.play('click');
    if (game.continueSaved()) {
      enterGame();
      ui.notify(`Welcome back, ${game.state.player.name}! You are at ${ISLANDS[game.state.currentIsland].name}.`, 'good');
    } else { refreshLanding(); ui.notify('That save could not be loaded.', 'warn'); }
  });
  $('btn-howto').addEventListener('click', () => { sfx.play('click'); openModal('help', { from: 'landing' }); });
  $('btn-howto-top').addEventListener('click', () => { sfx.play('click'); openModal('help', { from: 'landing' }); });
  $('create-close').addEventListener('click', () => { sfx.play('click'); ui.createVisible = false; dom.create.classList.add('hidden'); ui.landingVisible = true; dom.landing.classList.remove('hidden'); refreshLanding(); });
  $('btn-begin').addEventListener('click', finishCreate);
  $('captain-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); finishCreate(); } });
  dom.create.querySelectorAll('[data-faction]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.faction = btn.dataset.faction;
      dom.create.querySelectorAll('[data-faction]').forEach((b) => b.classList.toggle('selected', b === btn));
      sfx.play('click');
    });
  });

  // -------------------------------------------------------------------------
  // Modal system
  // -------------------------------------------------------------------------
  function clearInputs() {
    game.input.keys.clear();
    game.input.mouse.down = false; game.input.basicHeld = false;
    game.input.joyX = 0; game.input.joyY = 0;
    if (dom.joyKnob) dom.joyKnob.style.transform = 'translate(-50%, -50%)';
  }

  function openModal(kind, data = {}) {
    ui.modal = { kind, data };
    ui.resetArmed = false;
    if (game.state) game.setPaused(true);
    clearInputs();
    dom.touch.classList.add('hidden');
    renderModal(false);
  }

  function closeModal(save = true) {
    ui.modal = null; ui.resetArmed = false;
    dom.modalRoot.innerHTML = '';
    if (game.state) {
      game.setPaused(false);
      if (save) game.save();
      dom.touch.classList.toggle('hidden', !isTouch);
    }
    clearInputs();
    ui.cache.skillsSig = '';
  }

  ui.closeModal = closeModal;
  ui.openModal = openModal;

  function renderModal(preserveScroll = false) {
    if (!ui.modal) return;
    const old = dom.modalRoot.querySelector('.modal');
    const oldScroll = old ? old.scrollTop : 0;
    dom.modalRoot.innerHTML = renderPanel(ui, game, ui.modal);
    const cur = dom.modalRoot.querySelector('.modal');
    if (cur) cur.scrollTop = preserveScroll ? oldScroll : 0;
    if (ui.modal.kind === 'map') {
      const c = $('world-map');
      if (c) drawMapCanvas(c, game, true);
    }
  }
  ui.renderModal = renderModal;

  function modalEscape() {
    const m = ui.modal;
    if (!m) return;
    if (m.kind === 'help' && m.data?.from === 'pause') { openModal('pause'); return; }
    if (m.kind === 'pause' && ui.resetArmed) { ui.resetArmed = false; renderModal(true); return; }
    sfx.play('click');
    closeModal();
  }

  dom.modalRoot.addEventListener('click', (e) => {
    const m = ui.modal;
    if (!m) return;
    const backdrop = e.target.closest('[data-mact="backdrop"]');
    if (backdrop && e.target === backdrop) { closeModal(); return; }
    const el = e.target.closest('[data-mact]');
    if (!el || el.disabled) return;
    const act = el.dataset.mact;
    if (act === 'backdrop') return;

    switch (act) {
      case 'close': {
        if (m.kind === 'help' && m.data?.from === 'pause') { openModal('pause'); return; }
        sfx.play('click'); closeModal(); break;
      }
      case 'claim': {
        const res = game.claimQuest();
        if (res.ok) { m.data.claimed = res; renderModal(true); }
        break;
      }
      case 'accept': {
        if (game.acceptQuest(el.dataset.island, Number(el.dataset.index))) { m.data.claimed = null; renderModal(true); }
        break;
      }
      case 'abandon': {
        game.abandonQuest();
        m.data.claimed = null;
        renderModal(true);
        break;
      }
      case 'heal': {
        game.heal();
        m.data.healed = true;
        renderModal(true);
        break;
      }
      case 'buy-fruit': game.buyFruit(el.dataset.id); renderModal(true); break;
      case 'reroll': game.rerollFruits(); renderModal(true); break;
      case 'equip-fruit': if (game.setFruit(el.dataset.id)) { sfx.play('click'); renderModal(true); } break;
      case 'buy-sword': game.buySword(el.dataset.id); renderModal(true); break;
      case 'equip-sword': if (game.setSword(el.dataset.id)) { sfx.play('click'); renderModal(true); } break;
      case 'buy-boat': game.buyBoat(el.dataset.id); renderModal(true); break;
      case 'equip-boat': if (game.equipBoat(el.dataset.id)) renderModal(true); break;
      case 'inv-tab': ui.invTab = el.dataset.tab; sfx.play('click'); renderModal(false); break;
      case 'add-stat': if (game.addStat(el.dataset.stat)) { ui.cache.skillsSig = ''; renderModal(true); } break;
      case 'reset-stats': game.resetStats(); ui.cache.skillsSig = ''; renderModal(true); break;
      case 'travel': {
        const id = el.dataset.island;
        if (game.travelTo(id)) closeModal(false);
        break;
      }
      case 'help': sfx.play('click'); openModal('help', { from: m.kind }); break;
      case 'open-pause': sfx.play('click'); openModal('pause'); break;
      case 'toggle-sound': ui.toggleMute(); renderModal(true); break;
      case 'to-title': game.toTitle(); showLanding(); sfx.play('click'); break;
      case 'reset-save': ui.resetArmed = true; sfx.play('click'); renderModal(true); break;
      case 'reset-confirm': closeModal(false); game.resetSave(); showLanding(); sfx.play('click'); refreshLanding(); break;
      default: break;
    }
  });

  // Top-level HUD button delegation (styles, actions, skill slots)
  document.addEventListener('click', (e) => {
    if (!game.state || ui.modal) return;
    const styleBtn = e.target.closest('[data-style]');
    if (styleBtn) { game.setStyle(styleBtn.dataset.style); return; }
    const actBtn = e.target.closest('[data-action]');
    if (actBtn) {
      const act = actBtn.dataset.action;
      sfx.play('click');
      if (act === 'map') openModal('map');
      else if (act === 'quests') openModal('quests');
      else if (act === 'inventory') { ui.invTab = game.state.player.statPoints > 0 ? 'stats' : (ui.invTab || 'stats'); openModal('inventory'); }
      else if (act === 'pause') openModal('pause');
      return;
    }
    const skillBtn = e.target.closest('[data-skill]');
    if (skillBtn && !skillBtn.disabled) game.useSkill(Number(skillBtn.dataset.skill));
  });

  // -------------------------------------------------------------------------
  // Keyboard shortcuts
  // -------------------------------------------------------------------------
  document.addEventListener('keydown', (e) => {
    const target = e.target;
    const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
    if (typing) {
      if (e.key === 'Escape' && ui.createVisible) { sfx.play('click'); $('create-close').click(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (ui.modal) {
      if (k === 'escape') { e.preventDefault(); modalEscape(); }
      return;
    }
    if (ui.createVisible) { if (k === 'escape') { $('create-close').click(); } return; }
    if (ui.landingVisible || !game.state) return;
    if (k === 'escape') { e.preventDefault(); openModal('pause'); }
    else if (k === 'e') game.interact();
    else if (k === 'f') game.toggleBoat();
    else if (k === 'm') { e.preventDefault(); openModal('map'); }
    else if (k === 'q') openModal('quests');
    else if (k === 'tab') { e.preventDefault(); ui.invTab = game.state.player.statPoints > 0 ? 'stats' : (ui.invTab || 'stats'); openModal('inventory'); }
    else if (k === '1') game.setStyle('combat');
    else if (k === '2') game.setStyle('sword');
    else if (k === '3') game.setStyle('fruit');
    else if (k === 'z') game.useSkill(0);
    else if (k === 'x') game.useSkill(1);
    else if (k === 'c') game.useSkill(2);
    else if (k === 'v') game.useSkill(3);
  });

  // -------------------------------------------------------------------------
  // Touch controls
  // -------------------------------------------------------------------------
  let joyId = null;
  function updateJoy(e) {
    const r = dom.joystick.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const max = r.width * 0.32;
    const l = Math.hypot(dx, dy);
    if (l > max) { dx = (dx / l) * max; dy = (dy / l) * max; }
    let nx = dx / max, ny = dy / max;
    game.input.joyX = clamp(nx, -1, 1);
    game.input.joyY = clamp(ny, -1, 1);
    dom.joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }
  dom.joystick.addEventListener('pointerdown', (e) => {
    if (!game.state || ui.modal) return;
    joyId = e.pointerId;
    try { dom.joystick.setPointerCapture(joyId); } catch { /* ignore */ }
    game.input.touch = true; game.input.mouse.active = false;
    updateJoy(e);
    e.preventDefault();
  });
  dom.joystick.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) updateJoy(e); });
  const endJoy = (e) => {
    if (e.pointerId !== joyId) return;
    joyId = null; game.input.joyX = 0; game.input.joyY = 0;
    dom.joyKnob.style.transform = 'translate(-50%, -50%)';
  };
  dom.joystick.addEventListener('pointerup', endJoy);
  dom.joystick.addEventListener('pointercancel', endJoy);

  dom.touchButtons.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('[data-touch]');
    if (!btn || !game.state || ui.modal) return;
    e.preventDefault();
    game.input.touch = true; game.input.mouse.active = false;
    const act = btn.dataset.touch;
    if (act === 'basic') { game.input.basicHeld = true; game.useBasic(); btn.classList.add('pressed'); }
    else if (act === 'interact') game.interact();
    else if (act === 'sail') game.toggleBoat();
    else if (act.startsWith('skill-')) game.useSkill(Number(act.split('-')[1]));
  });
  const releaseBasic = () => {
    game.input.basicHeld = false;
    dom.touchButtons.querySelectorAll('.pressed').forEach((b) => b.classList.remove('pressed'));
  };
  window.addEventListener('pointerup', releaseBasic);
  window.addEventListener('pointercancel', releaseBasic);

  // -------------------------------------------------------------------------
  // HUD updates
  // -------------------------------------------------------------------------
  function setText(el, text) { if (el && el.textContent !== text) el.textContent = text; }
  function setBar(fill, textEl, ratio, text) {
    const pct = `${clamp(ratio, 0, 1) * 100}%`;
    if (fill && fill.style.width !== pct) fill.style.width = pct;
    setText(textEl, text);
  }

  function rebuildSkills(skills, p) {
    let html = '';
    for (let i = 0; i < 4; i++) {
      const sk = skills[i];
      if (!sk) {
        const hint = i === 3 && skills.length ? 'Fruit only' : '—';
        html += `<button class="skill-slot empty" disabled><span class="sk-key">${SKILL_KEYS[i]}</span><span class="sk-name">—</span><small class="sk-sub">${hint}</small></button>`;
      } else {
        html += `<button class="skill-slot" data-skill="${i}" style="--sc:${sk.color}"><span class="sk-key">${sk.key}</span><span class="sk-name">${sk.name}</span><small class="sk-sub">${sk.energy} energy · ${sk.cd}s</small><i class="cd-mask"></i><b class="cd-num"></b></button>`;
      }
    }
    dom.skillsRow.innerHTML = html;
  }

  function updateQuestTracker(s, p) {
    const a = s.activeQuest;
    let sig, html;
    if (a) {
      const q = QUESTS[a.islandId]?.[a.index];
      if (!q) return;
      sig = `a|${a.islandId}|${a.index}|${a.progress}|${a.ready}`;
      const pct = clamp((a.progress || 0) / q.count, 0, 1) * 100;
      html = `<div class="qt-quest ${a.ready ? 'ready' : ''}">
        <b class="qt-title">${a.ready ? 'Quest ready to claim!' : `Defeat ${q.count} ${targetName(q.target)}`}</b>
        <div class="qt-prog"><i style="width:${pct}%"></i></div>
        <div class="qt-meta"><span>${a.progress || 0} / ${q.count}</span><span>${a.ready ? `Return to ${escapeHtml(ISLANDS[a.islandId].giver.name)}` : ISLANDS[a.islandId].name}</span></div>
      </div>`;
    } else {
      const isl = ISLANDS[s.currentIsland];
      const qs = game.questStateFor(s.currentIsland);
      sig = `n|${s.currentIsland}|${qs.mode}|${p.level}|${qs.next?.index ?? ''}|${qs.activeIsland || ''}`;
      if (qs.mode === 'offer') {
        if (qs.next.locked) html = `<b class="qt-title">Next quest: Lv. ${qs.next.quest.req}</b><span class="qt-hint">Keep training around ${isl.name}, then return to ${escapeHtml(isl.giver.name)}.</span>`;
        else html = `<b class="qt-title">Quest available here</b><span class="qt-hint">Talk to ${escapeHtml(isl.giver.name)} — Defeat ${qs.next.quest.count} ${targetName(qs.next.quest.target)}.</span>`;
      } else if (qs.mode === 'done') html = `<b class="qt-title">All quests complete here ✓</b><span class="qt-hint">Sail to the next island on your map.</span>`;
      else if (qs.mode === 'busy') html = `<b class="qt-title">Visit ${qs.activeIslandName}</b><span class="qt-hint">Finish your active quest there or open the Quest Log [Q].</span>`;
      else html = `<b class="qt-title">No active quest</b><span class="qt-hint">Talk to a Quest Giver to get started.</span>`;
    }
    if (sig !== ui.cache.questSig) {
      ui.cache.questSig = sig;
      dom.questBody.innerHTML = html;
    }
  }

  function updateHud(dt = 0) {
    const s = game.state;
    if (!s || ui.landingVisible) return;
    const p = s.player;
    const mh = maxHpOf(p), me = maxEnergyOf(p);
    setText(dom.level, String(p.level));
    setText(dom.playerName, p.name);
    setText(dom.faction, p.faction === 'marine' ? 'Marine' : 'Pirate');
    setBar(dom.hpFill, dom.hpText, p.hp / mh, `${fmt(Math.ceil(p.hp))} / ${fmt(mh)}`);
    setBar(dom.energyFill, dom.energyText, p.energy / me, `${fmt(Math.floor(p.energy))} / ${fmt(me)}`);
    const need = xpNeed(p.level);
    const maxed = p.level >= MAX_LEVEL;
    setBar(dom.xpFill, dom.xpText, maxed ? 1 : p.xp / need, maxed ? 'MAX LEVEL' : `${fmt(p.xp)} / ${fmt(need)} XP`);
    setText(dom.beli, fmt(p.beli));
    if (p.statPoints > 0) { dom.statPill.classList.remove('hidden'); setText(dom.statPill, `+${p.statPoints} SP`); }
    else dom.statPill.classList.add('hidden');

    const inCombat = game.time - p.lastCombatAt < 5 && game.playerMode === 'land' && p.hp > 0;
    dom.combatTag.classList.toggle('in-combat', inCombat);
    setText(dom.combatTag, inCombat ? 'In combat' : 'Out of combat');

    // Location + sailing
    if (game.playerMode === 'sail') {
      setText(dom.locationName, 'Open Sea');
      const near = game.sailTarget;
      setText(dom.locationSub, near ? `Near ${near.name} · ${islandRangeText(near)}` : 'First Sea · Sailing');
      dom.sailingBanner.classList.remove('hidden');
      setText(dom.sailIsland, near ? `${near.name}` : 'Open sea');
      dom.locationName.parentElement.classList.add('at-sea');
    } else {
      const isl = ISLANDS[s.currentIsland];
      setText(dom.locationName, isl.name);
      setText(dom.locationSub, `First Sea · ${islandRangeText(isl)}`);
      dom.sailingBanner.classList.add('hidden');
      dom.locationName.parentElement.classList.remove('at-sea');
    }

    // Style tabs + skills
    const skills = game.getSkills();
    const activeStyle = skills[0]?.style || 'combat';
    dom.styleTabs.querySelectorAll('[data-style]').forEach((b) => b.classList.toggle('active', b.dataset.style === activeStyle));
    setText(dom.tabSword, SWORDS[p.sword]?.name || 'Sword');
    setText(dom.tabFruit, p.fruit ? `${FRUITS[p.fruit].name}` : 'No Fruit');
    const sig = `${activeStyle}|${p.sword}|${p.fruit}|${skills.length}`;
    if (sig !== ui.cache.skillsSig) {
      ui.cache.skillsSig = sig;
      rebuildSkills(skills, p);
    }
    dom.skillsRow.querySelectorAll('.skill-slot[data-skill]').forEach((el) => {
      const i = Number(el.dataset.skill), sk = skills[i];
      if (!sk) return;
      const remain = Math.max(0, (p.cooldowns[sk.style]?.[i] || 0) - game.time);
      const ratio = clamp(remain / sk.cd, 0, 1);
      const mask = el.querySelector('.cd-mask'), num = el.querySelector('.cd-num');
      if (mask) mask.style.transform = `scaleY(${ratio})`;
      setText(num, remain > 0.05 ? remain.toFixed(1) : '');
      el.classList.toggle('cooling', remain > 0.05);
      el.classList.toggle('no-energy', p.energy < sk.energy);
    });

    // Boss bar
    const boss = game.activeBoss;
    if (boss && boss.hp > 0 && boss.aggro) {
      dom.bossBar.classList.remove('hidden');
      setText(dom.bossName, boss.name);
      setText(dom.bossSub, `Lv. ${boss.level} · ${fmt(Math.max(0, Math.ceil(boss.hp)))} / ${fmt(boss.maxHp)} HP`);
      const pct = `${clamp(boss.hp / boss.maxHp, 0, 1) * 100}%`;
      if (dom.bossFill.style.width !== pct) dom.bossFill.style.width = pct;
      if (dom.bossFill.dataset.color !== boss.accent) { dom.bossFill.dataset.color = boss.accent; dom.bossFill.style.background = `linear-gradient(90deg, ${boss.accent}, #ff5a4a)`; }
    } else {
      dom.bossBar.classList.add('hidden');
    }

    // Interact prompt
    const npc = game.nearestNpc;
    if (npc && game.playerMode === 'land' && p.hp > 0) {
      const label = npc.role === 'quest' ? `Talk to ${npc.name}` : npc.role === 'healer' ? `Heal for free` : npc.role === 'fruit' ? `Browse ${npc.name}` : npc.role === 'sword' ? `Browse ${npc.name}` : `Browse ${npc.name}`;
      dom.interactPrompt.classList.remove('hidden');
      setText(dom.interactLabel, label);
    } else dom.interactPrompt.classList.add('hidden');

    updateQuestTracker(s, p);

    // Minimap (throttled)
    ui.cache.mmTimer = (ui.cache.mmTimer || 0) + dt;
    if (ui.cache.mmTimer > 0.12) { ui.cache.mmTimer = 0; drawMapCanvas(dom.minimap, game, false); }

    // Live stock timer in the fruit shop
    if (ui.modal?.kind === 'shop' && ui.modal.data?.shop === 'fruit') {
      const timer = dom.modalRoot.querySelector('[data-stock-timer]');
      if (timer) setText(timer, fmtTime(Math.max(0, 180000 - (Date.now() - s.fruitStockAt)) / 1000));
    }
  }
  ui.updateHud = updateHud;

  showLanding();
  return ui;
}
