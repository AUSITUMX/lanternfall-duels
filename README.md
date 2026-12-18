[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/AUSITUMX/lanternfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/AUSITUMX/lanternfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# Lanternfall Duels 🏮

A lantern-festival **deck-duel card game** against AI rivals. Plain static
files, desktop Chrome, keyboard + mouse, fully offline — no network requests,
no external assets. All art is CSS/emoji, all sound is synthesised WebAudio.

Open `game/index.html` in a browser (or serve the folder) and play.

## The game in numbers

- **48 collectible cards** across 4 suits and 4 rarities
  (common / rare / epic / legendary)
- **12 campaign rivals** across 4 realms, **36 stars** to earn
- **5 modes**: Campaign, Quick Duel (3 difficulties), Draft,
  Daily Challenge, Endless Tower
- **24 achievements**, player level/XP, coins, win streaks, lifetime stats
- Collection album with owned counts + a 15-card deck builder
- Progress saved in `localStorage`

## Suits

| Suit | Shape | Style |
| --- | --- | --- |
| ▲ Ember (red) | flame | direct damage + burn over time |
| ● Tide (blue) | droplet | guard, healing, card draw, freeze |
| ◆ Thorn (green) | leaf | lifesteal, shield break, snares |
| ★ Star (gold) | star | energy surge + combo finishers |

Every card shows a big **cost** orb, **attack / guard / heal** values, a suit
icon, a rarity gem, a name and its effect text.

## How a duel works

Reduce your rival's ♥ life to zero before yours goes out. Energy grows each
turn (3 → 8); cards cost energy. Shield absorbs damage before life does.
Chain same-suit cards back-to-back to build a **combo** — combo cards gain
+2 attack per chain link. The red **intent box** shows what your rival plans
next turn, computed from their real hand, so you can counter it: shield up
before heavy strikes, burst before heals, shield-break against guards.

Effects: 🔥 burn (2 damage for 2 turns) · ❄ freeze (−1 energy) ·
⚡ surge (+1 energy) · 💚 lifesteal · 💥 shield break · 🃏 draw · ↩ echo.

## Modes

- **Campaign** — 12 rivals in Ember Court, Tide Harbour, Thorn Garden and
  Star Summit. Bonus stars for finishing above half life and winning fast.
- **Quick Duel** — easy / normal / hard one-off duels.
- **Draft** — pick 1 of 3 cards fifteen times, then duel with that deck.
- **Daily Challenge** — date-seeded rival plus a rule-bending modifier
  (Ember Rain, Paper Walls, Glass Lanterns…).
- **Endless Tower** — scaling guardian floors; chase your best floor.

Win duels to earn coins, XP and a choice of 3 new cards for your collection.

## Controls

- Click a glowing card, or press `1`–`7`, to play it
- `Space` / `Enter` — end turn
- `Esc` — pause / help
- `M` — mute
- Arrow keys + `Enter` — navigate menus

## Screenshot scenes

Deterministic seeded scenes render immediately, no interaction needed:

- `game/index.html?shot=title&seed=1` — title, mode cards, counts strip
- `game/index.html?shot=table&seed=1` — mid-duel table, combo ×3, intent box
- `game/index.html?shot=win&seed=1` — victory, stars, rewards, card choice
- `game/index.html?shot=loss&seed=1` — defeat screen with retry

## Project layout

```
game/index.html          page shell
game/style.css           festival-night theme (large, high-contrast type)
game/src/cards-data.js   48 card definitions, suits, rarities, effects
game/src/rivals-data.js  12 campaign rivals + 4 realms
game/src/deck.js         seeded RNG, shuffle/draw/discard, draft pools
game/src/duel-engine.js  turn flow, effects, combo chains, win/lose
game/src/ai-opponent.js  intent preview + difficulty-based card choice
game/src/campaign.js     stars, unlocks, daily challenge, endless tower
game/src/collection.js   album + deck-builder rules
game/src/achievements.js 24 achievements + stat checks
game/src/save.js         localStorage profile
game/src/audio.js        synthesised WebAudio effects
game/src/render-screens.js title / map / draft / album / stats / end screens
game/src/render-table.js duel table + card faces
game/src/input.js        keyboard + mouse
game/src/shots.js        seeded screenshot scenes
game/src/main.js         boot + routing + duel orchestration
main.ts                  submission packager (copies game/ + screenshots/)
shots.json               screenshot list for the capture tool
```

## License

MIT — see `LICENSE`.
