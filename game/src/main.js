// main.js — Emberfall Duel flow: title (difficulty) → five-Warden campaign
// (your turn, then the Warden's telegraphed reply) → draft reward → next
// Warden → final win/loss. Mouse + keyboard. ?shot=cover|title|win|loss
// loads a deterministic tableau for screenshots of the real game.

import {
  newCampaign, playerPlay, beginWardenTurn, wardenStep, endWardenTurn,
  chooseReward, coverState, rewardState, lossState,
} from './engine.js';
import { FACTIONS } from './cards.js';
import { render, floater, shakeBar, showReward, showEnd, buildTitle } from './render.js';
import { sfx, startPad, toggleMute } from './audio.js';
import { startParticles, burst, celebrate } from './particles.js';

let difficulty = 'duel';
let state = newCampaign(difficulty);
let busy = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (id) => document.getElementById(id);

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  $('stage').style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fitStage);
fitStage();
startParticles($('particles'));

function draw() { render(state, onPlayCard); }

// Floaters live in #centre coordinates; bursts use stage coordinates.
function announceEvent(ev, byPlayer) {
  const foeX = byPlayer ? 700 : 580;
  const foeY = byPlayer ? -118 : 252;
  if (ev.combo?.label) {
    sfx.combo(ev.combo.count >= 3);
    burst(640, 350, FACTIONS[ev.card.faction].colour, ev.combo.count >= 3 ? 44 : 26, 300);
  }
  if (ev.damage > 0) {
    floater(`−${ev.damage}`, byPlayer ? '#ffb37a' : '#e9d5ff', foeX, foeY);
    shakeBar(byPlayer ? 'warden-bar' : 'player-bar');
    burst(byPlayer ? 640 : 640, byPlayer ? 58 : 478, byPlayer ? '#ff7a2f' : '#c084fc', ev.damage >= 9 ? 40 : 22, 280);
    sfx.hit(ev.damage >= 9);
  }
  if (ev.blocked > 0) { floater(`🛡 blocked ${ev.blocked}`, '#7dd3fc', foeX + 90, foeY + 34); sfx.blocked(); }
  if (ev.shield > 0) { floater(`+${ev.shield} 🛡`, '#7dd3fc', byPlayer ? 520 : 760, byPlayer ? 252 : -84); sfx.guard(); }
  if (ev.healed > 0) { floater(`+${ev.healed} ♥`, '#4ade6e', byPlayer ? 520 : 760, byPlayer ? 218 : -118); sfx.heal(); }
  if (ev.thornsBack > 0) floater(`🌵 −${ev.thornsBack}`, '#86efac', byPlayer ? 520 : 760, byPlayer ? 252 : -84);
  if (ev.notes?.some((n) => n.startsWith('Burn'))) sfx.burn();
}

function announceBurn(ev, onPlayer) {
  if (!ev) return;
  floater(`🔥 −${ev.damage + ev.blocked}`, '#fdba74', onPlayer ? 580 : 700, onPlayer ? 252 : -118);
  sfx.burn();
}

async function afterDuelEnd() {
  await sleep(750);
  if (state.phase === 'reward') {
    sfx.draft(); celebrate();
    showReward(state, onChooseReward);
  } else if (state.phase === 'won') {
    sfx.win(); celebrate('#ffd166'); celebrate('#ff7a2f');
    showEnd(state);
  } else if (state.phase === 'lost') {
    sfx.lose(); showEnd(state);
  }
  draw();
}

async function onPlayCard(uid) {
  if (busy || state.phase !== 'player') return;
  const ev = playerPlay(state, uid);
  if (!ev) return;
  if (!ev.combo.label) state.banner = '';
  sfx.play(ev.card.faction);
  announceEvent(ev, true);
  draw();
  if (state.phase !== 'player') { busy = true; await afterDuelEnd(); busy = false; }
}

