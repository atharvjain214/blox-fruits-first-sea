import {
  ISLANDS, ISLAND_ORDER, QUESTS, FRUITS, FRUIT_ORDER, SWORDS, SWORD_ORDER, BOATS, BOAT_ORDER,
  BOSSES, RARITIES, SKILL_KEYS, MAX_LEVEL, xpNeed, questKey, targetName, islandRangeText,
} from './data.js';
import { maxHpOf, maxEnergyOf, defenseMultOf, levelPowerOf, styleBonus } from './engine.js';
import { fmt, fmtTime, escapeHtml } from './utils.js';

const ROLE_META = {
  quest: { glyph: '!', label: 'Quest Giver', color: '#ffcf5c' },
  healer: { glyph: '+', label: 'Healer', color: '#69e39a' },
  fruit: { glyph: '✦', label: 'Fruit Dealer', color: '#ff8a5c' },
  sword: { glyph: '⚔', label: 'Sword Dealer', color: '#b9c9dd' },
  boat: { glyph: '⛵', label: 'Boat Dealer', color: '#63c5ff' },
};

function portrait(role, big = false) {
  const m = ROLE_META[role] || ROLE_META.quest;
  return `<div class="npc-face ${big ? 'big' : ''}" style="--nc:${m.color}"><span>${m.glyph}</span></div>`;
}

function rewardChips(q) {
  return `<span class="chip xp">+${fmt(q.xp)} XP</span><span class="chip beli"><i class="coin"></i>+${fmt(q.beli)} Beli</span>`;
}

function questTitle(q) {
  return `Defeat ${q.count} ${targetName(q.target)}`;
}

function progressBar(progress, count, extraClass = '') {
  const pct = Math.max(0, Math.min(100, (progress / Math.max(1, count)) * 100));
  return `<div class="q-progress ${extraClass}"><i style="width:${pct}%"></i></div>`;
}

function activeQuestCard(q, a) {
  const pct = Math.max(0, Math.min(100, ((a.progress || 0) / Math.max(1, q.count)) * 100));
  return `
    <div class="quest-card ${a.ready ? 'ready' : ''}">
      <div class="qc-top"><span class="qc-icon">${a.ready ? '✓' : '▶'}</span><div><b>${questTitle(q)}</b><small>${ISLANDS[a.islandId]?.name}</small></div><span class="qc-state">${a.ready ? 'Ready to claim' : `${a.progress || 0} / ${q.count}`}</span></div>
      ${progressBar(a.progress || 0, q.count)}
      <div class="qc-rewards">${rewardChips(q)}</div>
    </div>`;
}

