// render-board.js — every screen: title, duel table, campaign map, draft,
// puzzle list and the win / loss flourishes. Reads state, emits HTML strings.
import { CAPTAINS, LANES, SUITS, counterOf } from "./deck.js";
import { biggestThreat, flushSuit, lanePower } from "./duel-rules.js";
import { ISLANDS, PUZZLES } from "./campaign-map.js";
import { cardHtml, suitEmblem } from "./render-hand.js";

function lifeBar(label, life, max, hue) {
  const pct = Math.max(0, Math.min(100, (life / max) * 100));
  return `<div class="life-wrap"><span class="life-label">${label}</span>
    <div class="life-track"><div class="life-fill" style="width:${pct}%;background:${hue}"></div></div>
    <span class="life-num">❤ ${life}</span></div>`;
}

export function titleHtml() {
  const captains = CAPTAINS.map((c) =>
    `<div class="captain-chip" style="--hue:${c.hue}"><span class="captain-face">${c.face}</span>
     <b>${c.name}</b><i>${c.title}</i></div>`).join("");
  const wheel = ["solar", "bloom", "gale", "tide"].map((k) =>
    `<span class="wheel-suit" style="--suit:${SUITS[k].colour}">${suitEmblem(k, 30)} ${SUITS[k].name}</span>`).join(`<span class="wheel-arrow">beats ▸</span>`);
  return `<section class="screen title-screen">
    <div class="title-sun">☀</div>
    <h1 class="game-title">GALE <span>&amp;</span> GLORY</h1>
    <p class="tagline">Sky-captain card duels where the rival's whole plan is <b>face-up</b>.<br>
    Read the red INTENT, answer with the counter suit, chase combos, clash!</p>
    <div class="wheel">${wheel}<span class="wheel-arrow">beats ▸ Solar</span></div>
    <nav class="mode-row">
      <button class="mode-btn primary" data-action="duel">⚔ DUEL<small>one captain, one table</small></button>
      <button class="mode-btn" data-action="campaign">🗺 CAMPAIGN<small>12 islands, draft as you sail</small></button>
      <button class="mode-btn" data-action="draft">🎴 DRAFT<small>pick 1 of 3, three times</small></button>
      <button class="mode-btn" data-action="puzzles">🧩 PUZZLES<small>seeded twists, printed up front</small></button>
    </nav>
    <div class="captain-row">${captains}</div>
    <p class="title-keys">Click a card, then a lane · <kbd>1</kbd>–<kbd>5</kbd> select · <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> lanes ·
    <kbd>Space</kbd> clash · <kbd>U</kbd> undo · <kbd>H</kbd> help · <kbd>M</kbd> mute</p>
  </section>`;
}

function laneHtml(state, laneIndex, selectedCard) {
  const lane = LANES[laneIndex];
  const mine = lanePower(state, laneIndex, "mine");
  const theirs = lanePower(state, laneIndex, "theirs");
  const diff = mine.total - theirs.total;
  const verdict = diff > 0 ? `<span class="diff win">YOU +${diff}</span>`
    : diff < 0 ? `<span class="diff lose">RIVAL +${-diff}</span>`
    : `<span class="diff tie">EVEN</span>`;
  const intentCards = state.lanes[laneIndex].theirs
    .map((c) => cardHtml(c, { size: "lane", intent: true })).join("") || `<div class="empty-slot">no intent</div>`;
  const myCards = state.lanes[laneIndex].mine
    .map((c) => cardHtml(c, { size: "lane" })).join("") || `<div class="empty-slot mine">play here ${["(Q)", "(W)", "(E)"][laneIndex]}</div>`;
  const shield = state.lanes[laneIndex].shield ? ` 🛡+${state.lanes[laneIndex].shield}` : "";
  const slack = state.lanes[laneIndex].slack ? ` −${state.lanes[laneIndex].slack}` : "";
  return `<div class="lane" data-lane="${laneIndex}" style="--tint:${lane.tint}">
    <div class="lane-head">${lane.icon} ${lane.name} <small>home: ${SUITS[lane.home].name} +1</small></div>
    <div class="lane-row intent-row"><span class="row-tag intent-tag">INTENT ${theirs.total}${slack}</span>${intentCards}</div>
    <div class="lane-vs">${verdict}</div>
    <div class="lane-row mine-row ${selectedCard ? "awaiting" : ""}"><span class="row-tag mine-tag">YOURS ${mine.total}${shield}</span>${myCards}</div>
  </div>`;
}

