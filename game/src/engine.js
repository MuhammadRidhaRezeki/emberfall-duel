// engine.js — Emberfall Duel rules: a five-Warden campaign ladder, energy,
// shield, status effects (Burn, Vulnerable, Weak, Thorns, Strength), lantern
// combos (SURGE / KINDLED), draft rewards between duels, and Warden AI whose
// whole reply is telegraphed face-up so the player can read and counter it.
// Pure logic, no DOM: the same module is playtested headlessly in Node.

import { FACTIONS, cardById, makeCard, shuffledDeck, starterDeckIds, draftRewards } from './cards.js';
import { WARDENS, DIFFICULTIES } from './wardens.js';

export const PLAYER_LIFE = 34;
export const HAND_SIZE = 5;
export const MAX_HAND = 8;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const freshStatus = () => ({ burn: 0, vuln: 0, weak: 0, strength: 0, thorns: 0 });

function duellist(deck, life) {
  return {
    life, maxLife: life, shield: 0, energy: 0, maxEnergy: 3,
    deck, hand: [], discard: [], status: freshStatus(), drained: 0,
  };
}

export function newCampaign(difficulty = 'duel', seed = (Math.random() * 1e9) | 0) {
  const state = {
    rng: mulberry32(seed),
    difficulty, stage: 0, turn: 1, phase: 'title',
    // title | player | warden | reward | won | lost
    deckIds: starterDeckIds(), relics: [], score: 0,
    campaignLife: PLAYER_LIFE, campaignMaxLife: PLAYER_LIFE,
    player: null, warden: null, wardenDef: null,
    playedThisTurn: [], wardenPlan: [], lastPlayerCard: null, lastWardenCard: null,
    banner: '', log: [], rewards: [], lastRewardNote: '',
    stats: { damageDealt: 0, cardsPlayed: 0, bestCombo: 0, guardsUp: 0, wardensFelled: 0, surges: 0 },
  };
  startDuel(state); // a live table sits behind the title screen
  state.phase = 'title';
  return state;
}

export function hasRelic(state, id) { return state.relics.includes(id); }

function addScore(state, points) {
  state.score += Math.round(points * DIFFICULTIES[state.difficulty].scoreMul);
}

function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 4) state.log.shift();
}

export function startDuel(state) {
  const def = WARDENS[state.stage];
  const diff = DIFFICULTIES[state.difficulty];
  state.wardenDef = def;
  state.turn = 1;
  state.playedThisTurn = [];
  state.lastPlayerCard = null;
  state.lastWardenCard = null;
  state.banner = '';
  state.player = duellist(shuffledDeck(state.deckIds, state.rng), state.campaignMaxLife);
  state.player.life = state.campaignLife;
  if (hasRelic(state, 'thorn-idol')) state.player.status.thorns += 2;
  if (hasRelic(state, 'glass-aegis')) state.player.shield += 8;
  const wardenLife = Math.round(def.life * diff.lifeMul);
  state.warden = duellist(shuffledDeck(def.deck, state.rng), wardenLife);
  if (def.passive === 'thornHide') state.warden.status.thorns += 2;
  drawCards(state, state.player, HAND_SIZE);
  drawCards(state, state.warden, HAND_SIZE);
  logLine(state, `${def.name}, ${def.title} — ${def.passiveText}`);
  startPlayerTurn(state);
}

export function drawCards(state, who, n) {
  for (let i = 0; i < n; i++) {
    if (who.deck.length === 0) { // reshuffle the discard so a duel never stalls
      who.deck = who.discard.splice(0);
      for (let k = who.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [who.deck[k], who.deck[j]] = [who.deck[j], who.deck[k]];
      }
    }
    if (who.deck.length && who.hand.length < MAX_HAND) who.hand.push(who.deck.pop());
  }
}

// Lantern combo: cards of one faction played this turn. 2 = SURGE, 3+ =
// KINDLED (bigger bonus and draw). The bonus strengthens the triggering card.
export function comboFor(state, card) {
  const same = state.playedThisTurn.filter((c) => c.faction === card.faction).length + 1;
  const f = FACTIONS[card.faction];
  if (same >= 3) return { count: same, bonus: 6, label: `KINDLED! ${f.shape} ${f.name} ×${same} · +6` };
  if (same === 2) {
    const bonus = hasRelic(state, 'surge-prism') ? 4 : 2;
    return { count: same, bonus, label: `${f.shape} ${f.name} SURGE +${bonus}` };
  }
  return { count: same, bonus: 0, label: '' };
}

