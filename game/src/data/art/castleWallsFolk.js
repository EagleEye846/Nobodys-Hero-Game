// The castle walls' folk (chapter 7, area 13, rooms cw_*), draft 15 December 2026.
//   mossop   the castle's gardener: an old hare, fur gone the colour of oatmeal and ash, long ears (one flopped),
//            a wide straw hat with a red-brown scarf tied over it and knotted under his chin against the cold, a
//            patched indigo work coat, a hank of sacking over his arm for wrapping his trees.
// (Bodkin the watchman comes with batch B.)
//
// Built with the same body kit as ch7Folk.js (C7F_KIT), exported the way whitewallCastleFolk.js does it, with
// `cwf_`: CWF_MOSSOP_SPRITES (standing), CWF_MOSSOP_WALK_DOWN/UP/RIGHT/LEFT_SPRITES, so 'cwf_mossop' and
// 'cwf_mossop_walk_down' are animations, and 'cwf_mossop', 'cwf_mossop_back', 'cwf_mossop_side' are prop looks
// (CWF_PROP_LOOKS, merged into PROP_SPRITES in props.js). His face is CWF_PORTRAITS.c7_mossop (merged into PORTRAITS
// in portraits.js).
//
// Colours: private characters U+A600 to U+A6FF (no other art file uses them).

import { C7F_KIT } from './ch7Folk.js';
import { C7_FACE_KIT } from './ch7Faces.js';

const { figure, BASE, flip, brows, handAt } = C7F_KIT;

// --- Private colour characters ---
export const CWF_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0xa600;
function pal(table) {
  const map = {};
  for (const [letter, color] of Object.entries(table)) {
    if (!CHAR_OF.has(color)) {
      if (nextChar > 0xa6ff) throw new Error(`castleWallsFolk.js: out of colour characters at ${color}`);
      const ch = String.fromCharCode(nextChar++);
      CHAR_OF.set(color, ch);
      CWF_PALETTE[ch] = color;
    }
    map[letter] = CHAR_OF.get(color);
  }
  return (rows) => rows.map((row) => [...row].map((ch) => map[ch] ?? ch).join(''));
}

export const CWF_PROP_LOOKS = {};
const CAST = [];
function cast(id, s, table) {
  const P = pal({ ...BASE, ...table });
  const make = (dir, p) => P(figure(s, dir, p).closed().rows());
  const idle = s.idle ?? [{ t: 0 }, { t: 0, blink: true }, { t: 1, bob: 1 }, { t: 2 }];
  const loop = {};
  idle.forEach((p, i) => { loop['abcd'[i]] = make('down', p); });
  const walk = (dir) => ({ a: make(dir, { t: 0 }), b: make(dir, { step: 1, t: 1 }), c: make(dir, { t: 2 }), d: make(dir, { step: 2, t: 3 }) });
  const right = walk('right');
  const out = { idle: loop, down: walk('down'), up: walk('up'), right, left: { a: flip(right.a), b: flip(right.b), c: flip(right.c), d: flip(right.d) } };
  CWF_PROP_LOOKS[`cwf_${id}`] = loop.a;
  CWF_PROP_LOOKS[`cwf_${id}_back`] = make('up', { t: 0 });
  CWF_PROP_LOOKS[`cwf_${id}_side`] = right.a;
  CAST.push({ id, name: s.name, ...out });
  return out;
}

