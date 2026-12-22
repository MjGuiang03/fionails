// Draws the illustrated almond nails as an SVG string, in any color.
// Used by the landing page (live color preview) and by scripts/make-nail-art.mjs (static files).
// Pure module: no imports, so Node scripts can use it directly.

// Almond nail, 90 wide and 180 tall, tip at the top.
const NAIL = "M0,150 C0,86 14,34 45,0 C76,34 90,86 90,150 C90,168 72,180 45,180 C18,180 0,168 0,150 Z";

// Five nails fanned like a hand, plus a single upright nail for close-ups.
const HAND = [
  { cx: 205, by: 540, rot: -15, s: 1.12 },
  { cx: 330, by: 488, rot: -6, s: 1.28 },
  { cx: 455, by: 470, rot: 0, s: 1.34 },
  { cx: 580, by: 488, rot: 6, s: 1.28 },
  { cx: 705, by: 545, rot: 15, s: 1.08 },
];
const VIEWBOX = { hand: "30 195 850 420", single: "-26 -14 142 222" };

// The design illustration used for each starting design. Designs added in admin use their photo.
export const NAIL_KIND_BY_DESIGN = {
  "french-tip": "french",
  "jelly-nails": "jelly",
  "milky-nails": "milky",
  "3d-nails": "3d",
  "marble-nails": "marble",
};
export const NAIL_KINDS = ["french", "jelly", "milky", "3d", "marble"];

const DEFAULT_COLOR = {
  french: "#fffdfb",
  jelly: "#ec3f78",
  milky: "#fbf5f1",
  "3d": "#efcabf",
  marble: "#fbfaf7",
};

// ---- color helpers -------------------------------------------------------
const HEX = /^#[0-9a-f]{6}$/i;
const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const mix = (a, b, t) => toHex(toRgb(a).map((v, i) => v + (toRgb(b)[i] - v) * t));
const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const safeColor = (kind, color) => (HEX.test(color ?? "") ? color.toLowerCase() : DEFAULT_COLOR[kind]);

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---- shared pieces --------------------------------------------------------
function baseDefs(p) {
  return `
  <filter id="${p}drop" x="-40%" y="-30%" width="180%" height="170%">
    <feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#5a3b33" flood-opacity=".18"/>
  </filter>
  <filter id="${p}lift" x="-50%" y="-50%" width="200%" height="200%">
    <feDropShadow dx="1.5" dy="3" stdDeviation="2.2" flood-color="#6b4136" flood-opacity=".35"/>
  </filter>
  <clipPath id="${p}nail"><path d="${NAIL}"/></clipPath>
  <linearGradient id="${p}sheer" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f7e1da"/><stop offset="1" stop-color="#efc6bb"/>
  </linearGradient>
  <radialGradient id="${p}jellyGlow" cx=".45" cy=".42" r=".5">
    <stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${p}petal" cx=".38" cy=".32" r=".75">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f7eef0"/><stop offset="1" stop-color="#e5d3d8"/>
  </radialGradient>
  <radialGradient id="${p}gold" cx=".35" cy=".3" r=".8">
    <stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e2b955"/><stop offset="1" stop-color="#9c7224"/>
  </radialGradient>
  <radialGradient id="${p}pearl" cx=".35" cy=".3" r=".8">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f1ece8"/><stop offset="1" stop-color="#cfc6c0"/>
  </radialGradient>`;
}

// Gradients that depend on the chosen color, one set per kind.
function colorDefs(p, kind, c) {
  switch (kind) {
    case "jelly":
      return `<linearGradient id="${p}jelly" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stop-color="${mix(c, "#ffffff", 0.35)}" stop-opacity=".72"/>
        <stop offset=".55" stop-color="${c}" stop-opacity=".86"/>
        <stop offset="1" stop-color="${mix(c, "#000000", 0.22)}" stop-opacity=".95"/>
      </linearGradient>`;
    case "milky":
      return `<radialGradient id="${p}milk" cx=".5" cy=".9" r=".9">
        <stop offset="0" stop-color="${mix(c, "#e6c3b8", 0.35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, "#ffffff", 0.6)}"/>
      </radialGradient>`;
    case "3d":
      return `<linearGradient id="${p}nude" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${mix(c, "#ffffff", 0.3)}"/><stop offset="1" stop-color="${mix(c, "#a86f5f", 0.12)}"/>
      </linearGradient>`;
    case "marble":
      return `<linearGradient id="${p}marbleBase" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${mix(c, "#ffffff", 0.5)}"/><stop offset="1" stop-color="${mix(c, "#000000", 0.05)}"/>
      </linearGradient>`;
    default:
      return "";
  }
}

const gloss = `
  <path d="M17,148 C13,104 21,60 38,28" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/>
  <circle cx="64" cy="128" r="3.2" fill="#fff" fill-opacity=".5"/>`;

function flower(p, cx, cy, r) {
  let petals = "";
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
    petals += `<circle cx="${(cx + Math.cos(a) * r * 0.62).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.62).toFixed(1)}" r="${(r * 0.5).toFixed(1)}" fill="url(#${p}petal)"/>`;
  }
  return `<g filter="url(#${p}lift)">${petals}<circle cx="${cx}" cy="${cy}" r="${(r * 0.34).toFixed(1)}" fill="url(#${p}gold)"/></g>`;
}
const pearl = (p, cx, cy, r) =>
  `<g filter="url(#${p}lift)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}pearl)"/><circle cx="${cx - r * 0.35}" cy="${cy - r * 0.35}" r="${r * 0.25}" fill="#fff"/></g>`;