function renderNpcPanel(ui, game, modal) {
  const npc = modal.data.npc;
  const isl = ISLANDS[npc.islandId];
  const claimed = modal.data.claimed;
  const claimedBanner = claimed ? `<div class="quest-result"><b>Reward claimed!</b><span>+${fmt(claimed.xp)} XP · +${fmt(claimed.beli)} Beli${claimed.leveled ? ' · LEVEL UP!' : ''}</span></div>` : '';

  if (npc.role === 'healer') {
    const p = game.state.player, mh = maxHpOf(p), me = maxEnergyOf(p);
    const full = p.hp >= mh - 0.5 && p.energy >= me - 0.5;
    return `
      <div class="modal modal-npc">
        <button class="modal-x" data-mact="close" aria-label="Close">✕</button>
        <div class="npc-head">${portrait('healer', true)}<div><div class="eyebrow">${isl.name} · Healer</div><h3>${npc.name}</h3><span class="npc-sub">${npc.title}</span></div></div>
        <div class="speech">${full ? "You look fresh as a sea breeze, Captain. Come back if you get scraped up out there." : "Sit down for a moment, Captain. Let me patch those cuts and refill your energy — no charge, ever."}</div>
        <div class="heal-preview"><div><span>HP</span><b>${fmt(Math.ceil(p.hp))} / ${fmt(mh)}</b></div><div><span>Energy</span><b>${fmt(Math.ceil(p.energy))} / ${fmt(me)}</b></div></div>
        <div class="modal-actions">
          <button class="btn btn-primary" data-mact="heal">Rest and recover — free</button>
          <button class="btn btn-ghost" data-mact="close">Leave</button>
        </div>
      </div>`;
  }

  // Quest giver
  const qs = game.questStateFor(npc.islandId);
  const p = game.state.player;
  let speech = isl.giver.greeting;
  let content = '';
  let actions = '';
  const next = qs.next;

  if (qs.mode === 'active') {
    const q = qs.quest, a = qs.active;
    if (a.ready) {
      speech = claimed ? "A deal's a deal. Now, about the next job..." : "You actually did it! Hand it over and let's get you paid.";
      content = `
        <div class="quest-card ready">
          <div class="qc-top"><span class="qc-icon">✓</span><div><b>${questTitle(q)}</b><small>Complete — return to claim</small></div><span class="qc-state">${q.count} / ${q.count}</span></div>
          ${progressBar(q.count, q.count)}
          <div class="qc-rewards">${rewardChips(q)}</div>
        </div>`;
    } else {
      speech = `Back already? ${targetName(q.target)} don't defeat themselves. You've handled ${a.progress || 0} of ${q.count}.`;
      content = activeQuestCard(q, a);
    }
    if (next) {
      const nq = next.quest;
      content += `
        <div class="next-quest ${next.locked ? 'locked' : ''}">
          <div class="nq-head"><span>Up next</span><b>${questTitle(nq)}</b></div>
          <div class="nq-meta"><span>Req. Lv. ${nq.req}</span>${next.locked ? `<span class="lock-note">Locked — you are Lv. ${p.level}</span>` : ''}${rewardChips(nq)}</div>
        </div>`;
    }
    actions = a.ready
      ? `<button class="btn btn-primary" data-mact="claim">Claim reward</button><button class="btn btn-ghost" data-mact="close">Not yet</button>`
      : `<button class="btn btn-primary" data-mact="close">Keep hunting</button><button class="btn btn-ghost btn-danger-text" data-mact="abandon">Abandon quest</button>`;
  } else if (qs.mode === 'offer') {
    const q = next.quest;
    if (next.locked) {
      speech = `Come back when you're stronger, rookie. This job needs Lv. ${q.req}.`;
      content = `
        <div class="quest-card locked">
          <div class="qc-top"><span class="qc-icon">🔒</span><div><b>${questTitle(q)}</b><small>Requires Lv. ${q.req} · You are Lv. ${p.level}</small></div><span class="qc-state">Locked</span></div>
          <div class="qc-rewards">${rewardChips(q)}</div>
        </div>`;
      actions = `<button class="btn btn-primary" data-mact="close">Understood</button>`;
    } else {
      speech = claimed ? "Clean work. Here's another job if you've got the stomach for it." : isl.giver.greeting;
      content = `
        <div class="quest-card offer">
          <div class="qc-top"><span class="qc-icon">!</span><div><b>${questTitle(q)}</b><small>Quest ${next.index + 1} of ${QUESTS[npc.islandId].length} · ${isl.name}</small></div><span class="qc-state">${q.count} needed</span></div>
          <div class="qc-rewards">${rewardChips(q)}<span class="chip req">Req. Lv. ${q.req}</span></div>
        </div>`;
      actions = `<button class="btn btn-primary" data-mact="accept" data-island="${npc.islandId}" data-index="${next.index}">Accept quest</button><button class="btn btn-ghost" data-mact="close">Not now</button>`;
    }
  } else if (qs.mode === 'busy') {
    const ai = ISLANDS[qs.activeIsland];
    speech = `You've already got a job from ${ai.name}. Finish that one first, then come see me.`;
    content = `<div class="quest-note"><b>Current job:</b> ${questTitle(QUESTS[qs.active.islandId][qs.active.index])} on ${ai.name} · ${qs.active.progress || 0}/${QUESTS[qs.active.islandId][qs.active.index].count}</div>`;
    actions = `<button class="btn btn-primary" data-mact="close">Got it</button><button class="btn btn-ghost btn-danger-text" data-mact="abandon">Abandon current quest</button>`;
  } else {
    speech = "You've cleared every job on this island. The First Sea could use more captains like you.";
    content = `<div class="quest-note done"><b>All quests complete here!</b></div>`;
    actions = `<button class="btn btn-primary" data-mact="close">Thank you</button>`;
  }

  return `
    <div class="modal modal-npc">
      <button class="modal-x" data-mact="close" aria-label="Close">✕</button>
      <div class="npc-head">${portrait('quest', true)}<div><div class="eyebrow">${isl.name} · Quest Giver</div><h3>${escapeHtml(npc.name)}</h3><span class="npc-sub">${escapeHtml(npc.title)}</span></div></div>
      ${claimedBanner}
      <div class="speech">${escapeHtml(speech)}</div>
      ${content}
      <div class="modal-actions">${actions}</div>
    </div>`;
}

