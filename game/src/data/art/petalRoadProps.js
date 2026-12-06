// The Petal Road's own bits (Chapter 7, area 1, draft 5 December 2026): the few things the eight rooms
// pr_1..pr_8 need that the valley props (valleyProps.js, pv_*) don't have. Drawn with ashProps.js's
// painter (its palette, so the same characters), 16 pixels to a tile, standing on the bottom edge and
// centred over the footprint. Every id starts `prl_`.
//
//   prl_ash_drift, prl_ash_drift_b   the last of the grey: flat drifts of ash lying on the road's edge (pr_1)
//   prl_waystone                     the old stone post where the ash stops: grey on one side, petals on the other
//   prl_umbrella_stand               a glazed umbrella stand lying on its side under the first tree (Old Brolly's)
//   prl_bridge_post                  a post of the old bridge at the first drop, its rope snapped and hanging down
//   prl_wind_chime                   bamboo chimes on a post with an arm (they swing in a gust: prl_wind_chime anim)
//   prl_sandal                       a very old straw sandal, its strap mended with flour-sack string (pr_7, a trace)
//   prl_pinwheel                     a paper pinwheel on a stick by the statues (spins: prl_pinwheel anim)
//   prl_offering                     a little dish of rice and a cup at a statue's feet
//   prl_branch                       a fallen sprig of blossom lying in the grass
//   prl_petal                        one petal (for a scene)
//   prl_tea_cup                      three cups on a tray, for the cup scene
// And for scenes: prl_brolly / prl_clogs (Old Brolly and the Clatterclogs at room size, from their
// battle art) and prl_ves_float (Ves rising on the wind, her own geyser frames).
//
// Everything standing is solid (the post, the stand, the chimes); the flat things are walkable.

import { AR_PALETTE, Grid, roll } from './ashProps.js';
import { OLD_BROLLY_PALETTE, OLD_BROLLY_ANIM, CLATTERCLOGS_PALETTE, CLATTERCLOGS_ANIM } from './ch7ValleyMonsters.js';
import { VES_FRAMES, VES_PALETTE } from './vesper.js';

export const PRL_PALETTE = AR_PALETTE;

const OUT = '#2a1e22';
const ASH = ['#7c7874', '#8e8a85', '#a19c96', '#b5b0a9', '#c8c3bc'];
const STONE = ['#6e6862', '#8a847c', '#a8a298', '#c4beb4', '#dcd6cc'];
const WOOD = ['#3e2a1e', '#5a3e2a', '#7a5638', '#9a7048', '#b88a5c'];
const ROPE = ['#8a6a3e', '#b08c56', '#d0ae74'];
const STRAW = ['#9a7a3a', '#c09a50', '#dcbe72', '#efd896'];
const BAMBOO = ['#6a7a34', '#8a9c44', '#b0c060', '#d0dc88'];
const PETAL = ['#f9a9c6', '#ffc6da', '#ffe2ec', '#ee8db2'];
const GLAZE = ['#2c4a6e', '#3e6894', '#5a88b4', '#8ab0d4'];
const RED = ['#8a1e24', '#b42e36', '#d8474f', '#ee6a70'];
const CREAM = ['#e8dcc4', '#f6eedc', '#fffaf0'];
const SACK = '#e4dcc6';
const TWIG = '#5a3a2a';

// --- The last of the ash: a flat, soft-edged drift, darker where it's thick, a few flecks. ---
function ashDrift(w, h, seed) {
  const g = new Grid(w, h);
  const cx = w / 2;
  const cy = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // A lumpy oval: the edge wanders.
      const a = Math.atan2(y - cy, x - cx);
      const wob = 0.82 + 0.12 * Math.sin(a * 3 + seed) + 0.08 * Math.sin(a * 7 + seed * 2);
      const d = Math.hypot((x - cx) / (w / 2), (y - cy) / (h / 2)) / wob;
      if (d > 1) continue;
      // Thin at the edge: only some pixels, so the ground shows through.
      if (d > 0.82 && roll(seed * 31 + x * 7 + y * 13) < (d - 0.82) * 4.5) continue;
      const shade = d > 0.75 ? 3 : d > 0.45 ? 2 : 1;
      g.set(x, y, ASH[shade + (roll(seed + x * 3 + y * 5) < 0.2 ? 1 : 0)]);
    }
  }
  // Ripples the wind left in it, and a few dark cinders.
  for (let r = 0; r < 4; r++) {
    const y = Math.round(cy - h * 0.25 + r * h * 0.15);
    for (let x = Math.round(w * 0.25); x < w * 0.75; x++) if (g.get(x, y) && roll(seed + x + r * 50) < 0.6) g.set(x, y, ASH[4]);
  }
  for (let i = 0; i < 6; i++) {
    const x = Math.round(w * (0.2 + roll(seed + i * 9) * 0.6));
    const y = Math.round(h * (0.25 + roll(seed + i * 17) * 0.5));
    if (g.get(x, y)) g.set(x, y, ASH[0]);
  }
  return g.rows();
}