// Each kind returns the nail's base, what is clipped inside it, and what sits on top.
const KINDS = {
  french: (p, i, c) => ({
    base: `<path d="${NAIL}" fill="url(#${p}sheer)"/>`,
    inner: `<path d="M-6,-6 H96 V46 Q45,92 -6,46 Z" fill="${c}"/><path d="M-6,46 Q45,92 96,46" fill="none" stroke="${mix(c, "#b08478", 0.35)}" stroke-opacity=".6" stroke-width="1.2"/>`,
    top: "",
  }),
  jelly: (p) => ({
    base: `<path d="${NAIL}" fill="url(#${p}jelly)"/>`,
    inner: `<path d="${NAIL}" fill="url(#${p}jellyGlow)"/><path d="M60,30 C70,60 74,96 72,140" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>`,
    top: "",
  }),
  milky: (p) => ({
    base: `<path d="${NAIL}" fill="url(#${p}milk)"/>`,
    inner: `<path d="M8,20 Q45,8 82,20 L82,6 L8,6 Z" fill="#fff" fill-opacity=".7"/>`,
    top: "",
  }),
  "3d": (p, i) => {
    const deco = [
      flower(p, 45, 72, 26) + pearl(p, 30, 118, 6),
      pearl(p, 32, 58, 8) + pearl(p, 52, 78, 10) + pearl(p, 40, 102, 6),
      flower(p, 45, 62, 32) + pearl(p, 28, 112, 7) + pearl(p, 60, 120, 5),
      pearl(p, 58, 56, 8) + pearl(p, 38, 78, 10) + pearl(p, 50, 102, 6),
      flower(p, 45, 80, 22),
    ][i];
    return { base: `<path d="${NAIL}" fill="url(#${p}nude)"/>`, inner: "", top: deco };
  },
  marble: (p, i, c) => {
    const r = rng(17 + i * 101);
    const dark = luminance(c) < 0.35;
    let veins = "";
    for (let v = 0; v < 4; v++) {
      let x = 5 + r() * 80;
      let y = -5;
      let d = `M${x.toFixed(1)},${y}`;
      while (y < 190) {
        const nx = Math.min(95, Math.max(-5, x + (r() - 0.5) * 46));
        const ny = y + 22 + r() * 30;
        d += ` Q${(x + (r() - 0.5) * 30).toFixed(1)},${((y + ny) / 2).toFixed(1)} ${nx.toFixed(1)},${ny.toFixed(1)}`;
        x = nx;
        y = ny;
      }
      const gold = v === 0;
      const vein = dark ? "#e9e6e1" : "#8f9299";
      veins += `<path d="${d}" fill="none" stroke="${gold ? "#c79d45" : vein}" stroke-opacity="${gold ? 0.9 : 0.32 + r() * 0.25}" stroke-width="${gold ? 1.4 : (1.2 + r() * 2.6).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return { base: `<path d="${NAIL}" fill="url(#${p}marbleBase)"/>`, inner: veins, top: "" };
  },
};

function nail(p, kind, index, color, placement) {
  const d = KINDS[kind](p, index, color);
  const transform = placement
    ? `translate(${placement.cx},${placement.by}) rotate(${placement.rot}) scale(${placement.s}) translate(-45,-180)`
    : "";
  return `
  <g transform="${transform}">
    <g filter="url(#${p}drop)">${d.base}</g>
    <g clip-path="url(#${p}nail)">${d.inner}${gloss}</g>
    <path d="${NAIL}" fill="none" stroke="#5a3b33" stroke-opacity=".1" stroke-width="1"/>
    ${d.top}
  </g>`;
}

const escapeAttr = (text) => String(text).replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`);

/**
 * Build the SVG markup.
 * kinds: one kind for all nails, or an array of five (hand) kinds.
 * color: "#rrggbb" for every nail (ignored when invalid). layout: "hand" | "single".
 * id: unique prefix so several SVGs can share a page.
 */
export function buildNailSvg({ kinds, color, layout = "hand", id = "n", label = "" }) {
  const list = layout === "single" ? [Array.isArray(kinds) ? kinds[0] : kinds] : Array.isArray(kinds) ? kinds : Array(5).fill(kinds);
  const p = `${String(id).replace(/[^a-z0-9-]/gi, "")}-`;
  const unique = [...new Set(list)];
  const colors = Object.fromEntries(unique.map((k) => [k, safeColor(k, color)]));
  const defs = baseDefs(p) + unique.map((k) => colorDefs(p, k, colors[k])).join("");
  const body =
    layout === "single"
      ? nail(p, list[0], 2, colors[list[0]], null)
      : list.map((k, i) => nail(p, k, i, colors[k], HAND[i])).join("");
  const a11y = label ? `role="img" aria-label="${escapeAttr(label)}"` : `aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX[layout]}" ${a11y}><defs>${defs}</defs>${body}</svg>`;
}
