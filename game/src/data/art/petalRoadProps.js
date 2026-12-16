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
//   prl_carp_pole, prl_carp_pole_b   (draft, 11 Dec 2026) a tall bare carp-streamer pole, 6 tiles high (rr_4): the
//                                    wheel on top turning, the line hanging slack (anims of the same names); _b
//                                    has a torn strip of streamer still knotted on. Solid, one tile.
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
  // (draft, 13 Dec 2026, polish A) Drawn again calmer: the post's lit face and shaded side in clean planes, a
  // chipped top corner, a pyramid cap, the blossom cut deep with a lit lower lip, lichen in two soft patches,
  // moss and grass at the foot, a soft drift of ash on the east side only near the foot (it was a column of
  // speckles and dots that read as noise). Same size and footing.
  const g = new Grid(16, 28);
  // The post: a lit front face and a shaded east side.
  g.rect(3, 7, 8, 19, STONE[2]);
  g.rect(3, 7, 1, 19, STONE[3]);
  g.rect(11, 7, 2, 19, STONE[1]);
  g.rect(12, 8, 1, 18, STONE[0]);
  // A chipped corner at the top left.
  g.set(3, 7, null); g.set(4, 7, STONE[1]); g.set(3, 8, STONE[1]);
  // The cap: a low pyramid, lit on the left.
  g.poly([[2, 7], [14, 7], [10, 2], [6, 2]], STONE[2]);
  g.poly([[2, 7], [8, 7], [8, 2], [6, 2]], STONE[3]);
  g.rect(2, 6, 12, 1, STONE[1]); g.rect(2, 6, 6, 1, STONE[2]);
  g.rect(6, 2, 4, 1, STONE[4]);
  // The base, sunk in the ground.
  g.rect(2, 25, 12, 3, STONE[1]);
  g.rect(2, 25, 12, 1, STONE[2]); g.rect(2, 25, 3, 1, STONE[3]);
  // A small blossom cut near the top (single-pixel petals round a lit centre), and under it a column of old
  // carved strokes, the road's name worn nearly smooth; each cut has a lit lower lip.
  for (const [dx, dy] of [[0, -2], [2, -1], [1, 1], [-1, 1], [-2, -1]]) g.set(7 + dx, 11 + dy, STONE[0]);
  g.set(7, 11, STONE[3]);
  for (const [sx, sy, w, h] of [[6, 15, 3, 1], [7, 16, 1, 2], [5, 18, 4, 1], [6, 20, 1, 2], [8, 20, 1, 2], [6, 22, 3, 1]]) {
    g.rect(sx, sy, w, h, STONE[1]);
    g.rect(sx, sy + h, w, 1, STONE[3]);
  }
  // Ash dusted on the east side near the foot, petals stuck in the west carving.
  for (const [x, y] of [[11, 22], [12, 21], [11, 23], [12, 23], [12, 24], [10, 24], [11, 24], [13, 25], [12, 26]]) g.set(x, y, ASH[2]);
  g.outline(OUT);
  // Lichen: two soft patches, not dots.
  for (const [x, y, c] of [[4, 10, '#b8bc88'], [5, 10, '#c8c896'], [4, 11, '#a8ac7c'], [9, 22, '#b8bc88'], [10, 23, '#a8ac7c'], [9, 23, '#c8c896']]) g.set(x, y, c);
  for (const [x, y, c] of [[3, 13, 0], [8, 12, 1], [4, 6, 1], [9, 4, 0]]) g.set(x, y, PETAL[c]);
  // Moss and grass at the foot.
  for (const [x, y, c] of [[1, 27, '#5e8a44'], [2, 26, '#7aa856'], [3, 27, '#98c46a'], [4, 26, '#5e8a44'], [13, 26, '#5e8a44'], [14, 27, '#7aa856'], [7, 26, '#7aa856']]) g.set(x, y, c);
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