function hurt(target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.life = Math.max(0, target.life - through);
  return { blocked, through };
}

// Resolves one card for `actor` against `foe`, applying combo, Strength,
// Vulnerable, Weak, Thorns and every fx. Returns an event for the renderer:
// damage, blocked, shield, healed, burn tick notes, combo label.
export function resolveCard(state, actor, foe, card, combo) {
  const isPlayer = actor === state.player;
  const ev = { card, combo, damage: 0, blocked: 0, shield: 0, healed: 0, thornsBack: 0, notes: [] };
  const strikeDamage = (base) => {
    let dmg = base + actor.status.strength + (isPlayer && hasRelic(state, 'ember-heart') ? 1 : 0);
    if (foe.status.vuln > 0) { dmg += foe.status.vuln; ev.notes.push(`Vulnerable +${foe.status.vuln}`); foe.status.vuln = 0; }
    if (actor.status.weak > 0) { dmg -= actor.status.weak; ev.notes.push(`Weak −${actor.status.weak}`); actor.status.weak = 0; }
    return Math.max(0, dmg);
  };
  const dealDamage = (amount) => {
    const r = hurt(foe, amount);
    ev.damage += r.through; ev.blocked += r.blocked;
    if (isPlayer) { state.stats.damageDealt += r.through; addScore(state, r.through * 10); }
    if (amount > 0 && foe.status.thorns > 0 && foe.life > 0) {
      const back = hurt(actor, foe.status.thorns);
      ev.thornsBack += back.through + back.blocked;
      ev.notes.push(`Thorns ${foe.status.thorns} back`);
    }
  };

  if (card.kind === 'strike') dealDamage(strikeDamage(card.power + combo.bonus));
  else if (card.kind === 'guard') {
    ev.shield = card.power + combo.bonus;
    actor.shield += ev.shield;
    if (isPlayer) { state.stats.guardsUp += ev.shield; addScore(state, ev.shield * 2); }
  }
  for (const [fx, amount] of card.fx || []) {
    if (fx === 'burn') { foe.status.burn += amount; ev.notes.push(`Burn ${amount}`); }
    else if (fx === 'vuln') { foe.status.vuln = Math.max(foe.status.vuln, amount); ev.notes.push('Vulnerable'); }
    else if (fx === 'weak') { foe.status.weak = Math.max(foe.status.weak, amount); ev.notes.push('Weak'); }
    else if (fx === 'thorns') { actor.status.thorns += amount; ev.notes.push(`Thorns +${amount}`); }
    else if (fx === 'strength') { actor.status.strength += amount; ev.notes.push(`Strength +${amount}`); }
    else if (fx === 'heal') {
      const want = amount + (card.kind === 'trick' ? combo.bonus : 0);
      const before = actor.life;
      actor.life = Math.min(actor.maxLife, actor.life + want);
      ev.healed += actor.life - before;
    }
    else if (fx === 'draw') drawCards(state, actor, amount);
    else if (fx === 'energy') actor.energy += amount;
    else if (fx === 'drain') { dealDamage(strikeDamage(card.power)); foe.drained += amount; ev.notes.push('Energy drained'); }
  }
  // Bram's Kindling Aura: his strikes set you smouldering.
  if (!isPlayer && state.wardenDef.passive === 'burnAura' && card.kind === 'strike') {
    foe.status.burn += 1; ev.notes.push('Burn 1 (aura)');
  }
  if (combo.count >= 3 && isPlayer) {
    drawCards(state, actor, hasRelic(state, 'kindled-crown') ? 2 : 1);
    addScore(state, 150);
  } else if (combo.count === 2 && isPlayer) {
    state.stats.surges++; addScore(state, 50);
  }
  if (isPlayer) {
    state.stats.cardsPlayed++;
    state.stats.bestCombo = Math.max(state.stats.bestCombo, combo.count);
  }
  return ev;
}