function renderShopPanel(ui, game, modal) {
  const shop = modal.data.shop;
  const p = game.state.player;
  const isl = ISLANDS[modal.data.npc?.islandId || game.state.currentIsland];
  const meta = ROLE_META[shop];
  let body = '';
  let sub = '';
  if (shop === 'fruit') {
    sub = 'Mystery fruits grant permanent powers. Learning a fruit equips it.';
    const left = Math.max(0, 180000 - (Date.now() - game.state.fruitStockAt)) / 1000;
    body = `
      <div class="shop-bar">
        <div class="shop-wallet"><i class="coin"></i><b>${fmt(p.beli)}</b> Beli</div>
        <div class="shop-timer">Stock refreshes in <b data-stock-timer>${fmtTime(left)}</b></div>
        <button class="btn btn-small btn-ghost" data-mact="reroll">Reroll stock · 150 Beli</button>
      </div>
      <div class="fruit-grid">
        ${game.state.fruitStock.map((id) => fruitShopCard(id, p)).join('')}
      </div>
      <p class="shop-foot">Know a fruit forever? Yes. Only one fruit can be equipped at a time, but you keep every fruit you learn. Bosses and rare enemies can also drop fruit.</p>`;
  } else if (shop === 'sword') {
    sub = 'Blades scale with your Sword stat. Higher-level blades hit much harder.';
    body = `
      <div class="shop-bar">
        <div class="shop-wallet"><i class="coin"></i><b>${fmt(p.beli)}</b> Beli</div>
        <div class="shop-timer">Your level: <b>Lv. ${p.level}</b></div>
      </div>
      <div class="gear-grid">
        ${SWORD_ORDER.map((id) => swordShopCard(id, p)).join('')}
      </div>`;
  } else {
    sub = 'Faster ships cross the First Sea quicker. Press F on land to launch, and F near an island to dock.';
    body = `
      <div class="shop-bar">
        <div class="shop-wallet"><i class="coin"></i><b>${fmt(p.beli)}</b> Beli</div>
        <div class="shop-timer">Current ship: <b>${BOATS[p.boat]?.name || 'Dinghy'}</b></div>
      </div>
      <div class="gear-grid two-col">
        ${BOAT_ORDER.map((id) => boatShopCard(id, p)).join('')}
      </div>`;
  }
  return `
    <div class="modal modal-shop">
      <button class="modal-x" data-mact="close" aria-label="Close">✕</button>
      <div class="npc-head">${portrait(shop, true)}<div><div class="eyebrow">${isl?.name || 'First Sea'} · ${meta.label}</div><h3>${escapeHtml(modal.data.npc?.name || meta.label)}</h3><span class="npc-sub">${sub}</span></div></div>
      ${body}
      <div class="modal-actions"><button class="btn btn-ghost" data-mact="close">Done shopping</button></div>
    </div>`;
}

function fruitShopCard(id, p) {
  const fr = FRUITS[id];
  const owned = p.fruitsOwned.includes(id);
  const canAfford = p.beli >= fr.price;
  const btn = owned
    ? `<button class="btn btn-small btn-owned" disabled>Learned ✓</button>`
    : `<button class="btn btn-small btn-primary" data-mact="buy-fruit" data-id="${id}" ${canAfford ? '' : 'disabled'}>Learn for ${fmt(fr.price)} Beli</button>`;
  return `
    <article class="fruit-card ${owned ? 'owned' : ''}" style="--fc:${fr.color};--fc2:${fr.color2}">
      <div class="fruit-top">
        <div class="fruit-orb"><span></span></div>
        <div class="fruit-title">
          <span class="rarity r-${fr.rarity.toLowerCase()}">${fr.rarity}</span>
          <h4>${fr.name} Fruit</h4>
          <div class="price"><i class="coin"></i>${fmt(fr.price)} Beli</div>
        </div>
      </div>
      <p class="fruit-desc">${fr.desc}</p>
      <ul class="skill-list">
        ${fr.skills.map((sk, i) => `<li><kbd>${SKILL_KEYS[i]}</kbd><div><b>${sk.name}</b><span>${sk.desc}</span></div><em>${sk.energy} EN</em></li>`).join('')}
      </ul>
      <div class="card-action">${btn}</div>
    </article>`;
}

