// deck.js — the four sky suits, all 48 cards, the six captains and the three lanes.
// Suits are told apart by colour AND shape: sun, flower, swirl, wave.
// The wheel runs Solar > Bloom > Gale > Tide > Solar; a beating suit hits for +2.

export const SUITS = {
  solar: { key: 'solar', label: 'SOLAR', shape: 'sun', colour: '#ff8a00', beats: 'bloom' },
  bloom: { key: 'bloom', label: 'BLOOM', shape: 'flower', colour: '#ef476f', beats: 'gale' },
  gale: { key: 'gale', label: 'GALE', shape: 'swirl', colour: '#06b6a4', beats: 'tide' },
  tide: { key: 'tide', label: 'TIDE', shape: 'wave', colour: '#118ab2', beats: 'solar' },
};
export const SUIT_KEYS = Object.keys(SUITS);

export function suitBeats(attackerSuit, defenderSuit) {
  return SUITS[attackerSuit]?.beats === defenderSuit;
}
export function counterSuitFor(suit) {
  return SUIT_KEYS.find((key) => SUITS[key].beats === suit);
}

// Twelve crew per suit: cheap skirmishers up to sky-whales. Power is the big
// numeral; cost is the gold orb. A few carry a trick instead of a body.
const CREW_NAMES = {
  solar: ['Sun Pup', 'Ember Kite', 'Dawn Herald', 'Brass Roc', 'Noon Lancer', 'Helio Monk',
    'Flare Dancer', 'Cinder Admiral', 'Daybreak Fox', 'Solar Galleon', 'Zenith Titan', 'First Sunrise'],
  bloom: ['Petal Scout', 'Thorn Sprite', 'Pollen Bard', 'Vine Duelist', 'Orchid Witch', 'Bramble Bear',
    'Rose Captain', 'Lotus Oracle', 'Thistle Knight', 'Garden Leviathan', 'Bloom Empress', 'World-Tree Heart'],
  gale: ['Breeze Imp', 'Kite Runner', 'Whistle Thief', 'Cyclone Cub', 'Zephyr Archer', 'Storm Juggler',
    'Gale Corsair', 'Tempest Owl', 'Hurricane Duke', 'Sky Serpent', 'Monsoon Queen', 'The Last Hurricane'],
  tide: ['Bubble Page', 'Reef Runner', 'Mist Fisher', 'Wave Squire', 'Coral Bard', 'Undertow Nun',
    'Tide Caller', 'Abyss Lantern', 'Maelstrom Cook', 'Pearl Leviathan', 'Moon-Tide Saint', 'The Deep Itself'],
};
const CREW_STATS = [
  { cost: 1, power: 2 }, { cost: 1, power: 3 }, { cost: 2, power: 3 }, { cost: 2, power: 4 },
  { cost: 3, power: 5 }, { cost: 3, power: 6 }, { cost: 4, power: 7 }, { cost: 4, power: 8 },
  { cost: 5, power: 9 }, { cost: 6, power: 11 }, { cost: 7, power: 13 }, { cost: 8, power: 16 },
];

export const ALL_CARDS = SUIT_KEYS.flatMap((suit) =>
  CREW_NAMES[suit].map((name, index) => ({
    id: `${suit}-${index + 1}`,
    name,
    suit,
    cost: CREW_STATS[index].cost,
    power: CREW_STATS[index].power,
    trick: null,
    blurb: `${SUITS[suit].label} crew of the sky-harbour.`,
  })),
);

