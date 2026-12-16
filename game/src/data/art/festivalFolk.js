// WHITEWALL'S FESTIVAL NIGHT folk (chapter 7, area 12, batch A), draft 14 December 2026.
//   The crowd in masks: everybody in town has a different face on tonight.
//     fox_cat      a cat woman in an indigo yukata, a white fox mask with red marks
//     oni_bear     a big bear in a dark coat, a red demon mask with little white horns
//     carp_otter   an otter woman in a pale blue yukata, an orange carp mask, its mouth open
//     tiger_dog    a dog lad in a green coat, a gold tiger mask with black stripes
//     cat_rabbit   a rabbit woman in pink, a white cat mask, its ears up past her own
//     smile_mouse  a mouse man in brown, a plain white mask with a painted smile, a skewer in hand
//     rabbit_tanuki  a round tanuki in grey, a white rabbit mask with long pink-lined ears
//     brolly_seal  an Old Brolly Society member (a seal), no mask: a paper Brolly on a stick, held up high
//   tuppence     a very small child (a rabbit) in a fox mask far too big for her, sat on a crate, quite calm
//   clerk        the contest clerk: a thin weasel in a grey coat and sleeve-guards, a brush behind his ear, bored
//
// Built with the same body kit as ch7Folk.js (C7F_KIT), as whitewallCastleFolk.js is. Exports (with `fnf_`):
//   FNF_<WHO>_SPRITES (standing), FNF_<WHO>_WALK_DOWN/UP/RIGHT/LEFT_SPRITES, so 'fnf_oni_bear' and
//   'fnf_oni_bear_walk_down' are animations, and 'fnf_oni_bear', 'fnf_oni_bear_back', 'fnf_oni_bear_side' are prop
//   looks (FNF_PROP_LOOKS, merged into PROP_SPRITES in props.js). Faces: FNF_PORTRAITS.c7_tuppence and
//   FNF_PORTRAITS.c7_contest_clerk (merged into PORTRAITS in portraits.js).
//
// Colours: private characters U+1700 to U+17FF (no other art file uses them). ch7Folk.js has none left: never add
// folk there.

import { C7F_KIT } from './ch7Folk.js';
import { C7_FACE_KIT } from './ch7Faces.js';

const { figure, BASE, flip, brows, handAt } = C7F_KIT;

// --- Private colour characters ---
export const FNF_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x1700;
function pal(table) {
  const map = {};
  for (const [letter, color] of Object.entries(table)) {
    if (!CHAR_OF.has(color)) {
      if (nextChar > 0x17ff) throw new Error(`festivalFolk.js: out of colour characters at ${color}`);
      const ch = String.fromCharCode(nextChar++);
      CHAR_OF.set(color, ch);
      FNF_PALETTE[ch] = color;
    }
    map[letter] = CHAR_OF.get(color);
  }
  return (rows) => rows.map((row) => [...row].map((ch) => map[ch] ?? ch).join(''));
}

export const FNF_PROP_LOOKS = {};
export const FNF_CAST = [];
function cast(id, s, table) {
  const P = pal({ ...BASE, ...table });
  const make = (dir, p) => P(figure(s, dir, p).closed().rows());
  const idle = s.idle ?? [{ t: 0 }, { t: 0, blink: true }, { t: 1, bob: 1 }, { t: 2 }];
  const loop = {};
  idle.forEach((p, i) => { loop['abcd'[i]] = make('down', p); });
  const walk = (dir) => ({ a: make(dir, { t: 0 }), b: make(dir, { step: 1, t: 1 }), c: make(dir, { t: 2 }), d: make(dir, { step: 2, t: 3 }) });
  const right = walk('right');
  const out = { idle: loop, down: walk('down'), up: walk('up'), right, left: { a: flip(right.a), b: flip(right.b), c: flip(right.c), d: flip(right.d) } };
  FNF_PROP_LOOKS[`fnf_${id}`] = loop.a;
  FNF_PROP_LOOKS[`fnf_${id}_back`] = make('up', { t: 0 });
  FNF_PROP_LOOKS[`fnf_${id}_side`] = right.a;
  FNF_CAST.push({ id, name: s.name, ...out });
  return out;
}

