// render-screens.js — title, draft, victory and defeat. Each screen
// is a full scene, never a sparse card on a gradient: the title fans
// four painted cards beside its four modes and the eight-court path;
// victory deals the draft 1-of-3 over a rain of pearls; defeat lays
// your fallen hand beneath the rival who kept the deep.

import { cardById } from "./deck-of-the-deep.js";
import { COURTS, MODES, PUZZLES, relicById } from "./campaign-courts.js";
import { paintRivalPortrait } from "./card-art.js";
import { renderCard, renderSuitWheel } from "./render-card.js";

// Rising bubbles and god-rays behind every screen — pure CSS shapes
// seeded here so each screen keeps its own weather.
export function renderDeepBackdrop(seed = 7) {
  let bubbles = "";
  let s = seed * 97 + 13;
  const next = () => { s = (s * 73 + 41) % 9973; return s / 9973; };
  for (let i = 0; i < 26; i++) {
    const left = (next() * 100).toFixed(1);
    const size = (3 + next() * 12).toFixed(0);
    const delay = (next() * 9).toFixed(1);
    const dur = (7 + next() * 8).toFixed(1);
    bubbles += `<span class="bubble" style="left:${left}%;width:${size}px;height:${size}px;animation-delay:${delay}s;animation-duration:${dur}s"></span>`;
  }
  return `<div class="deep-backdrop" aria-hidden="true"><div class="god-rays"></div>${bubbles}<div class="seabed"></div></div>`;
}

function courtPath(current = -1) {
  return `<ol class="court-path">${COURTS.map((court, i) => `
    <li class="${i < current ? "cleared" : i === current ? "current" : ""}">
      <span class="court-node">${i < current ? "✓" : i + 1}</span>
      <span class="court-name">${court.name.replace("THE ", "")}</span>
    </li>`).join("")}</ol>`;
}

export function renderTitleScreen(ui) {
  const fanIds = ["c0", "c24", "c10", "c34"]; // Reef Herald, Drowned Choir, Kelp Matron, Pearl Auditor
  const fan = fanIds.map((id, i) =>
    `<div class="fan-card fan-${i}">${renderCard(cardById(id))}</div>`).join("");
  const modes = MODES.map((mode) => `
    <button class="mode-btn" data-action="${mode.id}">
      <span class="mode-label">${mode.id === "duel" ? "⚔" : mode.id === "campaign" ? "🗺" : mode.id === "draft" ? "🎴" : "🧩"} ${mode.label}</span>
      <span class="mode-note">${mode.note}</span>
    </button>`).join("");
  return `<div class="screen title-screen">
    ${renderDeepBackdrop(7)}
    <header class="title-head">
      <p class="title-kicker">A DUEL OF THE FOUR SUITS · EIGHT COURTS DOWN</p>
      <h1>ABYSSAL COURT</h1>
      <p class="title-sub">Read the rival's intent. Answer it lane by lane. Balance the deep in blood.</p>
    </header>
    <main class="title-main">
      <section class="title-fan">${fan}
        <button class="clash-btn title-start" data-action="campaign">⚔ SINK TO THE FIRST COURT ⚔</button>
        <p class="title-keys">Click a card, then a lane · <b>1–5</b> select · <b>Q W E</b> lanes · <b>Space</b> clash · <b>U</b> undo · <b>H</b> help</p>
      </section>
      <section class="title-panel">
        ${renderSuitWheel()}
        <div class="mode-grid">${modes}</div>
        <div class="title-loop">
          <h3>EACH ROUND</h3>
          <p>1 · Read the face-up <b>INTENT</b>&nbsp;&nbsp; 2 · Answer lane by lane, chase <b>PAIR · RUN · COURT FLUSH</b>&nbsp;&nbsp; 3 · <b>CLASH</b> — lane winners deal the difference</p>
          <p class="title-loop-note">Win a court, draft 1 of 3 cards or a relic, heal, and sink deeper. Your life, deck and relics carry over — a roguelike run to the Hadopelagic King. 40 original cards, synthesised sound, no network.</p>
        </div>
      </section>
    </main>
    <footer class="title-foot">${courtPath(ui.courtIndex ?? -1)}</footer>
  </div>`;
}

export function renderDraftScreen(ui) {
  const picks = ui.draftPicks.map((card, i) =>
    `<div class="draft-pick" data-draft="${i}" role="button" aria-label="Draft ${card.name}">${renderCard(card)}<span class="draft-key">press ${i + 1}</span></div>`).join("");
  const relic = ui.draftRelic ? `
    <div class="draft-pick relic-pick" data-draft="relic" role="button" aria-label="Take relic ${ui.draftRelic.name}">
      <article class="card relic-card"><span class="relic-orb">◉</span><h3>${ui.draftRelic.name}</h3><p>${ui.draftRelic.rule}</p><span class="suit-label">RELIC · BENDS THE RULES</span></article>
      <span class="draft-key">press 4</span>
    </div>` : "";
  return `<div class="screen draft-screen">
    ${renderDeepBackdrop(21)}
    <header class="screen-head">
      <p class="title-kicker">${ui.draftTitle || "DRAFT"}</p>
      <h1 class="screen-title">${ui.draftHeading || "PICK 1 OF 3"}</h1>
      <p class="title-sub">${ui.draftNote || "Every pick bends the next fight."}</p>
    </header>
    <main class="draft-row">${picks}${relic}</main>
    <footer class="title-foot">${courtPath(ui.courtIndex ?? -1)}</footer>
  </div>`;
}

