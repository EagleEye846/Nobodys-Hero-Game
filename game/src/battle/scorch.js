// (draft, 25 Nov 2026) Turns an enemy's palette hotter: the greys and browns go
// to black-red and ember orange, the embers and highlights burn brighter. Used
// by the scorched copies of the heath's monsters in the ember lands
// (src/data/enemies/scorched_*.js).
const RAMP = [
  [0.0, [14, 6, 5]],
  [0.3, [66, 20, 12]],
  [0.55, [128, 38, 16]],
  [0.8, [190, 78, 24]],
  [1.0, [232, 126, 44]],
];

function ramp(l) {
  for (let i = 1; i < RAMP.length; i++) {
    if (l <= RAMP[i][0]) {
      const [l0, c0] = RAMP[i - 1];
      const [l1, c1] = RAMP[i];
      const t = (l - l0) / (l1 - l0);
      return c0.map((v, k) => Math.round(v + (c1[k] - v) * t));
    }
  }
  return RAMP[RAMP.length - 1][1];
}

const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');

export function heatPalette(palette) {
  const out = {};
  for (const [key, value] of Object.entries(palette)) {
    if (typeof value !== 'string' || value[0] !== '#' || value.length !== 7) { out[key] = value; continue; }
    const r = parseInt(value.slice(1, 3), 16);
    const g = parseInt(value.slice(3, 5), 16);
    const b = parseInt(value.slice(5, 7), 16);
    const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
    const hot = r > 200 && r - b > 90; // already an ember or a flame colour
    // Embers and flames go brighter and whiter, so they read as white-hot on the body.
    out[key] = hot ? hex([255, g + 40, b + 60]) : hex(ramp(l));
  }
  return out;
}
