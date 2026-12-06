// The bolder life pass on chapter 5 (27 November 2026, draft): bigger pieces for the storm coast,
// each fitted to its place. Driftwood thrown up the shore, the ribs of something very large, heaped
// nets, crab pots, an old anchor, a boat left upside down, a sea stack, a cushion of sea pinks.
// Drawn like ch4Life.js (a tiny painter, 16 pixels to a tile, standing on the bottom edge and
// centred over the footprint). Every id starts `c5_`.

const colors = new Map();
const palette = {};
function char(hex) {
  if (!colors.has(hex)) {
    const c = String.fromCharCode(0xa800 + colors.size);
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

const OUT = '#0c1418';
// The storm coast: wet grey stone, bleached wood, tarred planks, rust, rope, weed (as shoreLife.js and lanesLife.js).
const ROCK = ['#1c262c', '#323e44', '#4e5c62', '#6e7e84', '#94a4a8'];
const DRIFT = ['#3a3a34', '#6a665a', '#9a9482', '#c8c2ac', '#e6e0cc'];
const TAR = ['#14181a', '#262e30', '#3c484a', '#566466'];
const RUST = ['#3a2218', '#6a3a22', '#94562e', '#b87a42'];
const ROPE = ['#4a4430', '#7a7050', '#a89c70'];
const WEED = ['#1a2e22', '#2c4e34', '#46763e', '#6ea052'];
const GREY = ['#323a38', '#566260', '#7e8c88', '#a4b4ae'];
const CORK = ['#7a5a2e', '#b08a48', '#d8b468'];
const GLASS = ['#1e5a4e', '#38a08a', '#8adcc4'];
const PINK = ['#8a3a5a', '#d06a92', '#f0a8c0'];
const BAR = ['#8a8a78', '#c4c4b0'];

// A great bleached driftwood trunk thrown up above the tideline, its roots in the air, barnacles on the near end.
function driftwood() {
  const g = new Grid(48, 22);
  g.thick(10, 17, 44, 15, 6, DRIFT[1]);
  g.thick(10, 15, 43, 13, 2, DRIFT[3]);
  g.line(12, 18, 44, 18, DRIFT[0]);
  // The root plate, a fan of broken roots.
  for (const [dx, dy] of [[-8, -9], [-5, -13], [-1, -14], [3, -11], [-9, -3], [5, -5]]) {
    g.thick(9, 16, 9 + dx, 16 + dy, 2, DRIFT[1]);
    g.line(9, 15, 9 + dx, 15 + dy, DRIFT[3]);
  }
  g.oval(9, 16, 4, 4, DRIFT[2]);
  g.dots([[8, 15], [10, 14]], DRIFT[4]);
  // Grain and a snapped limb.
  for (const x of [18, 24, 31, 37]) g.line(x, 14, x + 2, 18, DRIFT[0]);
  g.thick(26, 13, 29, 6, 2, DRIFT[1]);
  g.line(26, 12, 28, 6, DRIFT[3]);
  g.rect(0, 20, 48, 2, ROCK[1]);
  g.rect(14, 20, 10, 1, ROCK[2]);
  g.outline(OUT);
  g.dots([[40, 15], [42, 14], [41, 17], [38, 16]], BAR[1]);
  g.dots([[16, 20], [17, 21], [33, 21]], WEED[2]);
  return g.rows();
}

// The ribs of something very large, arching out of the ground, bleached and cracked.
function whaleRibs() {
  const g = new Grid(48, 44);
  g.rect(0, 40, 48, 4, ROCK[1]);
  g.rect(2, 40, 44, 1, ROCK[2]);
  const rib = (x0, x1, top, w) => {
    const mid = (x0 + x1) / 2;
    let px = x0, py = 41;
    for (let t = 1; t <= 24; t++) {
      const a = (t / 24) * Math.PI;
      const x = mid + (x0 - mid) * Math.cos(a);
      const y = 41 - Math.sin(a) * (41 - top);
      g.thick(Math.round(px), Math.round(py), Math.round(x), Math.round(y), w, DRIFT[2]);
      px = x; py = y;
    }
  };
  rib(3, 17, 10, 3);
  rib(14, 30, 3, 3);
  rib(28, 44, 12, 3);
  g.dots([[4, 30], [4, 24], [7, 17], [11, 12], [16, 6], [20, 4], [26, 5], [31, 9], [37, 14], [42, 22], [43, 30]], DRIFT[4]);
  g.dots([[15, 20], [30, 22], [22, 3]], DRIFT[0]);
  g.outline(OUT);
  g.dots([[5, 41], [6, 42], [16, 41], [29, 42], [43, 41]], WEED[2]);
  g.dots([[17, 41], [30, 41]], WEED[3]);
  return g.rows();
}

// Netting heaped where it was dragged up and forgotten, cork floats and one green glass ball caught in it.
function netHeap() {
  const g = new Grid(32, 20);
  g.poly([[1, 19], [3, 11], [10, 6], [20, 5], [28, 9], [31, 19]], GREY[1]);
  g.poly([[1, 19], [3, 14], [14, 13], [18, 19]], GREY[0]);
  for (let i = 0; i < 6; i++) {
    g.line(3 + i * 5, 17, 8 + i * 4, 6, GREY[2]);
    g.line(2, 8 + i * 2, 30, 12 + i, GREY[0]);
  }
  g.line(3, 11, 10, 6, GREY[3]);
  g.line(10, 6, 20, 5, GREY[3]);
  g.rect(0, 18, 32, 2, GREY[0]);
  g.outline(OUT);
  for (const [x, y] of [[7, 9], [16, 7], [25, 11], [12, 15]]) {
    g.oval(x, y, 1, 1, CORK[1]);
    g.set(x - 1, y - 1, CORK[2]);
  }
  g.oval(21, 14, 2, 2, GLASS[1]);
  g.set(20, 13, GLASS[2]);
  g.outline(OUT);
  g.dots([[4, 19], [27, 19]], WEED[2]);
  return g.rows();
}

// Wicker crab pots, three stacked, roped, a float tied on.
function crabPots() {
  const g = new Grid(32, 26);
  const pot = (x, y) => {
    g.oval(x + 7, y + 7, 7, 5, ROPE[1]);
    g.oval(x + 7, y + 6, 6, 4, ROPE[2]);
    for (let i = -5; i <= 5; i += 3) g.line(x + 7 + i, y + 3, x + 7 + i, y + 11, ROPE[0]);
    g.line(x + 1, y + 7, x + 13, y + 7, ROPE[0]);
    g.oval(x + 7, y + 8, 2, 1, OUT);
  };
  pot(1, 12);
  pot(15, 13);
  pot(8, 3);
  g.rect(0, 23, 32, 2, ROCK[1]);
  g.outline(OUT);
  g.line(14, 22, 20, 24, ROPE[2]);
  g.oval(24, 22, 2, 2, RUST[3]);
  g.set(23, 21, '#e8a07a');
  g.outline(OUT);
  return g.rows();
}

// An old anchor, flukes in the ground and a length of chain trailing off it.
function anchor() {
  const g = new Grid(32, 36);
  g.rect(0, 33, 32, 3, ROCK[1]);
  g.rect(2, 33, 28, 1, ROCK[2]);
  g.thick(16, 5, 16, 31, 3, RUST[1]);
  g.line(15, 6, 15, 30, RUST[3]);
  g.rect(8, 9, 17, 3, RUST[1]);
  g.rect(8, 9, 17, 1, RUST[3]);
  g.oval(16, 4, 3, 3, RUST[1]);
  g.set(16, 4, OUT);
  g.thick(16, 31, 6, 25, 2, RUST[1]);
  g.thick(16, 31, 26, 25, 2, RUST[1]);
  g.poly([[3, 22], [9, 24], [7, 28], [4, 27]], RUST[2]);
  g.poly([[29, 22], [23, 24], [25, 28], [28, 27]], RUST[2]);
  g.outline(OUT);
  for (const [x, y] of [[20, 33], [23, 34], [26, 33], [29, 34]]) g.oval(x, y, 1, 1, RUST[2]);
  g.outline(OUT);
  g.dots([[14, 20], [17, 26], [10, 10]], WEED[2]);
  return g.rows();
}

// A tarred rowing boat left upside down on its gunwales, one oar laid across it.
function dinghy() {
  const g = new Grid(48, 22);
  g.poly([[1, 20], [4, 11], [14, 5], [26, 4], [38, 6], [45, 12], [47, 20]], TAR[2]);
  g.poly([[1, 20], [3, 14], [14, 11], [26, 10], [38, 11], [45, 14], [47, 20]], TAR[1]);
  g.line(4, 11, 14, 5, TAR[3]);
  g.line(14, 5, 26, 4, TAR[3]);
  g.line(26, 4, 38, 6, TAR[3]);
  for (const y of [8, 12, 16]) g.line(5 + (16 - y) / 2, y, 44 - (16 - y) / 2, y, TAR[0]);
  g.rect(0, 19, 48, 3, TAR[0]);
  g.thick(6, 9, 36, 3, 2, DRIFT[2]);
  g.line(6, 8, 35, 2, DRIFT[3]);
  g.rect(36, 0, 4, 4, DRIFT[2]);
  g.outline(OUT);
  g.dots([[7, 19], [8, 20], [38, 20], [41, 19]], WEED[2]);
  return g.rows();
}

// A sea stack: a grey spur of rock stood up from the shingle, weed around its foot, barnacles on the weather side.
function seaStack() {
  const g = new Grid(32, 44);
  g.poly([[3, 43], [6, 28], [8, 14], [13, 4], [20, 2], [24, 9], [26, 22], [30, 43]], ROCK[2]);
  g.poly([[3, 43], [6, 30], [10, 28], [12, 43]], ROCK[1]);
  g.poly([[20, 2], [24, 9], [26, 22], [30, 43], [22, 43], [21, 24]], ROCK[1]);
  g.line(8, 14, 13, 4, ROCK[4]);
  g.line(13, 4, 20, 2, ROCK[4]);
  g.line(10, 20, 11, 36, ROCK[3]);
  g.line(14, 10, 15, 34, ROCK[1]);
  g.line(17, 12, 18, 30, ROCK[3]);
  g.rect(1, 41, 30, 3, ROCK[0]);
  g.outline(OUT);
  g.dots([[9, 31], [11, 33], [8, 35], [13, 37], [10, 38]], BAR[1]);
  g.dots([[5, 40], [6, 42], [26, 40], [28, 42], [9, 43], [24, 43]], WEED[2]);
  g.dots([[4, 41], [27, 41]], WEED[3]);
  return g.rows();
}

// Sea pinks: a cushion of thrift in a crack, walked through.
function thrift() {
  const g = new Grid(16, 12);
  g.oval(8, 9, 6, 3, WEED[1]);
  g.oval(8, 8, 5, 2, WEED[2]);
  for (const [x, y] of [[4, 4], [8, 2], [12, 5], [6, 6], [10, 7], [3, 8]]) {
    g.line(x, y + 3, x, y + 1, WEED[2]);
    g.oval(x, y, 1, 1, PINK[1]);
    g.set(x, y - 1, PINK[2]);
  }
  g.outline(OUT);
  return g.rows();
}

export const C5_PALETTE_EXTRA = palette;

export const C5_PROP_SPRITES = {
  c5_driftwood: driftwood(),
  c5_whale_ribs: whaleRibs(),
  c5_net_heap: netHeap(),
  c5_crab_pots: crabPots(),
  c5_anchor: anchor(),
  c5_dinghy: dinghy(),
  c5_sea_stack: seaStack(),
  c5_thrift: thrift(),
};

export const C5_FOOTPRINTS = {
  c5_driftwood: 3, c5_whale_ribs: 3, c5_net_heap: 2, c5_crab_pots: 2, c5_anchor: 2, c5_dinghy: 3, c5_sea_stack: 2, c5_thrift: 1,
};