// Four one-shot tricks, one per suit, shuffled into every deck.
export const TRICK_CARDS = [
  { id: 'trick-squall', name: 'Sudden Squall', suit: 'gale', cost: 2, power: 0, trick: 'burn',
    blurb: 'Blow away the rival’s strongest intent card.' },
  { id: 'trick-bulwark', name: 'Harbour Bulwark', suit: 'tide', cost: 2, power: 0, trick: 'shield',
    blurb: 'Your weakest lane gains +4 this clash.' },
  { id: 'trick-feast', name: 'Captain’s Feast', suit: 'bloom', cost: 2, power: 0, trick: 'heal',
    blurb: 'Heal 4 life and draw a card.' },
  { id: 'trick-broadside', name: 'Golden Broadside', suit: 'solar', cost: 3, power: 0, trick: 'blast',
    blurb: 'Deal 3 damage straight to the rival captain.' },
];
export const CARD_BY_ID = new Map([...ALL_CARDS, ...TRICK_CARDS].map((card) => [card.id, card]));
export const TOTAL_CARD_COUNT = ALL_CARDS.length + TRICK_CARDS.length;

export const LANES = [
  { key: 'sky', name: '☀ SKY LANE', homeSuit: 'solar', keyHint: 'Q' },
  { key: 'bloom', name: '✿ BLOOM DOCK', homeSuit: 'bloom', keyHint: 'W' },
  { key: 'tide', name: '≈ TIDE REEF', homeSuit: 'tide', keyHint: 'E' },
];

// Six captains sail the campaign; each favours a suit and a temperament the
// rival planner reads (see rival-ai.js).
export const CAPTAINS = [
  { id: 'pip', name: 'CAPTAIN PIP', role: 'Kite-thief of Gullrock', face: 'P', colour: '#06b6a4',
    suit: 'gale', temper: 'piler', life: 16, blurb: 'Piles every card into one lane. Block the pile!' },
  { id: 'marisol', name: 'MARISOL VANE', role: 'Orchid duelist', face: 'M', colour: '#ef476f',
    suit: 'bloom', temper: 'pair-hunter', life: 18, blurb: 'Hunts pairs. Break her matching suits.' },
  { id: 'brannock', name: 'BRANNOCK HALE', role: 'Admiral of the Noon Fleet', face: 'B', colour: '#ff8a00',
    suit: 'solar', temper: 'counter', life: 20, blurb: 'Counters the suit you leaned on last round.' },
  { id: 'sister-mist', name: 'SISTER MIST', role: 'Nun of the undertow', face: 'S', colour: '#118ab2',
    suit: 'tide', temper: 'spreader', life: 21, blurb: 'Spreads thin everywhere. Punish one lane hard.' },
  { id: 'duke-cyclone', name: 'DUKE CYCLONE', role: 'The hurricane with a hat', face: 'D', colour: '#7b2cbf',
    suit: 'gale', temper: 'telegraph', life: 23, blurb: 'Telegraphs one enormous play. Save a counter.' },
  { id: 'glory', name: 'ADMIRAL GLORY', role: 'Keeper of the golden harbour', face: '★', colour: '#e63946',
    suit: 'solar', temper: 'adaptive', life: 26, blurb: 'Reads your hand and answers it. No mercy.' },
];

// A starter deck leans on every suit so the wheel always matters.
export function starterDeckIds() {
  const ids = [];
  for (const suit of SUIT_KEYS) {
    ids.push(`${suit}-1`, `${suit}-2`, `${suit}-3`, `${suit}-4`, `${suit}-5`, `${suit}-6`, `${suit}-8`);
  }
  ids.push(...TRICK_CARDS.map((card) => card.id));
  return ids;
}

export function rivalDeckIds(captain, strength) {
  const ids = [];
  const top = Math.min(12, 6 + strength);
  for (let rank = 1; rank <= top; rank += 1) ids.push(`${captain.suit}-${rank}`);
  for (const suit of SUIT_KEYS) {
    if (suit === captain.suit) continue;
    ids.push(`${suit}-2`, `${suit}-4`, `${suit}-6`);
  }
  ids.push('trick-bulwark', 'trick-feast');
  return ids;
}

// Deterministic shuffle so ?seed= replays the same duel every time.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function shuffled(ids, rng) {
  const deck = [...ids];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
