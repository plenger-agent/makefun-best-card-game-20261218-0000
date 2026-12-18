// rival-ai.js — every captain lays their whole plan face-up as INTENT.
// Temperaments differ so each rival can be read and countered differently:
// the piler stacks one lane, the pair-hunter matches suits, the counter
// answers your favourite suit, the spreader goes wide, the telegraph saves
// one enormous play, and Admiral Glory simply plays the best answer.
import { CARD_BY_ID, SUITS, counterSuitFor } from './deck.js';

function affordableCards(duel, budget) {
  return duel.rivalHand
    .map((id) => CARD_BY_ID.get(id))
    .filter((card) => !card.trick && card.cost <= budget)
    .sort((a, b) => b.power / b.cost - a.power / a.cost);
}

function commitIntent(duel, card, lane) {
  duel.rivalHand = duel.rivalHand.filter((id) => id !== card.id);
  lane.intent.push(card.id);
}

export function planRivalIntent(duel) {
  const temper = duel.captain.temper;
  let budget = Math.min(8, 2 + duel.round) + Math.floor(duel.strength / 3);
  const lanes = duel.lanes;
  const laneOrder = [...lanes].sort(() => duel.rng() - 0.5);

  const pickLane = (card, step) => {
    if (temper === 'piler') return laneOrder[0];
    if (temper === 'spreader') return laneOrder[step % laneOrder.length];
    if (temper === 'pair-hunter') {
      const match = lanes.find((lane) =>
        lane.intent.some((id) => CARD_BY_ID.get(id).suit === card.suit));
      return match ?? laneOrder[step % laneOrder.length];
    }
    // Counter / adaptive / telegraph prefer the lane where the suit is home,
    // or where it beats what the player showed last round.
    const home = lanes.find((lane) => lane.homeSuit === card.suit);
    return home ?? laneOrder[step % laneOrder.length];
  };

  let step = 0;
  let guard = 0;
  while (budget > 0 && guard < 12) {
    guard += 1;
    let pool = affordableCards(duel, budget);
    if (pool.length === 0) break;
    if (temper === 'counter' && duel.lastSuitPlayed) {
      const counter = counterSuitFor(duel.lastSuitPlayed);
      const counters = pool.filter((card) => card.suit === counter);
      if (counters.length > 0) pool = counters;
    }
    if (temper === 'telegraph' && duel.round % 3 === 0) {
      pool = [...pool].sort((a, b) => b.power - a.power);
    }
    if (temper === 'pair-hunter') {
      const suited = pool.filter((card) => card.suit === duel.captain.suit);
      if (suited.length > 0) pool = suited;
    }
    const card = temper === 'adaptive' && step === 0
      ? [...pool].sort((a, b) => b.power - a.power)[0]
      : pool[0];
    commitIntent(duel, card, pickLane(card, step));
    budget -= card.cost;
    step += 1;
    if (temper === 'telegraph' && duel.round % 3 === 0 && step >= 1) break;
  }
  return duel.lanes.map((lane) => ({ lane: lane.key, intent: [...lane.intent] }));
}

export function rivalPlanSummary(duel) {
  const parts = duel.lanes
    .filter((lane) => lane.intent.length > 0)
    .map((lane) => `${lane.name} ${lane.intent.reduce((sum, id) => sum + CARD_BY_ID.get(id).power, 0)}`);
  return parts.length > 0 ? parts.join(' · ') : 'The rival is holding back…';
}

export function captainHint(captain) {
  return `${captain.name} favours ${SUITS[captain.suit].label}. ${captain.blurb}`;
}
