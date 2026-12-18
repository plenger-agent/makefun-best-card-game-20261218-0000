// main.js — screen flow, mouse + keyboard input, and ?shot= staging scenes
// used to take the entry's screenshots from the game's own code.
import { CAPTAINS } from "./deck.js";
import { clash, drawCards, newDuel, playCrew, playTrick, undoLast } from "./duel-rules.js";
import { planIntent } from "./rival-ai.js";
import { ISLANDS, PUZZLES, draftOffers } from "./campaign-map.js";
import { draftHtml, duelHtml, endHtml, helpHtml, mapHtml, puzzlesHtml, titleHtml } from "./render-board.js";
import { sfx } from "./audio-synth.js";

const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);

const ui = { screen: "title", selectedId: null, message: "", help: false, modeLabel: "DUEL", nextAction: null, nextLabel: "", campaignNote: "" };
let duel = null;
let campaign = null;   // { island, life, extraCards }
let draft = null;      // { picksLeft, chosen, after }
let lastStart = null;  // how to rematch the current duel

function render() {
  let html = "";
  if (ui.screen === "title") html = titleHtml();
  else if (ui.screen === "duel") html = duelHtml(duel, ui);
  else if (ui.screen === "map") html = mapHtml(campaign);
  else if (ui.screen === "draft") html = draftHtml(draft.offers, draft.total - draft.picksLeft + 1, draft.total, draft.heading);
  else if (ui.screen === "puzzles") html = puzzlesHtml();
  else if (ui.screen === "end") html = endHtml(duel, ui);
  root.innerHTML = html + (ui.help ? helpHtml() : "");
}

function toast(message) {
  ui.message = message;
  render();
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { ui.message = ""; if (ui.screen === "duel") render(); }, 2600);
}

function beginDuel(opts, modeLabel, afterEnd) {
  duel = newDuel(opts);
  lastStart = { opts, modeLabel, afterEnd };
  ui.screen = "duel";
  ui.selectedId = null;
  ui.modeLabel = modeLabel;
  ui.nextAction = null;
  ui.campaignNote = "";
  sfx.deal();
  render();
}

function finishDuel() {
  ui.screen = "end";
  if (duel.over === "victory") sfx.fanfare(); else sfx.dirge();
  if (lastStart?.afterEnd) lastStart.afterEnd(duel);
  render();
}

function doClash() {
  if (ui.screen !== "duel" || duel.over) return;
  const result = clash(duel);
  ui.selectedId = null;
  sfx.clash();
  if (result.toPlayer > result.toRival) setTimeout(() => sfx.hurt(), 180);
  if (duel.over) finishDuel();
  else { sfx.deal(); render(); }
}

function pickCard(cardId) {
  const card = duel.hand.find((c) => c.id === cardId);
  if (!card) return;
  if (card.kind === "trick") {
    const err = playTrick(duel, cardId);
    if (err) return toast(err);
    sfx.trick();
    ui.selectedId = null;
    if (duel.over) return finishDuel();
    return render();
  }
  ui.selectedId = ui.selectedId === cardId ? null : cardId;
  render();
}

function playToLane(laneIndex) {
  if (!ui.selectedId) return toast("Pick a card from your hand first.");
  const err = playCrew(duel, ui.selectedId, laneIndex);
  if (err) return toast(err);
  sfx.snap();
  ui.selectedId = null;
  render();
}

// ---- mode starters -------------------------------------------------------
function startQuickDuel() {
  const captain = CAPTAINS[Math.floor(Math.random() * CAPTAINS.length)];
  beginDuel({ captain, seed: Math.floor(Math.random() * 1e9) }, "⚔ DUEL");
}
function startCampaign() {
  campaign = { island: 0, life: 24, extraCards: [] };
  ui.screen = "map";
  render();
}
function sailTo(islandIndex) {
  const isle = ISLANDS[islandIndex];
  beginDuel(
    { captain: isle.captain, seed: isle.seed, playerLife: campaign.life, extraCards: campaign.extraCards, strength: isle.strength },
    `🗺 ISLAND ${islandIndex + 1}/12`,
    (finished) => {
      if (finished.over === "victory") {
        campaign.life = Math.min(30, finished.playerLife + 4);
        campaign.island = islandIndex + 1;
        if (campaign.island >= ISLANDS.length) {
          ui.campaignNote = "🏆 All twelve islands conquered — Admiral of the whole sky-harbour!";
          ui.nextAction = "campaign"; ui.nextLabel = "🗺 Sail again";
        } else {
          ui.campaignNote = `Island conquered! +4 life (now ❤ ${campaign.life}), then draft a card.`;
          ui.nextAction = "campaign-draft"; ui.nextLabel = "🎴 Draft & sail on";
        }
      } else {
        ui.campaignNote = `The voyage ends at ${isle.name}.`;
        ui.nextAction = "campaign"; ui.nextLabel = "🗺 New voyage";
      }
    },
  );
}
function startDraft(heading, total, after) {
  draft = { heading, total, picksLeft: total, chosen: [], offers: draftOffers(seed + total * 31 + Math.floor(Math.random() * 999)), after };
  ui.screen = "draft";
  render();
}
function chooseDraft(index) {
  const card = draft.offers[index];
  if (!card) return;
  draft.chosen.push(card.name);
  draft.picksLeft -= 1;
  sfx.snap();
  if (draft.picksLeft > 0) {
    draft.offers = draftOffers(seed + draft.chosen.length * 977 + Math.floor(Math.random() * 999));
    return render();
  }
  const { chosen, after } = draft;
  draft = null;
  after(chosen);
}