// (draft, 11 Dec 2026) --- The River Road's streamer village (rr_4): a tall carp-streamer pole with nothing on it.
// A tall cedar pole on a stone foot, a gilt ball on top and the arrow wheel under it still turning in the wind;
// a crossbar where the streamers hung, and the line they were tied to hanging slack, swinging. `scrap`: a torn
// strip of striped cloth still knotted on the line (variant b). 4 frames: the wheel turns, the line swings.
// 24 x 96 (6 tiles high), the foot on the bottom edge, one tile of footprint. ---
function carpPole(frame, scrap) {
  const g = new Grid(24, 96);
  const POLE = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c'];
  // The stone foot, a rough cut block, and the pole wedged in it.
  g.rect(7, 88, 10, 8, STONE[1]); g.rect(7, 88, 10, 1, STONE[3]); g.rect(8, 89, 2, 6, STONE[2]); g.rect(15, 89, 2, 7, STONE[0]);
  g.rect(9, 86, 6, 2, STONE[2]); g.set(13, 92, STONE[0]); g.set(10, 94, STONE[0]);
  g.rect(10, 12, 3, 76, POLE[1]); g.rect(10, 12, 1, 76, POLE[3]); g.rect(12, 12, 1, 76, POLE[0]);
  for (let y = 22; y < 86; y += 13) { g.set(11, y, POLE[0]); g.set(11, y + 1, POLE[2]); }
  // Lashings where the pole was spliced.
  [40, 64].forEach((y) => { g.rect(9, y, 5, 2, ROPE[1]); g.rect(9, y, 5, 1, ROPE[2]); });
  // The crossbar.
  g.rect(6, 13, 12, 2, POLE[2]); g.rect(6, 13, 12, 1, POLE[3]); g.set(5, 14, POLE[1]); g.set(18, 14, POLE[1]);
  // The arrow wheel: eight spokes with feathered tips, turning.
  const a0 = (frame * Math.PI) / 16;
  for (let i = 0; i < 8; i++) {
    const a = a0 + (i * Math.PI) / 4;
    for (let r = 1; r <= 5; r++) g.set(11.5 + Math.cos(a) * r, 7 + Math.sin(a) * r * 0.8, r === 5 ? (i % 2 ? RED[2] : CREAM[2]) : '#c8a040');
  }
  g.set(11, 7, '#e8c860'); g.set(12, 7, '#a07828');
  // The gilt ball on top.
  g.oval(11, 1, 1, 1, '#e8c050'); g.set(11, 0, '#fff0a0'); g.set(10, 1, '#fff0a0'); g.rect(11, 3, 1, 1, '#a07828');
  if (scrap) {
    // A torn strip of the streamer, still knotted to the crossbar, flicking out on the wind.
    const fl = [0, 1, 2, 1][frame];
    const stripes = [RED[2], CREAM[2], GLAZE[2]];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) g.set(17 + i, 15 + j + Math.round(Math.sin(i * 0.9 + fl) * 0.8), stripes[(i + j) % 3]);
    g.set(23, 16 + (fl === 1 ? 1 : 0), RED[3]);
  }
  g.outline(OUT);
  // The slack line, drawn after the outline so it stays a thread: from the crossbar's end, down in a swinging
  // loop, to the cleat low on the pole.
  const sw = [0, 1.5, 2.5, 1.5][frame];
  for (let y = 15; y <= 72; y++) {
    const k = (y - 15) / 57;
    const x = 17 + Math.sin(k * Math.PI) * (2 + sw) - k * 4;
    g.set(x, y, y % 3 ? ROPE[0] : ROPE[1]);
  }
  g.rect(13, 72, 2, 2, POLE[0]); g.set(14, 74, ROPE[0]); g.set(14, 75, ROPE[1]); g.set(15, 76, ROPE[0]);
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
// (draft, 11 Dec 2026) The bare carp poles of the streamer village: the wheel turns, the line swings.
export const PRL_CARP_POLE_SPRITES = { a: carpPole(0, false), b: carpPole(1, false), c: carpPole(2, false), d: carpPole(3, false) };
export const PRL_CARP_POLE_B_SPRITES = { a: carpPole(0, true), b: carpPole(1, true), c: carpPole(2, true), d: carpPole(3, true) };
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
  prl_carp_pole: carpPole(0, false),
  prl_carp_pole_b: carpPole(0, true),
};

// (The monsters and Ves at room size are only ever seen in scenes, as animations: 'anim:prl_brolly'.)
export const PRL_FOOTPRINTS = { prl_umbrella_stand: 2, prl_ash_drift: 4, prl_ash_drift_b: 3 };
