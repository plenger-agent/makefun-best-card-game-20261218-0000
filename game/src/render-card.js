// render-card.js — one card, rendered the same everywhere: painted
// SVG face, cost gem top-left, suit glyph top-right, name on a ribbon,
// one line of rule or flavour, and a huge power numeral that reads at
// thumbnail size. Intent cards wear a red INTENT ribbon; cards that
// counter the intent glow green with a COUNTERS tag.

import { SUITS } from "./deck-of-the-deep.js";
import { paintCardFace, suitGlyph, suitPaint } from "./card-art.js";

export function renderCard(card, opts = {}) {
  const p = suitPaint(card.suit);
  const classes = ["card", `suit-${card.suit}`];
  if (opts.intent) classes.push("intent-card");
  if (opts.selected) classes.push("selected");
  if (opts.counters) classes.push("counters");
  if (opts.unaffordable) classes.push("unaffordable");
  if (opts.mini) classes.push("mini");
  if (opts.fallen) classes.push("fallen");
  const power = card.kind === "trick"
    ? `<span class="power trick-power">!</span>`
    : `<span class="power">${card.power}</span>`;
  const cost = opts.hideCost ? "" : `<span class="cost">${opts.cost ?? card.cost}</span>`;
  const ribbon = opts.intent ? `<span class="intent-ribbon">INTENT</span>` : "";
  const tag = opts.counters ? `<span class="counter-tag">COUNTERS +2</span>` : "";
  const attrs = opts.attrs || "";
  return `<article class="${classes.join(" ")}" ${attrs} style="--glow:${p.glow};--deep:${p.deep}" title="${card.name} — ${card.flavour}">
    ${ribbon}
    <header class="card-head">${cost}<span class="card-name">${card.name}</span><span class="card-suit">${suitGlyph(card.suit, opts.mini ? 14 : 20)}</span></header>
    <div class="card-face">${paintCardFace(card)}${power}</div>
    <footer class="card-foot"><span class="suit-label">${SUITS[card.suit].label}${card.kind === "trick" ? " TRICK" : ""}</span><span class="card-text">${card.flavour}</span></footer>
    ${tag}
  </article>`;
}

// A face-down rival card back: concentric pearl rings on abyss blue.
export function renderCardBack() {
  return `<article class="card card-back" aria-hidden="true">
    <svg viewBox="0 0 100 140"><rect width="100" height="140" fill="#101a3d"/>
    <circle cx="50" cy="66" r="30" fill="none" stroke="#ffd76b" stroke-width="2.5"/>
    <circle cx="50" cy="66" r="19" fill="none" stroke="#7a8cff" stroke-width="2"/>
    <circle cx="50" cy="66" r="8" fill="#ffd76b"/>
    <path d="M14 14 Q50 30 86 14 M14 126 Q50 110 86 126" stroke="#7a8cff" fill="none" stroke-width="2"/></svg>
  </article>`;
}

// The suit wheel, printed wherever a new player lands: shape, colour,
// verb, and the pearl that trumps them all.
export function renderSuitWheel() {
  const rows = ["coral", "kelp", "abyss"].map((suit) => {
    const s = SUITS[suit];
    return `<span class="wheel-step">${suitGlyph(suit, 17)}<b>${s.label}</b><i>${s.verb}</i></span><span class="wheel-arrow">▸</span>`;
  }).join("");
  return `<div class="suit-wheel"><span class="wheel-title">SUIT WHEEL +2</span>${rows}
    <span class="wheel-step">${suitGlyph("coral", 17)}<b>CORAL</b></span>
    <span class="wheel-pearl">${suitGlyph("pearl", 17)}<b>PEARL</b> trumps every suit — at a premium price</span></div>`;
}
