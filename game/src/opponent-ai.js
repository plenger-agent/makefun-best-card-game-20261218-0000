// opponent-ai.js — how a rival plans a round. The plan is the INTENT: it is
// laid face-up on the table before you move, so every rival choice is
// readable and counterable. Personalities differ in what they value:
// the imp piles into one lane, the Tidewarden hunts pairs, the Auditor
// answers the suit you leaned on last round, the Matron spreads and
// shields, and the King telegraphs one enormous play.

import { LANES, suitAdvantage } from './cards.js';

// Score putting `card` into `lane` given what is already planned there.
function placementValue(duel, card, lane, planned) {
  let value = card.power * 2 - card.cost;
  if (LANES[lane].suit === card.suit) value += 3;                    // home lane
  const mates = planned[lane].filter((c) => c.suit === card.suit).length;
  value += mates * (duel.rival.personality === 'combo' ? 6 : 3);    // pair hunting
  if (duel.rival.personality === 'aggressive') {
    value += planned[lane].length * 4;                               // pile in
    if (lane === 1) value += 2;                                      // centre first
  }
  if (duel.rival.personality === 'defensive') {
    value -= planned[lane].length * 3;                               // spread out
  }
  if (duel.rival.personality === 'counter' && duel.lastPlayerSuits) {
    // Answer last round's favourite suit with its natural predator.
    for (const suit of duel.lastPlayerSuits) value += suitAdvantage(card.suit, suit) * 2;
  }
  if (duel.rival.personality === 'boss' && card.power >= 7) value += 8; // telegraph the hammer
  return value;
}

// Plan the rival's whole round: choose affordable cards from their hand and
// a lane for each. Returns { lanes: [[card...] x3], spent } and removes the
// planned cards from the rival hand (they are committed, face-up).
export function planRivalIntent(duel) {
  const planned = [[], [], []];
  let energy = duel.rivalEnergy;
  const hand = duel.rivalHand;
  // Bosses and aggressors lead with their biggest card; everyone else
  // plays efficiently, cheapest value first.
  const order = [...hand].sort((a, b) =>
    (duel.rival.personality === 'boss' || duel.rival.personality === 'aggressive')
      ? b.power - a.power
      : (b.power / Math.max(1, b.cost)) - (a.power / Math.max(1, a.cost)));
  for (const card of order) {
    if (card.kind !== 'unit' || card.cost > energy) continue;
    let bestLane = 0, bestValue = -Infinity;
    for (let lane = 0; lane < 3; lane++) {
      const v = placementValue(duel, card, lane, planned);
      if (v > bestValue) { bestValue = v; bestLane = lane; }
    }
    planned[bestLane].push(card);
    energy -= card.cost;
    hand.splice(hand.indexOf(card), 1);
    if (energy <= 0) break;
  }
  return { lanes: planned, spent: duel.rivalEnergy - energy };
}

// A one-line read of the intent, shown on the table so the counter-play is
// obvious at a glance: which lane is the threat, and what suit leads it.
export function describeIntent(intent) {
  const totals = intent.lanes.map((cards) => cards.reduce((s, c) => s + c.power, 0));
  const threat = totals.indexOf(Math.max(...totals));
  if (totals[threat] === 0) return 'The rival hesitates — no intent this round.';
  const lead = intent.lanes[threat][0];
  return `Intent: ${LANES[threat].name} threatens ${totals[threat]} — led by ${lead.name}.`;
}
