// duel-rules.js — round flow, lane power, combos, tricks and the clash.
// Pure state transitions: the renderer only reads what this module mutates.
import { LANES, SUITS, beatsSuit, buildPlayerDeck } from "./deck.js";
import { planIntent } from "./rival-ai.js";

export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(deck, rng) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function newDuel({ captain, seed = 7, playerLife = 24, extraCards = [], strength = 0, twist = null }) {
  const rng = mulberry(seed);
  const state = {
    captain, rng, strength, twist,
    round: 0, energy: 0, maxEnergy: 2,
    playerLife, rivalLife: captain.life,
    deck: shuffle(buildPlayerDeck(extraCards), rng),
    hand: [], discard: [],
    lanes: LANES.map(() => ({ mine: [], theirs: [], shield: 0, slack: 0 })),
    history: [], log: [], lastClash: null, over: null,
    favouriteSuit: null, suitPlays: {},
  };
  startRound(state);
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (!state.deck.length) {
      state.deck = shuffle(state.discard.splice(0), state.rng);
      if (!state.deck.length) return;
    }
    state.hand.push(state.deck.pop());
  }
}

// A round opens with the rival's whole plan face-up: that is the game.
// You read the intent, then spend energy answering it lane by lane.
export function startRound(state) {
  state.round += 1;
  state.maxEnergy = Math.min(8, 2 + state.round);
  state.energy = state.maxEnergy;
  state.lanes = LANES.map(() => ({ mine: [], theirs: [], shield: 0, slack: 0 }));
  state.history = [];
  while (state.hand.length < 5) drawCards(state, 1);
  planIntent(state);
  state.log.unshift(`Round ${state.round} — ${state.captain.name} shows the plan. Energy ${state.energy}.`);
}

// Power of one side of one lane, with every modifier named for the UI.
export function lanePower(state, laneIndex, side) {
  const lane = state.lanes[laneIndex];
  const cards = side === "mine" ? lane.mine : lane.theirs;
  const foes = side === "mine" ? lane.theirs : lane.mine;
  let total = 0;
  const notes = [];
  for (const card of cards) {
    let p = card.power;
    if (LANES[laneIndex].home === card.suit) { p += 1; notes.push(`${card.name} home +1`); }
    if (foes.some((f) => beatsSuit(card.suit, f.suit))) { p += 2; notes.push(`${card.name} counters +2`); }
    total += p;
  }
  // PAIR: two of a suit in one lane.
  const bySuit = {};
  for (const c of cards) bySuit[c.suit] = (bySuit[c.suit] || 0) + 1;
  for (const [suit, count] of Object.entries(bySuit)) {
    if (count >= 2) { total += 2; notes.push(`${SUITS[suit].name} PAIR +2`); }
  }
  // RUN: three consecutive powers.
  const powers = [...new Set(cards.map((c) => c.power))].sort((a, b) => a - b);
  for (let i = 0; i + 2 < powers.length; i++) {
    if (powers[i + 1] === powers[i] + 1 && powers[i + 2] === powers[i] + 2) {
      total += 3; notes.push("RUN +3"); break;
    }
  }
  if (side === "mine") total += lane.shield;
  else total -= lane.slack;
  return { total: Math.max(0, total), notes };
}

// HARBOUR FLUSH: one suit present in all three of your lanes.
export function flushSuit(state) {
  for (const suit of Object.keys(SUITS)) {
    if (state.lanes.every((l) => l.mine.some((c) => c.suit === suit))) return suit;
  }
  return null;
}

export function playCrew(state, cardId, laneIndex) {
  const at = state.hand.findIndex((c) => c.id === cardId);
  if (at < 0) return "That card is not in your hand.";
  const card = state.hand[at];
  if (card.kind !== "crew") return "Tricks fire instantly — click the trick itself.";
  if (card.cost > state.energy) return `Needs ${card.cost} energy, you have ${state.energy}.`;
  state.hand.splice(at, 1);
  state.energy -= card.cost;
  state.lanes[laneIndex].mine.push(card);
  state.history.push({ type: "crew", card, laneIndex });
  state.suitPlays[card.suit] = (state.suitPlays[card.suit] || 0) + 1;
  state.favouriteSuit = Object.entries(state.suitPlays).sort((a, b) => b[1] - a[1])[0][0];
  return null;
}