function checkDuelEnd(state) {
  if (state.warden.life <= 0 && state.phase !== 'reward' && state.phase !== 'won') {
    state.stats.wardensFelled++;
    addScore(state, 500 + state.stage * 250);
    state.campaignLife = state.player.life;
    if (state.stage >= WARDENS.length - 1) {
      addScore(state, state.player.life * 20);
      state.phase = 'won';
      logLine(state, 'The last lantern is yours. Emberfall is lit.');
    } else {
      // Catch your breath on the road: mend 50% of what you lost.
      const mend = Math.ceil((state.campaignMaxLife - state.campaignLife) * 0.5);
      state.campaignLife = Math.min(state.campaignMaxLife, state.campaignLife + mend);
      state.rewards = draftRewards(state.rng, state.stage, state.relics);
      state.phase = 'reward';
      logLine(state, `${state.wardenDef.name} falls. Choose your reward.`);
    }
    return true;
  }
  if (state.player.life <= 0) {
    state.phase = 'lost';
    logLine(state, 'Your light goes out on the Emberfall road.');
    return true;
  }
  return false;
}

export function playerPlay(state, uid) {
  const p = state.player;
  const card = p.hand.find((c) => c.uid === uid);
  if (!card || state.phase !== 'player' || card.cost > p.energy) return null;
  p.energy -= card.cost;
  p.hand = p.hand.filter((c) => c.uid !== uid);
  p.discard.push(card);
  const combo = comboFor(state, card);
  const ev = resolveCard(state, p, state.warden, card, combo);
  state.playedThisTurn.push(card);
  state.lastPlayerCard = card;
  if (combo.label) state.banner = `${combo.label} — ${card.name}!`;
  logLine(state, `You: ${card.name}${ev.damage ? ` · ${ev.damage} damage` : ''}${ev.shield ? ` · +${ev.shield} shield` : ''}${ev.healed ? ` · heal ${ev.healed}` : ''}`);
  checkDuelEnd(state);
  return ev;
}

// Burn ticks at the start of the burning duellist's own turn, then fades by 1.
function tickBurn(state, who, whoName) {
  if (who.status.burn <= 0) return null;
  const amount = who.status.burn;
  const r = hurt(who, amount);
  who.status.burn = Math.max(0, who.status.burn - 1);
  logLine(state, `${whoName} burns for ${r.through + r.blocked}.`);
  return { damage: r.through, blocked: r.blocked, burnTick: true };
}

export function startPlayerTurn(state) {
  const p = state.player;
  p.shield = 0; // shield lasts through the Warden's reply, then fades
  const burnEv = tickBurn(state, p, 'You');
  if (checkDuelEnd(state)) return burnEv;
  p.maxEnergy = Math.min(7, 4 + Math.floor((state.turn - 1) / 2)) + (hasRelic(state, 'gale-feather') ? 1 : 0);
  p.energy = p.maxEnergy;
  state.playedThisTurn = [];
  const target = HAND_SIZE + (hasRelic(state, 'tide-pearl') ? 1 : 0);
  drawCards(state, p, Math.max(0, target - p.hand.length));
  state.phase = 'player';
  planIntent(state);
  return burnEv;
}

// The Warden thinks in the open: it plans its whole reply now, shows every
// planned card face-up as its INTENT sequence, and plays exactly those cards
// in that order. It sets up Vulnerable before striking, guards when hurt,
// heals when desperate, and takes lethal when it sees it — all counterable.
export function planIntent(state) {
  const w = state.warden;
  const diff = DIFFICULTIES[state.difficulty];
  const budget = Math.max(2, state.wardenDef.energy + diff.energyDelta
    + Math.floor((state.turn - 1) / 3) - w.drained);
  w.drained = 0;
  const maxCards = state.wardenDef.passive === 'swiftHands' ? 4 : 3;
  const p = state.player;
  const score = (c) => {
    let s = c.power * 2 - c.cost;
    if (c.kind === 'strike') {
      const dmg = c.power + w.status.strength + (p.status.vuln || 0);
      if (dmg >= p.life + p.shield) s += 100; // lethal: take it
      if (p.status.thorns >= 3) s -= 4;        // wary of a briar coat
    }
    if (c.kind === 'guard') s += w.life <= 12 ? 9 : w.shield > 4 ? -5 : 1;
    for (const [fx] of c.fx || []) {
      if (fx === 'heal') s += w.life <= w.maxLife * 0.35 ? 14 : -8;
      if (fx === 'draw' || fx === 'energy') s += 3;
      if (fx === 'vuln' || fx === 'weak' || fx === 'burn') s += 5;
      if (fx === 'strength' || fx === 'thorns') s += 4;
      if (fx === 'drain') s += 4;
    }
    return s + state.rng() * 2;
  };
  const ranked = w.hand.filter((c) => c.cost <= budget).sort((a, b) => score(b) - score(a));
  const plan = [];
  let spent = 0;
  for (const c of ranked) {
    if (spent + c.cost <= budget && plan.length < maxCards) { plan.push(c); spent += c.cost; }
  }
  // Order the reply readably: setup tricks first, then strikes, guards last.
  const order = (c) => ((c.fx || []).some(([fx]) => fx === 'vuln' || fx === 'weak') ? 0
    : c.kind === 'strike' ? 1 : c.kind === 'trick' ? 2 : 3);
  plan.sort((a, b) => order(a) - order(b));
  state.wardenPlan = plan;
  return plan;
}

