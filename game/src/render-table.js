// render-table.js — draws every screen of EMBER LEDGER from game state:
// the title with its campaign road and draft preview, the duel table
// (rival hand and face-up intent above, three lanes, your hand below),
// the draft, and the victory / defeat ledgers. It owns no rules; clicks
// are handed back to main.js through the handlers object.

import { LANES, SUITS, cardById } from './cards.js';
import { CAMPAIGN } from './campaign.js';
import { lanePower, playerCombos, canAfford } from './duel.js';
import { describeIntent } from './opponent-ai.js';
import { cardElement, cardBackElement, suitIconSVG, motifArtSVG } from './render-cards.js';

const el = (tag, className, html = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html) node.innerHTML = html;
  return node;
};

export function suitWheelHTML(compact = false) {
  const step = (suit, verb) =>
    `${suitIconSVG(suit, compact ? 17 : 22)}<span style="color:${SUITS[suit].color}">${SUITS[suit].name}</span>` +
    (verb ? `<span class="wheel-arrow">${verb}</span>` : '');
  return `<div class="wheel-row">${step('ember', 'burns ▸')}${step('thorn', 'drinks ▸')}${step('tide', 'quenches ▸')}${step('ember', '')}</div>
    <div class="wheel-row">${suitIconSVG('gilt', compact ? 17 : 22)}<span style="color:${SUITS.gilt.color}">Gilt</span>
    <span class="wheel-note">trumps every suit (+2) — but costs a premium</span></div>`;
}

function campaignPathHTML(game) {
  const nodes = CAMPAIGN.map((rival, i) => {
    const state = i < game.duelsWon ? '✓' : i === game.duelIndex ? '◆' : String(i + 1);
    return `<div class="path-node${i === CAMPAIGN.length - 1 ? ' boss' : ''}">
      <div class="path-dot">${state}</div>
      <div class="path-name">${rival.name}</div></div>`;
  });
  return `<div class="campaign-path">${nodes.join('<div class="path-link"></div>')}</div>`;
}

function lifeBadgeHTML(life, maxLife, label) {
  return `<div class="life-badge"><span class="life-heart">♥</span>
    <span><span class="life-num">${Math.max(0, life)}</span>
    <span class="life-label">/ ${maxLife} ${label}</span></span></div>`;
}

function energyPipsHTML(energy, energyMax) {
  let pips = '';
  for (let i = 0; i < energyMax; i++) pips += `<span class="pip${i < energy ? ' full' : ''}"></span>`;
  return `<span class="energy-pips">${pips}</span>`;
}

// ---- title -----------------------------------------------------------------
export function renderTitle(root, game, handlers, draftPreview) {
  const screen = el('section', 'screen title-screen');
  screen.innerHTML = `
    <div class="title-kicker">A DUEL OF THE FOUR LEDGERS</div>
    <h1 class="game-title">EMBER LEDGER</h1>
    <div class="game-subtitle">Read the rival's intent. Answer it lane by lane. Balance the book in blood.</div>`;
  const main = el('div', 'title-main');
  const left = el('div', 'title-left');
  const fan = el('div', 'title-fan');
  for (const id of ['pyre-herald', 'drowned-choir', 'thorn-matron', 'vault-seraph']) {
    fan.append(cardElement({ ...cardById(id), uid: `fan-${id}` }, { size: 'hand' }));
  }
  const start = el('button', 'big-button start-button', '⚔ &nbsp;OPEN THE LEDGER&nbsp; ⚔');
  start.addEventListener('click', handlers.onStart);
  left.append(fan, start,
    el('div', 'controls-strip',
      '<b>Click</b> a card, then a lane &nbsp;·&nbsp; <b>1–5</b> select &nbsp;·&nbsp; <b>Q W E</b> lane &nbsp;·&nbsp; <b>Space</b> clash &nbsp;·&nbsp; <b>U</b> undo &nbsp;·&nbsp; <b>H</b> help'));
  const panel = el('div', 'title-panel');
  panel.innerHTML = `<div class="panel-heading">THE SUIT WHEEL — ADVANTAGE +2</div>
    ${suitWheelHTML()}
    <div class="brass-rule"></div>
    <div class="panel-heading">WIN A DUEL, DRAFT 1 OF 3</div>`;
  const preview = el('div', 'draft-preview');
  for (const card of draftPreview) preview.append(cardElement(card, { size: 'lane' }));
  panel.append(preview,
    el('div', 'wheel-note', 'Five duels. Your life and deck carry over — every pick bends the next fight.'),
    el('div', 'brass-rule'),
    el('div', 'panel-heading', 'EACH ROUND'),
    el('div', 'wheel-note',
      '1 · Read the face-up <b>INTENT</b> &nbsp; 2 · Answer lane by lane &nbsp; 3 · <b>CLASH</b> — lane winners deal the difference'));
  main.append(left, panel);
  screen.append(main, campaignPathHTML(game) && el('div', '', campaignPathHTML(game)));
  root.replaceChildren(screen);
}

