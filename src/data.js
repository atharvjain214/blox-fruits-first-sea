// ---------------------------------------------------------------------------
// Game data: 14 First Sea islands, 13 bosses, quests, fruit powers, blades, boats.
// Fan-made project. All names and mechanics are inspired by the First Sea of
// Blox Fruits; every visual in this project is original code-drawn art.
// ---------------------------------------------------------------------------

export const WORLD = { w: 5600, h: 3200 };
export const SAVE_KEY = 'blox-fruits-first-sea-save-v2';
export const MAX_LEVEL = 700;

export const RARITIES = {
  Uncommon: { color: '#7fd08a', label: 'Uncommon' },
  Rare: { color: '#58b7ff', label: 'Rare' },
  Legendary: { color: '#ffc94a', label: 'Legendary' },
  Mythical: { color: '#ff6b8b', label: 'Mythical' },
};

// ------------------------------ Swords -------------------------------------
export const SWORDS = {
  cutlass: { id: 'cutlass', name: 'Cutlass', price: 0, req: 1, dmg: 1.0, color: '#e6edf5', desc: 'A trusty starter blade. Balanced and quick.' },
  'iron-mace': { id: 'iron-mace', name: 'Iron Mace', price: 1600, req: 15, dmg: 1.32, color: '#aeb9c7', desc: 'Heavy iron head. Slower feel, harder hits.' },
  saber: { id: 'saber', name: 'Saber', price: 5200, req: 45, dmg: 1.6, color: '#8ff0ff', desc: 'A gleaming saber said to belong to a jungle master.' },
  'dual-katana': { id: 'dual-katana', name: 'Dual Katana', price: 15000, req: 110, dmg: 1.95, color: '#d7c4ff', desc: 'Two blades, twice the pressure.' },
  'triple-katana': { id: 'triple-katana', name: 'Triple Katana', price: 38000, req: 190, dmg: 2.35, color: '#ff9edb', desc: 'A whirling storm of three enchanted blades.' },
  trident: { id: 'trident', name: 'Trident', price: 85000, req: 375, dmg: 2.85, color: '#6fe7c2', desc: 'A royal weapon that commands the tide.' },
  'shark-saw': { id: 'shark-saw', name: 'Shark Saw', price: 180000, req: 500, dmg: 3.4, color: '#8ad1ff', desc: 'A roaring saw blade from the deepest arena.' },
};
export const SWORD_ORDER = ['cutlass', 'iron-mace', 'saber', 'dual-katana', 'triple-katana', 'trident', 'shark-saw'];

// ------------------------------ Boats --------------------------------------
export const BOATS = {
  dinghy: { id: 'dinghy', name: 'Dinghy', price: 0, speed: 235, desc: 'Small, cheerful, and yours from the start.' },
  sloop: { id: 'sloop', name: 'Sloop', price: 1500, speed: 292, desc: 'A proper single-mast sailor.' },
  brig: { id: 'brig', name: 'Brig', price: 9000, speed: 352, desc: 'Fast enough to outrun a storm.' },
  galleon: { id: 'galleon', name: 'Galleon', price: 45000, speed: 420, desc: 'A floating fortress with sails to match.' },
};
export const BOAT_ORDER = ['dinghy', 'sloop', 'brig', 'galleon'];

