// deck.js — the four suits, the counter wheel, every card, the captains.
// One clear job: static game data. No state, no DOM.

export const SUITS = {
  solar: { key: "solar", name: "Solar", glyph: "☀", colour: "#f59e0b", deep: "#92400e", beats: "bloom" },
  bloom: { key: "bloom", name: "Bloom", glyph: "✿", colour: "#22c55e", deep: "#14532d", beats: "gale" },
  gale: { key: "gale", name: "Gale", glyph: "🌀", colour: "#0ea5e9", deep: "#0c4a6e", beats: "tide" },
  tide: { key: "tide", name: "Tide", glyph: "≈", colour: "#6366f1", deep: "#312e81", beats: "solar" },
};
export const SUIT_KEYS = Object.keys(SUITS);

// Which suit answers a given suit? Walk the wheel backwards.
export function counterOf(suitKey) {
  return SUIT_KEYS.find((k) => SUITS[k].beats === suitKey);
}
export function beatsSuit(a, b) {
  return SUITS[a].beats === b;
}

export const LANES = [
  { key: "sky", name: "SKY LANE", home: "gale", icon: "🌀", tint: "#e0f2fe" },
  { key: "bloom", name: "BLOOM DOCK", home: "bloom", icon: "✿", tint: "#dcfce7" },
  { key: "tide", name: "TIDE REEF", home: "tide", icon: "≈", tint: "#e0e7ff" },
];

// Crew: [name, suit, power, cost, flavour]. Power is the big readable number.
const CREW = [
  ["Sun Herald", "solar", 5, 3, "Dawn breaks on your side."],
  ["Ember Cook", "solar", 3, 2, "Soup first, glory second."],
  ["Lantern Boy", "solar", 2, 1, "Small light, long shadow."],
  ["Solar Admiral", "solar", 7, 5, "The noon itself salutes."],
  ["Cinder Fox", "solar", 4, 3, "Warm paws, quick bite."],
  ["Dawn Archer", "solar", 4, 2, "Shoots the first light."],
  ["Amber Bard", "solar", 3, 1, "Every song is a sunrise."],
  ["Helio Knight", "solar", 6, 4, "Armour polished at dawn."],
  ["Petal Medic", "bloom", 3, 2, "Bandages smell of roses."],
  ["Vine Wrestler", "bloom", 5, 3, "The dock itself grapples."],
  ["Seed Sprite", "bloom", 2, 1, "Grows where it lands."],
  ["Bloom Matriarch", "bloom", 7, 5, "A garden with opinions."],
  ["Moss Sailor", "bloom", 4, 2, "Soft steps, hard shove."],
  ["Thorn Duelist", "bloom", 5, 4, "Every parry blooms red."],
  ["Pollen Piper", "bloom", 3, 1, "Bees follow the tune."],
  ["Orchard Giant", "bloom", 6, 4, "Shakes whole trees loose."],
  ["Gale Runner", "gale", 4, 2, "Faster than the weather."],
  ["Storm Kite", "gale", 3, 1, "Tugs the whole sky."],
  ["Cyclone Cook", "gale", 5, 3, "Dinner, airborne."],
  ["Gale Sovereign", "gale", 7, 5, "The wind takes orders."],
  ["Breeze Thief", "gale", 3, 2, "Steals hats and rounds."],
  ["Sky Cartographer", "gale", 4, 3, "Maps moving weather."],
  ["Gust Twins", "gale", 5, 4, "Two winds, one grudge."],
  ["Zephyr Monk", "gale", 2, 1, "Breathes in, wins out."],
  ["Tide Caller", "tide", 5, 3, "The reef answers back."],
  ["Foam Dancer", "tide", 3, 1, "Never where you splash."],
  ["Reef Warden", "tide", 6, 4, "Coral does the guarding."],
  ["Tide Leviathan", "tide", 7, 5, "Harbour bells ring twice."],
  ["Brine Alchemist", "tide", 4, 2, "Turns salt into plans."],
  ["Wave Shepherd", "tide", 4, 3, "Herds the whole bay."],
  ["Pearl Diver", "tide", 3, 2, "Down for treasure, up for war."],
  ["Undertow Imp", "tide", 2, 1, "Small pull, big trouble."],
];

// Tricks fire the moment you play them; they never sit in a lane.
export const TRICKS = [
  { name: "Crosswind", suit: "gale", cost: 2, effect: "blow", text: "Blow away the biggest rival intent card." },
  { name: "Harbour Bulwark", suit: "tide", cost: 2, effect: "bulwark", text: "+4 shield to your weakest lane this clash." },
  { name: "Captain's Feast", suit: "bloom", cost: 2, effect: "feast", text: "Heal 3 life and draw a card." },
  { name: "Golden Broadside", suit: "solar", cost: 3, effect: "broadside", text: "3 damage straight to the rival captain." },
  { name: "Second Wind", suit: "gale", cost: 1, effect: "wind", text: "Gain 2 energy this round." },
  { name: "Slack Tide", suit: "tide", cost: 1, effect: "slack", text: "The rival's strongest lane loses 3 power." },
];

let serial = 0;
export function makeCard([name, suit, power, cost, flavour]) {
  return { id: ++serial, name, suit, power, cost, flavour, kind: "crew" };
}
export function makeTrick(t) {
  return { id: ++serial, name: t.name, suit: t.suit, power: 0, cost: t.cost, flavour: t.text, kind: "trick", effect: t.effect };
}

// A fresh 38-card player deck: every crew once, tricks sprinkled in.
export function buildPlayerDeck(extra = []) {
  const cards = CREW.map(makeCard);
  for (const t of TRICKS) cards.push(makeTrick(t));
  for (const name of extra) {
    const row = CREW.find((c) => c[0] === name);
    if (row) cards.push(makeCard(row));
  }
  return cards;
}
export function crewPool() {
  return CREW.map(makeCard);
}
export function randomCrew(rng) {
  return makeCard(CREW[Math.floor(rng() * CREW.length)]);
}

// Six captains, each with a temperament the intent planner obeys —
// readable rivals you can plan against, not dice in a hat.
export const CAPTAINS = [
  { name: "Captain Pella", title: "The Piler", style: "piler", life: 22, hue: "#dc2626", face: "🧕", blurb: "Stacks one lane to the sky. Answer that lane or eat it." },
  { name: "Captain Bram", title: "The Pair-Hunter", style: "pair", life: 24, hue: "#7c3aed", face: "🧔", blurb: "Matches suits for PAIR bonuses. Break his pairs." },
  { name: "Captain Sef", title: "The Counter", style: "counter", life: 24, hue: "#0891b2", face: "🦊", blurb: "Answers your favourite suit. Vary your hand." },
  { name: "Captain Wren", title: "The Spreader", style: "spread", life: 26, hue: "#16a34a", face: "👩‍✈️", blurb: "Goes wide on all three lanes. Win two, concede one." },
  { name: "Captain Odo", title: "The Telegraph", style: "telegraph", life: 26, hue: "#b45309", face: "🎩", blurb: "Quiet rounds, then one enormous play. Save a Crosswind." },
  { name: "Admiral Glory", title: "The Best Answer", style: "admiral", life: 30, hue: "#be123c", face: "👑", blurb: "Plays the strongest reply every round. No free lanes." },
];