// ---- duel --------------------------------------------------------------------
export function renderDuel(root, game, ui, handlers) {
  const d = game.duel;
  const screen = el('section', 'screen');
  const top = el('div', 'duel-top');
  top.innerHTML = `
    <div class="rival-plate">
      <div class="rival-portrait">${motifArtSVG({ suit: d.rival.suit, motif: d.rival.portrait })}</div>
      <div><div class="rival-name">${d.rival.name}</div>
      <div class="rival-title">${d.rival.title}</div></div>
      ${lifeBadgeHTML(d.rivalLife, d.rivalMaxLife, 'LIFE')}
    </div>
    <div class="duel-centre">
      <div class="where">DUEL ${game.duelIndex + 1} OF 5 · ROUND ${d.round}</div>
      <div class="score-line"><span>LEDGER SCORE</span> ${game.score}</div>
    </div>`;
  const buttons = el('div', 'top-buttons');
  const helpBtn = el('button', 'small-button', '? HELP');
  helpBtn.addEventListener('click', handlers.onHelp);
  const muteBtn = el('button', 'small-button', ui.muted ? '♪ OFF' : '♪ ON');
  muteBtn.addEventListener('click', handlers.onMute);
  const restartBtn = el('button', 'small-button', '↻ RESTART');
  restartBtn.addEventListener('click', handlers.onRestart);
  buttons.append(helpBtn, muteBtn, restartBtn);
  top.append(buttons);

  // Rival hand (face-up: this is a game of perfect information) + intent.
  const oppRow = el('div', 'opp-row');
  oppRow.append(el('div', 'zone-label', 'RIVAL HAND'));
  const oppHand = el('div', 'opp-hand');
  if (d.rivalHand.length === 0) oppHand.append(el('div', 'lane-empty', 'hand spent'));
  for (const card of d.rivalHand) oppHand.append(cardElement(card, { size: 'mini' }));
  const intentBox = el('div', 'intent-box',
    `<div class="intent-head">⚠ RIVAL INTENT — FACE-UP, COUNTER IT</div>
     <div class="intent-text">${describeIntent(d.intent)}</div>`);
  const wheel = el('div', 'wheel-mini',
    `<div class="panel-heading" style="font-size:11px">SUIT WHEEL +2</div>${suitWheelHTML(true)}`);
  oppRow.append(oppHand, intentBox, wheel);

  // The three lanes.
  const lanes = el('div', 'lanes');
  const combos = playerCombos(game);
  for (let lane = 0; lane < 3; lane++) {
    const laneEl = el('div', 'lane');
    laneEl.dataset.lane = lane;
    if (ui.selectedUid && d.phase === 'play') laneEl.classList.add('targetable');
    if (ui.clashFlash && ui.clashFlash[lane]) laneEl.classList.add(ui.clashFlash[lane]);
    const laneSuit = SUITS[LANES[lane].suit];
    laneEl.innerHTML = `<div class="lane-head">
        <span class="lane-name" style="color:${laneSuit.color}">${suitIconSVG(LANES[lane].suit, 17)} ${LANES[lane].name}</span>
        <span class="lane-note">${LANES[lane].note} · key ${'QWE'[lane]}</span></div>`;
    const oppSide = el('div', 'lane-side');
    if (d.intent.lanes[lane].length === 0) oppSide.append(el('div', 'lane-empty', 'no intent here'));
    for (const card of d.intent.lanes[lane]) {
      oppSide.append(cardElement(card, { size: 'lane', ghost: true }));
    }
    const mine = lanePower(game, 'player', lane);
    const theirs = lanePower(game, 'rival', lane);
    const vs = el('div', 'vs-bar',
      `<span class="vs-total ${theirs.total > mine.total ? 'winning' : theirs.total < mine.total ? 'losing' : ''}">${theirs.total}</span>
       <span class="vs-word">— CLASH —</span>
       <span class="vs-total ${mine.total > theirs.total ? 'winning' : mine.total < theirs.total ? 'losing' : ''}">${mine.total}</span>`);
    const mySide = el('div', 'lane-side');
    if (d.playerLanes[lane].length === 0) {
      mySide.append(el('div', 'lane-empty', ui.selectedUid ? 'click to play here' : 'your side — empty'));
    }
    for (const card of d.playerLanes[lane]) {
      const node = cardElement(card, { size: 'lane' });
      if (ui.justPlacedUid === card.uid) node.classList.add('placed');
      mySide.append(node);
    }
    const parts = [...mine.parts.map((p) => `you: ${p}`), ...theirs.parts.map((p) => `rival: ${p}`)];
    laneEl.append(oppSide, vs, mySide, el('div', 'lane-parts', parts.join(' · ') || ' '));
    laneEl.addEventListener('click', () => handlers.onLane(lane));
    lanes.append(laneEl);
  }

  const banner = el('div', 'combo-banner');
  if (combos.length) {
    for (const combo of combos) banner.append(el('span', 'combo-chip', `✦ COMBO — ${combo.label}`));
  } else {
    banner.append(el('span', 'combo-hint',
      'Combos: PAIR (two of a suit in a lane, +2) · RUN (three consecutive powers, +3 & heal 2) · LEDGER FLUSH (one suit in all lanes, +4)'));
  }

  // Your plate, hand and the clash button.
  const playerRow = el('div', 'player-row');
  const plate = el('div', 'player-plate');
  plate.innerHTML = `<div class="player-name">YOU — LEDGER-KEEPER</div>
    ${lifeBadgeHTML(game.playerLife, game.playerMaxLife, 'LIFE')}
    <div class="energy-line"><b>ENERGY ${d.energy}/${d.energyMax}</b> ${energyPipsHTML(d.energy, d.energyMax)}</div>
    <div class="deck-line"><span>DECK <b>${d.playerDeck.length}</b></span><span>DISCARD <b>${d.playerDiscard.length}</b></span><span>RIVAL DECK <b>${d.rivalDeck.length}</b></span></div>
    <div class="relic-line">${game.relics.length ? 'Relics: ' + game.relics.map((r) => r.replace('relic-', '')).join(', ') : 'No relics yet — win a duel to draft.'}</div>`;
  const hand = el('div', 'player-hand');
  d.playerHand.forEach((card, i) => {
    const node = cardElement(card, {
      size: 'hand', index: i,
      selected: ui.selectedUid === card.uid,
      affordable: canAfford(game, card) && d.phase === 'play',
    });
    if (ui.dealtUids && ui.dealtUids.has(card.uid)) {
      node.classList.add('dealt');
      node.style.animationDelay = `${i * 70}ms`;
    }
    node.addEventListener('click', () => handlers.onSelectCard(card));
    hand.append(node);
  });
  if (d.playerHand.length === 0) hand.append(el('div', 'lane-empty', 'hand spent — clash when ready'));
  const actions = el('div', 'action-plate');
  const clash = el('button', 'big-button clash-button', '⚔ CLASH ⚔');
  clash.addEventListener('click', handlers.onClash);
  const undo = el('button', 'small-button', '↩ UNDO PLACEMENT (U)');
  undo.addEventListener('click', handlers.onUndo);
  actions.append(el('div', 'message-bar', game.message), clash, undo);
  playerRow.append(plate, hand, actions);

  screen.append(top, oppRow, lanes, banner, playerRow);
  root.replaceChildren(screen);
  return screen;
}