// ------------------------------ Fruit powers -------------------------------
// Skill types: beam, cone, dash, aoe, lob, rain, projectile, barrage
export const FRUITS = {
  bomb: {
    id: 'bomb', name: 'Bomb', rarity: 'Uncommon', price: 650, color: '#ff8552', color2: '#c93f2a', desc: 'Explosive pressure. Great for clearing packs of enemies.',
    skills: [
      { name: 'Bomb Toss', desc: 'Lob an exploding bomb at the target area.', type: 'lob', dmg: 36, energy: 10, cd: 2.2, radius: 96 },
      { name: 'Self Destruct', desc: 'Blast everything around you.', type: 'aoe', dmg: 40, energy: 16, cd: 5, radius: 132 },
      { name: 'Bomb Rush', desc: 'Dash forward and leave a blast behind.', type: 'dash', dmg: 32, energy: 12, cd: 4, dist: 230, endRadius: 78 },
      { name: 'Cluster Bomb', desc: 'Rain five bombs on the target area.', type: 'rain', dmg: 30, energy: 28, cd: 10, radius: 82, count: 5, spread: 150 },
    ],
  },
  flame: {
    id: 'flame', name: 'Flame', rarity: 'Rare', price: 1300, color: '#ff7a18', color2: '#d93411', desc: 'Burn your foes with fists, bursts, and blazing storms.',
    skills: [
      { name: 'Fire Fist', desc: 'Launch a piercing pillar of fire.', type: 'beam', dmg: 50, energy: 12, cd: 2.2, length: 340, width: 70, burn: true },
      { name: 'Fire Burst', desc: 'Erupt in a ring of flame.', type: 'aoe', dmg: 54, energy: 20, cd: 5, radius: 156, burn: true },
      { name: 'Firefly', desc: 'Fire five homing embers.', type: 'barrage', dmg: 23, energy: 20, cd: 6.5, count: 5, homing: true, speed: 460, burn: true },
      { name: 'Flame Tornado', desc: 'Summon a burning cyclone around you.', type: 'aoe', dmg: 84, energy: 36, cd: 12, radius: 232, burn: true },
    ],
  },
  rubber: {
    id: 'rubber', name: 'Rubber', rarity: 'Rare', price: 1700, color: '#ff4d6d', color2: '#a81f3d', desc: 'Stretchy strikes, rocket dashes, and a storm of fists.',
    skills: [
      { name: 'Gum Pistol', desc: 'Snap a fast stretching punch forward.', type: 'projectile', dmg: 38, energy: 7, cd: 1.6, speed: 820, radius: 20, life: 0.65 },
      { name: 'Gum Bazooka', desc: 'Fire a huge piercing fist.', type: 'projectile', dmg: 56, energy: 16, cd: 4.2, speed: 720, radius: 34, life: 0.8, pierce: true },
      { name: 'Gum Rocket', desc: 'Slingshot yourself through enemies.', type: 'dash', dmg: 44, energy: 12, cd: 4, dist: 290, endRadius: 64 },
      { name: 'Gum Gatling', desc: 'Unleash a rapid barrage of fists.', type: 'barrage', dmg: 21, energy: 28, cd: 8.5, count: 9, spread: 0.65, speed: 900 },
    ],
  },
  ice: {
    id: 'ice', name: 'Ice', rarity: 'Rare', price: 2100, color: '#7fd8ff', color2: '#2f7bd8', desc: 'Freeze enemies solid and shatter them with glacial force.',
    skills: [
      { name: 'Ice Shard', desc: 'Hurl a freezing shard that chills on hit.', type: 'projectile', dmg: 42, energy: 8, cd: 1.8, speed: 780, radius: 20, life: 0.8, slow: 1.6 },
      { name: 'Ice Age', desc: 'Freeze every enemy around you.', type: 'aoe', dmg: 46, energy: 20, cd: 7, radius: 188, freeze: 2.4 },
      { name: 'Ice Bird', desc: 'A piercing bird of ice flies forward.', type: 'projectile', dmg: 58, energy: 18, cd: 5, speed: 690, radius: 36, life: 0.95, pierce: true, slow: 2 },
      { name: 'Ice Glacier', desc: 'Drop a glacier on the target area.', type: 'lob', dmg: 86, energy: 34, cd: 12, radius: 205, freeze: 3 },
    ],
  },
  dark: {
    id: 'dark', name: 'Dark', rarity: 'Legendary', price: 4200, color: '#a66bff', color2: '#3b1d77', desc: 'Drag enemies into the void. Heal from the darkness you deal.',
    skills: [
      { name: 'Dark Blade', desc: 'Send a piercing crescent of darkness.', type: 'projectile', dmg: 54, energy: 12, cd: 2.1, speed: 760, radius: 30, life: 0.85, pierce: true, lifesteal: 0.05 },
      { name: 'Dark Ball', desc: 'Drop a crushing sphere of void.', type: 'lob', dmg: 62, energy: 18, cd: 4.4, radius: 124, lifesteal: 0.08 },
      { name: 'Dark Dome', desc: 'Expand a dome that saps nearby foes.', type: 'aoe', dmg: 56, energy: 22, cd: 7, radius: 205, lifesteal: 0.2, slow: 2 },
      { name: 'Dark Vortex', desc: 'Open a massive vortex at the target area.', type: 'lob', dmg: 94, energy: 38, cd: 12, radius: 250, lifesteal: 0.15 },
    ],
  },
  light: {
    id: 'light', name: 'Light', rarity: 'Legendary', price: 4600, color: '#ffe66d', color2: '#f2a516', desc: 'Blinding speed and piercing light. Strike before they see you.',
    skills: [
      { name: 'Light Beam', desc: 'Fire a long piercing beam of light.', type: 'beam', dmg: 60, energy: 14, cd: 2.0, length: 440, width: 36 },
      { name: 'Light Kick', desc: 'Dash through enemies with a shining kick.', type: 'dash', dmg: 58, energy: 14, cd: 4.2, dist: 300, endRadius: 78 },
      { name: 'Light Barrage', desc: 'Fire six homing light bullets.', type: 'barrage', dmg: 26, energy: 20, cd: 6, count: 6, homing: true, speed: 760 },
      { name: 'Light Speed', desc: 'Blink across the field and detonate at the end.', type: 'dash', dmg: 96, energy: 36, cd: 11, dist: 370, endRadius: 192 },
    ],
  },
  magma: {
    id: 'magma', name: 'Magma', rarity: 'Legendary', price: 5600, color: '#ff5b1f', color2: '#8e1f12', desc: 'Molten devastation. Slow, heavy, and impossible to ignore.',
    skills: [
      { name: 'Magma Fist', desc: 'Hurl a molten fist that erupts on impact.', type: 'lob', dmg: 62, energy: 14, cd: 2.5, radius: 115, burn: true },
      { name: 'Magma Hound', desc: 'A homing hound of magma chases your target.', type: 'projectile', dmg: 50, energy: 16, cd: 4.4, speed: 560, radius: 28, life: 1.5, homing: true, burn: true },
      { name: 'Magma Storm', desc: 'Call down six burning meteors.', type: 'rain', dmg: 37, energy: 26, cd: 8, radius: 88, count: 6, spread: 160, burn: true },
      { name: 'Magma Eruption', desc: 'Erupt the ground around you.', type: 'aoe', dmg: 102, energy: 38, cd: 12, radius: 262, burn: true },
    ],
  },
  quake: {
    id: 'quake', name: 'Quake', rarity: 'Mythical', price: 9000, color: '#f4f1de', color2: '#8f9bb3', desc: 'Shake the very sea. The rarest power in the First Sea.',
    skills: [
      { name: 'Quake Punch', desc: 'Crack the air in a wide cone.', type: 'cone', dmg: 68, energy: 14, cd: 2.2, range: 195, angle: 1.25 },
      { name: 'Ground Quake', desc: 'Shatter the ground around you.', type: 'aoe', dmg: 72, energy: 22, cd: 5.5, radius: 212 },
      { name: 'Quake Wave', desc: 'Send a huge piercing shockwave forward.', type: 'projectile', dmg: 64, energy: 20, cd: 5, speed: 650, radius: 44, life: 1.0, pierce: true },
      { name: 'World Quake', desc: 'Rain seven world-ending tremors on the target area.', type: 'rain', dmg: 62, energy: 40, cd: 13, radius: 112, count: 7, spread: 200 },
    ],
  },
};
export const FRUIT_ORDER = ['bomb', 'flame', 'rubber', 'ice', 'dark', 'light', 'magma', 'quake'];

