// The bolder life pass on chapter 4 (26 November 2026, draft): bigger pieces that read from
// across a room, each fitted to its place. In the Diggings: a rockfall with broken pit props in
// it, a timber tripod with an ore bucket, an ore bin, crates under a tarpaulin, brown
// stalagmites. In Belowtown: a barrow of mushrooms, fallen masonry with a snapped banner pole.
// In the Stillwater: an overturned boat, a toppled stone head, blue stalagmites, fish bones.
// Drawn like ch13Life.js (a tiny painter, 16 pixels to a tile, standing on the bottom edge
// and centred over the footprint). Every id starts `c4_`.

const colors = new Map();
const palette = {};
function char(hex) {
  if (!colors.has(hex)) {
    const c = String.fromCharCode(0xa600 + colors.size);
    colors.set(hex, c);
    palette[c] = hex;
  }
  return colors.get(hex);
}

class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.cells = Array.from({ length: h }, () => Array(w).fill(null));
  }

  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.cells[y][x] = c || null;
  }

  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.cells[y][x] : null;
  }

  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }

  oval(cx, cy, rx, ry, c) {
    for (let dy = -ry; dy <= ry; dy++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.25))));
      this.rect(cx - w, cy + dy, w * 2 + 1, 1, c);
    }
  }

  line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) this.set(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, c);
  }

  thick(x0, y0, x1, y1, t, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / steps) - Math.floor(t / 2), Math.round(y0 + ((y1 - y0) * i) / steps) - Math.floor(t / 2), t, t, c);
  }

  poly(pts, c) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) this.rect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1, c);
    }
  }

  dots(list, c) {
    for (const [x, y] of list) this.set(x, y, c);
  }

  // A lit block: light top edge, body, dark underside.
  box(x, y, w, h, [dark, mid, light]) {
    this.rect(x, y, w, h, mid);
    this.rect(x, y, w, 1, light);
    this.rect(x, y + h - 1, w, 1, dark);
    this.rect(x + w - 1, y + 1, 1, h - 1, dark);
  }

  outline(c) {
    const edge = [];
    for (let y = -1; y <= this.h; y++) {
      for (let x = -1; x <= this.w; x++) {
        if (this.get(x, y)) continue;
        if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) edge.push([x, y]);
      }
    }
    for (const [x, y] of edge) this.set(x, y, c);
  }

  rows() {
    return this.cells.map((row) => row.map((c) => (c ? char(c) : '.')).join(''));
  }
}

// A tiny deterministic roll, so a sprite looks the same every time.
const roll = (n) => {
  const x = Math.sin(n * 91.7 + 13.3) * 43758.5453;
  return x - Math.floor(x);
};

const OUT = '#120c1c';
// The Diggings' timber, iron, rust and rock (as diggingsDressing.js).
const WOOD = ['#2a1c10', '#4a3018', '#7a5630', '#a77a48'];
const IRON = ['#2e2e38', '#5a5a68', '#8a8a9a', '#b4b4c4'];
const RUST = ['#5a2e1a', '#8a4a2a', '#b0623a', '#d08a50'];
const ROCK = ['#3a2e26', '#5a4a3c', '#7a6a58', '#9a8a74'];
const ORE = ['#6a4a1c', '#b8743a', '#e09a58', '#ffd23a'];
const ROPE = ['#5a4a30', '#8a7650', '#b8a478'];
const CANVAS = ['#4a4430', '#6e6648', '#948a62', '#b8ae84'];
// Belowtown's warm stone and its red cloth.
const SAND = ['#3a2e24', '#5e4c3a', '#8a7054', '#b09470'];
const CLOTH = ['#3a1424', '#5e2438', '#86384e', '#a8506a'];
const GILT = ['#8a6a1c', '#d8a830', '#f4d060'];
const CAPS = ['#8a7a5a', '#d8c8a0', '#f4ecd0'];
// The Stillwater's cold blue stone, black water and drowned wood.
const BLUE = ['#10182a', '#1e2c44', '#34486a', '#52688e', '#7a90b4'];
const WET = ['#0c1418', '#1e2c34', '#34484c', '#52686a'];
const ALGAE = ['#142a2a', '#24484a', '#3e7068', '#6ea494'];
const BONE = ['#6a6a62', '#a8a898', '#d8d4c0', '#f0ecdc'];

