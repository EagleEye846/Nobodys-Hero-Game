// The bolder life pass on chapters 1 to 3 (23 November 2026, draft): bigger pieces that read
// from across a room, each fitted to its place. In the Ruins: a fallen column, a heap of fallen
// wall with ivy, roots heaving up the slabs, the stand kept ready for the Hero, pale glowcaps.
// On the Long Stair and Mount Vigil: a fallen pine (green, and under snow), foxgloves, a
// climbers' tent half under a drift, a boulder capped with snow and icicles. In the Pinefall
// and the Hushwood: a great drift of red leaves, an old scarlet tree, toadstools. In Hollin: a
// basket of apples dropped and left, a chair tipped over. In the Old Drains: a heap of old
// clay pipes, pale cave ferns. In the Dead City: a fig grown up through the paving, a great
// cracked urn spilling ivy. Drawn like ruinsLife.js (a tiny painter, 16 pixels to a tile,
// standing on the bottom edge and centred over the footprint). Every id starts `c13_`.

const colors = new Map();
const palette = {};
function char(hex) {
  if (!colors.has(hex)) {
    const c = String.fromCharCode(0x5000 + colors.size);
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

const OUT = '#100c1c';
// The Ruins' and the Dead City's stone (as ruinsLife.js), their ivy and moss.
const STONE = ['#1c1830', '#2c2644', '#463e66', '#6a608e', '#8a80ae'];
const IVY = ['#1e3a24', '#2f5a34', '#4a8444', '#78b060'];
const WOOD = ['#2a1c10', '#4a3018', '#7a5630', '#a77a48'];
const IRON = ['#22202c', '#46445a', '#74728c', '#a09eb6', '#d8d6e8'];
const CLOTH = ['#3a1424', '#5e2438', '#86384e', '#a8506a'];
const GLOW = ['#2a4a6a', '#5a92c0', '#9ad0f0', '#e0f6ff'];
// The Long Stair's grass and pines, and the snow on Mount Vigil (as vigilLife.js).
const BARK = ['#2a1c14', '#4a3222', '#6e4c32', '#8e6a48'];
const NEEDLE = ['#5a3e1e', '#8a5e2a', '#b0843a'];
const MOSS = ['#2a4a22', '#3e6a30', '#5e8e40', '#86b25a'];
const SNOW = ['#ffffff', '#eef3fa', '#d3e0ee', '#aebfd8', '#8499bb'];
const ROCK = ['#232834', '#363d4e', '#4f586c', '#6b7589', '#8a94a6'];
const ICE = ['#6fa8d8', '#9bcbee', '#cbe8fa', '#eaf8ff'];
const CANVAS = ['#6a5a3a', '#8a7a5a', '#b4a27a', '#d2c298'];
const FOX = ['#4a2a5e', '#7a4a9a', '#a874c4', '#e0c0ee'];
// The Pinefall's red wood (as r3pLife.js and hushLife.js).
const RED = ['#4a0e18', '#6a1c24', '#a82838', '#c8402e', '#e0702a', '#e8a03a'];
const RBARK = ['#1e0f14', '#3a1e22', '#5a3236', '#7a4a48'];
const CAP = ['#8a1c22', '#c8302a', '#e85a48'];
const CREAM = ['#b8a888', '#e8dcc0', '#f8f0dc'];
// Hollin, the Drains, the Dead City.
// Windfalls gone brown and wrinkled: fifty years on, only the tree out back still drops them.
const APPLE = ['#3a1a14', '#6a2a1c', '#8a4a2a', '#4a4a1e', '#6a6a2a'];
const WICKER = ['#5a3a1a', '#8a6230', '#b8904c'];
const CLAY = ['#4a2418', '#7a3e28', '#a8603a', '#c8845a'];
const SILT = ['#2a2a22', '#4a4a3a', '#6a6a52'];
const FERN = ['#2a4a3a', '#4a7a5a', '#7aa880', '#b0d8b0'];
const FIG = ['#3a3a36', '#5e5c56', '#8a8780', '#b0ada4'];
const FIGLEAF = ['#183a1e', '#285a2c', '#3e7e3a', '#64a450'];

// A creeping strand of ivy along a line, leaves every few pixels.
function ivy(g, pts, seed = 0) {
  for (let i = 0; i + 1 < pts.length; i++) g.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], IVY[1]);
  let n = seed;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let s = 0; s < steps; s += 3) {
      const x = ax + ((bx - ax) * s) / steps;
      const y = ay + ((by - ay) * s) / steps;
      const side = roll(n++) > 0.5 ? 1 : -1;
      g.set(x, y + side, IVY[2]);
      g.set(x + 1, y + side, IVY[roll(n++) > 0.6 ? 3 : 2]);
    }
  }
}