// ------------------------------ Combat style skills ------------------------
export const COMBAT_SKILLS = [
  { name: 'Strong Kick', desc: 'A heavy kick that hits everything in front of you.', type: 'cone', dmg: 25, energy: 8, cd: 1.5, range: 122, angle: 1.3 },
  { name: 'Whirlwind', desc: 'Spin and strike all nearby enemies.', type: 'aoe', dmg: 29, energy: 14, cd: 4, radius: 122 },
  { name: 'Flash Step', desc: 'Dash forward through enemies.', type: 'dash', dmg: 23, energy: 10, cd: 3.2, dist: 220, endRadius: 50 },
];
export const SWORD_SKILLS = [
  { name: 'Power Slash', desc: 'A wide, cutting arc in front of you.', type: 'cone', dmg: 33, energy: 6, cd: 1.6, range: 146, angle: 1.7 },
  { name: 'Lunge', desc: 'Thrust forward, cutting everything in your path.', type: 'dash', dmg: 35, energy: 10, cd: 3.5, dist: 230, endRadius: 60 },
  { name: 'Spin Slash', desc: 'A full spinning cut around you.', type: 'aoe', dmg: 39, energy: 16, cd: 5, radius: 142 },
];
export const BASIC_ATTACKS = {
  combat: { name: 'Jab', type: 'cone', dmg: 16, energy: 0, cd: 0.42, range: 88, angle: 1.25 },
  sword: { name: 'Slash', type: 'cone', dmg: 17, energy: 0, cd: 0.5, range: 114, angle: 1.55 },
  fruit: { name: 'Fruit Bolt', type: 'projectile', dmg: 16, energy: 2, cd: 0.5, speed: 720, radius: 16, life: 0.7 },
};
export const SKILL_KEYS = ['Z', 'X', 'C', 'V'];

