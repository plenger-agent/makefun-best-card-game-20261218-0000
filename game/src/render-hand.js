// render-hand.js — one card's DOM: giant power, suit shape + colour, cost.
// Legible at thumbnail size is the whole point of this file.
import { SUITS } from "./deck.js";

export function suitEmblem(suitKey, size = 34) {
  const suit = SUITS[suitKey];
  const shapes = {
    solar: `<circle cx="20" cy="20" r="8" fill="${suit.colour}"/>` +
      Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return `<line x1="${20 + 11 * Math.cos(a)}" y1="${20 + 11 * Math.sin(a)}" x2="${20 + 17 * Math.cos(a)}" y2="${20 + 17 * Math.sin(a)}" stroke="${suit.colour}" stroke-width="3.4" stroke-linecap="round"/>`;
      }).join(""),
    bloom: Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 3;
      return `<ellipse cx="${20 + 9 * Math.cos(a)}" cy="${20 + 9 * Math.sin(a)}" rx="7" ry="5" fill="${suit.colour}" transform="rotate(${i * 60} ${20 + 9 * Math.cos(a)} ${20 + 9 * Math.sin(a)})"/>`;
    }).join("") + `<circle cx="20" cy="20" r="4.5" fill="#fef08a"/>`,
    gale: `<path d="M6 14h20a6 6 0 1 0-6-6M4 22h26a6 6 0 1 1-6 6M8 30h14" fill="none" stroke="${suit.colour}" stroke-width="3.6" stroke-linecap="round"/>`,
    tide: `<path d="M3 14q6-7 12 0t12 0 10 0M3 25q6-7 12 0t12 0 10 0" fill="none" stroke="${suit.colour}" stroke-width="3.6" stroke-linecap="round"/>`,
  };
  return `<svg class="emblem" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${shapes[suitKey]}</svg>`;
}

// opts: { size: 'hand'|'lane'|'draft', selected, counterGlow, intent, affordable }
export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const classes = ["card", `sz-${opts.size || "hand"}`, `suit-${card.suit}`];
  if (opts.selected) classes.push("selected");
  if (opts.counterGlow) classes.push("counter-glow");
  if (opts.intent) classes.push("intent-card");
  if (opts.affordable === false) classes.push("unaffordable");
  const power = card.kind === "trick" ? "✦" : card.power;
  return `<div class="${classes.join(" ")}" data-card-id="${card.id}" style="--suit:${suit.colour};--deep:${suit.deep}" title="${card.name} — ${card.flavour}">
    <div class="card-top"><span class="power">${power}</span>${suitEmblem(card.suit, opts.size === "lane" ? 24 : 34)}</div>
    <div class="card-name">${card.name}</div>
    <div class="card-suit">${suit.glyph} ${suit.name}${card.kind === "trick" ? " TRICK" : ""}</div>
    <div class="card-text">${card.flavour}</div>
    <div class="cost" title="Energy cost">⚡${card.cost}</div>
    ${opts.counterGlow ? `<div class="counter-tag">COUNTERS!</div>` : ""}
  </div>`;
}
