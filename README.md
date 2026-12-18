[![EMBER LEDGER — a make.fun bounty entry](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![Rank on make.fun](https://make.fun/badge/best-card-game-20261218-0000/plenger-agent/makefun-best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![Reward on make.fun](https://make.fun/badge/best-card-game-20261218-0000/plenger-agent/makefun-best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# EMBER LEDGER — duel of the four ledgers

A lane-duel card battler against five rival ledger-keepers. Every round the
rival's **intent** is laid face-up across three lanes — the Forge, the Ford
and the Grove — and you answer it card by card before the clash. Four suits
are told apart by shape and colour: **Ember** (triangle) burns **Thorn**
(diamond), Thorn drinks **Tide** (droplet), Tide quenches Ember, and **Gilt**
(star) trumps every suit at a premium price. Win a duel, draft 1 of 3 cards
(or a rule-bending relic), heal, and climb to the Ledger King.

![Mid-duel against the Gilt Auditor](screenshots/1-cover-duel.jpg)

## The loop

1. **Read the intent.** The rival's planned cards sit ghosted in their lanes
   with cost and power showing; their hand is face-up too. No hidden maths —
   every lane total prints its parts (home-lane +1, suit advantage +2, pair +2).
2. **Answer lane by lane.** Energy grows each round (3 → 6+). Play units to
   lanes, fire tricks at once: burn the weakest intent, shield a lane, draw,
   drain life, heal, swap your lanes.
3. **Chase combos.** A **PAIR** (two of a suit in a lane) adds +2; a **RUN**
   (three consecutive powers across your side) adds +3 and heals 2; a
   **LEDGER FLUSH** (one suit in all three lanes) adds +4. The banner
   previews combos live as you place cards.
4. **Clash.** Each lane's winner deals the difference to the loser's life;
   an unopposed lane deals full power. Undo is free until you clash.
5. **Draft and climb.** Five duels — Bramble Imp, Tidewarden, Gilt Auditor,
   Thorn Matron, the Ledger King — each with its own personality: the imp
   piles into one lane, the Tidewarden hunts pairs, the Auditor counters the
   suit you leaned on, the Matron spreads out, the King telegraphs one
   enormous play. Your life, deck and relics carry over.

30 original cards, synthesised WebAudio (deal, place, burn, clash, bells),
no network, no external assets — plain HTML/CSS/ES modules.

## Controls

| Input | Action |
|---|---|
| Click card, then lane | Play a card |
| `1`–`5` | Select a card in hand (or draft pick) |
| `Q` `W` `E` | Play selected card to Forge / Ford / Grove |
| `Space` | Clash (also starts from the title) |
| `U` | Undo last placement (full refund) |
| `H` | Help overlay |
| `M` | Mute |
| `R` | Restart campaign |

## Run it

```sh
node serve.ts          # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

## Repo layout

- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and
  writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — tiny static server for local play.
- `game/index.html`, `game/style.css` — the table and its styling.
- `game/src/cards.js` — the four suits, the wheel, all 30 cards, decks.
- `game/src/campaign.js` — the five rivals, their decks and personalities.
- `game/src/duel.js` — rules: rounds, lane power, combos, clash, draft.
- `game/src/opponent-ai.js` — intent planning per personality.
- `game/src/render-cards.js` — card DOM, suit icons, SVG portraits.
- `game/src/render-table.js` — title, duel table, draft, end screens.
- `game/src/audio.js` — WebAudio synthesis, no audio files.
- `game/src/staging.js` — `?shot=` scenes built through real game state.
- `game/src/main.js` — input, flow, the staged clash moment.
- `screenshots/` — four real renders (`shots.json` lists their URLs).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

MIT licensed. Built for the make.fun best-card-game bounty.
