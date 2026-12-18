// main.js — wires the screens together: title modes, duel flow, draft picks,
// campaign sailing, keyboard + mouse input, and the ?shot= staging scenes
// the screenshots are taken from (real renders of this same game code).
import { CAPTAINS, starterDeckIds } from './deck.js';
import {
  advanceAfterClash, createDuel, playCardToLane, resolveClash, undoLastPlacement,
} from './duel-rules.js';
import {
  ISLANDS, PUZZLES, createCampaign, draftOffers, islandCaptain, puzzleCaptain,
} from './campaign-map.js';
import {
  renderCampaignMap, renderDraftPick, renderDuelTable, renderEndScreen,
  renderHelpOverlay, renderPuzzleList, renderTitleScreen, renderTopBar,
} from './render-board.js';
import { isMuted, sounds, toggleMute } from './audio-synth.js';

const stage = document.getElementById('stage');
const toast = document.getElementById('toast');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;

const app = {
  screen: 'title',
  duel: null,
  campaign: createCampaign(),
  campaignIsland: null,
  draft: null,
  selected: null,
  clashing: false,
  duelSeed: seed,
};

let toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

const sharedActions = {
  get muted() { return isMuted(); },
  onHelp: () => { sounds.click(); renderHelpOverlay({}); },
  onMute: () => { toggleMute(); render(); },
  onHome: () => { sounds.click(); app.screen = 'title'; app.duel = null; render(); },
};

function startDuel({ captain, strength = 1, mode = 'duel', duelSeed = app.duelSeed, deckBonus = [], playerLife = 20 }) {
  app.duel = createDuel({
    captain, strength, mode, seed: duelSeed,
    playerDeckIds: [...starterDeckIds(), ...deckBonus],
    playerLife,
  });
  app.screen = 'duel';
  app.selected = null;
  sounds.deal();
  render();
}

function startCampaignDuel(islandIndex) {
  const island = ISLANDS[islandIndex];
  app.campaignIsland = islandIndex;
  startDuel({
    captain: islandCaptain(island),
    strength: island.strength,
    mode: 'campaign',
    duelSeed: seed + islandIndex * 37,
    deckBonus: app.campaign.deckBonus,
    playerLife: app.campaign.lifeCarry,
  });
}

function beginDraft(afterPick, tier = 1) {
  app.draft = { offers: draftOffers(seed + app.campaign.cleared * 13, tier), pick: 1, kept: [], afterPick, tier };
  app.screen = 'draft';
  render();
}

function pickDraft(index) {
  const id = app.draft.offers[index];
  if (!id) return;
  sounds.trick();
  app.draft.kept.push(id);
  if (app.draft.pick >= 3 && app.draft.afterPick === 'draft-duel') {
    const kept = app.draft.kept;
    app.draft = null;
    startDuel({ captain: CAPTAINS[2], strength: 3, mode: 'draft', deckBonus: kept });
    return;
  }
  if (app.draft.afterPick === 'campaign') {
    app.campaign.deckBonus.push(id);
    app.draft = null;
    app.screen = 'campaign';
    render();
    return;
  }
  app.draft.pick += 1;
  app.draft.offers = draftOffers(seed + app.draft.pick * 101, app.draft.tier);
  render();
}

function duelActions() {
  return {
    onHandCard(index) {
      const card = app.duel.playerHand[index];
      if (!card) return;
      app.selected = app.selected === index ? null : index;
      sounds.pick();
      render();
    },
    onLane(laneKey) {
      if (app.selected === null) { showToast('Pick a card from your hand first!'); return; }
      playSelectedTo(laneKey);
    },
    onClash: clashNow,
    onUndo() {
      const result = undoLastPlacement(app.duel);
      showToast(result.ok ? result.message : result.reason);
      if (result.ok) sounds.pick();
      app.selected = null;
      render();
    },
  };
}

