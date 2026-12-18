// cards.js — the four lantern factions, all 36 cards and the 8 relics of
// Emberfall Duel. A faction is told apart by colour AND shape, never by text
// alone. fx entries are [effect, amount]: burn, vuln, weak, thorns, strength,
// heal, draw, energy, drain. kind decides the big number on the card face:
// strike = damage, guard = shield, trick = its main effect amount.

export const FACTIONS = {
  ember: { name: 'EMBER', shape: '▲', colour: '#ff7a2f', deep: '#8a2c07', glow: 'rgba(255,122,47,.55)', sky: ['#3a0d02', '#b33c08'] },
  tide:  { name: 'TIDE',  shape: '●', colour: '#2fb7ff', deep: '#0a4a73', glow: 'rgba(47,183,255,.55)', sky: ['#02182e', '#0b5e8f'] },
  thorn: { name: 'THORN', shape: '◆', colour: '#4ade6e', deep: '#14532a', glow: 'rgba(74,222,110,.5)',  sky: ['#041f0e', '#1c7a3d'] },
  gale:  { name: 'GALE',  shape: '✦', colour: '#c084fc', deep: '#4c1d95', glow: 'rgba(192,132,252,.55)', sky: ['#1c0533', '#6d28b8'] },
  lantern: { name: 'LANTERN', shape: '🏮', colour: '#ffd166', deep: '#8a5a07', glow: 'rgba(255,209,102,.6)', sky: ['#2e1c02', '#b8860b'] },
};