// ------------------------------ Enemies ------------------------------------
export const ENEMIES = {
  bandit: { name: 'Bandit', level: 5, color: '#c8753f', accent: '#3b2a23', kind: 'bandit', speed: 88, radius: 17, aggro: 210 },
  monkey: { name: 'Monkey', level: 12, color: '#9a6238', accent: '#e6b27a', kind: 'monkey', speed: 112, radius: 15, scale: 0.86, aggro: 290 },
  gorilla: { name: 'Gorilla', level: 18, color: '#5d4638', accent: '#c9b39c', kind: 'gorilla', speed: 96, radius: 22, scale: 1.16, aggro: 300 },
  pirate: { name: 'Pirate', level: 35, color: '#b6403c', accent: '#2e2b3a', kind: 'pirate', speed: 102, radius: 18, aggro: 310 },
  brute: { name: 'Brute', level: 45, color: '#7d5a4f', accent: '#d9a95c', kind: 'brute', speed: 86, radius: 24, scale: 1.28, aggro: 310 },
  desert_bandit: { name: 'Desert Bandit', level: 62, color: '#d8a34c', accent: '#5a3a24', kind: 'bandit', speed: 106, radius: 17, aggro: 320 },
  desert_officer: { name: 'Desert Officer', level: 76, color: '#d9b266', accent: '#7a3f2a', kind: 'officer', speed: 102, radius: 19, aggro: 320 },
  snow_bandit: { name: 'Snow Bandit', level: 92, color: '#dbe9f2', accent: '#3d5a78', kind: 'bandit', speed: 102, radius: 17, aggro: 320 },
  snowman: { name: 'Snowman', level: 102, color: '#f4fbff', accent: '#ff8a3d', kind: 'snowman', speed: 82, radius: 22, scale: 1.12, aggro: 320, ranged: true },
  chief_petty_officer: { name: 'Chief Petty Officer', level: 122, color: '#d8dde6', accent: '#28518c', kind: 'marine', speed: 106, radius: 19, aggro: 330 },
  marine_captain: { name: 'Marine Captain', level: 128, color: '#e9edf4', accent: '#2f5fa3', kind: 'marine', speed: 110, radius: 19, aggro: 340, ranged: true, scale: 1.08 },
  sky_bandit: { name: 'Sky Bandit', level: 152, color: '#e8d7a8', accent: '#7f5bb8', kind: 'bandit', speed: 115, radius: 17, aggro: 330 },
  dark_master: { name: 'Dark Master', level: 177, color: '#3b2e55', accent: '#b47bff', kind: 'dark', speed: 112, radius: 19, aggro: 350, ranged: true },
  prisoner: { name: 'Prisoner', level: 190, color: '#9aa0a8', accent: '#4e5560', kind: 'prisoner', speed: 96, radius: 18, aggro: 340 },
  dangerous_prisoner: { name: 'Dangerous Prisoner', level: 210, color: '#7f858f', accent: '#c43b3b', kind: 'prisoner', speed: 106, radius: 21, scale: 1.1, aggro: 350 },
  ruthless_prisoner: { name: 'Ruthless Prisoner', level: 225, color: '#5e646e', accent: '#ff5a3c', kind: 'prisoner', speed: 112, radius: 23, scale: 1.2, aggro: 360 },
  toga_warrior: { name: 'Toga Warrior', level: 250, color: '#c94b3e', accent: '#f4d58d', kind: 'gladiator', speed: 108, radius: 18, aggro: 350 },
  gladiator: { name: 'Gladiator', level: 275, color: '#b8863b', accent: '#e8d5a8', kind: 'gladiator', speed: 112, radius: 23, scale: 1.16, aggro: 360 },
  military_soldier: { name: 'Military Soldier', level: 300, color: '#8f3b2e', accent: '#f0b34c', kind: 'soldier', speed: 108, radius: 19, aggro: 360 },
  military_spy: { name: 'Military Spy', level: 325, color: '#3c3a48', accent: '#ff6433', kind: 'soldier', speed: 114, radius: 18, aggro: 380, ranged: true },
  fishman_warrior: { name: 'Fishman Warrior', level: 375, color: '#3f9cbf', accent: '#bff0ff', kind: 'fishman', speed: 114, radius: 20, aggro: 370 },
  fishman_commando: { name: 'Fishman Commando', level: 400, color: '#2b759c', accent: '#ffd166', kind: 'fishman', speed: 118, radius: 20, aggro: 390, ranged: true },
  gods_guard: { name: "God's Guard", level: 450, color: '#f3ead2', accent: '#d9a43b', kind: 'sky', speed: 112, radius: 19, aggro: 370 },
  shanda: { name: 'Shanda', level: 475, color: '#e87f6a', accent: '#fff0c2', kind: 'sky', speed: 120, radius: 20, scale: 0.96, aggro: 390, ranged: true },
  royal_squad: { name: 'Royal Squad', level: 525, color: '#e0c36e', accent: '#7a3f9e', kind: 'royal', speed: 116, radius: 20, aggro: 380 },
  royal_soldier: { name: 'Royal Soldier', level: 550, color: '#c9a250', accent: '#4a2d7a', kind: 'royal', speed: 118, radius: 20, aggro: 400, ranged: true },
  galley_pirate: { name: 'Galley Pirate', level: 625, color: '#4c6a8f', accent: '#f2c14e', kind: 'pirate', speed: 118, radius: 19, aggro: 390 },
  galley_captain: { name: 'Galley Captain', level: 650, color: '#2f4a6e', accent: '#f2c14e', kind: 'officer', speed: 122, radius: 22, scale: 1.12, aggro: 410, ranged: true },
};