// ---- draft ---------------------------------------------------------------------
export function renderDraft(root, game, handlers) {
  const screen = el('section', 'screen centre-screen');
  screen.innerHTML = `
    <div class="title-kicker">DUEL ${game.duelIndex + 1} WON — THE LEDGER GROWS</div>
    <h2 class="end-title win" style="font-size:58px">DRAFT ONE CARD</h2>
    <div class="end-sub">${game.duel.rival.name} is balanced and closed. Take one page for your deck
      (relics bend the rules instead) — and rest: <b>heal 4</b>. Next: <b>${CAMPAIGN[game.duelIndex + 1].name}</b>.</div>`;
  const row = el('div', 'draft-row');
  game.draftOffer.forEach((card, i) => {
    const wrap = el('div', 'draft-card-wrap');
    const node = cardElement(card, { size: 'hand' });
    node.style.width = '172px'; node.style.height = '238px';
    node.querySelector('.card-window').style.height = '112px';
    node.querySelector('.card-name').style.fontSize = '17px';
    node.querySelector('.card-text').style.fontSize = '14px';
    node.addEventListener('click', () => handlers.onDraft(card));
    wrap.append(node, el('div', 'draft-pick-label', `PICK ${i + 1} — ${card.kind.toUpperCase()}`));
    row.append(wrap);
  });
  screen.append(row, el('div', '', campaignPathHTML(game)),
    el('div', 'controls-strip', 'Click a card, or press <b>1</b> <b>2</b> <b>3</b>'));
  root.replaceChildren(screen);
}