// --- A festival mask worn over the face. M the mask, N its shadow edge, Y the eye-holes and marks, E a second mark.
//   ears: little pointed ears on top (fox, cat); horns: two white nubs (demon); long: rabbit ears; mouth: 'o' (carp)
//   or 'smile'; stripes: three dark stripes across the brow (tiger). Behind: only the tie-string shows. ---
function faceMask(x, o = {}) {
  const { c, cx, hy, back, side } = x;
  const big = o.big ?? 1;
  if (back) {
    c.rect(Math.round(cx - 3), Math.round(hy), 7, 1, 'N');
    c.px(Math.round(cx), Math.round(hy + 1), 'E'); c.px(Math.round(cx + 1), Math.round(hy + 2), 'E');
    return;
  }
  const mx = side ? cx + 1.8 : cx;
  const rx = (side ? 2.4 : 3.4) * big;
  const ry = 2.7 * big;
  const my = hy + 0.5;
  if (o.long) {
    for (const dx of side ? [-0.5] : [-1.8, 1.8]) {
      c.rect(Math.round(mx + dx), Math.round(my - ry - 4), 1, 4, 'M');
      c.px(Math.round(mx + dx), Math.round(my - ry - 2), 'E');
    }
  }
  if (o.ears) for (const dx of side ? [0.5] : [-2.2 * big, 2.2 * big]) { c.px(Math.round(mx + dx), Math.round(my - ry), 'M'); c.px(Math.round(mx + dx), Math.round(my - ry - 1), 'M'); }
  if (o.horns) for (const dx of side ? [0.5] : [-1.8, 1.8]) { c.px(Math.round(mx + dx), Math.round(my - ry - 0.5), 'W'); c.px(Math.round(mx + dx), Math.round(my - ry - 1.5), 'W'); }
  c.ell(mx, my, rx, ry, 'M', 'M', 'N');
  // Eye-holes (one in profile), and the marks.
  const eyeXs = side ? [mx + 1] : [mx - 1.4 * big, mx + 1.4 * big];
  for (const ex of eyeXs) c.px(Math.round(ex), Math.round(my - 0.4), 'Y');
  if (o.marks) for (const ex of eyeXs) { c.px(Math.round(ex), Math.round(my - 1.5), 'E'); if (!side) c.px(Math.round(ex + (ex < mx ? -1 : 1)), Math.round(my + 0.6), 'E'); }
  if (o.stripes) for (let k = -1; k <= 1; k++) c.px(Math.round(mx + k * 1.4 + (side ? 0.5 : 0)), Math.round(my - ry + 0.6), 'Y');
  if (o.mouth === 'o') c.px(Math.round(side ? mx + 2 : mx), Math.round(my + 1.4), 'Y');
  if (o.mouth === 'smile') { c.px(Math.round(mx - (side ? 0 : 1)), Math.round(my + 1.2), 'E'); c.px(Math.round(mx + 1), Math.round(my + 1.2), 'E'); c.px(Math.round(mx + (side ? 1 : 0)), Math.round(my + 1.7), 'E'); }
}

// =====================================================================
// THE CROWD IN MASKS
// =====================================================================
cast('fox_cat', {
  name: 'Woman in a fox mask', kind: 'cat', tail: 'cat', eye: 'cat', coat: 8, legs: 'split', arms: 'tied', stripes: true, bow: true,
  head(x) { faceMask(x, { ears: true, marks: true }); },
}, {
  F: '#5a5048', f: '#7a6e64', D: '#3a322c', i: '#e8ded0', I: '#bfb2a2', P: '#e8a0a0',
  R: '#26345a', r: '#3a4c7c', Q: '#18223e', u: '#f2eee4', O: '#e0b84a', o: '#a8822a',
  M: '#fbf8f0', N: '#c8c0b0', Y: '#1a1220', E: '#d8382c', W: '#ffffff',
});