function swordShopCard(id, p) {
  const sw = SWORDS[id];
  const owned = p.swordOwned.includes(id);
  const equipped = p.sword === id;
  const locked = p.level < sw.req;
  let btn;
  if (equipped) btn = `<button class="btn btn-small btn-owned" disabled>Equipped ✓</button>`;
  else if (owned) btn = `<button class="btn btn-small btn-primary" data-mact="equip-sword" data-id="${id}">Equip</button>`;
  else if (locked) btn = `<button class="btn btn-small" disabled>Requires Lv. ${sw.req}</button>`;
  else btn = `<button class="btn btn-small btn-primary" data-mact="buy-sword" data-id="${id}" ${p.beli < sw.price ? 'disabled' : ''}>Buy for ${fmt(sw.price)} Beli</button>`;
  return `
    <article class="gear-card ${equipped ? 'equipped' : ''} ${locked && !owned ? 'locked' : ''}">
      <div class="gear-pip" style="background:${sw.color}"></div>
      <div class="gear-main">
        <div class="gear-top"><b>${sw.name}</b><span class="gear-power">×${sw.dmg.toFixed(2)} power</span></div>
        <p>${sw.desc}</p>
        <div class="gear-meta"><span>Req. Lv. ${sw.req}</span>${owned ? '<span class="tag-owned">Owned</span>' : `<span class="price"><i class="coin"></i>${fmt(sw.price)}</span>`}</div>
      </div>
      <div class="gear-action">${btn}</div>
    </article>`;
}

function boatShopCard(id, p) {
  const bt = BOATS[id];
  const owned = p.boatsOwned.includes(id);
  const equipped = p.boat === id;
  let btn;
  if (equipped) btn = `<button class="btn btn-small btn-owned" disabled>Flagship ✓</button>`;
  else if (owned) btn = `<button class="btn btn-small btn-primary" data-mact="equip-boat" data-id="${id}">Equip</button>`;
  else btn = `<button class="btn btn-small btn-primary" data-mact="buy-boat" data-id="${id}" ${p.beli < bt.price ? 'disabled' : ''}>Buy for ${fmt(bt.price)} Beli</button>`;
  return `
    <article class="gear-card ${equipped ? 'equipped' : ''}">
      <div class="boat-glyph">⛵</div>
      <div class="gear-main">
        <div class="gear-top"><b>${bt.name}</b><span class="gear-power">${bt.speed} speed</span></div>
        <p>${bt.desc}</p>
        <div class="gear-meta">${owned ? '<span class="tag-owned">Owned</span>' : `<span class="price"><i class="coin"></i>${fmt(bt.price)}</span>`}</div>
      </div>
      <div class="gear-action">${btn}</div>
    </article>`;
}

// ===========================================================================
// Captain panel: stats, fruits, gear
// ===========================================================================
const STAT_INFO = {
  melee: { name: 'Melee', glyph: '✊', desc: 'Stronger punches and combat skills.' },
  defense: { name: 'Defense', glyph: '🛡', desc: 'More max HP and less damage taken.' },
  sword: { name: 'Sword', glyph: '⚔', desc: 'Stronger sword attacks and skills.' },
  fruit: { name: 'Fruit', glyph: '✦', desc: 'Stronger fruit skills and more energy.' },
};

function statEffect(key, p) {
  const v = p.stats[key] || 0;
  if (key === 'melee') return `+${(v * 1.2).toFixed(1)}% melee damage`;
  if (key === 'defense') return `+${v * 12} max HP · ${Math.round((1 - defenseMultOf(p)) * 100)}% damage reduction`;
  if (key === 'sword') return `+${(v * 1.2).toFixed(1)}% sword damage`;
  return `+${(v * 1.4).toFixed(1)}% fruit damage · +${v * 2} energy`;
}

