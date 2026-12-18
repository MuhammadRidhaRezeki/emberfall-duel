# Emberfall Duel — Cards of the Four Lanterns

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/MuhammadRidhaRezeki/emberfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/MuhammadRidhaRezeki/emberfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Entered in the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

A complete, original card-game campaign that runs offline in a desktop
browser. You are the lantern-bearer climbing the Emberfall road: five
Wardens — Bram the Cinder-Keeper, Sella of the Glass Tide, Rootmother the
Old Thorn, Vex the Gale Herald, and the Grand Warden — each guard a lantern,
each bends a rule, and each plans its whole reply face-up for you to read
and counter. Beat one and draft 1 of 3 rewards (a card, a relic, or rest)
before climbing to the next. Your life, deck, and relics carry over.

## How to play

- **Strike & Guard** — spend energy (click a card, or press 1–8) to damage
  the Warden or raise shield. Space ends your turn.
- **Read the intent** — the Warden's entire reply is shown face-up, in
  order, with the incoming damage totalled. Guard the strikes, punish the
  tricks.
- **Surge & Kindled** — two cards of one lantern in a turn: SURGE (+2);
  three: KINDLED (+6 and draw). The bonus strengthens the triggering card,
  even a Guard or a heal.
- **Status effects** — Burn ticks at turn start, Vulnerable makes the next
  strike +4, Weak makes it −3, Thorns bites attackers back, Strength adds
  to every strike. All shown as badges beside the life bars.
- **Draft** — 36 cards across four lanterns (Ember ▲, Tide ●, Thorn ◆,
  Gale ✦, told apart by colour, shape, and procedural art) plus draft-only
  Lantern epics, and 8 relics that each change a rule.
- **Difficulties** — Story, Duel, and Nightfall (double score). H opens
  help, M mutes, R restarts. Sound is synthesized with WebAudio; the table
  drifts with ember particles. No network, no assets, no build step.

## Layout

- `game/` — the playable game (plain static files)
  - `src/cards.js` — factions, the 36-card library, relics, reward draft
  - `src/wardens.js` — the five-Warden ladder, passives, difficulties
  - `src/engine.js` — campaign rules, statuses, combos, intent-planning AI
  - `src/art.js` — procedural SVG card art and portraits
  - `src/particles.js` — ember motes and hit bursts on canvas
  - `src/render.js` — table, hands, intent sequence, overlays
  - `src/audio.js` — synthesized chimes, hits, and ambient pad
  - `src/main.js` — flow, input, screenshot tableaux (`?shot=cover|title|win|loss`)
- `screenshots/` — real renders of the game at 1280×720
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` via `vendor/makefun-game.ts`

Run locally: serve `game/` with any static server and open `index.html`.
Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

MIT licensed.