// --- The waystone: an old square post of grey stone, a blossom cut into it, a little roof cap.
// On the east side (where you come from) it's grey with ash; on the west side petals have stuck in
// the carving. 16 x 28. ---
function waystone() {
  const g = new Grid(16, 28);
  g.rect(3, 6, 10, 20, STONE[2]);
  g.rect(3, 6, 2, 20, STONE[3]);
  g.rect(11, 6, 2, 20, STONE[1]);
  // The cap.
  g.rect(2, 4, 12, 2, STONE[1]);
  g.rect(4, 2, 8, 2, STONE[2]);
  g.rect(4, 2, 8, 1, STONE[3]);
  // The base, sunk in the ground.
  g.rect(2, 25, 12, 3, STONE[1]);
  g.rect(2, 25, 12, 1, STONE[2]);
  // The carved blossom: five round petals.
  for (const [dx, dy] of [[0, -3], [3, -1], [2, 2], [-2, 2], [-3, -1]]) g.rect(7 + dx, 12 + dy, 2, 2, STONE[0]);
  g.set(8, 12, STONE[1]);
  // Ash on the right-hand (east) side; petals on the left.
  for (let y = 7; y < 25; y++) if (roll(y * 3.1) < 0.55) g.set(12, y, ASH[3]);
  g.rect(9, 5, 5, 1, ASH[3]);
  for (const [x, y, c] of [[4, 10, 0], [5, 14, 1], [6, 9, 3], [4, 18, 0], [6, 13, 1], [3, 5, 1], [5, 5, 0]]) g.set(x, y, PETAL[c]);
  g.outline(OUT);
  return g.rows();
}

// --- The umbrella stand: a tall glazed pot, blue with a white band, lying on its side in the petals. ---
function umbrellaStand() {
  const g = new Grid(26, 14);
  // The pot, on its side: a long rounded body, its mouth to the left.
  g.oval(14, 8, 10, 5, GLAZE[1]);
  g.rect(5, 4, 18, 3, GLAZE[2]);
  g.rect(6, 4, 14, 1, GLAZE[3]);
  g.rect(5, 11, 18, 2, GLAZE[0]);
  // The white band round it, with a little wave painted on it.
  g.rect(13, 3, 3, 11, CREAM[1]);
  g.set(14, 6, GLAZE[1]);
  g.set(14, 9, GLAZE[1]);
  // The mouth: dark inside.
  g.oval(4, 8, 3, 5, GLAZE[0]);
  g.oval(4, 8, 2, 4, '#141018');
  // Petals in it and on it.
  for (const [x, y, c] of [[3, 7, 1], [4, 9, 0], [10, 3, 2], [19, 4, 1], [22, 6, 3], [8, 12, 0]]) g.set(x, y, PETAL[c]);
  g.outline(OUT);
  return g.rows();
}

// --- A post of the old rope bridge, at the lip of the first drop: a thick squared post, the rope
// knotted round it, snapped a little way out and hanging down over the edge. 16 x 26. ---
function bridgePost(flip) {
  const g = new Grid(16, 26);
  g.rect(5, 3, 5, 22, WOOD[2]);
  g.rect(5, 3, 1, 22, WOOD[3]);
  g.rect(9, 3, 1, 22, WOOD[1]);
  g.rect(4, 2, 7, 2, WOOD[1]);
  g.rect(4, 23, 7, 3, STONE[1]);
  // The rope round the post, and its snapped end hanging over the edge (held at the knot).
  g.rect(4, 8, 7, 2, ROPE[1]);
  g.rect(4, 8, 7, 1, ROPE[2]);
  const side = flip ? -1 : 1;
  for (let i = 0; i < 9; i++) g.set(10 + side * (i < 3 ? i : 3) + (flip ? -5 : 0), 9 + i, ROPE[i % 2]);
  g.set(10 + side * 3 + (flip ? -5 : 0), 18, ROPE[2]);
  g.set(10 + side * 4 + (flip ? -5 : 0), 19, ROPE[2]);
  g.outline(OUT);
  return g.rows();
}

