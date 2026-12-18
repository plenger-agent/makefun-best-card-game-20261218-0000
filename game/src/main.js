// main.js — input and flow for EMBER LEDGER. Owns the campaign state and
// the transient UI state (selection, help, clash flashes), routes clicks
// and keys into duel.js rules, and re-renders through render-table.js.
// The clash is the one staged moment: lanes flash, damage floats off the
// life totals, then the next round is dealt with a paper snap.

import { DRAFT_POOL, freshCard } from './cards.js';
import {
  newCampaign, startDuel, beginRound, playCard, undoPlacement,
  resolveClash, duelOutcome, settleDuelWin, applyDraftPick, canAfford, shuffle,
} from './duel.js';
import { renderTitle, renderDuel, renderDraft, renderEnd, renderHelp, floatingNumber, confettiBurst } from './render-table.js';
import { stageScene } from './staging.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const stage = document.getElementById('stage');
const app = document.getElementById('app');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;

let game = newCampaign(seed);
let ui = { selectedUid: null, helpOpen: false, clashFlash: null, justPlacedUid: null, dealtUids: null, muted: false };
let draftPreview = ['magma-tithe', 'relic-bellows', 'ledger-king'].map(freshCard);

function fitStageToWindow() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStageToWindow);
fitStageToWindow();

function render() {
  ui.muted = isMuted();
  if (game.screen === 'title') renderTitle(app, game, handlers, draftPreview);
  else if (game.screen === 'duel') renderDuel(app, game, ui, handlers);
  else if (game.screen === 'draft') renderDraft(app, game, handlers);
  else renderEnd(app, game, handlers);
  if (ui.helpOpen) renderHelp(app, handlers);
  status.textContent = game.message || '';
}

function selectedCard() {
  return game.duel?.playerHand.find((c) => c.uid === ui.selectedUid) || null;
}

function dealAnimation() {
  ui.dealtUids = new Set(game.duel.playerHand.map((c) => c.uid));
  game.duel.playerHand.forEach((_, i) => setTimeout(() => sfx.deal(), i * 80));
  setTimeout(() => { ui.dealtUids = null; }, 900);
}

function offerDraft() {
  const pool = DRAFT_POOL.filter((id) => {
    const card = freshCard(id);
    return card.kind !== 'relic' || !game.relics.includes(card.effect);
  });
  game.draftOffer = shuffle([...pool], game.rng).slice(0, 3).map(freshCard);
}

// After any life change, settle the duel if someone has fallen.
function checkDuelEnd() {
  const outcome = duelOutcome(game);
  if (!outcome) return false;
  game.duel.phase = 'over';
  if (outcome === 'defeat') {
    game.screen = 'defeat';
    sfx.defeat();
  } else {
    const next = settleDuelWin(game);
    if (next === 'victory') {
      sfx.victory();
      render();
      confettiBurst(stage);
      return true;
    }
    offerDraft();
    sfx.draft();
  }
  render();
  return true;
}

