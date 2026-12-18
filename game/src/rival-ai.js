// rival-ai.js — how each captain lays the face-up intent.
// The plan is always visible; the temperament is what you learn to counter.
import { LANES, counterOf, randomCrew } from "./deck.js";

// Budget grows with the round so late clashes swing hard.
function intentBudget(state) {
  let budget = 4 + state.round * 2 + state.strength;
  if (state.captain.style === "telegraph") {
    budget = state.round % 3 === 0 ? budget + 6 : Math.max(3, budget - 4);
  }
  if (state.twist?.intentBonus) budget += state.twist.intentBonus;
  return budget;
}

function drawIntentHand(state, budget) {
  const hand = [];
  let spent = 0;
  while (spent < budget && hand.length < 6) {
    const card = randomCrew(state.rng);
    if (state.captain.style === "counter" && state.favouriteSuit && state.rng() < 0.65) {
      card.suit = counterOf(state.favouriteSuit);
    }
    hand.push(card);
    spent += card.cost + 1;
  }
  return hand;
}

function laneFor(state, card, placed) {
  const style = state.captain.style;
  const counts = state.lanes.map((l) => l.theirs.length);
  if (style === "piler" || style === "telegraph") {
    return placed.mainLane;
  }
  if (style === "pair") {
    const match = state.lanes.findIndex((l) => l.theirs.some((c) => c.suit === card.suit));
    if (match >= 0) return match;
    return counts.indexOf(Math.min(...counts));
  }
  if (style === "spread") {
    return counts.indexOf(Math.min(...counts));
  }
  if (style === "admiral") {
    // Home lane when possible, else the currently weakest intent lane.
    const home = LANES.findIndex((l) => l.home === card.suit);
    if (home >= 0 && counts[home] < 3) return home;
    return counts.indexOf(Math.min(...counts));
  }
  // counter: press wherever the player's favourite suit would suffer most —
  // simply the home lane of the counter suit, else spread.
  const home = LANES.findIndex((l) => l.home === card.suit);
  return home >= 0 ? home : counts.indexOf(Math.min(...counts));
}

export function planIntent(state) {
  const budget = intentBudget(state);
  const hand = drawIntentHand(state, budget);
  const placed = { mainLane: Math.floor(state.rng() * 3) };
  for (const card of hand) {
    state.lanes[laneFor(state, card, placed)].theirs.push(card);
  }
}