// --- The wind chimes: a bamboo post with an arm, and five bamboo tubes hanging off it on strings.
// Frame 0 hangs still; frames 1 and 2 swing (a gust). 20 x 32. ---
function windChime(frame) {
  const g = new Grid(20, 32);
  g.rect(3, 4, 2, 27, BAMBOO[1]);
  g.rect(3, 4, 1, 27, BAMBOO[3]);
  for (let y = 9; y < 30; y += 7) g.rect(3, y, 2, 1, BAMBOO[0]);
  g.rect(2, 29, 4, 3, STONE[2]);
  // The arm, lashed on at the top.
  g.rect(3, 4, 14, 2, BAMBOO[0]);
  g.rect(3, 4, 14, 1, BAMBOO[2]);
  g.rect(2, 3, 4, 1, ROPE[1]);
  // The tubes: each on a string from the arm.
  const swing = [0, -2, 2][frame];
  [7, 9, 11, 13, 15].forEach((x, i) => {
    const len = [8, 11, 9, 12, 7][i];
    const dx = Math.round(swing * (0.6 + (i % 2) * 0.4));
    g.line(x, 6, x + dx, 9, ROPE[0]);
    g.rect(x + dx, 10, 1, len, BAMBOO[2]);
    g.set(x + dx, 10, BAMBOO[3]);
  });
  // The clapper and its paper strip, under the middle.
  g.line(11, 6, 11 + swing, 16, ROPE[0]);
  g.rect(10 + swing, 17, 3, 2, BAMBOO[0]);
  g.rect(10 + swing * 2, 19, 3, 6, CREAM[1]);
  g.outline(OUT);
  return g.rows();
}

// --- A straw sandal, very old, lying flat: the woven sole, the toe thong, and one side of the strap
// broken and tied up again with a twist of pale string off a flour sack. 14 x 9. ---
function sandal() {
  const g = new Grid(14, 9);
  g.oval(7, 4, 6, 3, STRAW[1]);
  for (let x = 2; x < 13; x += 2) for (let y = 2; y < 8; y++) if ((x + y) % 4 === 0) g.set(x, y, STRAW[0]);
  g.rect(3, 2, 8, 1, STRAW[2]);
  // The thong and the strap.
  g.line(4, 4, 7, 1, ROPE[0]);
  g.line(7, 1, 10, 4, ROPE[0]);
  // The mend: pale string wound round the strap, its ends sticking out.
  g.rect(8, 2, 2, 2, SACK);
  g.set(10, 1, SACK);
  g.set(11, 1, SACK);
  g.outline(OUT);
  return g.rows();
}

// --- A paper pinwheel on a bamboo stick, stuck in the ground by the statues. 4 frames turning. 12 x 20. ---
function pinwheel(frame) {
  const g = new Grid(12, 20);
  g.rect(5, 7, 1, 13, BAMBOO[1]);
  g.rect(6, 7, 1, 13, BAMBOO[0]);
  const cols = [RED[2], CREAM[2], RED[2], CREAM[2]];
  const a0 = (frame * Math.PI) / 8;
  for (let i = 0; i < 4; i++) {
    const a = a0 + (i * Math.PI) / 2;
    for (let r = 1; r <= 4; r++) {
      for (let s = 0; s <= r; s++) {
        const aa = a + (s / Math.max(1, r)) * 0.9;
        g.set(Math.round(5.5 + Math.cos(aa) * r), Math.round(6 + Math.sin(aa) * r), cols[i]);
      }
    }
  }
  g.set(5, 6, '#ffd84a');
  g.outline(OUT);
  return g.rows();
}

// --- An offering at a statue's feet: a little white dish of rice and a cup of water. 14 x 7. ---
function offering() {
  const g = new Grid(14, 7);
  g.oval(4, 4, 3, 2, CREAM[1]);
  g.rect(2, 2, 5, 2, '#ffffff');
  g.rect(9, 1, 4, 5, CREAM[0]);
  g.rect(9, 1, 4, 1, CREAM[2]);
  g.rect(10, 2, 2, 1, '#8ac8e0');
  g.outline(OUT);
  return g.rows();
}

// --- A fallen sprig of blossom, lying in the grass. 24 x 10. ---
function branch() {
  const g = new Grid(24, 10);
  g.line(1, 7, 22, 3, TWIG);
  g.line(10, 5, 14, 8, TWIG);
  for (const [x, y, c] of [[3, 6, 0], [6, 5, 1], [9, 4, 3], [12, 4, 0], [15, 3, 1], [18, 2, 2], [21, 3, 0], [13, 7, 1], [8, 6, 2], [17, 4, 3]]) {
    g.rect(x - 1, y - 1, 3, 2, PETAL[c]);
    g.set(x, y - 1, '#ffd84a');
  }
  g.outline(OUT);
  return g.rows();
}