cast('oni_bear', {
  name: 'Man in a demon mask', kind: 'bear', coat: 8, legs: 'split', arms: 'fold', obiAt: 4,
  head(x) { faceMask(x, { horns: true, mouth: 'smile', big: 1.1 }); },
}, {
  F: '#7a5838', f: '#9a7652', D: '#523a24', i: '#e8d8bc', I: '#c4b090',
  R: '#2e2a30', r: '#46404a', Q: '#1c1a1e', V: '#3a3a44', v: '#26262e', u: '#e8e0d0', O: '#a8342a', o: '#7a2018',
  M: '#d0402e', N: '#8a2418', Y: '#1a1220', E: '#fff0c0', W: '#fffaf0',
});

cast('carp_otter', {
  name: 'Woman in a carp mask', kind: 'otter', coat: 8, legs: 'split', arms: 'tied', bow: true, stripes: true,
  head(x) { faceMask(x, { mouth: 'o', marks: true }); },
}, {
  F: '#7a604a', f: '#9a7e66', D: '#54402e', i: '#e2d6c4', I: '#b8aa96',
  R: '#8ec0dc', r: '#b8dcef', Q: '#5e92b4', u: '#ffffff', O: '#e86a8a', o: '#b04a66',
  M: '#f07a2a', N: '#b84a14', Y: '#1a1220', E: '#fff4e0', W: '#ffffff',
});

cast('tiger_dog', {
  name: 'Lad in a tiger mask', kind: 'dog', tail: 'curl', coat: 6, legs: 'split', arms: 'tied',
  head(x) { faceMask(x, { ears: true, stripes: true }); },
}, {
  F: '#d8964e', f: '#f0b670', D: '#a0642a', i: '#f8eedc', I: '#d6c6a8',
  R: '#3a6a3a', r: '#558a4e', Q: '#264a28', V: '#4a4036', v: '#302a22', u: '#f0e8d8', O: '#e0b84a', o: '#a8822a',
  M: '#ecb830', N: '#a87818', Y: '#1a1220', E: '#ffffff', W: '#ffffff',
});

cast('cat_rabbit', {
  name: 'Woman in a cat mask', kind: 'rabbit', earH: 5, coat: 8, legs: 'split', arms: 'tied', bow: true,
  head(x) { faceMask(x, { ears: true, marks: true }); },
}, {
  F: '#c8b8a8', f: '#e2d6c8', D: '#968676', i: '#f8f0e6', I: '#d8cab8', P: '#f0a0a8',
  R: '#d86a8c', r: '#f08eac', Q: '#a84a6a', u: '#fff4f6', O: '#f6e4a0', o: '#c8a858',
  M: '#f6f2ea', N: '#c4bcb0', Y: '#1a1220', E: '#3a3040', W: '#ffffff',
});

cast('smile_mouse', {
  name: 'Man in a smiling mask', kind: 'mouse', coat: 8, legs: 'split', arms: 'tied',
  head(x) { faceMask(x, { mouth: 'smile' }); },
  item(x) {
    // A skewer of grilled rice dumplings, held up.
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 6 });
    c.rect(hx, hy2 - 5, 1, 6, 'J'); c.px(hx, hy2 - 7, 'H'); c.px(hx, hy2 - 6, 'H'); c.px(hx, hy2 - 5, 'h'); c.px(hx, hy2 - 4, 'H');
  },
}, {
  F: '#a49a92', f: '#c8bfb6', D: '#6e6660', i: '#efe6e0', I: '#cbbfb8', P: '#eea2aa',
  R: '#6a4a32', r: '#8a6648', Q: '#4a3222', V: '#3a3a44', v: '#26262e', u: '#f0e8d8', O: '#5e8ac0', o: '#3e6aa0',
  M: '#fffaf0', N: '#d0c8b8', Y: '#1a1220', E: '#d8382c', W: '#ffffff', J: '#c4a070', H: '#e8c088', h: '#a8682c',
});