function renderInventory(ui, game, modal) {
  const s = game.state, p = s.player;
  const tab = ui.invTab || 'stats';
  const tabs = [['stats', 'Stats'], ['fruits', 'Fruits'], ['gear', 'Blades & Ships']];
  let body = '';

  if (tab === 'stats') {
    const style = p.style === 'fruit' && !p.fruit ? 'combat' : p.style;
    body = `
      <div class="inv-summary">
        <div><span>Level</span><b>${p.level}</b></div>
        <div><span>Max HP</span><b>${fmt(maxHpOf(p))}</b></div>
        <div><span>Max Energy</span><b>${fmt(maxEnergyOf(p))}</b></div>
        <div><span>Current power</span><b>×${styleBonus(p, style).toFixed(2)}</b></div>
        <div><span>Beli</span><b>${fmt(p.beli)}</b></div>
      </div>
      <div class="sp-banner ${p.statPoints > 0 ? 'has' : ''}">
        <div><b>${p.statPoints}</b> stat point${p.statPoints === 1 ? '' : 's'} available</div>
        <small>You earn 3 points every level. Each point makes one style stronger.</small>
      </div>
      <div class="stat-list">
        ${Object.keys(STAT_INFO).map((key) => {
          const info = STAT_INFO[key];
          return `<div class="stat-row ${p.statPoints > 0 ? 'can-add' : ''}">
            <span class="stat-glyph">${info.glyph}</span>
            <div class="stat-main"><div class="stat-top"><b>${info.name}</b><span class="stat-val">${p.stats[key]}</span></div><small>${info.desc}</small><em>${statEffect(key, p)}</em></div>
            <button class="stat-plus" data-mact="add-stat" data-stat="${key}" ${p.statPoints > 0 ? '' : 'disabled'} aria-label="Add ${info.name} point">+</button>
          </div>`;
        }).join('')}
      </div>
      <div class="inv-row-foot">
        <span>XP: <b>${p.level >= MAX_LEVEL ? 'MAX LEVEL' : `${fmt(p.xp)} / ${fmt(xpNeed(p.level))}`}</b></span>
        <button class="btn btn-small btn-ghost btn-danger-text" data-mact="reset-stats">Reset stats · 500 Beli</button>
      </div>`;
  } else if (tab === 'fruits') {
    body = `
      <p class="panel-note">You keep every fruit you learn. Equip any one of them here. Open a Fruit Dealer to learn new powers.</p>
      <div class="fruit-inv-grid">
        ${FRUIT_ORDER.map((id) => {
          const fr = FRUITS[id];
          const owned = p.fruitsOwned.includes(id);
          const equipped = p.fruit === id;
          let btn = '';
          if (equipped) btn = `<button class="btn btn-small btn-owned" disabled>Equipped ✓</button>`;
          else if (owned) btn = `<button class="btn btn-small btn-primary" data-mact="equip-fruit" data-id="${id}">Equip</button>`;
          else btn = `<button class="btn btn-small" disabled>Not learned yet</button>`;
          return `<article class="fruit-inv-card ${owned ? '' : 'locked'} ${equipped ? 'equipped' : ''}" style="--fc:${fr.color};--fc2:${fr.color2}">
            <div class="fic-head"><div class="fruit-orb small"><span></span></div><div><span class="rarity r-${fr.rarity.toLowerCase()}">${fr.rarity}</span><b>${fr.name} Fruit</b></div></div>
            <p>${fr.desc}</p>
            <div class="fic-skills">${fr.skills.map((sk, i) => `<span><kbd>${SKILL_KEYS[i]}</kbd>${sk.name}</span>`).join('')}</div>
            <div class="card-action">${btn}</div>
          </article>`;
        }).join('')}
      </div>`;
  } else {
    body = `
      <div class="gear-columns">
        <section>
          <h4 class="section-title">Blades <small>Equip a sword you own</small></h4>
          <div class="gear-list">
            ${SWORD_ORDER.map((id) => {
              const sw = SWORDS[id];
              const owned = p.swordOwned.includes(id);
              const equipped = p.sword === id;
              const btn = equipped ? '<button class="btn btn-small btn-owned" disabled>Equipped ✓</button>' : owned ? `<button class="btn btn-small btn-primary" data-mact="equip-sword" data-id="${id}">Equip</button>` : `<span class="muted small">Buy at a Sword Dealer · Lv. ${sw.req}</span>`;
              return `<div class="gear-card compact ${equipped ? 'equipped' : ''} ${owned ? '' : 'locked'}"><div class="gear-pip" style="background:${sw.color}"></div><div class="gear-main"><div class="gear-top"><b>${sw.name}</b><span class="gear-power">×${sw.dmg.toFixed(2)}</span></div><div class="gear-meta">${owned ? '<span class="tag-owned">Owned</span>' : `<span>Req. Lv. ${sw.req}</span>`}</div></div><div class="gear-action">${btn}</div></div>`;
            }).join('')}
          </div>
        </section>
        <section>
          <h4 class="section-title">Ships <small>Launch with F on land</small></h4>
          <div class="gear-list">
            ${BOAT_ORDER.map((id) => {
              const bt = BOATS[id];
              const owned = p.boatsOwned.includes(id);
              const equipped = p.boat === id;
              const btn = equipped ? '<button class="btn btn-small btn-owned" disabled>Flagship ✓</button>' : owned ? `<button class="btn btn-small btn-primary" data-mact="equip-boat" data-id="${id}">Equip</button>` : `<span class="muted small">Buy at a Boat Dealer</span>`;
              return `<div class="gear-card compact ${equipped ? 'equipped' : ''} ${owned ? '' : 'locked'}"><div class="boat-glyph small">⛵</div><div class="gear-main"><div class="gear-top"><b>${bt.name}</b><span class="gear-power">${bt.speed} speed</span></div><div class="gear-meta">${owned ? '<span class="tag-owned">Owned</span>' : 'Not owned'}</div></div><div class="gear-action">${btn}</div></div>`;
            }).join('')}
          </div>
        </section>
      </div>`;
  }

  return `
    <div class="modal modal-inventory">
      <button class="modal-x" data-mact="close" aria-label="Close">✕</button>
      <div class="inv-head">
        <div class="inv-badge">Lv ${p.level}</div>
        <div><div class="eyebrow">Captain's Log</div><h3>${escapeHtml(p.name)}</h3><span class="npc-sub">${p.faction === 'marine' ? 'Marine' : 'Pirate'} · ${ISLANDS[s.currentIsland]?.name || 'First Sea'} · ${Math.floor((s.playTime || 0) / 60)} min at sea</span></div>
        <div class="inv-beli"><i class="coin"></i><b>${fmt(p.beli)}</b><span>Beli</span></div>
      </div>
      <div class="inv-tabs">
        ${tabs.map(([id, label]) => `<button class="inv-tab ${tab === id ? 'active' : ''}" data-mact="inv-tab" data-tab="${id}">${label}${id === 'stats' && p.statPoints > 0 ? ` <i class="dot">${p.statPoints}</i>` : ''}</button>`).join('')}
      </div>
      <div class="inv-body">${body}</div>
    </div>`;
}