// --- The Diggings ---

// A rockfall slope, splintered pit props poking out of it, ore glinting between the stones.
function rockfall() {
  const g = new Grid(48, 28);
  g.poly([[1, 27], [7, 15], [17, 8], [28, 9], [38, 16], [47, 27]], ROCK[1]);
  g.poly([[8, 27], [12, 17], [19, 11], [27, 12], [33, 19], [36, 27]], ROCK[2]);
  g.line(7, 15, 17, 8, ROCK[3]);
  g.line(17, 8, 28, 9, ROCK[3]);
  g.rect(1, 26, 46, 2, ROCK[0]);
  // Timbers broken off in the slide.
  g.thick(10, 22, 20, 5, 3, WOOD[1]);
  g.thick(32, 20, 41, 11, 2, WOOD[1]);
  g.line(10, 21, 19, 6, WOOD[2]);
  g.line(31, 19, 40, 12, WOOD[2]);
  g.dots([[21, 4], [19, 4], [20, 3], [42, 10], [41, 10]], WOOD[3]);
  // Boulders on top.
  for (const [x, y, rx, ry] of [[14, 18, 4, 3], [26, 15, 5, 3], [38, 23, 4, 3], [6, 23, 3, 2], [30, 24, 4, 2]]) {
    g.oval(x, y, rx, ry, ROCK[2]);
    g.rect(x - rx + 1, y - ry, rx, 1, ROCK[3]);
    g.rect(x - rx + 1, y + ry, rx * 2 - 1, 1, ROCK[0]);
  }
  g.outline(OUT);
  // Ore showing, and the dust at the foot.
  g.dots([[17, 14], [24, 19], [33, 17], [11, 25], [35, 25]], ORE[2]);
  g.dots([[18, 14], [34, 17], [12, 25]], ORE[3]);
  g.dots([[3, 26], [8, 27], [41, 27], [45, 26]], ROCK[3]);
  return g.rows();
}

// A timber tripod over a bore hole, a pulley at its head and an ore bucket hanging on the rope.
function tripodHoist() {
  const g = new Grid(32, 40);
  g.rect(2, 38, 28, 2, ROCK[1]);
  g.rect(2, 38, 28, 1, ROCK[2]);
  // Back leg, then the two front legs lashed at the head.
  g.thick(16, 7, 16, 36, 2, WOOD[0]);
  g.thick(15, 5, 4, 37, 3, WOOD[1]);
  g.thick(17, 5, 28, 37, 3, WOOD[1]);
  g.line(14, 6, 3, 36, WOOD[2]);
  g.line(18, 6, 27, 36, WOOD[2]);
  // Cross brace.
  g.thick(8, 28, 24, 28, 2, WOOD[2]);
  g.line(8, 27, 24, 27, WOOD[3]);
  g.outline(OUT);
  // The lashing and the pulley.
  g.rect(13, 3, 6, 4, IRON[1]);
  g.rect(13, 3, 6, 1, IRON[3]);
  g.oval(16, 8, 2, 2, IRON[2]);
  g.set(16, 8, OUT);
  g.line(16, 10, 16, 21, ROPE[2]);
  // The bucket.
  g.poly([[11, 22], [21, 22], [20, 30], [12, 30]], IRON[1]);
  g.rect(11, 22, 10, 1, IRON[3]);
  g.rect(12, 26, 8, 1, IRON[0]);
  g.oval(16, 22, 4, 1, ORE[1]);
  g.dots([[14, 21], [17, 21], [19, 22]], ORE[3]);
  g.outline(OUT);
  return g.rows();
}

