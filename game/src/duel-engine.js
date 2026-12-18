// duel-engine.js — the rules of the table. Three lanes, face-up rival
// intent, energy that grows each round, combos that reward reading the
// table: PAIR (two of a suit in a lane), RUN (three consecutive powers
// across your side), COURT FLUSH (one suit standing in all three
// lanes). Clash compares lane totals; each lane's winner deals the
// difference to the loser's life, an unopposed lane deals full power.

import { LANES, SUITS, buildCourtDeck, cardById, suitBeats } from "./deck-of-the-deep.js";
import { COURTS } from "./campaign-courts.js";
import { layRivalIntent } from "./rival-minds.js";

export function seededRng(seed) {
  let s = (seed >>> 0) || 7;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newDuel({ mode = "duel", courtIndex = 0, seed = 7, playerLife = 20, relics = [], bonusCards = [] } = {}) {
  const rng = seededRng(seed * 7919 + courtIndex * 131);
  const rival = COURTS[courtIndex];
  const state = {
    mode, courtIndex, rival, seed, rng,
    round: 1, score: 0, phase: "play",
    playerLife, playerMax: 20, rivalLife: rival.life, rivalMax: rival.life,
    energy: 3, maxEnergy: 3,
    deck: [...bonusCards, ...buildCourtDeck(rng)],
    rivalDeck: buildCourtDeck(rng),
    hand: [], rivalHand: [], discard: [],
    intent: [[], [], []], placed: [[], [], []],
    shields: [0, 0, 0], weakened: [0, 0, 0],
    relics: [...relics], selected: -1, undoStack: [],
    lastPlayerSuit: null, pileLane: 0, log: "", clashReport: null,
  };
  drawCards(state, 5);
  drawRivalCards(state, 5);
  layRivalIntent(state, rng);
  state.log = `${rival.name} lays its intent face-up. Read it, answer it, clash.`;
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (!state.deck.length) { state.deck = state.discard; state.discard = []; }
    if (state.deck.length && state.hand.length < 7) state.hand.push(state.deck.pop());
  }
}

function drawRivalCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.rivalDeck.length && state.rivalHand.length < 6) state.rivalHand.push(state.rivalDeck.pop());
  }
}

export function effectiveCost(state, card) {
  let cost = card.cost;
  if (card.suit === "pearl" && state.relics.includes("gold")) cost -= 1;
  return Math.max(0, cost);
}

// Lane totals with the maths printed: every bonus names itself, so the
// player (and the screenshot) can audit the table at a glance.
export function laneTotals(state) {
  const pairBonus = state.relics.includes("pair") ? 4 : 2;
  return LANES.map((lane, i) => {
    const parts = [];
    let yours = state.shields[i];
    if (state.shields[i]) parts.push(`shield +${state.shields[i]}`);
    const rivalSuits = state.intent[i].map((id) => cardById(id).suit);
    const suitCount = {};
    for (const id of state.placed[i]) {
      const card = cardById(id);
      yours += card.power;
      suitCount[card.suit] = (suitCount[card.suit] || 0) + 1;
      if (card.suit === lane.suit) { yours += 1; parts.push(`${card.name} home +1`); }
      if (rivalSuits.some((s) => suitBeats(card.suit, s))) {
        yours += 2; parts.push(`${card.name} counters +2`);
      }
    }
    for (const [suit, n] of Object.entries(suitCount)) {
      if (n >= 2) { yours += pairBonus; parts.push(`${SUITS[suit].label} PAIR +${pairBonus}`); }
    }
    let rivalTotal = 0;
    const rivalParts = [];
    const rivalCount = {};
    for (const id of state.intent[i]) {
      const card = cardById(id);
      rivalTotal += card.power;
      rivalCount[card.suit] = (rivalCount[card.suit] || 0) + 1;
      if (card.suit === lane.suit) { rivalTotal += 1; rivalParts.push(`${card.name} home +1`); }
    }
    for (const [suit, n] of Object.entries(rivalCount)) {
      if (n >= 2) { rivalTotal += 2; rivalParts.push(`${SUITS[suit].label} PAIR +2`); }
    }
    if (state.weakened[i]) {
      rivalTotal = Math.max(0, rivalTotal - state.weakened[i]);
      rivalParts.push(`slack tide −${state.weakened[i]}`);
    }
    return { yours, rival: rivalTotal, parts, rivalParts };
  });
}