export function beginWardenTurn(state) {
  state.phase = 'warden';
  state.warden.shield = 0;
  const burnEv = tickBurn(state, state.warden, state.wardenDef.name);
  checkDuelEnd(state);
  return burnEv;
}

export function wardenStep(state) {
  const w = state.warden;
  const card = state.wardenPlan.shift();
  if (!card) return null;
  w.hand = w.hand.filter((c) => c.uid !== card.uid);
  w.discard.push(card);
  const ev = resolveCard(state, w, state.player, card, { count: 0, bonus: 0, label: '' });
  state.lastWardenCard = card;
  logLine(state, `${state.wardenDef.name}: ${card.name}${ev.damage ? ` · ${ev.damage} damage` : ''}${ev.shield ? ` · +${ev.shield} shield` : ''}${ev.healed ? ` · heal ${ev.healed}` : ''}`);
  checkDuelEnd(state);
  return ev;
}

export function endWardenTurn(state) {
  const w = state.warden;
  const target = HAND_SIZE + (state.wardenDef.passive === 'deepDraw' ? 1 : 0);
  drawCards(state, w, Math.max(0, target - w.hand.length));
  state.turn++;
  if (state.wardenDef.passive === 'growingStrength' && state.turn % 3 === 1 && state.turn > 1) {
    w.status.strength += 1;
    logLine(state, 'Emberfall Rising: the Grand Warden gains Strength.');
  }
  return startPlayerTurn(state);
}

export function chooseReward(state, index) {
  if (state.phase !== 'reward') return null;
  const reward = state.rewards[index];
  if (!reward) return null;
  if (reward.type === 'card') {
    state.deckIds.push(reward.id);
    state.lastRewardNote = `${cardById(reward.id).name} joins your deck (${state.deckIds.length} cards).`;
  } else if (reward.type === 'relic') {
    state.relics.push(reward.id);
    if (reward.id === 'lantern-oil') {
      state.campaignMaxLife += 6;
      state.campaignLife = Math.min(state.campaignMaxLife, state.campaignLife + 6);
    }
    state.lastRewardNote = `Relic claimed. The road brightens.`;
  } else {
    state.campaignLife = Math.min(state.campaignMaxLife, state.campaignLife + reward.amount);
    state.lastRewardNote = `You rest by the lantern and heal ${reward.amount}.`;
  }
  state.stage++;
  startDuel(state);
  return reward;
}

// Contextual coach line: teaches the game while it is being played.
export function coachHint(state) {
  if (state.phase === 'reward') return 'Choose 1 reward — click a card, or press 1–3.';
  if (state.phase !== 'player') return '';
  const p = state.player;
  const incoming = state.wardenPlan
    .filter((c) => c.kind === 'strike')
    .reduce((sum, c) => sum + c.power + state.warden.status.strength, 0);
  const guardInHand = p.hand.some((c) => c.kind === 'guard' && c.cost <= p.energy);
  if (state.turn === 1 && state.stage === 0) return 'Click a card (or press 1–5) to play it. Space ends your turn.';
  if (incoming > p.shield && guardInHand) return `⚠ ${state.wardenDef.name} intends ${incoming} damage — a GUARD in your hand blocks it.`;
  if (state.warden.status.vuln > 0) return 'The Warden is Vulnerable — your next strike deals +4. Strike now!';
  const byFaction = {};
  for (const c of p.hand) if (c.cost <= p.energy) byFaction[c.faction] = (byFaction[c.faction] || 0) + 1;
  const comboFaction = Object.entries(byFaction).find(([, n]) => n >= 2);
  if (comboFaction && state.playedThisTurn.length === 0) {
    return `Two ${FACTIONS[comboFaction[0]].shape} ${FACTIONS[comboFaction[0]].name} cards in hand — play both for a SURGE.`;
  }
  if (p.energy > 0 && p.hand.every((c) => c.cost > p.energy)) return 'Nothing affordable — press Space to end your turn.';
  return 'Spend your energy, then press Space. Two cards of one lantern = SURGE.';
}

