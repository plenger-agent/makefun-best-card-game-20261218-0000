// render-board.js — draws every screen from game state: the title with its
// four modes, the duel table (rival hand, giant intent banner, three fat
// lanes, your hand), the island map, draft picks and the end screens.
import { CAPTAINS, LANES, SUITS, SUIT_KEYS, TOTAL_CARD_COUNT, counterSuitFor } from './deck.js';
import { activeCombos, biggestThreat, cardOf, lanePower } from './duel-rules.js';
import { ISLANDS, PUZZLES, islandCaptain, islandState } from './campaign-map.js';
import { buildCardElement, suitGlyph } from './render-hand.js';

function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

export function renderTopBar(stage, actions, label) {
  const bar = el('div', 'top-bar');
  bar.append(el('div', 'brand-chip', 'GALE <b>&amp;</b> GLORY'));
  bar.append(el('div', 'brand-chip', label));
  bar.append(el('div', 'top-spacer'));
  const help = el('button', 'pill-button', '? HELP');
  help.addEventListener('click', actions.onHelp);
  const mute = el('button', 'pill-button', actions.muted ? '♪ OFF' : '♪ ON');
  mute.addEventListener('click', actions.onMute);
  const home = el('button', 'pill-button', '⌂ TITLE');
  home.addEventListener('click', actions.onHome);
  bar.append(help, mute, home);
  stage.append(bar);
}

export function renderTitleScreen(stage, actions) {
  const wrap = el('div', 'title-wrap');
  wrap.append(el('div', 'game-logo', 'GALE <span class="amp">&amp;</span> <span class="glory">GLORY</span>'));
  wrap.append(el('div', 'tagline', 'SKY-CAPTAIN CARD DUELS · READ THE INTENT · COUNTER IT'));
  const wheel = el('div', 'suit-wheel');
  for (const key of SUIT_KEYS) {
    const chip = el('span', 'wheel-suit', `${suitGlyph(key)} ${SUITS[key].label}`);
    chip.style.background = SUITS[key].colour;
    wheel.append(chip, el('span', 'wheel-arrow', '▸ beats ▸'));
  }
  wheel.lastChild.remove();
  wrap.append(wheel);

  const modes = el('div', 'mode-grid');
  const modeDefs = [
    ['mode-duel', '⚔', 'DUEL', 'One captain, one table. First to sink a life total wins.', actions.onDuel],
    ['mode-campaign', '🗺', 'CAMPAIGN', 'Sail 12 islands, draft a card after every victory.', actions.onCampaign],
    ['mode-draft', '🎴', 'DRAFT', 'Pick 1 of 3, three times, then duel with your crew.', actions.onDraft],
    ['mode-puzzles', '🧩', 'PUZZLES', 'Seeded challenge duels with a twist printed up front.', actions.onPuzzles],
  ];
  for (const [cls, icon, name, desc, handler] of modeDefs) {
    const card = el('button', `mode-card ${cls}`,
      `<div class="mode-icon">${icon}</div><div class="mode-name">${name}</div><div class="mode-desc">${desc}</div>`);
    card.addEventListener('click', handler);
    modes.append(card);
  }
  wrap.append(modes);

  const stats = el('div', 'stats-strip');
  stats.innerHTML = `
    <div class="stat-chip"><b>${TOTAL_CARD_COUNT}</b> CARDS</div>
    <div class="stat-chip"><b>4</b> SUITS</div>
    <div class="stat-chip"><b>${CAPTAINS.length}</b> CAPTAINS</div>
    <div class="stat-chip"><b>${ISLANDS.length}</b> ISLANDS</div>
    <div class="stat-chip"><b>3</b> LANES</div>`;
  wrap.append(stats);
  wrap.append(el('div', 'title-foot',
    'Click a card, click a lane — or keys 1–5 then Q W E · SPACE to clash · H for help'));
  stage.append(wrap);
}

function lifePlate(name, role, face, colour, life, maxLife) {
  const plate = el('div', 'captain-plate');
  const faceEl = el('div', 'captain-face', face);
  faceEl.style.background = colour;
  const pct = Math.max(0, Math.min(100, (life / maxLife) * 100));
  plate.append(faceEl, el('div', '',
    `<div class="captain-name">${name}</div><div class="captain-role">${role}</div>
     <div class="life-bar"><i style="width:${pct}%"></i></div>`),
    el('div', 'life-heart', `<span class="heart">♥</span><span class="life-num">${life}</span>`));
  return plate;
}

