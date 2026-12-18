// staging.js — the four screenshot scenes, built by driving the real game
// state into position (?shot=cover|title|victory|defeat). Nothing here is
// a mock-up: the cover is a genuine mid-duel table whose lane totals,
// combos and intent line are computed by the same rules a player faces.

import { freshCard } from './cards.js';
import { newCampaign, startDuel } from './duel.js';

const cards = (...ids) => ids.map(freshCard);

// Mid-duel against the Gilt Auditor, round 4: your Ember pair holds the
// Forge, a 2-3-4 RUN is live across the lanes, and the Auditor's intent
// threatens every lane. Life, energy, score and both hands all on show.
function stageCover(seed) {
  const game = newCampaign(seed);
  game.duelIndex = 2;
  game.duelsWon = 2;
  game.playerLife = 14;
  game.score = 1240;
  game.bestCombo = 5;
  game.relics = ['relic-pair'];
  game.deckIds.push('pyre-herald', 'relic-mirror');
  startDuel(game);
  const d = game.duel;
  d.round = 4;
  d.rivalLife = 11;
  d.energy = 2;
  d.energyMax = 6;
  d.playerLanes = [
    cards('ash-duelist', 'cinder-imp'),   // Ember PAIR in its home lane
    cards('undertow-nun'),                // Tide at the Ford
    cards('hedge-knight'),                // Thorn in the Grove → RUN 2-3-4
  ];
  d.intent = {
    lanes: [cards('coin-golem'), cards('silt-oracle', 'ford-sprite'), cards('auditor')],
    spent: 9,
  };
  d.playerHand = cards('kiln-warden', 'still-water', 'sap-siphon', 'briar-scout', 'second-current');
  d.rivalHand = cards('vault-seraph', 'golden-seal', 'kiln-warden');
  d.playerDeck = cards('ford-sprite', 'root-tithe', 'ash-duelist', 'cinder-imp', 'hedge-knight', 'coin-golem', 'briar-scout', 'undertow-nun', 'flash-ledger');
  d.playerDiscard = cards('cinder-imp', 'ford-sprite', 'sap-siphon', 'briar-scout');
  d.rivalDeck = cards('coin-golem', 'auditor', 'ash-duelist', 'silt-oracle', 'golden-seal', 'undertow-nun', 'hedge-knight', 'flash-ledger');
  game.message = 'Your RUN is live. Answer the Grove, then clash.';
  return { game, ui: { selectedUid: d.playerHand[0].uid } };
}

function stageTitle(seed) {
  const game = newCampaign(seed);
  return { game, draftPreview: cards('magma-tithe', 'relic-bellows', 'ledger-king') };
}

function stageVictory(seed) {
  const game = newCampaign(seed);
  game.duelIndex = 4;
  game.duelsWon = 5;
  game.playerLife = 9;
  game.score = 2860;
  game.bestCombo = 7;
  game.totalDamage = 96;
  game.roundsPlayed = 23;
  game.deckIds.push('pyre-herald', 'drowned-choir', 'auditor', 'vault-seraph');
  game.relics = ['relic-pair', 'relic-heal'];
  startDuel(game);
  game.screen = 'victory';
  return { game };
}

function stageDefeat(seed) {
  const game = newCampaign(seed);
  game.duelIndex = 3;
  game.duelsWon = 3;
  game.playerLife = 0;
  game.score = 1410;
  game.bestCombo = 4;
  game.totalDamage = 58;
  game.roundsPlayed = 17;
  game.deckIds.push('pyre-herald', 'thorn-matron');
  startDuel(game);
  game.screen = 'defeat';
  return { game };
}

export function stageScene(name, seed) {
  switch (name) {
    case 'cover': return stageCover(seed);
    case 'title': return stageTitle(seed);
    case 'victory': return stageVictory(seed);
    case 'defeat': return stageDefeat(seed);
    default: return null;
  }
}