export const CARD_LIBRARY = [
  // ---- Ember: raw fire and Burn, which ticks at the foe's turn start ----
  { id: 'cinder-jab',    name: 'Cinder Jab',    faction: 'ember', kind: 'strike', cost: 1, power: 3,  rarity: 'common', text: 'Deal 3 damage.' },
  { id: 'ember-brand',   name: 'Ember Brand',   faction: 'ember', kind: 'strike', cost: 1, power: 2,  rarity: 'common', text: 'Deal 2. Apply Burn 2.', fx: [['burn', 2]] },
  { id: 'lantern-flare', name: 'Lantern Flare', faction: 'ember', kind: 'strike', cost: 2, power: 5,  rarity: 'common', text: 'Deal 5 damage.' },
  { id: 'pyre-maul',     name: 'Pyre Maul',     faction: 'ember', kind: 'strike', cost: 3, power: 8,  rarity: 'rare',   text: 'Deal 8 damage.' },
  { id: 'ashen-veil',    name: 'Ashen Veil',    faction: 'ember', kind: 'guard',  cost: 1, power: 4,  rarity: 'common', text: 'Gain 4 shield.' },
  { id: 'rekindle',      name: 'Rekindle',      faction: 'ember', kind: 'trick',  cost: 1, power: 3,  rarity: 'common', text: 'Heal 3 life.', fx: [['heal', 3]] },
  { id: 'forge-heart',   name: 'Forge Heart',   faction: 'ember', kind: 'trick',  cost: 2, power: 1,  rarity: 'rare',   text: 'Gain Strength 1: your strikes deal +1.', fx: [['strength', 1]] },
  { id: 'inferno-crown', name: 'Inferno Crown', faction: 'ember', kind: 'strike', cost: 4, power: 9,  rarity: 'epic',   text: 'Deal 9. Apply Burn 4.', fx: [['burn', 4]] },
  // ---- Tide: control, draw, Weak and Vulnerable ----
  { id: 'ripple-cut',    name: 'Ripple Cut',    faction: 'tide', kind: 'strike', cost: 1, power: 2,  rarity: 'common', text: 'Deal 2 damage. Draw 1.', fx: [['draw', 1]] },
  { id: 'undertow',      name: 'Undertow',      faction: 'tide', kind: 'strike', cost: 2, power: 4,  rarity: 'common', text: 'Deal 4 damage.' },
  { id: 'glass-wave',    name: 'Glass Wave',    faction: 'tide', kind: 'guard',  cost: 2, power: 7,  rarity: 'common', text: 'Gain 7 shield.' },
  { id: 'deep-breath',   name: 'Deep Breath',   faction: 'tide', kind: 'trick',  cost: 0, power: 2,  rarity: 'common', text: 'Draw 2 cards.', fx: [['draw', 2]] },
  { id: 'cold-snap',     name: 'Cold Snap',     faction: 'tide', kind: 'trick',  cost: 2, power: 3,  rarity: 'rare',   text: 'Deal 3. Foe loses 1 energy next turn.', fx: [['drain', 1]] },
  { id: 'expose-reef',   name: 'Expose the Reef', faction: 'tide', kind: 'trick', cost: 1, power: 4, rarity: 'rare',  text: 'Foe is Vulnerable: next strike against them +4.', fx: [['vuln', 4]] },
  { id: 'mist-shroud',   name: 'Mist Shroud',   faction: 'tide', kind: 'trick',  cost: 1, power: 3,  rarity: 'rare',   text: 'Foe is Weak: their next strike −3.', fx: [['weak', 3]] },
  { id: 'leviathan-song', name: 'Leviathan Song', faction: 'tide', kind: 'strike', cost: 4, power: 10, rarity: 'epic', text: 'Deal 10 damage. Draw 1.', fx: [['draw', 1]] },
  // ---- Thorn: steady pressure, Thorns, healing ----
  { id: 'briar-spike',   name: 'Briar Spike',   faction: 'thorn', kind: 'strike', cost: 1, power: 3,  rarity: 'common', text: 'Deal 3 damage.' },
  { id: 'root-lash',     name: 'Root Lash',     faction: 'thorn', kind: 'strike', cost: 2, power: 6,  rarity: 'common', text: 'Deal 6 damage.' },
  { id: 'bark-wall',     name: 'Bark Wall',     faction: 'thorn', kind: 'guard',  cost: 1, power: 5,  rarity: 'common', text: 'Gain 5 shield.' },
  { id: 'sap-feast',     name: 'Sap Feast',     faction: 'thorn', kind: 'trick',  cost: 2, power: 5,  rarity: 'common', text: 'Heal 5 life.', fx: [['heal', 5]] },
  { id: 'briar-coat',    name: 'Briar Coat',    faction: 'thorn', kind: 'trick',  cost: 1, power: 2,  rarity: 'rare',   text: 'Gain Thorns 2: attackers take 2 back.', fx: [['thorns', 2]] },
  { id: 'thorn-crown',   name: 'Thorn Crown',   faction: 'thorn', kind: 'strike', cost: 4, power: 11, rarity: 'rare',   text: 'Deal 11 damage.' },
  { id: 'worldroot',     name: 'Worldroot',     faction: 'thorn', kind: 'guard',  cost: 3, power: 10, rarity: 'epic',   text: 'Gain 10 shield. Heal 3.', fx: [['heal', 3]] },
  { id: 'seed-bomb',     name: 'Seed Bomb',     faction: 'thorn', kind: 'strike', cost: 2, power: 4,  rarity: 'rare',   text: 'Deal 4. Apply Burn 2.', fx: [['burn', 2]] },
  // ---- Gale: speed, energy, combos ----
  { id: 'gust-knife',    name: 'Gust Knife',    faction: 'gale', kind: 'strike', cost: 1, power: 3,  rarity: 'common', text: 'Deal 3 damage.' },
  { id: 'sky-dancer',    name: 'Sky Dancer',    faction: 'gale', kind: 'strike', cost: 2, power: 5,  rarity: 'common', text: 'Deal 5 damage.' },
  { id: 'wind-mirror',   name: 'Wind Mirror',   faction: 'gale', kind: 'guard',  cost: 2, power: 6,  rarity: 'common', text: 'Gain 6 shield.' },
  { id: 'second-wind',   name: 'Second Wind',   faction: 'gale', kind: 'trick',  cost: 1, power: 1,  rarity: 'common', text: 'Gain 1 energy. Draw 1.', fx: [['energy', 1], ['draw', 1]] },
  { id: 'storm-herald',  name: 'Storm Herald',  faction: 'gale', kind: 'strike', cost: 3, power: 7,  rarity: 'rare',   text: 'Deal 7 damage. Draw 1.', fx: [['draw', 1]] },
  { id: 'tailwind',      name: 'Tailwind',      faction: 'gale', kind: 'trick',  cost: 0, power: 1,  rarity: 'rare',   text: 'Gain 1 energy.', fx: [['energy', 1]] },
  { id: 'cyclone-edge',  name: 'Cyclone Edge',  faction: 'gale', kind: 'strike', cost: 2, power: 4,  rarity: 'rare',   text: 'Deal 4. Foe is Weak (−3).', fx: [['weak', 3]] },
  { id: 'tempest-queen', name: 'Tempest Queen', faction: 'gale', kind: 'strike', cost: 5, power: 13, rarity: 'epic',   text: 'Deal 13 damage.' },
  // ---- Lantern: draft-only epics, the road's own light ----
  { id: 'first-lantern', name: 'The First Lantern', faction: 'lantern', kind: 'trick', cost: 2, power: 2, rarity: 'epic', text: 'Heal 6. Draw 2.', fx: [['heal', 6], ['draw', 2]] },
  { id: 'dawn-verdict',  name: 'Dawn Verdict',  faction: 'lantern', kind: 'strike', cost: 3, power: 7,  rarity: 'epic', text: 'Deal 7. Foe is Vulnerable (+4).', fx: [['vuln', 4]] },
  { id: 'pilgrim-shield', name: 'Pilgrim Shield', faction: 'lantern', kind: 'guard', cost: 2, power: 8,  rarity: 'epic', text: 'Gain 8 shield. Gain Thorns 1.', fx: [['thorns', 1]] },
  { id: 'emberfall',     name: 'EMBERFALL',     faction: 'lantern', kind: 'strike', cost: 5, power: 12, rarity: 'epic', text: 'Deal 12. Apply Burn 3.', fx: [['burn', 3]] },
];