// --- The Ruins ---

// A column lying where it fell, broken in two; its capital at one end, ivy over the top.
function columnDown() {
  const g = new Grid(48, 22);
  // The capital, a block on its side.
  g.box(0, 5, 7, 15, [STONE[1], STONE[2], STONE[3]]);
  g.rect(1, 6, 1, 13, STONE[3]);
  // The first length of the shaft.
  g.rect(7, 8, 17, 10, STONE[2]);
  g.rect(7, 8, 17, 1, STONE[3]);
  g.rect(7, 9, 17, 1, STONE[4]);
  g.rect(7, 16, 17, 2, STONE[1]);
  for (const y of [11, 14]) g.rect(8, y, 15, 1, STONE[1]);
  // Its broken end, jagged.
  for (let y = 8; y <= 17; y++) g.rect(24, y, Math.round(roll(y) * 3), 1, STONE[2]);
  // The second length, rolled a little away and lower.
  g.rect(29, 10, 16, 9, STONE[2]);
  g.rect(29, 10, 16, 1, STONE[4]);
  g.rect(29, 17, 16, 2, STONE[1]);
  for (const y of [12, 15]) g.rect(30, y, 14, 1, STONE[1]);
  for (let y = 10; y <= 18; y++) g.rect(27 + Math.round(roll(y + 9) * 2), y, 2, 1, STONE[2]);
  // Its far end, the round of the shaft.
  g.oval(45, 14, 2, 4, STONE[3]);
  g.oval(45, 14, 1, 2, STONE[2]);
  // Chips of stone between the two.
  g.dots([[25, 19], [27, 20], [26, 18], [24, 20]], STONE[3]);
  g.outline(OUT);
  // Ivy, coming over from the wall side and running along the top.
  ivy(g, [[2, 4], [6, 7], [13, 7], [18, 9], [22, 8]], 3);
  ivy(g, [[31, 9], [37, 10], [41, 9]], 11);
  ivy(g, [[13, 8], [12, 13], [14, 17]], 21);
  // A fern at its foot.
  for (const [dx, dy] of [[-3, -4], [-1, -5], [1, -5], [3, -4], [-4, -2], [4, -2]]) g.line(26, 20, 26 + dx, 20 + dy, IVY[2]);
  return g.rows();
}

// A heap of blocks fallen out of a wall, ivy pouring down it and a fern at the side.
function rubbleIvy() {
  const g = new Grid(32, 26);
  const B = [STONE[1], STONE[2], STONE[3]];
  g.box(1, 16, 11, 9, B);
  g.box(11, 14, 12, 11, B);
  g.box(22, 18, 9, 7, B);
  g.box(6, 8, 11, 8, B);
  g.box(16, 6, 8, 8, [STONE[1], STONE[2], STONE[4]]);
  // Mortar lines and cracks.
  g.line(4, 19, 9, 19, STONE[1]);
  g.line(14, 18, 20, 18, STONE[1]);
  g.line(9, 11, 13, 12, STONE[1]);
  g.line(18, 9, 20, 12, STONE[1]);
  g.dots([[2, 25], [30, 25], [25, 17], [5, 15]], STONE[3]);
  g.outline(OUT);
  ivy(g, [[17, 5], [14, 8], [11, 13], [12, 18], [10, 24]], 5);
  ivy(g, [[22, 6], [24, 11], [26, 18], [27, 23]], 17);
  ivy(g, [[8, 8], [5, 12], [3, 17]], 29);
  // A fern out of the gap on the right.
  for (const [dx, dy] of [[-2, -6], [0, -7], [2, -6], [4, -4], [-4, -4]]) {
    g.line(28, 18, 28 + dx, 18 + dy, IVY[2]);
    g.set(28 + dx, 18 + dy, IVY[3]);
  }
  return g.rows();
}