// Combos across the whole side, previewed live as cards are placed.
export function liveCombos(state) {
  const combos = [];
  const pairBonus = state.relics.includes("pair") ? 4 : 2;
  state.placed.forEach((laneCards, i) => {
    const suits = laneCards.map((id) => cardById(id).suit);
    for (const suit of Object.keys(SUITS)) {
      if (suits.filter((s) => s === suit).length >= 2) {
        combos.push({ name: `PAIR · ${LANES[i].name.replace("THE ", "")}`, bonus: pairBonus, lane: i });
      }
    }
  });
  const powers = [...new Set(state.placed.flat().map((id) => cardById(id).power))].sort((a, b) => a - b);
  for (let i = 0; i + 2 < powers.length; i++) {
    if (powers[i + 1] === powers[i] + 1 && powers[i + 2] === powers[i] + 2) {
      combos.push({ name: `RUN ${powers[i]}-${powers[i + 1]}-${powers[i + 2]}`, bonus: 3, heal: state.relics.includes("run") ? 4 : 2 });
      break;
    }
  }
  for (const suit of Object.keys(SUITS)) {
    if (state.placed.every((laneCards) => laneCards.some((id) => cardById(id).suit === suit))) {
      combos.push({ name: `COURT FLUSH · ${SUITS[suit].label}`, bonus: 4 });
    }
  }
  return combos;
}

function snapshot(state) {
  state.undoStack.push(JSON.stringify({
    hand: state.hand, placed: state.placed, intent: state.intent,
    energy: state.energy, shields: state.shields, weakened: state.weakened,
    playerLife: state.playerLife, rivalLife: state.rivalLife, log: state.log,
  }));
  if (state.undoStack.length > 24) state.undoStack.shift();
}

export function undoPlacement(state) {
  const snap = state.undoStack.pop();
  if (!snap || state.phase !== "play") return false;
  Object.assign(state, JSON.parse(snap));
  state.selected = -1;
  state.log = "Placement undone — energy refunded in full.";
  return true;
}

// Play hand card `handIndex` into `lane` (units and aimed tricks), or
// fire it at once (unaimed tricks pass lane -1). Returns a result the
// renderer turns into animation and sound.
export function playCard(state, handIndex, lane) {
  if (state.phase !== "play") return { ok: false, why: "the duel is over" };
  const id = state.hand[handIndex];
  if (!id) return { ok: false, why: "no such card" };
  const card = cardById(id);
  const cost = effectiveCost(state, card);
  if (cost > state.energy) return { ok: false, why: `needs ${cost} energy` };
  if (card.kind === "unit" && (lane < 0 || state.placed[lane].length >= 3)) {
    return { ok: false, why: "that lane is full" };
  }
  snapshot(state);
  state.energy -= cost;
  state.hand.splice(handIndex, 1);
  state.selected = -1;
  state.lastPlayerSuit = card.suit;
  if (card.kind === "unit") {
    state.placed[lane].push(id);
    const counters = state.intent[lane].some((rid) => suitBeats(card.suit, cardById(rid).suit));
    state.log = counters
      ? `${card.name} counters the intent in ${LANES[lane].name} (+2).`
      : `${card.name} stands in ${LANES[lane].name}.`;
    return { ok: true, kind: "unit", lane, counters };
  }
  return fireTrick(state, card, lane);
}

