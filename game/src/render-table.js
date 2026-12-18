// render-table.js — the duel table itself: rival portrait and face-up
// hand across the top, one giant intent warning, three lanes with
// huge clash totals, a live combo banner, and your hand of big
// illustrated cards along the bottom beside the golden CLASH button.
// Hierarchy first: life, intent, lane totals and power numerals must
// read at thumbnail size; the audit maths sits small beneath them.

import { LANES, SUITS, cardById, suitBeats } from "./deck-of-the-deep.js";
import { COURTS, relicById } from "./campaign-courts.js";
import { effectiveCost, laneTotals, liveCombos } from "./duel-engine.js";
import { biggestThreat } from "./rival-minds.js";
import { paintRivalPortrait, suitGlyph } from "./card-art.js";
import { renderCard, renderSuitWheel } from "./render-card.js";

function lifeHearts(life, max) {
  const pct = Math.max(0, Math.min(100, (life / max) * 100));
  return `<span class="life-bar"><span class="life-fill" style="width:${pct}%"></span></span>`;
}

function renderLane(state, totals, i) {
  const lane = LANES[i];
  const t = totals[i];
  const intentCards = state.intent[i].map((id) =>
    renderCard(cardById(id), { intent: true, mini: true })).join("");
  const placedCards = state.placed[i].map((id) =>
    renderCard(cardById(id), { mini: true })).join("");
  const verdict = t.yours > t.rival ? "winning" : t.yours < t.rival ? "losing" : "tied";
  const audit = [...t.parts.map((p) => `you: ${p}`), ...t.rivalParts.map((p) => `rival: ${p}`)]
    .join(" · ") || "no bonuses yet — counter a suit, pair a suit, stand at home";
  return `<section class="lane lane-${lane.suit} ${verdict}" data-lane="${i}" aria-label="${lane.name}">
    <header class="lane-head">${suitGlyph(lane.suit, 20)}<h3>${lane.name}</h3><span class="lane-note">${lane.note} · key ${lane.key}</span></header>
    <div class="lane-row intent-row">${intentCards || `<div class="empty-slot">no intent</div>`}</div>
    <div class="clash-line"><span class="lane-total yours">${t.yours}</span><span class="clash-word">— CLASH —</span><span class="lane-total rival">${t.rival}</span></div>
    <div class="lane-row placed-row">${placedCards || `<div class="empty-slot">play here (${lane.key})</div>`}</div>
    <footer class="lane-audit">${audit}</footer>
  </section>`;
}

function countersIntent(state, card) {
  return state.intent.some((laneCards) =>
    laneCards.some((id) => suitBeats(card.suit, cardById(id).suit)));
}