function playSelectedTo(laneKey) {
  const result = playCardToLane(app.duel, app.selected, laneKey);
  if (!result.ok) { showToast(result.reason); sounds.hurt(); return; }
  app.selected = null;
  if (result.trick) sounds.trick(); else sounds.place();
  showToast(result.message);
  if (app.duel.phase === 'finished') { finishDuel(); return; }
  render();
}

function clashNow() {
  const duel = app.duel;
  if (!duel || duel.phase !== 'planning' || app.clashing) return;
  app.clashing = true;
  sounds.clash();
  render();
  setTimeout(() => {
    const outcome = resolveClash(duel);
    app.clashing = false;
    if (outcome.combos.length > 0) sounds.combo();
    if (outcome.taken > 0) sounds.hurt();
    showToast(`Clash! You deal ${outcome.dealt}, take ${outcome.taken}.`);
    if (duel.phase === 'finished') { finishDuel(); return; }
    advanceAfterClash(duel);
    sounds.deal();
    render();
  }, 750);
}

function finishDuel() {
  const duel = app.duel;
  const won = duel.winner === 'player';
  if (won) sounds.victory(); else sounds.defeat();
  if (duel.mode === 'campaign' && won) {
    app.campaign.cleared = Math.max(app.campaign.cleared, app.campaignIsland + 1);
    app.campaign.lifeCarry = Math.min(20, Math.max(8, duel.playerLife + 4));
    app.campaign.wins += 1;
    app.campaign.totalScore += duel.score;
  }
  app.screen = won ? 'victory' : 'defeat';
  render();
}

function endActions() {
  return {
    onHome: sharedActions.onHome,
    onPrimary() {
      const duel = app.duel;
      if (duel.winner === 'player' && duel.mode === 'campaign') {
        if (app.campaign.cleared >= ISLANDS.length) { app.screen = 'campaign'; render(); return; }
        beginDraft('campaign', 2);
        app.draft.pick = 3; // one reward pick after a campaign win
        render();
        return;
      }
      if (duel.winner === 'player') {
        app.duelSeed += 1;
        startDuel({ captain: CAPTAINS[(CAPTAINS.indexOf(duel.captain) + 1) % CAPTAINS.length], strength: duel.strength + 1, mode: duel.mode });
        return;
      }
      startDuel({ captain: duel.captain, strength: duel.strength, mode: duel.mode, duelSeed: app.duelSeed + 5 });
    },
  };
}

