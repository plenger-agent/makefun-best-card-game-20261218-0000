// cards.js — the four ledgers (suits), the suit wheel, and every card in
// EMBER LEDGER. A card is plain data: name, suit, cost, power, kind, the
// motif its little SVG portrait is drawn from, and one line of rules text.
// Nothing here knows about the DOM; render-cards.js turns data into cards.

export const SUITS = {
  ember: { id: 'ember', name: 'Ember', shape: 'triangle', color: '#ff7a2f', deep: '#7a2c08', glow: '#ffb37a' },
  tide:  { id: 'tide',  name: 'Tide',  shape: 'droplet',  color: '#2fd4c4', deep: '#075a54', glow: '#9ff2e8' },
  thorn: { id: 'thorn', name: 'Thorn', shape: 'diamond',  color: '#7dd94f', deep: '#2c5a12', glow: '#c6f59b' },
  gilt:  { id: 'gilt',  name: 'Gilt',  shape: 'star',     color: '#ffc93c', deep: '#7a5603', glow: '#ffe9a3' },
};

// The wheel, read clockwise: Ember burns Thorn, Thorn drinks Tide, Tide
// quenches Ember. Gilt stands outside the wheel — it trumps every suit but
// its cards cost a premium, so a Gilt answer is never the cheap answer.
export const BEATS = { ember: 'thorn', thorn: 'tide', tide: 'ember', gilt: null };

export function suitAdvantage(attackerSuit, defenderSuit) {
  if (attackerSuit === defenderSuit) return 0;
  if (attackerSuit === 'gilt') return 2;            // Gilt trumps all
  if (defenderSuit === 'gilt') return 0;            // nothing trumps Gilt back
  return BEATS[attackerSuit] === defenderSuit ? 2 : 0;
}

export const LANES = [
  { id: 'forge', name: 'THE FORGE', suit: 'ember', note: 'Ember +1 here' },
  { id: 'ford',  name: 'THE FORD',  suit: 'tide',  note: 'Tide +1 here' },
  { id: 'grove', name: 'THE GROVE', suit: 'thorn', note: 'Thorn +1 here' },
];

