// Props for Chapter 6's BREATHING HILLS (area 12, rooms `bh_*`): low black hills between Slagside and the
// wind bridge, cracked all over, and every so often the whole land breathes out. Iron fire-baskets on the
// ridges, gone cold (light them with an ember); a shed skin draped across a valley like a tent; a great
// smooth hollow pressed into a hill; the drovers' tally post on the old road; a rock you can put your ear
// to; wolf dens; a fire laid and never lit; and, from the tor, the mountain. Drawn like ashProps.js (its
// painter and its palette). Every id starts `bh_`. (draft, 24 November 2026)

import { AR_PALETTE, Grid, roll, OUT, ASH, CHAR, STONE, WOOD } from './ashProps.js';

export const BH_PALETTE = AR_PALETTE;

const SCALE = ['#15131a', '#201d27', '#2c2834', '#3a3544', '#504a5e'];
const SHEEN = ['#163a3c', '#245a58', '#3a8478', '#6ab4a2'];
const HOT = ['#5a1a0a', '#8a2a0c', '#c84a14', '#e0601a', '#ffa040', '#ffd070', '#fff0a0'];
const BASALT = ['#141110', '#1f1b1a', '#2a2523', '#36302e', '#4a4240'];
const IRON = ['#141212', '#262222', '#3a3434', '#56504c', '#746c66'];
const SKIN = ['#5a554e', '#6a645c', '#857e74', '#a39b8e', '#c2baac'];
const GRANITE = ['#2a2624', '#3a3532', '#4e4844', '#625b55', '#7a726a'];

function underRim(g, c = '#5a2418') {
  for (let x = 0; x < g.w; x++) {
    for (let y = g.h - 1; y >= 0; y--) if (g.get(x, y)) { g.set(x, y, c); break; }
  }
}

function ashTop(g, c = ASH[2], every = 2) {
  for (let x = 0; x < g.w; x += every) {
    for (let y = 0; y < g.h; y++) if (g.get(x, y)) { g.set(x, y, c); break; }
  }
}

function dust(g, x0, x1, y, rise = 2) {
  const mid = (x0 + x1) / 2;
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - mid) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(rise * (1 - d * d) + roll(x * 7) * 0.6);
    g.rect(x, top, 1, y - top + 1, BASALT[2]);
    g.set(x, top, BASALT[3]);
  }
}

// Flames in a basket: tongues licking up, brightest at the root.
function flames(g, x0, x1, base, tall, frame) {
  for (let x = x0; x <= x1; x++) {
    const h = Math.round(tall * (0.45 + 0.55 * roll(x * 13 + frame * 7)) * (1 - Math.abs(x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 2)));
    for (let y = 0; y < h; y++) g.set(x, base - y, HOT[Math.min(6, 2 + Math.floor((1 - y / Math.max(1, h)) * 4) + (y === 0 ? 1 : 0))]);
  }
  for (let i = 0; i < 3; i++) g.set(x0 + Math.floor(roll(frame * 5 + i) * (x1 - x0)), base - tall - 1 - i, HOT[4 - i]);
}

// --- A fire-basket: an iron basket on three legs, for passing a fire along the ridge. Cold, or lit. ---
function fireBasket(lit, frame = 0) {
  const g = new Grid(18, 32);
  // Three legs, splayed, and a ring halfway down.
  g.line(9, 14, 3, 31, IRON[2]); g.line(9, 14, 15, 31, IRON[2]); g.line(9, 14, 9, 31, IRON[1]);
  g.line(5, 24, 13, 24, IRON[3]);
  // The basket: iron straps in a cup.
  g.poly([[1, 6], [17, 6], [13, 15], [5, 15]], IRON[0]);
  for (let x = 2; x <= 16; x += 3) g.line(x, 6, Math.round(5.5 + (x - 2) * 0.55), 15, IRON[2]);
  g.rect(1, 6, 17, 1, IRON[4]);
  g.rect(4, 11, 11, 1, IRON[3]);
  if (!lit) {
    // Old dead coals, grey with ash, heaped in it.
    g.oval(9, 6, 6, 2, CHAR[1]);
    g.rect(5, 4, 8, 2, ASH[1]);
    g.set(7, 3, ASH[2]); g.set(10, 3, ASH[2]);
  } else {
    g.oval(9, 6, 6, 1, HOT[1]);
    g.rect(4, 6, 11, 1, HOT[3]);
    flames(g, 3, 15, 5, 7, frame);
  }
  g.outline(OUT);
  dust(g, 1, 17, 31, 1);
  return g.rows();
}