export function renderDuelTable(state, ui) {
  const totals = laneTotals(state);
  const combos = liveCombos(state);
  const threat = biggestThreat(state, totals);
  const rival = state.rival;
  const courtLabel = state.mode === "campaign"
    ? `COURT ${state.courtIndex + 1} OF ${COURTS.length}`
    : state.mode === "puzzles" ? "PUZZLE DUEL" : state.mode === "draft" ? "DRAFT DUEL" : "SINGLE DUEL";
  const rivalHand = state.rivalHand.slice(0, 4).map((id) =>
    renderCard(cardById(id), { mini: true, hideCost: true })).join("");
  const hand = state.hand.map((id, i) => {
    const card = cardById(id);
    const cost = effectiveCost(state, card);
    return renderCard(card, {
      selected: state.selected === i,
      counters: card.kind === "unit" && countersIntent(state, card),
      unaffordable: cost > state.energy,
      cost,
      attrs: `data-hand="${i}" role="button" aria-label="Play ${card.name}"`,
    });
  }).join("");
  const energyGems = Array.from({ length: state.maxEnergy }, (_, i) =>
    `<span class="gem ${i < state.energy ? "lit" : "spent"}">◆</span>`).join("");
  const comboBanner = combos.length
    ? combos.map((c) => `<span class="combo-chip">✦ COMBO — ${c.name} +${c.bonus}${c.heal ? `, heal ${c.heal}` : ""}</span>`).join("")
    : `<span class="combo-chip dim">Combos: PAIR two of a suit in a lane +2 · RUN three powers in a row +3 &amp; heal · COURT FLUSH one suit in all three lanes +4</span>`;
  const relicStrip = state.relics.length
    ? `<div class="relic-strip">${state.relics.map((id) => {
        const r = relicById(id);
        return `<span class="relic-chip" title="${r.rule}">◉ ${r.name}</span>`;
      }).join("")}</div>`
    : "";
  return `<div class="table ${ui.clashing ? "clashing" : ""}">
    <header class="table-top">
      <div class="rival-plate">
        <div class="portrait">${paintRivalPortrait(rival, 76)}</div>
        <div class="plate-text">
          <h2>${rival.name}</h2>
          <p>${rival.epithet}</p>
          <div class="life-line"><span class="heart">♥</span><b class="life-num">${state.rivalLife}</b><span class="life-max">/ ${state.rivalMax} LIFE</span>${lifeHearts(state.rivalLife, state.rivalMax)}</div>
        </div>
        <div class="rival-hand"><span class="rival-hand-label">RIVAL HAND · FACE-UP</span><div class="rival-hand-cards">${rivalHand}</div></div>
      </div>
      <div class="table-centre">
        <div class="court-label">${courtLabel} · ROUND ${state.round}</div>
        <div class="score-label">COURT SCORE <b>${state.score.toLocaleString("en-US")}</b></div>
        ${renderSuitWheel()}
      </div>
      <div class="table-tools">
        <button class="tool-btn" data-action="help">? HELP</button>
        <button class="tool-btn" data-action="mute">${ui.muted ? "♪ OFF" : "♪ ON"}</button>
        <button class="tool-btn" data-action="title">↺ TITLE</button>
      </div>
    </header>
    <div class="intent-banner">⚠ RIVAL INTENT — FACE-UP, COUNTER IT&nbsp;&nbsp;·&nbsp;&nbsp;${LANES[threat.lane].name} threatens <b>${threat.total}</b> — counter with ${suitGlyph(threat.counter, 18)} <b>${SUITS[threat.counter].label} (+2)</b></div>
    <main class="lanes">${LANES.map((_, i) => renderLane(state, totals, i)).join("")}</main>
    <div class="combo-banner">${comboBanner}</div>
    <footer class="table-bottom">
      <div class="player-plate">
        <div class="player-name">YOU — KEEPER OF THE COURT</div>
        <div class="life-line"><span class="heart">♥</span><b class="life-num">${state.playerLife}</b><span class="life-max">/ ${state.playerMax} LIFE</span></div>
        <div class="energy-line">ENERGY ${state.energy}/${state.maxEnergy} ${energyGems}</div>
        <div class="deck-line">DECK ${state.deck.length} · DISCARD ${state.discard.length} · RIVAL DECK ${state.rivalDeck.length}</div>
        ${relicStrip}
      </div>
      <div class="hand">${hand}</div>
      <div class="clash-box">
        <p class="table-log">${state.log}</p>
        <button class="clash-btn" data-action="clash">⚔ CLASH ⚔</button>
        <button class="undo-btn" data-action="undo">↩ UNDO PLACEMENT (U)</button>
      </div>
    </footer>
    ${ui.help ? renderHelpOverlay() : ""}
  </div>`;
}

export function renderHelpOverlay() {
  return `<div class="help-overlay" data-action="help">
    <div class="help-card">
      <h2>HOW THE COURT IS WON</h2>
      <p><b>1 · Read the intent.</b> The rival's whole plan sits face-up in red INTENT cards, and its hand is face-up too. The banner names the scariest lane and the suit that counters it.</p>
      <p><b>2 · Answer lane by lane.</b> Energy grows each round (3 → 8). Play units to the Shallows, the Trench and the Garden; tricks fire at once. A beating suit hits +2, a card at home stands +1, and every lane total prints its maths.</p>
      <p><b>3 · Chase combos.</b> PAIR two of a suit in a lane (+2), RUN three consecutive powers across your side (+3 and heal 2), COURT FLUSH one suit in all three lanes (+4). Undo is free until you clash.</p>
      <p><b>4 · Clash.</b> Each lane's winner deals the difference to the loser's life; an unopposed lane deals full power.</p>
      <p><b>5 · Sink deeper.</b> Campaign: eight courts, draft 1 of 3 after every win, relics bend the rules, life and deck carry over. Draft and Puzzle modes stand alone.</p>
      <p class="help-keys">Click a card, then a lane · <b>1–5</b> select · <b>Q W E</b> lanes · <b>Space</b> clash · <b>U</b> undo · <b>H</b> help · <b>M</b> mute · <b>R</b> title</p>
      <button class="clash-btn small" data-action="help">BACK TO THE TABLE</button>
    </div>
  </div>`;
}