// ---- victory / defeat ------------------------------------------------------------
export function renderEnd(root, game, handlers) {
  const won = game.screen === 'victory';
  const screen = el('section', 'screen centre-screen');
  const trophy = won
    ? `<svg width="110" height="104" viewBox="0 0 100 96"><path d="M28 10 L72 10 L68 44 Q50 60 32 44Z" fill="#ffc93c" stroke="#7a5603" stroke-width="3"/><path d="M28 16 Q8 16 14 34 Q20 48 34 44 M72 16 Q92 16 86 34 Q80 48 66 44" fill="none" stroke="#ffc93c" stroke-width="7"/><rect x="44" y="54" width="12" height="16" fill="#c47f12"/><rect x="30" y="70" width="40" height="10" rx="3" fill="#7a5603"/><path d="M50 20 L53.5 29 L63 29.4 L55.6 35 L58.2 44 L50 38.6 L41.8 44 L44.4 35 L37 29.4 L46.5 29Z" fill="#8c1d18"/></svg>`
    : `<svg width="110" height="104" viewBox="0 0 100 96"><path d="M22 14 L78 14 L78 82 L50 68 L22 82Z" fill="#3a2410" stroke="#8c1d18" stroke-width="3"/><path d="M34 32 L66 60 M66 32 L34 60" stroke="#ff6a55" stroke-width="7" stroke-linecap="round"/></svg>`;
  screen.innerHTML = `
    <div class="trophy">${trophy}</div>
    <h2 class="end-title ${won ? 'win' : 'lose'}">${won ? 'LEDGER BALANCED' : 'LEDGER CLOSED'}</h2>
    <div class="end-sub">${won
      ? 'The Ledger King signs your page with a shaking hand. Every debt in the four ledgers is settled — the table is yours.'
      : `${game.duel.rival.name} closes your book at duel ${game.duelIndex + 1}. The ink is still wet. Open it again.`}</div>
    <div class="stats-grid">
      <div class="stat-box"><div class="stat-num">${game.score}</div><div class="stat-label">LEDGER SCORE</div></div>
      <div class="stat-box"><div class="stat-num">${game.duelsWon} / 5</div><div class="stat-label">DUELS WON</div></div>
      <div class="stat-box"><div class="stat-num">+${game.bestCombo}</div><div class="stat-label">BEST COMBO</div></div>
      <div class="stat-box"><div class="stat-num">${game.totalDamage}</div><div class="stat-label">DAMAGE DEALT</div></div>
      <div class="stat-box"><div class="stat-num">${game.roundsPlayed}</div><div class="stat-label">ROUNDS</div></div>
    </div>`;
  const fan = el('div', 'deck-fan');
  const showIds = [...new Set(game.deckIds)].slice(0, 8);
  for (const id of showIds) fan.append(cardElement({ ...cardById(id), uid: `end-${id}` }, { size: 'mini' }));
  const again = el('button', 'big-button start-button', won ? '↻ NEW CAMPAIGN' : '↻ RETRY THE LEDGER');
  again.addEventListener('click', handlers.onRestart);
  screen.append(fan, el('div', '', campaignPathHTML(game)), again,
    el('div', 'controls-strip', 'Press <b>R</b> to run it back · <b>H</b> for the rules'));
  root.replaceChildren(screen);
  return screen;
}

