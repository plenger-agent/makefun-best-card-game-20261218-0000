// main.js — boot, screen routing, mouse and keyboard. The game is a
// small state machine: title → (duel | campaign | draft | puzzles) →
// table → victory draft or defeat → deeper, or back to the title.
// Screenshots stage themselves from ?shot= scenes in staging.js.

import { cardById, draftPool } from "./deck-of-the-deep.js";
import { COURTS, PUZZLES, RELICS } from "./campaign-courts.js";
import { clash, newDuel, playCard, seededRng, undoPlacement } from "./duel-engine.js";
import { renderDuelTable } from "./render-table.js";
import {
  renderCampaignWonScreen, renderDefeatScreen, renderDraftScreen,
  renderPuzzleScreen, renderTitleScreen, renderVictoryScreen,
} from "./render-screens.js";
import { stageCoverDuel, stageDefeat, stageVictory } from "./staging.js";
import {
  isMuted, playClash, playDeal, playDefeat, playPlace, playTrick,
  playVictory, startDeepDrone, toggleMute,
} from "./sound-forge.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);

const ui = {
  screen: "title", help: false, muted: false, clashing: false,
  draftPicks: [], draftRelic: null, draftTitle: "", draftHeading: "",
  draftNote: "", courtIndex: -1,
};
let state = null;
let run = null; // { mode, courtIndex, playerLife, relics, bonusCards, draftLeft }

function render() {
  if (ui.screen === "title") app.innerHTML = renderTitleScreen(ui);
  else if (ui.screen === "table") app.innerHTML = renderDuelTable(state, ui);
  else if (ui.screen === "draft") app.innerHTML = renderDraftScreen(ui);
  else if (ui.screen === "puzzles") app.innerHTML = renderPuzzleScreen();
  else if (ui.screen === "victory") app.innerHTML = renderVictoryScreen(state, ui);
  else if (ui.screen === "defeat") app.innerHTML = renderDefeatScreen(state);
  else if (ui.screen === "campaign-won") app.innerHTML = renderCampaignWonScreen(state);
}

function startDuel(mode, courtIndex, playerLife) {
  state = newDuel({
    mode, courtIndex, seed: seed + courtIndex * 17 + (run?.bonusCards.length || 0),
    playerLife, relics: run?.relics || [], bonusCards: run?.bonusCards || [],
  });
  ui.courtIndex = courtIndex;
  ui.screen = "table";
  ui.help = false;
  playDeal();
  render();
}

function startMode(mode) {
  startDeepDrone();
  if (mode === "puzzles") { ui.screen = "puzzles"; render(); return; }
  run = { mode, courtIndex: mode === "duel" ? 2 : 0, playerLife: 20, relics: [], bonusCards: [], draftLeft: 3 };
  if (mode === "draft") { openDraftPick(); return; }
  startDuel(mode, run.courtIndex, run.playerLife);
}

function openDraftPick() {
  const rng = seededRng(seed * 31 + run.draftLeft * 101 + run.bonusCards.length);
  ui.draftPicks = draftPool(rng, 3);
  ui.draftRelic = null;
  ui.draftTitle = `DRAFT MODE · PICK ${4 - run.draftLeft} OF 3`;
  ui.draftHeading = "BUILD YOUR CREW";
  ui.draftNote = "Pick 1 of 3, three times, then duel the Pearl Auditor with the crew you built.";
  ui.screen = "draft";
  render();
}

function takeDraftPick(index) {
  if (ui.screen === "draft") {
    const card = ui.draftPicks[index];
    if (!card) return;
    run.bonusCards.push(card.id);
    run.draftLeft -= 1;
    playPlace(false);
    if (run.draftLeft > 0) openDraftPick();
    else startDuel("draft", 2, 20);
    return;
  }
  if (ui.screen === "victory") {
    if (index === "relic" && ui.draftRelic) run.relics.push(ui.draftRelic.id);
    else if (ui.draftPicks[index]) run.bonusCards.push(ui.draftPicks[index].id);
    else return;
    playPlace(true);
    const nextCourt = state.courtIndex + 1;
    if (run.mode === "campaign" && nextCourt >= COURTS.length) {
      ui.screen = "campaign-won";
      render();
      return;
    }
    run.courtIndex = Math.min(nextCourt, COURTS.length - 1);
    run.playerLife = Math.min(20, state.playerLife + 4);
    startDuel(run.mode, run.courtIndex, run.playerLife);
  }
}

function afterClash() {
  ui.clashing = false;
  if (state.phase === "won") {
    playVictory();
    const rng = seededRng(seed * 53 + state.courtIndex * 211 + state.score);
    ui.draftPicks = draftPool(rng, 3);
    const unheld = RELICS.filter((r) => !run.relics.includes(r.id));
    ui.draftRelic = unheld.length && state.courtIndex % 2 === 1
      ? unheld[Math.floor(rng() * unheld.length)] : null;
    ui.screen = "victory";
  } else if (state.phase === "lost") {
    playDefeat();
    ui.screen = "defeat";
  }
  render();
}