// --- The shed skin across the valley: a great grey sheet hung over two rocks like a tent, thin as
// paper, ridged with the ghost of every scale. You walk under it. Six tiles wide. ---
function skinTent() {
  const g = new Grid(100, 60);
  // The two standing rocks it hangs from, left and right, tall as the skin is high (the passage between).
  for (const [cx, lean] of [[7, 1], [92, -1]]) {
    g.poly([[cx - 7, 59], [cx - 6, 30], [cx - 4 + lean, 9], [cx + lean, 5], [cx + 4 + lean, 9], [cx + 6, 30], [cx + 7, 59]], BASALT[2]);
    g.poly([[cx - 4, 58], [cx - 3, 30], [cx - 1 + lean, 11], [cx + 2 + lean, 10], [cx + 3, 30], [cx + 3, 58]], BASALT[3]);
    g.line(cx - 2, 20, cx - 1, 50, BASALT[1]);
  }
  // The skin: hung from the two rock tops, sagging in the middle, its hem ragged.
  const top = (x) => 7 + Math.round(Math.sin((x / 100) * Math.PI) * 6);
  for (let x = 4; x < 96; x++) {
    const t0 = top(x) + Math.round(Math.sin(x * 0.21) * 1.2);
    const sag = 18 + Math.round(Math.sin((x / 100) * Math.PI) * 8);
    const hem = t0 + sag + Math.round(roll(x * 3) * 4);
    for (let y = t0; y < hem; y++) {
      const k = (y - t0) / (hem - t0);
      g.set(x, y, SKIN[k < 0.2 ? 3 : k < 0.7 ? 2 : 1]);
    }
    // Holes worn through, like old paper.
    if (roll(x * 17) < 0.06) g.rect(x, t0 + 6 + Math.round(roll(x) * 10), 2, 2, null);
  }
  // The ghost of the scales on it: rows of faint arcs.
  for (let row = 0; row < 5; row++) {
    for (let x = 6 + (row % 2) * 4; x < 94; x += 8) {
      const y = 16 + row * 5 + Math.round(Math.sin(x * 0.21) * 1.2);
      if (!g.get(x, y)) continue;
      g.line(x - 3, y + 1, x, y - 1, SKIN[4]);
      g.line(x, y - 1, x + 3, y + 1, SKIN[4]);
      g.set(x, y + 1, SKIN[0]);
    }
  }
  // A sheen along the top fold, the colour of the scales'.
  for (let x = 8; x < 92; x += 2) if (roll(x * 5) < 0.4) g.set(x, top(x) + 1, SHEEN[1]);
  g.outline(OUT);
  return g.rows();
}

// --- The wallow: a vast smooth hollow pressed into the hill, glassed black where something lay on it
// for a long time. Lies on the ground, under everyone. Ten tiles across. ---
function wallow() {
  const g = new Grid(176, 88);
  const cx = 88;
  const cy = 44;
  for (let ring = 0; ring < 6; ring++) {
    const k = ring / 5;
    g.oval(cx, cy + Math.round(k * 3), Math.round(86 - k * 60), Math.round(42 - k * 29), ['#2a2523', '#221e1d', '#1c1817', '#171313', '#121010', '#0e0c0c'][ring]);
  }
  // Glassed streaks, curving the way it lay: a long sweep round the bowl.
  for (let a = 0.3; a < 5.6; a += 0.04) {
    const r = 0.55 + 0.1 * Math.sin(a * 3);
    const x = cx + Math.cos(a) * 70 * r;
    const y = cy + Math.sin(a) * 34 * r;
    if (roll(a * 40) < 0.55) g.set(x, y, a > 3 ? SHEEN[0] : SCALE[3]);
  }
  for (let a = 0.8; a < 4.6; a += 0.05) {
    const x = cx + Math.cos(a) * 44;
    const y = cy + 2 + Math.sin(a) * 20;
    if (roll(a * 70) < 0.5) g.set(x, y, SHEEN[1]);
  }
  // The rim: ash heaped up round it, pushed out.
  for (let a = 0; a < Math.PI * 2; a += 0.025) {
    const x = cx + Math.cos(a) * 87;
    const y = cy + Math.sin(a) * 43;
    if (roll(a * 90) < 0.8) g.set(x, y, ASH[0]);
    if (Math.sin(a) < 0 && roll(a * 33) < 0.5) g.set(x, y - 1, ASH[1]);
  }
  return g.rows();
}

