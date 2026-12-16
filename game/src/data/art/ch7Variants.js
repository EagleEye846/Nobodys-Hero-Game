// Variants of the props chapter 7's rooms repeat the most (reeds, flower patches, fallen blossom, drifts, barrels and
// the like): each is the same picture turned round, or the same picture in another colour, so a field of them
// never looks stamped. Built from the finished sprites once (addVariants, called at the end of props.js), under
// the ids `<name>_b` and `<name>_c`; same footprint as the original. (draft, 6 Dec 2026)

const hex = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
const toHex = ([r, g, b]) => `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;

function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hslToRgb([h, s, l]) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const parse = (h) => hex(parseInt(h.slice(1), 16));

// Colour changes: each takes [r, g, b] and gives [r, g, b].
const SHIFT = {
  // Greens a touch drier and yellower (late grass).
  dry: (c) => { const [h, s, l] = rgbToHsl(c); return h > 70 && h < 170 ? hslToRgb([h - 18, s * 0.9, l + 0.02]) : c; },
  // Greens a touch cooler and deeper (damp ground).
  cool: (c) => { const [h, s, l] = rgbToHsl(c); return h > 70 && h < 170 ? hslToRgb([h + 14, s, l - 0.03]) : c; },
  // Whites go a pale pink.
  blush: (c) => (c[0] > 225 && c[1] > 225 && c[2] > 200 ? [255, 226, 238] : c),
  // Yellows go a soft orange.
  amber: (c) => { const [h, s, l] = rgbToHsl(c); return h > 35 && h < 65 && s > 0.5 ? hslToRgb([h - 16, s, l]) : c; },
  // Pinks go a little paler and whiter.
  pale: (c) => { const [h, s, l] = rgbToHsl(c); return (h > 320 || h < 15) && s > 0.3 ? hslToRgb([h, s * 0.7, Math.min(0.95, l + 0.08)]) : c; },
  // Wood goes a shade greyer and older.
  weathered: (c) => { const [h, s, l] = rgbToHsl(c); return h > 15 && h < 45 && s > 0.2 ? hslToRgb([h + 4, s * 0.7, l - 0.02]) : c; },
};

// name -> [ [suffix, flip, shift or null], ... ]
const VARIANTS = {
  sy_reeds: [['b', true, 'cool'], ['c', false, 'dry']],
  daisy_patch: [['b', true, null], ['c', false, 'blush']],
  buttercups: [['b', true, null], ['c', false, 'amber']],
  prl_branch: [['b', true, 'pale'], ['c', true, null]],
  pft_petal_drift_small: [['b', true, null], ['c', false, 'pale']],
  pft_petal_drift: [['b', true, null], ['c', false, 'pale']],
  pft_barrel: [['b', true, 'weathered']],
  pft_crates: [['b', true, 'weathered']],
  pft_sacks: [['b', true, null]],
  pft_bucket: [['b', true, 'weathered']],
  pds_paper_sheets: [['b', true, null]],
  pds_paper_rack: [['b', true, null]],
  pds_drying_boards: [['b', true, null]],
  pft_stone_lantern: [['b', true, null]],
};
export const VARIANT_NAMES = VARIANTS;

export function addVariants(sprites, palette, footprints) {
  const charOf = new Map(Object.entries(palette).map(([c, h]) => [h.toLowerCase(), c]));
  let next = 0xe200;
  const charFor = (h) => {
    const key = h.toLowerCase();
    if (!charOf.has(key)) {
      while (palette[String.fromCharCode(next)]) next++;
      const c = String.fromCharCode(next++);
      palette[c] = h;
      charOf.set(key, c);
    }
    return charOf.get(key);
  };
  for (const [name, list] of Object.entries(VARIANTS)) {
    const rows = sprites[name];
    if (!rows) continue;
    for (const [suffix, flip, shift] of list) {
      const id = `${name}_${suffix}`;
      if (sprites[id]) continue;
      const cache = new Map();
      const recolour = (c) => {
        if (!shift || c === '.' || !palette[c] || !/^#[0-9a-f]{6}$/i.test(palette[c])) return c;
        if (!cache.has(c)) cache.set(c, charFor(toHex(SHIFT[shift](parse(palette[c])))));
        return cache.get(c);
      };
      sprites[id] = rows.map((row) => {
        const cells = [...row].map(recolour);
        return (flip ? cells.reverse() : cells).join('');
      });
      if (footprints[name]) footprints[id] = footprints[name];
    }
  }
}
