// duel-rules.js — the pure rules of a Gale & Glory duel: rounds, energy,
// lane power with home-suit and wheel bonuses, combos, tricks and the clash.
// No DOM in here; render-board.js draws whatever this state says.
import { CARD_BY_ID, LANES, SUITS, makeRng, shuffled, starterDeckIds, rivalDeckIds, suitBeats } from './deck.js';
import { planRivalIntent } from './rival-ai.js';

export const PLAYER_MAX_LIFE = 20;
export const HAND_SIZE = 5;

export function createDuel({ captain, seed = 1, mode = 'duel', strength = 1, playerDeckIds = null, playerLife = PLAYER_MAX_LIFE }) {
  const rng = makeRng(seed);
  const duel = {
    mode,
    captain,
    strength,
    rng,
    round: 0,
    phase: 'planning', // planning | clashing | finished
    playerLife,
    rivalLife: captain.life,
    playerMaxLife: PLAYER_MAX_LIFE,
    rivalMaxLife: captain.life,
    energy: 0,
    energyCap: 0,
    playerDeck: shuffled(playerDeckIds ?? starterDeckIds(), rng),
    rivalDeck: shuffled(rivalDeckIds(captain, strength), rng),
    playerHand: [],
    rivalHand: [],
    lanes: LANES.map((lane) => ({ ...lane, yours: [], intent: [] })),
    shieldLane: null,
    lastSuitPlayed: null,
    score: 0,
    combosLanded: 0,
    damageDealt: 0,
    log: [],
    winner: null,
  };
  drawCards(duel, 'player', HAND_SIZE);
  drawCards(duel, 'rival', HAND_SIZE);
  beginRound(duel);
  return duel;
}

export function drawCards(duel, side, count) {
  const deck = side === 'player' ? duel.playerDeck : duel.rivalDeck;
  const hand = side === 'player' ? duel.playerHand : duel.rivalHand;
  for (let i = 0; i < count; i += 1) {
    if (deck.length === 0) break;
    if (hand.length >= 7) break;
    hand.push(deck.pop());
  }
}

export function beginRound(duel) {
  duel.round += 1;
  duel.energyCap = Math.min(8, 2 + duel.round);
  duel.energy = duel.energyCap;
  duel.shieldLane = null;
  for (const lane of duel.lanes) { lane.yours = []; lane.intent = []; }
  planRivalIntent(duel);
  duel.phase = 'planning';
}

export function cardOf(id) { return CARD_BY_ID.get(id); }

// Lane power, printed honestly: base + home suit + wheel advantage.
export function lanePower(duel, lane, side) {
  const mine = side === 'yours' ? lane.yours : lane.intent;
  const theirs = side === 'yours' ? lane.intent : lane.yours;
  let total = 0;
  const parts = [];
  for (const id of mine) {
    const card = cardOf(id);
    let value = card.power;
    if (card.suit === lane.homeSuit) { value += 1; parts.push(`${card.name} home +1`); }
    if (theirs.some((otherId) => suitBeats(card.suit, cardOf(otherId).suit))) {
      value += 2; parts.push(`${SUITS[card.suit].label} beats rival +2`);
    }
    total += value;
  }
  if (side === 'yours' && duel.shieldLane === lane.key) { total += 4; parts.push('Bulwark +4'); }
  return { total, parts };
}

// Combos reward shape, not just size: PAIR, RUN and the HARBOUR FLUSH.
export function activeCombos(duel) {
  const combos = [];
  const placed = duel.lanes.flatMap((lane) => lane.yours.map((id) => ({ lane, card: cardOf(id) })));
  for (const lane of duel.lanes) {
    const suits = lane.yours.map((id) => cardOf(id).suit);
    const pairSuit = suits.find((suit, i) => suits.indexOf(suit) !== i);
    if (pairSuit) combos.push({ name: `PAIR · ${lane.name.split(' ')[1]}`, bonus: 2, laneKey: lane.key });
  }
  const powers = [...new Set(placed.map(({ card }) => card.power))].sort((a, b) => a - b);
  for (let i = 0; i + 2 < powers.length; i += 1) {
    if (powers[i + 1] === powers[i] + 1 && powers[i + 2] === powers[i] + 2) {
      combos.push({ name: `RUN ${powers[i]}-${powers[i + 1]}-${powers[i + 2]}`, bonus: 3, heals: 2, laneKey: null });
      break;
    }
  }
  const laneSuits = duel.lanes.map((lane) => lane.yours.map((id) => cardOf(id).suit));
  const flushSuit = laneSuits[0].find((suit) => laneSuits.every((suits) => suits.includes(suit)));
  if (flushSuit) combos.push({ name: `HARBOUR FLUSH · ${SUITS[flushSuit].label}`, bonus: 4, laneKey: null });
  return combos;
}

export function comboBonusForLane(duel, lane) {
  return activeCombos(duel)
    .filter((combo) => combo.laneKey === lane.key || combo.laneKey === null)
    .reduce((sum, combo) => sum + (combo.laneKey === lane.key ? combo.bonus : 0), 0);
}

