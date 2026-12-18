// duel.js — the rules of one duel: rounds, energy, lane power, combos and
// the clash. Pure state transitions, no DOM: main.js feeds it input and
// render-table.js draws whatever it holds. That split is what lets the
// screenshot staging build a mid-duel table through the real rules.

import { LANES, STARTER_DECK, freshCard, suitAdvantage } from './cards.js';
import { rivalForDuel } from './campaign.js';
import { planRivalIntent } from './opponent-ai.js';

// Small seeded RNG so ?seed= staging and smoke tests are reproducible.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function shuffle(deck, rng) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function newCampaign(seed = 1) {
  return {
    seed, rng: makeRng(seed),
    screen: 'title',            // title | duel | draft | victory | defeat
    duelIndex: 0, duelsWon: 0,
    playerLife: 20, playerMaxLife: 20,
    deckIds: [...STARTER_DECK], relics: [],
    score: 0, bestCombo: 0, totalDamage: 0, roundsPlayed: 0,
    duel: null, draftOffer: [], message: '',
  };
}

export function startDuel(game) {
  const rival = rivalForDuel(game.duelIndex);
  const duel = {
    rival, round: 0,
    rivalLife: rival.life, rivalMaxLife: rival.life,
    playerDeck: shuffle(game.deckIds.map(freshCard), game.rng),
    rivalDeck: shuffle(rival.deck.map(freshCard), game.rng),
    playerHand: [], rivalHand: [], playerDiscard: [], rivalDiscard: [],
    playerLanes: [[], [], []], shields: [0, 0, 0],
    intent: { lanes: [[], [], []], spent: 0 },
    energy: 0, energyMax: 0, rivalEnergy: 0,
    lastPlayerSuits: [], clashLog: [], phase: 'play', // play | clashing | over
  };
  game.duel = duel;
  game.screen = 'duel';
  beginRound(game);
  return duel;
}

export function energyForRound(game, round) {
  return Math.min(2 + round, 6) + (game.relics.includes('relic-energy') ? 1 : 0);
}

function drawUpTo(deck, hand, discard, size, rng) {
  while (hand.length < size) {
    if (deck.length === 0) {
      if (discard.length === 0) break;
      deck.push(...shuffle(discard.splice(0), rng));   // reshuffle the spent ledger
    }
    hand.push(deck.pop());
  }
}

export function beginRound(game) {
  const d = game.duel;
  d.round += 1;
  d.phase = 'play';
  d.playerLanes = [[], [], []];
  d.shields = [0, 0, 0];
  d.energyMax = energyForRound(game, d.round);
  d.energy = d.energyMax;
  d.rivalEnergy = Math.min(2 + d.round, 6);
  drawUpTo(d.playerDeck, d.playerHand, d.playerDiscard, 5, game.rng);
  drawUpTo(d.rivalDeck, d.rivalHand, d.rivalDiscard, 5, game.rng);
  d.intent = planRivalIntent(d);
  game.message = `Round ${d.round} — read the intent, then answer it.`;
}

// ---- lane arithmetic ----------------------------------------------------
// One side of one lane: raw power, home-lane bonus, suit advantage against
// whatever stands opposite, pair bonus, shields. Returns the total plus a
// parts list the UI prints under the lane so every number is explained.
export function lanePower(game, side, lane) {
  const d = game.duel;
  const mine = side === 'player' ? d.playerLanes[lane] : d.intent.lanes[lane];
  const theirs = side === 'player' ? d.intent.lanes[lane] : d.playerLanes[lane];
  const parts = [];
  let total = 0;
  for (const card of mine) {
    total += card.power;
    if (LANES[lane].suit === card.suit && card.power > 0) { total += 1; parts.push(`${card.name} home +1`); }
  }
  const mySuits = [...new Set(mine.map((c) => c.suit))];
  const theirSuits = [...new Set(theirs.map((c) => c.suit))];
  for (const suit of mySuits) {
    const best = Math.max(0, ...theirSuits.map((t) => suitAdvantage(suit, t)));
    if (best > 0) { total += best; parts.push(`${suit} advantage +${best}`); }
  }
  const counts = {};
  for (const c of mine) counts[c.suit] = (counts[c.suit] || 0) + 1;
  for (const [suit, n] of Object.entries(counts)) {
    if (n >= 2) {
      const bonus = 2 + (side === 'player' && game.relics.includes('relic-pair') ? 2 : 0);
      total += bonus; parts.push(`${suit} PAIR +${bonus}`);
    }
  }
  if (side === 'player' && d.shields[lane] > 0) { total += d.shields[lane]; parts.push(`shield +${d.shields[lane]}`); }
  return { total, parts };
}