// ---- input ---------------------------------------------------------------
root.addEventListener("click", (event) => {
  const actionEl = event.target.closest("[data-action]");
  const cardEl = event.target.closest("[data-card-id]");
  const laneEl = event.target.closest("[data-lane]");
  if (ui.help) { ui.help = false; return render(); }
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "duel") return startQuickDuel();
    if (action === "campaign") return startCampaign();
    if (action === "sail") return sailTo(Number(actionEl.dataset.island));
    if (action === "campaign-draft") {
      return startDraft("Victory draft — grow your crew", 1, (chosen) => {
        campaign.extraCards.push(...chosen);
        ui.screen = "map"; render();
      });
    }
    if (action === "draft") {
      return startDraft("Draft your crew", 3, (chosen) => {
        const captain = CAPTAINS[2 + Math.floor(Math.random() * 4)];
        beginDuel({ captain, seed: Math.floor(Math.random() * 1e9), extraCards: chosen }, "🎴 DRAFT DUEL");
      });
    }
    if (action === "puzzles") { ui.screen = "puzzles"; return render(); }
    if (action === "puzzle") {
      const p = PUZZLES[Number(actionEl.dataset.puzzle)];
      return beginDuel({ captain: p.captain, seed: p.seed, playerLife: p.playerLife, twist: p.twist }, `🧩 ${p.name}`);
    }
    if (action === "clash") return doClash();
    if (action === "undo") {
      const err = undoLast(duel);
      return err ? toast(err) : render();
    }
    if (action === "rematch" && lastStart) return beginDuel(lastStart.opts, lastStart.modeLabel, lastStart.afterEnd);
    if (action === "title") { ui.screen = "title"; return render(); }
  }
  if (ui.screen === "draft" && cardEl) {
    const index = draft.offers.findIndex((c) => c.id === Number(cardEl.dataset.cardId));
    if (index >= 0) return chooseDraft(index);
  }
  if (ui.screen === "duel") {
    if (cardEl && duel.hand.some((c) => c.id === Number(cardEl.dataset.cardId))) {
      return pickCard(Number(cardEl.dataset.cardId));
    }
    if (laneEl) return playToLane(Number(laneEl.dataset.lane));
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") { ui.help = !ui.help; return render(); }
  if (key === "m") { toast(sfx.toggleMute() ? "🔇 Muted" : "🔊 Sound on"); return; }
  if (key === "r" && ui.screen !== "title") { ui.screen = "title"; return render(); }
  if (ui.screen === "title" && key === " ") { event.preventDefault(); return startQuickDuel(); }
  if (ui.screen === "draft" && ["1", "2", "3"].includes(key)) return chooseDraft(Number(key) - 1);
  if (ui.screen !== "duel") return;
  if (key === " ") { event.preventDefault(); return doClash(); }
  if (key === "u") { const err = undoLast(duel); return err ? toast(err) : render(); }
  if (["1", "2", "3", "4", "5"].includes(key)) {
    const card = duel.hand[Number(key) - 1];
    if (card) pickCard(card.id);
    return;
  }
  const laneKeys = { q: 0, w: 1, e: 2 };
  if (key in laneKeys) playToLane(laneKeys[key]);
});

// ---- screenshot staging (?shot=cover|title|victory|defeat) ---------------
function stageShot(name) {
  if (name === "title") { ui.screen = "title"; return render(); }
  // A mid-duel cover: rival intent face-up, two answers already played,
  // a glowing counter in hand, life totals and the banner all readable.
  beginDuel({ captain: CAPTAINS[5], seed, strength: 3 }, "⚔ DUEL vs ADMIRAL GLORY");
  duel.round = 4;
  duel.maxEnergy = 6; duel.energy = 3;
  duel.playerLife = 17; duel.rivalLife = 19;
  // Re-plan the intent at round-4 budget so the cover shows a real threat.
  for (const lane of duel.lanes) lane.theirs = [];
  planIntent(duel);
  duel.log[0] = "Round 4 — Admiral Glory shows the plan. Counter the red intent!";
  const playable = duel.hand.filter((c) => c.kind === "crew").sort((a, b) => a.cost - b.cost);
  for (const [i, card] of playable.slice(0, 2).entries()) {
    duel.energy += card.cost;
    playCrew(duel, card.id, i === 0 ? 0 : 2);
  }
  duel.energy = 3;
  drawCards(duel, 2); // full five-card hand for the cover
  if (name === "victory" || name === "defeat") {
    duel.over = name;
    duel.playerLife = name === "victory" ? 9 : 0;
    duel.rivalLife = name === "victory" ? 0 : 12;
    ui.screen = "end";
  }
  render();
}

const shot = params.get("shot");
if (shot) stageShot(shot);
else render();