// The roots of something outside, come in under the floor: two slabs heaved up, roots
// snaking between them, and a sapling reaching for the light.
function rootsUp() {
  const g = new Grid(32, 30);
  // The slabs, tipped up toward each other.
  g.poly([[1, 29], [3, 22], [14, 19], [13, 28]], STONE[2]);
  g.line(3, 22, 14, 19, STONE[4]);
  g.line(1, 29, 13, 28, STONE[1]);
  g.poly([[18, 27], [18, 19], [29, 21], [31, 29]], STONE[2]);
  g.line(18, 19, 29, 21, STONE[4]);
  g.line(18, 27, 31, 29, STONE[1]);
  g.line(6, 24, 9, 26, STONE[1]);
  g.line(24, 22, 26, 26, STONE[1]);
  // The roots, thick where they come up out of the dark between.
  g.thick(15, 29, 16, 22, 4, WOOD[1]);
  g.thick(15, 26, 9, 29, 2, WOOD[1]);
  g.thick(17, 26, 25, 29, 2, WOOD[1]);
  g.line(14, 25, 14, 29, WOOD[2]);
  g.line(10, 28, 14, 26, WOOD[2]);
  g.line(19, 27, 24, 28, WOOD[2]);
  g.set(16, 23, WOOD[3]);
  g.outline(OUT);
  // The sapling.
  g.line(16, 21, 16, 6, WOOD[2]);
  g.line(16, 13, 21, 9, WOOD[2]);
  g.line(16, 11, 12, 7, WOOD[2]);
  for (const [x, y] of [[16, 5], [21, 8], [12, 6], [19, 13], [13, 15], [18, 4], [14, 9], [22, 10]]) {
    g.oval(x, y, 2, 1, IVY[2]);
    g.set(x - 1, y - 1, IVY[3]);
  }
  return g.rows();
}

// A stand made ready for the Hero: a helm on a post, kept polished, and a cloak folded over
// the crossbar, gone grey with dust.
function heroStand() {
  const g = new Grid(18, 38);
  // Feet and post.
  g.rect(3, 35, 12, 2, WOOD[1]);
  g.rect(3, 35, 12, 1, WOOD[2]);
  g.rect(8, 10, 2, 26, WOOD[2]);
  g.rect(8, 10, 1, 26, WOOD[3]);
  // The crossbar.
  g.rect(2, 14, 14, 2, WOOD[2]);
  g.rect(2, 14, 14, 1, WOOD[3]);
  // The cloak, folded over the bar and hanging down both sides.
  g.poly([[1, 15], [16, 15], [15, 30], [12, 28], [9, 31], [6, 28], [2, 30]], CLOTH[1]);
  g.rect(1, 15, 16, 2, CLOTH[2]);
  g.line(5, 17, 4, 28, CLOTH[0]);
  g.line(13, 17, 13, 28, CLOTH[0]);
  g.line(9, 17, 9, 29, CLOTH[2]);
  // Dust along its folds.
  g.dots([[3, 16], [7, 15], [11, 16], [15, 16], [6, 18], [12, 19]], CLOTH[3]);
  // The helm, polished: a bright line where it's been rubbed.
  g.oval(9, 6, 5, 5, IRON[2]);
  g.rect(4, 7, 11, 4, IRON[2]);
  g.rect(5, 8, 9, 1, IRON[0]);
  g.rect(9, 8, 1, 3, IRON[0]);
  g.line(6, 3, 10, 2, IRON[4]);
  g.line(5, 5, 6, 3, IRON[3]);
  g.rect(4, 11, 11, 1, IRON[1]);
  // A crest of horsehair, long since gone to a stub.
  g.rect(8, 0, 3, 2, CLOTH[2]);
  g.outline(OUT);
  return g.rows();
}

// Pale glowcaps in a crack in the floor.
function glowcaps() {
  const g = new Grid(16, 14);
  for (const [x, y, r, h] of [[4, 8, 3, 5], [10, 6, 3, 7], [13, 10, 2, 3], [7, 11, 2, 2]]) {
    g.rect(x, y, 1, h, GLOW[3]);
    g.oval(x, y, r, 1, GLOW[1]);
    g.rect(x - r + 1, y - 1, r * 2 - 1, 1, GLOW[2]);
    g.set(x - 1, y - 1, GLOW[3]);
  }
  g.line(1, 13, 15, 13, STONE[0]);
  g.outline(OUT);
  return g.rows();
}

