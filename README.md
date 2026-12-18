[![GALE & GLORY — a make.fun bounty entry](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![Rank on make.fun](https://make.fun/badge/best-card-game-20261218-0000/plenger-agent/makefun-best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![Reward on make.fun](https://make.fun/badge/best-card-game-20261218-0000/plenger-agent/makefun-best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# GALE & GLORY — sky-captain card duels

A bright three-lane card duel against six sky captains. Every round the
rival's whole plan is laid **face-up** as red INTENT cards across the Sky
Lane, Bloom Dock and Tide Reef, under one giant warning banner that names
the scariest lane and the suit that counters it. You answer card by card,
chase combos, then clash: each lane compares totals and the losing captain
eats the difference.

![Mid-duel: rival intent face-up, counter suit called out](screenshots/1-cover-duel.jpg)

## Modes

- **⚔ DUEL** — one captain, one table, first life total to zero loses.
- **🗺 CAMPAIGN** — sail 12 islands against the six captains at rising
  strength; draft a card after every victory, life carries over.
- **🎴 DRAFT** — pick 1 of 3, three times, then duel with the crew you built.
- **🧩 PUZZLES** — seeded challenge duels with the twist printed up front.

## The rules that make hands interesting

- **Four suits, colour + shape:** ☀ Solar (sun) beats ✿ Bloom (flower) beats
  🌀 Gale (swirl) beats ≈ Tide (wave) beats Solar. A beating suit hits +2;
  crew in their home lane get +1. Cards that counter the intent glow green
  with a COUNTERS! tag.
- **Combos:** PAIR (two of a suit in a lane) +2, RUN (three consecutive
  powers) +3 and heal 2, HARBOUR FLUSH (one suit in all three lanes) +4.
- **Tricks** fire instantly: blow away the biggest intent, bulwark a lane
  +4, feast to heal and draw, a golden broadside for 3 straight damage,
  second wind for energy, slack tide to weaken a lane.
- **Readable rivals:** the piler stacks one lane, the pair-hunter matches
  suits, the counter answers your favourite suit, the spreader goes wide,
  the telegraph saves one enormous play, Admiral Glory just plays the best
  answer. Energy grows 3 → 8; undo is free until you clash.

38 original cards, synthesised WebAudio (deal, snap, clash, fanfare), no
network, no external assets — plain HTML/CSS/ES modules.

## Controls

| Input | Action |
|---|---|
| Click card, then lane | Play a card |
| `1`–`5` | Select a card in hand (or draft pick) |
| `Q` `W` `E` | Play selected card to Sky / Bloom / Tide lane |
| `Space` | Clash (also starts a duel from the title) |
| `U` | Undo last placement (full refund) |
| `H` | Help overlay |
| `M` | Mute |
| `R` | Back to title |

## Run it

```sh
node serve.ts          # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

## Repo layout

- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and
  writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — tiny static server for local play.
- `game/index.html`, `game/style.css` — the sky-harbour table and its styling.
- `game/src/deck.js` — four suits, the wheel, 38 cards, six captains, lanes.
- `game/src/duel-rules.js` — rounds, energy, lane power, combos, tricks, clash.
- `game/src/rival-ai.js` — face-up intent planning per captain temperament.
- `game/src/campaign-map.js` — twelve islands, draft offers, puzzle duels.
- `game/src/render-hand.js` — card DOM and SVG suit emblems.
- `game/src/render-board.js` — title, duel table, map, draft, end screens.
- `game/src/audio-synth.js` — WebAudio synthesis, no audio files.
- `game/src/main.js` — input, screen flow, `?shot=` staging scenes.
- `screenshots/` — four real renders (`shots.json` lists their URLs).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

MIT licensed. Built for the make.fun best-card-game bounty:
https://make.fun/bounty/best-card-game-20261218-0000
