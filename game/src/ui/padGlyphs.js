// (draft) Controller buttons, drawn small in the words: where the game says
// 'Press Z' and you're playing on a pad, it shows the button instead (see
// padText and padGlyph in src/engine/input.js, and text.js, which calls
// drawPadGlyphs over every line it draws). Each button is a little pixel
// picture, made once per size and kept: a dark round face button with its
// letter (or its shape, on a PlayStation pad), a dark pill for a shoulder,
// a trigger or START, and a plus for the d-pad with the way it means lit.
import { GLYPH_PATTERN, padStyle } from '../engine/input.js';

// Letters and shapes, one string a row, '#' lit.
const BIG = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  // PlayStation's four shapes.
  cross: ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#'],
  circle: ['..###..', '.#...#.', '#.....#', '#.....#', '#.....#', '.#...#.', '..###..'],
  square: ['#######', '#.....#', '#.....#', '#.....#', '#.....#', '#.....#', '#######'],
  triangle: ['...#...', '...#...', '..#.#..', '..#.#..', '.#...#.', '.#...#.', '#######'],
};
const SMALL = {
  L: ['#..', '#..', '#..', '#..', '###'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'], '+': ['...', '.#.', '###', '.#.', '...'],
  '-': ['...', '...', '###', '...', '...'],
  3: ['##.', '..#', '##.', '..#', '##.'],
  // START (three lines) and BACK / VIEW (two little windows).
  menu: ['#####', '.....', '#####', '.....', '#####'],
  view: ['###..', '#.###', '###.#', '..#.#', '..###'],
};

// What each button (its place in the "standard" layout) shows, per style:
// [kind, label, colour]. 'face' is round; 'pill' is a shoulder, trigger or
// START; 'dpad' is the plus, with that way lit.
const FACE_COLOURS = { A: '#6fd04e', B: '#f05a4e', X: '#4f9df5', Y: '#f5cc45' };
const LIGHT = '#ece6f6';
const STYLES = {
  xbox: {
    0: ['face', 'A', FACE_COLOURS.A], 1: ['face', 'B', FACE_COLOURS.B], 2: ['face', 'X', FACE_COLOURS.X], 3: ['face', 'Y', FACE_COLOURS.Y],
    4: ['pill', 'LB'], 5: ['pill', 'RB'], 6: ['pill', 'LT'], 7: ['pill', 'RT'], 8: ['pill', 'view'], 9: ['pill', 'menu'], 10: ['pill', 'L3'], 11: ['pill', 'R3'],
  },
  playstation: {
    0: ['face', 'cross', '#8fb6ff'], 1: ['face', 'circle', '#ff7082'], 2: ['face', 'square', '#f29be0'], 3: ['face', 'triangle', '#4fdcb0'],
    4: ['pill', 'L1'], 5: ['pill', 'R1'], 6: ['pill', 'L2'], 7: ['pill', 'R2'], 8: ['pill', 'view'], 9: ['pill', 'menu'], 10: ['pill', 'L3'], 11: ['pill', 'R3'],
  },
  // A Switch pad, read as "standard": the bottom button is B, the right one A.
  nintendo: {
    0: ['face', 'B', LIGHT], 1: ['face', 'A', LIGHT], 2: ['face', 'Y', LIGHT], 3: ['face', 'X', LIGHT],
    4: ['pill', 'L'], 5: ['pill', 'R'], 6: ['pill', 'ZL'], 7: ['pill', 'ZR'], 8: ['pill', '-'], 9: ['pill', '+'], 10: ['pill', 'L3'], 11: ['pill', 'R3'],
  },
};
const DPAD = { 12: 'up', 13: 'down', 14: 'left', 15: 'right' };

const FILL = '#1f1a2c';
const RIM = '#d9d2ea';
// (draft) Face buttons are filled with their own colour and the pill shoulders are light, with dark
// letters, so they read on a black text box (dark discs vanished into it).
const PILL_FILL = '#d9d2ea';
const LIT = '#ffe14d';

function stamp(g, rows, x, y, scale, colour) {
  g.fillStyle = colour;
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) if (row[c] === '#') g.fillRect(x + c * scale, y + r * scale, scale, scale);
  });
}

// A round button `d` pixels across, with `label` (a letter or a shape) in the middle.
function face(g, d, label, colour) {
  const r = d / 2;
  for (let y = 0; y < d; y++) {
    for (let x = 0; x < d; x++) {
      const dist = Math.hypot(x + 0.5 - r, y + 0.5 - r);
      if (dist > r) continue;
      g.fillStyle = dist > r - 1.2 ? FILL : colour;
      g.fillRect(x, y, 1, 1);
    }
  }
  const rows = BIG[label];
  const scale = Math.max(1, Math.floor((d - 4) / (rows.length + 2)));
  const w = rows[0].length * scale;
  const h = rows.length * scale;
  stamp(g, rows, Math.floor((d - w) / 2), Math.floor((d - h) / 2), scale, FILL);
}

