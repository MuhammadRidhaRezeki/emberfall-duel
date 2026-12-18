// engine.js — Emberfall Duel rules: turns, energy, shield, lantern combos
// (SURGE / KINDLED), and the Warden AI whose next card is always telegraphed
// face-up so the player can read it and counter with a Guard.

import { buildDeck, cardById, FACTIONS } from './cards.js';

export const MAX_LIFE = 24;      // the lantern-bearer's life
export const WARDEN_LIFE = 34;   // the Warden is tougher: he must be outplayed
export const HAND_SIZE = 5;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function duellist(deck, life = MAX_LIFE) {
  return { life, maxLife: life, shield: 0, energy: 0, maxEnergy: 3, deck, hand: [], discard: [] };
}

export function newGame(seed = (Math.random() * 1e9) | 0) {
  const rng = mulberry32(seed);
  const state = {
    rng, turn: 1, phase: 'title', // title | player | warden | won | lost
    player: duellist(buildDeck(rng)),
    warden: duellist(buildDeck(rng), WARDEN_LIFE),
    playedThisTurn: [], intent: null, lastPlayed: null, banner: '',
    stats: { damageDealt: 0, cardsPlayed: 0, bestCombo: 0, guardsUp: 0 },
  };
  drawCards(state, state.player, HAND_SIZE);
  drawCards(state, state.warden, 5);
  return state;
}

export function drawCards(state, who, n) {
  for (let i = 0; i < n; i++) {
    if (who.deck.length === 0) { // reshuffle the discard so the duel never stalls
      who.deck = who.discard.splice(0);
      for (let k = who.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [who.deck[k], who.deck[j]] = [who.deck[j], who.deck[k]];
      }
    }
    if (who.deck.length && who.hand.length < 7) who.hand.push(who.deck.pop());
  }
}

// Lantern combo: cards of one faction played this turn. 2 = SURGE (+2 damage
// on the triggering strike), 3 = KINDLED (+6 damage and draw a card).
export function comboFor(state, card) {
  const same = state.playedThisTurn.filter((c) => c.faction === card.faction).length + 1;
  if (same >= 3) return { count: same, bonus: 6, label: `KINDLED! ${FACTIONS[card.faction].shape} ${FACTIONS[card.faction].name} ×3 · +6` };
  if (same === 2) return { count: same, bonus: 2, label: `${FACTIONS[card.faction].shape} ${FACTIONS[card.faction].name} SURGE +2` };
  return { count: same, bonus: 0, label: '' };
}

function hurt(state, target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.life = Math.max(0, target.life - through);
  return { blocked, through };
}

// Resolves one card for `actor` against `foe`. Returns an event the renderer
// animates: damage numbers, shield gains, combo label, heal/draw notes.
export function playCard(state, actor, foe, card) {
  const combo = actor === state.player ? comboFor(state, card) : { bonus: 0, label: '' };
  const ev = { card, combo, damage: 0, blocked: 0, shield: 0, healed: 0, note: '' };
  if (card.kind === 'strike') {
    const total = card.power + combo.bonus;
    const r = hurt(state, foe, total);
    ev.damage = r.through; ev.blocked = r.blocked;
    if (actor === state.player) state.stats.damageDealt += r.through;
  } else if (card.kind === 'guard') {
    actor.shield += card.power;
    ev.shield = card.power;
    if (actor === state.player) state.stats.guardsUp += card.power;
  }
  if (card.effect === 'heal') {
    const before = actor.life;
    actor.life = Math.min(actor.maxLife, actor.life + card.power);
    ev.healed = actor.life - before;
  }
  if (card.effect === 'draw') drawCards(state, actor, 1);
  if (card.effect === 'draw2') drawCards(state, actor, 2);
  if (card.effect === 'energy') { actor.energy += 1; drawCards(state, actor, 1); }
  if (card.effect === 'drain') {
    const r = hurt(state, foe, card.power);
    ev.damage += r.through; ev.blocked += r.blocked;
    foe.maxEnergy = Math.max(2, foe.maxEnergy - 0); // energy drain applies next turn via flag
    foe.drained = 1;
  }
  if (combo.count >= 3 && actor === state.player) drawCards(state, actor, 1);
  if (actor === state.player) {
    state.stats.cardsPlayed++;
    state.stats.bestCombo = Math.max(state.stats.bestCombo, combo.count);
  }
  state.lastPlayed = card;
  checkEnd(state);
  return ev;
}

export function checkEnd(state) {
  if (state.warden.life <= 0) state.phase = 'won';
  else if (state.player.life <= 0) state.phase = 'lost';
}