// kind: 'unit' fights in a lane. 'trick' is played onto a lane and fires at
// once. 'relic' never enters a hand — drafting one bends a rule for the
// rest of the campaign. effect names are resolved in duel.js.
export const CARD_CATALOGUE = [
  // ---- Ember: fast, hot, fragile -------------------------------------
  { id: 'cinder-imp',    name: 'Cinder Imp',    suit: 'ember', cost: 1, power: 2, kind: 'unit',  motif: 'imp',    text: 'Small. Loud. On fire.' },
  { id: 'ash-duelist',   name: 'Ash Duelist',   suit: 'ember', cost: 2, power: 3, kind: 'unit',  motif: 'blade',  text: 'Fences with a burning ledger page.' },
  { id: 'kiln-warden',   name: 'Kiln Warden',   suit: 'ember', cost: 3, power: 5, kind: 'unit',  motif: 'kiln',   text: 'The Forge answers to her bellows.' },
  { id: 'pyre-herald',   name: 'Pyre Herald',   suit: 'ember', cost: 4, power: 6, kind: 'unit',  motif: 'herald', text: 'Announces debts in flame.' },
  { id: 'magma-tithe',   name: 'Magma Tithe',   suit: 'ember', cost: 5, power: 8, kind: 'unit',  motif: 'volcano',text: 'Pays every debt at once.' },
  { id: 'flash-ledger',  name: 'Flash Ledger',  suit: 'ember', cost: 1, power: 0, kind: 'trick', motif: 'spark',  effect: 'burn',   text: 'Burn the weakest intent in a lane.' },
  // ---- Tide: patient, drawing, drowning ------------------------------
  { id: 'ford-sprite',   name: 'Ford Sprite',   suit: 'tide',  cost: 1, power: 2, kind: 'unit',  motif: 'sprite', text: 'Counts crossings, collects tolls.' },
  { id: 'undertow-nun',  name: 'Undertow Nun',  suit: 'tide',  cost: 2, power: 3, kind: 'unit',  motif: 'wave',   text: 'Prays downward.' },
  { id: 'silt-oracle',   name: 'Silt Oracle',   suit: 'tide',  cost: 3, power: 4, kind: 'unit',  motif: 'eye',    text: 'Reads fortunes in river mud.' },
  { id: 'drowned-choir', name: 'Drowned Choir', suit: 'tide',  cost: 4, power: 6, kind: 'unit',  motif: 'choir',  text: 'Still singing, several fathoms down.' },
  { id: 'leviathan-note',name: 'Leviathan Note',suit: 'tide',  cost: 6, power: 9, kind: 'unit',  motif: 'whale',  text: 'A promissory note with teeth.' },
  { id: 'second-current',name: 'Second Current',suit: 'tide',  cost: 1, power: 0, kind: 'trick', motif: 'current',effect: 'draw',   text: 'Draw 2 cards.' },
  { id: 'still-water',   name: 'Still Water',   suit: 'tide',  cost: 2, power: 0, kind: 'trick', motif: 'mirror', effect: 'shield', text: 'Shield a lane: +3 power there.' },
  // ---- Thorn: growing, stealing, enduring ----------------------------
  { id: 'briar-scout',   name: 'Briar Scout',   suit: 'thorn', cost: 1, power: 2, kind: 'unit',  motif: 'briar',  text: 'Knows every gap in the hedge.' },
  { id: 'hedge-knight',  name: 'Hedge Knight',  suit: 'thorn', cost: 2, power: 4, kind: 'unit',  motif: 'knight', text: 'Armour grown, not forged.' },
  { id: 'root-tithe',    name: 'Root Tithe',    suit: 'thorn', cost: 3, power: 4, kind: 'unit',  motif: 'root',   text: 'The Grove always collects.' },
  { id: 'thorn-matron',  name: 'Thorn Matron',  suit: 'thorn', cost: 4, power: 6, kind: 'unit',  motif: 'matron', text: 'Prunes champions like roses.' },
  { id: 'worldroot',     name: 'The Worldroot', suit: 'thorn', cost: 6, power: 9, kind: 'unit',  motif: 'tree',   text: 'Older than every ledger.' },
  { id: 'grafting-knife',name: 'Grafting Knife',suit: 'thorn', cost: 1, power: 0, kind: 'trick', motif: 'knife',  effect: 'swap',   text: 'Swap your cards in a lane with the centre.' },
  { id: 'sap-siphon',    name: 'Sap Siphon',    suit: 'thorn', cost: 2, power: 0, kind: 'trick', motif: 'siphon', effect: 'siphon', text: 'Drain 2 life from the rival.' },
  { id: 'green-mercy',   name: 'Green Mercy',   suit: 'thorn', cost: 2, power: 0, kind: 'trick', motif: 'leaf',   effect: 'heal',   text: 'Heal 4 life.' },
  // ---- Gilt: expensive, absolute -------------------------------------
  { id: 'coin-golem',    name: 'Coin Golem',    suit: 'gilt',  cost: 3, power: 4, kind: 'unit',  motif: 'golem',  text: 'Every coin remembers its owner.' },
  { id: 'auditor',       name: 'The Auditor',   suit: 'gilt',  cost: 4, power: 5, kind: 'unit',  motif: 'auditor',text: 'Finds the error. Always.' },
  { id: 'vault-seraph',  name: 'Vault Seraph',  suit: 'gilt',  cost: 5, power: 7, kind: 'unit',  motif: 'seraph', text: 'Six wings, one key.' },
  { id: 'ledger-king',   name: 'The Ledger King',suit:'gilt',  cost: 6, power: 9, kind: 'unit',  motif: 'crown',  text: 'All debts end at his desk.' },
  { id: 'golden-seal',   name: 'Golden Seal',   suit: 'gilt',  cost: 2, power: 0, kind: 'trick', motif: 'seal',   effect: 'shield', text: 'Shield a lane: +3 power there.' },
  // ---- Relics: drafted, never drawn ----------------------------------
  { id: 'relic-bellows', name: 'Bellows Heart', suit: 'ember', cost: 0, power: 0, kind: 'relic', motif: 'bellows',effect: 'relic-energy', text: 'Relic: +1 energy every round.' },
  { id: 'relic-mirror',  name: 'Tide Mirror',   suit: 'tide',  cost: 0, power: 0, kind: 'relic', motif: 'mirror', effect: 'relic-pair',   text: 'Relic: Pairs grant +2 more.' },
  { id: 'relic-root',    name: 'Root Covenant', suit: 'thorn', cost: 0, power: 0, kind: 'relic', motif: 'root',   effect: 'relic-heal',   text: 'Relic: heal 3 after each duel.' },
  { id: 'relic-seal',    name: 'Seal of Entry', suit: 'gilt',  cost: 0, power: 0, kind: 'relic', motif: 'seal',   effect: 'relic-life',   text: 'Relic: +6 max life, heal 6 now.' },
];

const BY_ID = new Map(CARD_CATALOGUE.map((c) => [c.id, c]));
export function cardById(id) { return BY_ID.get(id); }

// A fresh physical copy: catalogue data plus a unique instance id, so the
// same design can sit in a hand twice without the two copies confusing
// selection, undo or discard bookkeeping.
let instanceCounter = 0;
export function freshCard(id) {
  const base = cardById(id);
  return { ...base, uid: `${id}#${++instanceCounter}` };
}

// The deck you open the campaign with: eighteen cards, three suits deep,
// one Gilt answer you have to save up for.
export const STARTER_DECK = [
  'cinder-imp', 'cinder-imp', 'ash-duelist', 'ash-duelist', 'kiln-warden', 'flash-ledger',
  'ford-sprite', 'ford-sprite', 'undertow-nun', 'silt-oracle', 'second-current', 'still-water',
  'briar-scout', 'briar-scout', 'hedge-knight', 'root-tithe', 'sap-siphon', 'coin-golem',
];

// What the draft can offer after a won duel: the heavy hitters and relics
// the starter deck deliberately lacks.
export const DRAFT_POOL = [
  'pyre-herald', 'magma-tithe', 'drowned-choir', 'leviathan-note', 'thorn-matron',
  'worldroot', 'auditor', 'vault-seraph', 'ledger-king', 'golden-seal',
  'green-mercy', 'grafting-knife', 'relic-bellows', 'relic-mirror', 'relic-root', 'relic-seal',
];
