// Props for WHITEWALL'S FESTIVAL NIGHT, batch F: BACKSTAGE AND THE STAGE (chapter 7, area 12: fn_18 backstage, the stage
// map fn_19 to fn_22 and its four sets). Drawn like festivalPropsD.js (ashProps.js's Grid painter, 16 pixels to a tile,
// standing on the bottom edge and centred over the footprint), with their own colour characters (U+1E00 to U+1EFF,
// FNS_PALETTE, merged into PROP_PALETTE in props.js; no other art file uses them). Every id starts `fns_`. The contest
// rounds (src/minigames/ricePound.js and the rest) draw some of these big. (draft, 15 Dec 2026)
//
// Placing them (footprints in FNS_FOOTPRINTS; standing things are solid unless it says decor):
// - `fns_apron` (flat, decor; 32 tiles wide): the stage's front edge seen from the benches, plank ends over a skirt of
//   red and cream bunting. Put it on the row under the deck's last row.
// - `fns_backdrop_blossom`, `_moon`, `_pond`, `_race` (decor; 14 tiles wide, 6 high): painted canvas sets in a timber
//   frame with stays, one a round: a blossom tree, a big moon over rooftops, a still pond with a tea house, a race
//   track with flags. Stand them against the back wall.
// - `fns_judges` (4; animation): the judges' table with three judges (a heron mask, a tanuki mask, a plain old man
//   asleep), score cards going up and down.
// - `fns_crowd` (8, decor; animation): a row of heads and masks seen from behind, leaning, clapping, a sign going up.
//   `fns_crowd_b` the same, another lot of heads.
// - `fns_cup` (1; animation): the Grand Prize on its plinth, a gold cup with a face, practising a bow.
//   `fns_cup_cloth` (1; animation): the same under a cloth, still bowing.
// - `fns_mortar` (2): a great wooden mortar on a stand, a white rice cake in it. `fns_mallet` (2, decor, flat): the mallet
//   lying on the boards. `fns_tea_table` (1): a little table with a full tea bowl. `fns_fish_bowl` (1): the Duchess's
//   goldfish bowl on a stool. `fns_finish` (3): two posts with a ribbon across, the finish line.
// - Backstage: `fns_curtain` (3; animation): a heavy red stage curtain on a pole, a gap of light in it.
//   `fns_costume_rack` (2): a rail of costumes (a fish suit, a tiger, a sun). `fns_mirror` (1): a standing mirror.
//   `fns_tea_urn` (1; animation): a copper tea urn on a crate, steaming. `fns_stool` (1): the stool by the urn (the save).
//   `fns_ribbon_box` (1): a box of winners' ribbons, one blue one on top. `fns_rope_rail` (2): a rail of stage ropes
//   tied off on cleats. `fns_sandbag` (1, decor): a sandbag on a rope.

import { Grid, roll } from './ashProps.js';
import { WWP_PAINT } from './whitewallProps.js';

const { outlineLit, footShadow, pole } = WWP_PAINT;