// ===========================================================================
// Quest log
// ===========================================================================
function renderQuests(ui, game, modal) {
  const s = game.state, p = s.player, active = s.activeQuest;
  const totalQ = Object.values(QUESTS).reduce((n, list) => n + list.length, 0);
  let activeBlock = '';
  if (active) {
    const q = QUESTS[active.islandId][active.index];
    activeBlock = `<div class="ql-active"><div class="section-title">Active quest</div>${activeQuestCard(q, active)}</div>`;
  } else {
    activeBlock = `<div class="ql-none"><b>No active quest.</b> Talk to the Quest Giver on your current island. Look for the <span class="mini-marker">!</span> marker.</div>`;
  }
  const islands = ISLAND_ORDER.filter((id) => QUESTS[id]?.length);
  const list = islands.map((id) => {
    const isl = ISLANDS[id];
    const qs = QUESTS[id];
    const discovered = s.discovered.includes(id);
    const rows = qs.map((q, i) => {
      const done = s.completedQuests.includes(questKey(id, i));
      const isActive = active && active.islandId === id && active.index === i;
      const locked = !done && !isActive && p.level < q.req;
      let stateChip = done ? '<span class="qstate done">✓ Done</span>' : isActive ? `<span class="qstate active">${active.ready ? 'Claim reward' : `${active.progress || 0}/${q.count}`}</span>` : locked ? '<span class="qstate locked">🔒 Lv. ' + q.req + '</span>' : '<span class="qstate open">Available</span>';
      return `<div class="qrow ${done ? 'done' : ''} ${isActive ? 'active' : ''} ${locked ? 'locked' : ''}">
        <span class="qrow-dot">${done ? '✓' : isActive ? '▶' : locked ? '🔒' : '○'}</span>
        <div class="qrow-main"><b>${questTitle(q)}</b><small>Req. Lv. ${q.req} · +${fmt(q.xp)} XP · +${fmt(q.beli)} Beli</small>${isActive ? progressBar(active.progress || 0, q.count) : ''}</div>
        ${stateChip}
      </div>`;
    }).join('');
    return `<div class="ql-island ${discovered ? '' : 'undiscovered'}">
      <div class="ql-island-head"><div><b>${discovered ? isl.name : 'Undiscovered Island'}</b><span>${discovered ? islandRangeText(isl) : 'Sail nearby to reveal'}</span></div>${discovered && isl.giver ? `<small>${escapeHtml(isl.giver.name)}</small>` : ''}</div>
      <div class="ql-rows">${discovered ? rows : '<div class="muted small q-hidden">You have not found this island yet. Its quests are hidden.</div>'}</div>
    </div>`;
  }).join('');
  return `
    <div class="modal modal-quests">
      <button class="modal-x" data-mact="close" aria-label="Close">✕</button>
      <div class="panel-head"><div><div class="eyebrow">Quest Log</div><h3>First Sea Contracts</h3><span class="npc-sub">${s.completedQuests.length} of ${totalQ} quests completed · one active quest at a time</span></div></div>
      ${activeBlock}
      <div class="ql-list">${list}</div>
    </div>`;
}

