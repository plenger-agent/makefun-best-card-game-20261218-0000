// campaign-map.js — the twelve-island voyage, draft picks and puzzle duels.
// Progress lives in memory for the session; every island is a real duel
// against one of the six captains at rising strength.
import { ALL_CARDS, CAPTAINS, TRICK_CARDS, makeRng, shuffled } from './deck.js';

export const ISLANDS = [
  { name: 'Gullrock', icon: '🪨', captain: 0, strength: 1 },
  { name: 'Petal Cay', icon: '🌸', captain: 1, strength: 1 },
  { name: 'Noon Shoals', icon: '☀', captain: 2, strength: 2 },
  { name: 'Misthaven', icon: '🌫', captain: 3, strength: 2 },
  { name: 'Kite Reef', icon: '🪁', captain: 0, strength: 3 },
  { name: 'Orchid Steps', icon: '🌺', captain: 1, strength: 3 },
  { name: 'Brass Atoll', icon: '⚓', captain: 2, strength: 4 },
  { name: 'Undertow Deep', icon: '🌊', captain: 3, strength: 4 },
  { name: 'Cyclone Crown', icon: '🌀', captain: 4, strength: 5 },
  { name: 'Golden Narrows', icon: '✦', captain: 5, strength: 5 },
  { name: 'Storm Bastion', icon: '⛈', captain: 4, strength: 6 },
  { name: 'Glory Harbour', icon: '★', captain: 5, strength: 7 },
];

export function islandCaptain(island) {
  return CAPTAINS[island.captain];
}

export function createCampaign() {
  return { cleared: 0, deckBonus: [], lifeCarry: 20, wins: 0, totalScore: 0 };
}

export function islandState(campaign, index) {
  if (index < campaign.cleared) return 'cleared';
  if (index === campaign.cleared) return 'next';
  return 'locked';
}

// Draft: three face-up offers, keep one. Strong cards appear as you climb.
export function draftOffers(seed, tier = 1) {
  const rng = makeRng(seed * 7919 + tier * 131);
  const pool = ALL_CARDS.filter((card) => card.cost >= 2 && card.cost <= 4 + tier);
  const picks = shuffled(pool.map((card) => card.id), rng).slice(0, 2);
  const trick = TRICK_CARDS[Math.floor(rng() * TRICK_CARDS.length)];
  return shuffled([...picks, trick.id], rng);
}

// Puzzles are seeded challenge duels with a twist printed up front.
export const PUZZLES = [
  { id: 'puzzle-pile', name: 'Break the Pile', captain: 0, strength: 3, seed: 101,
    twist: 'Pip stacks one lane sky-high. Out-stack him or blast his captain.' },
  { id: 'puzzle-pairs', name: 'Pair Breaker', captain: 1, strength: 4, seed: 202,
    twist: 'Marisol’s pairs snowball. Win two lanes every round.' },
  { id: 'puzzle-wheel', name: 'Ride the Wheel', captain: 2, strength: 4, seed: 303,
    twist: 'Brannock counters your favourite suit. Rotate suits every round.' },
  { id: 'puzzle-glory', name: 'Glory or Bust', captain: 5, strength: 6, seed: 404,
    twist: 'Admiral Glory at full strength. The harbour’s hardest duel.' },
];

export function puzzleCaptain(puzzle) {
  return CAPTAINS[puzzle.captain];
}