// --- The drovers' tally post: an oak post on the old cattle road, notched for every herd that went up,
// with a carving round its top of cows walking in a ring. ---
function tallyPost() {
  const g = new Grid(16, 40);
  g.rect(4, 6, 8, 33, WOOD[1]);
  g.rect(4, 6, 2, 33, WOOD[2]);
  g.rect(10, 6, 2, 33, WOOD[0]);
  // The cap.
  g.rect(3, 4, 10, 3, WOOD[2]);
  g.rect(4, 3, 8, 1, WOOD[3]);
  // The carved band of cows round the top: little blocky beasts in a row.
  for (let i = 0; i < 3; i++) {
    const x = 5 + i * 2;
    g.rect(x, 10, 2, 1, WOOD[3]);
    g.set(x, 11, WOOD[0]);
  }
  g.rect(4, 13, 8, 1, WOOD[0]);
  // The tally: notches, four and a stroke, all the way down.
  for (let y = 16; y < 36; y += 2) {
    g.rect(5, y, roll(y) < 0.8 ? 5 : 3, 1, WOOD[0]);
    if (y % 10 === 0) g.line(5, y - 1, 9, y + 1, CHAR[1]);
  }
  // Scorched at the foot, and ash drifted on its cap.
  g.rect(4, 34, 8, 5, CHAR[2]);
  ashTop(g, ASH[2], 2);
  g.outline(OUT);
  dust(g, 1, 14, 39, 2);
  return g.rows();
}

// --- The listening rock: one great grey boulder in a quiet hollow, smooth in one place at head
// height, where people have leaned their ears against it. Three tiles across. ---
function listeningRock() {
  const g = new Grid(52, 50);
  g.poly([[3, 49], [1, 32], [6, 16], [17, 5], [30, 2], [42, 7], [49, 20], [51, 36], [49, 49]], GRANITE[1]);
  g.poly([[7, 46], [6, 30], [10, 17], [19, 8], [30, 6], [40, 10], [45, 21], [46, 34], [44, 46]], GRANITE[2]);
  g.oval(24, 14, 11, 6, GRANITE[3]);
  // Cracks and lichen-less weathering.
  g.line(14, 22, 20, 40, GRANITE[0]);
  g.line(36, 14, 40, 30, GRANITE[0]);
  g.line(40, 30, 44, 38, GRANITE[0]);
  for (let i = 0; i < 26; i++) g.set(6 + Math.floor(roll(i * 3) * 40), 10 + Math.floor(roll(i * 7) * 36), GRANITE[roll(i) < 0.5 ? 1 : 4]);
  // The smooth patch, worn glossy by ears and cheeks.
  g.oval(27, 30, 5, 4, GRANITE[3]);
  g.oval(26, 29, 3, 2, GRANITE[4]);
  g.set(25, 28, '#9a9288');
  ashTop(g, ASH[2], 2);
  underRim(g, BASALT[1]);
  g.outline(OUT);
  dust(g, 0, 51, 49, 2);
  return g.rows();
}

// --- A wolf den: a dark mouth in the bank, its lip scorched, bones and ash trodden flat in front. ---
function den() {
  const g = new Grid(34, 26);
  g.oval(17, 16, 16, 10, BASALT[2]);
  g.oval(17, 14, 14, 8, BASALT[3]);
  g.oval(17, 18, 8, 6, CHAR[0]);
  g.oval(17, 17, 6, 4, '#080606');
  // Scorch round the lip.
  for (let a = 3.3; a < 6.2; a += 0.12) g.set(17 + Math.cos(a) * 9, 18 + Math.sin(a) * 7, roll(a * 9) < 0.5 ? CHAR[2] : '#3a1a12');
  // Trodden ash in front, a bone.
  g.rect(9, 24, 16, 2, ASH[0]);
  g.line(22, 23, 27, 22, '#bdb6a6');
  ashTop(g, ASH[1], 2);
  g.outline(OUT);
  return g.rows();
}

