// cards.js — the four lantern factions and every card in Emberfall Duel.
// A faction is told apart by colour AND shape, never by text alone.

export const FACTIONS = {
  ember: { name: 'EMBER', shape: '▲', colour: '#ff7a2f', deep: '#8a2c07', glow: 'rgba(255,122,47,.55)' },
  tide:  { name: 'TIDE',  shape: '●', colour: '#2fb7ff', deep: '#0a4a73', glow: 'rgba(47,183,255,.55)' },
  thorn: { name: 'THORN', shape: '◆', colour: '#4ade6e', deep: '#14532a', glow: 'rgba(74,222,110,.5)' },
  gale:  { name: 'GALE',  shape: '✦', colour: '#c084fc', deep: '#4c1d95', glow: 'rgba(192,132,252,.55)' },
};

// kind: strike = damage to the foe · guard = shield for you · trick = a special effect.
// power is the big number on the card face.
export const CARD_LIBRARY = [
  // Ember — raw fire
  { id: 'cinder-jab',    name: 'Cinder Jab',    faction: 'ember', kind: 'strike', cost: 1, power: 3,  text: 'Deal 3 damage.' },
  { id: 'lantern-flare', name: 'Lantern Flare', faction: 'ember', kind: 'strike', cost: 2, power: 5,  text: 'Deal 5 damage.' },
  { id: 'pyre-maul',     name: 'Pyre Maul',     faction: 'ember', kind: 'strike', cost: 3, power: 8,  text: 'Deal 8 damage.' },
  { id: 'ashen-veil',    name: 'Ashen Veil',    faction: 'ember', kind: 'guard',  cost: 1, power: 4,  text: 'Gain 4 shield.' },
  { id: 'rekindle',      name: 'Rekindle',      faction: 'ember', kind: 'trick',  cost: 1, power: 3,  text: 'Heal 3 life.', effect: 'heal' },
  // Tide — control and draw
  { id: 'ripple-cut',    name: 'Ripple Cut',    faction: 'tide', kind: 'strike', cost: 1, power: 2,  text: 'Deal 2 damage. Draw 1.', effect: 'draw' },
  { id: 'undertow',      name: 'Undertow',      faction: 'tide', kind: 'strike', cost: 2, power: 4,  text: 'Deal 4 damage.' },
  { id: 'glass-wave',    name: 'Glass Wave',    faction: 'tide', kind: 'guard',  cost: 2, power: 7,  text: 'Gain 7 shield.' },
  { id: 'deep-breath',   name: 'Deep Breath',   faction: 'tide', kind: 'trick',  cost: 0, power: 2,  text: 'Draw 2 cards.', effect: 'draw2' },
  { id: 'cold-snap',     name: 'Cold Snap',     faction: 'tide', kind: 'trick',  cost: 2, power: 3,  text: 'Deal 3. Warden loses 1 energy.', effect: 'drain' },
  // Thorn — steady pressure
  { id: 'briar-spike',   name: 'Briar Spike',   faction: 'thorn', kind: 'strike', cost: 1, power: 3,  text: 'Deal 3 damage.' },
  { id: 'root-lash',     name: 'Root Lash',     faction: 'thorn', kind: 'strike', cost: 2, power: 6,  text: 'Deal 6 damage.' },
  { id: 'bark-wall',     name: 'Bark Wall',     faction: 'thorn', kind: 'guard',  cost: 1, power: 5,  text: 'Gain 5 shield.' },
  { id: 'sap-feast',     name: 'Sap Feast',     faction: 'thorn', kind: 'trick',  cost: 2, power: 5,  text: 'Heal 5 life.', effect: 'heal' },
  { id: 'thorn-crown',   name: 'Thorn Crown',   faction: 'thorn', kind: 'strike', cost: 4, power: 11, text: 'Deal 11 damage.' },
  // Gale — speed and tricks
  { id: 'gust-knife',    name: 'Gust Knife',    faction: 'gale', kind: 'strike', cost: 1, power: 3,  text: 'Deal 3 damage.' },
  { id: 'sky-dancer',    name: 'Sky Dancer',    faction: 'gale', kind: 'strike', cost: 2, power: 5,  text: 'Deal 5 damage.' },
  { id: 'wind-mirror',   name: 'Wind Mirror',   faction: 'gale', kind: 'guard',  cost: 2, power: 6,  text: 'Gain 6 shield.' },
  { id: 'second-wind',   name: 'Second Wind',   faction: 'gale', kind: 'trick',  cost: 1, power: 1,  text: 'Gain 1 energy. Draw 1.', effect: 'energy' },
  { id: 'storm-herald',  name: 'Storm Herald',  faction: 'gale', kind: 'strike', cost: 3, power: 7,  text: 'Deal 7 damage. Draw 1.', effect: 'draw' },
];

const byId = new Map(CARD_LIBRARY.map((c) => [c.id, c]));
export const cardById = (id) => byId.get(id);

// Each duellist fights with the same 24-card lantern deck: every card once,
// plus a second copy of the four cheap openers so early turns always move.
export function buildDeck(rng) {
  const ids = CARD_LIBRARY.map((c) => c.id)
    .concat(['cinder-jab', 'ripple-cut', 'briar-spike', 'gust-knife']);
  const deck = ids.map((id) => ({ ...cardById(id), uid: Math.random().toString(36).slice(2, 9) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