// ------------------------------ Bosses -------------------------------------
export const BOSSES = {
  gorilla_king: { id: 'gorilla_king', name: 'The Gorilla King', level: 25, island: 'jungle', slot: 0, color: '#5b4030', accent: '#f2c14e', kind: 'gorilla', patterns: ['slam', 'charge'], unlock: 19, hp: 1.0, speed: 118, radius: 34, scale: 1.75 },
  chef: { id: 'chef', name: 'Chef', level: 55, island: 'village', slot: 0, color: '#f0e4d0', accent: '#d64545', kind: 'chef', patterns: ['slam', 'fan'], unlock: 53, hp: 1.0, speed: 122, radius: 30, scale: 1.6 },
  the_saw: { id: 'the_saw', name: 'The Saw', level: 100, island: 'middle', slot: 0, color: '#cfd6e2', accent: '#ff5a3c', kind: 'saw', patterns: ['charge', 'fan'], unlock: 97, hp: 1.05, speed: 128, radius: 32, scale: 1.62 },
  yeti: { id: 'yeti', name: 'Yeti', level: 110, island: 'frozen', slot: 0, color: '#eaf6ff', accent: '#7fd8ff', kind: 'yeti', patterns: ['slam', 'charge'], unlock: 108, hp: 1.0, speed: 126, radius: 34, scale: 1.72 },
  vice_admiral: { id: 'vice_admiral', name: 'Vice Admiral', level: 130, island: 'marine', slot: 0, color: '#e6ebf4', accent: '#2f5fa3', kind: 'marine', patterns: ['fan', 'charge'], unlock: 128, hp: 1.0, speed: 132, radius: 31, scale: 1.64 },
  saber_expert: { id: 'saber_expert', name: 'Saber Expert', level: 200, island: 'jungle', slot: 1, color: '#3a3a46', accent: '#8ff0ff', kind: 'saber', patterns: ['charge', 'fan'], unlock: 200, hp: 1.0, speed: 155, radius: 27, scale: 1.42 },
  warden: { id: 'warden', name: 'Warden', level: 230, island: 'prison', slot: 0, color: '#4f5663', accent: '#ff5a3c', kind: 'warden', patterns: ['slam', 'fan'], unlock: 228, hp: 1.0, speed: 126, radius: 35, scale: 1.74 },
  magma_general: { id: 'magma_general', name: 'Magma General', level: 350, island: 'magma', slot: 0, color: '#5c2f2a', accent: '#ff6b2c', kind: 'magma', patterns: ['rain', 'fan', 'slam'], unlock: 348, hp: 1.0, speed: 128, radius: 34, scale: 1.72 },
  fishman_lord: { id: 'fishman_lord', name: 'Fishman Lord', level: 425, island: 'underwater', slot: 0, color: '#2c6f99', accent: '#7fffe1', kind: 'fishman', patterns: ['charge', 'rain'], unlock: 423, hp: 1.0, speed: 132, radius: 34, scale: 1.74 },
  sky_warlord: { id: 'sky_warlord', name: 'Sky Warlord', level: 500, island: 'upper', slot: 0, color: '#7a4fb5', accent: '#ffe08a', kind: 'sky', patterns: ['fan', 'rain'], unlock: 498, hp: 1.0, speed: 134, radius: 31, scale: 1.64 },
  lightning_god: { id: 'lightning_god', name: 'Lightning God', level: 575, island: 'upper', slot: 1, color: '#f4d35e', accent: '#fff7c2', kind: 'lightning', patterns: ['rain', 'charge', 'fan'], unlock: 573, hp: 1.0, speed: 138, radius: 33, scale: 1.7 },
  cyborg: { id: 'cyborg', name: 'Cyborg', level: 675, island: 'fountain', slot: 0, color: '#8a95a5', accent: '#ff5a3c', kind: 'cyborg', patterns: ['slam', 'fan', 'rain'], unlock: 673, hp: 1.05, speed: 134, radius: 36, scale: 1.78 },
  ice_admiral: { id: 'ice_admiral', name: 'Ice Admiral', level: 700, island: 'fountain', slot: 1, color: '#dff3ff', accent: '#5bb8ff', kind: 'ice', patterns: ['slam', 'fan', 'rain'], unlock: 695, hp: 1.25, speed: 142, radius: 37, scale: 1.82, final: true },
};

// ------------------------------ Islands ------------------------------------
export const ISLAND_ORDER = [
  'starter', 'jungle', 'village', 'desert', 'frozen', 'marine', 'sky', 'prison',
  'colosseum', 'middle', 'magma', 'underwater', 'upper', 'fountain',
];