// A pill `w` by `h` with small letters or a little picture in it.
function pill(g, w, h, label) {
  g.fillStyle = FILL;
  g.fillRect(1, 0, w - 2, h);
  g.fillRect(0, 1, w, h - 2);
  g.fillStyle = PILL_FILL;
  g.fillRect(1, 1, w - 2, h - 2);
  const parts = SMALL[label] ? [SMALL[label]] : [...label].map((ch) => SMALL[ch]).filter(Boolean);
  const gap = 1;
  const across = parts.reduce((sum, rows) => sum + rows[0].length, 0) + gap * (parts.length - 1);
  const tall = parts[0]?.length ?? 5;
  const scale = Math.max(1, Math.min(Math.floor((w - 4) / across), Math.floor((h - 3) / tall)));
  let x = Math.floor((w - across * scale) / 2);
  const y = Math.floor((h - tall * scale) / 2);
  for (const rows of parts) {
    stamp(g, rows, x, y, scale, FILL);
    x += (rows[0].length + gap) * scale;
  }
}

// The d-pad: a plus `d` across, the arm for `way` lit.
function dpad(g, d, way) {
  const t = Math.max(3, Math.round(d / 3) | 1);
  const a = Math.floor((d - t) / 2);
  g.fillStyle = FILL;
  g.fillRect(a - 1, 0, t + 2, d);
  g.fillRect(0, a - 1, d, t + 2);
  g.fillStyle = PILL_FILL;
  g.fillRect(a, 1, t, d - 2);
  g.fillRect(1, a, d - 2, t);
  g.fillStyle = '#e8573a';
  const arm = a - 1;
  if (way === 'up') g.fillRect(a, 1, t, arm);
  if (way === 'down') g.fillRect(a, d - 1 - arm, t, arm);
  if (way === 'left') g.fillRect(1, a, arm, t);
  if (way === 'right') g.fillRect(d - 1 - arm, a, arm, t);
}

const cache = new Map();
function glyphImage(style, button, w, h) {
  const key = `${style}:${button}:${w}:${h}`;
  let canvas = cache.get(key);
  if (canvas) return canvas;
  const [kind, label, colour] = DPAD[button] ? ['dpad', DPAD[button]] : STYLES[style]?.[button] ?? STYLES.xbox[button] ?? ['face', 'A', LIGHT];
  canvas = document.createElement('canvas');
  const d = Math.min(w, h);
  canvas.width = kind === 'pill' ? w : d;
  canvas.height = kind === 'pill' ? Math.max(7, Math.round(h * 0.82)) : d;
  const g = canvas.getContext('2d');
  if (kind === 'face') face(g, d, label, colour);
  else if (kind === 'pill') pill(g, canvas.width, canvas.height, label);
  else dpad(g, d, label);
  cache.set(key, canvas);
  return canvas;
}

// How see-through a CSS colour is (rgba(..., 0.4) is 0.4), so a fading
// prompt's button fades with its words.
function alphaOf(colour) {
  const m = /rgba?\([^)]*,\s*([\d.]+)\s*\)/.exec(colour ?? '');
  return m ? Math.max(0, Math.min(1, Number(m[1]))) : 1;
}

// Paints the buttons in one line of words, drawn at x, y (its top) in the
// font already set on ctx, lined up `align` as the words were. `upTo`:
// only buttons whose room is within the first that many characters (for
// words still typing out).
export function drawPadGlyphs(ctx, line, x, y, { size = 28, align = 'left', color = '#fff', upTo = Infinity } = {}) {
  if (typeof line !== 'string' || !line.includes('\u2063')) return;
  const width = ctx.measureText(line).width;
  const left = align === 'center' ? x - width / 2 : align === 'right' || align === 'end' ? x - width : x;
  const style = padStyle();
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha *= alphaOf(color);
  for (const match of line.matchAll(GLYPH_PATTERN)) {
    if (match.index + match[0].length > upTo) break;
    const button = match[1].charCodeAt(0) - 0xFE00;
    const gx = left + ctx.measureText(line.slice(0, match.index)).width;
    const room = ctx.measureText(match[2]).width;
    const w = Math.max(7, Math.round(room - 1));
    const h = Math.max(7, Math.round(size * 0.72));
    const image = glyphImage(style, button, w, h);
    const ix = Math.round(gx + (room - image.width) / 2);
    const iy = Math.round(y + size * 0.5 - image.height / 2);
    ctx.drawImage(image, ix, iy);
  }
  ctx.restore();
}

// (draft) One button drawn on its own, `d` pixels across: the key badge over the hero (src/ui/keyBadge.js)
// uses it on a pad. `button` is a place in PAD (see padButtonFor in input.js).
export function drawPadButton(ctx, button, cx, top, d = 12) {
  const image = glyphImage(padStyle(), button, d * (button >= 4 && button <= 11 ? 2 : 1), d);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, Math.round(cx - image.width / 2), Math.round(top));
  ctx.restore();
  return image.width;
}