export function renderDuelTable(stage, duel, ui, actions) {
  const head = el('div', 'duel-head');
  head.append(lifePlate(duel.captain.name, `${duel.captain.role} · ROUND ${duel.round}`,
    duel.captain.face, duel.captain.colour, duel.rivalLife, duel.rivalMaxLife));
  const rivalHand = el('div', 'rival-hand');
  rivalHand.append(el('div', 'hand-label', 'RIVAL HAND'));
  duel.rivalHand.slice(0, 5).forEach((id, i) => {
    rivalHand.append(buildCardElement(cardOf(id), { size: 'rival', dealtIndex: i }));
  });
  head.append(rivalHand);
  stage.append(head);

  const threat = biggestThreat(duel);
  const banner = el('div', 'intent-banner');
  if (threat) {
    const counter = counterSuitFor(threat.lead.suit);
    banner.innerHTML = `
      <div class="warn">⚠</div>
      <div>
        <div class="intent-text">RIVAL INTENT — ${threat.lane.name} THREATENS ${threat.power}! <span class="intent-sub">Led by ${threat.lead.name}, face-up.</span></div>
      </div>
      <div class="counter-chip">COUNTER: ${suitGlyph(counter)} ${SUITS[counter].label} +2 →</div>`;
  } else {
    banner.innerHTML = `<div class="warn">☀</div>
      <div><div class="intent-text">NO INTENT THIS ROUND — STRIKE FREELY!</div>
      <div class="intent-sub">The rival is holding back. Take every lane.</div></div>`;
  }
  stage.append(banner);

  const lanesRow = el('div', 'lanes');
  for (const lane of duel.lanes) {
    const laneEl = el('div', `lane${ui.selected !== null ? ' drop-ready' : ''}`);
    laneEl.dataset.laneKey = lane.key;
    const home = el('span', 'lane-home', `${suitGlyph(lane.homeSuit)} ${SUITS[lane.homeSuit].label} +1 · ${lane.keyHint}`);
    home.style.background = SUITS[lane.homeSuit].colour;
    const laneHead = el('div', 'lane-head');
    laneHead.append(el('span', 'lane-name', lane.name), home);
    laneEl.append(laneHead);

    const rows = el('div', 'lane-rows');
    const intentSide = el('div', 'lane-side');
    if (lane.intent.length === 0) intentSide.append(el('div', 'lane-empty', '— NO INTENT —'));
    lane.intent.forEach((id, i) => intentSide.append(
      buildCardElement(cardOf(id), { size: 'lane', intent: true, dealtIndex: i })));
    rows.append(intentSide);

    const yourTotal = lanePower(duel, lane, 'yours').total;
    const rivalTotal = lanePower(duel, lane, 'intent').total;
    const versus = el('div', 'versus-strip');
    versus.innerHTML = `
      <div class="lane-total rival-total${rivalTotal > yourTotal ? ' winning' : ''}">${rivalTotal}</div>
      <div class="versus-word">VS</div>
      <div class="lane-total your-total${yourTotal > rivalTotal ? ' winning' : ''}">${yourTotal}</div>`;
    rows.append(versus);

    const yourSide = el('div', 'lane-side');
    if (lane.yours.length === 0) yourSide.append(el('div', 'lane-empty', 'PLAY CREW HERE'));
    lane.yours.forEach((id) => {
      const cardEl = buildCardElement(cardOf(id), { size: 'lane' });
      if (ui.clashing) cardEl.classList.add('clashing');
      yourSide.append(cardEl);
    });
    rows.append(yourSide);
    laneEl.append(rows);
    laneEl.addEventListener('click', () => actions.onLane(lane.key));
    lanesRow.append(laneEl);
  }
  stage.append(lanesRow);

  const combos = activeCombos(duel);
  const comboRow = el('div', 'combo-row');
  if (combos.length === 0) {
    comboRow.append(el('div', 'combo-chip quiet',
      'COMBOS: PAIR +2 · RUN of 3 +3 &amp; heal · HARBOUR FLUSH +4'));
  } else {
    for (const combo of combos) {
      comboRow.append(el('div', 'combo-chip', `★ COMBO — <b>${combo.name}</b> +${combo.bonus}${combo.heals ? ' · HEAL 2' : ''}`));
    }
  }
  stage.append(comboRow);

  const dock = el('div', 'hand-dock');
  const you = el('div', 'you-plate');
  const pips = Array.from({ length: duel.energyCap }, (_, i) =>
    `<span class="energy-pip${i < duel.energy ? ' full' : ''}"></span>`).join('');
  you.innerHTML = `
    <div class="captain-name">YOU · SKY CAPTAIN</div>
    <div class="life-heart"><span class="heart">♥</span><span class="life-num">${duel.playerLife}</span></div>
    <div class="energy-row">${pips}<span class="energy-label">${duel.energy}/${duel.energyCap} ⚡</span></div>`;
  dock.append(you);

  const hand = el('div', 'your-hand');
  duel.playerHand.forEach((id, i) => {
    const card = cardOf(id);
    const beats = duel.lanes.some((lane) =>
      lane.intent.some((intentId) => SUITS[card.suit].beats === cardOf(intentId).suit));
    const cardEl = buildCardElement(card, { size: 'hand', beatsRival: beats, dealtIndex: i });
    if (ui.selected === i) cardEl.classList.add('selected');
    if (card.cost > duel.energy) cardEl.classList.add('unaffordable');
    cardEl.append(el('div', 'hand-key', String(i + 1)));
    cardEl.addEventListener('click', (event) => { event.stopPropagation(); actions.onHandCard(i); });
    hand.append(cardEl);
  });
  dock.append(hand);

  const stack = el('div', 'action-stack');
  const clash = el('button', 'clash-button', '⚔ CLASH!');
  clash.addEventListener('click', actions.onClash);
  const undo = el('button', 'undo-button', '↩ UNDO PLACEMENT (U)');
  undo.addEventListener('click', actions.onUndo);
  stack.append(clash, undo);
  dock.append(stack);
  stage.append(dock);
}

