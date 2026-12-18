// wardens.js — the campaign ladder: five Wardens of the Emberfall road, each
// with a faction deck, a passive rule shown on the table, and a mask colour.
// Plus the three difficulties chosen on the title screen.

export const DIFFICULTIES = {
  story:     { name: 'STORY',     lifeMul: 0.8,  energyDelta: -1, scoreMul: 1, blurb: 'A gentle road. Wardens hit softer.' },
  duel:      { name: 'DUEL',      lifeMul: 1,    energyDelta: 0,  scoreMul: 1, blurb: 'The road as written. Read intent, guard well.' },
  nightfall: { name: 'NIGHTFALL', lifeMul: 1.15, energyDelta: 1,  scoreMul: 2, blurb: 'Tougher Wardens, double score. For lantern masters.' },
};

// passive ids are implemented in engine.js: burnAura, deepDraw, thornHide,
// swiftHands, growingStrength.
export const WARDENS = [
  {
    name: 'BRAM', title: 'the Cinder-Keeper', faction: 'ember', life: 26, energy: 4,
    passive: 'burnAura', passiveText: 'Kindling Aura: his strikes apply Burn 1.',
    quote: '“Mind the sparks, little bearer.”',
    deck: ['cinder-jab', 'cinder-jab', 'ember-brand', 'ember-brand', 'lantern-flare', 'lantern-flare',
      'ashen-veil', 'ashen-veil', 'rekindle', 'pyre-maul', 'briar-spike', 'gust-knife',
      'ripple-cut', 'bark-wall', 'forge-heart', 'seed-bomb', 'sky-dancer', 'undertow'],
  },
  {
    name: 'SELLA', title: 'of the Glass Tide', faction: 'tide', life: 34, energy: 4,
    passive: 'deepDraw', passiveText: 'Deep Tide: she draws an extra card each turn.',
    quote: '“The tide always shows its hand. Eventually.”',
    deck: ['ripple-cut', 'ripple-cut', 'undertow', 'undertow', 'glass-wave', 'glass-wave',
      'deep-breath', 'deep-breath', 'cold-snap', 'expose-reef', 'mist-shroud', 'leviathan-song',
      'cinder-jab', 'gust-knife', 'wind-mirror', 'sap-feast', 'sky-dancer', 'ashen-veil'],
  },
  {
    name: 'ROOTMOTHER', title: 'the Old Thorn', faction: 'thorn', life: 34, energy: 4,
    passive: 'thornHide', passiveText: 'Thorn Hide: Thorns 2 — your strikes bite back.',
    quote: '“Every road grows over, child. Even yours.”',
    deck: ['briar-spike', 'briar-spike', 'root-lash', 'root-lash', 'bark-wall', 'bark-wall',
      'sap-feast', 'sap-feast', 'briar-coat', 'thorn-crown', 'seed-bomb', 'worldroot',
      'cinder-jab', 'ember-brand', 'glass-wave', 'gust-knife', 'rekindle', 'undertow'],
  },
  {
    name: 'VEX', title: 'the Gale Herald', faction: 'gale', life: 40, energy: 5,
    passive: 'swiftHands', passiveText: 'Swift Hands: he plays up to 4 cards a turn.',
    quote: '“Catch the wind, or don’t. It won’t wait.”',
    deck: ['gust-knife', 'gust-knife', 'sky-dancer', 'sky-dancer', 'wind-mirror', 'wind-mirror',
      'second-wind', 'second-wind', 'storm-herald', 'tailwind', 'cyclone-edge', 'tempest-queen',
      'cinder-jab', 'ripple-cut', 'briar-spike', 'lantern-flare', 'mist-shroud', 'bark-wall'],
  },
  {
    name: 'THE GRAND WARDEN', title: 'keeper of the last lantern', faction: 'lantern', life: 52, energy: 5,
    passive: 'growingStrength', passiveText: 'Emberfall Rising: +1 Strength every 3 turns.',
    quote: '“Five lanterns. One road. Show me your light.”',
    deck: ['pyre-maul', 'inferno-crown', 'leviathan-song', 'thorn-crown', 'tempest-queen',
      'emberfall', 'dawn-verdict', 'pilgrim-shield', 'worldroot', 'first-lantern',
      'lantern-flare', 'glass-wave', 'root-lash', 'storm-herald', 'cold-snap', 'expose-reef',
      'forge-heart', 'briar-coat', 'tailwind', 'sap-feast'],
  },
];