// --- One petal. 4 x 3. ---
function onePetal() {
  const g = new Grid(4, 3);
  g.rect(0, 1, 3, 1, PETAL[1]);
  g.rect(1, 0, 2, 1, PETAL[2]);
  g.set(3, 1, PETAL[0]);
  g.set(1, 2, PETAL[3]);
  return g.rows();
}

// --- Three cups on a lacquered tray. 18 x 8. ---
function teaCups() {
  const g = new Grid(18, 8);
  g.rect(0, 5, 18, 3, RED[0]);
  g.rect(0, 5, 18, 1, RED[1]);
  for (const x of [2, 7, 12]) {
    g.rect(x, 1, 4, 4, CREAM[1]);
    g.rect(x, 1, 4, 1, '#7aa856');
    g.rect(x + 3, 2, 1, 3, CREAM[0]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- Monsters at room size, for scenes: the battle art made smaller the way a monster out in a room
// is (npc.js shrinkRows: each new pixel the colour most of its patch has; the outline kept at the edge). ---
function shrink(rows, palette, max) {
  const w = Math.max(...rows.map((row) => row.length));
  const h = rows.length;
  const scale = Math.min(1, max / Math.max(w, h));
  if (scale >= 1) return rows;
  const tw = Math.max(1, Math.round(w * scale));
  const th = Math.max(1, Math.round(h * scale));
  const out = [];
  for (let ty = 0; ty < th; ty++) {
    let line = '';
    for (let tx = 0; tx < tw; tx++) {
      const counts = new Map();
      let empty = 0;
      let total = 0;
      for (let y = Math.floor((ty * h) / th); y < Math.max(Math.floor((ty * h) / th) + 1, Math.floor(((ty + 1) * h) / th)); y++) {
        for (let x = Math.floor((tx * w) / tw); x < Math.max(Math.floor((tx * w) / tw) + 1, Math.floor(((tx + 1) * w) / tw)); x++) {
          const ch = rows[y]?.[x];
          total++;
          if (!ch || !palette[ch]) empty++;
          else counts.set(ch, (counts.get(ch) ?? 0) + 1);
        }
      }
      if (empty * 2 > total || !counts.size) line += '.';
      else if (empty && counts.has('k')) line += 'k';
      else line += [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    }
    out.push(line);
  }
  return out;
}
const small = (anim, palette) => Object.fromEntries(anim.frames.map((rows, i) => ['abcd'[i] ?? `f${i}`, shrink(rows, palette, 30)]));

// Old Brolly hopping on its clog, at room size (its battle idle, smaller).
export const PRL_BROLLY_SPRITES = small(OLD_BROLLY_ANIM.idle, OLD_BROLLY_PALETTE);
export const PRL_BROLLY_PALETTE = OLD_BROLLY_PALETTE;
// The Clatterclogs at room size.
export const PRL_CLOGS_SPRITES = small(CLATTERCLOGS_ANIM.idle, CLATTERCLOGS_PALETTE);
export const PRL_CLOGS_PALETTE = CLATTERCLOGS_PALETTE;
// Ves rising on the wind under her open umbrella (her own wind-geyser frames).
export const PRL_VES_FLOAT_SPRITES = { a: VES_FRAMES.floatA, b: VES_FRAMES.floatB };
export const PRL_VES_FLOAT_PALETTE = VES_PALETTE;

// The chimes swing in a gust; the pinwheel turns.
export const PRL_WIND_CHIME_SPRITES = { a: windChime(0), b: windChime(1), c: windChime(0), d: windChime(2) };
export const PRL_PINWHEEL_SPRITES = { a: pinwheel(0), b: pinwheel(1), c: pinwheel(2), d: pinwheel(3) };

export const PRL_PROP_SPRITES = {
  prl_ash_drift: ashDrift(64, 36, 3),
  prl_ash_drift_b: ashDrift(40, 26, 11),
  prl_waystone: waystone(),
  prl_umbrella_stand: umbrellaStand(),
  prl_bridge_post: bridgePost(false),
  prl_bridge_post_far: bridgePost(true),
  prl_wind_chime: windChime(0),
  prl_sandal: sandal(),
  prl_pinwheel: pinwheel(0),
  prl_offering: offering(),
  prl_branch: branch(),
  prl_petal: onePetal(),
  prl_tea_cups: teaCups(),
};

// (The monsters and Ves at room size are only ever seen in scenes, as animations: 'anim:prl_brolly'.)
export const PRL_FOOTPRINTS = { prl_umbrella_stand: 2, prl_ash_drift: 4, prl_ash_drift_b: 3 };