export const ISLANDS = {
  starter: {
    id: 'starter', name: 'Pirate Starter', theme: 'starter', x: 600, y: 2580, rx: 360, ry: 280, minLevel: 1, maxLevel: 9,
    desc: 'A quiet beach where every legend begins.',
    giver: { name: 'Bandit Quest Giver', title: 'Starter Quest Giver', greeting: "New face, eh? The bandits in the east keep stealing our supplies. Teach them a lesson and I'll make it worth your while." },
    enemies: [{ id: 'bandit', count: 8 }], bosses: [], shops: ['fruit', 'boat'],
  },
  jungle: {
    id: 'jungle', name: 'Jungle', theme: 'jungle', x: 1450, y: 2540, rx: 390, ry: 290, minLevel: 10, maxLevel: 29,
    desc: 'Thick palms, wild monkeys, and a king who rules the canopy.',
    giver: { name: 'Adventurer', title: 'Jungle Quest Giver', greeting: "The jungle tests everyone. Monkeys, gorillas, and their king all hit harder than they look. Ready to train?" },
    enemies: [{ id: 'monkey', count: 5 }, { id: 'gorilla', count: 6 }], bosses: ['gorilla_king', 'saber_expert'], shops: ['sword'],
  },
  village: {
    id: 'village', name: 'Pirate Village', theme: 'village', x: 2300, y: 2640, rx: 380, ry: 290, minLevel: 30, maxLevel: 59,
    desc: 'A rowdy harbor town ruled by brawlers and a very angry chef.',
    giver: { name: 'Pirate Adventurer', title: 'Village Quest Giver', greeting: "This village only respects strength. Pirates and brutes roam the streets, and the Chef guards the kitchens. Think you can handle it?" },
    enemies: [{ id: 'pirate', count: 5 }, { id: 'brute', count: 6 }], bosses: ['chef'], shops: ['fruit', 'sword'],
  },
  desert: {
    id: 'desert', name: 'Desert', theme: 'desert', x: 3150, y: 2540, rx: 410, ry: 300, minLevel: 60, maxLevel: 89,
    desc: 'Endless dunes patrolled by bandits and their officers.',
    giver: { name: 'Desert Adventurer', title: 'Desert Quest Giver', greeting: "The sun is brutal, but the bandits are worse. Watch the dunes and keep moving. The oasis is yours if you earn it." },
    enemies: [{ id: 'desert_bandit', count: 5 }, { id: 'desert_officer', count: 6 }], bosses: [], shops: ['sword'],
  },
  frozen: {
    id: 'frozen', name: 'Frozen Village', theme: 'snow', x: 4000, y: 2640, rx: 400, ry: 290, minLevel: 90, maxLevel: 119,
    desc: 'Snow buried, wind battered, and home to a very territorial Yeti.',
    giver: { name: 'Villager', title: 'Frozen Village Quest Giver', greeting: "Our fires barely stay lit. Snow bandits raid the stores and a Yeti stalks the ridge. Please, help us." },
    enemies: [{ id: 'snow_bandit', count: 5 }, { id: 'snowman', count: 6 }], bosses: ['yeti'], shops: [],
  },
  marine: {
    id: 'marine', name: 'Marine Fortress', theme: 'marine', x: 4800, y: 2340, rx: 360, ry: 280, minLevel: 120, maxLevel: 149,
    desc: 'A stone fortress with drilled officers and a Vice Admiral on deck.',
    giver: { name: 'Marine Quest Giver', title: 'Fortress Quest Giver', greeting: "Halt. This fortress runs on discipline. Prove your strength against our officers and you may keep your teeth." },
    enemies: [{ id: 'chief_petty_officer', count: 5 }, { id: 'marine_captain', count: 6 }], bosses: ['vice_admiral'], shops: ['sword'],
  },
  sky: {
    id: 'sky', name: 'Skylands', theme: 'sky', x: 4700, y: 1500, rx: 390, ry: 280, minLevel: 150, maxLevel: 189,
    desc: 'Cloud islands above the sea, patrolled by sky bandits and dark masters.',
    giver: { name: 'Sky Adventurer', title: 'Skylands Quest Giver', greeting: "Up here, falling is always an option. Sky bandits and Dark Masters guard the clouds. Keep your footing." },
    enemies: [{ id: 'sky_bandit', count: 5 }, { id: 'dark_master', count: 6 }], bosses: [], shops: [],
  },
  prison: {
    id: 'prison', name: 'Prison', theme: 'prison', x: 3750, y: 1150, rx: 390, ry: 290, minLevel: 190, maxLevel: 249,
    desc: 'A grim island jail where the prisoners run the yard and the Warden rules all.',
    giver: { name: 'Head Jailer', title: 'Prison Quest Giver', greeting: "The inmates have taken over the yard. Dangerous ones, ruthless ones, all of them. Thin them out and the Warden is yours to face." },
    enemies: [{ id: 'prisoner', count: 5 }, { id: 'dangerous_prisoner', count: 5 }, { id: 'ruthless_prisoner', count: 5 }], bosses: ['warden'], shops: [],
  },
  colosseum: {
    id: 'colosseum', name: 'Colosseum', theme: 'colosseum', x: 2800, y: 1500, rx: 390, ry: 290, minLevel: 250, maxLevel: 299,
    desc: 'A grand arena of sand and steel. Only the crowd favorite walks out.',
    giver: { name: 'Colosseum Emperor', title: 'Arena Quest Giver', greeting: "You there! The crowd grows bored. Toga Warriors and Gladiators await in the sands. Give them a show!" },
    enemies: [{ id: 'toga_warrior', count: 5 }, { id: 'gladiator', count: 6 }], bosses: [], shops: ['fruit', 'sword'],
  },
  middle: {
    id: 'middle', name: 'Middle Town', theme: 'town', x: 1100, y: 1750, rx: 360, ry: 270, minLevel: 0, maxLevel: 0,
    desc: 'The crossroads of the First Sea. Every dealer, every rumor, one safe harbor.',
    giver: { name: 'Bounty Master', title: 'Town Bounty Master', greeting: "Middle Town is a safe harbor, but trouble still washes ashore. The Saw is lurking near town. Bring me his blade and I'll make you rich." },
    enemies: [], bosses: ['the_saw'], shops: ['fruit', 'sword', 'boat'], safe: true,
  },
  magma: {
    id: 'magma', name: 'Magma Village', theme: 'magma', x: 600, y: 1000, rx: 390, ry: 290, minLevel: 300, maxLevel: 374,
    desc: 'Ash in the air, lava underfoot, and a Magma General in command.',
    giver: { name: 'The Mayor', title: 'Magma Village Quest Giver', greeting: "The mountain is restless and so is the General. Soldiers and spies are everywhere. Watch your step — literally." },
    enemies: [{ id: 'military_soldier', count: 5 }, { id: 'military_spy', count: 6 }], bosses: ['magma_general'], shops: ['sword'],
  },
  underwater: {
    id: 'underwater', name: 'Underwater City', theme: 'underwater', x: 1500, y: 440, rx: 400, ry: 290, minLevel: 375, maxLevel: 449,
    desc: 'A drowned metropolis of coral towers and fishmen warriors.',
    giver: { name: 'King Neptune', title: 'Underwater Quest Giver', greeting: "My city sleeps beneath the waves, yet the Fishman Lord stirs rebellion. Show his warriors the strength of a true captain." },
    enemies: [{ id: 'fishman_warrior', count: 5 }, { id: 'fishman_commando', count: 6 }], bosses: ['fishman_lord'], shops: [],
  },
  upper: {
    id: 'upper', name: 'Upper Skylands', theme: 'upper', x: 2900, y: 450, rx: 400, ry: 290, minLevel: 450, maxLevel: 624,
    desc: 'Golden ruins above the clouds. Home of the Sky Warlord and the Lightning God.',
    giver: { name: 'Mole', title: 'Upper Skylands Quest Giver', greeting: "You've come far, surface dweller. God's Guards, Shanda, and the Royal Army stand between you and the gods of these skies." },
    enemies: [{ id: 'gods_guard', count: 4 }, { id: 'shanda', count: 4 }, { id: 'royal_squad', count: 4 }, { id: 'royal_soldier', count: 4 }], bosses: ['sky_warlord', 'lightning_god'], shops: [],
  },
  fountain: {
    id: 'fountain', name: 'Fountain City', theme: 'fountain', x: 4300, y: 480, rx: 400, ry: 300, minLevel: 625, maxLevel: 700,
    desc: 'The shining capital of the First Sea, and its final test.',
    giver: { name: 'Freezeburg Quest Giver', title: 'Fountain City Quest Giver', greeting: "Beyond these fountains lies the end of the First Sea. The Cyborg and the Ice Admiral guard the way. Only a legend will pass." },
    enemies: [{ id: 'galley_pirate', count: 5 }, { id: 'galley_captain', count: 5 }], bosses: ['cyborg', 'ice_admiral'], shops: ['fruit', 'sword', 'boat'],
  },
};