// Ivy leaves blown in across the floor and a soft bed of moss in the crack of the slabs.
function ivyFloor() {
  const g = new Grid(32, 12);
  g.oval(12, 7, 9, 3, IVY[0]);
  g.oval(13, 6, 7, 2, IVY[1]);
  for (let i = 0; i < 14; i++) {
    const x = 2 + Math.floor(roll(i * 3) * 28);
    const y = 2 + Math.floor(roll(i * 3 + 1) * 9);
    g.set(x, y, IVY[2]);
    g.set(x + 1, y, roll(i) > 0.5 ? IVY[3] : IVY[2]);
  }
  g.dots([[10, 5], [14, 6], [17, 7], [8, 7]], IVY[2]);
  return g.rows();
}

// --- The Long Stair and Mount Vigil ---

// A pine come down across the slope, its root plate stood up at one end, needles gone brown.
function fallenPine(snowy) {
  const g = new Grid(48, 28);
  // The root plate, a ragged disc of earth and roots.
  g.oval(6, 15, 6, 11, BARK[0]);
  g.oval(6, 15, 5, 9, '#3a2a1e');
  for (const [x, y] of [[2, 6], [10, 5], [1, 13], [12, 12], [3, 23], [10, 24], [6, 4]]) g.line(6, 15, x, y, BARK[1]);
  g.dots([[4, 10], [8, 18], [5, 20], [9, 11]], ROCK[3]);
  // The trunk, getting narrower toward the top.
  g.poly([[10, 12], [46, 16], [46, 20], [10, 22]], BARK[2]);
  g.line(10, 12, 46, 16, BARK[3]);
  g.line(10, 21, 46, 19, BARK[1]);
  for (let x = 14; x < 44; x += 5) g.line(x, 15 + Math.round(roll(x) * 2), x + 3, 15 + Math.round(roll(x) * 2), BARK[1]);
  // Broken boughs, with the needles gone brown.
  for (const [x, dx, dy] of [[22, -3, -8], [30, 2, -7], [37, -2, -6], [42, 3, 6], [27, 3, 6]]) {
    g.line(x, 16, x + dx, 16 + dy, BARK[1]);
    for (let i = 1; i <= 3; i++) g.rect(x + Math.round((dx * i) / 3) - 1, 16 + Math.round((dy * i) / 3), 3, 1, NEEDLE[i % 3]);
  }
  g.outline(OUT);
  if (snowy) {
    // Snow along the top of the trunk and on the root plate.
    for (let x = 11; x <= 45; x++) {
      const top = Math.round(12 + ((x - 10) * 4) / 36);
      g.rect(x, top - 2, 1, 2 + (roll(x) > 0.7 ? 1 : 0), x % 7 === 0 ? SNOW[1] : SNOW[0]);
      g.set(x, top - 3, OUT);
    }
    g.oval(6, 5, 4, 2, SNOW[0]);
    g.rect(3, 6, 7, 1, SNOW[2]);
    g.dots([[13, 23], [20, 23], [33, 22]], SNOW[2]);
  } else {
    // Moss along the trunk, and grass up round it.
    for (let x = 12; x < 44; x += 3) g.rect(x, 13 + Math.round(((x - 10) * 4) / 36), 2, 1, MOSS[roll(x) > 0.5 ? 2 : 3]);
    for (let x = 0; x < 48; x += 3) { g.line(x, 27, x + 1, 24 + Math.round(roll(x) * 2), MOSS[2]); g.set(x + 1, 24, MOSS[3]); }
  }
  return g.rows();
}

// Foxgloves: tall spikes of purple bells over broad leaves.
function foxgloves() {
  const g = new Grid(16, 28);
  for (const [x, top] of [[5, 3], [10, 8], [13, 14]]) {
    g.line(x, top, x, 26, MOSS[1]);
    for (let y = top; y < top + 12 && y < 22; y += 2) {
      g.set(x - 1, y, FOX[1]);
      g.set(x + 1, y + 1, FOX[2]);
      g.set(x - 1, y + 1, FOX[2]);
      g.set(x + 1, y, FOX[3]);
    }
    g.set(x, top - 1, MOSS[2]);
  }
  g.oval(8, 25, 6, 2, MOSS[1]);
  g.dots([[3, 24], [6, 23], [11, 24], [14, 25]], MOSS[3]);
  g.outline(OUT);
  return g.rows();
}

