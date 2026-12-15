# Koi Pond — Spot the Difference

[![Make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/upinhuy/koi-pond-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/upinhuy/koi-pond-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the [make.fun bounty "Make the best spot the difference game"](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) — built by [@ipinchan](https://make.fun/r/hv9zk8y5) for make.fun.

## The game

A quiet Japanese koi pond, painted entirely in procedural Canvas 2D art — no borrowed images, no external assets, no network requests. Two near-identical pictures sit side by side; find every difference before the timer runs out.

**Three levels, rising difficulty:**

1. **Taman Fajar** — 7 differences at dawn: a koi changes colour, a stone lantern's flame goes out, a sakura blossom vanishes.
2. **Senja di Kolam Koi** — 10 differences at sunset: the torii beam turns gold, the moon becomes a crescent, a cat disappears from the fence.
3. **Malam Festival Lampion** — 12 differences at the night lantern festival: fireworks, a falling star, a frog on a lily pad, a pagoda window going dark.

**Feel and polish:**

- Every find lands with a satisfying gold ring and check mark, a chime, and a combo bonus.
- A wrong click costs 5 seconds, breaks the combo, and flashes a red X.
- Hints are limited (3 per level) and pulse around one difference you have not found yet.
- A visible timer bar turns red under 30 seconds; finishing a level banks a time bonus.
- Full keyboard play: arrow keys move a crosshair, Enter/Space clicks, H spends a hint, R restarts the level.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | The page: canvas, stylesheet, module entry |
| `game/styles.css` | Page chrome around the canvas |
| `game/src/main.js` | Boot, main loop, demo states for screenshots |
| `game/src/config.js` | Constants and level metadata |
| `game/src/scenes.js` | Procedural scene art for the three levels |
| `game/src/differences.js` | Each level's differences and how they paint |
| `game/src/state.js` | Game state, timer, score, hints |
| `game/src/render.js` | HUD, panels, markers, overlays |
| `game/src/input.js` | Mouse and keyboard input, hit-testing |
| `game/src/audio.js` | WebAudio sound effects, synthesized live |

## Screenshots

The four screenshots in `screenshots/` are real renders of this game's own code, taken in a headless browser: mid-play on level 2 with four differences ringed, the title screen with level select, a hint pulsing, and the win screen.

## License

MIT — see [LICENSE](LICENSE).