cast('rabbit_tanuki', {
  name: 'Tanuki in a rabbit mask', kind: 'tanuki', coat: 7, legs: 'split', arms: 'fold', round: 6,
  head(x) { faceMask(x, { long: true }); },
}, {
  F: '#8a7458', f: '#a89070', D: '#5a4a38', i: '#e8dcc4', I: '#c2b294',
  R: '#6a6e78', r: '#868b96', Q: '#4a4e58', V: '#3a3a44', v: '#26262e', u: '#f0e8d8', O: '#d84a3a', o: '#a8342a',
  M: '#fbf8f2', N: '#c8c0b2', Y: '#1a1220', E: '#f0a0b0', W: '#ffffff',
});

cast('brolly_seal', {
  name: 'Old Brolly Society member', kind: 'seal', coat: 8, legs: 'split', arms: 'none',
  item(x) {
    // A paper Brolly on a stick, held high: a black canopy, a gold tip, and one little paper leg under it.
    const { c, cx, top, back, side } = x;
    if (back) return;
    const sx = side ? cx + 4 : cx + 5;
    c.rect(Math.round(sx), top - 4, 1, 14, 'J');
    c.rect(Math.round(sx - 3), top - 7, 7, 1, 'B'); c.rect(Math.round(sx - 2), top - 8, 5, 1, 'B'); c.px(Math.round(sx), top - 9, 'O');
    c.rect(Math.round(sx - 3), top - 6, 7, 1, 'b');
    c.px(Math.round(sx), top - 5, 'L'); c.px(Math.round(sx), top - 4, 'L');
  },
}, {
  F: '#6e767e', f: '#8e969e', D: '#4a5258', i: '#c8d0d6', I: '#a0a8b0',
  R: '#2a2a32', r: '#3c3c48', Q: '#18181e', V: '#3a3a44', v: '#26262e', u: '#f2eee4', O: '#e0b84a', o: '#a8822a',
  J: '#c4a070', B: '#22222c', b: '#44445a', L: '#f6efda',
});

// =====================================================================
// TUPPENCE, small, calm, in a fox mask far too big (it sits halfway down her chest), the spare ear bent over.
// =====================================================================
const KID = { w: 14, h: 18, top: 9, neck: 3.8, eye: 'big', shoulders: 3, flare: 3.8, sleeve: 4, obiAt: 3 };
cast('tuppence', {
  ...KID, name: 'Tuppence', kind: 'rabbit', earH: 4, bow: true,
  head(x) {
    faceMask(x, { ears: true, marks: true, big: 1.45 });
    // The bent ear: one of the mask's ears flopped over.
    const { c, cx, hy, back, side } = x;
    if (back || side) return;
    c.px(Math.round(cx + 4), Math.round(hy - 3), 'M'); c.px(Math.round(cx + 5), Math.round(hy - 2), 'N');
  },
  idle: [{ t: 0 }, { t: 0 }, { t: 0, bob: 1 }, { t: 0 }],
}, {
  F: '#e2d6c8', f: '#f4ece2', D: '#b0a090', i: '#fffaf4', I: '#e0d4c4', P: '#f0a0a8',
  R: '#e8a040', r: '#f6c068', Q: '#b87420', u: '#fff4e0', O: '#d84a3a', o: '#a8342a',
  M: '#fdfaf2', N: '#cfc6b4', Y: '#1a1220', E: '#d8382c', W: '#ffffff',
});