export function startPlayerTurn(state) {
  const p = state.player;
  p.maxEnergy = Math.min(6, 3 + Math.floor((state.turn - 1) / 2));
  p.energy = p.maxEnergy;
  p.shield = 0; // shield only lasts through the Warden's reply
  state.playedThisTurn = [];
  drawCards(state, p, Math.max(0, HAND_SIZE - p.hand.length));
  state.phase = 'player';
  planIntent(state);
}

// The Warden thinks in the open: it picks its whole reply now, shows the
// first card face-up as its INTENT, and plays exactly that card first.
// It favours lethal strikes, guards when hurt, and heals when desperate —
// all readable, all counterable.
export function planIntent(state) {
  const w = state.warden;
  const budget = Math.min(7, 4 + Math.floor((state.turn - 1) / 2)) - (w.drained || 0);
  w.drained = 0;
  const affordable = w.hand.filter((c) => c.cost <= budget);
  const score = (c) => {
    let s = c.power * 2 - c.cost;
    if (c.kind === 'strike' && c.power >= state.player.life + state.player.shield) s += 100;
    if (c.kind === 'guard' && w.life <= 10) s += 9;
    if (c.effect === 'heal') s += w.life <= 9 ? 14 : -6;
    if (c.effect === 'draw' || c.effect === 'draw2') s += 3;
    return s + state.rng() * 2;
  };
  const ranked = [...affordable].sort((a, b) => score(b) - score(a));
  const plan = [];
  let spent = 0;
  for (const c of ranked) {
    if (spent + c.cost <= budget && plan.length < 3) { plan.push(c); spent += c.cost; }
  }
  state.wardenPlan = plan;
  state.intent = plan[0] || null;
  return state.intent;
}

// Plays the Warden's telegraphed plan one card at a time (renderer paces it).
export function wardenStep(state) {
  const w = state.warden;
  const card = (state.wardenPlan || []).shift();
  if (!card) return null;
  w.hand = w.hand.filter((c) => c.uid !== card.uid);
  w.discard.push(card);
  const ev = playCard(state, w, state.player, card);
  state.intent = state.wardenPlan[0] || null;
  return ev;
}

export function endWardenTurn(state) {
  const w = state.warden;
  w.shield = 0;
  drawCards(state, w, Math.max(0, 5 - w.hand.length));
  state.turn++;
  startPlayerTurn(state);
}

export function playerPlay(state, uid) {
  const p = state.player;
  const card = p.hand.find((c) => c.uid === uid);
  if (!card || state.phase !== 'player' || card.cost > p.energy) return null;
  p.energy -= card.cost;
  p.hand = p.hand.filter((c) => c.uid !== uid);
  p.discard.push(card);
  const ev = playCard(state, p, state.warden, card);
  state.playedThisTurn.push(card);
  return ev;
}

// Deterministic rich mid-game tableau for the cover screenshot: turn 4,
// a Surge just landed, the Warden's intent face-up, both hands on show.
export function coverState() {
  const s = newGame(20261218);
  s.phase = 'player'; s.turn = 4;
  const take = (id) => ({ ...cardById(id), uid: id + '-shot' });
  s.player.life = 18; s.player.shield = 5; s.player.energy = 2; s.player.maxEnergy = 4;
  s.player.hand = ['lantern-flare', 'glass-wave', 'root-lash', 'gust-knife', 'sap-feast'].map(take);
  s.player.deck = s.player.deck.slice(0, 13);
  s.warden.life = 19; s.warden.shield = 0;
  s.warden.hand = ['undertow', 'bark-wall', 'sky-dancer', 'cinder-jab'].map(take);
  s.warden.deck = s.warden.deck.slice(0, 14);
  s.playedThisTurn = [take('cinder-jab')];
  s.lastPlayed = take('pyre-maul');
  s.intent = take('root-lash');
  s.wardenPlan = [s.intent];
  s.banner = '▲ EMBER SURGE +2 — Pyre Maul hits for 10!';
  s.stats = { damageDealt: 17, cardsPlayed: 9, bestCombo: 2, guardsUp: 9 };
  return s;
}

export function endState(won) {
  const s = coverState();
  s.phase = won ? 'won' : 'lost';
  s.player.life = won ? 9 : 0;
  s.warden.life = won ? 0 : 7;
  s.turn = 8;
  s.stats = { damageDealt: 31, cardsPlayed: 17, bestCombo: 3, guardsUp: 16 };
  return s;
}