// Cross-lane combos for the player, previewed live while placing cards:
// RUN — three consecutive powers anywhere on your side: +3 and heal 2 at
// clash. LEDGER FLUSH — one suit present in all three lanes: +4 score
// surge (applied as +4 to your weakest lane). Returns banner text + bonus.
export function playerCombos(game) {
  const d = game.duel;
  const combos = [];
  const powers = new Set(d.playerLanes.flat().filter((c) => c.power > 0).map((c) => c.power));
  for (const p of powers) {
    if (powers.has(p + 1) && powers.has(p + 2)) {
      combos.push({ id: 'run', label: `RUN ${p}-${p + 1}-${p + 2} · +3, heal 2`, bonus: 3 });
      break;
    }
  }
  const suitsEverywhere = ['ember', 'tide', 'thorn', 'gilt'].filter((suit) =>
    d.playerLanes.every((lane) => lane.some((c) => c.suit === suit)));
  if (suitsEverywhere.length) {
    combos.push({ id: 'flush', label: `${suitsEverywhere[0].toUpperCase()} LEDGER FLUSH: +4`, bonus: 4 });
  }
  const pairs = [0, 1, 2].filter((lane) => {
    const counts = {};
    for (const c of d.playerLanes[lane]) counts[c.suit] = (counts[c.suit] || 0) + 1;
    return Object.values(counts).some((n) => n >= 2);
  });
  if (pairs.length) combos.push({ id: 'pair', label: `PAIR · ${pairs.map((l) => LANES[l].name.replace('THE ', '')).join(' + ')}`, bonus: 0 });
  return combos;
}

// ---- playing cards --------------------------------------------------------
export function canAfford(game, card) { return card.cost <= game.duel.energy; }

// Play a hand card onto a lane. Units stay and fight; tricks fire at once
// and are spent. Returns a short event line for the message bar, or null
// when the play is illegal (unaffordable, wrong phase).
export function playCard(game, card, lane) {
  const d = game.duel;
  if (d.phase !== 'play' || !canAfford(game, card)) return null;
  const at = d.playerHand.indexOf(card);
  if (at === -1) return null;
  d.playerHand.splice(at, 1);
  d.energy -= card.cost;
  if (card.kind === 'unit') {
    d.playerLanes[lane].push(card);
    return `${card.name} takes ${LANES[lane].name}.`;
  }
  d.playerDiscard.push(card);
  switch (card.effect) {
    case 'draw':
      drawUpTo(d.playerDeck, d.playerHand, d.playerDiscard, d.playerHand.length + 2, game.rng);
      return `${card.name}: two fresh pages drawn.`;
    case 'shield':
      d.shields[lane] += 3;
      return `${card.name}: ${LANES[lane].name} shielded +3.`;
    case 'heal':
      game.playerLife = Math.min(game.playerMaxLife, game.playerLife + 4);
      return `${card.name}: you heal 4 (now ${game.playerLife}).`;
    case 'siphon':
      d.rivalLife -= 2;
      game.playerLife = Math.min(game.playerMaxLife, game.playerLife + 2);
      game.score += 20;
      return `${card.name}: drained 2 life from ${d.rival.name}.`;
    case 'burn': {
      const laneCards = d.intent.lanes[lane];
      if (!laneCards.length) return `${card.name} fizzles — no intent there.`;
      const weakest = laneCards.reduce((a, b) => (a.power <= b.power ? a : b));
      laneCards.splice(laneCards.indexOf(weakest), 1);
      d.rivalDiscard.push(weakest);
      game.score += 15;
      return `${card.name} burns ${weakest.name} out of ${LANES[lane].name}!`;
    }
    case 'swap': {
      const other = lane === 1 ? 0 : 1;
      [d.playerLanes[lane], d.playerLanes[other]] = [d.playerLanes[other], d.playerLanes[lane]];
      return `${card.name}: your ${LANES[lane].name} and ${LANES[other].name} trade places.`;
    }
    default:
      return `${card.name} is played.`;
  }
}

