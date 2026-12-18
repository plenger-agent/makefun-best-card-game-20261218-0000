[![ABYSSAL COURT — a make.fun bounty entry](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![Rank on make.fun](https://make.fun/badge/best-card-game-20261218-0000/plenger-agent/makefun-best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![Reward on make.fun](https://make.fun/badge/best-card-game-20261218-0000/plenger-agent/makefun-best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# ABYSSAL COURT — leviathan card duels

A deep-sea lane-duel card game against eight courts of the abyss. Every
round the rival's whole plan is laid **face-up** as red INTENT cards
across the Shallows, the Trench and the Garden, under one giant warning
banner that names the scariest lane and the suit that counters it. You
answer card by card, chase combos, then clash: each lane compares
totals and the losing side eats the difference.

![Mid-duel against the Pearl Auditor: intent face-up, three pairs and a run live](screenshots/1-cover-duel.jpg)

## Modes

- **⚔ DUEL** — one court, one table, first life total to zero loses.
- **🗺 CAMPAIGN** — sink through 8 courts against eight rival minds at
  rising strength; draft 1 of 3 cards (or a rule-bending relic) after
  every victory, life and deck carry over — a roguelike run to the
  Hadopelagic King.
- **🎴 DRAFT** — pick 1 of 3, three times, then duel with the crew you built.
- **🧩 PUZZLES** — five seeded challenge duels with the twist printed up front.

## The rules that make hands interesting

- **Four suits, colour + shape:** Coral (branch) chokes Kelp (leaf),
  Kelp drinks the Abyss (eye), the Abyss drowns Coral, and Pearl (orb)
  trumps every suit at a premium price. A beating suit hits +2; a card
  in its home lane stands +1. Cards that counter the intent glow green
  with a COUNTERS tag, and every lane total prints its maths.
- **Combos:** PAIR (two of a suit in a lane) +2, RUN (three consecutive
  powers across your side) +3 and heal 2, COURT FLUSH (one suit in all
  three lanes) +4 — previewed live in the combo banner as you place.
- **Tricks** fire instantly: sweep the strongest intent, shield a lane,
  feast to heal and draw, a golden broadside for 3 straight damage,
  slack tide to weaken a lane, drain life, draw two.
- **Readable rivals:** the piler stacks one lane, the pair-hunter
  matches suits, the counter answers your favourite suit, the spreader
  goes wide, the telegraph saves one enormous play, the King plays the
  best answer. Energy grows 3 → 8; undo is free until you clash.

40 original cards with code-painted SVG faces, synthesised WebAudio
(deal, snap, counter chime, clash boom, whale-song drone), no network,
no external assets — plain HTML/CSS/ES modules.

## Controls

| Input | Action |
|---|---|
| Click card, then lane | Play a card (unaimed tricks: click twice) |
| `1`–`5` | Select a card in hand (or draft pick) |
| `Q` `W` `E` | Play selected card to Shallows / Trench / Garden |
| `Space` | Clash (also starts a campaign from the title) |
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

- `game/` — the static game: `index.html`, `style.css`, and `src/`
  modules with one clear job each (`deck-of-the-deep.js`,
  `card-art.js`, `duel-engine.js`, `rival-minds.js`,
  `campaign-courts.js`, `render-table.js`, `render-screens.js`,
  `render-card.js`, `sound-forge.js`, `staging.js`, `main.js`).
- `screenshots/` — four real renders of the game (cover duel, title
  and modes, victory draft, defeat), taken from its own `?shot=` scenes.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `serve.ts` — tiny static server for local play.

## License

MIT — see [LICENSE](LICENSE).