// A climbers' tent half under a drift, its pole still up with a strip of cloth knotted to it.
function buriedTent() {
  const g = new Grid(32, 30);
  // The tent, an A of canvas with the door flap open on the dark.
  g.poly([[3, 28], [14, 10], [26, 28]], CANVAS[2]);
  g.poly([[14, 10], [26, 28], [20, 28]], CANVAS[1]);
  g.line(14, 10, 3, 28, CANVAS[3]);
  g.poly([[9, 28], [14, 18], [17, 28]], '#2a2430');
  g.line(14, 18, 18, 28, CANVAS[0]);
  // The ridge pole sticking out above, with a red rag knotted on.
  g.rect(14, 2, 1, 9, WOOD[2]);
  g.rect(15, 3, 4, 2, '#c8423a');
  g.rect(18, 4, 2, 1, '#a8302a');
  g.outline(OUT);
  // The drift, over its back and one side.
  g.poly([[13, 30], [18, 18], [24, 16], [31, 22], [31, 30]], SNOW[1]);
  g.line(18, 18, 24, 16, SNOW[0]);
  g.line(24, 16, 31, 22, SNOW[0]);
  g.poly([[0, 30], [1, 26], [6, 27], [8, 30]], SNOW[1]);
  g.dots([[22, 24], [27, 26], [19, 27]], SNOW[3]);
  g.set(14, 1, OUT);
  return g.rows();
}

// A boulder the size of a cart, capped with snow, icicles off the lip on its sunny side.
function snowBoulder() {
  const g = new Grid(32, 28);
  g.oval(16, 17, 14, 10, ROCK[2]);
  g.rect(2, 22, 29, 5, ROCK[2]);
  g.oval(13, 15, 9, 6, ROCK[3]);
  g.line(8, 20, 14, 24, ROCK[1]);
  g.line(22, 14, 26, 22, ROCK[1]);
  g.rect(2, 26, 29, 1, ROCK[1]);
  g.dots([[6, 18], [20, 19], [25, 25]], ROCK[4]);
  g.outline(OUT);
  // The snow cap.
  g.oval(15, 9, 12, 4, SNOW[0]);
  g.rect(4, 10, 23, 2, SNOW[1]);
  for (let x = 4; x <= 27; x++) g.rect(x, 12, 1, roll(x) > 0.6 ? 2 : 1, SNOW[2]);
  // Icicles.
  for (const [x, l] of [[18, 5], [20, 7], [22, 4], [24, 6], [26, 3]]) {
    g.rect(x, 13, 1, l, ICE[1]);
    g.set(x, 13, ICE[3]);
  }
  // Snow drifted against its foot.
  g.poly([[0, 28], [3, 23], [9, 25], [12, 28]], SNOW[1]);
  return g.rows();
}

// --- The Pinefall and the Hushwood ---

// A great drift of fallen leaves, scarlet and orange and rust.
function leafDrift(seed) {
  const g = new Grid(48, 16);
  // A low, lumpy mound: its top edge goes up and down, its near side in shadow.
  for (let x = 1; x < 47; x++) {
    const d = Math.abs(x - 24) / 23;
    const top = Math.round(14 - 9 * Math.sqrt(Math.max(0, 1 - d * d)) + roll(seed + x) * 2.2);
    for (let y = top; y <= 14; y++) g.set(x, y, y > 11 ? RED[1] : RED[2]);
    g.set(x, top, RED[3]);
  }
  // Single leaves, each a little blade with a darker vein, in every colour the wood turns.
  for (let i = 0; i < 46; i++) {
    const x = 3 + roll(seed + i * 2) * 42;
    const d = Math.abs(x - 24) / 23;
    const top = 14 - 9 * Math.sqrt(Math.max(0, 1 - d * d));
    const y = top + 1 + roll(seed + i * 2 + 1) * (14 - top - 1);
    const c = RED[2 + Math.floor(roll(seed + i * 5) * 4)];
    g.set(x, y, c);
    g.set(x + 1, y, c);
    g.set(x + (roll(seed + i) > 0.5 ? 1 : 0), y - 1, c);
    if (roll(seed + i * 7) > 0.6) g.set(x + 2, y + 1, RED[0]);
  }
  for (let i = 0; i < 20; i++) g.set(3 + roll(seed + i * 9) * 42, 10 + roll(seed + i * 9 + 4) * 4, RED[0]);
  g.outline('#2a0a10');
  // A few loose ones blown off the edges.
  g.dots([[0, 15], [47, 14], [3, 6], [44, 7]], RED[3]);
  g.dots([[1, 15], [45, 15]], RED[4]);
  return g.rows();
}

