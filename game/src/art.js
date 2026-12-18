// art.js — every picture in Emberfall Duel is drawn here as inline SVG:
// procedural card art (a seeded lantern-lit scene per card), Warden masks,
// and the lantern-bearer. No image files, no network, all original.

import { FACTIONS } from './cards.js';

// Small deterministic hash so a card always wears the same art.
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; };
}

function stars(rng, n, colour) {
  let out = '';
  for (let i = 0; i < n; i++) {
    out += `<circle cx="${(rng() * 120).toFixed(1)}" cy="${(rng() * 34).toFixed(1)}" r="${(0.6 + rng() * 1.1).toFixed(1)}" fill="${colour}" opacity="${(0.35 + rng() * 0.6).toFixed(2)}"/>`;
  }
  return out;
}

// Faction landscapes: ember peaks, tide waves, thorn briars, gale spirals,
// lantern road. Strike cards get a burst, guards a dome, tricks an orb.
function landscape(faction, rng, colour) {
  if (faction === 'ember') {
    let peaks = '';
    for (let i = 0; i < 4; i++) {
      const x = i * 34 - 8, h = 16 + rng() * 22;
      peaks += `<path d="M${x} 64 L${x + 17} ${64 - h} L${x + 34} 64 Z" fill="#20060a" opacity="${0.55 + i * 0.12}"/>`;
    }
    return peaks + `<path d="M0 64 Q30 52 60 60 T120 58 V64 Z" fill="#12030a"/>`;
  }
  if (faction === 'tide') {
    let waves = '';
    for (let r = 0; r < 3; r++) {
      waves += `<path d="M0 ${42 + r * 8} Q15 ${36 + r * 8} 30 ${42 + r * 8} T60 ${42 + r * 8} T90 ${42 + r * 8} T120 ${42 + r * 8} V64 H0 Z" fill="#03182b" opacity="${0.5 + r * 0.18}"/>`;
    }
    return waves + `<circle cx="${86 + rng() * 18}" cy="13" r="7" fill="#dff4ff" opacity=".9"/>`;
  }
  if (faction === 'thorn') {
    let briars = '';
    for (let i = 0; i < 6; i++) {
      const x = 6 + i * 20 + rng() * 8, h = 20 + rng() * 26;
      briars += `<path d="M${x} 64 Q${x - 6} ${64 - h * 0.6} ${x + (rng() * 10 - 5)} ${64 - h}" stroke="#06240f" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
        + `<path d="M${x} ${64 - h * 0.55} l${rng() > 0.5 ? 7 : -7} -4" stroke="#06240f" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return briars + `<path d="M0 64 Q40 54 80 60 T120 58 V64 Z" fill="#03170a"/>`;
  }
  if (faction === 'gale') {
    let spirals = '';
    for (let i = 0; i < 3; i++) {
      const cx = 26 + i * 36, cy = 18 + rng() * 14, r = 7 + rng() * 6;
      spirals += `<path d="M${cx - r} ${cy} a${r} ${r * 0.62} 0 1 1 ${r * 1.5} ${r * 0.4} a${r * 0.55} ${r * 0.36} 0 1 0 ${-r * 0.8} ${-r * 0.2}" stroke="${colour}" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"/>`;
    }
    return spirals + `<path d="M0 64 L34 44 L58 58 L86 42 L120 60 V64 Z" fill="#14042a" opacity=".85"/>`;
  }
  // lantern: the road home, posts of light receding
  let posts = '';
  for (let i = 0; i < 4; i++) {
    const x = 14 + i * 30, s = 1 - i * 0.14;
    posts += `<rect x="${x}" y="${64 - 26 * s}" width="2.4" height="${26 * s}" fill="#1c1002"/>`
      + `<circle cx="${x + 1.2}" cy="${60 - 26 * s}" r="${5.2 * s}" fill="#ffd166" opacity=".95"/>`
      + `<circle cx="${x + 1.2}" cy="${60 - 26 * s}" r="${9 * s}" fill="#ffd166" opacity=".22"/>`;
  }
  return posts + `<path d="M0 64 L46 50 L74 50 L120 64 Z" fill="#170d02"/>`;
}

function emblem(card, colour) {
  if (card.kind === 'strike') { // a radiant burst behind the faction shape
    let rays = '';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      rays += `<line x1="${60 + Math.cos(a) * 13}" y1="${30 + Math.sin(a) * 13}" x2="${60 + Math.cos(a) * 21}" y2="${30 + Math.sin(a) * 21}" stroke="${colour}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`;
    }
    return rays + `<circle cx="60" cy="30" r="12.5" fill="#fff7e6" opacity=".95"/>`;
  }
  if (card.kind === 'guard') { // a dome of light
    return `<path d="M34 52 A27 27 0 0 1 86 52" fill="none" stroke="${colour}" stroke-width="3" opacity=".9"/>`
      + `<path d="M42 52 A19 19 0 0 1 78 52" fill="${colour}" opacity=".18"/>`
      + `<circle cx="60" cy="34" r="9" fill="#fff7e6" opacity=".95"/>`;
  }
  // trick: a swirling orb
  return `<circle cx="60" cy="31" r="13" fill="none" stroke="${colour}" stroke-width="2.6" opacity=".9"/>`
    + `<path d="M50 31 a10 10 0 1 1 14 8 a6.5 6.5 0 1 0 -9 -5" fill="none" stroke="#fff7e6" stroke-width="2.4" stroke-linecap="round"/>`;
}