// =====================================================================
// MOSSOP
// =====================================================================
// A wide shallow straw hat, the scarf over its crown and down past his cheeks to a knot under the chin.
function hatAndScarf(x) {
  const { c, cx, hy, side, back, front } = x;
  const ox = side ? 0.5 : 0;
  const by = Math.round(hy - 4);
  const half = side ? 7 : 8;
  for (let i = -half; i <= half; i++) {
    c.px(Math.round(cx + ox + i), by, (i * 5 + 2) % 7 === 0 ? 'y' : 'Y');
    if (Math.abs(i) < half) c.px(Math.round(cx + ox + i), by + 1, 'y');
  }
  c.rect(Math.round(cx + ox - 3), by - 3, 7, 3, 'Y');
  c.rect(Math.round(cx + ox - 3), by - 3, 7, 1, 'L');
  // The scarf: across the crown, down each side of the face.
  c.rect(Math.round(cx + ox - 4), by - 2, 9, 2, 'H');
  c.rect(Math.round(cx + ox - 4), by - 1, 9, 1, 'h');
  if (front) {
    c.rect(Math.round(cx - 5), by + 2, 1, 5, 'H'); c.rect(Math.round(cx + 5), by + 2, 1, 5, 'H');
    c.rect(Math.round(cx - 1), Math.round(hy + 4), 3, 1, 'H'); c.px(Math.round(cx), Math.round(hy + 5), 'h'); c.px(Math.round(cx + 1), Math.round(hy + 6), 'H');
  }
  if (side) { c.rect(Math.round(cx - 3), by + 2, 1, 5, 'H'); c.px(Math.round(cx - 2), Math.round(hy + 4), 'h'); }
  if (back) { c.rect(Math.round(cx - 4), by + 2, 9, 1, 'h'); }
}
cast('mossop', {
  name: 'Mossop', kind: 'rabbit', earH: 5, flop: true, eye: 'calm', lid: 'D', coat: 9, legs: 'split', arms: 'tied', stoop: 1,
  head(x) {
    brows(x, 'cross', 'W', 3);
    hatAndScarf(x);
  },
  over(x) {
    // A patch on the coat.
    const { c, cx, top, front, back } = x;
    if (front) { c.rect(Math.round(cx + 1), top + 6, 2, 2, 'A'); c.px(Math.round(cx + 1), top + 6, 'a'); }
    if (back) c.rect(Math.round(cx - 2), top + 5, 2, 2, 'A');
  },
  item(x) {
    // A hank of sacking over his arm.
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.rect(hx - 1, hy2 - 1, 3, 4, 'J'); c.px(hx, hy2 + 3, 'J'); c.px(hx - 1, hy2 + 1, 'j'); c.px(hx + 1, hy2 + 2, 'j');
  },
  idle: [{ t: 0 }, { t: 0, blink: true }, { t: 1, bob: 1 }, { t: 2 }],
}, {
  F: '#b4aa98', f: '#cfc6b4', D: '#857c6c', i: '#ece6da', I: '#c8beae', P: '#d49a9a',
  R: '#34457a', r: '#4a5c94', Q: '#232f58', V: '#4a4238', v: '#322c24', u: '#d8d0c0', O: '#8a5a34', o: '#5e3c20',
  W: '#f2eee4', Y: '#d8bc78', y: '#b0944e', L: '#efdca0', H: '#9a4632', h: '#6e2e20', A: '#7a6a8a', a: '#5a4c6a',
  J: '#b49c6a', j: '#8a764a',
});

const BY = Object.fromEntries(CAST.map((m) => [m.id, m]));
export const CWF_MOSSOP_SPRITES = BY.mossop.idle;
export const CWF_MOSSOP_WALK_DOWN_SPRITES = BY.mossop.down;
export const CWF_MOSSOP_WALK_UP_SPRITES = BY.mossop.up;
export const CWF_MOSSOP_WALK_RIGHT_SPRITES = BY.mossop.right;
export const CWF_MOSSOP_WALK_LEFT_SPRITES = BY.mossop.left;

// =====================================================================
// THE FACES (same format as ch7Faces.js; merged into PORTRAITS in portraits.js)
// =====================================================================
const { face } = C7_FACE_KIT;
export const CWF_PORTRAITS = {};

// Mossop: an old hare, white brows, his straw hat with the scarf tied over it and down under his chin.
CWF_PORTRAITS.c7_mossop = face({
  kind: 'rabbit', flop: true, eyesBase: 'half', browC: 'W',
  top(c) {
    for (let j = 0; j < 6; j++) { const w = 12 + j * 3.4; c.rect(Math.round(15.5 - w / 2 + 0.5), j + 1, Math.round(w), 1, j === 5 ? 'h' : 'H'); }
    c.rect(4, 6, 24, 1, 'h');
  },
  over(c) {
    // The scarf down each cheek to a knot under the chin.
    c.rect(4, 8, 3, 14, 'S'); c.rect(25, 8, 3, 14, 'S');
    c.rect(4, 8, 1, 14, 's'); c.rect(27, 8, 1, 14, 's');
    c.rect(13, 26, 6, 3, 'S'); c.rect(14, 29, 2, 2, 's'); c.rect(17, 29, 2, 3, 'S');
  },
}, { F: '#b4aa98', f: '#cfc6b4', D: '#857c6c', i: '#ece6da', I: '#c8beae', P: '#d49a9a', W: '#f2eee4',
  R: '#34457a', r: '#4a5c94', Q: '#232f58', H: '#d8bc78', L: '#efdca0', h: '#b0944e', S: '#9a4632', s: '#6e2e20' },
['worried', 'gruff', 'surprised', 'smile', 'thinking'], { mouth: 'flat' });