export function duelHtml(state, ui) {
  const threat = biggestThreat(state);
  const threatLane = LANES[threat.laneIndex];
  const counter = threat.dominantSuit ? counterOf(threat.dominantSuit) : null;
  const flush = flushSuit(state);
  const selected = state.hand.find((c) => c.id === ui.selectedId) || null;
  const hand = state.hand.map((card, i) => {
    const glows = card.kind === "crew" && state.lanes.some((lane) =>
      lane.theirs.some((f) => SUITS[card.suit].beats === f.suit));
    return `<div class="hand-slot"><span class="hand-key">${i + 1}</span>${cardHtml(card, {
      size: "hand", selected: ui.selectedId === card.id,
      counterGlow: glows, affordable: card.cost <= state.energy,
    })}</div>`;
  }).join("");
  const comboHints = [];
  if (flush) comboHints.push(`🌈 HARBOUR FLUSH of ${SUITS[flush].name} ready: +4 on clash!`);
  comboHints.push("PAIR same suit in a lane +2 · RUN of 3 powers +3 & heal 2 · counter suit +2 · home lane +1");
  return `<section class="screen duel-screen">
    <header class="duel-head">
      <div class="captain-card rival" style="--hue:${state.captain.hue}">
        <span class="captain-face big">${state.captain.face}</span>
        <div><b>${state.captain.name}</b><i>${state.captain.title} — ${state.captain.blurb}</i></div>
        ${lifeBar("RIVAL", state.rivalLife, state.captain.life, state.captain.hue)}
      </div>
      <div class="round-badge">ROUND ${state.round}<small>${ui.modeLabel}</small></div>
      <div class="captain-card you">
        <span class="captain-face big">⚓</span>
        <div><b>YOU, Captain</b><i>Read the intent. Answer it.</i></div>
        ${lifeBar("YOU", state.playerLife, Math.max(24, state.playerLife), "#0284c7")}
      </div>
    </header>
    <div class="intent-banner">⚠ RIVAL INTENT FACE-UP — biggest threat: <b>${threatLane.name}</b> at <b>${threat.power}</b>
      ${counter ? `· counter it with <b style="color:${SUITS[counter].colour}">${SUITS[counter].glyph} ${SUITS[counter].name}</b> (+2)` : ""}</div>
    <div class="lanes">${LANES.map((_, li) => laneHtml(state, li, selected)).join("")}</div>
    <div class="combo-strip">${comboHints.join(" &nbsp;·&nbsp; ")}</div>
    <footer class="hand-row">
      <div class="energy-orb">⚡<b>${state.energy}</b><small>energy</small></div>
      <div class="hand">${hand || `<div class="empty-slot">hand empty — clash!</div>`}</div>
      <div class="duel-actions">
        <button class="clash-btn" data-action="clash">⚔ CLASH!<small>Space</small></button>
        <button class="small-btn" data-action="undo">↩ Undo (U)</button>
        <button class="small-btn" data-action="title">⌂ Title (R)</button>
      </div>
    </footer>
    ${ui.message ? `<div class="toast">${ui.message}</div>` : ""}
    <div class="log-line">${state.log[0] || ""}</div>
  </section>`;
}

export function mapHtml(progress) {
  const islands = ISLANDS.map((isle, i) => {
    const state = i < progress.island ? "done" : i === progress.island ? "next" : "locked";
    return `<button class="island ${state}" data-action="sail" data-island="${i}" ${state !== "next" ? "disabled" : ""}>
      <span class="island-num">${i + 1}</span><span class="island-face">${isle.captain.face}</span>
      <b>${isle.name}</b><small>${isle.captain.name} · strength +${isle.strength}</small>
      ${state === "done" ? "<em>✓ conquered</em>" : state === "next" ? "<em>⚔ sail here</em>" : "<em>🔒</em>"}
    </button>`;
  }).join("");
  return `<section class="screen map-screen">
    <h2 class="screen-title">🗺 The Twelve-Isle Campaign</h2>
    <p class="screen-sub">Life carries between islands (you have ❤ ${progress.life}). Draft a card after every victory. Lose once and the voyage ends.</p>
    <div class="island-grid">${islands}</div>
    <button class="small-btn" data-action="title">⌂ Back to title</button>
  </section>`;
}