// ---- help overlay, floating numbers, confetti -------------------------------------
export function renderHelp(root, handlers) {
  const overlay = el('div', 'help-overlay');
  overlay.innerHTML = `<div class="help-card">
    <h2>HOW THE LEDGER IS KEPT</h2>
    <ul>
      <li>Each round the rival's <b>INTENT</b> is laid face-up in the lanes. Read it, then answer it.</li>
      <li>Click a card in your hand, then a lane (<b>1–5</b> + <b>Q W E</b>). Energy refills and grows each round.</li>
      <li>Lane power = card power, <b>+1</b> in a card's home lane, <b>+2</b> suit advantage, <b>+2</b> for a PAIR.</li>
      <li><b>Ember burns Thorn, Thorn drinks Tide, Tide quenches Ember.</b> Gilt trumps all, at a price.</li>
      <li>Combos: <b>RUN</b> (3 consecutive powers: +3, heal 2) · <b>LEDGER FLUSH</b> (one suit in all lanes: +4).</li>
      <li>Press <b>CLASH</b> (Space): each lane's winner deals the difference to the loser's life.</li>
      <li>Tricks fire at once — burn intent, shield a lane, draw, drain, heal, swap lanes. <b>U</b> undoes a placement.</li>
      <li>Win a duel to <b>draft 1 of 3</b> and heal. Survive all five desks; the Ledger King is last.</li>
    </ul>
    <p style="text-align:center;margin-top:16px"><button class="big-button" id="help-close"
      style="font-size:18px;padding:10px 36px">BACK TO THE TABLE</button></p></div>`;
  overlay.querySelector('#help-close').addEventListener('click', handlers.onHelp);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) handlers.onHelp(); });
  root.append(overlay);
}

export function floatingNumber(stage, text, x, y, color) {
  const node = el('div', 'float-num', text);
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  node.style.color = color;
  stage.append(node);
  setTimeout(() => node.remove(), 1250);
}

export function confettiBurst(stage, count = 90) {
  const colors = ['#ff7a2f', '#2fd4c4', '#7dd94f', '#ffc93c', '#ffe9b0'];
  for (let i = 0; i < count; i++) {
    const bit = el('div', 'confetti-bit');
    bit.style.left = `${Math.random() * 1260}px`;
    bit.style.top = `${-30 - Math.random() * 160}px`;
    bit.style.background = colors[i % colors.length];
    bit.style.animation = `confetti-fall ${1.8 + Math.random() * 1.6}s ease-in ${Math.random() * 0.5}s both`;
    stage.append(bit);
    setTimeout(() => bit.remove(), 4200);
  }
}

export { cardBackElement };
