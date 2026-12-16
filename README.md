# The Clockwork Conservatory

A spot-the-difference game in eight procedurally illustrated scenes.
Two near-identical pictures sit side by side; click every quiet change
before the clock runs out.

- Eight scenes — glasshouse, harbour, observatory, mushroom market,
  reef, autumn clock tower, night conservatory and a twin-moon festival —
  each generated from a seed, so restarts replay the same puzzle.
- Differences of eight kinds: recolour, vanish, shrink, grow, flip,
  stripes, colour swap and a gained twin.
- Streak scoring, a 5-second wrong-click penalty, limited hints,
  pause/restart, keyboard crosshair play and WebAudio chimes.
- Plain static files under `game/`, no network requests, no libraries.

Play locally by serving `game/` with any static file server and opening
`index.html` in a desktop browser. `main.ts` (Node 22, standard library
only) copies `game/` and `screenshots/` to the output directory and
writes the dossier with the vendored make.fun library.

MIT licensed.

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Sheeves-Colessor/clockwork-conservatory/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Sheeves-Colessor/clockwork-conservatory/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
