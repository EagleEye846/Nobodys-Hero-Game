// (draft) Small tools for a boss's last moments in battle (its `death` and
// `spared` clips): every frame is made from the boss's own sprite rows, moved
// a pixel at a time, so it stays on model and the motion does the work.
// Rows are strings, '.' is empty.

// Eased 0..1 over `n` steps (k for each step, first 1/n, last 1).
export const steps = (n) => Array.from({ length: n }, (_, i) => (i + 1) / n);
export const easeInOut = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
export const easeOut = (k) => 1 - (1 - k) * (1 - k);
export const lerp = (a, b, k) => a + (b - a) * k;

// One row slid `dx` pixels (right if positive), keeping its width.
export function slide(row, dx) {
  if (!dx) return row;
  const w = row.length;
  return dx > 0 ? ('.'.repeat(dx) + row).slice(0, w) : (row + '.'.repeat(-dx)).slice(-dx, -dx + w);
}
// Everything moved `dx` across and `dy` down (rows from rows `from` to `to` only, if given).
export function moved(rows, dx, dy = 0, from = 0, to = rows.length - 1) {
  const w = rows[0].length;
  const blank = '.'.repeat(w);
  const out = [...rows];
  for (let y = from; y <= to; y++) {
    const src = y - dy;
    out[y] = src >= from && src <= to ? slide(rows[src], dx) : blank;
  }
  return out;
}
// A ripple running down it: each row slid by a sine of its height.
export function rippled(rows, amp, phase, from = 0, to = rows.length - 1, freq = 0.45) {
  return rows.map((row, y) => (y < from || y > to ? row : slide(row, Math.round(amp * Math.sin(y * freq + phase)))));
}
// Colours swapped by a map ({ l: 'L', L: 'l' }).
export const recolour = (rows, map) => rows.map((row) => row.replace(/./g, (c) => map[c] ?? c));

// Bits that come loose and fall: `bits` is a list of { x, y, vx, vy, c, at }
// (start pixel, speed in pixels a frame, colour, the frame it comes loose);
// each frame they're drawn where they've got to, falling faster as they go,
// only over empty pixels and inside the frame.
export function withBits(rows, bits, frame, gravity = 0.12) {
  const g = rows.map((row) => row.split(''));
  for (const bit of bits) {
    const t = frame - bit.at;
    if (t < 0) continue;
    const x = Math.round(bit.x + bit.vx * t + (bit.sway ?? 0) * Math.sin(t * 0.9 + bit.x));
    const y = Math.round(bit.y + bit.vy * t + gravity * t * t);
    // (A bit can be `w` pixels wide: a leaf, not a speck.)
    for (let i = 0; i < (bit.w ?? 1); i++) {
      if (y < 0 || y >= g.length || x + i < 0 || x + i >= g[0].length || g[y][x + i] !== '.') continue;
      g[y][x + i] = bit.c;
    }
  }
  return g.map((row) => row.join(''));
}

// A seeded random, so the same frames come out every time.
export function seeded(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pixels on its edge (next to empty) whose colour is one of `colours`, picked at random.
export function edgePixels(rows, colours, count, seed = 1) {
  const found = [];
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (!colours.includes(c)) return;
    if (row[x - 1] === '.' || row[x + 1] === '.' || rows[y - 1]?.[x] === '.' || rows[y + 1]?.[x] === '.') found.push({ x, y, c });
  }));
  const rand = seeded(seed);
  const out = [];
  while (out.length < count && found.length) out.push(found.splice(Math.floor(rand() * found.length), 1)[0]);
  return out;
}