// ===========================================================================
// World map
// ===========================================================================
function renderMap(ui, game, modal) {
  const s = game.state;
  const cards = ISLAND_ORDER.map((id, idx) => {
    const isl = ISLANDS[id];
    const discovered = s.discovered.includes(id);
    const current = s.currentIsland === id;
    const bosses = (isl.bosses || []).map((bid) => BOSSES[bid]);
    const bossText = bosses.length ? bosses.map((b) => `${b.name} · Lv. ${b.level}`).join('  ·  ') : 'No boss';
    let actionLabel = 'Sail here';
    if (!discovered) actionLabel = 'Undiscovered';
    else if (current) actionLabel = 'You are here';
    const activeHere = s.activeQuest?.islandId === id;
    return `<button class="island-card ${current ? 'current' : ''} ${discovered ? '' : 'locked'}" data-mact="travel" data-island="${id}" ${(!discovered || current) ? 'disabled' : ''}>
      <span class="ic-num">${String(idx + 1).padStart(2, '0')}</span>
      <span class="ic-main">
        <span class="ic-title"><b>${discovered ? isl.name : '???'}</b><em>${discovered ? islandRangeText(isl) : 'Unknown'}</em>${activeHere ? '<i class="ic-quest">Active quest</i>' : ''}</span>
        <small>${discovered ? isl.desc : 'Sail close to this island to discover it.'}</small>
        ${discovered ? `<span class="ic-boss">◆ ${bossText}</span>` : ''}
      </span>
      <span class="ic-go">${actionLabel}</span>
    </button>`;
  }).join('');
  return `
    <div class="modal modal-map">
      <button class="modal-x" data-mact="close" aria-label="Close">✕</button>
      <div class="panel-head"><div><div class="eyebrow">World Map</div><h3>The First Sea</h3><span class="npc-sub">${s.discovered.length} of 14 islands discovered · Fast travel is free to any discovered island</span></div></div>
      <div class="map-layout">
        <div class="map-canvas-wrap"><canvas id="world-map" width="1050" height="600"></canvas></div>
        <div class="map-sidebar">${cards}</div>
      </div>
    </div>`;
}

// ===========================================================================
// Help, pause, victory
// ===========================================================================
export function renderHelpModal() {
  const rows = [
    ['W A S D / Arrows', 'Move your captain'], ['Mouse', 'Aim your skills and attacks'], ['Left click / Hold', 'Basic attack'],
    ['Z  X  C  V', 'Use your equipped style skills'], ['1 2 3', 'Switch Combat · Sword · Fruit'], ['E', 'Talk to NPCs, shop, heal'],
    ['F', 'Launch your boat or dock near an island'], ['Shift', 'Sprint on land'], ['M / Q / Tab / Esc', 'Map · Quests · Captain · Menu'],
  ];
  return `
    <div class="modal modal-help">
      <button class="modal-x" data-mact="close" aria-label="Close">✕</button>
      <div class="panel-head"><div><div class="eyebrow">Captain's Handbook</div><h3>How to play</h3><span class="npc-sub">Everything you need to conquer the First Sea.</span></div></div>
      <div class="help-grid">
        <section>
          <h4 class="section-title">Controls</h4>
          <div class="key-table">${rows.map(([k, v]) => `<div><span>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join(' ')}</span><b>${v}</b></div>`).join('')}</div>
          <p class="help-mobile-note">On a phone or tablet, use the joystick on the left and the action buttons on the right. Tap the style tabs above the hotbar to switch combat styles.</p>
        </section>
        <section>
          <h4 class="section-title">Your first hour</h4>
          <ol class="help-steps">
            <li><b>Take the first quest.</b> Find the Quest Giver (gold <span class="mini-marker">!</span>). Defeat the enemies he names, then return to claim XP and Beli.</li>
            <li><b>Level up and spend stats.</b> Each level gives 3 stat points. Open Captain <kbd>Tab</kbd> to raise Melee, Defense, Sword, or Fruit.</li>
            <li><b>Get a fruit power.</b> Fruit Dealers sell three rotating fruits. You keep every fruit you learn and can equip any of them from Captain.</li>
            <li><b>Sail to new islands.</b> Press <kbd>F</kbd> on land to launch. Sail into an island's shore to dock. Follow the quest level ranges on the map.</li>
            <li><b>Fight bosses.</b> Bosses telegraph attacks on the ground — red circles and lines. Step out before they land, then strike back. Each boss drops a fruit the first time.</li>
            <li><b>Become a legend.</b> Reach Lv. 700 and defeat the Ice Admiral at Fountain City to clear the First Sea.</li>
          </ol>
          <div class="help-tip"><b>Tip:</b> Enemies drop coins and healing orbs. Healers on every island refill your HP and energy for free. Your progress saves automatically in this browser.</div>
        </section>
      </div>
      <div class="modal-actions"><button class="btn btn-primary" data-mact="close">Got it, let's sail</button></div>
    </div>`;
}