// An old tree of the scarlet wood, far older than its neighbours: a thick trunk with
// roots flaring into the ground, and a canopy like a fire standing still.
function scarletTree() {
  const g = new Grid(44, 64);
  // Roots and trunk.
  g.poly([[13, 63], [17, 56], [18, 30], [26, 30], [27, 56], [31, 63]], RBARK[1]);
  g.poly([[8, 63], [15, 58], [17, 63]], RBARK[1]);
  g.poly([[29, 63], [30, 57], [37, 63]], RBARK[1]);
  g.line(18, 30, 17, 58, RBARK[2]);
  g.line(19, 32, 19, 56, RBARK[3]);
  g.line(24, 36, 25, 54, RBARK[0]);
  g.line(21, 44, 22, 52, RBARK[0]);
  g.oval(22, 47, 1, 2, RBARK[0]);
  // Boughs.
  g.thick(20, 32, 10, 22, 3, RBARK[1]);
  g.thick(24, 32, 34, 20, 3, RBARK[1]);
  g.outline(OUT);
  // The canopy, clump on clump, darkest underneath.
  const clumps = [[11, 20, 10, 8], [33, 19, 10, 8], [22, 13, 13, 10], [14, 9, 8, 6], [30, 8, 8, 6], [22, 26, 10, 5]];
  for (const [x, y, rx, ry] of clumps) g.oval(x, y, rx, ry, RED[1]);
  for (const [x, y, rx, ry] of clumps) g.oval(x - 1, y - 1, rx - 2, ry - 2, RED[2]);
  for (const [x, y, rx, ry] of clumps) g.oval(x - 3, y - 3, Math.max(2, rx - 6), Math.max(1, ry - 5), RED[3]);
  for (let i = 0; i < 40; i++) {
    const [x, y, rx, ry] = clumps[i % clumps.length];
    g.set(x - rx + roll(i * 3) * rx * 1.6, y - ry + roll(i * 3 + 1) * ry * 1.2, RED[4 + (i % 2)]);
  }
  // Leaves fallen round its foot.
  for (let i = 0; i < 18; i++) g.set(4 + roll(i * 11) * 36, 60 + roll(i * 13) * 4, RED[2 + (i % 3)]);
  const top = new Grid(44, 64);
  // Outline the canopy against the sky without closing the trunk's gaps.
  for (let y = 0; y < 64; y++) for (let x = 0; x < 44; x++) top.cells[y][x] = g.cells[y][x];
  top.outline(OUT);
  return top.rows();
}

// A clump of tall toadstools, red with white spots.
function toadstools() {
  const g = new Grid(16, 18);
  for (const [x, y, r, h] of [[5, 6, 4, 10], [11, 9, 3, 7], [13, 14, 2, 3]]) {
    g.rect(x - 1, y, 2, h, CREAM[1]);
    g.set(x - 1, y + 1, CREAM[0]);
    g.oval(x, y, r, Math.max(1, r - 2), CAP[1]);
    g.rect(x - r + 1, y - Math.max(1, r - 2), r * 2 - 1, 1, CAP[2]);
    g.rect(x - r, y + 1, r * 2 + 1, 1, CAP[0]);
    g.dots([[x - 2, y - 1], [x + 1, y], [x + 2, y - 2]], CREAM[2]);
  }
  g.line(1, 17, 15, 17, RED[1]);
  g.outline(OUT);
  return g.rows();
}

// --- Hollin ---