// =====================================================================
// THE CONTEST CLERK: a thin weasel, grey coat, black sleeve-guards, a brush behind his ear. Bored for a hundred years.
// =====================================================================
cast('clerk', {
  name: 'The contest clerk', kind: 'weasel', eye: 'calm', lid: 'D', coat: 9, legs: 'split', arms: 'tied',
  head(x) {
    brows(x, 'flat', 'D', 3);
    // The brush behind his ear.
    const { c, cx, hy, back, side } = x;
    const bx = side ? cx - 2 : back ? cx - 4 : cx + 4;
    c.line(Math.round(bx), Math.round(hy - 5), Math.round(bx + 1), Math.round(hy - 1), 'J'); c.px(Math.round(bx), Math.round(hy - 6), 'Y');
  },
  over(x) {
    const { c, cx, top, front } = x;
    if (!front) return;
    // Black sleeve-guards on both forearms.
    c.rect(Math.round(cx - 6), top + 6, 2, 3, 'Y'); c.rect(Math.round(cx + 5), top + 6, 2, 3, 'Y');
  },
  idle: [{ t: 0 }, { t: 0, blink: true }, { t: 0 }, { t: 0, blink: true }],
}, {
  F: '#9a7a58', f: '#b89674', D: '#6a5038', i: '#efe2cc', I: '#c8b89c',
  R: '#7a7c84', r: '#9a9ca4', Q: '#55575e', V: '#3a3a44', v: '#26262e', u: '#f2eee4', O: '#3a3a44', o: '#26262e',
  J: '#c4a070', Y: '#18181e',
});

// --- Exports ---
const BY = Object.fromEntries(FNF_CAST.map((m) => [m.id, m]));
export const FNF_FOX_CAT_SPRITES = BY.fox_cat.idle;
export const FNF_FOX_CAT_WALK_DOWN_SPRITES = BY.fox_cat.down;
export const FNF_FOX_CAT_WALK_UP_SPRITES = BY.fox_cat.up;
export const FNF_FOX_CAT_WALK_RIGHT_SPRITES = BY.fox_cat.right;
export const FNF_FOX_CAT_WALK_LEFT_SPRITES = BY.fox_cat.left;
export const FNF_ONI_BEAR_SPRITES = BY.oni_bear.idle;
export const FNF_ONI_BEAR_WALK_DOWN_SPRITES = BY.oni_bear.down;
export const FNF_ONI_BEAR_WALK_UP_SPRITES = BY.oni_bear.up;
export const FNF_ONI_BEAR_WALK_RIGHT_SPRITES = BY.oni_bear.right;
export const FNF_ONI_BEAR_WALK_LEFT_SPRITES = BY.oni_bear.left;
export const FNF_CARP_OTTER_SPRITES = BY.carp_otter.idle;
export const FNF_CARP_OTTER_WALK_DOWN_SPRITES = BY.carp_otter.down;
export const FNF_CARP_OTTER_WALK_UP_SPRITES = BY.carp_otter.up;
export const FNF_CARP_OTTER_WALK_RIGHT_SPRITES = BY.carp_otter.right;
export const FNF_CARP_OTTER_WALK_LEFT_SPRITES = BY.carp_otter.left;
export const FNF_TIGER_DOG_SPRITES = BY.tiger_dog.idle;
export const FNF_TIGER_DOG_WALK_DOWN_SPRITES = BY.tiger_dog.down;
export const FNF_TIGER_DOG_WALK_UP_SPRITES = BY.tiger_dog.up;
export const FNF_TIGER_DOG_WALK_RIGHT_SPRITES = BY.tiger_dog.right;
export const FNF_TIGER_DOG_WALK_LEFT_SPRITES = BY.tiger_dog.left;
export const FNF_CAT_RABBIT_SPRITES = BY.cat_rabbit.idle;
export const FNF_CAT_RABBIT_WALK_DOWN_SPRITES = BY.cat_rabbit.down;
export const FNF_CAT_RABBIT_WALK_UP_SPRITES = BY.cat_rabbit.up;
export const FNF_CAT_RABBIT_WALK_RIGHT_SPRITES = BY.cat_rabbit.right;
export const FNF_CAT_RABBIT_WALK_LEFT_SPRITES = BY.cat_rabbit.left;
export const FNF_SMILE_MOUSE_SPRITES = BY.smile_mouse.idle;
export const FNF_SMILE_MOUSE_WALK_DOWN_SPRITES = BY.smile_mouse.down;
export const FNF_SMILE_MOUSE_WALK_UP_SPRITES = BY.smile_mouse.up;
export const FNF_SMILE_MOUSE_WALK_RIGHT_SPRITES = BY.smile_mouse.right;
export const FNF_SMILE_MOUSE_WALK_LEFT_SPRITES = BY.smile_mouse.left;
export const FNF_RABBIT_TANUKI_SPRITES = BY.rabbit_tanuki.idle;
export const FNF_RABBIT_TANUKI_WALK_DOWN_SPRITES = BY.rabbit_tanuki.down;
export const FNF_RABBIT_TANUKI_WALK_UP_SPRITES = BY.rabbit_tanuki.up;
export const FNF_RABBIT_TANUKI_WALK_RIGHT_SPRITES = BY.rabbit_tanuki.right;
export const FNF_RABBIT_TANUKI_WALK_LEFT_SPRITES = BY.rabbit_tanuki.left;
export const FNF_BROLLY_SEAL_SPRITES = BY.brolly_seal.idle;
export const FNF_BROLLY_SEAL_WALK_DOWN_SPRITES = BY.brolly_seal.down;
export const FNF_BROLLY_SEAL_WALK_UP_SPRITES = BY.brolly_seal.up;
export const FNF_BROLLY_SEAL_WALK_RIGHT_SPRITES = BY.brolly_seal.right;
export const FNF_BROLLY_SEAL_WALK_LEFT_SPRITES = BY.brolly_seal.left;
export const FNF_TUPPENCE_SPRITES = BY.tuppence.idle;
export const FNF_CLERK_SPRITES = BY.clerk.idle;