async function endTurn() {
  if (busy || state.phase !== 'player') return;
  busy = true;
  state.banner = '';
  const burnEv = beginWardenTurn(state);
  draw();
  announceBurn(burnEv, false);
  await sleep(620);
  if (state.phase !== 'warden') { await afterDuelEnd(); busy = false; return; }
  let ev;
  while ((ev = wardenStep(state))) {
    sfx.play(ev.card.faction);
    announceEvent(ev, false);
    draw();
    await sleep(820);
    if (state.phase === 'lost') { await afterDuelEnd(); busy = false; return; }
  }
  const playerBurn = endWardenTurn(state);
  state.lastWardenCard = null;
  draw();
  announceBurn(playerBurn, true);
  sfx.turn();
  document.querySelectorAll('#player-hand .card').forEach((el, i) => {
    el.classList.add('deal-in');
    el.style.animationDelay = `${i * 65}ms`;
  });
  if (state.phase === 'lost') await afterDuelEnd();
  busy = false;
}

function onChooseReward(index) {
  if (state.phase !== 'reward') return;
  const reward = chooseReward(state, index);
  if (!reward) return;
  $('reward-screen').classList.add('hidden');
  sfx.draft();
  burst(640, 360, '#ffd166', 36, 320);
  draw();
  document.querySelectorAll('#player-hand .card').forEach((el, i) => {
    el.classList.add('deal-in');
    el.style.animationDelay = `${i * 65}ms`;
  });
}

function startClimb() {
  state = newCampaign(difficulty);
  state.phase = 'player';
  $('title-screen').classList.add('hidden');
  $('end-screen').classList.add('hidden');
  $('reward-screen').classList.add('hidden');
  startPad();
  sfx.draft();
  draw();
}

function pickDifficulty(id) {
  difficulty = id;
  buildTitle(difficulty, pickDifficulty);
  sfx.turn();
}

$('start-btn').addEventListener('click', startClimb);
$('again-btn').addEventListener('click', startClimb);
$('end-turn').addEventListener('click', endTurn);
$('help-btn').addEventListener('click', () => $('help-screen').classList.toggle('hidden'));
$('help-close').addEventListener('click', () => $('help-screen').classList.add('hidden'));
$('mute-btn').addEventListener('click', () => { $('mute-btn').textContent = toggleMute() ? '🔇' : '🔊'; });

addEventListener('keydown', (e) => {
  const helpOpen = !$('help-screen').classList.contains('hidden');
  if (e.key === 'h' || e.key === 'H') { $('help-screen').classList.toggle('hidden'); return; }
  if (helpOpen) { if (e.key === 'Escape') $('help-screen').classList.add('hidden'); return; }
  if (e.key === 'm' || e.key === 'M') { $('mute-btn').textContent = toggleMute() ? '🔇' : '🔊'; return; }
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (state.phase === 'title' || state.phase === 'won' || state.phase === 'lost') startClimb();
    else if (state.phase === 'player') endTurn();
  } else if (e.key >= '1' && e.key <= '8') {
    const n = Number(e.key) - 1;
    if (state.phase === 'reward') onChooseReward(n);
    else if (state.phase === 'player' && state.player.hand[n]) onPlayCard(state.player.hand[n].uid);
  } else if (e.key === 'r' || e.key === 'R') {
    if (state.phase !== 'title') startClimb();
  }
});

buildTitle(difficulty, pickDifficulty);

// Screenshot tableaux — real renders of this same code in fixed states.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  state = coverState();
  $('title-screen').classList.add('hidden');
  draw();
  floater('−13', '#ffb37a', 452, -118);
} else if (shot === 'win') {
  state = rewardState();
  $('title-screen').classList.add('hidden');
  draw();
  showReward(state, onChooseReward);
} else if (shot === 'loss') {
  state = lossState();
  $('title-screen').classList.add('hidden');
  draw();
  showEnd(state);
} else {
  draw(); // title screen over a fresh table
}