export function renderCampaignMap(stage, campaign, actions) {
  const head = el('div', 'screen-head');
  head.append(el('div', 'screen-title', '🗺 THE TWELVE ISLANDS'));
  head.append(el('div', 'screen-sub',
    `Island ${Math.min(campaign.cleared + 1, ISLANDS.length)} of ${ISLANDS.length} · your life and drafted cards sail with you`));
  stage.append(head);
  const track = el('div', 'island-track');
  ISLANDS.forEach((island, index) => {
    const state = islandState(campaign, index);
    const node = el('div', `island-node ${state}`);
    const disc = el(state === 'next' ? 'button' : 'div', 'island-disc',
      state === 'cleared' ? '★' : state === 'locked' ? '🔒' : island.icon);
    if (state === 'next') disc.addEventListener('click', () => actions.onSail(index));
    node.append(disc,
      el('div', 'island-name', island.name),
      el('div', 'island-state', state === 'cleared' ? 'CLEARED ★'
        : state === 'next' ? islandCaptain(island).name : 'LOCKED'));
    track.append(node);
  });
  stage.append(track);
  const back = el('div', 'back-row');
  const backBtn = el('button', 'big-button secondary', '⌂ BACK TO TITLE');
  backBtn.addEventListener('click', actions.onHome);
  back.append(backBtn);
  stage.append(back);
}

export function renderDraftPick(stage, offers, pickNumber, actions) {
  const head = el('div', 'screen-head');
  head.append(el('div', 'screen-title', '🎴 DRAFT — PICK 1 OF 3'));
  head.append(el('div', 'screen-sub', `Pick ${pickNumber} of 3 · the card joins your deck for the duel ahead`));
  stage.append(head);
  const row = el('div', 'draft-row');
  offers.forEach((id, i) => {
    const button = el('button', 'draft-pick');
    button.append(buildCardElement(cardOf(id), { size: 'draft', dealtIndex: i }));
    button.append(el('div', 'pick-label', `PRESS ${i + 1} OR CLICK`));
    button.addEventListener('click', () => actions.onPick(i));
    row.append(button);
  });
  stage.append(row);
}

export function renderPuzzleList(stage, actions) {
  const head = el('div', 'screen-head');
  head.append(el('div', 'screen-title', '🧩 PUZZLE DUELS'));
  head.append(el('div', 'screen-sub', 'Seeded challenge duels — same cards every attempt, find the line'));
  stage.append(head);
  const grid = el('div', 'mode-grid');
  PUZZLES.forEach((puzzle, i) => {
    const colours = ['mode-duel', 'mode-campaign', 'mode-draft', 'mode-puzzles'];
    const card = el('button', `mode-card ${colours[i]}`,
      `<div class="mode-icon">🧩</div><div class="mode-name">${puzzle.name.toUpperCase()}</div>
       <div class="mode-desc">${puzzle.twist}</div>`);
    card.addEventListener('click', () => actions.onPuzzle(i));
    grid.append(card);
  });
  stage.append(grid);
  const back = el('div', 'back-row');
  const backBtn = el('button', 'big-button secondary', '⌂ BACK TO TITLE');
  backBtn.addEventListener('click', actions.onHome);
  back.append(backBtn);
  stage.append(back);
}