function render() {
  stage.innerHTML = '';
  const labels = {
    title: 'TITLE', duel: app.duel ? `${app.duel.captain.name} · ROUND ${app.duel.round}` : 'DUEL',
    campaign: 'CAMPAIGN MAP', draft: 'DRAFT', puzzles: 'PUZZLES',
    victory: 'VICTORY', defeat: 'DEFEAT',
  };
  renderTopBar(stage, sharedActions, labels[app.screen] ?? 'GALE & GLORY');
  if (app.screen === 'title') {
    renderTitleScreen(stage, {
      onDuel: () => startDuel({ captain: CAPTAINS[2], strength: 2, mode: 'duel' }),
      onCampaign: () => { app.screen = 'campaign'; render(); },
      onDraft: () => beginDraft('draft-duel', 2),
      onPuzzles: () => { app.screen = 'puzzles'; render(); },
    });
  } else if (app.screen === 'duel') {
    renderDuelTable(stage, app.duel, { selected: app.selected, clashing: app.clashing }, duelActions());
  } else if (app.screen === 'campaign') {
    renderCampaignMap(stage, app.campaign, {
      onSail: startCampaignDuel,
      onHome: sharedActions.onHome,
    });
  } else if (app.screen === 'draft') {
    renderDraftPick(stage, app.draft.offers, app.draft.pick, { onPick: pickDraft });
  } else if (app.screen === 'puzzles') {
    renderPuzzleList(stage, {
      onPuzzle: (index) => {
        const puzzle = PUZZLES[index];
        startDuel({ captain: puzzleCaptain(puzzle), strength: puzzle.strength, mode: 'puzzle', duelSeed: puzzle.seed });
      },
      onHome: sharedActions.onHome,
    });
  } else if (app.screen === 'victory' || app.screen === 'defeat') {
    renderEndScreen(stage, app.duel, app.screen === 'victory', endActions());
  }
  window.__galeGlory = {
    screen: app.screen,
    round: app.duel?.round ?? 0,
    playerLife: app.duel?.playerLife ?? 0,
    rivalLife: app.duel?.rivalLife ?? 0,
    handSize: app.duel?.playerHand.length ?? 0,
    score: app.duel?.score ?? 0,
  };
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { renderHelpOverlay({}); return; }
  if (key === 'm') { toggleMute(); render(); return; }
  if (key === 'r') { app.screen = 'title'; app.duel = null; render(); return; }
  if (app.screen === 'title' && (key === ' ' || key === 'enter')) {
    event.preventDefault();
    startDuel({ captain: CAPTAINS[2], strength: 2, mode: 'duel' });
    return;
  }
  if (app.screen === 'draft' && ['1', '2', '3'].includes(key)) { pickDraft(Number(key) - 1); return; }
  if (app.screen !== 'duel') return;
  if (['1', '2', '3', '4', '5'].includes(key)) {
    const index = Number(key) - 1;
    if (app.duel.playerHand[index]) { app.selected = index; sounds.pick(); render(); }
  } else if (key === 'q' || key === 'w' || key === 'e') {
    const laneKey = { q: 'sky', w: 'bloom', e: 'tide' }[key];
    if (app.selected === null) showToast('Pick a card first (1–5), then Q W E for a lane.');
    else playSelectedTo(laneKey);
  } else if (key === ' ') {
    event.preventDefault();
    clashNow();
  } else if (key === 'u') {
    duelActions().onUndo();
  }
});

// ---- ?shot= staging: deterministic scenes built through real duel state ----
function stageCoverDuel() {
  const duel = createDuel({ captain: CAPTAINS[2], strength: 3, seed, mode: 'campaign' });
  duel.round = 4;
  duel.playerLife = 14;
  duel.rivalLife = 11;
  duel.energy = 3;
  duel.energyCap = 6;
  duel.score = 1240;
  duel.rivalHand = ['solar-9', 'bloom-7', 'gale-6'];
  duel.lanes[0].intent = ['solar-8'];            // Sky: 8 + home 1 = 9 threat
  duel.lanes[0].yours = ['tide-6', 'tide-4'];    // pair + tide beats solar
  duel.lanes[1].intent = ['bloom-6'];
  duel.lanes[1].yours = ['solar-5'];             // solar beats bloom
  duel.lanes[2].intent = ['tide-5'];
  duel.lanes[2].yours = ['gale-5'];              // gale beats tide
  duel.playerHand = ['solar-7', 'bloom-8', 'gale-4', 'tide-7', 'trick-squall'];
  app.duel = duel;
  app.screen = 'duel';
  app.selected = 1;
}

function stageEndScreen(won) {
  const duel = createDuel({ captain: CAPTAINS[5], strength: 5, seed, mode: 'campaign' });
  duel.round = 7;
  duel.score = won ? 2840 : 960;
  duel.damageDealt = won ? 26 : 14;
  duel.combosLanded = won ? 6 : 2;
  duel.playerLife = won ? 9 : 0;
  duel.rivalLife = won ? 0 : 7;
  duel.winner = won ? 'player' : 'rival';
  duel.phase = 'finished';
  app.duel = duel;
  app.screen = won ? 'victory' : 'defeat';
}

const shot = params.get('shot');
if (shot === 'cover') stageCoverDuel();
else if (shot === 'victory') stageEndScreen(true);
else if (shot === 'defeat') stageEndScreen(false);
else app.screen = 'title';

render();
window.__galeGloryReady = true;