// --- A fire laid and never lit: a ring of stones, a cone of old fence rails and peat inside it,
// a twist of dry grass under it ready. ---
function laidFire(lit = false, frame = 0) {
  const g = new Grid(22, 18);
  for (let a = 0; a < 10; a++) {
    const x = 11 + Math.round(Math.cos(a * 0.628) * 8);
    const y = 12 + Math.round(Math.sin(a * 0.628) * 4);
    g.rect(x - 1, y - 1, 3, 2, STONE[2 + (a % 2)]);
    g.set(x - 1, y - 1, STONE[4]);
  }
  // The cone of rails.
  for (let i = 0; i < 5; i++) g.line(6 + i * 2.5, 13, 11, 2, WOOD[1 + (i % 3)]);
  g.set(11, 2, WOOD[3]);
  // Peat squares packed round its foot, and the grass twist.
  g.rect(7, 11, 3, 2, '#3a2a1e'); g.rect(13, 11, 3, 2, '#3a2a1e');
  g.rect(10, 12, 3, 1, '#b0a060');
  g.set(11, 11, '#d0c080');
  if (lit) {
    // (draft, 26 Nov 2026) Lit at last: the grass twist gone to a bed of coals, the peat edged red, and the
    // flames up through the cone of rails (the rails' tips still showing through them).
    g.rect(8, 12, 7, 1, HOT[3]); g.rect(10, 12, 3, 1, HOT[5]);
    g.set(7, 12, HOT[1]); g.set(15, 12, HOT[1]);
    flames(g, 7, 15, 11, 9, frame);
    g.set(8, 10, WOOD[1]); g.set(14, 10, WOOD[1]); g.set(11, 2 + (frame % 2), HOT[4]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- The mountain, far off: seen from the tor for the first time, close. Black, with a lick of a
// colour that isn't red low on its flank. Lies on the rock along the top of the room. ---
function farMountain() {
  const g = new Grid(150, 56);
  g.poly([[0, 55], [30, 30], [52, 18], [68, 6], [76, 3], [86, 8], [104, 20], [126, 34], [150, 46], [150, 55]], '#2c2428');
  g.poly([[20, 55], [44, 30], [62, 16], [74, 7], [80, 9], [70, 22], [56, 36], [40, 55]], '#3a3034');
  // Ridges.
  g.line(76, 4, 92, 30, '#4a3e40'); g.line(68, 8, 54, 30, '#4a3e40');
  // The lick of colour, low on the flank, where the cave is.
  for (let i = 0; i < 9; i++) { g.set(90 + i, 44 - Math.round(i * 0.5), SHEEN[i % 2 ? 1 : 2]); g.set(90 + i, 45 - Math.round(i * 0.5), SHEEN[1]); }
  g.set(94, 41, SHEEN[3]); g.set(95, 41, SHEEN[3]);
  // Haze across its foot.
  for (let x = 0; x < 150; x += 1) if (roll(x * 3) < 0.35) g.set(x, 50 + Math.floor(roll(x * 11) * 5), '#3a3436');
  return g.rows();
}

// --- The wind bridge, far down: its thread of a stone arch over the chasm, small with distance. ---
function farBridge() {
  const g = new Grid(70, 18);
  for (let x = 0; x < 70; x++) {
    const y = 6 + Math.round(Math.sin((x / 70) * Math.PI) * -3) + 3;
    g.set(x, y, '#5a5048');
    g.set(x, y + 1, '#3a3430');
  }
  // Its piers, dropping into the glow.
  for (const px of [12, 34, 56]) g.rect(px, 10, 2, 8, '#2a2523');
  // The fire gate on the far side, a dot of a beacon.
  g.rect(64, 2, 3, 6, '#3a3430');
  g.set(65, 1, '#4a4240');
  return g.rows();
}

// --- Somebody very small and very far off, down by the far bridge: a rust-red dot with a white tip to its
// tail (a scene's prop: src/data/scenes/ch6Moments.js). (draft, 30 Nov 2026) ---
function farFox() {
  const g = new Grid(4, 4);
  g.rect(1, 0, 2, 1, '#e0702e');
  g.rect(1, 1, 2, 2, '#9a8a70');
  g.set(3, 2, '#e0702e');
  g.set(3, 1, '#f4ecd8');
  g.set(1, 3, '#2a2523');
  g.set(2, 3, '#2a2523');
  return g.rows();
}

export const BH_PROP_SPRITES = {
  bh_far_fox: farFox(),
  bh_fire_basket: fireBasket(false),
  bh_fire_basket_lit: fireBasket(true, 0),
  bh_skin_tent: skinTent(),
  bh_wallow: wallow(),
  bh_tally_post: tallyPost(),
  bh_listening_rock: listeningRock(),
  bh_den: den(),
  bh_laid_fire: laidFire(),
  bh_laid_fire_lit: laidFire(true, 0),
  bh_far_mountain: farMountain(),
  bh_far_bridge: farBridge(),
};

// The basket's fire, lit.
export const BH_FIRE_BASKET_LIT_SPRITES = { f1: fireBasket(true, 0), f2: fireBasket(true, 1), f3: fireBasket(true, 2) };
// The Last Shelter's fire, lit (the `bh_laid_fire_lit` animation).
export const BH_LAID_FIRE_LIT_SPRITES = { f1: laidFire(true, 0), f2: laidFire(true, 1), f3: laidFire(true, 2), f4: laidFire(true, 3) };

// How many tiles wide a prop stands (see PROP_FOOTPRINTS in props.js).
export const BH_FOOTPRINTS = {
  bh_skin_tent: 6, bh_wallow: 11, bh_listening_rock: 3, bh_den: 2, bh_far_mountain: 9, bh_far_bridge: 4,
};