// ---- Deterministic tableaux for screenshots: real states of this engine ----
export function coverState() {
  const s = newCampaign('duel', 20261218);
  s.stage = 2; // Rootmother, the Old Thorn
  s.relics = ['ember-heart', 'surge-prism', 'glass-aegis'];
  s.deckIds = [...starterDeckIds(), 'pyre-maul', 'dawn-verdict'];
  s.campaignLife = 19; s.score = 2840;
  startDuel(s);
  s.turn = 4; s.phase = 'player';
  const take = (id) => makeCard(id);
  s.player.life = 19; s.player.shield = 5; s.player.energy = 3; s.player.maxEnergy = 4;
  s.player.hand = ['lantern-flare', 'glass-wave', 'root-lash', 'gust-knife', 'dawn-verdict'].map(take);
  s.player.deck = s.player.deck.slice(0, 12);
  s.player.discard = s.player.discard.slice(0, 0);
  s.warden.life = 21; s.warden.shield = 0;
  s.warden.status.burn = 3; s.warden.status.vuln = 4; // thorns 2 from Thorn Hide
  s.warden.hand = ['undertow', 'bark-wall', 'sky-dancer', 'cinder-jab'].map(take);
  s.warden.deck = s.warden.deck.slice(0, 11);
  s.playedThisTurn = [take('cinder-jab')];
  s.lastPlayerCard = take('pyre-maul');
  s.lastWardenCard = take('seed-bomb');
  s.wardenPlan = [take('root-lash'), take('bark-wall')];
  s.banner = '▲ EMBER SURGE +4 — Pyre Maul hits for 13!';
  s.log = [
    'ROOTMOTHER, the Old Thorn — Thorn Hide: Thorns 2.',
    'You: Ember Brand · Burn 2 on the Warden.',
    'ROOTMOTHER: Seed Bomb · 4 damage, Burn 2.',
    'You: Pyre Maul · 13 damage (SURGE +4, Ember Heart +1).',
  ];
  s.stats = { damageDealt: 27, cardsPlayed: 11, bestCombo: 3, guardsUp: 12, wardensFelled: 2, surges: 3 };
  return s;
}

export function rewardState() {
  const s = coverState();
  s.stage = 1;
  s.wardenDef = WARDENS[1];
  s.phase = 'reward';
  s.player.life = 17; s.campaignLife = 21;
  s.warden.life = 0;
  s.rewards = [
    { type: 'card', id: 'tempest-queen' },
    { type: 'card', id: 'worldroot' },
    { type: 'relic', id: 'gale-feather' },
  ];
  s.score = 1960;
  s.banner = ''; s.warden.status = freshStatus(); s.warden.maxLife = WARDENS[1].life;
  s.log = ['SELLA, of the Glass Tide — Deep Tide.', 'You: Dawn Verdict · Vulnerable.', 'You: Pyre Maul · 13 damage. Sella falls.'];
  s.stats = { damageDealt: 41, cardsPlayed: 19, bestCombo: 3, guardsUp: 18, wardensFelled: 2, surges: 4 };
  return s;
}

export function lossState() {
  const s = coverState();
  s.stage = 3;
  s.wardenDef = WARDENS[3];
  s.phase = 'lost';
  s.turn = 7;
  s.player.life = 0; s.warden.life = 12;
  s.score = 3410;
  s.banner = ''; s.warden.status = freshStatus(); s.warden.maxLife = WARDENS[3].life;
  s.log = ['VEX, the Gale Herald — Swift Hands.', 'VEX: Storm Herald · 7 damage.', 'VEX: Sky Dancer · 5 damage. Your light goes out.'];
  s.stats = { damageDealt: 63, cardsPlayed: 28, bestCombo: 3, guardsUp: 24, wardensFelled: 3, surges: 5 };
  return s;
}

export function wonState() {
  const s = coverState();
  s.stage = 4;
  s.wardenDef = WARDENS[4];
  s.phase = 'won';
  s.turn = 9;
  s.player.life = 11; s.warden.life = 0;
  s.score = 6980;
  s.stats = { damageDealt: 118, cardsPlayed: 44, bestCombo: 4, guardsUp: 39, wardensFelled: 5, surges: 8 };
  return s;
}