function doClash() {
  if (ui.screen !== "table" || ui.clashing) return;
  const report = clash(state);
  if (!report) return;
  ui.clashing = true;
  playClash(report.dealt, report.taken);
  render();
  setTimeout(afterClash, 720);
}

function tryPlay(handIndex, lane) {
  const result = playCard(state, handIndex, lane);
  if (!result.ok) {
    state.log = `Cannot play that: ${result.why}.`;
    render();
    return;
  }
  if (result.kind === "trick") playTrick();
  else playPlace(result.counters);
  if (state.phase !== "play") { setTimeout(afterClash, 500); }
  render();
}

app.addEventListener("click", (event) => {
  startDeepDrone();
  const draftEl = event.target.closest("[data-draft]");
  if (draftEl) {
    const value = draftEl.dataset.draft;
    takeDraftPick(value === "relic" ? "relic" : Number(value));
    return;
  }
  const puzzleEl = event.target.closest("[data-puzzle]");
  if (puzzleEl) {
    const puzzle = PUZZLES[Number(puzzleEl.dataset.puzzle)];
    run = { mode: "puzzles", courtIndex: puzzle.court, playerLife: puzzle.playerLife, relics: [], bonusCards: [], draftLeft: 0 };
    state = newDuel({ mode: "puzzles", courtIndex: puzzle.court, seed: puzzle.seed, playerLife: puzzle.playerLife });
    state.log = `${puzzle.name} — ${puzzle.twist}`;
    ui.screen = "table";
    playDeal();
    render();
    return;
  }
  const actionEl = event.target.closest("[data-action]");
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "help") { ui.help = !ui.help; render(); }
    else if (action === "mute") { ui.muted = toggleMute(); render(); }
    else if (action === "title") { ui.screen = "title"; ui.help = false; render(); }
    else if (action === "clash") doClash();
    else if (action === "undo") { if (undoPlacement(state)) playDeal(); render(); }
    else if (action === "retry") startDuel(run.mode, run.courtIndex, run.mode === "puzzles" ? run.playerLife : 20);
    else if (["duel", "campaign", "draft", "puzzles"].includes(action)) startMode(action);
    return;
  }
  if (ui.screen !== "table" || ui.help) return;
  const handEl = event.target.closest("[data-hand]");
  if (handEl) {
    const index = Number(handEl.dataset.hand);
    const card = cardById(state.hand[index]);
    // Unaimed tricks fire on a second click; units and aimed tricks
    // wait for a lane click (or Q/W/E).
    const aimed = card.kind === "unit" || card.effect === "shield" || card.effect === "weaken";
    if (!aimed && state.selected === index) tryPlay(index, -1);
    else { state.selected = state.selected === index ? -1 : index; playDeal(); render(); }
    return;
  }
  const laneEl = event.target.closest("[data-lane]");
  if (laneEl && state.selected >= 0) tryPlay(state.selected, Number(laneEl.dataset.lane));
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "m") { ui.muted = toggleMute(); render(); return; }
  if (key === "r" && ui.screen !== "title") { ui.screen = "title"; ui.help = false; render(); return; }
  if (ui.screen === "draft" || ui.screen === "victory") {
    if (["1", "2", "3"].includes(key)) takeDraftPick(Number(key) - 1);
    if (key === "4") takeDraftPick("relic");
    return;
  }
  if (ui.screen === "title" && key === " ") { event.preventDefault(); startMode("campaign"); return; }
  if (ui.screen !== "table") return;
  if (key === "h") { ui.help = !ui.help; render(); }
  else if (key === "u") { if (undoPlacement(state)) playDeal(); render(); }
  else if (key === " ") { event.preventDefault(); doClash(); }
  else if (["1", "2", "3", "4", "5", "6", "7"].includes(key)) {
    const index = Number(key) - 1;
    if (state.hand[index]) { state.selected = index; playDeal(); render(); }
  } else if (["q", "w", "e"].includes(key) && state.selected >= 0) {
    tryPlay(state.selected, { q: 0, w: 1, e: 2 }[key]);
  }
});

// Screenshot staging: ?shot=cover|title|victory|defeat renders the
// scene from the game's own state, exactly as a player would see it.
const shot = params.get("shot");
if (shot === "cover") {
  run = { mode: "campaign", courtIndex: 2, playerLife: 14, relics: ["pair"], bonusCards: [], draftLeft: 0 };
  state = stageCoverDuel();
  ui.courtIndex = 2;
  ui.screen = "table";
} else if (shot === "victory") {
  run = { mode: "campaign", courtIndex: 2, playerLife: 13, relics: ["pair", "bellows"], bonusCards: [], draftLeft: 0 };
  const staged = stageVictory();
  state = staged.state;
  ui.draftPicks = staged.picks;
  ui.draftRelic = null;
  ui.courtIndex = 2;
  ui.screen = "victory";
} else if (shot === "defeat") {
  run = { mode: "campaign", courtIndex: 4, playerLife: 0, relics: ["shield"], bonusCards: [], draftLeft: 0 };
  state = stageDefeat();
  ui.courtIndex = 4;
  ui.screen = "defeat";
} else if (shot === "title") {
  ui.courtIndex = 2;
  ui.screen = "title";
}
render();