// --- Own colour characters ---
export const FNS_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x1e00;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x1eff) throw new Error(`festivalPropsF.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    FNS_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours ---
const WOOD = ['#3a2c24', '#55402f', '#6f563f', '#8a6f52', '#a68a6a'];
const PALEWOOD = ['#8a7052', '#a88c66', '#c4aa80', '#dcc89e'];
const TIMBER = ['#1f1714', '#2e221c', '#433228', '#5a4435', '#735a46'];
const RED = ['#5a1616', '#8a2420', '#b8362c', '#dc5a44'];
const CREAM = ['#c8bc9c', '#e2d8bc', '#f4ecd6'];
const GOLD = ['#7a5414', '#b4861c', '#e0b43a', '#f8de86'];
const PINK = ['#8a3e5e', '#b85c80', '#dc86a6', '#f2b6ca', '#fcdce6'];
const BLUE = ['#1a3a6a', '#2a5a9a', '#4a80c4', '#86b4e4'];
const NIGHT = ['#10142a', '#1a2040', '#2a3260', '#3e4a80'];
const GREEN = ['#2a4a2a', '#3e6a36', '#5a8a48', '#80ac62'];
const COPPER = ['#5a2e1a', '#8a4a26', '#b86a34', '#e0975a'];
const IRON = ['#25262c', '#3a3c44', '#565a64', '#7a7f8a'];
const SKIN = ['#8a5a3a', '#b07a52', '#d09a6e'];
const HAIR = ['#1c1a20', '#3a3440', '#6a6070', '#c8c4cc'];
const PAPER = ['#cbbd98', '#e6dcbe', '#f6efda', '#fffaf0'];
const RICE = ['#d8d4cc', '#efece4', '#ffffff'];
const ROPE = ['#7a6240', '#9c8256', '#bca26e'];
const SAND = ['#8a7448', '#b0985e', '#d0b878'];

// =====================================================================
// THE STAGE (fn_19 to fn_22)
// =====================================================================

// The stage's front edge: the plank ends, a lip, and a bunting skirt hanging to the ground, a stair in the middle.
function apron() {
  const w = 512;
  const g = new Grid(w, 24);
  g.rect(0, 0, w, 3, WOOD[3]);
  g.rect(0, 0, w, 1, WOOD[4]);
  for (let x = 0; x < w; x += 9 + Math.floor(r(x) * 4)) g.set(x, 1, WOOD[1]);
  g.rect(0, 3, w, 2, TIMBER[1]);
  // The skirt: swags of red and cream, pinned at the lip every 16 pixels.
  for (let x = 0; x < w; x++) {
    const k = Math.floor(x / 32);
    const u = (x % 32) / 32;
    const sag = Math.round(Math.sin(u * Math.PI) * 6);
    const col = k % 2 ? CREAM[1] : RED[2];
    for (let y = 5; y < 12 + sag; y++) g.set(x, y, y > 9 + sag ? (k % 2 ? CREAM[0] : RED[1]) : col);
    for (let y = 12 + sag; y < 24; y++) g.set(x, y, (x + y) % 7 === 0 ? TIMBER[2] : TIMBER[1]);
  }
  for (let x = 0; x < w; x += 32) { g.rect(x, 4, 2, 3, GOLD[2]); g.set(x, 4, GOLD[3]); }
  // Trestle legs in the dark under the skirt.
  for (let x = 20; x < w; x += 64) { g.rect(x, 14, 3, 10, TIMBER[0]); g.rect(x + 3, 15, 1, 9, TIMBER[2]); }
  // The stair up, in the middle.
  const sx = w / 2 - 16;
  for (let s = 0; s < 3; s++) { g.rect(sx - s * 2, 8 + s * 5, 32 + s * 4, 5, WOOD[2 + (s % 2)]); g.rect(sx - s * 2, 8 + s * 5, 32 + s * 4, 1, WOOD[4]); }
  return done(g);
}

// A painted backdrop in a timber frame with stays. `kind`: blossom, moon, pond, race.
function backdrop(kind) {
  const w = 224;
  const h = 96;
  const g = new Grid(w, h);
  const x0 = 6;
  const y0 = 4;
  const cw = w - 12;
  const ch = h - 14;
  // The canvas.
  const sky = { blossom: ['#3a2a5a', '#6a4a7a', '#c88aa0'], moon: [NIGHT[0], NIGHT[1], NIGHT[2]], pond: ['#2a4a5a', '#4a7a82', '#8ab8b0'], race: ['#3a5a8a', '#5a8ab4', '#a8cce0'] }[kind];
  for (let y = 0; y < ch; y++) {
    const t = y / ch;
    const c = t < 0.4 ? sky[0] : t < 0.75 ? sky[1] : sky[2];
    for (let x = 0; x < cw; x++) g.set(x0 + x, y0 + y, ((x * 7 + y * 3) % 23 === 0) ? sky[Math.min(2, Math.floor(t * 3) + 1) % 3] : c);
  }
  const base = y0 + ch;
  if (kind === 'blossom') {
    // Two soft hills, a great blossom tree, petals painted on loose.
    g.oval(x0 + 50, base + 6, 70, 22, '#4a6a4a'); g.oval(x0 + 160, base + 8, 80, 24, '#3e5e44');
    g.thick(x0 + 100, base - 2, x0 + 104, base - 36, 6, '#4a3226');
    g.thick(x0 + 103, base - 30, x0 + 86, base - 44, 3, '#4a3226'); g.thick(x0 + 104, base - 34, x0 + 124, base - 48, 3, '#4a3226');
    for (let k = 0; k < 26; k++) {
      const cx = x0 + 70 + r(k * 3.3) * 70;
      const cy = base - 64 + r(k * 5.1) * 30;
      g.oval(cx, cy, 7 + Math.floor(r(k) * 5), 5 + Math.floor(r(k + 9) * 3), [PINK[1], PINK[2], PINK[3]][k % 3]);
    }
    for (let k = 0; k < 40; k++) g.set(x0 + r(k * 7.7) * cw, y0 + r(k * 2.9) * ch, PINK[4]);
    g.oval(x0 + 180, y0 + 16, 8, 8, '#f6e8c8');
  } else if (kind === 'moon') {
    g.oval(x0 + 140, y0 + 30, 22, 22, '#f2ead0'); g.oval(x0 + 134, y0 + 26, 6, 4, '#ddd2b0'); g.oval(x0 + 148, y0 + 38, 4, 3, '#ddd2b0');
    for (let k = 0; k < 30; k++) g.set(x0 + r(k * 4.1) * cw, y0 + r(k * 6.3) * 40, '#e8e4f4');
    // Rooftops in silhouette, and an open umbrella flying off over them.
    for (let k = 0; k < 7; k++) {
      const rx = x0 + k * 32;
      const rh = 18 + Math.floor(r(k * 2.2) * 14);
      g.poly([[rx - 4, base], [rx - 4, base - rh], [rx + 14, base - rh - 10], [rx + 32, base - rh], [rx + 32, base]], '#141628');
      g.rect(rx + 8, base - rh + 6, 3, 3, '#c89a4a');
    }
    g.poly([[x0 + 60, y0 + 26], [x0 + 74, y0 + 16], [x0 + 88, y0 + 26]], PINK[1]); g.line(x0 + 74, y0 + 26, x0 + 74, y0 + 36, WOOD[3]);
  } else if (kind === 'pond') {
    // A still pond, a tea house on stilts, reeds; very calm, which is the joke.
    g.rect(x0, base - 26, cw, 26, '#3a6a7a');
    for (let k = 0; k < 18; k++) g.rect(x0 + r(k * 3.7) * cw, base - 24 + r(k * 1.9) * 22, 10 + r(k) * 14, 1, '#6a9aa4');
    g.rect(x0 + 120, base - 52, 50, 22, '#6a4a34'); g.poly([[x0 + 112, base - 52], [x0 + 145, base - 70], [x0 + 178, base - 52]], '#2a2a34');
    g.rect(x0 + 136, base - 46, 14, 10, '#e8c070');
    for (const lx of [124, 140, 156, 166]) g.rect(x0 + lx, base - 30, 2, 10, '#4a3226');
    for (let k = 0; k < 9; k++) g.line(x0 + 20 + k * 6, base - 4, x0 + 18 + k * 6 + (k % 3), base - 20 - (k % 4) * 3, GREEN[2]);
    g.oval(x0 + 50, y0 + 18, 9, 9, '#f6eed8');
  } else {
    // A race track painted in steep perspective, flags on poles, a crowd of dots.
    g.poly([[x0 + 80, base - 50], [x0 + 140, base - 50], [x0 + cw, base], [x0, base]], '#b48a5a');
    for (let k = 0; k < 4; k++) g.line(x0 + 92 + k * 12, base - 50, x0 + 30 + k * 52, base, CREAM[2]);
    for (let k = 0; k < 8; k++) {
      const fx = x0 + 10 + k * 28;
      g.line(fx, base - 40, fx, base - 70, WOOD[3]);
      g.rect(fx + 1, base - 70, 9, 5, [RED[2], BLUE[2], GOLD[2], PINK[2]][k % 4]);
    }
    for (let k = 0; k < 60; k++) g.set(x0 + r(k * 1.3) * cw, base - 48 - r(k * 8.1) * 10, [PINK[3], GOLD[3], BLUE[3], CREAM[2]][k % 4]);
  }
  // The frame and two stays out behind (they read as the timber behind a set).
  g.rect(x0 - 3, y0 - 3, cw + 6, 3, TIMBER[3]); g.rect(x0 - 3, y0 - 3, cw + 6, 1, TIMBER[4]);
  g.rect(x0 - 3, y0, 3, ch, TIMBER[3]); g.rect(x0 + cw, y0, 3, ch, TIMBER[2]);
  g.rect(x0 - 3, base, cw + 6, 3, TIMBER[2]);
  pole(g, 1, y0, h - 1, 3, TIMBER);
  pole(g, w - 4, y0, h - 1, 3, TIMBER);
  // Sandbags at the feet.
  for (const fx of [2, w - 10]) { g.oval(fx + 4, h - 4, 5, 3, SAND[1]); g.set(fx + 2, h - 6, SAND[2]); }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A judge's head over the table: `kind` heron (a white beak mask), tanuki (a round brown mask), old (a sleeping old man).
function judgeHead(g, cx, top, kind, f) {
  const bob = kind === 'old' ? (f % 2) : 0;
  g.rect(cx - 6, top + 12 + bob, 13, 10, kind === 'heron' ? '#3a4a6a' : kind === 'tanuki' ? '#5a3a4a' : '#4a5a3a');
  g.oval(cx, top + 6 + bob, 5, 6, SKIN[2]);
  if (kind === 'heron') {
    g.oval(cx, top + 6, 5, 6, CREAM[2]); g.poly([[cx + 3, top + 6], [cx + 12, top + 9], [cx + 3, top + 9]], GOLD[2]);
    g.set(cx + 1, top + 5, '#101018'); g.rect(cx - 4, top - 1, 6, 2, HAIR[0]);
  } else if (kind === 'tanuki') {
    g.oval(cx, top + 6, 6, 6, '#8a6040'); g.oval(cx, top + 7, 4, 3, '#e0c8a0');
    g.rect(cx - 4, top + 4, 3, 2, '#2a1e18'); g.rect(cx + 2, top + 4, 3, 2, '#2a1e18');
    g.set(cx - 5, top, '#6a4830'); g.set(cx + 5, top, '#6a4830');
  } else {
    g.rect(cx - 5, top + 1 + bob, 11, 3, HAIR[3]); g.rect(cx - 3, top + 6 + bob, 2, 1, '#3a2a24'); g.rect(cx + 2, top + 6 + bob, 2, 1, '#3a2a24');
    g.rect(cx - 3, top + 10 + bob, 7, 2, HAIR[3]);
    if (f % 2) { g.set(cx + 8, top - 2, '#e8e4f4'); g.set(cx + 10, top - 4, '#e8e4f4'); }
  }
}

// The judges' table: three judges behind a draped table, score cards going up and down.
function judges(f = 0) {
  const g = new Grid(64, 40);
  judgeHead(g, 14, 4, 'heron', f);
  judgeHead(g, 32, 4, 'tanuki', f);
  judgeHead(g, 50, 4, 'old', f);
  // The cards: up on some frames.
  const up = [[0, 2], [1], [0, 1], []][f % 4];
  for (const i of up) {
    const cx = [14, 32][i];
    g.rect(cx + 6, 6, 9, 11, PAPER[3]); g.rect(cx + 6, 6, 9, 1, PAPER[1]);
    g.rect(cx + 9, 8, 3, 7, i === 1 ? RED[2] : '#2a2a34');
    g.line(cx + 8, 17, cx + 8, 21, WOOD[3]);
  }
  if (up.includes(2)) { g.rect(56, 6, 8, 11, PAPER[3]); g.rect(59, 8, 2, 7, '#2a2a34'); }
  // The table, a red cloth with a gold fringe, a jug, a little bell.
  g.rect(1, 24, 62, 4, WOOD[3]); g.rect(1, 24, 62, 1, WOOD[4]);
  g.rect(2, 28, 60, 10, RED[2]); for (let x = 2; x < 62; x += 3) g.set(x, 37, GOLD[2]);
  g.rect(2, 28, 60, 1, RED[3]);
  g.rect(24, 20, 4, 4, CREAM[1]); g.set(25, 19, CREAM[2]);
  g.oval(42, 22, 2, 2, GOLD[2]); g.set(42, 19, GOLD[1]);
  g.rect(4, 38, 2, 2, WOOD[1]); g.rect(58, 38, 2, 2, WOOD[1]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// The crowd from behind: heads, masks pushed up, hands clapping, a sign going up on one frame. `lot` picks the heads.
function crowd(f = 0, lot = 0) {
  const w = 128;
  const g = new Grid(w, 30);
  const n = 11;
  for (let k = 0; k < n; k++) {
    const seed = k * 7 + lot * 31;
    const cx = 6 + k * 11.4 + Math.round(r(seed) * 3);
    const lean = Math.round(Math.sin(f * 1.57 + k * 1.3) * 1.2);
    const tall = Math.floor(r(seed + 1) * 5);
    const top = 6 + tall;
    const coat = [RED[1], BLUE[1], GREEN[1], '#5a3a6a', COPPER[1], '#3a3a44', PINK[0]][Math.floor(r(seed + 2) * 7)];
    // Shoulders, then a head seen from behind (hair) with a mask pushed up or a hat.
    g.oval(cx + lean, 30, 7, 9 - Math.floor(tall / 2), coat);
    g.oval(cx + lean, top + 6, 5, 5, HAIR[Math.floor(r(seed + 3) * 3)]);
    const extra = Math.floor(r(seed + 4) * 4);
    if (extra === 0) { g.oval(cx + lean, top + 1, 4, 3, CREAM[2]); g.set(cx + lean - 2, top + 1, RED[2]); g.set(cx + lean + 2, top + 1, RED[2]); }
    else if (extra === 1) { g.rect(cx + lean - 6, top + 3, 13, 2, '#c8a860'); g.rect(cx + lean - 3, top, 7, 3, '#c8a860'); }
    else if (extra === 2) g.oval(cx + lean, top + 1, 4, 3, '#8a6040');
    // Clapping hands up over a few heads, on alternate frames.
    if ((k + f) % 4 === 0) { g.rect(cx + lean - 3, top - 4 - (f % 2), 2, 3, SKIN[2]); g.rect(cx + lean + 2, top - 4 - (f % 2), 2, 3, SKIN[2]); }
  }
  // A sign held up: a little board on a stick.
  if (f % 4 === 2) {
    const sx = 40 + lot * 30;
    g.line(sx, 4, sx, 18, WOOD[3]);
    g.rect(sx - 8, 0, 17, 8, PAPER[3]); g.rect(sx - 6, 3, 13, 2, lot ? BLUE[2] : RED[2]);
  }
  return done(g);
}

// The Grand Prize on its plinth: a gold cup with two handles, a face, a hundred little plates round the plinth.
// `bow` 0..3 bends it forward; `cloth` puts a dust cloth over it.
function cup(f = 0, cloth = false) {
  const g = new Grid(24, 44);
  // The plinth: dark wood, a band of tiny brass plates.
  g.rect(3, 26, 18, 18, WOOD[1]); g.rect(3, 26, 18, 1, WOOD[3]); g.rect(2, 24, 20, 3, WOOD[2]);
  for (let y = 29; y < 42; y += 3) for (let x = 5; x < 19; x += 3) g.set(x, y, GOLD[(x + y) % 2 ? 1 : 2]);
  const bow = [0, 1, 3, 1][f % 4];
  const cx = 12 + bow;
  const top = 2 + bow;
  if (cloth) {
    g.poly([[cx - 7, 24], [cx - 5, top + 4], [cx, top], [cx + 5, top + 4], [cx + 7, 24]], CREAM[1]);
    g.line(cx - 3, top + 6, cx - 5, 23, CREAM[0]); g.line(cx + 2, top + 5, cx + 4, 23, CREAM[0]);
    g.set(cx, top + 1, CREAM[2]);
  } else {
    // Foot, stem, bowl, handles, rim.
    g.rect(cx - 5, 21, 11, 3, GOLD[1]); g.rect(cx - 2, 16, 5, 5, GOLD[2]);
    g.oval(cx, top + 8, 7, 8, GOLD[2]); g.rect(cx - 7, top, 15, 3, GOLD[3]); g.rect(cx - 7, top + 2, 15, 1, GOLD[1]);
    g.oval(cx - 2, top + 7, 2, 3, GOLD[3]);
    g.thick(cx - 9, top + 4, cx - 10, top + 10, 2, GOLD[1]); g.thick(cx + 9, top + 4, cx + 10, top + 10, 2, GOLD[1]);
    // Its face: pleased with itself.
    g.rect(cx - 3, top + 7, 2, 2, '#2a1a10'); g.rect(cx + 2, top + 7, 2, 2, '#2a1a10');
    g.set(cx - 3, top + 7, '#fff8e0'); g.set(cx + 2, top + 7, '#fff8e0');
    g.line(cx - 2, top + 12, cx + 2, top + 12, '#6a3a10'); g.set(cx - 3, top + 11, '#6a3a10'); g.set(cx + 3, top + 11, '#6a3a10');
    g.set(cx + 5, top + 3, '#ffffff');
  }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// The great wooden mortar on a low stand, a white rice cake in it.
function mortar() {
  const g = new Grid(32, 30);
  g.rect(4, 22, 24, 6, TIMBER[2]); g.rect(4, 22, 24, 1, TIMBER[4]);
  g.rect(6, 28, 3, 2, TIMBER[1]); g.rect(23, 28, 3, 2, TIMBER[1]);
  g.poly([[3, 6], [29, 6], [26, 22], [6, 22]], WOOD[2]);
  for (let x = 6; x < 27; x += 4) g.line(x, 7, x + (x < 16 ? 1 : -1), 21, WOOD[1]);
  g.oval(16, 6, 13, 3, WOOD[3]); g.oval(16, 6, 10, 2, WOOD[0]);
  g.oval(16, 5, 8, 2, RICE[1]); g.oval(14, 4, 3, 1, RICE[2]);
  g.rect(3, 13, 26, 2, ROPE[1]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

function mallet() {
  const g = new Grid(32, 10);
  g.thick(2, 6, 22, 6, 2, PALEWOOD[2]);
  g.rect(22, 1, 9, 9, WOOD[3]); g.rect(22, 1, 9, 1, WOOD[4]); g.rect(30, 1, 1, 9, WOOD[1]);
  outlineLit(g);
  return done(g);
}

function teaTable() {
  const g = new Grid(16, 22);
  g.rect(1, 10, 14, 3, WOOD[3]); g.rect(1, 10, 14, 1, WOOD[4]);
  g.rect(2, 13, 2, 8, WOOD[1]); g.rect(12, 13, 2, 8, WOOD[1]);
  g.oval(8, 7, 4, 2, '#3a5a4a'); g.rect(4, 6, 9, 1, '#6a9a7a'); g.oval(8, 6, 3, 1, '#a89a3a');
  for (let k = 0; k < 2; k++) g.set(7 + k * 2, 2 + k, 'rgba(230, 236, 244, 0.5)');
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

function fishBowl() {
  const g = new Grid(16, 24);
  g.rect(3, 14, 10, 2, WOOD[3]); g.rect(4, 16, 2, 8, WOOD[1]); g.rect(10, 16, 2, 8, WOOD[1]);
  g.oval(8, 8, 6, 5, 'rgba(160, 210, 235, 0.6)'); g.rect(4, 3, 9, 1, '#d8eef8');
  g.oval(8, 9, 2, 1, '#e8702a'); g.set(11, 9, '#e8702a'); g.set(7, 8, '#ffffff');
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// The finish line: two posts with a ribbon tape across.
function finish() {
  const g = new Grid(48, 34);
  pole(g, 2, 4, 33, 3, PALEWOOD);
  pole(g, 43, 4, 33, 3, PALEWOOD);
  for (let x = 5; x < 43; x++) g.set(x, 10 + Math.round(Math.sin((x - 5) / 38 * Math.PI) * 3), (x >> 2) % 2 ? RED[2] : CREAM[2]);
  g.rect(1, 2, 5, 3, GOLD[2]); g.rect(42, 2, 5, 3, GOLD[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// =====================================================================
// BACKSTAGE (fn_18)
// =====================================================================

// A heavy red curtain on a pole, folds, a gap of light down the middle; it sways a little.
function curtain(f = 0) {
  const w = 48;
  const h = 64;
  const g = new Grid(w, h);
  g.rect(0, 0, w, 3, GOLD[1]); g.rect(0, 0, w, 1, GOLD[3]);
  for (let x = 1; x < w - 1; x++) {
    const gap = x >= 22 && x <= 25;
    if (gap) { for (let y = 3; y < h; y++) g.set(x, y, y % 5 ? '#ffe9b0' : '#f2cf86'); continue; }
    const sway = Math.round(Math.sin(f * 1.57 + x / 5) * 0.8);
    const fold = (x + sway) % 6;
    const c = fold < 2 ? RED[1] : fold < 4 ? RED[2] : RED[3];
    for (let y = 3; y < h; y++) g.set(x, y, y > h - 4 ? RED[0] : c);
  }
  // Tie-backs, gold cords.
  g.rect(8, 30, 6, 2, GOLD[2]); g.rect(34, 30, 6, 2, GOLD[2]);
  outlineLit(g);
  return done(g);
}

// A rail of costumes: a paper fish suit, a striped tiger, a gold sun, a long blue coat.
function costumeRack() {
  const g = new Grid(32, 40);
  pole(g, 1, 4, 39, 2, IRON);
  pole(g, 29, 4, 39, 2, IRON);
  g.rect(1, 4, 30, 2, IRON[3]);
  // The fish suit.
  g.oval(7, 18, 5, 10, '#e8702a'); g.oval(7, 14, 3, 3, '#f6a050'); g.set(6, 11, '#101018'); g.poly([[4, 28], [10, 28], [7, 33]], '#e8702a');
  // The tiger.
  g.rect(13, 7, 7, 22, '#e0a030'); for (let y = 9; y < 28; y += 4) g.rect(13, y, 7, 1, '#2a1a10');
  // The sun.
  g.oval(24, 16, 4, 4, GOLD[3]); for (let k = 0; k < 8; k++) g.set(24 + Math.round(Math.cos(k) * 6), 16 + Math.round(Math.sin(k) * 6), GOLD[2]);
  g.rect(22, 21, 5, 12, '#c8a030');
  for (const x of [7, 16, 24]) g.line(x, 6, x, 8, IRON[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// (draft, 15 Dec 2026) The second rail, wooden, with other things on it: the long blue coat with SECOND on its back, a
// fish's tail with nobody in it, a white crane suit with black wing-ends, and a tall hat sat on the end post.
function costumeRackB() {
  const g = new Grid(32, 40);
  pole(g, 1, 6, 39, 2, TIMBER);
  pole(g, 28, 6, 39, 2, TIMBER);
  g.rect(1, 6, 29, 2, WOOD[3]);
  g.rect(1, 6, 29, 1, WOOD[4]);
  // The long blue coat: shoulders, a gold collar, the hem darker, the word on its back in cream stitches.
  g.rect(3, 10, 9, 3, BLUE[2]);
  g.rect(4, 12, 7, 23, BLUE[1]);
  g.rect(4, 33, 7, 2, BLUE[0]);
  g.rect(3, 12, 1, 12, BLUE[1]); g.rect(11, 12, 1, 12, BLUE[1]);
  g.rect(6, 10, 3, 1, GOLD[2]);
  for (const x of [5, 6, 8, 9]) g.set(x, 17, CREAM[2]);
  g.set(5, 18, CREAM[0]); g.set(9, 18, CREAM[0]);
  g.line(10, 14, 10, 32, BLUE[0]);
  // The fish's tail: a tapered body of scales hanging by its waist, a forked fin at the bottom.
  g.poly([[13, 10], [20, 10], [19, 20], [17, 27], [16, 27], [14, 20]], '#3e8a8e');
  for (let y = 11; y < 26; y += 2) for (let x = 14 + (y % 4 ? 1 : 0); x < 20; x += 2) if (g.get(x, y)) g.set(x, y, '#7cc4b8');
  g.rect(13, 10, 8, 1, '#2a5e6a');
  g.poly([[15, 25], [10, 36], [13, 35], [16, 30], [19, 35], [22, 36], [18, 25]], '#2a6a7a');
  g.line(11, 35, 15, 28, '#5aa8a8'); g.line(21, 35, 17, 28, '#5aa8a8');
  // The crane: a white suit, black wing-ends, a red cap on its hood.
  g.oval(24, 20, 3, 8, RICE[1]);
  g.oval(23, 19, 1, 5, RICE[2]);
  g.oval(24, 11, 2, 2, RICE[2]);
  g.set(24, 9, RED[2]); g.set(25, 9, RED[3]);
  g.set(25, 11, HAIR[0]);
  g.line(26, 12, 28, 13, GOLD[2]);
  g.poly([[21, 23], [27, 23], [26, 30], [24, 28], [22, 30]], HAIR[0]);
  g.line(23, 24, 23, 28, HAIR[2]); g.line(25, 24, 25, 28, HAIR[2]);
  // Hangers.
  for (const x of [7, 16, 24]) g.line(x, 7, x, 9, IRON[2]);
  // The tall hat on the end post: crown, a red band, the brim.
  g.rect(27, 0, 4, 4, HAIR[1]); g.rect(26, 1, 1, 3, HAIR[1]); g.rect(27, 0, 3, 1, HAIR[2]); g.set(27, 1, HAIR[2]);
  g.rect(26, 3, 5, 1, RED[2]);
  g.rect(25, 4, 7, 1, HAIR[0]); g.set(25, 3, HAIR[0]); g.set(31, 3, HAIR[0]);
  g.rect(28, 5, 2, 1, TIMBER[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A standing mirror in a frame, a ribbon tied to it, the room in it.
function mirror() {
  const g = new Grid(16, 36);
  g.rect(2, 2, 12, 26, WOOD[3]); g.rect(4, 4, 8, 22, '#8aa4b8'); g.line(5, 6, 9, 14, '#c8dce8'); g.line(6, 16, 10, 22, '#b0c8d8');
  g.rect(3, 28, 2, 8, WOOD[1]); g.rect(11, 28, 2, 8, WOOD[1]); g.rect(2, 34, 12, 2, WOOD[2]);
  g.rect(12, 6, 3, 2, PINK[2]); g.line(13, 8, 14, 12, PINK[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A copper tea urn on a crate, a tap, a stack of cups, steam rising.
function teaUrn(f = 0) {
  const g = new Grid(16, 40);
  g.rect(1, 26, 14, 14, WOOD[2]); g.rect(1, 26, 14, 1, WOOD[4]); g.line(1, 33, 14, 33, WOOD[1]);
  g.oval(8, 18, 6, 7, COPPER[2]); g.rect(3, 10, 11, 3, COPPER[3]); g.rect(6, 8, 5, 2, COPPER[1]);
  g.oval(6, 16, 2, 4, COPPER[3]);
  g.rect(13, 20, 3, 2, IRON[2]); g.set(15, 22, IRON[3]);
  g.rect(2, 22, 3, 4, CREAM[1]); g.rect(2, 21, 3, 1, CREAM[2]);
  const puffs = [[8, 5], [7, 2], [9, 0]];
  puffs.forEach(([x, y], k) => { if ((k + f) % 3 !== 2) g.set(x + (f % 2), y + (k === 0 ? f % 2 : 0), 'rgba(230, 236, 244, 0.5)'); });
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

function stool() {
  const g = new Grid(16, 14);
  g.oval(8, 3, 6, 2, WOOD[3]); g.oval(8, 3, 4, 1, WOOD[4]);
  g.line(4, 4, 3, 13, WOOD[1]); g.line(12, 4, 13, 13, WOOD[1]); g.line(8, 5, 8, 13, WOOD[2]);
  g.rect(5, 6, 3, 2, CREAM[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A box of winners' ribbons: a hundred firsts, never worn, and one blue second on top.
function ribbonBox() {
  const g = new Grid(16, 16);
  g.rect(1, 6, 14, 10, WOOD[2]); g.rect(1, 6, 14, 1, WOOD[4]); g.rect(1, 15, 14, 1, WOOD[1]);
  for (let k = 0; k < 6; k++) { g.oval(3 + k * 2, 5, 1, 1, RED[2]); g.set(3 + k * 2, 4, GOLD[2]); }
  g.oval(9, 3, 2, 2, BLUE[2]); g.line(8, 5, 7, 8, BLUE[1]); g.line(10, 5, 11, 8, BLUE[1]); g.set(9, 3, BLUE[3]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A rail of stage ropes tied off on cleats, running up out of sight.
function ropeRail() {
  const g = new Grid(32, 48);
  g.rect(1, 30, 30, 4, TIMBER[3]); g.rect(1, 30, 30, 1, TIMBER[4]);
  pole(g, 2, 30, 47, 2, TIMBER); pole(g, 28, 30, 47, 2, TIMBER);
  for (let k = 0; k < 6; k++) {
    const x = 5 + k * 4;
    g.line(x, 0, x, 31, ROPE[1 + (k % 2)]);
    g.rect(x - 1, 33, 3, 2, IRON[2]);
    if (k % 2) g.oval(x, 38, 2, 2, ROPE[1]);
  }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

function sandbag() {
  const g = new Grid(16, 30);
  g.line(8, 0, 8, 18, ROPE[1]);
  g.oval(8, 23, 5, 6, SAND[1]); g.oval(7, 21, 2, 3, SAND[2]); g.rect(6, 17, 5, 2, ROPE[2]);
  outlineLit(g);
  return done(g);
}

export const FNS_PROP_SPRITES = {
  fns_apron: apron(),
  fns_backdrop_blossom: backdrop('blossom'),
  fns_backdrop_moon: backdrop('moon'),
  fns_backdrop_pond: backdrop('pond'),
  fns_backdrop_race: backdrop('race'),
  fns_judges: judges(0),
  fns_crowd: crowd(0, 0),
  fns_crowd_b: crowd(0, 1),
  fns_cup: cup(0),
  fns_cup_cloth: cup(0, true),
  fns_mortar: mortar(),
  fns_mallet: mallet(),
  fns_tea_table: teaTable(),
  fns_fish_bowl: fishBowl(),
  fns_finish: finish(),
  fns_curtain: curtain(0),
  fns_costume_rack: costumeRack(),
  fns_costume_rack_b: costumeRackB(),
  fns_mirror: mirror(),
  fns_tea_urn: teaUrn(0),
  fns_stool: stool(),
  fns_ribbon_box: ribbonBox(),
  fns_rope_rail: ropeRail(),
  fns_sandbag: sandbag(),
};

// --- Animations (named after the export: FNS_JUDGES_SPRITES is 'fns_judges') ---
const four = (fn) => frames([0, 1, 2, 3].map((f) => fn(f)));
export const FNS_JUDGES_SPRITES = four(judges);
export const FNS_CROWD_SPRITES = four((f) => crowd(f, 0));
export const FNS_CROWD_B_SPRITES = four((f) => crowd(f, 1));
export const FNS_CUP_SPRITES = four((f) => cup(f));
export const FNS_CUP_CLOTH_SPRITES = four((f) => cup(f, true));
export const FNS_CURTAIN_SPRITES = four(curtain);
export const FNS_TEA_URN_SPRITES = frames([0, 1, 2].map((f) => teaUrn(f)));

export const FNS_FOOTPRINTS = {
  fns_judges: 4, fns_mortar: 2, fns_finish: 3, fns_curtain: 3, fns_costume_rack: 2, fns_costume_rack_b: 2, fns_rope_rail: 2,
};
