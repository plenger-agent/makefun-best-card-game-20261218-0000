// staging.js — the four screenshot scenes, built from the game's own
// state and renderers (never composited): a rich mid-duel cover with
// intent face-up in every lane, the title with its modes and court
// path, a victory draft under pearl rain, and a defeat beneath the
// rival's portrait. ?shot=cover|title|victory|defeat&seed=7

import { draftPool } from "./deck-of-the-deep.js";
import { newDuel, seededRng } from "./duel-engine.js";

// The cover: round 4 against the Pearl Auditor, every lane contested,
// three pairs and a run live, counters glowing in hand.
export function stageCoverDuel() {
  const state = newDuel({ mode: "campaign", courtIndex: 2, seed: 7, playerLife: 14, relics: ["pair"] });
  state.round = 4;
  state.score = 1840;
  state.rivalLife = 11;
  state.energy = 2;
  state.maxEnergy = 6;
  state.intent = [
    ["c33", "c7"],   // Coin Golem of the Deep + Lagoon Warden
    ["c25", "c26"],  // Drowned Choir + Midnight Squid
    ["c34"],         // The Pearl Auditor himself
  ];
  state.placed = [
    ["c6", "c2"],    // Fire Coral Duelist + Polyps' Choir — coral pair at home
    ["c27", "c21"],  // Undertow Nun + Angler Confessor — abyss pair at home
    ["c10", "c18"],  // Kelp Matron + Seedling Scout — kelp pair at home
  ];
  state.hand = ["c4", "t7", "t6", "c12", "t3"];
  state.rivalHand = ["c31", "c32", "c3", "c20"];
  state.deck = state.deck.slice(0, 9);
  state.discard = ["c0", "c11", "c22", "t0"];
  state.rivalDeck = state.rivalDeck.slice(0, 8);
  state.log = "Three PAIRS and a RUN are live. One more counter, then clash.";
  return state;
}

export function stageVictory() {
  const state = newDuel({ mode: "campaign", courtIndex: 2, seed: 7, playerLife: 13, relics: ["pair", "bellows"] });
  state.round = 6;
  state.score = 3260;
  state.rivalLife = 0;
  state.phase = "won";
  state.clashReport = { combos: ["PAIR · SHALLOWS", "RUN 2-3-4"], dealt: 9, taken: 2, heal: 2 };
  const picks = draftPool(seededRng(99), 3);
  return { state, picks };
}

export function stageDefeat() {
  const state = newDuel({ mode: "campaign", courtIndex: 4, seed: 7, playerLife: 0, relics: ["shield"] });
  state.round = 7;
  state.score = 2110;
  state.rivalLife = 6;
  state.phase = "lost";
  state.hand = ["c4", "c15", "c28", "c35"];
  state.clashReport = { combos: ["PAIR · TRENCH"], dealt: 3, taken: 11, heal: 0 };
  return state;
}