// ------------------------------ Quests -------------------------------------
// Sequential per island. Target is an enemy id or a boss id.
const Q = (target, count, req, xp, beli) => ({ target, count, req, xp, beli });

export const QUESTS = {
  starter: [Q('bandit', 5, 1, 140, 180)],
  jungle: [Q('monkey', 6, 10, 420, 320), Q('gorilla', 6, 15, 700, 480), Q('gorilla_king', 1, 20, 1700, 850)],
  village: [Q('pirate', 6, 30, 1200, 650), Q('brute', 6, 40, 1900, 850), Q('chef', 1, 55, 4800, 1900)],
  desert: [Q('desert_bandit', 6, 60, 3000, 1050), Q('desert_officer', 6, 75, 4500, 1250)],
  frozen: [Q('snow_bandit', 6, 90, 6400, 1550), Q('snowman', 6, 100, 8500, 1800), Q('yeti', 1, 110, 16000, 3600)],
  marine: [Q('chief_petty_officer', 6, 120, 11500, 2100), Q('marine_captain', 6, 125, 13500, 2500), Q('vice_admiral', 1, 130, 26000, 5200)],
  sky: [Q('sky_bandit', 6, 150, 19000, 2900), Q('dark_master', 6, 175, 26500, 3300)],
  prison: [Q('prisoner', 6, 190, 34000, 3600), Q('dangerous_prisoner', 6, 210, 42000, 4100), Q('ruthless_prisoner', 6, 225, 50000, 4600), Q('warden', 1, 230, 95000, 9500)],
  colosseum: [Q('toga_warrior', 6, 250, 62000, 5400), Q('gladiator', 6, 275, 75000, 6200)],
  middle: [Q('the_saw', 1, 100, 38000, 5500)],
  magma: [Q('military_soldier', 6, 300, 93000, 6700), Q('military_spy', 6, 325, 108000, 7700), Q('magma_general', 1, 350, 210000, 15000)],
  underwater: [Q('fishman_warrior', 6, 375, 145000, 9200), Q('fishman_commando', 6, 400, 170000, 10200), Q('fishman_lord', 1, 425, 330000, 19000)],
  upper: [Q('gods_guard', 6, 450, 215000, 11200), Q('shanda', 6, 475, 245000, 12200), Q('sky_warlord', 1, 500, 430000, 19000), Q('royal_squad', 6, 525, 285000, 13200), Q('royal_soldier', 6, 550, 310000, 14200), Q('lightning_god', 1, 575, 540000, 23000)],
  fountain: [Q('galley_pirate', 6, 625, 410000, 16500), Q('galley_captain', 6, 650, 440000, 17500), Q('cyborg', 1, 675, 720000, 26000), Q('ice_admiral', 1, 700, 1000000, 55000)],
};