// A timber ore bin with a sloped chute, filled to the top with ore and a few lumps spilled.
function oreBin() {
  const g = new Grid(32, 28);
  g.box(2, 8, 24, 18, [WOOD[0], WOOD[1], WOOD[2]]);
  for (const x of [8, 14, 20]) g.rect(x, 9, 1, 16, WOOD[0]);
  g.rect(2, 14, 24, 2, IRON[1]);
  g.rect(2, 14, 24, 1, IRON[2]);
  g.rect(2, 22, 24, 2, IRON[1]);
  // The chute at the front, down to the floor.
  g.poly([[24, 20], [30, 24], [30, 27], [24, 27]], WOOD[1]);
  g.line(24, 20, 30, 24, WOOD[3]);
  g.outline(OUT);
  // The heap.
  g.poly([[3, 8], [6, 3], [13, 1], [20, 2], [24, 5], [26, 8]], ORE[0]);
  g.poly([[6, 8], [9, 4], [14, 3], [19, 4], [23, 8]], ORE[1]);
  g.dots([[9, 4], [12, 3], [16, 3], [20, 5], [8, 6], [14, 5], [22, 7], [11, 7]], ORE[2]);
  g.dots([[12, 2], [17, 4], [9, 5]], ORE[3]);
  g.outline(OUT);
  g.dots([[28, 26], [30, 26], [27, 27]], ORE[1]);
  return g.rows();
}

// Crates and sacks under a patched tarpaulin, roped down.
function tarpPile() {
  const g = new Grid(32, 22);
  g.poly([[1, 21], [2, 11], [8, 5], [17, 3], [25, 6], [30, 12], [31, 21]], CANVAS[1]);
  g.poly([[1, 21], [2, 14], [10, 15], [14, 21]], CANVAS[0]);
  g.line(2, 11, 8, 5, CANVAS[3]);
  g.line(8, 5, 17, 3, CANVAS[3]);
  g.line(17, 3, 25, 6, CANVAS[2]);
  // Folds, a patch and the ropes.
  g.line(10, 8, 9, 20, CANVAS[0]);
  g.line(19, 7, 21, 20, CANVAS[0]);
  g.rect(22, 11, 5, 4, CANVAS[2]);
  g.rect(22, 11, 5, 1, CANVAS[3]);
  g.dots([[22, 12], [26, 14]], CANVAS[0]);
  g.line(3, 14, 29, 14, ROPE[1]);
  g.line(3, 19, 30, 19, ROPE[1]);
  g.dots([[8, 14], [16, 14], [24, 14]], ROPE[2]);
  g.rect(0, 20, 32, 2, CANVAS[0]);
  g.outline(OUT);
  g.dots([[15, 7], [14, 8], [16, 8]], RUST[1]);
  return g.rows();
}

// Big stalagmites in a cluster, a drip off the tallest.
function stalagmites(c, wide) {
  const g = new Grid(wide ? 48 : 32, 36);
  const cone = (x, base, h, w) => {
    g.poly([[x - w, base], [x - 1, base - h], [x + 1, base - h], [x + w, base]], c[2]);
    g.poly([[x - w, base], [x - 1, base - h], [x, base - h + 1], [x - 1, base]], c[3]);
    g.poly([[x + 2, base], [x + 1, base - h + 3], [x + w, base]], c[1]);
    g.rect(x - w, base - 1, w * 2 + 1, 1, c[0]);
  };
  const cx = wide ? 24 : 16;
  cone(cx, 35, 34, 6);
  cone(cx - 9, 35, 20, 5);
  cone(cx + 9, 35, 25, 5);
  if (wide) { cone(cx - 18, 35, 13, 4); cone(cx + 18, 35, 16, 4); }
  g.rect(cx - 12, 33, 24 + (wide ? 8 : 0), 2, c[1]);
  g.outline(OUT);
  g.dots([[cx - 1, 6], [cx, 10], [cx - 1, 14]], c[3]);
  return g.rows();
}

// --- Belowtown ---

