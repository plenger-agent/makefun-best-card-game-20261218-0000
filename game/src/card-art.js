// card-art.js — every card face is a small hand-drawn SVG scene, painted
// by code: a suit-coloured deep, god-rays from the surface, rising
// bubbles, a silhouette motif for the creature, and a seabed. No image
// files, no network — the art is part of the source the judge outlines.

const SUIT_PAINT = {
  coral: { deep: "#4a1020", mid: "#8f2438", glow: "#ff7a6b", ink: "#ffd9c9" },
  kelp: { deep: "#06281a", mid: "#145c38", glow: "#5fe08a", ink: "#d8ffd9" },
  abyss: { deep: "#0b1038", mid: "#27306e", glow: "#7a8cff", ink: "#d9e2ff" },
  pearl: { deep: "#3a2a08", mid: "#8a6414", glow: "#ffd76b", ink: "#fff3cf" },
};

export function suitPaint(suit) {
  return SUIT_PAINT[suit] || SUIT_PAINT.abyss;
}

// Deterministic bubbles so a card always wears the same face.
function bubbles(seedText, ink) {
  let seed = 0;
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  const next = () => { seed = (seed * 73 + 41) % 9973; return seed / 9973; };
  let out = "";
  for (let i = 0; i < 9; i++) {
    const cx = 8 + next() * 84;
    const cy = 8 + next() * 70;
    const r = 1 + next() * 2.6;
    out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${ink}" stroke-opacity="0.45" stroke-width="0.7"/>`;
  }
  return out;
}