export function playTrick(state, cardId) {
  const at = state.hand.findIndex((c) => c.id === cardId);
  if (at < 0) return "That card is not in your hand.";
  const card = state.hand[at];
  if (card.cost > state.energy) return `Needs ${card.cost} energy, you have ${state.energy}.`;
  state.hand.splice(at, 1);
  state.energy -= card.cost;
  state.discard.push(card);
  if (card.effect === "blow") {
    let best = null;
    state.lanes.forEach((lane, li) => lane.theirs.forEach((c) => {
      if (!best || c.power > best.card.power) best = { card: c, li };
    }));
    if (best) {
      state.lanes[best.li].theirs = state.lanes[best.li].theirs.filter((c) => c !== best.card);
      state.log.unshift(`Crosswind blows ${best.card.name} off the table!`);
    }
  } else if (card.effect === "bulwark") {
    let weakest = 0, low = Infinity;
    state.lanes.forEach((_, li) => {
      const diff = lanePower(state, li, "mine").total - lanePower(state, li, "theirs").total;
      if (diff < low) { low = diff; weakest = li; }
    });
    state.lanes[weakest].shield += 4;
    state.log.unshift(`Bulwark +4 on ${LANES[weakest].name}.`);
  } else if (card.effect === "feast") {
    state.playerLife += 3; drawCards(state, 1);
    state.log.unshift("Captain's Feast: heal 3, draw 1.");
  } else if (card.effect === "broadside") {
    state.rivalLife -= 3;
    state.log.unshift("Golden Broadside: 3 straight damage!");
    checkOver(state);
  } else if (card.effect === "wind") {
    state.energy += 2;
    state.log.unshift("Second Wind: +2 energy.");
  } else if (card.effect === "slack") {
    let strongest = 0, high = -1;
    state.lanes.forEach((_, li) => {
      const p = lanePower(state, li, "theirs").total;
      if (p > high) { high = p; strongest = li; }
    });
    state.lanes[strongest].slack += 3;
    state.log.unshift(`Slack Tide: ${LANES[strongest].name} intent −3.`);
  }
  return null;
}

export function undoLast(state) {
  const last = state.history.pop();
  if (!last) return "Nothing to undo.";
  state.lanes[last.laneIndex].mine = state.lanes[last.laneIndex].mine.filter((c) => c !== last.card);
  state.energy += last.card.cost;
  state.hand.push(last.card);
  return null;
}

function checkOver(state) {
  if (state.rivalLife <= 0 && state.playerLife > 0) state.over = "victory";
  else if (state.playerLife <= 0) state.over = "defeat";
}

// The clash: every lane compares totals, the losing captain eats the gap.
export function clash(state) {
  const rows = state.lanes.map((_, li) => {
    const mine = lanePower(state, li, "mine");
    const theirs = lanePower(state, li, "theirs");
    return { lane: LANES[li].name, mine: mine.total, theirs: theirs.total, diff: mine.total - theirs.total, notes: [...mine.notes, ...theirs.notes] };
  });
  let toRival = rows.reduce((sum, r) => sum + Math.max(0, r.diff), 0);
  const toPlayer = rows.reduce((sum, r) => sum + Math.max(0, -r.diff), 0);
  const flush = flushSuit(state);
  if (flush) { toRival += 4; state.log.unshift(`HARBOUR FLUSH of ${SUITS[flush].name}: +4 damage!`); }
  const runHeals = rows.some((r) => r.notes.includes("RUN +3"));
  state.rivalLife -= toRival;
  state.playerLife -= toPlayer;
  if (runHeals) state.playerLife += 2;
  state.lastClash = { rows, toRival, toPlayer, flush, round: state.round };
  state.log.unshift(`Clash! Rival takes ${toRival}, you take ${toPlayer}${runHeals ? ", RUN heals 2" : ""}.`);
  for (const lane of state.lanes) state.discard.push(...lane.mine);
  checkOver(state);
  if (!state.over) startRound(state);
  return state.lastClash;
}

// The scariest intent lane, for the giant warning banner.
export function biggestThreat(state) {
  let best = { laneIndex: 0, power: -1 };
  state.lanes.forEach((_, li) => {
    const p = lanePower(state, li, "theirs").total;
    if (p > best.power) best = { laneIndex: li, power: p };
  });
  const suits = state.lanes[best.laneIndex].theirs.map((c) => c.suit);
  const dominant = suits.sort((a, b) =>
    suits.filter((s) => s === b).length - suits.filter((s) => s === a).length)[0];
  return { ...best, dominantSuit: dominant || null };
}
