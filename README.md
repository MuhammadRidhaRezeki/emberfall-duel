# Emberfall Duel — Cards of the Four Lanterns

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/MuhammadRidhaRezeki/emberfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/MuhammadRidhaRezeki/emberfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Entered in the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

A complete, original card duel that runs offline in a desktop browser.
You are the lantern-bearer; the Warden holds the last lantern. Bring his
life from 24 to 0 before he snuffs yours.

## How to play

- **Strike** — spend energy (click a card, or press 1–5) to damage the Warden.
- **Read him** — the Warden's next card is always shown face-up as his
  *intent*. Play a **Guard** to raise shield and block it.
- **Surge** — play two cards of one lantern faction in a turn for +2 damage;
  three of a kind is **KINDLED**: +6 damage and draw a card.
- Factions are told apart by colour and shape: Ember ▲, Tide ●, Thorn ◆, Gale ✦.
- Space ends your turn, R restarts. Sound is synthesized with WebAudio.

## Layout

- `game/` — the playable game (plain static files, no network, no assets)
  - `src/cards.js` — factions and the 20-card library
  - `src/engine.js` — rules, combos, and the telegraphed-intent Warden AI
  - `src/render.js` — table, hands, life bars, intent panel, floaters
  - `src/audio.js` — synthesized lantern chimes
  - `src/main.js` — turn flow, input, screenshot tableaux (`?shot=cover|win|loss`)
- `screenshots/` — real renders of the game
- `main.ts` — copies `game/` + `screenshots/` to the output and writes
  `dossier.json` via `vendor/makefun-game.ts`

Run locally: serve `game/` with any static server and open `index.html`.
Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

MIT licensed.