// One bold silhouette per motif family — readable at thumbnail size,
// where fine detail would only turn to mush.
function motifShape(motif, glow, ink) {
  const shapes = {
    herald: `<path d="M50 18 L78 34 L50 50 L22 34 Z" fill="${glow}"/><rect x="46" y="48" width="8" height="26" fill="${ink}"/>`,
    knight: `<path d="M50 14 L72 30 L66 66 L50 80 L34 66 L28 30 Z" fill="${glow}"/><path d="M50 26 L50 68 M36 42 L64 42" stroke="${ink}" stroke-width="4"/>`,
    choir: `<circle cx="34" cy="38" r="12" fill="${glow}"/><circle cx="66" cy="38" r="12" fill="${glow}" opacity="0.75"/><circle cx="50" cy="58" r="13" fill="${ink}"/>`,
    crown: `<path d="M24 66 L30 32 L44 52 L50 26 L56 52 L70 32 L76 66 Z" fill="${glow}"/><rect x="24" y="66" width="52" height="7" fill="${ink}"/>`,
    sage: `<path d="M22 70 Q22 34 50 30 Q78 34 78 70 Z" fill="${glow}"/><path d="M34 52 Q42 42 50 52 Q58 42 66 52" stroke="${ink}" stroke-width="4" fill="none"/>`,
    fan: `<path d="M50 78 L22 34 Q50 14 78 34 Z" fill="${glow}"/><path d="M50 78 L34 30 M50 78 L50 24 M50 78 L66 30" stroke="${ink}" stroke-width="3"/>`,
    duelist: `<path d="M30 78 Q26 44 44 30 M50 78 Q50 40 66 26 M70 78 Q74 48 60 38" stroke="${glow}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    warden: `<rect x="36" y="24" width="28" height="52" rx="6" fill="${glow}"/><circle cx="50" cy="42" r="8" fill="${ink}"/>`,
    leviathan: `<path d="M14 58 Q34 30 58 38 Q84 46 88 62 Q70 76 44 72 Q20 70 14 58 Z" fill="${glow}"/><circle cx="72" cy="54" r="4" fill="${ink}"/><path d="M30 40 L24 24 M44 36 L40 20" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`,
    sponge: `<rect x="28" y="30" width="44" height="44" rx="14" fill="${glow}"/><circle cx="42" cy="46" r="5" fill="${ink}"/><circle cx="60" cy="58" r="6" fill="${ink}"/><circle cx="56" cy="40" r="3.5" fill="${ink}"/>`,
    matron: `<path d="M50 84 Q30 60 34 30 Q36 14 50 12 Q64 14 66 30 Q70 60 50 84 Z" fill="${glow}"/><path d="M50 78 Q42 52 46 28 M50 78 Q58 52 54 28" stroke="${ink}" stroke-width="3.5" fill="none"/><circle cx="43" cy="38" r="3.2" fill="${ink}"/><circle cx="57" cy="38" r="3.2" fill="${ink}"/><path d="M28 84 Q24 58 14 46 M72 84 Q76 58 86 46" stroke="${glow}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    drifter: `<path d="M18 44 Q38 30 56 42 Q74 54 86 42 L78 64 Q56 76 34 64 Q20 56 18 44 Z" fill="${glow}"/>`,
    archer: `<path d="M62 18 Q30 50 62 82" stroke="${glow}" stroke-width="6" fill="none"/><path d="M62 18 L62 82 M62 50 L86 50" stroke="${ink}" stroke-width="3.5"/>`,
    saint: `<circle cx="50" cy="30" r="13" fill="${ink}"/><path d="M50 44 L34 80 L66 80 Z" fill="${glow}"/><path d="M28 30 Q50 12 72 30" stroke="${glow}" stroke-width="4" fill="none"/>`,
    imp: `<circle cx="50" cy="46" r="19" fill="${glow}"/><path d="M36 32 L28 16 M64 32 L72 16" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><circle cx="43" cy="44" r="3" fill="${ink}"/><circle cx="57" cy="44" r="3" fill="${ink}"/>`,
    oracle: `<ellipse cx="50" cy="50" rx="30" ry="19" fill="${ink}"/><circle cx="50" cy="50" r="11" fill="${glow}"/><circle cx="50" cy="50" r="4.5" fill="#10131f"/>`,
    bard: `<path d="M38 78 L38 34 Q38 22 52 22 L70 30 L70 66" stroke="${glow}" stroke-width="6" fill="none"/><circle cx="32" cy="78" r="9" fill="${ink}"/><circle cx="64" cy="66" r="9" fill="${ink}"/>`,
    titan: `<path d="M26 82 L34 38 L50 22 L66 38 L74 82 Z" fill="${glow}"/><circle cx="43" cy="46" r="3.5" fill="${ink}"/><circle cx="57" cy="46" r="3.5" fill="${ink}"/>`,
    scout: `<path d="M50 82 Q46 52 34 40 M50 82 Q54 48 68 36 M50 82 L50 34" stroke="${glow}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="50" cy="28" r="7" fill="${ink}"/>`,
    witch: `<path d="M50 14 L74 54 L26 54 Z" fill="${glow}"/><rect x="20" y="54" width="60" height="7" rx="3" fill="${ink}"/><circle cx="50" cy="70" r="10" fill="${glow}"/>`,
    eye: `<ellipse cx="50" cy="50" rx="34" ry="22" fill="${ink}"/><circle cx="50" cy="50" r="14" fill="${glow}"/><circle cx="50" cy="50" r="6" fill="#0a0d24"/><path d="M30 30 L22 18 M50 26 L50 12 M70 30 L78 18" stroke="${glow}" stroke-width="4" stroke-linecap="round"/>`,
    angler: `<path d="M22 62 Q40 40 68 44 Q86 48 84 62 Q70 76 44 74 Q26 72 22 62 Z" fill="${glow}"/><path d="M44 44 Q40 26 58 22" stroke="${ink}" stroke-width="3.5" fill="none"/><circle cx="60" cy="22" r="6" fill="${ink}"/><path d="M66 58 L72 66 L78 58" stroke="${ink}" stroke-width="3" fill="none"/>`,
    pressure: `<circle cx="50" cy="50" r="27" fill="none" stroke="${glow}" stroke-width="7"/><circle cx="50" cy="50" r="15" fill="${ink}"/><path d="M50 8 L50 20 M50 80 L50 92 M8 50 L20 50 M80 50 L92 50" stroke="${glow}" stroke-width="5" stroke-linecap="round"/>`,
    smoker: `<path d="M36 84 L44 44 L56 44 L64 84 Z" fill="${glow}"/><path d="M50 44 Q38 30 50 18 Q62 30 50 44" fill="${ink}" opacity="0.85"/>`,
    duchess: `<path d="M28 30 Q50 16 72 30 L64 58 Q50 70 36 58 Z" fill="${glow}"/><path d="M38 56 L42 70 L47 57 M53 57 L58 70 L62 56" stroke="${ink}" stroke-width="3.5" fill="none"/>`,
    drowned: `<circle cx="34" cy="42" r="11" fill="${glow}" opacity="0.8"/><circle cx="66" cy="42" r="11" fill="${glow}" opacity="0.6"/><path d="M28 78 Q50 62 72 78" stroke="${ink}" stroke-width="5" fill="none"/>`,
    squid: `<path d="M50 16 Q72 34 68 56 L32 56 Q28 34 50 16 Z" fill="${glow}"/><path d="M36 56 Q32 72 26 80 M50 56 L50 82 M64 56 Q68 72 74 80" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    nun: `<path d="M50 18 Q74 34 70 82 L30 82 Q26 34 50 18 Z" fill="${glow}"/><ellipse cx="50" cy="42" rx="12" ry="15" fill="${ink}"/>`,
    king: `<path d="M22 62 L28 28 L44 48 L50 22 L56 48 L72 28 L78 62 Z" fill="${glow}"/><rect x="22" y="62" width="56" height="8" fill="${ink}"/><circle cx="50" cy="80" r="6" fill="${glow}"/>`,
    shark: `<path d="M12 56 Q40 34 70 42 L90 30 L84 56 L90 78 Q58 78 34 70 Q16 64 12 56 Z" fill="${glow}"/><circle cx="68" cy="52" r="3.5" fill="${ink}"/>`,
    mother: `<path d="M20 64 Q50 34 80 64 Q50 84 20 64 Z" fill="${glow}"/><circle cx="50" cy="52" r="13" fill="${ink}"/><circle cx="45" cy="47" r="4" fill="#ffffff"/>`,
    oyster: `<path d="M18 58 Q50 26 82 58 Q50 80 18 58 Z" fill="${glow}"/><path d="M26 56 Q50 40 74 56" stroke="${ink}" stroke-width="4" fill="none"/><circle cx="50" cy="52" r="7" fill="${ink}"/>`,
    seraph: `<circle cx="50" cy="40" r="12" fill="${ink}"/><path d="M38 46 Q14 34 12 58 Q28 62 40 58 M62 46 Q86 34 88 58 Q72 62 60 58" fill="${glow}"/><path d="M42 54 L58 54 L54 82 L46 82 Z" fill="${glow}"/>`,
    golem: `<rect x="30" y="26" width="40" height="46" rx="8" fill="${glow}"/><circle cx="50" cy="44" r="10" fill="${ink}"/><path d="M38 64 L62 64" stroke="${ink}" stroke-width="4"/>`,
    auditor: `<circle cx="42" cy="42" r="19" fill="none" stroke="${glow}" stroke-width="7"/><path d="M56 56 L80 80" stroke="${ink}" stroke-width="8" stroke-linecap="round"/><path d="M34 42 L40 48 L52 34" stroke="${ink}" stroke-width="4" fill="none"/>`,
    jelly: `<path d="M24 52 Q24 24 50 24 Q76 24 76 52 Q63 44 50 52 Q37 44 24 52 Z" fill="${glow}"/><path d="M34 52 Q30 68 36 80 M50 52 Q46 70 52 84 M66 52 Q70 68 64 80" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    trick: `<path d="M54 10 L26 54 L46 54 L40 90 L76 42 L54 42 Z" fill="${glow}"/>`,
  };
  return shapes[motif] || shapes.trick;
}

