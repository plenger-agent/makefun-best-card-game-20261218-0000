// campaign-map.js — twelve islands, draft offers and puzzle duels.
// Modes beyond the single duel, all seeded so a run can be replayed.
import { CAPTAINS, crewPool } from "./deck.js";
import { mulberry, shuffle } from "./duel-rules.js";

export const ISLANDS = [
  "Pella's Anchorage", "Bram's Pair Reef", "Sef's Mirror Cay", "Wren's Wide Shoals",
  "Odo's Quiet Atoll", "Glory's Outer Bell", "Lantern Shoal", "Thorn Harbour",
  "Cyclone Steps", "Pearl Deep", "The Sunken Mast", "Admiral's Crown Isle",
].map((name, i) => ({
  name,
  captain: CAPTAINS[i % CAPTAINS.length],
  strength: Math.floor(i / 2),
  seed: 1000 + i * 137,
}));

export function draftOffers(seed, count = 3) {
  const rng = mulberry(seed);
  return shuffle(crewPool(), rng).slice(0, count);
}

export const PUZZLES = [
  {
    name: "One Lane to Rule the Reef",
    twist: { intentBonus: 3 },
    captain: CAPTAINS[0], playerLife: 14, seed: 4242,
    brief: "Pella piles everything into ONE lane with +3 intent. Concede nothing: counter that lane or blow her biggest card away.",
  },
  {
    name: "The Quiet Third Round",
    twist: {},
    captain: CAPTAINS[4], playerLife: 16, seed: 777,
    brief: "Odo whispers for two rounds, then shouts. Bank energy-efficient answers and keep a trick for round 3.",
  },
  {
    name: "Wide Water",
    twist: { intentBonus: 2 },
    captain: CAPTAINS[3], playerLife: 18, seed: 31337,
    brief: "Wren spreads across all three lanes. Win two lanes big, lose one small — and chase the HARBOUR FLUSH.",
  },
  {
    name: "Admiral's Exam",
    twist: { intentBonus: 2 },
    captain: CAPTAINS[5], playerLife: 20, seed: 9001,
    brief: "Admiral Glory with a stronger intent. Every suit in your hand must earn its energy.",
  },
];