// =====================================================================
// THE FACES (same format as ch7Faces.js; merged into PORTRAITS in portraits.js)
// =====================================================================
const { face } = C7_FACE_KIT;
export const FNF_PORTRAITS = {};

// Tuppence: a small white rabbit, calm as a pond, the big fox mask pushed up on top of her head and sliding.
FNF_PORTRAITS.c7_tuppence = face({
  kind: 'rabbit',
  top(c) {
    // The fox mask, tipped up over her brow and much too big: white, red marks, one ear bent.
    c.ell(14, 6, 10, 6, 'M'); c.rect(5, 10, 19, 1, 'N');
    c.rect(6, 0, 3, 3, 'M'); c.px(7, 0, 'E');
    c.rect(21, 1, 3, 2, 'M'); c.px(24, 2, 'N'); c.px(25, 3, 'N');
    c.rect(9, 5, 3, 1, 'E'); c.rect(17, 5, 3, 1, 'E'); c.px(10, 7, 'k'); c.px(18, 7, 'k');
    c.px(14, 9, 'E');
  },
}, {
  F: '#e2d6c8', f: '#f4ece2', D: '#b0a090', i: '#fffaf4', I: '#e0d4c4', P: '#f0a0a8',
  R: '#e8a040', r: '#f6c068', Q: '#b87420', u: '#fff4e0', M: '#fdfaf2', N: '#cfc6b4', E: '#d8382c',
}, ['smile', 'thinking', 'surprised', 'glee', 'thoughtful'], { mouth: 'small' });

// The contest clerk: a thin weasel, half-shut eyes, a brush behind his ear, the grey coat.
FNF_PORTRAITS.c7_contest_clerk = face({
  kind: 'weasel', eyesBase: 'half',
  top(c) {
    // The brush, behind his ear: a long handle, a black tip.
    c.line(25, 2, 28, 12, 'J'); c.px(25, 1, 'Y'); c.px(24, 1, 'Y'); c.px(25, 0, 'Y');
  },
}, {
  F: '#9a7a58', f: '#b89674', D: '#6a5038', i: '#efe2cc', I: '#c8b89c',
  R: '#7a7c84', r: '#9a9ca4', Q: '#55575e', u: '#f2eee4', J: '#c4a070', Y: '#18181e',
}, ['bored', 'tired', 'thinking', 'surprised', 'stern'], { mouth: 'flat' });