const handlers = {
  onStart() {
    game = newCampaign(seed + Math.floor(Math.random() * 100000));
    startDuel(game);
    ui.selectedUid = null;
    sfx.draft();
    render();
    dealAnimation();
    render();
  },
  onRestart() {
    ui = { ...ui, selectedUid: null, helpOpen: false, clashFlash: null };
    game = newCampaign(seed + Math.floor(Math.random() * 100000));
    render();
  },
  onSelectCard(card) {
    if (game.duel.phase !== 'play') return;
    if (!canAfford(game, card)) {
      game.message = `${card.name} costs ${card.cost} — you have ${game.duel.energy} energy.`;
      sfx.hurt();
      render();
      return;
    }
    ui.selectedUid = ui.selectedUid === card.uid ? null : card.uid;
    if (ui.selectedUid) sfx.select();
    game.message = ui.selectedUid
      ? `${card.name} in hand — choose a lane (Q / W / E).`
      : game.message;
    render();
  },
  onLane(lane) {
    const card = selectedCard();
    if (!card || game.duel.phase !== 'play') return;
    const wasUnit = card.kind === 'unit';
    const line = playCard(game, card, lane);
    if (!line) return;
    game.message = line;
    ui.selectedUid = null;
    ui.justPlacedUid = wasUnit ? card.uid : null;
    if (card.effect === 'burn') sfx.burn();
    else if (wasUnit) sfx.place();
    else sfx.trick();
    render();
    setTimeout(() => { ui.justPlacedUid = null; }, 300);
    if (game.duel.rivalLife <= 0) setTimeout(checkDuelEnd, 450);
  },
  onUndo() {
    const line = undoPlacement(game);
    if (line) { game.message = line; sfx.select(); render(); }
  },
  onClash() {
    const d = game.duel;
    if (!d || d.phase !== 'play') return;
    d.phase = 'clashing';
    ui.selectedUid = null;
    const { results, damageToRival, damageToPlayer, combos } = resolveClash(game);
    ui.clashFlash = results.map((r) => (r.diff > 0 ? 'flash-win' : r.diff < 0 ? 'flash-lose' : null));
    sfx.clash();
    if (combos.length) setTimeout(() => sfx.combo(), 250);
    game.message = combos.length
      ? `CLASH! ${combos.map((c) => c.label).join(' · ')}`
      : 'CLASH! The lanes settle their accounts.';
    render();
    stage.classList.add('shaking');
    setTimeout(() => stage.classList.remove('shaking'), 450);
    if (damageToRival > 0) floatingNumber(stage, `-${damageToRival}`, 560, 58, '#a8ec7a');
    if (damageToPlayer > 0) { floatingNumber(stage, `-${damageToPlayer}`, 120, 470, '#ff8a7a'); sfx.hurt(); }
    setTimeout(() => {
      ui.clashFlash = null;
      if (checkDuelEnd()) return;
      beginRound(game);
      render();
      dealAnimation();
      render();
    }, 1400);
  },
  onDraft(card) {
    sfx.draft();
    applyDraftPick(game, card);
    ui.selectedUid = null;
    game.message = `${card.name} joins the ledger. ${game.duel.rival.name} awaits — ${game.duel.rival.taunt}`;
    render();
    dealAnimation();
    render();
  },
  onHelp() { ui.helpOpen = !ui.helpOpen; sfx.select(); render(); },
  onMute() { toggleMute(); render(); },
};

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') return handlers.onHelp();
  if (key === 'escape' && ui.helpOpen) return handlers.onHelp();
  if (ui.helpOpen) return;
  if (key === 'm') return handlers.onMute();
  if (key === 'r') return handlers.onRestart();
  if (game.screen === 'title' && (key === ' ' || key === 'enter')) {
    event.preventDefault();
    return handlers.onStart();
  }
  if (game.screen === 'draft' && ['1', '2', '3'].includes(key)) {
    const card = game.draftOffer[Number(key) - 1];
    if (card) handlers.onDraft(card);
    return;
  }
  if (game.screen !== 'duel') return;
  if (['1', '2', '3', '4', '5'].includes(key)) {
    const card = game.duel.playerHand[Number(key) - 1];
    if (card) handlers.onSelectCard(card);
  } else if (key === 'q') handlers.onLane(0);
  else if (key === 'w') handlers.onLane(1);
  else if (key === 'e') handlers.onLane(2);
  else if (key === 'u') handlers.onUndo();
  else if (key === ' ') { event.preventDefault(); handlers.onClash(); }
});

// Screenshot staging: ?shot=cover|title|victory|defeat builds the scene
// through real state and freezes animation so the render is exact.
const shot = params.get('shot');
if (shot) {
  const staged = stageScene(shot, seed);
  if (staged) {
    game = staged.game;
    if (staged.ui) ui = { ...ui, ...staged.ui };
    if (staged.draftPreview) draftPreview = staged.draftPreview;
    stage.classList.add('still');
  }
}
render();
window.__emberLedgerReady = true;
// A read-only handle for smoke tests: lets a headless driver confirm the
// screen, life totals and hand after real clicks, without reaching into
// module scope. The game itself never reads it back.
window.__emberLedger = {
  get screen() { return game.screen; },
  get playerLife() { return game.playerLife; },
  get rivalLife() { return game.duel ? game.duel.rivalLife : null; },
  get handSize() { return game.duel ? game.duel.playerHand.length : 0; },
  get round() { return game.duel ? game.duel.round : 0; },
  get score() { return game.score; },
};