export function playCardToLane(duel, handIndex, laneKey) {
  if (duel.phase !== 'planning') return { ok: false, reason: 'The clash is already rolling.' };
  const id = duel.playerHand[handIndex];
  if (!id) return { ok: false, reason: 'No card there.' };
  const card = cardOf(id);
  if (card.cost > duel.energy) return { ok: false, reason: `Needs ${card.cost} energy — you have ${duel.energy}.` };
  duel.energy -= card.cost;
  duel.playerHand.splice(handIndex, 1);
  duel.lastSuitPlayed = card.suit;
  if (card.trick) {
    const message = resolveTrick(duel, card);
    return { ok: true, trick: true, message };
  }
  const lane = duel.lanes.find((entry) => entry.key === laneKey);
  lane.yours.push(id);
  return { ok: true, trick: false, message: `${card.name} sails to ${lane.name}.` };
}

function resolveTrick(duel, card) {
  if (card.trick === 'burn') {
    let best = null;
    for (const lane of duel.lanes) {
      for (const id of lane.intent) {
        if (!best || cardOf(id).power > cardOf(best.id).power) best = { lane, id };
      }
    }
    if (!best) return 'The squall finds nothing to blow away.';
    best.lane.intent = best.lane.intent.filter((id) => id !== best.id);
    duel.score += 40;
    return `Squall! ${cardOf(best.id).name} is blown off the table.`;
  }
  if (card.trick === 'shield') {
    const weakest = [...duel.lanes].sort((a, b) =>
      lanePower(duel, a, 'yours').total - lanePower(duel, b, 'yours').total)[0];
    duel.shieldLane = weakest.key;
    return `Bulwark raised on ${weakest.name}: +4 this clash.`;
  }
  if (card.trick === 'heal') {
    duel.playerLife = Math.min(duel.playerMaxLife, duel.playerLife + 4);
    drawCards(duel, 'player', 1);
    return 'Feast! +4 life and a fresh card.';
  }
  if (card.trick === 'blast') {
    duel.rivalLife -= 3;
    duel.damageDealt += 3;
    duel.score += 60;
    checkForWinner(duel);
    return 'Broadside! 3 damage straight to the rival captain.';
  }
  return '';
}

// Undo refunds the last crew card you placed this round.
export function undoLastPlacement(duel) {
  for (let i = duel.lanes.length - 1; i >= 0; i -= 1) {
    const lane = duel.lanes[i];
    if (lane.yours.length > 0) {
      const id = lane.yours.pop();
      duel.energy += cardOf(id).cost;
      duel.playerHand.push(id);
      return { ok: true, message: `${cardOf(id).name} sails back to your hand.` };
    }
  }
  return { ok: false, reason: 'Nothing placed yet this round.' };
}

// The clash: every lane compares totals; the loser’s captain eats the gap.
export function resolveClash(duel) {
  const combos = activeCombos(duel);
  const globalBonus = combos.filter((combo) => combo.laneKey === null)
    .reduce((sum, combo) => sum + combo.bonus, 0);
  const results = duel.lanes.map((lane) => {
    const yours = lanePower(duel, lane, 'yours').total + comboBonusForLane(duel, lane)
      + (lane.yours.length > 0 ? Math.floor(globalBonus / 3) : 0);
    const theirs = lanePower(duel, lane, 'intent').total;
    return { laneKey: lane.key, laneName: lane.name, yours, theirs, diff: yours - theirs };
  });
  let dealt = 0;
  let taken = 0;
  for (const result of results) {
    if (result.diff > 0) dealt += result.diff;
    if (result.diff < 0) taken += -result.diff;
  }
  const runCombo = combos.find((combo) => combo.heals);
  if (runCombo) duel.playerLife = Math.min(duel.playerMaxLife, duel.playerLife + runCombo.heals);
  duel.rivalLife -= dealt;
  duel.playerLife -= taken;
  duel.damageDealt += dealt;
  duel.combosLanded += combos.length;
  duel.score += dealt * 25 + combos.length * 50 + (taken === 0 ? 30 : 0);
  duel.log.push({ round: duel.round, results, dealt, taken, combos: combos.map((c) => c.name) });
  checkForWinner(duel);
  return { results, dealt, taken, combos };
}

function checkForWinner(duel) {
  if (duel.rivalLife <= 0 && duel.playerLife > 0) duel.winner = 'player';
  else if (duel.playerLife <= 0) duel.winner = 'rival';
  if (duel.winner) {
    duel.phase = 'finished';
    if (duel.winner === 'player') duel.score += 300 + Math.max(0, duel.playerLife) * 20;
  }
}

export function advanceAfterClash(duel) {
  if (duel.phase === 'finished') return false;
  drawCards(duel, 'player', Math.max(0, HAND_SIZE - duel.playerHand.length));
  drawCards(duel, 'rival', Math.max(0, HAND_SIZE - duel.rivalHand.length));
  if (duel.playerHand.length === 0 && duel.playerDeck.length === 0) {
    duel.winner = duel.playerLife >= duel.rivalLife ? 'player' : 'rival';
    duel.phase = 'finished';
    return false;
  }
  beginRound(duel);
  return true;
}

// The giant banner sentence: name the scariest lane so the counter is obvious.
export function biggestThreat(duel) {
  let worst = null;
  for (const lane of duel.lanes) {
    const power = lanePower(duel, lane, 'intent').total;
    const lead = lane.intent.map(cardOf).sort((a, b) => b.power - a.power)[0];
    if (lead && (!worst || power > worst.power)) worst = { lane, power, lead };
  }
  return worst;
}