// Take back the last unit you placed (before the clash) — full refund.
export function undoPlacement(game) {
  const d = game.duel;
  if (d.phase !== 'play') return null;
  for (let lane = 2; lane >= 0; lane--) {
    const card = d.playerLanes[lane].pop();
    if (card) {
      d.energy += card.cost;
      d.playerHand.push(card);
      return `${card.name} returns to your hand.`;
    }
  }
  return null;
}

// ---- the clash -------------------------------------------------------------
// Resolve all three lanes. The winner of a lane deals the difference to the
// loser's life; an unopposed lane deals its full power. Combos land after.
// Returns per-lane results for animation, and settles win/loss on the game.
export function resolveClash(game) {
  const d = game.duel;
  const combos = playerCombos(game);
  const comboBonus = combos.reduce((s, c) => s + c.bonus, 0);
  const results = [];
  let damageToRival = 0, damageToPlayer = 0;
  for (let lane = 0; lane < 3; lane++) {
    const mine = lanePower(game, 'player', lane).total;
    const theirs = lanePower(game, 'rival', lane).total;
    const diff = mine - theirs;
    if (diff > 0) damageToRival += diff;
    if (diff < 0) damageToPlayer += -diff;
    results.push({ lane, mine, theirs, diff });
  }
  if (comboBonus > 0 && damageToRival >= 0) damageToRival += comboBonus;
  if (combos.some((c) => c.id === 'run')) {
    game.playerLife = Math.min(game.playerMaxLife, game.playerLife + 2);
  }
  d.rivalLife -= damageToRival;
  game.playerLife -= damageToPlayer;
  game.totalDamage += damageToRival;
  game.roundsPlayed += 1;
  game.score += damageToRival * 10 + comboBonus * 15 + (damageToPlayer === 0 ? 25 : 0);
  game.bestCombo = Math.max(game.bestCombo, comboBonus);
  d.lastPlayerSuits = [...new Set(d.playerLanes.flat().map((c) => c.suit))];
  d.clashLog = results;
  // Everything committed is spent; hands refill next round.
  for (const lane of d.playerLanes) d.playerDiscard.push(...lane);
  for (const lane of d.intent.lanes) d.rivalDiscard.push(...lane);
  return { results, damageToRival, damageToPlayer, combos };
}

export function duelOutcome(game) {
  if (game.playerLife <= 0) return 'defeat';
  if (game.duel.rivalLife <= 0) return 'victory';
  return null;
}

// After a won duel: bank the score, heal a little, and (unless that was the
// King) offer the draft. Returns 'draft' | 'victory'.
export function settleDuelWin(game) {
  game.duelsWon += 1;
  game.score += 250 + Math.max(0, game.playerLife) * 5;
  if (game.relics.includes('relic-heal')) {
    game.playerLife = Math.min(game.playerMaxLife, game.playerLife + 3);
  }
  if (game.duelIndex >= 4) { game.screen = 'victory'; return 'victory'; }
  game.screen = 'draft';
  return 'draft';
}

export function applyDraftPick(game, card) {
  if (card.kind === 'relic') {
    game.relics.push(card.effect);
    if (card.effect === 'relic-life') {
      game.playerMaxLife += 6;
      game.playerLife += 6;
    }
  } else {
    game.deckIds.push(card.id);
  }
  game.playerLife = Math.min(game.playerMaxLife, game.playerLife + 4); // camp rest
  game.duelIndex += 1;
  startDuel(game);
}