// Helpers
export function targetName(target) {
  return ENEMIES[target]?.name || BOSSES[target]?.name || target;
}
export function isBossTarget(target) {
  return Boolean(BOSSES[target]);
}
export function targetLevel(target) {
  return ENEMIES[target]?.level || BOSSES[target]?.level || 1;
}
export function xpNeed(level) {
  if (level >= MAX_LEVEL) return 1;
  return Math.round(55 + level * 21 + Math.pow(level, 1.75) * 1.25);
}
export function islandRangeText(island) {
  if (island.id === 'middle') return 'Safe hub · Boss Lv. 100';
  return `Lv. ${island.minLevel}–${island.maxLevel}`;
}
export function questKey(islandId, index) {
  return `${islandId}:${index}`;
}

// Theme palettes for canvas rendering
export const THEMES = {
  starter: { sand: '#f1d38e', sand2: '#e4bd70', ground: '#7fcf62', ground2: '#5fbb55', dark: '#3e8f47', foam: '#e8fbff', tree: 'palm', accent: '#ff8a5c', water: '#1d7fa8' },
  jungle: { sand: '#e8ca84', sand2: '#d6b168', ground: '#3fa65a', ground2: '#2f8c50', dark: '#1e6b42', foam: '#e8fbff', tree: 'palm', accent: '#ffd166', water: '#18789c' },
  village: { sand: '#efd28c', sand2: '#dfbb72', ground: '#8ccf63', ground2: '#6fbd58', dark: '#4b9647', foam: '#e8fbff', tree: 'oak', accent: '#e2574c', water: '#1b7aa2' },
  desert: { sand: '#f3cd7a', sand2: '#e3b25f', ground: '#e8b65d', ground2: '#d9a24e', dark: '#b8803e', foam: '#fff3d6', tree: 'cactus', accent: '#ffb84d', water: '#2192b3' },
  snow: { sand: '#d9eef7', sand2: '#c5e2ef', ground: '#f5fbff', ground2: '#dcecf5', dark: '#a9cfe2', foam: '#ffffff', tree: 'pine', accent: '#7fd8ff', water: '#1a6f98' },
  marine: { sand: '#e3d2a2', sand2: '#d2bd88', ground: '#90a7b6', ground2: '#758e9f', dark: '#536c7d', foam: '#eefaff', tree: 'pillar', accent: '#3f6fb5', water: '#1a6488' },
  sky: { sand: '#f7e7bf', sand2: '#ead4a0', ground: '#c6eed3', ground2: '#a7e0c0', dark: '#79c4a6', foam: '#ffffff', tree: 'cloud', accent: '#a47bea', water: '#2b8fb5' },
  prison: { sand: '#b8ab92', sand2: '#a1967e', ground: '#6e7684', ground2: '#5b6371', dark: '#3e4550', foam: '#d8e4ea', tree: 'pillar', accent: '#ff6b4a', water: '#165a7c' },
  colosseum: { sand: '#e5c58e', sand2: '#d4ae72', ground: '#c8975f', ground2: '#b5834c', dark: '#8c6238', foam: '#fff0d2', tree: 'pillar', accent: '#e35b45', water: '#1f7fa3' },
  town: { sand: '#ead7a3', sand2: '#d8c086', ground: '#93d16b', ground2: '#77bd59', dark: '#539a4b', foam: '#effcff', tree: 'oak', accent: '#ffb347', water: '#1d7fa8' },
  magma: { sand: '#57392f', sand2: '#442d29', ground: '#362a2c', ground2: '#2b2226', dark: '#1e181d', foam: '#ffb27a', tree: 'dead', accent: '#ff6b2c', water: '#4b2b2b' },
  underwater: { sand: '#73cbdb', sand2: '#56b4ca', ground: '#2f92b2', ground2: '#237c9e', dark: '#185b7a', foam: '#c8f6ff', tree: 'coral', accent: '#67f0df', water: '#0e5c84' },
  upper: { sand: '#ffe8a3', sand2: '#f1d27f', ground: '#9fe6d0', ground2: '#7cd3bf', dark: '#49ad9e', foam: '#ffffff', tree: 'cloud', accent: '#ffd166', water: '#288fbd' },
  fountain: { sand: '#e9dcc1', sand2: '#d8c7a3', ground: '#8dd6a4', ground2: '#6cc58f', dark: '#469f74', foam: '#f4fff9', tree: 'oak', accent: '#5fc8ff', water: '#1c83b0' },
};