export function draftHtml(offers, pickNumber, totalPicks, heading) {
  const cards = offers.map((card, i) =>
    `<div class="draft-slot"><span class="hand-key">${i + 1}</span>${cardHtml(card, { size: "draft" })}</div>`).join("");
  return `<section class="screen draft-screen">
    <h2 class="screen-title">🎴 ${heading}</h2>
    <p class="screen-sub">Pick ${pickNumber} of ${totalPicks} — click a card (or press 1–3) to add it to your deck.</p>
    <div class="draft-row">${cards}</div>
  </section>`;
}

export function puzzlesHtml() {
  const rows = PUZZLES.map((p, i) =>
    `<button class="puzzle-row" data-action="puzzle" data-puzzle="${i}">
       <span class="captain-face">${p.captain.face}</span>
       <span><b>${p.name}</b><small>${p.brief}</small></span>
       <em>❤ ${p.playerLife} vs ${p.captain.name}</em>
     </button>`).join("");
  return `<section class="screen puzzle-screen">
    <h2 class="screen-title">🧩 Puzzle Duels</h2>
    <p class="screen-sub">Seeded challenge duels — the twist is printed up front, the intent is face-up, the rest is on you.</p>
    <div class="puzzle-list">${rows}</div>
    <button class="small-btn" data-action="title">⌂ Back to title</button>
  </section>`;
}

export function endHtml(state, ui) {
  const won = state.over === "victory";
  return `<section class="screen end-screen ${won ? "victory" : "defeat"}">
    <div class="end-burst">${won ? "🏆" : "🌊"}</div>
    <h2 class="end-title">${won ? "VICTORY!" : "DEFEAT"}</h2>
    <p class="end-line">${won
      ? `${state.captain.name} strikes the colours. The harbour is yours, Captain!`
      : `${state.captain.name} takes the harbour this time. Read the intent, counter harder, sail again.`}</p>
    <div class="end-stats">
      <span>❤ You ${Math.max(0, state.playerLife)}</span>
      <span>${state.captain.face} Rival ${Math.max(0, state.rivalLife)}</span>
      <span>⚔ ${state.round} rounds</span>
      <span>${ui.modeLabel}</span>
    </div>
    ${ui.campaignNote ? `<p class="screen-sub">${ui.campaignNote}</p>` : ""}
    <nav class="mode-row">
      ${ui.nextAction ? `<button class="mode-btn primary" data-action="${ui.nextAction}">${ui.nextLabel}</button>` : ""}
      <button class="mode-btn" data-action="rematch">↻ Rematch</button>
      <button class="mode-btn" data-action="title">⌂ Title</button>
    </nav>
  </section>`;
}

export function helpHtml() {
  return `<div class="help-overlay" data-action="close-help">
    <div class="help-card">
      <h2>How to play GALE &amp; GLORY</h2>
      <p>Each round the rival lays their whole plan <b>face-up</b> as red INTENT cards.
      You spend ⚡ energy playing crew into the three lanes, then <b>CLASH</b>:
      every lane compares totals and the losing captain takes the difference.</p>
      <ul>
        <li><b>Counter wheel:</b> ☀ Solar beats ✿ Bloom beats 🌀 Gale beats ≈ Tide beats Solar. A countering card hits <b>+2</b> and glows green in hand.</li>
        <li><b>Home lane:</b> crew in their suit's lane get <b>+1</b>.</li>
        <li><b>PAIR</b> two of a suit in a lane <b>+2</b> · <b>RUN</b> three consecutive powers <b>+3</b> and heal 2 · <b>HARBOUR FLUSH</b> one suit in all three lanes <b>+4</b> damage.</li>
        <li><b>Tricks</b> (✦) fire instantly: blow away intent, shield a lane, feast, broadside.</li>
        <li>Energy grows 3 → 8. Undo is free until you clash. First life total to zero loses.</li>
      </ul>
      <p>Keys: <kbd>1</kbd>–<kbd>5</kbd> select · <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> play to lane · <kbd>Space</kbd> clash · <kbd>U</kbd> undo · <kbd>M</kbd> mute · <kbd>R</kbd> title</p>
      <button class="mode-btn primary" data-action="close-help">Back to the duel</button>
    </div>
  </div>`;
}
