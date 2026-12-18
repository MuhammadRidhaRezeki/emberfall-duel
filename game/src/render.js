// render.js — draws the Emberfall table: both bars with status badges, the
// campaign ladder, the Warden's face-up intent sequence, played cards, relic
// row, duel log, coach line, hand, and the title / reward / end overlays.

import { FACTIONS, cardById, relicById } from './cards.js';
import { WARDENS, DIFFICULTIES } from './wardens.js';
import { cardArt, wardenPortrait, bearerPortrait } from './art.js';
import { coachHint } from './engine.js';

const $ = (id) => document.getElementById(id);
const KIND_LABEL = { strike: '⚔ STRIKE', guard: '🛡 GUARD', trick: '✧ TRICK' };
const POWER_WORD = { strike: 'DAMAGE', guard: 'SHIELD', trick: 'EFFECT' };
const RARITY_LABEL = { common: 'COMMON', rare: 'RARE', epic: '★ EPIC' };

export function cardElement(card, opts = {}) {
  const f = FACTIONS[card.faction];
  const el = document.createElement('div');
  el.className = `card rarity-${card.rarity}` + (opts.cls ? ' ' + opts.cls : '');
  el.style.setProperty('--colour', f.colour);
  el.style.setProperty('--deep', f.deep);
  el.style.setProperty('--glow', f.glow);
  el.innerHTML =
    `<div class="cost" title="Energy cost">${card.cost}</div>` +
    `<div class="rarity-gem">${RARITY_LABEL[card.rarity]}</div>` +
    (opts.key ? `<div class="key-hint">${opts.key}</div>` : '') +
    `<div class="cname">${card.name}</div>` +
    cardArt(card) +
    `<div class="mid-row"><span class="kind">${KIND_LABEL[card.kind]}</span>` +
    `<span class="power">${card.power}<small>${POWER_WORD[card.kind]}</small></span></div>` +
    `<div class="ctext">${card.text}</div>` +
    `<div class="cfoot">${f.shape} ${f.name} ${f.shape}</div>`;
  return el;
}

function intentChip(card) {
  const f = FACTIONS[card.faction];
  const el = document.createElement('div');
  el.className = 'intent-chip';
  el.style.setProperty('--colour', f.colour);
  el.style.setProperty('--deep', f.deep);
  const what = card.kind === 'strike' ? `⚔ ${card.power} dmg`
    : card.kind === 'guard' ? `🛡 ${card.power} shield` : `✧ ${card.text.split('.')[0]}`;
  el.innerHTML = `<span class="ich-shape">${f.shape}</span><span><span class="ich-name">${card.name}</span><br>` +
    `<span class="ich-what">${what}</span></span>`;
  return el;
}

function statusBadges(who, passiveText) {
  const s = who.status;
  const badges = [];
  if (who.shield > 0) badges.push(`<span class="status-badge st-shield">🛡 ${who.shield} shield</span>`);
  if (s.burn > 0) badges.push(`<span class="status-badge st-burn">🔥 Burn ${s.burn}</span>`);
  if (s.vuln > 0) badges.push(`<span class="status-badge st-vuln">🎯 Vulnerable +${s.vuln}</span>`);
  if (s.weak > 0) badges.push(`<span class="status-badge st-weak">💨 Weak −${s.weak}</span>`);
  if (s.thorns > 0) badges.push(`<span class="status-badge st-thorns">🌵 Thorns ${s.thorns}</span>`);
  if (s.strength > 0) badges.push(`<span class="status-badge st-strength">💪 Strength +${s.strength}</span>`);
  if (passiveText) badges.push(`<span class="status-badge st-passive">${passiveText}</span>`);
  return badges.join('');
}

function lifeBar(fillId, textId, who) {
  const fill = $(fillId);
  fill.style.width = `${Math.max(0, (who.life / who.maxLife) * 100)}%`;
  fill.classList.toggle('low', who.life <= who.maxLife * 0.28);
  $(textId).textContent = `♥ ${who.life} / ${who.maxLife}`;
}

function renderLadder(state) {
  const pips = WARDENS.map((w, i) => {
    const cls = i < state.stage ? 'done' : i === state.stage ? 'now' : '';
    const icon = i < state.stage ? '🏮' : FACTIONS[w.faction].shape;
    return `<div class="ladder-pip ${cls}" title="${w.name}, ${w.title}">${icon}</div>`;
  }).join('');
  $('ladder').innerHTML =
    `<div class="ladder-title">WARDEN ${Math.min(state.stage + 1, 5)} / 5 · ${DIFFICULTIES[state.difficulty].name}</div>` +
    `<div class="ladder-pips">${pips}</div>`;
}

