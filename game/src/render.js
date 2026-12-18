// render.js — draws the Emberfall table: both hands, life bars, energy pips,
// the Warden's face-up intent, combo banner and floating damage numbers.
import { FACTIONS } from './cards.js';
import { MAX_LIFE } from './engine.js';

const $ = (id) => document.getElementById(id);
const KIND_LABEL = { strike: '⚔ STRIKE', guard: '🛡 GUARD', trick: '✧ TRICK' };
const POWER_WORD = { strike: 'DAMAGE', guard: 'SHIELD', trick: 'EFFECT' };

export function cardElement(card, opts = {}) {
  const f = FACTIONS[card.faction];
  const el = document.createElement('div');
  el.className = 'card' + (opts.cls ? ' ' + opts.cls : '');
  el.style.setProperty('--colour', f.colour);
  el.style.setProperty('--deep', f.deep);
  el.style.setProperty('--glow', f.glow);
  el.innerHTML =
    `<div class="band"></div><div class="shape">${f.shape}</div>` +
    `<div class="cost" title="Energy cost">${card.cost}</div>` +
    (opts.key ? `<div class="key-hint">${opts.key}</div>` : '') +
    `<div class="cname">${card.name}</div>` +
    `<span class="kind">${KIND_LABEL[card.kind]}</span>` +
    `<div class="power">${card.power}<small>${POWER_WORD[card.kind]}</small></div>` +
    `<div class="ctext">${f.shape} ${f.name}<br>${card.text}</div>`;
  return el;
}

function miniCard(card) {
  const f = FACTIONS[card.faction];
  const el = document.createElement('div');
  el.className = 'mini-card';
  el.style.setProperty('--deep', f.deep);
  el.innerHTML =
    `<div class="mshape">${f.shape}</div><div class="mname">${card.name}</div>` +
    `<div class="mpower">${KIND_LABEL[card.kind]} ${card.power}</div>`;
  return el;
}

function lifeBar(fillId, textId, who) {
  $(fillId).style.width = `${(who.life / who.maxLife) * 100}%`;
  $(textId).textContent = `♥ ${who.life} / ${who.maxLife}`;
}

function shieldBadge(id, who) {
  const el = $(id);
  el.classList.toggle('hidden', who.shield <= 0);
  el.innerHTML = `🛡 <b>${who.shield}</b> shield`;
}

export function render(state, onPlay) {
  const p = state.player, w = state.warden;
  lifeBar('warden-life-fill', 'warden-life-text', w);
  lifeBar('player-life-fill', 'player-life-text', p);
  shieldBadge('warden-shield', w);
  shieldBadge('player-shield', p);
  $('warden-deck').textContent = w.deck.length;
  $('player-deck').textContent = p.deck.length;

  // Energy pips: lit = spendable now.
  const pips = $('energy-pips');
  pips.innerHTML = '';
  for (let i = 0; i < p.maxEnergy; i++) {
    const d = document.createElement('div');
    d.className = 'pip' + (i < p.energy ? '' : ' spent');
    pips.appendChild(d);
  }

  // Warden hand: face-down backs, fanned. Its intent card is face-up instead.
  const wh = $('warden-hand');
  wh.innerHTML = '';
  w.hand.forEach((c, i) => {
    const back = document.createElement('div');
    back.className = 'card-back';
    back.style.setProperty('--tilt', `${(i - (w.hand.length - 1) / 2) * 5}deg`);
    back.textContent = '🏮';
    wh.appendChild(back);
  });

  const intentBox = $('intent-card');
  intentBox.innerHTML = '';
  if (state.intent && (state.phase === 'player' || state.phase === 'warden')) {
    intentBox.appendChild(miniCard(state.intent));
    $('intent-note').textContent = state.intent.kind === 'strike'
      ? `Hits you for ${state.intent.power} — Guard blocks it`
      : state.intent.kind === 'guard' ? 'He shields himself' : 'A trick is coming';
  } else {
    intentBox.innerHTML = '<div class="mini-card"><div class="mname">—</div></div>';
    $('intent-note').textContent = '';
  }

  // Player hand: big, readable, keyboard hints, unaffordable dimmed,
  // guards glow blue when they would block the telegraphed strike.
  const ph = $('player-hand');
  ph.innerHTML = '';
  p.hand.forEach((card, i) => {
    const blocks = state.intent?.kind === 'strike' && card.kind === 'guard' && state.phase === 'player';
    const el = cardElement(card, {
      key: i + 1,
      cls: (card.cost > p.energy || state.phase !== 'player' ? 'unaffordable ' : '') +
           (blocks ? 'blocks-intent' : ''),
    });
    el.style.setProperty('--tilt', `${(i - (p.hand.length - 1) / 2) * 3.2}deg`);
    el.style.setProperty('--lift', `${Math.abs(i - (p.hand.length - 1) / 2) * 7}px`);
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${card.name}, cost ${card.cost}, ${card.text}`);
    el.addEventListener('click', () => onPlay(card.uid));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') onPlay(card.uid); });
    ph.appendChild(el);
  });

  $('turn-banner').textContent =
    state.phase === 'player' ? `TURN ${state.turn} — YOUR MOVE · ${p.energy} ENERGY` :
    state.phase === 'warden' ? `TURN ${state.turn} — THE WARDEN PLAYS…` :
    state.phase === 'won' ? 'VICTORY' : state.phase === 'lost' ? 'DEFEAT' : 'EMBERFALL DUEL';
  $('end-turn').disabled = state.phase !== 'player';

  const slot = $('played-slot');
  slot.innerHTML = '';
  if (state.lastPlayed) slot.appendChild(cardElement(state.lastPlayed));

  const combo = $('combo-banner');
  if (state.banner) { combo.textContent = state.banner; combo.classList.remove('hidden'); }
  else combo.classList.add('hidden');

  $('status').textContent =
    `Turn ${state.turn}. You ${p.life} life, Warden ${w.life} life. ` +
    (state.intent ? `Warden intends ${state.intent.name}.` : '');
}

export function floater(text, colour, xPct, yPct) {
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = `${xPct}%`;
  el.style.top = `${yPct}%`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function shakeBar(id) {
  const el = $(id);
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

export function showEnd(state) {
  const won = state.phase === 'won';
  $('end-icon').textContent = won ? '🏮' : '🌑';
  $('end-title').textContent = won ? 'THE LANTERN IS YOURS' : 'YOUR LIGHT GOES OUT';
  $('end-sub').textContent = won
    ? `The Warden bows. You win with ${state.player.life} life to spare on turn ${state.turn}.`
    : `The Warden keeps his lantern — he had ${state.warden.life} life left on turn ${state.turn}. Read his intent and guard sooner.`;
  const s = state.stats;
  $('end-stats').innerHTML =
    `<div class="stat-box"><b>${s.damageDealt}</b><span>DAMAGE DEALT</span></div>` +
    `<div class="stat-box"><b>${s.cardsPlayed}</b><span>CARDS PLAYED</span></div>` +
    `<div class="stat-box"><b>×${s.bestCombo}</b><span>BEST LANTERN COMBO</span></div>` +
    `<div class="stat-box"><b>${s.guardsUp}</b><span>SHIELD RAISED</span></div>`;
  $('end-screen').classList.remove('hidden');
}
