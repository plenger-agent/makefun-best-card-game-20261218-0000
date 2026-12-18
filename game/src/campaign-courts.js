// campaign-courts.js — the eight courts of the deep, the relic vault,
// and the puzzle duels. Win a court, draft 1 of 3 cards (or a relic),
// heal a little, and sink to the next court. Life, deck and relics
// carry over: a roguelike run down to the Hadopelagic King.

export const COURTS = [
  { id: "imp", name: "TANGLEWOOD IMP", epithet: "The Piler — stacks one lane, dares you to match it", suit: "kelp", motif: "imp", life: 16, mind: "piler", energy: 0 },
  { id: "warden", name: "LAGOON WARDEN", epithet: "The Pair-Hunter — matches suits for the pair bonus", suit: "coral", motif: "warden", life: 18, mind: "pairhunter", energy: 0 },
  { id: "auditor", name: "THE PEARL AUDITOR", epithet: "The Counter — answers the suit you leaned on", suit: "pearl", motif: "auditor", life: 20, mind: "counter", energy: 1 },
  { id: "matron", name: "KELP MATRON", epithet: "The Spreader — threatens every lane at once", suit: "kelp", motif: "matron", life: 20, mind: "spreader", energy: 1 },
  { id: "duchess", name: "VIPERFISH DUCHESS", epithet: "The Telegraph — saves one enormous play", suit: "abyss", motif: "duchess", life: 22, mind: "telegraph", energy: 1 },
  { id: "mother", name: "MOTHER OF PEARLS", epithet: "The Vault — pearl trumps, premium prices", suit: "pearl", motif: "mother", life: 22, mind: "counter", energy: 2 },
  { id: "leviathan", name: "ANTLER LEVIATHAN", epithet: "The Reef Walking — piles, then pairs", suit: "coral", motif: "leviathan", life: 24, mind: "pairhunter", energy: 2 },
  { id: "king", name: "THE HADOPELAGIC KING", epithet: "The Best Answer — plays the strongest reply every round", suit: "abyss", motif: "king", life: 26, mind: "best", energy: 2 },
];

export const RELICS = [
  { id: "bellows", name: "Bellows Heart", rule: "+1 energy every round", glyph: "R" },
  { id: "pair", name: "Twin Pearl Clasp", rule: "PAIR bonus +4 instead of +2", glyph: "R" },
  { id: "run", name: "Current Compass", rule: "RUN heals 4 instead of 2", glyph: "R" },
  { id: "shield", name: "Nacre Aegis", rule: "Take 1 less damage each clash", glyph: "R" },
  { id: "draw", name: "Plankton Lantern", rule: "Draw an extra card each round", glyph: "R" },
  { id: "gold", name: "Sunken Crown", rule: "Pearl cards cost 1 less", glyph: "R" },
];

export function relicById(id) {
  return RELICS.find((r) => r.id === id);
}

// Puzzle duels: seeded challenge tables with the twist printed up front.
// Win the duel with the given life and hand — every intent is face-up,
// so a puzzle is a pure read: find the counter, the combo, the clash.
export const PUZZLES = [
  { id: "p1", name: "Puzzle I — The Red Shallows", twist: "Coral intent floods the Shallows. Abyss drowns Coral: answer with the eye.", court: 1, playerLife: 12, seed: 11 },
  { id: "p2", name: "Puzzle II — Pair or Perish", twist: "Two kelp in the Garden beg for a PAIR. Match the suit, take the bonus.", court: 3, playerLife: 12, seed: 23 },
  { id: "p3", name: "Puzzle III — The Auditor's Sum", twist: "Pearl trumps everything — but costs a fortune. Win the cheap lanes.", court: 2, playerLife: 14, seed: 37 },
  { id: "p4", name: "Puzzle IV — One Enormous Play", twist: "The Duchess telegraphs a monster. Shield, sweep, or concede the lane.", court: 4, playerLife: 14, seed: 41 },
  { id: "p5", name: "Puzzle V — The King's Desk", twist: "The Best Answer plays last and best. Bait the counter, then combo.", court: 7, playerLife: 16, seed: 53 },
];

export const MODES = [
  { id: "duel", label: "DUEL", note: "one court, one table" },
  { id: "campaign", label: "CAMPAIGN", note: "8 courts, draft as you sink" },
  { id: "draft", label: "DRAFT", note: "pick 1 of 3, three times" },
  { id: "puzzles", label: "PUZZLES", note: "seeded twists, printed up front" },
];