export function renderPuzzleScreen() {
  const rows = PUZZLES.map((puzzle, i) => `
    <button class="puzzle-row" data-puzzle="${i}">
      <span class="puzzle-name">${puzzle.name}</span>
      <span class="puzzle-twist">${puzzle.twist}</span>
      <span class="puzzle-meta">vs ${COURTS[puzzle.court].name} · your life ${puzzle.playerLife}</span>
    </button>`).join("");
  return `<div class="screen puzzle-screen">
    ${renderDeepBackdrop(33)}
    <header class="screen-head">
      <p class="title-kicker">SEEDED CHALLENGE DUELS · THE TWIST PRINTED UP FRONT</p>
      <h1 class="screen-title">PUZZLE DUELS</h1>
      <p class="title-sub">Every intent is face-up, so a puzzle is a pure read: find the counter, the combo, the clash.</p>
    </header>
    <main class="puzzle-list">${rows}</main>
    <button class="undo-btn" data-action="title">↩ BACK TO TITLE</button>
  </div>`;
}

function statStrip(state) {
  const combos = state.clashReport?.combos?.length || 0;
  return `<div class="stat-strip">
    <span><b>${state.score.toLocaleString("en-US")}</b><i>COURT SCORE</i></span>
    <span><b>${state.round}</b><i>ROUNDS</i></span>
    <span><b>${state.playerLife}</b><i>YOUR LIFE LEFT</i></span>
    <span><b>${combos}</b><i>COMBOS LAST CLASH</i></span>
    <span><b>${state.relics.length}</b><i>RELICS HELD</i></span>
  </div>`;
}

export function renderVictoryScreen(state, ui) {
  const next = COURTS[state.courtIndex + 1];
  const draftCards = (ui.draftPicks || []).map((card, i) =>
    `<div class="draft-pick" data-draft="${i}" role="button" aria-label="Draft ${card.name}">${renderCard(card)}<span class="draft-key">press ${i + 1}</span></div>`).join("");
  const pearlRain = Array.from({ length: 18 }, (_, i) =>
    `<span class="pearl-drop" style="left:${(i * 53) % 100}%;animation-delay:${(i % 7) * 0.35}s"></span>`).join("");
  return `<div class="screen victory-screen">
    ${renderDeepBackdrop(45)}<div class="pearl-rain" aria-hidden="true">${pearlRain}</div>
    <header class="screen-head">
      <p class="title-kicker">COURT ${state.courtIndex + 1} OF ${COURTS.length} · ${state.rival.name} FALLS</p>
      <h1 class="screen-title victory-title">⚔ THE COURT BOWS ⚔</h1>
      <p class="title-sub">Draft 1 of 3, heal 4, and sink ${next ? `to <b>${next.name}</b>` : "no deeper — the deep is yours"}.</p>
    </header>
    ${statStrip(state)}
    <main class="draft-row">${draftCards}</main>
    <footer class="title-foot">${courtPath(state.courtIndex + 1)}</footer>
  </div>`;
}

export function renderDefeatScreen(state) {
  const fallen = state.hand.slice(0, 4).map((id, i) =>
    `<div class="fan-card fan-${i}">${renderCard(cardById(id), { fallen: true })}</div>`).join("");
  return `<div class="screen defeat-screen">
    ${renderDeepBackdrop(59)}
    <header class="screen-head">
      <div class="defeat-portrait">${paintRivalPortrait(state.rival, 120)}</div>
      <p class="title-kicker">${state.rival.name} KEEPS COURT ${state.courtIndex + 1}</p>
      <h1 class="screen-title defeat-title">THE DEEP KEEPS YOU</h1>
      <p class="title-sub">“${state.rival.epithet}.” Your hand sinks with you — read the intent once more, and answer it better.</p>
    </header>
    ${statStrip(state)}
    <main class="defeat-fan">${fallen}</main>
    <div class="defeat-actions">
      <button class="clash-btn" data-action="retry">↺ DIVE AGAIN</button>
      <button class="undo-btn" data-action="title">BACK TO TITLE (R)</button>
    </div>
    <footer class="title-foot">${courtPath(state.courtIndex)}</footer>
  </div>`;
}

export function renderCampaignWonScreen(state) {
  return `<div class="screen victory-screen">
    ${renderDeepBackdrop(71)}
    <header class="screen-head">
      <p class="title-kicker">ALL EIGHT COURTS · THE KING'S DESK IS EMPTY</p>
      <h1 class="screen-title victory-title">♛ KEEPER OF THE ABYSSAL COURT ♛</h1>
      <p class="title-sub">You read every intent the deep could lay face-up, and answered them all.</p>
    </header>
    ${statStrip(state)}
    <div class="defeat-actions">
      <button class="clash-btn" data-action="campaign">↺ SINK AGAIN, DEEPER</button>
      <button class="undo-btn" data-action="title">BACK TO TITLE (R)</button>
    </div>
    <footer class="title-foot">${courtPath(COURTS.length)}</footer>
  </div>`;
}