export function renderEndScreen(stage, duel, won, actions) {
  const wrap = el('div', 'end-wrap');
  if (won) {
    const colours = ['#ff8a00', '#ef476f', '#06b6a4', '#118ab2', '#ffc300'];
    for (let i = 0; i < 42; i += 1) {
      const bit = el('div', 'confetti-bit');
      bit.style.left = `${(i * 97) % 1240 + 10}px`;
      bit.style.top = `${-30 - (i % 7) * 26}px`;
      bit.style.background = colours[i % colours.length];
      bit.style.animationDelay = `${(i % 12) * 0.18}s`;
      wrap.append(bit);
    }
  } else {
    for (let i = 0; i < 46; i += 1) {
      const drop = el('div', 'rain-line');
      drop.style.left = `${(i * 83) % 1260 + 6}px`;
      drop.style.top = `${-60 - (i % 9) * 30}px`;
      drop.style.animationDelay = `${(i % 10) * 0.11}s`;
      wrap.append(drop);
    }
  }
  wrap.append(el('div', `end-banner ${won ? 'win' : 'lose'}`, won ? '★ VICTORY! ★' : 'DEFEAT'));
  wrap.append(el('div', 'end-sub', won
    ? `${duel.captain.name} strikes their colours — the harbour is yours!`
    : `${duel.captain.name} holds the harbour… this time. Read the intent, counter harder.`));
  const panel = el('div', 'score-panel');
  panel.innerHTML = `
    <div class="score-box"><div class="score-num">${duel.score}</div><div class="score-label">GLORY SCORE</div></div>
    <div class="score-box"><div class="score-num">${duel.damageDealt}</div><div class="score-label">DAMAGE DEALT</div></div>
    <div class="score-box"><div class="score-num">${duel.combosLanded}</div><div class="score-label">COMBOS LANDED</div></div>
    <div class="score-box"><div class="score-num">${Math.max(0, duel.playerLife)} ♥</div><div class="score-label">LIFE LEFT</div></div>`;
  wrap.append(panel);
  const rewards = el('div', 'reward-row');
  rewards.innerHTML = won
    ? `<div class="reward-chip">🏆 +${duel.score} GLORY</div>
       <div class="reward-chip">🎴 DRAFT A NEW CARD</div>
       <div class="reward-chip">🗺 NEXT ISLAND OPEN</div>`
    : `<div class="reward-chip">♥ LIFE ${Math.max(0, duel.playerLife)} — ${Math.max(0, duel.rivalLife)}</div>
       <div class="reward-chip">⚠ COUNTER THE INTENT SUIT (+2)</div>
       <div class="reward-chip">★ CHASE PAIR / RUN / FLUSH</div>`;
  wrap.append(rewards);
  const buttons = el('div', 'end-buttons');
  const primary = el('button', 'big-button', won ? '🎴 DRAFT &amp; SAIL ON' : '↻ REMATCH');
  primary.addEventListener('click', actions.onPrimary);
  const home = el('button', 'big-button secondary', '⌂ TITLE');
  home.addEventListener('click', actions.onHome);
  buttons.append(primary, home);
  wrap.append(buttons);
  stage.append(wrap);
}

export function renderHelpOverlay(actions) {
  const veil = el('div', 'help-veil');
  const card = el('div', 'help-card');
  const wheelText = SUIT_KEYS.map((key) =>
    `<b style="color:${SUITS[key].colour}">${suitGlyph(key)} ${SUITS[key].label}</b> beats ${SUITS[SUITS[key].beats].label}`).join(' · ');
  card.innerHTML = `
    <h2>⚔ How to duel</h2>
    <p>Every round the rival captain lays their plan <b>face-up</b> as red INTENT cards
    across three lanes. You answer with your own crew, then <b>CLASH</b>: each lane compares
    totals and the loser's captain takes the difference as damage. Sink their life to win.</p>
    <p><b>Suits:</b> ${wheelText}. A beating suit hits for <b>+2</b>; crew in their home lane get <b>+1</b>.</p>
    <p><b>Combos:</b> PAIR (two of a suit in one lane) +2 · RUN (three consecutive powers) +3 and heal 2 ·
    HARBOUR FLUSH (one suit in all three lanes) +4. Green-outlined cards counter the intent.</p>
    <p><b>Tricks</b> fire at once: squall away the biggest intent, bulwark a lane, feast to heal, broadside for 3.</p>
    <p class="keys"><b>Keys:</b> 1–5 select card · Q W E play to lane · SPACE clash · U undo · H help · M mute · R restart</p>`;
  const close = el('button', 'big-button', 'BACK TO THE DUEL');
  close.addEventListener('click', () => { veil.remove(); actions.onClose?.(); });
  card.append(close);
  veil.append(card);
  veil.addEventListener('click', (event) => { if (event.target === veil) veil.remove(); });
  document.body.append(veil);
}

export { LANES };
