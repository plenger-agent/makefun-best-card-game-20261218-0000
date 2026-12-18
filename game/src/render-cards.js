// render-cards.js — turns card data into DOM. Suits are told apart by
// SHAPE and colour together (triangle / droplet / diamond / star), never
// by text alone, and every card carries a small original SVG portrait
// drawn from its motif. Power and cost are set huge: they must still read
// when the whole table is shrunk to a thumbnail.

import { SUITS } from './cards.js';

export function suitIconSVG(suitId, size = 20) {
  const s = SUITS[suitId];
  const shapes = {
    triangle: `<path d="M12 3 L22 20 L2 20 Z" fill="${s.color}" stroke="#14100c" stroke-width="1.6"/>`,
    droplet: `<path d="M12 2 C12 2 4 11 4 15 a8 8 0 0 0 16 0 C20 11 12 2 12 2 Z" fill="${s.color}" stroke="#14100c" stroke-width="1.6"/>`,
    diamond: `<path d="M12 2 L21 12 L12 22 L3 12 Z" fill="${s.color}" stroke="#14100c" stroke-width="1.6"/>`,
    star: `<path d="M12 1 L14.8 8.6 L23 9 L16.6 14 L18.6 22 L12 17.4 L5.4 22 L7.4 14 L1 9 L9.2 8.6 Z" fill="${s.color}" stroke="#14100c" stroke-width="1.4"/>`,
  };
  return `<svg class="suit-icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${shapes[s.shape]}</svg>`;
}