function fireTrick(state, card, lane) {
  const target = lane >= 0 ? lane : weakestLane(state);
  switch (card.effect) {
    case "burn": {
      let best = null;
      state.intent.forEach((cards, i) => cards.forEach((id) => {
        if (!best || cardById(id).power > cardById(best.id).power) best = { id, lane: i };
      }));
      if (best) {
        state.intent[best.lane] = state.intent[best.lane].filter((x) => x !== best.id);
        state.log = `Riptide Verdict sweeps ${cardById(best.id).name} off the table.`;
      } else state.log = "Riptide Verdict finds no intent to sweep.";
      break;
    }
    case "shield":
      state.shields[target] += card.name === "Still Water" ? 3 : 4;
      state.log = `${card.name} shields ${LANES[target].name} (+${state.shields[target]}).`;
      break;
    case "feast":
      state.playerLife = Math.min(state.playerMax, state.playerLife + 3);
      drawCards(state, 1);
      state.log = "Feast of Plankton: heal 3, draw a card.";
      break;
    case "draw":
      drawCards(state, 2);
      state.log = "Second Current: draw 2 cards.";
      break;
    case "blast":
      state.rivalLife -= 3;
      state.score += 90;
      state.log = "Golden Broadside: 3 damage straight to the rival.";
      break;
    case "weaken":
      state.weakened[target] += 3;
      state.log = `Slack Tide weakens ${LANES[target].name} intent by 3.`;
      break;
    case "drain":
      state.rivalLife -= 2;
      state.playerLife = Math.min(state.playerMax, state.playerLife + 2);
      state.score += 60;
      state.log = "Sap Siphon drains 2 life from the rival.";
      break;
    default:
      state.log = `${card.name} fires.`;
  }
  state.discard.push(card.id);
  checkDuelEnd(state);
  return { ok: true, kind: "trick", lane: target };
}

function weakestLane(state) {
  const totals = laneTotals(state);
  let lane = 0;
  for (let i = 1; i < 3; i++) {
    if (totals[i].yours - totals[i].rival < totals[lane].yours - totals[lane].rival) lane = i;
  }
  return lane;
}

export function checkDuelEnd(state) {
  if (state.rivalLife <= 0) { state.phase = "won"; state.score += 500 + state.playerLife * 25; }
  else if (state.playerLife <= 0) { state.phase = "lost"; }
  return state.phase;
}

// The clash: combo bonuses land, lanes compare, life totals move, the
// table clears, energy grows, and the rival lays a fresh intent.
export function clash(state) {
  if (state.phase !== "play") return null;
  const combos = liveCombos(state);
  const totals = laneTotals(state);
  let dealt = 0;
  let taken = 0;
  // RUN and COURT FLUSH are side-wide: their bonus lands once, on
  // your weakest lane, where a combo most often flips the clash.
  // (PAIR already sits inside laneTotals.)
  const sideBonus = combos
    .filter((c) => c.name.startsWith("RUN") || c.name.startsWith("COURT"))
    .reduce((sum, c) => sum + c.bonus, 0);
  const weakest = totals.reduce((best, t, i) =>
    (t.yours - t.rival < totals[best].yours - totals[best].rival ? i : best), 0);
  const laneResults = totals.map((t, i) => {
    const yours = t.yours + (i === weakest ? sideBonus : 0);
    const diff = yours - t.rival;
    if (diff > 0) dealt += diff;
    if (diff < 0) taken += -diff;
    return { lane: i, yours, rival: t.rival, diff };
  });
  const heal = combos.reduce((sum, c) => sum + (c.heal || 0), 0);
  if (state.relics.includes("shield") && taken > 0) taken -= 1;
  state.rivalLife -= dealt;
  state.playerLife = Math.min(state.playerMax, state.playerLife + heal) - taken;
  state.score += dealt * 30 + combos.length * 120;
  state.clashReport = { laneResults, dealt, taken, heal, combos: combos.map((c) => c.name) };
  state.log = `Clash! You deal ${dealt}, take ${taken}${heal ? `, heal ${heal}` : ""}.` +
    (combos.length ? ` Combos: ${combos.map((c) => c.name).join(" · ")}.` : "");
  checkDuelEnd(state);
  if (state.phase === "play") {
    state.discard.push(...state.placed.flat(), ...state.intent.flat());
    state.placed = [[], [], []];
    state.intent = [[], [], []];
    state.shields = [0, 0, 0];
    state.weakened = [0, 0, 0];
    state.undoStack = [];
    state.round += 1;
    state.maxEnergy = Math.min(3 + state.round - 1 + (state.relics.includes("bellows") ? 1 : 0), 8);
    state.energy = state.maxEnergy;
    drawCards(state, state.relics.includes("draw") ? 3 : 2);
    drawRivalCards(state, 3);
    layRivalIntent(state, state.rng);
  }
  return state.clashReport;
}