export function render(state, onPlay) {
  const p = state.player, w = state.warden, def = state.wardenDef;
  $('warden-portrait').innerHTML = wardenPortrait(def);
  $('player-portrait').innerHTML = bearerPortrait();
  $('warden-name').textContent = def.name;
  $('warden-title').textContent = def.title;
  lifeBar('warden-life-fill', 'warden-life-text', w);
  lifeBar('player-life-fill', 'player-life-text', p);
  $('warden-status').innerHTML = statusBadges(w, def.passiveText);
  $('player-status').innerHTML = statusBadges(p, '');
  $('warden-deck').textContent = w.deck.length;
  $('warden-discard').textContent = w.discard.length;
  $('player-deck').textContent = p.deck.length;
  $('player-discard').textContent = p.discard.length;
  $('score-value').textContent = state.score.toLocaleString('en-US');
  renderLadder(state);

  // Energy pips: lit lanterns are spendable now.
  const pips = $('energy-pips');
  pips.innerHTML = '';
  for (let i = 0; i < p.maxEnergy; i++) {
    const d = document.createElement('div');
    d.className = 'pip' + (i < p.energy ? '' : ' spent');
    d.textContent = '▲';
    pips.appendChild(d);
  }

  // Warden hand: face-down backs. Its plan is face-up in the intent panel.
  const wh = $('warden-hand');
  wh.innerHTML = '';
  w.hand.forEach((c, i) => {
    const back = document.createElement('div');
    back.className = 'card-back';
    back.style.setProperty('--tilt', `${(i - (w.hand.length - 1) / 2) * 5}deg`);
    back.textContent = '🏮';
    wh.appendChild(back);
  });

  const seq = $('intent-seq');
  seq.innerHTML = '';
  if (state.wardenPlan.length && (state.phase === 'player' || state.phase === 'warden')) {
    state.wardenPlan.forEach((card, i) => {
      if (i > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'intent-arrow'; arrow.textContent = '→';
        seq.appendChild(arrow);
      }
      seq.appendChild(intentChip(card));
    });
    const incoming = state.wardenPlan.filter((c) => c.kind === 'strike')
      .reduce((sum, c) => sum + c.power + w.status.strength, 0);
    $('intent-note').textContent = incoming > 0
      ? `Incoming ${incoming} damage${p.shield ? ` · your shield absorbs ${Math.min(p.shield, incoming)}` : ' — Guard blocks it'}`
      : 'No strike coming — strike freely, or build up.';
  } else {
    seq.innerHTML = '<span class="intent-none">— no plan —</span>';
    $('intent-note').textContent = '';
  }

  // Played cards in the centre, log on the left, relics on the right.
  const fillSlot = (id, card) => {
    const slot = $(id);
    slot.innerHTML = '';
    if (card) {
      const wrap = document.createElement('div');
      wrap.className = 'card-wrap';
      wrap.appendChild(cardElement(card));
      slot.appendChild(wrap);
    }
  };
  fillSlot('player-played', state.lastPlayerCard);
  fillSlot('warden-played', state.lastWardenCard);
  $('log-lines').innerHTML = state.log.map((line) => `<div>${line}</div>`).join('');
  $('relic-row').innerHTML = state.relics.length
    ? state.relics.map((id) => {
        const r = relicById(id);
        return `<div class="relic-badge" title="${r.name}: ${r.text}">${r.icon}</div>`;
      }).join('')
    : '<span class="relic-none">none yet — win a duel to draft one</span>';

  // Player hand: big, readable, keyboard hints; unaffordable dimmed; Guards
  // glow when they would block the telegraphed strike.
  const ph = $('player-hand');
  ph.innerHTML = '';
  const strikeComing = state.wardenPlan.some((c) => c.kind === 'strike');
  p.hand.forEach((card, i) => {
    const blocks = strikeComing && card.kind === 'guard' && state.phase === 'player';
    const el = cardElement(card, {
      key: i + 1,
      cls: (card.cost > p.energy || state.phase !== 'player' ? 'unaffordable ' : '') +
           (blocks ? 'blocks-intent' : ''),
    });
    el.style.setProperty('--tilt', `${(i - (p.hand.length - 1) / 2) * 2.6}deg`);
    el.style.setProperty('--lift', `${Math.abs(i - (p.hand.length - 1) / 2) * 6}px`);
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${card.name}, cost ${card.cost}, ${card.text}`);
    el.addEventListener('click', () => onPlay(card.uid));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') onPlay(card.uid); });
    ph.appendChild(el);
  });

  $('turn-banner').textContent =
    state.phase === 'player' ? `TURN ${state.turn} — YOUR MOVE · ${p.energy} ENERGY` :
    state.phase === 'warden' ? `TURN ${state.turn} — ${def.name} PLAYS…` :
    state.phase === 'reward' ? 'WARDEN FALLEN' :
    state.phase === 'won' ? 'VICTORY' : state.phase === 'lost' ? 'DEFEAT' : 'EMBERFALL DUEL';
  $('end-turn').disabled = state.phase !== 'player';
  $('coach').textContent = coachHint(state);

  const combo = $('combo-banner');
  if (state.banner) { combo.textContent = state.banner; combo.classList.remove('hidden'); }
  else combo.classList.add('hidden');

  $('status').textContent =
    `Warden ${state.stage + 1} of 5, turn ${state.turn}. You ${p.life} life, ${def.name} ${w.life} life. ` +
    (state.wardenPlan.length ? `Intent: ${state.wardenPlan.map((c) => c.name).join(', then ')}.` : '');
}

export function floater(text, colour, x, y) {
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

export function shakeBar(id) {
  const el = $(id);
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function statStrip(state) {
  const s = state.stats;
  return `<div class="stat-box"><b>${state.score.toLocaleString('en-US')}</b><span>SCORE</span></div>` +
    `<div class="stat-box"><b>${s.wardensFelled} / 5</b><span>WARDENS FELLED</span></div>` +
    `<div class="stat-box"><b>${s.damageDealt}</b><span>DAMAGE DEALT</span></div>` +
    `<div class="stat-box"><b>×${s.bestCombo}</b><span>BEST COMBO</span></div>` +
    `<div class="stat-box"><b>${s.cardsPlayed}</b><span>CARDS PLAYED</span></div>`;
}

// The win screen between Wardens: victory, stats, and the 1-of-3 draft.
export function showReward(state, onChoose) {
  const def = state.wardenDef;
  const next = WARDENS[state.stage + 1];
  $('reward-title').textContent = `${def.name} FALLEN!`;
  $('reward-sub').innerHTML =
    `${def.quote} You mend your wounds (♥ ${state.campaignLife} / ${state.campaignMaxLife}) ` +
    `and climb toward <b>${next.name}, ${next.title}</b> — ${next.passiveText}`;
  $('reward-stats').innerHTML = statStrip(state);
  const box = $('reward-choices');
  box.innerHTML = '';
  state.rewards.forEach((reward, i) => {
    const btn = document.createElement('button');
    btn.className = 'reward-choice';
    btn.setAttribute('aria-label', `Reward ${i + 1}`);
    if (reward.type === 'card') {
      btn.appendChild(cardElement(cardById(reward.id), { key: i + 1 }));
    } else if (reward.type === 'relic') {
      const r = relicById(reward.id);
      btn.innerHTML = `<div class="relic-tile"><div class="rt-kind">★ RELIC ${i + 1}</div>` +
        `<div class="rt-icon">${r.icon}</div><div class="rt-name">${r.name}</div>` +
        `<div class="rt-text">${r.text}</div></div>`;
    } else {
      btn.innerHTML = `<div class="relic-tile"><div class="rt-kind">REST ${i + 1}</div>` +
        `<div class="rt-icon">🏮</div><div class="rt-name">Lantern Rest</div>` +
        `<div class="rt-text">Heal ${reward.amount} life by the roadside lantern.</div></div>`;
    }
    btn.addEventListener('click', () => onChoose(i));
    box.appendChild(btn);
  });
  $('reward-screen').classList.remove('hidden');
}

export function showEnd(state) {
  const won = state.phase === 'won';
  $('end-icon').textContent = won ? '🏮' : '🌙';
  $('end-title').textContent = won ? 'THE LAST LANTERN IS YOURS' : 'YOUR LIGHT GOES OUT';
  $('end-sub').textContent = won
    ? `All five Wardens bow, and the Emberfall road lights up behind you. You finish with ${state.player.life} life to spare on ${DIFFICULTIES[state.difficulty].name}.`
    : `${state.wardenDef.name} keeps the lantern — ${state.warden.life} life left, on turn ${state.turn} of Warden ${state.stage + 1}. Read the intent, guard the big strike, and climb again.`;
  $('end-stats').innerHTML = statStrip(state);
  $('end-relics').innerHTML = state.relics.length
    ? '<span class="er-label">RELICS CARRIED</span>' + state.relics.map((id) => {
        const r = relicById(id);
        return `<div class="relic-badge" title="${r.name}: ${r.text}">${r.icon}</div>`;
      }).join('')
    : '';
  $('end-screen').classList.remove('hidden');
}

// Title screen furniture: the five-Warden ladder and difficulty choices.
export function buildTitle(selectedDifficulty, onDifficulty) {
  $('title-ladder').innerHTML = WARDENS.map((w, i) => {
    const f = FACTIONS[w.faction];
    return `<div class="title-warden" style="--colour:${f.colour}">` +
      `<div class="tw-shape">${f.shape}</div><div class="tw-name">${i + 1}. ${w.name}</div>` +
      `<div class="tw-title">${w.title}</div><div class="tw-life">♥ ${w.life}</div>` +
      `<div class="tw-passive">${w.passiveText}</div></div>`;
  }).join('');
  const row = $('difficulty-row');
  row.innerHTML = '';
  for (const [id, d] of Object.entries(DIFFICULTIES)) {
    const btn = document.createElement('button');
    btn.className = 'difficulty-btn' + (id === selectedDifficulty ? ' selected' : '');
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', id === selectedDifficulty ? 'true' : 'false');
    btn.innerHTML = `<b>${d.name}</b><span>${d.blurb}</span>`;
    btn.addEventListener('click', () => onDifficulty(id));
    row.appendChild(btn);
  }
}