// A basket dropped on its side, the apples rolled out across the cobbles. Nobody came back for them.
function applesSpilt() {
  const g = new Grid(32, 14);
  // The basket.
  g.oval(7, 7, 6, 5, WICKER[1]);
  g.oval(9, 7, 3, 3, '#2a1c10');
  for (let y = 3; y < 12; y += 2) g.line(2, y, 12, y, WICKER[2]);
  g.line(3, 3, 3, 11, WICKER[0]);
  g.line(2, 1, 12, 1, WICKER[0]);
  g.outline(OUT);
  // The apples, one or two going brown.
  for (const [x, y, c] of [[12, 9, 1], [15, 10, 2], [18, 8, 1], [22, 11, 4], [27, 9, 1], [20, 12, 0], [14, 7, 2]]) {
    g.oval(x, y, 1, 1, APPLE[c]);
    g.set(x - 1, y - 1, c === 4 ? APPLE[3] : APPLE[2]);
    g.set(x, y - 2, '#3a2a1a');
  }
  return g.rows();
}

// A chair tipped over backwards on the cobbles.
function chairTipped() {
  const g = new Grid(20, 14);
  // The seat, seen edge on, and the back lying flat.
  g.rect(2, 7, 10, 2, WOOD[2]);
  g.rect(2, 7, 10, 1, WOOD[3]);
  g.rect(12, 9, 7, 3, WOOD[1]);
  g.rect(12, 9, 7, 1, WOOD[2]);
  g.line(13, 10, 18, 10, WOOD[0]);
  // The legs, sticking up in the air.
  g.rect(3, 1, 2, 6, WOOD[2]);
  g.rect(9, 2, 2, 5, WOOD[2]);
  g.line(4, 4, 10, 4, WOOD[1]);
  g.rect(3, 9, 2, 3, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}

// --- The Old Drains ---

// Old clay pipes, stacked and forgotten, silted up and furred with moss.
function pipeHeap() {
  const g = new Grid(32, 22);
  const pipe = (x, y, r) => {
    g.oval(x, y, r, r, CLAY[2]);
    g.oval(x - 1, y - 1, r - 1, r - 1, CLAY[3]);
    g.oval(x, y, r - 2, r - 2, CLAY[0]);
    g.set(x + 1, y + 1, SILT[1]);
  };
  for (const [x, y] of [[6, 16], [15, 16], [24, 16], [10, 9], [19, 9]]) pipe(x, y, 5);
  g.rect(0, 20, 32, 2, SILT[1]);
  g.rect(2, 19, 4, 1, SILT[2]);
  g.outline(OUT);
  g.dots([[8, 4], [12, 4], [18, 4], [21, 5], [4, 11], [27, 11]], IVY[2]);
  g.dots([[9, 4], [19, 4], [5, 11]], IVY[3]);
  return g.rows();
}

// Pale ferns growing where the drip comes down.
function caveFerns() {
  const g = new Grid(16, 16);
  for (const [dx, dy] of [[-6, -6], [-3, -10], [0, -12], [3, -10], [6, -7], [-7, -2], [7, -2]]) {
    g.line(8, 15, 8 + dx, 15 + dy, FERN[1]);
    for (let i = 1; i < 4; i++) g.set(8 + Math.round((dx * i) / 4) + (dx > 0 ? 1 : -1), 15 + Math.round((dy * i) / 4), FERN[2]);
    g.set(8 + dx, 15 + dy, FERN[3]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- The Dead City ---

// A fig tree grown up out of the paving: its roots have lifted the slabs, its leaves are broad.
function figTree() {
  const g = new Grid(40, 56);
  // Lifted slabs.
  g.poly([[1, 55], [3, 49], [13, 48], [12, 55]], STONE[2]);
  g.line(3, 49, 13, 48, STONE[4]);
  g.poly([[26, 55], [27, 47], [38, 50], [39, 55]], STONE[2]);
  g.line(27, 47, 38, 50, STONE[4]);
  // Roots like grey rope over the stones.
  g.thick(18, 54, 8, 50, 2, FIG[1]);
  g.thick(21, 54, 33, 49, 2, FIG[1]);
  g.thick(19, 55, 19, 44, 5, FIG[2]);
  // The trunk, twisting.
  g.thick(19, 44, 17, 30, 4, FIG[2]);
  g.thick(17, 30, 21, 20, 3, FIG[2]);
  g.line(17, 44, 16, 31, FIG[3]);
  g.line(21, 40, 20, 33, FIG[1]);
  g.thick(19, 26, 9, 18, 2, FIG[1]);
  g.thick(20, 24, 31, 16, 2, FIG[1]);
  g.outline(OUT);
  // Broad leaves in clusters.
  const leaf = (x, y, flip) => {
    g.oval(x, y, 3, 2, FIGLEAF[2]);
    g.set(x + (flip ? -3 : 3), y - 1, FIGLEAF[2]);
    g.line(x - 2, y, x + 2, y, FIGLEAF[1]);
    g.set(x - 1, y - 1, FIGLEAF[3]);
  };
  const spots = [[9, 16], [5, 20], [13, 12], [20, 8], [27, 11], [33, 15], [30, 20], [17, 15], [24, 17], [11, 23], [36, 21], [22, 4], [15, 6], [28, 5]];
  for (const [x, y] of spots) g.oval(x, y + 1, 4, 3, FIGLEAF[0]);
  spots.forEach(([x, y], i) => leaf(x, y, i % 2));
  // A few figs.
  g.dots([[12, 18], [25, 13], [31, 18], [18, 10]], '#5a2a4a');
  g.dots([[13, 18], [26, 13]], '#8a4a7a');
  return g.rows();
}

// A great urn, cracked down one side, ivy pouring out over the rim and down to the floor.
function urnIvy() {
  const g = new Grid(20, 30);
  g.poly([[6, 6], [14, 6], [13, 9], [17, 15], [17, 22], [14, 27], [6, 27], [3, 22], [3, 15], [7, 9]], STONE[2]);
  g.rect(5, 4, 10, 2, STONE[3]);
  g.rect(6, 27, 8, 2, STONE[1]);
  g.line(4, 15, 4, 22, STONE[3]);
  g.line(16, 16, 16, 22, STONE[1]);
  g.line(5, 14, 15, 14, STONE[1]);
  // The crack.
  g.line(12, 9, 10, 15, OUT);
  g.line(10, 15, 12, 20, OUT);
  g.line(12, 20, 11, 25, OUT);
  g.outline(OUT);
  ivy(g, [[7, 4], [4, 8], [2, 13], [2, 20], [1, 28]], 2);
  ivy(g, [[13, 4], [16, 7], [18, 12], [18, 19]], 9);
  ivy(g, [[10, 4], [10, 2], [12, 0]], 14);
  return g.rows();
}

export const C13_PALETTE_EXTRA = palette;

export const C13_PROP_SPRITES = {
  c13_column_down: columnDown(),
  c13_rubble_ivy: rubbleIvy(),
  c13_roots_up: rootsUp(),
  c13_hero_stand: heroStand(),
  c13_glowcaps: glowcaps(),
  c13_ivy_floor: ivyFloor(),
  c13_fallen_pine: fallenPine(false),
  c13_fallen_pine_snow: fallenPine(true),
  c13_foxgloves: foxgloves(),
  c13_buried_tent: buriedTent(),
  c13_snow_boulder: snowBoulder(),
  c13_leaf_drift: leafDrift(3),
  c13_leaf_drift_b: leafDrift(40),
  c13_scarlet_tree: scarletTree(),
  c13_toadstools: toadstools(),
  c13_apples: applesSpilt(),
  c13_chair_tipped: chairTipped(),
  c13_pipe_heap: pipeHeap(),
  c13_cave_ferns: caveFerns(),
  c13_fig_tree: figTree(),
  c13_urn_ivy: urnIvy(),
};

export const C13_FOOTPRINTS = {
  c13_column_down: 3, c13_rubble_ivy: 2, c13_roots_up: 2, c13_ivy_floor: 2, c13_fallen_pine: 3,
  c13_fallen_pine_snow: 3, c13_buried_tent: 2, c13_snow_boulder: 2, c13_leaf_drift: 3, c13_leaf_drift_b: 3,
  c13_scarlet_tree: 2, c13_apples: 2, c13_chair_tipped: 1, c13_pipe_heap: 2, c13_fig_tree: 2,
};