// One tiny scene per motif, drawn with the suit's palette on a deep ground.
// Deliberately bold silhouettes: a judge glancing at a thumbnail should get
// "flame / wave / tree / crown" without reading a word.
export function motifArtSVG(card) {
  const s = SUITS[card.suit];
  const c = s.color, g = s.glow, d = s.deep;
  const scenes = {
    imp:     `<circle cx="50" cy="46" r="17" fill="${c}"/><path d="M36 36 L28 16 L46 30 Z M64 36 L72 16 L54 30 Z" fill="${c}"/><circle cx="43" cy="44" r="3.4" fill="#1a0e04"/><circle cx="57" cy="44" r="3.4" fill="#1a0e04"/><path d="M40 56 Q50 63 60 56" stroke="#1a0e04" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
    blade:   `<path d="M30 78 L68 22 L76 16 L74 30 L40 80 Z" fill="${g}"/><path d="M24 66 L40 82" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M50 84 Q58 66 50 52 Q42 66 50 84Z" fill="${c}"/>`,
    kiln:    `<path d="M26 84 L32 34 Q50 22 68 34 L74 84 Z" fill="${d}"/><path d="M40 84 L43 58 Q50 50 57 58 L60 84 Z" fill="${c}"/><path d="M50 52 Q57 40 50 30 Q43 40 50 52Z" fill="${g}"/>`,
    herald:  `<path d="M22 40 L66 26 L66 58 L22 48 Z" fill="${c}"/><rect x="18" y="38" width="9" height="26" rx="3" fill="${g}"/><path d="M74 30 Q84 42 74 54 M80 24 Q94 42 80 60" stroke="${g}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    volcano: `<path d="M14 84 L40 36 L60 36 L86 84 Z" fill="${d}"/><path d="M40 36 Q50 46 60 36 L56 58 Q50 50 44 58 Z" fill="${c}"/><circle cx="50" cy="22" r="6" fill="${g}"/><circle cx="36" cy="14" r="4" fill="${c}"/><circle cx="64" cy="12" r="4.6" fill="${c}"/>`,
    spark:   `<path d="M54 8 L28 52 L46 52 L40 88 L74 40 L54 40 Z" fill="${g}" stroke="${c}" stroke-width="3"/>`,
    sprite:  `<circle cx="50" cy="40" r="14" fill="${g}"/><path d="M36 34 Q14 22 20 44 Q30 52 38 46 M64 34 Q86 22 80 44 Q70 52 62 46" fill="${c}" opacity="0.85"/><path d="M14 76 Q26 66 38 76 T62 76 T86 76" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    wave:    `<path d="M8 84 Q8 40 44 30 Q80 20 78 52 Q76 72 58 68 Q44 64 50 50" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/><path d="M12 88 Q30 78 48 88 T84 88" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    eye:     `<path d="M8 48 Q50 12 92 48 Q50 84 8 48Z" fill="${g}"/><circle cx="50" cy="48" r="15" fill="${c}"/><circle cx="50" cy="48" r="6.5" fill="#06231f"/>`,
    choir:   `<circle cx="30" cy="36" r="10" fill="${g}"/><circle cx="52" cy="28" r="11" fill="${c}"/><circle cx="72" cy="38" r="10" fill="${g}"/><path d="M18 84 Q20 58 32 50 L44 62 Q52 52 62 60 L72 50 Q84 60 84 84 Z" fill="${d}"/><circle cx="84" cy="18" r="3.6" fill="${g}"/><circle cx="16" cy="22" r="3" fill="${g}"/>`,
    whale:   `<path d="M10 58 Q34 30 66 38 Q88 44 86 58 Q84 72 58 74 L26 72 Q10 70 10 58Z" fill="${c}"/><path d="M84 52 L96 36 L94 60 Z" fill="${c}"/><circle cx="28" cy="56" r="3.4" fill="#06231f"/><path d="M40 36 Q44 22 38 14 M52 34 Q58 20 52 12" stroke="${g}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    current: `<path d="M10 34 Q34 22 54 34 T92 34 M10 56 Q34 44 54 56 T92 56 M10 78 Q34 66 54 78 T92 78" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M84 26 L94 34 L84 42 M84 70 L94 78 L84 86" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    mirror:  `<ellipse cx="50" cy="42" rx="24" ry="30" fill="${g}"/><ellipse cx="50" cy="42" rx="17" ry="23" fill="${d}"/><path d="M42 30 L58 54" stroke="${g}" stroke-width="4" stroke-linecap="round" opacity="0.8"/><rect x="45" y="72" width="10" height="14" rx="3" fill="${c}"/>`,
    briar:   `<path d="M14 84 Q30 44 50 52 Q70 60 86 20" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M34 58 L26 42 L44 50 Z M58 56 L54 38 L70 50 Z M76 36 L76 18 L88 32 Z" fill="${g}"/><circle cx="50" cy="74" r="6" fill="${c}"/>`,
    knight:  `<path d="M32 84 L34 38 Q50 26 66 38 L68 84 Z" fill="${g}"/><rect x="40" y="46" width="20" height="6" rx="3" fill="#16240c"/><path d="M50 28 Q58 12 74 12 Q64 22 58 32 Z" fill="${c}"/><path d="M50 60 L58 70 L50 80 L42 70 Z" fill="${c}"/>`,
    root:    `<path d="M50 12 L50 44 M50 44 Q34 52 26 84 M50 44 Q50 64 44 86 M50 44 Q66 52 74 84 M50 44 Q40 62 18 70 M50 44 Q62 62 82 68" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="50" cy="14" r="7" fill="${g}"/>`,
    matron:  `<circle cx="50" cy="34" r="15" fill="${g}"/><path d="M28 86 Q32 54 50 50 Q68 54 72 86 Z" fill="${d}"/><path d="M36 24 Q50 8 64 24 L58 30 Q50 20 42 30Z" fill="${c}"/><circle cx="44" cy="33" r="2.8" fill="#16240c"/><circle cx="56" cy="33" r="2.8" fill="#16240c"/><path d="M20 70 L34 62 M80 70 L66 62" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    tree:    `<path d="M46 88 L48 56 L52 56 L54 88 Z" fill="${d}"/><circle cx="50" cy="36" r="24" fill="${c}"/><circle cx="30" cy="48" r="15" fill="${c}" opacity="0.85"/><circle cx="70" cy="48" r="15" fill="${c}" opacity="0.85"/><circle cx="42" cy="30" r="3.4" fill="${g}"/><circle cx="60" cy="42" r="3.4" fill="${g}"/><circle cx="50" cy="52" r="3" fill="${g}"/>`,
    knife:   `<path d="M26 80 L70 20 Q78 34 66 48 L38 84 Z" fill="${g}"/><path d="M20 72 L34 86" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M62 62 Q76 54 84 64 Q72 74 62 62Z" fill="${c}"/>`,
    siphon:  `<path d="M34 14 L66 14 L56 44 L56 78 Q56 86 48 86 Q40 86 40 78 L40 44 Z" fill="${g}"/><path d="M38 30 L62 30 L56 44 L40 44Z" fill="${c}"/><circle cx="48" cy="62" r="4" fill="${c}"/><circle cx="48" cy="74" r="3" fill="${c}"/>`,
    leaf:    `<path d="M50 88 Q14 70 18 26 Q58 10 84 18 Q86 66 50 88Z" fill="${c}"/><path d="M50 86 Q52 48 78 24" stroke="${d}" stroke-width="4" fill="none"/><path d="M50 88 L42 94" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
    golem:   `<rect x="30" y="30" width="40" height="44" rx="10" fill="${c}"/><circle cx="50" cy="52" r="13" fill="${g}"/><path d="M50 42 L54 49 L61 50 L55 55 L57 62 L50 58 L43 62 L45 55 L39 50 L46 49Z" fill="${d}"/><rect x="16" y="40" width="12" height="30" rx="6" fill="${c}"/><rect x="72" y="40" width="12" height="30" rx="6" fill="${c}"/><circle cx="42" cy="38" r="3" fill="#241a02"/><circle cx="58" cy="38" r="3" fill="#241a02"/>`,
    auditor: `<circle cx="50" cy="36" r="16" fill="${g}"/><path d="M26 86 Q30 56 50 52 Q70 56 74 86Z" fill="${d}"/><circle cx="58" cy="36" r="9" fill="none" stroke="${c}" stroke-width="4"/><path d="M65 43 L76 56" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="42" cy="34" r="2.8" fill="#241a02"/>`,
    seraph:  `<circle cx="50" cy="34" r="12" fill="${g}"/><path d="M38 44 Q12 30 10 12 Q32 16 42 34 M62 44 Q88 30 90 12 Q68 16 58 34 M40 56 Q16 52 12 38 Q30 40 42 48 M60 56 Q84 52 88 38 Q70 40 58 48" fill="${c}"/><path d="M40 86 L46 50 L54 50 L60 86Z" fill="${g}"/><circle cx="50" cy="16" r="6" fill="none" stroke="${c}" stroke-width="3.4"/>`,
    crown:   `<path d="M16 70 L22 32 L40 52 L50 24 L60 52 L78 32 L84 70 Z" fill="${c}"/><rect x="16" y="70" width="68" height="12" rx="4" fill="${g}"/><circle cx="50" cy="60" r="5" fill="#8c1d18"/><circle cx="30" cy="62" r="4" fill="${d}"/><circle cx="70" cy="62" r="4" fill="${d}"/>`,
    seal:    `<circle cx="50" cy="46" r="27" fill="${c}"/><circle cx="50" cy="46" r="19" fill="none" stroke="${d}" stroke-width="3.4"/><path d="M50 32 L54.4 42 L65 42.6 L56.8 49 L59.6 59 L50 53 L40.4 59 L43.2 49 L35 42.6 L45.6 42Z" fill="${d}"/><path d="M38 70 L32 90 L46 80 L50 90 L54 80 L68 90 L62 70Z" fill="#8c1d18"/>`,
    bellows: `<path d="M28 78 L50 30 L72 78 Q50 88 28 78Z" fill="${d}"/><path d="M36 66 Q50 74 64 66 M40 54 Q50 60 60 54" stroke="${c}" stroke-width="4" fill="none"/><rect x="44" y="16" width="12" height="16" rx="3" fill="${c}"/><path d="M50 92 Q58 82 50 74 Q42 82 50 92Z" fill="${g}"/>`,
  };
  const scene = scenes[card.motif] || scenes.spark;
  return `<svg class="card-art" viewBox="0 0 100 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="100" height="96" fill="${d}"/><rect width="100" height="96" fill="url(#artfade)"/>${scene}</svg>`;
}

// Build one card element. size: 'hand' (big, full text) | 'lane' (medium,
// power-first) | 'mini' (opponent hand / deck fans, power + suit only).
export function cardElement(card, { size = 'hand', selected = false, affordable = true, ghost = false, index = -1 } = {}) {
  const s = SUITS[card.suit];
  const el = document.createElement('div');
  el.className = `card card-${size} suit-${card.suit}${selected ? ' selected' : ''}${affordable ? '' : ' unaffordable'}${ghost ? ' ghost' : ''}`;
  el.dataset.uid = card.uid;
  el.style.setProperty('--suit', s.color);
  el.style.setProperty('--suit-deep', s.deep);
  el.style.setProperty('--suit-glow', s.glow);
  const kindLabel = card.kind === 'unit' ? s.name.toUpperCase() : card.kind.toUpperCase();
  el.innerHTML = `
    <div class="card-top">
      <span class="card-cost" title="Energy cost">${card.cost}</span>
      <span class="card-name">${card.name}</span>
      ${suitIconSVG(card.suit, size === 'mini' ? 15 : 20)}
    </div>
    <div class="card-window">${motifArtSVG(card)}
      ${card.kind === 'unit' ? `<span class="card-power">${card.power}</span>` : `<span class="card-power trick-mark">${card.kind === 'relic' ? 'R' : '!'}</span>`}
    </div>
    <div class="card-kind">${kindLabel}${index >= 0 ? ` <span class="card-key">${index + 1}</span>` : ''}</div>
    ${size !== 'mini' ? `<div class="card-text">${card.text}</div>` : ''}`;
  return el;
}

export function cardBackElement(size = 'mini') {
  const el = document.createElement('div');
  el.className = `card card-${size} card-back`;
  el.innerHTML = `<div class="back-emblem">${suitIconSVG('ember', 16)}${suitIconSVG('tide', 16)}${suitIconSVG('thorn', 16)}${suitIconSVG('gilt', 16)}</div>`;
  return el;
}
