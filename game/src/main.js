// main.js — Emberfall Duel flow: title → duel turns (you, then the Warden's
// telegraphed reply) → win/loss screen. Mouse + keyboard. ?shot=cover|title|
// win|loss loads a deterministic tableau for screenshots of the real game.
import {
  newGame, startPlayerTurn, playerPlay, wardenStep, endWardenTurn,
  coverState, endState,
} from './engine.js';
import { cardById } from './cards.js';
import { render, cardElement, floater, shakeBar, showEnd } from './render.js';
import { sfx } from './audio.js';

let state = newGame();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (id) => document.getElementById(id);

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  $('stage').style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fitStage);
fitStage();

function draw() { render(state, onPlayCard); }

function announceEvent(ev, byPlayer) {
  if (ev.combo?.label) { state.banner = ev.combo.label; sfx.combo(); }
  if (ev.damage > 0) {
    floater(`−${ev.damage}`, byPlayer ? '#ffb37a' : '#e9d5ff', byPlayer ? 56 : 30, byPlayer ? 6 : 62);
    shakeBar(byPlayer ? 'warden-bar' : 'player-bar');
    sfx.hit();
  }
  if (ev.blocked > 0) floater(`🛡 blocked ${ev.blocked}`, '#7dd3fc', byPlayer ? 62 : 38, byPlayer ? 14 : 54);
  if (ev.shield > 0) { floater(`+${ev.shield} 🛡`, '#7dd3fc', byPlayer ? 34 : 58, byPlayer ? 58 : 16); sfx.guard(); }
  if (ev.healed > 0) { floater(`+${ev.healed} ♥`, '#4ade6e', byPlayer ? 34 : 58, byPlayer ? 50 : 20); sfx.heal(); }
}

async function onPlayCard(uid) {
  if (state.phase !== 'player') return;
  const ev = playerPlay(state, uid);
  if (!ev) return;
  if (!ev.combo.label) state.banner = '';
  sfx.play();
  announceEvent(ev, true);
  draw();
  if (state.phase === 'won') { await sleep(650); sfx.win(); showEnd(state); draw(); }
}

async function endTurn() {
  if (state.phase !== 'player') return;
  state.phase = 'warden';
  state.banner = '';
  draw();
  await sleep(550);
  let ev;
  while ((ev = wardenStep(state))) {
    sfx.play();
    announceEvent(ev, false);
    draw();
    await sleep(780);
    if (state.phase === 'lost') { sfx.lose(); showEnd(state); draw(); return; }
  }
  endWardenTurn(state);
  state.lastPlayed = null;
  draw();
  document.querySelectorAll('#player-hand .card').forEach((el, i) => {
    el.classList.add('deal-in');
    el.style.animationDelay = `${i * 70}ms`;
  });
}

function startDuel() {
  state = newGame();
  $('title-screen').classList.add('hidden');
  $('end-screen').classList.add('hidden');
  startPlayerTurn(state);
  draw();
}

$('start-btn').addEventListener('click', startDuel);
$('again-btn').addEventListener('click', startDuel);
$('end-turn').addEventListener('click', endTurn);

addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (state.phase === 'title' || state.phase === 'won' || state.phase === 'lost') startDuel();
    else endTurn();
  } else if (e.key >= '1' && e.key <= '7') {
    const card = state.player.hand[Number(e.key) - 1];
    if (card) onPlayCard(card.uid);
  } else if (e.key === 'r' || e.key === 'R') startDuel();
});

// Title fan: four lanterns, one card each, so the title already teaches suits.
['pyre-maul', 'glass-wave', 'thorn-crown', 'storm-herald'].forEach((id, i) => {
  const el = cardElement(cardById(id));
  el.style.transform = `rotate(${(i - 1.5) * 7}deg) translateY(${Math.abs(i - 1.5) * 9}px)`;
  $('title-fan').appendChild(el);
});

// Screenshot tableaux — real renders of this same code in fixed states.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  state = coverState();
  $('title-screen').classList.add('hidden');
  draw();
  floater('−10', '#ffb37a', 57, 8);
} else if (shot === 'win' || shot === 'loss') {
  state = endState(shot === 'win');
  $('title-screen').classList.add('hidden');
  draw();
  showEnd(state);
} else {
  draw(); // title screen over a fresh table
}