// The art window of one card: 120×64 scene, seeded by the card id.
export function cardArt(card) {
  const f = FACTIONS[card.faction];
  const rng = hash(card.id);
  const gid = `sky-${card.id}`;
  return `<svg class="card-art" viewBox="0 0 120 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">`
    + `<stop offset="0" stop-color="${f.sky[0]}"/><stop offset="1" stop-color="${f.sky[1]}"/></linearGradient></defs>`
    + `<rect width="120" height="64" fill="url(#${gid})"/>`
    + stars(rng, 16, '#ffe9c4')
    + landscape(card.faction, rng, f.colour)
    + emblem(card, f.colour)
    + `<text x="60" y="37" text-anchor="middle" font-size="15" fill="${f.deep}" font-weight="900">${f.shape}</text>`
    + `</svg>`;
}

// A Warden mask: hooded silhouette, glowing eyes, faction crest. The Grand
// Warden wears all four lantern shapes on a crown.
export function wardenPortrait(def) {
  const f = FACTIONS[def.faction];
  const crown = def.faction === 'lantern'
    ? ['▲', '●', '◆', '✦'].map((s, i) => `<text x="${24 + i * 18}" y="14" font-size="13" text-anchor="middle" fill="${['#ff7a2f', '#2fb7ff', '#4ade6e', '#c084fc'][i]}">${s}</text>`).join('')
    : `<text x="50" y="15" font-size="15" text-anchor="middle" fill="${f.colour}">${f.shape}</text>`;
  return `<svg class="portrait-svg" viewBox="0 0 100 100" aria-hidden="true">`
    + `<defs><radialGradient id="mask-${def.faction}" cx=".5" cy=".38" r=".75">`
    + `<stop offset="0" stop-color="${f.sky[1]}"/><stop offset="1" stop-color="#0a0f1e"/></radialGradient></defs>`
    + `<circle cx="50" cy="50" r="48" fill="url(#mask-${def.faction})"/>`
    + crown
    + `<path d="M50 18 C30 18 24 36 26 54 C27 74 38 90 50 90 C62 90 73 74 74 54 C76 36 70 18 50 18 Z" fill="#10182e" stroke="${f.colour}" stroke-width="2"/>`
    + `<path d="M50 24 C36 24 31 38 32 52 C33 68 41 82 50 82 C59 82 67 68 68 52 C69 38 64 24 50 24 Z" fill="#1b2547"/>`
    + `<ellipse cx="41" cy="50" rx="4.6" ry="3" fill="${f.colour}"/><ellipse cx="59" cy="50" rx="4.6" ry="3" fill="${f.colour}"/>`
    + `<path d="M42 68 Q50 72 58 68" stroke="${f.colour}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`
    + `<circle cx="50" cy="60" r="3" fill="#ffd166" opacity=".9"/>`
    + `</svg>`;
}

// The lantern-bearer: a small traveller holding the road's light.
export function bearerPortrait() {
  return `<svg class="portrait-svg" viewBox="0 0 100 100" aria-hidden="true">`
    + `<defs><radialGradient id="bearer-sky" cx=".5" cy=".35" r=".8">`
    + `<stop offset="0" stop-color="#7a3c08"/><stop offset="1" stop-color="#0a0f1e"/></radialGradient></defs>`
    + `<circle cx="50" cy="50" r="48" fill="url(#bearer-sky)"/>`
    + `<path d="M38 88 C38 66 42 56 50 56 C58 56 62 66 62 88 Z" fill="#24304f"/>`
    + `<circle cx="50" cy="46" r="11" fill="#f2c894"/>`
    + `<path d="M36 44 Q50 28 64 44 L60 40 Q50 33 40 40 Z" fill="#8a2c07"/>`
    + `<path d="M60 62 L74 52" stroke="#f2c894" stroke-width="4" stroke-linecap="round"/>`
    + `<circle cx="78" cy="48" r="13" fill="#ffd166" opacity=".25"/>`
    + `<rect x="71" y="40" width="14" height="17" rx="4" fill="#ff9d2e" stroke="#ffd166" stroke-width="2"/>`
    + `<text x="78" y="53" font-size="10" text-anchor="middle" fill="#5c2e02" font-weight="900">▲</text>`
    + `</svg>`;
}