function renderPause(ui, game, modal) {
  const s = game.state, p = s.player;
  const soundOn = !ui.isMuted();
  return `
    <div class="modal modal-pause">
      <button class="modal-x" data-mact="close" aria-label="Close">✕</button>
      <div class="pause-top">
        <div class="inv-badge">Lv ${p.level}</div>
        <div><div class="eyebrow">Voyage Paused</div><h3>${escapeHtml(p.name)}</h3><span class="npc-sub">${ISLANDS[s.currentIsland]?.name || 'First Sea'} · ${s.discovered.length}/14 islands · ${fmt(p.beli)} Beli</span></div>
      </div>
      <div class="pause-menu">
        <button class="pause-item primary" data-mact="close"><span>▶</span><div><b>Resume voyage</b><small>Back to the First Sea</small></div></button>
        <button class="pause-item" data-mact="help"><span>?</span><div><b>How to play</b><small>Controls and tips</small></div></button>
        <button class="pause-item" data-mact="toggle-sound"><span>${soundOn ? '♪' : '✕'}</span><div><b>Sound effects: ${soundOn ? 'On' : 'Off'}</b><small>Short synthesized game sounds</small></div></button>
        <button class="pause-item" data-mact="to-title"><span>⌂</span><div><b>Save & return to title</b><small>Your progress is kept</small></div></button>
        <button class="pause-item danger" data-mact="${ui.resetArmed ? 'reset-confirm' : 'reset-save'}"><span>⚠</span><div><b>${ui.resetArmed ? 'Tap again to erase your save' : 'Reset save'}</b><small>${ui.resetArmed ? 'This cannot be undone!' : 'Delete your captain and start over'}</small></div></button>
      </div>
      <p class="pause-foot">Auto-saving to this browser. Fan-made project — not affiliated with GamerRobot or Roblox Corporation.</p>
    </div>`;
}

function renderVictory(ui, game, modal) {
  const s = game.state, p = s.player;
  const totalQ = Object.values(QUESTS).reduce((n, list) => n + list.length, 0);
  const bosses = s.firstBossKills.length;
  return `
    <div class="modal modal-victory">
      <div class="victory-rays"></div>
      <div class="victory-content">
        <div class="victory-crest">⚓</div>
        <div class="eyebrow">The First Sea Is Yours</div>
        <h2>Sea 1 Cleared!</h2>
        <p class="victory-sub">The Ice Admiral has fallen. From a rookie on Pirate Starter to a legend of Fountain City — every island knows your name, <b>${escapeHtml(p.name)}</b>.</p>
        <div class="victory-stats">
          <div><span>Level</span><b>${p.level}</b></div>
          <div><span>Islands discovered</span><b>${s.discovered.length} / 14</b></div>
          <div><span>Bosses defeated</span><b>${bosses} / 13</b></div>
          <div><span>Quests completed</span><b>${s.completedQuests.length} / ${totalQ}</b></div>
          <div><span>Fruits mastered</span><b>${p.fruitsOwned.length} / 8</b></div>
          <div><span>Beli earned</span><b>${fmt(p.beli)}</b></div>
        </div>
        <div class="modal-actions center"><button class="btn btn-primary btn-lg" data-mact="close">Keep sailing the First Sea</button></div>
        <p class="victory-foot">Sea 2 is not part of this fan project. There are still bosses, fruits, blades, and quests to finish across the First Sea.</p>
      </div>
    </div>`;
}

// ===========================================================================
// Main panel dispatcher
// ===========================================================================
export function renderPanel(ui, game, modal) {
  const body = (() => {
    switch (modal.kind) {
      case 'npc': return renderNpcPanel(ui, game, modal);
      case 'shop': return renderShopPanel(ui, game, modal);
      case 'inventory': return renderInventory(ui, game, modal);
      case 'quests': return renderQuests(ui, game, modal);
      case 'map': return renderMap(ui, game, modal);
      case 'help': return renderHelpModal(ui, game, modal);
      case 'pause': return renderPause(ui, game, modal);
      case 'victory': return renderVictory(ui, game, modal);
      default: return '';
    }
  })();
  // NPC, shop, help, pause and victory panels manage their own outer .modal element.
  return `<div class="modal-backdrop" data-mact="backdrop">${body}</div>`;
}