// A barrow heaped with mushrooms from the beds, its handles down on the cobbles.
function mushroomBarrow() {
  const g = new Grid(32, 24);
  // Wheel.
  g.oval(24, 19, 4, 4, WOOD[1]);
  g.oval(24, 19, 2, 2, WOOD[0]);
  g.set(24, 19, IRON[2]);
  // Body and handles.
  g.poly([[5, 11], [23, 11], [21, 19], [8, 19]], WOOD[2]);
  g.rect(5, 11, 18, 1, WOOD[3]);
  g.rect(8, 15, 13, 1, WOOD[1]);
  g.rect(8, 18, 13, 1, WOOD[0]);
  g.thick(7, 18, 1, 22, 2, WOOD[1]);
  g.line(8, 17, 1, 21, WOOD[2]);
  g.rect(0, 22, 4, 2, WOOD[0]);
  g.rect(8, 20, 2, 3, WOOD[1]);
  g.outline(OUT);
  // Mushrooms, heaped.
  const cap = (x, y, w) => {
    g.rect(x, y + 1, 1, 3, CAPS[2]);
    g.oval(x, y, w, 1, CAPS[1]);
    g.set(x - 1, y - 1, CAPS[2]);
  };
  cap(8, 9, 3);
  cap(13, 7, 3);
  cap(18, 9, 3);
  cap(11, 5, 2);
  cap(16, 5, 2);
  cap(21, 11, 2);
  g.dots([[13, 6], [9, 8], [19, 8]], '#ffcf6a');
  g.outline(OUT);
  return g.rows();
}

// A heap of fallen masonry with a snapped banner pole through it, the red cloth trailing.
function bannerRubble() {
  const g = new Grid(32, 26);
  g.poly([[1, 25], [4, 15], [11, 9], [20, 10], [27, 15], [31, 25]], SAND[1]);
  g.poly([[8, 25], [11, 17], [18, 13], [24, 18], [26, 25]], SAND[2]);
  g.line(4, 15, 11, 9, SAND[3]);
  g.line(11, 9, 20, 10, SAND[3]);
  g.rect(1, 24, 30, 2, SAND[0]);
  g.box(6, 13, 7, 5, [SAND[0], SAND[2], SAND[3]]);
  g.box(18, 16, 8, 6, [SAND[0], SAND[2], SAND[3]]);
  g.rect(9, 19, 6, 1, SAND[0]);
  // The snapped pole and its gilt finial, the banner trailing down the heap.
  g.thick(14, 12, 22, 3, 2, WOOD[1]);
  g.line(14, 11, 21, 2, WOOD[2]);
  g.rect(22, 1, 3, 3, GILT[1]);
  g.set(22, 1, GILT[2]);
  g.poly([[15, 11], [21, 6], [21, 14], [14, 20], [11, 20]], CLOTH[2]);
  g.line(15, 11, 21, 6, CLOTH[3]);
  g.line(12, 19, 20, 13, CLOTH[1]);
  g.dots([[17, 12], [18, 12], [17, 13]], GILT[1]);
  g.outline(OUT);
  g.dots([[3, 25], [29, 25], [12, 24]], SAND[3]);
  return g.rows();
}

// --- The Stillwater ---

// A boat turned over on the shore and left, its ribs showing where the planking has gone.
function boatHull() {
  const g = new Grid(48, 20);
  g.poly([[1, 19], [3, 11], [11, 5], [24, 3], [37, 5], [45, 11], [47, 19]], WET[2]);
  g.poly([[1, 19], [3, 13], [12, 10], [24, 9], [36, 10], [45, 13], [47, 19]], WET[1]);
  g.line(3, 11, 11, 5, WET[3]);
  g.line(11, 5, 24, 3, WET[3]);
  g.line(24, 3, 37, 5, WET[3]);
  // Planks.
  for (const y of [8, 12, 16]) g.line(4 + (16 - y) / 2, y, 44 - (16 - y) / 2, y, WET[0]);
  // The gap with ribs showing.
  g.rect(26, 5, 10, 8, WET[0]);
  for (const x of [28, 31, 34]) g.rect(x, 4, 2, 11, WET[2]);
  g.rect(0, 18, 48, 2, WET[0]);
  g.outline(OUT);
  g.dots([[6, 17], [7, 18], [41, 17], [42, 18], [20, 17]], ALGAE[2]);
  g.dots([[8, 17], [40, 18]], ALGAE[3]);
  g.dots([[12, 6], [20, 4], [16, 5]], ALGAE[1]);
  return g.rows();
}

