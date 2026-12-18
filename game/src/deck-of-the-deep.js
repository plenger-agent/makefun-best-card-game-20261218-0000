// deck-of-the-deep.js — the forty original cards of the Abyssal Court.
//
// Four suits, told apart by colour AND shape, never by text alone:
//   CORAL  (branch, rose)   chokes KELP
//   KELP   (leaf, green)    drinks the ABYSS
//   ABYSS  (eye, violet)    drowns CORAL
//   PEARL  (orb, gold)      trumps every suit, at a premium price
// A beating suit hits +2 in its lane. Every card also has a home lane
// where it stands +1 taller. Tricks fire the moment they are played.

export const SUITS = {
  coral: { label: "CORAL", shape: "branch", beats: "kelp", verb: "chokes", home: 0 },
  kelp: { label: "KELP", shape: "leaf", beats: "abyss", verb: "drinks", home: 2 },
  abyss: { label: "ABYSS", shape: "eye", beats: "coral", verb: "drowns", home: 1 },
  pearl: { label: "PEARL", shape: "orb", beats: "all", verb: "trumps", home: -1 },
};

export const LANES = [
  { name: "THE SHALLOWS", suit: "coral", key: "Q", note: "Coral +1 here" },
  { name: "THE TRENCH", suit: "abyss", key: "W", note: "Abyss +1 here" },
  { name: "THE GARDEN", suit: "kelp", key: "E", note: "Kelp +1 here" },
];

// [name, suit, cost, power, motif, flavour-or-rule]
const RAW_CARDS = [
  ["Reef Herald", "coral", 2, 3, "herald", "Announces the tide in red."],
  ["Staghorn Knight", "coral", 3, 5, "knight", "Armour grown, never forged."],
  ["Polyps' Choir", "coral", 1, 2, "choir", "Ten thousand mouths, one note."],
  ["Crown Anemone", "coral", 2, 4, "crown", "Stings first, apologises never."],
  ["Brain Coral Sage", "coral", 4, 6, "sage", "Remembers every wreck."],
  ["Fan Dancer", "coral", 1, 2, "fan", "The current does the dancing."],
  ["Fire Coral Duelist", "coral", 3, 5, "duelist", "Fences with a burning branch."],
  ["Lagoon Warden", "coral", 2, 3, "warden", "Keeps the shallows honest."],
  ["Antler Leviathan", "coral", 5, 8, "leviathan", "The reef, walking."],
  ["Sponge Confessor", "coral", 1, 1, "sponge", "Absorbs every sin told to it."],

  ["Kelp Matron", "kelp", 3, 5, "matron", "Prunes champions like roses."],
  ["Sargasso Drifter", "kelp", 2, 3, "drifter", "Arrives wherever the weed goes."],
  ["Frond Archer", "kelp", 2, 4, "archer", "Looses seeds, not arrows."],
  ["Photosynth Saint", "kelp", 4, 6, "saint", "Prays upward, toward the light."],
  ["Tanglewood Imp", "kelp", 1, 2, "imp", "Small. Loud. Entangling."],
  ["Garden Oracle", "kelp", 3, 4, "oracle", "Reads fortunes in green water."],
  ["Bladderwrack Bard", "kelp", 1, 2, "bard", "Sings the buoyancy blues."],
  ["Rootbound Titan", "kelp", 5, 8, "titan", "Older than the coastline."],
  ["Seedling Scout", "kelp", 1, 1, "scout", "Knows every gap in the hedge."],
  ["Harvest Witch", "kelp", 3, 5, "witch", "Reaps what the current sowed."],

  ["Trench Eye", "abyss", 3, 5, "eye", "It saw you first."],
  ["Angler Confessor", "abyss", 2, 3, "angler", "Follow the little light."],
  ["Pressure Saint", "abyss", 4, 6, "pressure", "Bends, and does not break."],
  ["Black Smoker", "abyss", 2, 4, "smoker", "Breathes the earth's fire."],
  ["Viperfish Duchess", "abyss", 3, 5, "duchess", "Teeth like a closing gate."],
  ["Drowned Choir", "abyss", 2, 3, "drowned", "Still singing, several fathoms down."],
  ["Midnight Squid", "abyss", 1, 2, "squid", "Ink first, questions later."],
  ["The Undertow Nun", "abyss", 2, 3, "nun", "Prays downward."],
  ["Hadopelagic King", "abyss", 6, 9, "king", "All debts end at his desk."],
  ["Lantern Shark", "abyss", 3, 4, "shark", "A glow, then a decision."],

  ["Mother of Pearls", "pearl", 5, 7, "mother", "Every pearl remembers its oyster."],
  ["Gilt Oyster", "pearl", 3, 4, "oyster", "A vault that breathes."],
  ["Nacre Seraph", "pearl", 4, 6, "seraph", "Six wings, one key."],
  ["Coin Golem of the Deep", "pearl", 3, 4, "golem", "Every coin remembers its owner."],
  ["The Pearl Auditor", "pearl", 4, 5, "auditor", "Finds the error. Always."],
  ["Moon Jelly Empress", "pearl", 4, 6, "jelly", "Rules by drifting over you."],
];

// Tricks: [name, suit, cost, effect, rule text]. Power 0 — they fire at once.
const RAW_TRICKS = [
  ["Riptide Verdict", "abyss", 2, "burn", "Sweep away the strongest intent."],
  ["Bulwark of Shells", "pearl", 2, "shield", "Shield a lane: +4 power there."],
  ["Feast of Plankton", "kelp", 1, "feast", "Heal 3 and draw a card."],
  ["Second Current", "abyss", 1, "draw", "Draw 2 cards."],
  ["Golden Broadside", "pearl", 3, "blast", "3 damage straight to the rival."],
  ["Slack Tide", "coral", 1, "weaken", "Weaken a lane's intent by 3."],
  ["Sap Siphon", "kelp", 2, "drain", "Drain 2 life from the rival."],
  ["Still Water", "abyss", 2, "shield", "Shield a lane: +3 power there."],
];

export const CARDS = RAW_CARDS.map(([name, suit, cost, power, motif, flavour], i) => ({
  id: `c${i}`, name, suit, cost, power, motif, flavour, kind: "unit",
}));

export const TRICKS = RAW_TRICKS.map(([name, suit, cost, effect, flavour], i) => ({
  id: `t${i}`, name, suit, cost, power: 0, motif: "trick", flavour, kind: "trick", effect,
}));

export const ALL_CARDS = [...CARDS, ...TRICKS];

export function cardById(id) {
  return ALL_CARDS.find((c) => c.id === id);
}

// A fresh 24-card court deck: every unit once, tricks shuffled in, the
// two most expensive crowns held back so early hands stay playable.
export function buildCourtDeck(rng) {
  const units = CARDS.filter((c) => c.cost <= 5).map((c) => c.id);
  const deck = [...units, ...TRICKS.map((c) => c.id)];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// The draft pool leans premium: crowns, seraphs and the King himself.
export function draftPool(rng, count = 3) {
  const premium = ALL_CARDS.filter((c) => c.cost >= 3);
  const picks = [];
  const seen = new Set();
  while (picks.length < count) {
    const c = premium[Math.floor(rng() * premium.length)];
    if (!seen.has(c.id)) { seen.add(c.id); picks.push(c); }
  }
  return picks;
}

export function suitBeats(attacker, defender) {
  if (attacker === defender) return false;
  if (attacker === "pearl") return true;
  if (defender === "pearl") return false;
  return SUITS[attacker].beats === defender;
}