const byId = new Map(CARD_LIBRARY.map((c) => [c.id, c]));
export const cardById = (id) => byId.get(id);

// Relics: permanent boons drafted between Wardens. Each changes a rule the
// player can see on the table (badges in the relic row).
export const RELICS = [
  { id: 'ember-heart',   icon: '▲', name: 'Ember Heart',   text: 'Your strikes deal +1 damage.' },
  { id: 'tide-pearl',    icon: '●', name: 'Tide Pearl',    text: 'Draw 1 extra card each turn.' },
  { id: 'thorn-idol',    icon: '◆', name: 'Thorn Idol',    text: 'Start every duel with Thorns 2.' },
  { id: 'gale-feather',  icon: '✦', name: 'Gale Feather',  text: '+1 energy every turn.' },
  { id: 'lantern-oil',   icon: '🏮', name: 'Lantern Oil',   text: '+6 max life, heal 6 now.' },
  { id: 'glass-aegis',   icon: '🛡', name: 'Glass Aegis',   text: 'Start every duel with 8 shield.' },
  { id: 'surge-prism',   icon: '🔺', name: 'Surge Prism',   text: 'SURGE deals +4 instead of +2.' },
  { id: 'kindled-crown', icon: '👑', name: 'Kindled Crown', text: 'KINDLED draws 2 cards instead of 1.' },
];
const relicMap = new Map(RELICS.map((r) => [r.id, r]));
export const relicById = (id) => relicMap.get(id);

// The lantern-bearer's starting deck: 20 cards, all four lanterns, cheap
// openers doubled so turn 1 always moves. Drafts grow it between Wardens.
export function starterDeckIds() {
  return [
    'cinder-jab', 'cinder-jab', 'ember-brand', 'lantern-flare', 'ashen-veil', 'rekindle',
    'ripple-cut', 'ripple-cut', 'undertow', 'glass-wave', 'deep-breath',
    'briar-spike', 'briar-spike', 'root-lash', 'bark-wall', 'sap-feast',
    'gust-knife', 'gust-knife', 'sky-dancer', 'wind-mirror',
  ];
}

let uidCounter = 0;
export function makeCard(id) {
  return { ...cardById(id), uid: `${id}-${++uidCounter}` };
}

export function shuffledDeck(ids, rng) {
  const deck = ids.map(makeCard);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Reward draft: two cards (rare/epic weighted) and one relic the player does
// not own yet — or a big heal once the relics run out.
export function draftRewards(rng, stage, ownedRelics) {
  const pool = CARD_LIBRARY.filter((c) => c.rarity !== 'common' || rng() < 0.25);
  const picks = [];
  while (picks.length < 2) {
    const c = pool[Math.floor(rng() * pool.length)];
    if (!picks.includes(c.id)) picks.push(c.id);
  }
  const rewards = picks.map((id) => ({ type: 'card', id }));
  const freeRelics = RELICS.filter((r) => !ownedRelics.includes(r.id));
  if (freeRelics.length && (stage % 2 === 0 || rng() < 0.6)) {
    rewards.push({ type: 'relic', id: freeRelics[Math.floor(rng() * freeRelics.length)].id });
  } else {
    rewards.push({ type: 'heal', amount: 10 });
  }
  return rewards;
}