// A colossal stone head toppled on its side and half sunk in the silt, one closed eye and a chipped nose.
function stoneHead() {
  const g = new Grid(32, 30);
  g.poly([[2, 29], [1, 17], [5, 8], [13, 3], [22, 4], [29, 11], [31, 21], [30, 29]], BLUE[2]);
  g.poly([[2, 29], [2, 20], [8, 20], [10, 29]], BLUE[1]);
  g.poly([[18, 6], [28, 12], [30, 22], [22, 20]], BLUE[3]);
  g.line(5, 8, 13, 3, BLUE[4]);
  g.line(13, 3, 22, 4, BLUE[4]);
  // Brow, closed eye, nose, mouth.
  g.rect(8, 12, 11, 2, BLUE[1]);
  g.line(10, 16, 17, 16, BLUE[0]);
  g.line(11, 17, 15, 17, BLUE[1]);
  g.poly([[19, 14], [24, 17], [24, 21], [20, 22]], BLUE[2]);
  g.line(24, 17, 24, 21, BLUE[0]);
  g.line(8, 24, 16, 25, BLUE[0]);
  // A crack down one side.
  g.line(4, 9, 6, 15, BLUE[0]);
  g.line(6, 15, 4, 21, BLUE[0]);
  g.rect(0, 27, 32, 3, BLUE[0]);
  g.outline(OUT);
  g.dots([[6, 26], [7, 27], [8, 26], [24, 27], [25, 26], [14, 5], [15, 4], [20, 5]], ALGAE[2]);
  g.dots([[9, 27], [26, 27], [16, 4]], ALGAE[3]);
  return g.rows();
}

// The long skeleton of something that came up into the shallows and stayed.
function fishBones() {
  const g = new Grid(32, 12);
  g.line(9, 6, 29, 6, BONE[2]);
  for (let x = 11; x < 28; x += 3) {
    const h = 4 - Math.floor(Math.abs(x - 19) / 4);
    g.line(x, 6, x - 1, 6 - h, BONE[1]);
    g.line(x, 6, x - 1, 6 + h, BONE[1]);
  }
  g.oval(6, 6, 4, 3, BONE[2]);
  g.rect(5, 4, 3, 1, BONE[3]);
  g.dots([[4, 6], [5, 7]], BONE[0]);
  g.poly([[29, 6], [31, 3], [31, 9]], BONE[1]);
  g.outline(OUT);
  return g.rows();
}

export const C4_PALETTE_EXTRA = palette;

export const C4_PROP_SPRITES = {
  c4_rockfall: rockfall(),
  c4_tripod_hoist: tripodHoist(),
  c4_ore_bin: oreBin(),
  c4_tarp_pile: tarpPile(),
  c4_stalagmites: stalagmites(ROCK, false),
  c4_stalagmites_wide: stalagmites(ROCK, true),
  c4_stalagmites_blue: stalagmites(BLUE.slice(0, 4), false),
  c4_mushroom_barrow: mushroomBarrow(),
  c4_banner_rubble: bannerRubble(),
  c4_boat_hull: boatHull(),
  c4_stone_head: stoneHead(),
  c4_fish_bones: fishBones(),
};

export const C4_FOOTPRINTS = {
  c4_rockfall: 3, c4_tripod_hoist: 2, c4_ore_bin: 2, c4_tarp_pile: 2, c4_stalagmites: 2, c4_stalagmites_wide: 3,
  c4_stalagmites_blue: 2, c4_mushroom_barrow: 2, c4_banner_rubble: 2, c4_boat_hull: 3, c4_stone_head: 2, c4_fish_bones: 2,
};