// The full painted face of one card, as inline SVG.
export function paintCardFace(card) {
  const p = suitPaint(card.suit);
  return `<svg class="card-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="g-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.deep}"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="url(#g-${card.id})"/>
    <path d="M18 0 L34 0 L22 100 L6 100 Z" fill="#ffffff" opacity="0.07"/>
    <path d="M58 0 L70 0 L64 100 L50 100 Z" fill="#ffffff" opacity="0.05"/>
    ${bubbles(card.name, p.ink)}
    ${motifShape(card.motif, p.glow, p.ink)}
    <path d="M0 92 Q16 84 32 92 Q48 100 64 92 Q82 84 100 92 L100 100 L0 100 Z" fill="#05070f" opacity="0.55"/>
  </svg>`;
}

// Suit glyphs: branch, leaf, eye, orb — shape first, colour second.
export function suitGlyph(suit, size = 18) {
  const p = suitPaint(suit);
  const paths = {
    coral: `<path d="M12 21 V9 M12 13 L6 7 M12 11 L18 5 M12 16 L5 13 M12 15 L19 12" stroke="${p.glow}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    kelp: `<path d="M12 3 Q20 10 18 17 Q16 22 9 21 Q4 14 12 3 Z" fill="${p.glow}"/><path d="M12 6 L11 20" stroke="#06281a" stroke-width="1.8"/>`,
    abyss: `<ellipse cx="12" cy="12" rx="9" ry="6" fill="${p.ink}"/><circle cx="12" cy="12" r="3.6" fill="${p.glow}"/><circle cx="12" cy="12" r="1.6" fill="#0a0d24"/>`,
    pearl: `<circle cx="12" cy="12" r="8" fill="${p.glow}"/><circle cx="9" cy="9" r="2.6" fill="#ffffff"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${paths[suit] || paths.pearl}</svg>`;
}

// A rival's portrait medallion: a crowned silhouette over its suit deep.
export function paintRivalPortrait(rival, size = 84) {
  const p = suitPaint(rival.suit);
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="rp-${rival.id}" cx="0.5" cy="0.35" r="0.9">
      <stop offset="0" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.deep}"/>
    </radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#rp-${rival.id})"/>
    ${bubbles(rival.name, p.ink)}
    ${motifShape(rival.motif, p.glow, p.ink)}
    <circle cx="50" cy="50" r="47" fill="none" stroke="${p.glow}" stroke-width="2.5"/>
  </svg>`;
}
