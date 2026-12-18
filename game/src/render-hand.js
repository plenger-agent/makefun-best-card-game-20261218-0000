// render-hand.js — builds one card as DOM: gold cost orb, huge power badge,
// and a suit emblem drawn as inline SVG (sun, flower, swirl, wave) so suits
// read by shape and colour at any size, never by text alone.
import { SUITS } from './deck.js';

const EMBLEMS = {
  sun: (colour) => `
    <circle cx="50" cy="50" r="21" fill="${colour}"/>
    ${[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const x1 = 50 + Math.cos(rad) * 27; const y1 = 50 + Math.sin(rad) * 27;
      const x2 = 50 + Math.cos(rad) * 42; const y2 = 50 + Math.sin(rad) * 42;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${colour}" stroke-width="9" stroke-linecap="round"/>`;
    }).join('')}
    <circle cx="43" cy="46" r="3.4" fill="#fff"/><circle cx="57" cy="46" r="3.4" fill="#fff"/>
    <path d="M42 57 Q50 63 58 57" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
  flower: (colour) => `
    ${[0, 72, 144, 216, 288].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const cx = 50 + Math.cos(rad) * 24; const cy = 50 + Math.sin(rad) * 24;
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="17" fill="${colour}"/>`;
    }).join('')}
    <circle cx="50" cy="50" r="15" fill="#ffc300"/>
    <circle cx="45" cy="47" r="2.8" fill="#14213d"/><circle cx="55" cy="47" r="2.8" fill="#14213d"/>
    <path d="M44 54 Q50 59 56 54" stroke="#14213d" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  swirl: (colour) => `
    <path d="M50 12 a38 38 0 1 1 -27 65 a30 30 0 1 0 21 -51 a22 22 0 1 1 -16 38 a14 14 0 1 0 10 -24"
      fill="none" stroke="${colour}" stroke-width="11" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="6" fill="${colour}"/>`,
  wave: (colour) => `
    <path d="M8 38 Q24 20 40 38 T72 38 T104 38" fill="none" stroke="${colour}" stroke-width="11" stroke-linecap="round"/>
    <path d="M8 62 Q24 44 40 62 T72 62 T104 62" fill="none" stroke="${colour}" stroke-width="11" stroke-linecap="round" opacity=".65"/>
    <circle cx="82" cy="22" r="7" fill="${colour}"/>`,
};

export function suitEmblemSvg(suitKey, pixelSize) {
  const suit = SUITS[suitKey];
  return `<svg width="${pixelSize}" height="${pixelSize}" viewBox="0 0 100 100" aria-hidden="true">${EMBLEMS[suit.shape](suit.colour)}</svg>`;
}

export function suitGlyph(suitKey) {
  return { solar: '☀', bloom: '✿', gale: '🌀', tide: '≈' }[suitKey];
}

// size: 'hand' (your big cards) | 'lane' (placed crew) | 'rival' (their hand)
export function buildCardElement(card, { size = 'hand', intent = false, beatsRival = false, dealtIndex = null } = {}) {
  const dims = {
    hand: { width: 134, height: 138, name: 17, art: 50, tag: 14 },
    lane: { width: 94, height: 98, name: 13, art: 36, tag: 11 },
    rival: { width: 80, height: 92, name: 11, art: 34, tag: 10 },
    draft: { width: 196, height: 262, name: 24, art: 118, tag: 18 },
  }[size];
  const el = document.createElement('div');
  el.className = `card suit-${card.suit}${card.trick ? ' trick-card' : ''}${intent ? ' intent-card' : ''}${beatsRival ? ' beats-rival' : ''}`;
  el.style.width = `${dims.width}px`;
  el.style.height = `${dims.height}px`;
  el.dataset.cardId = card.id;
  el.title = `${card.name} — ${card.blurb}`;
  if (dealtIndex !== null) {
    el.classList.add('dealt');
    el.style.animationDelay = `${dealtIndex * 90}ms`;
  }
  el.innerHTML = `
    <div class="cost-orb" title="Energy cost">${card.cost}</div>
    <div class="card-name" style="font-size:${dims.name}px">${card.name}</div>
    <div class="suit-art" style="height:${dims.art + 14}px">${suitEmblemSvg(card.suit, dims.art)}</div>
    <div class="suit-tag" style="font-size:${dims.tag}px">${suitGlyph(card.suit)} ${SUITS[card.suit].label}${card.trick ? ' TRICK' : ''}</div>
    <div class="power-badge" title="Power">${card.trick ? '!' : card.power}</div>`;
  return el;
}

export function buildCardBack(width, height) {
  const el = document.createElement('div');
  el.className = 'card-back';
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
  el.textContent = '★';
  return el;
}
