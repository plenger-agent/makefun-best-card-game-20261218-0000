// rival-minds.js — six readable rival personalities. A rival's whole
// plan is laid face-up as INTENT before you play, so its mind is a
// puzzle you can read and counter, never a hidden dice roll:
//   piler      stacks one lane and dares you to match it
//   pairhunter matches suits in a lane for the PAIR bonus
//   counter    answers the suit you leaned on last round
//   spreader   threatens every lane at once
//   telegraph  saves one enormous play for a single lane
//   best       simply plays the strongest affordable answer

import { cardById, suitBeats } from "./deck-of-the-deep.js";

function laneScore(card, lane, state, mind) {
  let score = card.power * 2 - card.cost;
  if (card.suit === ["coral", "abyss", "kelp"][lane]) score += 2; // home lane
  const yourSuits = state.placed[lane].map((id) => cardById(id).suit);
  if (yourSuits.some((s) => suitBeats(card.suit, s))) score += 3;
  if (mind === "counter" && state.lastPlayerSuit && suitBeats(card.suit, state.lastPlayerSuit)) score += 4;
  if (mind === "pairhunter") {
    const mates = state.intent[lane].filter((id) => cardById(id).suit === card.suit).length;
    score += mates * 4;
  }
  if (mind === "spreader") score -= state.intent[lane].length * 5;
  if (mind === "piler") score += lane === state.pileLane ? 6 : -3;
  if (mind === "telegraph") score += lane === state.pileLane ? card.power : -card.power;
  return score;
}

// Lay the rival's intent for this round: spend its energy budget from
// its face-up hand, best-scoring affordable card first, until the
// budget or the hand runs out. What remains stays face-up in its hand.
export function layRivalIntent(state, rng) {
  const mind = state.rival.mind;
  state.pileLane = Math.floor(rng() * 3);
  state.intent = [[], [], []];
  let budget = Math.min(3 + state.round + state.rival.energy, 9);
  const hand = [...state.rivalHand];
  let guard = 0;
  while (budget > 0 && hand.length && guard++ < 24) {
    let best = null;
    for (const id of hand) {
      const card = cardById(id);
      if (card.kind !== "unit" || card.cost > budget) continue;
      for (let lane = 0; lane < 3; lane++) {
        if (state.intent[lane].length >= 3) continue;
        const score = laneScore(card, lane, state, mind) + rng() * 1.5;
        if (!best || score > best.score) best = { id, lane, score, cost: card.cost };
      }
    }
    if (!best) break;
    state.intent[best.lane].push(best.id);
    hand.splice(hand.indexOf(best.id), 1);
    budget -= best.cost;
    if (mind === "telegraph" && state.intent[state.pileLane].length >= 1 && rng() < 0.55) break;
  }
  state.rivalHand = hand;
  return state.intent;
}

// The one-line warning the banner prints: the scariest lane, its total,
// and the suit that counters the intent standing there.
export function biggestThreat(state, laneTotals) {
  let lane = 0;
  for (let i = 1; i < 3; i++) if (laneTotals[i].rival > laneTotals[lane].rival) lane = i;
  const suits = state.intent[lane].map((id) => cardById(id).suit);
  const dominant = suits.sort((a, b) =>
    suits.filter((s) => s === b).length - suits.filter((s) => s === a).length)[0] || "coral";
  const counter = { coral: "abyss", kelp: "coral", abyss: "kelp", pearl: "pearl" }[dominant];
  return { lane, total: laneTotals[lane].rival, dominant, counter };
}
