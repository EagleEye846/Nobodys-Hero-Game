// Chapter 7's people (Petalfall, draft 28 November 2026): the townsfolk and the
// named folk of the valley, the castle town and the mountain. Nothing here is in
// a room or a scene yet; the art is ready for when each area is built.
//
//   Grandfather Billet, the tanuki swordsmith (Whitewall's smiths' street)
//   the three tea-house sisters up Mount Tsuki, sparrows, each higher up,
//     grumpier and more wrapped up against the snow than the last
//   the caretakers of Petalford's shrine steps, an old tortoise couple who
//     sweep all day and lose to the petals
//   the firework-maker, a fox with no eyebrows and a soot-black face
//   the umbrella-makers, a family of mice: the grandmother, her son, her daughter
//   the festival stallholders: goldfish, rings, tops, the cork-gun gallery,
//     shaved ice, the prize booth
//   the gate-tenders of Pilgrims' Foot, three snow monkeys: old, middle, young
//   Petalford's folk: a townswoman, a townsman, the speech-giver, the
//     bandleader, a paddy farmer, a mother with a baby, three petal-race kids
//   Whitewall's folk: a lady with a parasol, a porter, a fishwife, a dandy
//     with a fan, a girl with a festival mask pushed up on her head
//   the Duchess, the goldfish who has been in the stall's tub four years
//
// Drawn like the people in coastFolk.js and belowFolk.js: little figures
// standing on the tile's bottom edge, built from a few shape helpers (ellipses,
// lines, a one-pixel outline) and touched up by hand. Everybody shares one body
// kit (feet in white socks and wooden sandals, a kimono or a short festival
// coat, an obi, hanging sleeves) and one head kit per kind of animal, so a pose,
// a step and a turn are just settings and everyone stays the same figure in
// every frame.
//
// Each person has, all 4 frames:
//   C7F_<WHO>_SPRITES             standing about: breathing, a blink, a bit of their trade
//   C7F_<WHO>_WALK_DOWN_SPRITES   walking towards you
//   C7F_<WHO>_WALK_UP_SPRITES     walking away
//   C7F_<WHO>_WALK_RIGHT_SPRITES  walking right (and _LEFT_, the same turned round)
// so 'c7f_billet', 'c7f_billet_walk_down' ... are animations
// (src/engine/animations.js), and 'c7f_billet', 'c7f_billet_back' and
// 'c7f_billet_side' are prop looks (C7F_PROP_LOOKS, merged into PROP_SPRITES;
// a strolling townsperson uses the _back look going up, see prop.js).
//
// Faces for the dialogue box (same format as portraits.js) are in ch7Faces.js.
//
// Colours: each figure has its own little table in plain letters; `pal()` swaps
// the letters for private characters (one per colour, from U+E200), so none
// can clash with another art file's letters once C7F_PALETTE is merged into
// PROP_PALETTE.

// --- Private colour characters ---
export const C7F_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0xe200;
// (draft, 7 Dec 2026) The characters stop at U+E3FF (belowFolk.js starts at U+E400), so from Petalford's
// people on a colour within a hair of one already here borrows that one's character instead of a new one.
let nearMatch = false;
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function nearest(color) {
  const [r, g, b] = rgbOf(color);
  let best = null;
  let bestD = 25;
  for (const known of CHAR_OF.keys()) {
    const [r2, g2, b2] = rgbOf(known);
    const d = Math.abs(r - r2) + Math.abs(g - g2) + Math.abs(b - b2);
    if (d < bestD) { bestD = d; best = known; }
  }
  return best;
}
function pal(table) {
  const map = {};
  for (const [letter, color] of Object.entries(table)) {
    const near = nearMatch && !CHAR_OF.has(color) ? nearest(color) : null;
    if (near) { map[letter] = CHAR_OF.get(near); continue; }
    if (!CHAR_OF.has(color)) {
      if (nextChar > 0xe3ff) throw new Error(`ch7Folk.js: out of colour characters at ${color} (U+E400 on is belowFolk.js's)`);
      const ch = String.fromCharCode(nextChar++);
      CHAR_OF.set(color, ch);
      C7F_PALETTE[ch] = color;
    }
    map[letter] = CHAR_OF.get(color);
  }
  return (rows) => rows.map((row) => [...row].map((ch) => map[ch] ?? ch).join(''));
}

// Colours everybody has (any table can override them).
const BASE = {
  k: '#1a1220', // outline
  n: '#221820', w: '#ffffff', // eyes, shine
  T: '#f4f0e6', t: '#cbc2b0', // white socks
  G: '#c69a60', g: '#86603a', // wooden sandals
  m: '#f2ecdc', // whiskers
  p: '#f9c0d2', q: '#e9879f', // blossom
  K: '#7a5a8a', // shadow on the outline side of a sleeve
};

// --- Shape helpers (as in coastFolk.js) ---
class Cv {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.g = Array.from({ length: h }, () => Array(w).fill('.'));
  }
  get(x, y) { return this.g[Math.round(y)]?.[Math.round(x)]; }
  px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h && c !== undefined) this.g[y][x] = c;
    return this;
  }
  rect(x, y, w, h, c) {
    x = Math.round(x);
    y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
    return this;
  }
  ell(cx, cy, rx, ry, c, hi = null, lo = null) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx;
        const b = (y - cy) / ry;
        if (a * a + b * b > 1) continue;
        const v = -0.6 * a - 0.8 * b;
        this.px(x, y, hi && v > 0.5 ? hi : lo && v < -0.45 ? lo : c);
      }
    }
    return this;
  }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.px(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
    return this;
  }
  thick(x0, y0, x1, y1, t, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      this.rect(x - Math.floor((t - 1) / 2), y - Math.floor((t - 1) / 2), t, t, c);
    }
    return this;
  }
  // Only where something is already drawn (a pattern on cloth).
  on(x, y, c) { if (this.get(x, y) && this.get(x, y) !== '.') this.px(x, y, c); return this; }
  outline(c = 'k') {
    const keep = this.g.map((row) => [...row]);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (keep[y][x] !== '.') continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (keep[y + dy]?.[x + dx] ?? '.') !== '.')) this.g[y][x] = c;
      }
    }
    return this;
  }
  // A pixel wider each side, the outline closed where the drawing met the edge.
  closed(c = 'k') {
    const out = new Cv(this.w + 2, this.h);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) out.g[y][x + 1] = this.g[y][x];
      if (this.g[y][0] !== '.' && this.g[y][0] !== c) out.g[y][0] = c;
      if (this.g[y][this.w - 1] !== '.' && this.g[y][this.w - 1] !== c) out.g[y][this.w + 1] = c;
    }
    return out;
  }
  rows() { return this.g.map((row) => row.join('')); }
}
const flip = (rows) => rows.map((row) => [...row].reverse().join(''));

export const C7F_PROP_LOOKS = {};
let C7F_TEA_HERON_FUME = {};
let C7F_TEA_HERON_RAGE = {};
export const C7F_FOOTPRINTS = {};

// =====================================================================
// THE BODY KIT
// =====================================================================
// A person `s` (see the cast below) drawn facing `dir` ('down' | 'up' |
// 'right'), in pose `p`: step (0, or 1 / 2 for the left / right foot off the
// ground), blink, t (0-3, their idle loop's beat, for a trade: a sweep, a puff
// of steam), bob (the body a pixel down, breathing).
//
// The figure: wooden sandals and white socks on the bottom rows, a kimono (or
// a short coat over trousers) from the shoulders down, an obi round the
// middle, wide sleeves, then the head. `s` can add things at set points:
// behind (drawn first: a tail, a shell, a pack), over (on the clothes: an
// apron, a cord), head (hats, hair), item (anything held, drawn last before
// the outline) and after (after the outline: whiskers, steam, sparks).
function figure(s, dir, p = {}) {
  const W = s.w ?? 16;
  const H = s.h ?? 24;
  const c = new Cv(W, H);
  const cx = (W - 1) / 2 + (s.dx ?? 0);
  const step = p.step ?? 0;
  const lift = step ? 1 : 0;
  const top = (s.top ?? H - 12) - lift + (p.bob ?? 0);
  const hy = top - (s.neck ?? 4.5) + (s.stoop ?? 0);
  const x = {
    c, s, dir, p, W, H, cx, top, hy, step, lift,
    front: dir === 'down', back: dir === 'up', side: dir === 'right',
    hem: H - 3,
  };
  x.half = (y) => robeHalf(x, y);
  if (s.behind) s.behind(x);
  if (!x.back) tail(x);
  feet(x);
  robe(x);
  if (s.over) s.over(x);
  sleeves(x);
  if (x.back) tail(x);
  if (s.backOver && x.back) s.backOver(x);
  HEADS[s.kind](x);
  if (s.head) s.head(x);
  if (s.item) s.item(x);
  c.outline();
  if (s.after) s.after(x);
  AFTER[s.kind]?.(x);
  return c;
}

// The width of the clothes at height y, either side of the middle.
function robeHalf(x, y) {
  const { s, top, hem, side } = x;
  const k = Math.max(0, Math.min(1, (y - top) / Math.max(1, hem - top)));
  if (s.round) {
    // A round belly (Billet, the bandleader): an egg, widest low down.
    const r = s.round;
    const m = (y - (top + (hem - top) * 0.56)) / ((hem - top) * 0.62);
    return Math.max(2.5, r * Math.sqrt(Math.max(0, 1 - m * m))) * (side ? 0.86 : 1);
  }
  const a = s.shoulders ?? 3.6;
  const b = s.flare ?? 4.8;
  return (a + (b - a) * k) * (side ? 0.82 : 1);
}

// White socks and wooden sandals (geta). A lifted foot is a pixel up.
function feet(x) {
  const { c, s, cx, H, step, side } = x;
  if (s.feet === 'none') return;
  const sock = s.feet === 'bare' ? 'F' : 'T';
  const sockLo = s.feet === 'bare' ? 'D' : 't';
  if (!side) {
    [[Math.round(cx - 2.5), step === 1], [Math.round(cx + 1.5), step === 2]].forEach(([fx, up]) => {
      const y = H - 1 - (up ? 1 : 0);
      c.rect(fx, y - 2, 2, 2, sock); c.px(fx + 1, y - 1, sockLo);
      if (s.feet === 'bare') c.rect(fx - 0, y, 2, 1, sock);
      else { c.rect(fx - (fx < cx ? 1 : 0), y, 3, 1, 'G'); c.px(fx - (fx < cx ? 1 : 0) + (fx < cx ? 0 : 2), y, 'g'); }
    });
    return;
  }
  // From the side: together when standing, apart mid-stride.
  const spots = step === 0 ? [[cx - 1.5, false]] : [[cx - 3, step === 2], [cx + 1, step === 1]];
  spots.forEach(([fx, up]) => {
    fx = Math.round(fx);
    const y = H - 1 - (up ? 1 : 0);
    c.rect(fx, y - 2, 3, 2, sock); c.px(fx + 2, y - 1, sockLo);
    if (s.feet === 'bare') c.rect(fx, y, 3, 1, sock);
    else { c.rect(fx, y, 3, 1, 'G'); c.px(fx, y, 'g'); }
  });
}

// The kimono, or a short coat over trousers, and the obi.
function robe(x) {
  const { c, s, cx, top, hem, front, back, side, step } = x;
  const coatTo = s.coat ? top + s.coat : hem;
  // Mid-stride from the side the hem kicks out a pixel at the front.
  const kick = side && step ? 1 : 0;
  for (let y = top; y <= hem; y++) {
    const h = x.half(y);
    const ox = side ? -0.5 : 0;
    const x0 = Math.round(cx + ox - h);
    const x1 = Math.round(cx + ox + h) + (y > hem - 3 ? kick : 0);
    const legs = y > coatTo;
    for (let xx = x0; xx <= x1; xx++) {
      let col = legs ? 'V' : 'R';
      if (xx === x0) col = legs ? 'V' : 'r';
      if (xx >= x1 - 1) col = legs ? 'v' : 'Q';
      c.px(xx, y, col);
    }
    if (legs && s.legs === 'split' && !side && y >= hem - 1) c.px(Math.round(cx), y, '.');
  }
  // The hem and the coat's edge, in shadow.
  for (let xx = Math.round(cx - x.half(hem)); xx <= Math.round(cx + x.half(hem)); xx++) if (c.get(xx, hem) === 'R' || c.get(xx, hem) === 'r') c.px(xx, hem, 'Q');
  if (s.coat) {
    const h = x.half(coatTo);
    c.rect(Math.round(cx - h - (side ? 0.5 : 0)), coatTo, Math.round(h * 2) + 1, 1, 'Q');
  }
  // A pattern: blossom scattered over the cloth.
  if (s.petals) {
    const spots = front || back ? s.petals : s.petals.filter(([px]) => px > 0);
    spots.forEach(([dx, dy], i) => c.on(Math.round(cx + (side ? dx * 0.7 - 0.5 : back ? -dx : dx)), top + dy, i % 3 === 2 ? 'q' : 'p'));
  }
  if (s.stripes) for (let y = top + 1; y < coatTo; y += 2) for (let xx = 0; xx < x.W; xx++) if (c.get(xx, y) === 'R') c.px(xx, y, 'r');
  // The collar: crossed over, left over right, showing the under-collar.
  if (front && !s.noCollar) {
    const u = s.collar ?? 'u';
    c.line(Math.round(cx - 2), top, Math.round(cx), top + 3, u);
    c.line(Math.round(cx + 2), top, Math.round(cx + 1), top + 2, u);
    c.line(Math.round(cx - 1), top, Math.round(cx), top + 1, 'Q');
    if (s.coat && s.openCoat) for (let y = top + 3; y < coatTo; y++) c.px(Math.round(cx), y, 'Q');
  }
  if (back && !s.noCollar) c.rect(Math.round(cx - 1), top, 3, 1, s.collar ?? 'u');
  if (side && !s.noCollar) { c.px(Math.round(cx + 1), top, s.collar ?? 'u'); c.px(Math.round(cx + 2), top + 1, s.collar ?? 'u'); }
  // The obi.
  if (s.obi !== false) {
    const oy = top + (s.obiAt ?? 4);
    for (const y of [oy, oy + 1]) {
      const h = x.half(y);
      for (let xx = Math.round(cx - h - (side ? 0.5 : 0)); xx <= Math.round(cx + h - (side ? 0.5 : 0)) + (side && step && y > hem - 3 ? 1 : 0); xx++) c.px(xx, y, y === oy ? 'O' : 'o');
    }
    if (front && s.cord) c.rect(Math.round(cx - 1), oy, 3, 1, s.cord);
    if (back && s.bow) {
      // A big bow at the back (the women's obi).
      c.ell(cx - 2, oy + 0.5, 1.8, 1.6, 'O', 'O', 'o'); c.ell(cx + 2, oy + 0.5, 1.8, 1.6, 'O', 'O', 'o');
      c.rect(Math.round(cx - 0.5), oy - 1, 2, 3, 'o'); c.rect(Math.round(cx - 1), oy + 2, 3, 2, 'O'); c.px(Math.round(cx + 1), oy + 3, 'o');
    } else if (back) c.rect(Math.round(cx - 0.5), oy, 2, 2, 'o');
    if (side && s.bow) { c.ell(cx - x.half(oy) - 0.8, oy + 0.5, 1.4, 1.6, 'O', 'O', 'o'); }
  }
}

// Sleeves and hands. s.arms: 'hang' (at the sides), 'fold' (hands in the
// sleeves in front), 'none' (the item draws them), or 'tied' (sleeves tied
// back with a cord for work, forearms bare).
function sleeves(x) {
  const { c, s, cx, top, front, back, side, step } = x;
  const arms = s.arms ?? 'hang';
  const F = s.hand ?? 'F';
  const D = s.handLo ?? 'D';
  if (arms === 'none') return;
  const len = s.sleeve ?? 6;
  if (side) {
    // The near sleeve, swinging against the step.
    const sw = arms === 'fold' ? 1 : step === 1 ? -1 : step === 2 ? 1 : 0;
    const sx = Math.round(cx - 1.5);
    if (arms === 'fold') {
      c.rect(sx, top + 1, 3, 3, 'R'); c.rect(sx + 1, top + 3, 4, 2, 'R'); c.rect(sx + 1, top + 4, 4, 1, 'Q');
      return;
    }
    if (arms === 'tied') {
      c.rect(sx, top + 1, 3, 2, 'R'); c.thick(sx + 1, top + 3, sx + 1 + sw, top + 6, 2, F); c.px(sx + 1 + sw, top + 7, D);
      return;
    }
    for (let j = 0; j < len; j++) {
      const o = j > 2 ? sw : 0;
      c.rect(sx + o, top + 1 + j, 3, 1, j === len - 1 ? 'Q' : 'R');
      c.px(sx + o, top + 1 + j, 'r');
    }
    c.rect(sx + 1 + sw, top + len, 2, 1, F);
    return;
  }
  const h = x.half(top + 1);
  const L = Math.round(cx - h - 2);
  const Rt = Math.round(cx + h);
  if (arms === 'fold') {
    // Hands tucked in the opposite sleeves, the sleeves hanging below.
    c.rect(L + 1, top + 1, 3, 3, 'R'); c.rect(Rt, top + 1, 3, 3, 'Q');
    c.rect(L + 1, top + 3, Rt - L + 1, 2, back ? 'R' : 'R'); c.rect(L + 1, top + 5, Rt - L + 1, 1, 'Q');
    c.rect(L + 1, top + 4, 2, 2, 'R'); c.rect(Rt + 1, top + 4, 2, 2, 'Q');
    if (front) c.line(Math.round(cx - 1), top + 4, Math.round(cx + 1), top + 4, 'Q');
    return;
  }
  if (arms === 'tied') {
    c.rect(L + 1, top + 1, 2, 2, 'R'); c.rect(Rt, top + 1, 2, 2, 'Q');
    c.rect(L + 1, top + 3, 2, 3, F); c.rect(Rt, top + 3, 2, 3, F); c.px(L + 1, top + 5, D); c.px(Rt + 1, top + 5, D);
    // The cord that ties them back, crossed over the chest (or the back).
    if (s.tasuki) {
      c.line(L + 2, top + 1, Rt - 1, top + 4, s.tasuki); c.line(Rt, top + 1, L + 3, top + 4, s.tasuki);
    }
    return;
  }
  for (let j = 0; j < len; j++) {
    c.rect(L, top + 1 + j, 3, 1, j === len - 1 ? 'Q' : 'R'); c.px(L, top + 1 + j, 'r');
    c.rect(Rt, top + 1 + j, 3, 1, 'Q'); c.px(Rt, top + 1 + j, 'R');
  }
  if (!back) { c.rect(L + 1, top + len, 2, 1, F); c.rect(Rt, top + len, 2, 1, F); }
}

// Tails, by kind (s.tail, or the kind's own).
function tail(x) {
  const { c, s, cx, top, hem, back, side, p } = x;
  const kind = s.tail;
  if (!kind) return;
  const wag = (p.t ?? 0) % 2;
  const sx = side ? cx - x.half(top + 7) - 1.5 : back ? cx : cx + x.half(top + 7) + 1;
  const ty = top + 7;
  if (kind === 'fox') {
    // A big brush with a white tip (singed, on the firework-maker).
    const tx = side ? sx - 1 : back ? cx + 1 : sx + 1.5;
    c.ell(tx, ty - wag, 2.4, 3.6, 'F', 'f', 'D');
    c.ell(tx + (side ? -0.6 : 0.6), ty - 3.2 - wag, 1.6, 1.3, s.tailTip ?? 'i');
  } else if (kind === 'cat') {
    const tx = side ? sx : back ? cx : sx + 1;
    c.line(tx, hem - 1, tx + (side ? -1 : 1), ty, 'F'); c.line(tx + (side ? -1 : 1), ty, tx + (side ? -1 : 1) + (wag ? 1 : 0), ty - 3, 'F');
    c.px(tx + (side ? -1 : 1) + (wag ? 1 : 0), ty - 4, s.tailTip ?? 'F');
  } else if (kind === 'mouse') {
    const tx = side ? sx : back ? cx : sx;
    const d = side ? -1 : 1;
    c.line(tx, hem - 1, tx + 2 * d, hem - 1, 'P'); c.line(tx + 2 * d, hem - 1, tx + 3 * d, hem - 3 - wag, 'P'); c.px(tx + 3 * d, hem - 4 - wag, 'P');
  } else if (kind === 'curl') {
    // A dog's tail curled up over its back.
    const tx = side ? sx + 0.5 : back ? cx : sx;
    c.ell(tx, ty - 3, 1.8, 1.8, 'F', 'f', 'D'); c.px(tx, ty - 3, 'i');
  } else if (kind === 'stub') {
    c.ell(side ? sx + 0.5 : back ? cx : sx, ty + 1, 1.3, 1.2, 'F', 'f', 'D');
  } else if (kind === 'stoat') {
    const tx = side ? sx : back ? cx : sx + 0.5;
    c.thick(tx, hem - 2, tx + (side ? -1 : 1), ty - wag, 2, 'F'); c.rect(tx + (side ? -2 : 0), ty - 2 - wag, 2, 2, 'n');
  } else if (kind === 'pheasant') {
    // Long barred tail feathers, sweeping down behind.
    const d = side ? -1 : 1;
    const tx = side ? sx : back ? cx : sx;
    c.thick(tx, ty, tx + 3 * d, hem + 1, 2, 'D'); for (let i = 0; i < 4; i++) c.px(tx + Math.round(i * 0.75) * d, ty + i * 1.5, 'f');
  }
}

// =====================================================================
// THE HEAD KIT
// =====================================================================
// One head per kind of animal, from the front, the back and the side (facing
// right), all on the same centre. Eyes: s.eye = 'dot' (two pixels square, a
// shine), 'calm' (heavy lids, kind or tired), 'cat' (coloured, a slit), 'big'
// (kids), 'round' (owls).
function eyesFront(x, ey, gap = 2) {
  const { c, s, cx, p } = x;
  const xs = [Math.round(cx - 1 - gap / 2 - 0.5), Math.round(cx + gap / 2 + 0.5)];
  const look = s.eye ?? 'dot';
  xs.forEach((ex, i) => {
    if (p.blink) { c.rect(ex, ey, 2, 1, 'n'); return; }
    if (look === 'calm') { c.rect(ex, ey, 2, 1, 'n'); c.rect(ex, ey - 1, 2, 1, s.lid ?? 'D'); return; }
    if (look === 'shut') { c.px(ex, ey, 'n'); c.px(ex + 1, ey, 'n'); c.px(i ? ex + 1 : ex, ey - 1, 'n'); return; }
    if (look === 'cat') { c.rect(ex, ey - 1, 2, 2, 'E'); c.px(i ? ex : ex + 1, ey - 1, 'n'); c.px(i ? ex : ex + 1, ey, 'n'); return; }
    if (look === 'big') { c.rect(ex, ey - 2, 2, 3, 'n'); c.px(ex, ey - 2, 'w'); return; }
    if (look === 'round') { c.rect(ex, ey - 1, 2, 2, 'E'); c.px(i ? ex : ex + 1, ey, 'n'); c.px(i ? ex : ex + 1, ey - 1, 'n'); return; }
    c.rect(ex, ey - 1, 2, 2, 'n'); c.px(ex, ey - 1, 'w');
  });
}
function eyeSide(x, ex, ey) {
  const { c, s, p } = x;
  ex = Math.round(ex);
  const look = s.eye ?? 'dot';
  if (p.blink || look === 'shut') { c.rect(ex, ey, 2, 1, 'n'); return; }
  if (look === 'calm') { c.rect(ex, ey, 2, 1, 'n'); c.rect(ex, ey - 1, 2, 1, s.lid ?? 'D'); return; }
  if (look === 'cat' || look === 'round') { c.rect(ex, ey - 1, 2, 2, 'E'); c.px(ex + 1, ey - 1, 'n'); c.px(ex + 1, ey, 'n'); return; }
  if (look === 'big') { c.rect(ex, ey - 2, 2, 3, 'n'); c.px(ex, ey - 2, 'w'); return; }
  c.rect(ex, ey - 1, 2, 2, 'n'); c.px(ex, ey - 1, 'w');
}
// Pointed ears (fox, cat, dog), `h` tall, from the top of the head.
function pointEar(c, x0, yb, h, dir, col, inner, tip) {
  for (let j = 0; j < h; j++) {
    const w = Math.max(1, Math.round(((j + 1) / h) * 3));
    const xs = dir < 0 ? x0 : x0 - w + 1;
    c.rect(xs, yb - h + 1 + j, w, 1, col);
    if (inner && j > 0 && w > 1) c.px(dir < 0 ? xs + w - 1 : xs, yb - h + 1 + j, inner);
  }
  if (tip) c.px(x0 - (dir < 0 ? 0 : 0), yb - h + 1, tip);
}

const HEADS = {
  // Tanuki: round, small round dark ears, a dark mask round the eyes, a pale
  // muzzle and brow.
  tanuki(x) {
    const { c, s, cx, hy, front, back, side } = x;
    const r = s.headR ?? [5.2, 4.4];
    if (side) {
      c.ell(cx - 1.4, hy - 3.6, 1.5, 1.4, 'D');
      c.ell(cx, hy, r[0] - 0.5, r[1], 'F', 'f', 'D');
      c.ell(cx + 2.3, hy + 0.4, 1.9, 1.4, 'M');
      c.ell(cx + 3.9, hy + 2, 2.1, 1.5, 'i', 'i', 'I');
      c.rect(Math.round(cx + 5.2), Math.round(hy + 1), 1, 2, 'n');
      c.rect(Math.round(cx - 0.5), Math.round(hy - 3), 3, 1, 'i');
      eyeSide(x, cx + 1.8, Math.round(hy + 0.5));
      return;
    }
    c.ell(cx - 3.9, hy - 3.5, 1.5, 1.4, 'D');
    if (s.foldEar && front) c.ell(cx + 4.4, hy - 2.6, 1.8, 1, 'D'); else c.ell(cx + 3.9, hy - 3.5, 1.5, 1.4, 'D');
    if (s.foldEar && back) { c.ell(cx - 4.4, hy - 2.6, 1.8, 1, 'D'); c.ell(cx - 3.9, hy - 3.5, 0.1, 0.1, 'D'); }
    c.ell(cx, hy, r[0], r[1], 'F', 'f', 'D');
    if (back) { c.ell(cx, hy + 1.6, 3.6, 2, 'D'); return; }
    if (!(s.foldEar && back)) { c.px(Math.round(cx - 3.9), Math.round(hy - 3.6), 'i'); c.px(Math.round(cx + 3.9), Math.round(hy - 3.6), s.foldEar ? 'D' : 'i'); }
    c.ell(cx - 2.3, hy + 0.5, 2.1, 1.6, 'M'); c.ell(cx + 2.3, hy + 0.5, 2.1, 1.6, 'M');
    if (!s.noBlaze) c.rect(Math.round(cx - 1), Math.round(hy - 3.4), 2, 3, 'i');
    c.ell(cx, hy + 2.4, 2.4, 1.5, 'i', 'i', 'I');
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.6), 2, 1, 'n');
    eyesFront(x, Math.round(hy + 0.6));
  },
  // Tortoise: a smooth round head, no ears, a beak of a mouth; the shell is
  // drawn by the body (s.behind / backOver).
  tortoise(x) {
    const { c, s, cx, hy, back, side } = x;
    if (side) {
      c.rect(Math.round(cx + 0.5), Math.round(hy + 3), 3, 3, 'F');
      c.ell(cx + 1.4, hy + 0.6, 4, 3.6, 'F', 'f', 'D');
      c.line(Math.round(cx + 3), Math.round(hy + 2.6), Math.round(cx + 5.4), Math.round(hy + 2.2), 'D');
      c.px(Math.round(cx + 5), Math.round(hy + 0.6), 'D');
      eyeSide(x, cx + 2, Math.round(hy));
      return;
    }
    c.rect(Math.round(cx - 1.5), Math.round(hy + 3), 4, 2, 'F');
    c.ell(cx, hy + 0.6, 4.4, 3.8, 'F', 'f', 'D');
    if (back) { c.px(Math.round(cx - 1), Math.round(hy - 1), 'f'); return; }
    c.ell(cx, hy + 2.4, 2.8, 1.3, 'i', 'i', 'I');
    c.line(Math.round(cx - 2), Math.round(hy + 2.6), Math.round(cx + 2), Math.round(hy + 2.6), 'D');
    c.px(Math.round(cx - 2.5), Math.round(hy + 2), 'D'); c.px(Math.round(cx + 2.5), Math.round(hy + 2), 'D');
    c.px(Math.round(cx - 0.5), Math.round(hy + 1.2), 'D'); c.px(Math.round(cx + 0.5), Math.round(hy + 1.2), 'D');
    eyesFront(x, Math.round(hy), 3);
  },
  // Fox: tall pointed ears, a white muzzle and cheeks, a pointed snout.
  fox(x) {
    const { c, s, cx, hy, back, side } = x;
    const tip = s.earTip ?? 'D';
    if (side) {
      pointEar(c, Math.round(cx - 1), Math.round(hy - 3), 4, 1, 'F', 'D', tip);
      c.ell(cx, hy, 4.4, 4, 'F', 'f', 'D');
      c.ell(cx + 3.6, hy + 1.8, 2.6, 1.6, 'i', 'i', 'I');
      c.ell(cx + 0.4, hy + 2.4, 2, 1.4, 'i');
      c.rect(Math.round(cx + 6), Math.round(hy + 1), 1, 1, 'n');
      eyeSide(x, cx + 1.6, Math.round(hy));
      return;
    }
    pointEar(c, Math.round(cx - 2.5), Math.round(hy - 3), 4, 1, 'F', back ? null : 'D', tip);
    pointEar(c, Math.round(cx + 2.5), Math.round(hy - 3), 4, -1, 'F', back ? null : 'D', tip);
    c.ell(cx, hy, 4.9, 4.1, 'F', 'f', 'D');
    if (back) return;
    c.ell(cx - 2.6, hy + 2.2, 2.2, 1.6, 'i'); c.ell(cx + 2.6, hy + 2.2, 2.2, 1.6, 'i');
    c.ell(cx, hy + 2.6, 1.6, 1.4, 'i', 'i', 'I');
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.6), 2, 1, 'n');
    eyesFront(x, Math.round(hy + 0.4));
  },
  // Mouse: big round ears, a small pink-nosed snout.
  mouse(x) {
    const { c, s, cx, hy, back, side } = x;
    const r = s.headR ?? [4.4, 3.8];
    if (side) {
      c.ell(cx - 1.4, hy - 2.8, 2.4, 2.3, 'F', 'f', 'D'); c.ell(cx - 1.2, hy - 2.7, 1.2, 1.2, 'P');
      c.ell(cx + 0.4, hy + 0.6, r[0] - 0.4, r[1] - 0.2, 'F', 'f', 'D');
      c.ell(cx + 3.4, hy + 1.8, 2, 1.3, 'F', 'f', 'D');
      c.px(Math.round(cx + 5.4), Math.round(hy + 1.6), 'P');
      eyeSide(x, cx + 1.8, Math.round(hy + 0.6));
      return;
    }
    c.ell(cx - 4.2, hy - 2.4, 2.4, 2.3, 'F', 'f', 'D'); c.ell(cx + 4.2, hy - 2.4, 2.4, 2.3, 'F', 'f', 'D');
    if (!back) { c.ell(cx - 4.2, hy - 2.3, 1.2, 1.2, 'P'); c.ell(cx + 4.2, hy - 2.3, 1.2, 1.2, 'P'); }
    c.ell(cx, hy + 0.6, r[0], r[1], 'F', 'f', 'D');
    if (back) return;
    c.ell(cx, hy + 2.6, 2.2, 1.3, 'i', 'i', 'I');
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.8), 2, 1, 'P');
    eyesFront(x, Math.round(hy + 0.6));
  },
  // Cat: small pointed ears, coloured eyes, whiskers (after the outline).
  cat(x) {
    const { c, s, cx, hy, back, side } = x;
    if (side) {
      pointEar(c, Math.round(cx - 0.5), Math.round(hy - 3), 3, 1, 'F', 'P');
      c.ell(cx + 0.4, hy + 0.4, 4.4, 3.9, 'F', 'f', 'D');
      c.ell(cx + 3.5, hy + 2, 1.7, 1.3, 'i');
      c.px(Math.round(cx + 4.8), Math.round(hy + 1), 'P');
      eyeSide(x, cx + 1.8, Math.round(hy + 0.4));
      return;
    }
    pointEar(c, Math.round(cx - 3), Math.round(hy - 2.6), 3, 1, 'F', back ? null : 'P');
    pointEar(c, Math.round(cx + 3), Math.round(hy - 2.6), 3, -1, 'F', back ? null : 'P');
    c.ell(cx, hy + 0.4, 4.9, 4, 'F', 'f', 'D');
    if (back) return;
    c.ell(cx, hy + 2.6, 2.4, 1.4, 'i', 'i', 'I');
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.6), 2, 1, 'P');
    eyesFront(x, Math.round(hy + 0.4));
  },
  // Rabbit: long ears (s.flop bends one), a pink nose.
  rabbit(x) {
    const { c, s, cx, hy, back, side } = x;
    const eh = s.earH ?? 6;
    if (side) {
      c.rect(Math.round(cx - 2), Math.round(hy - 3 - eh), 2, eh + 1, 'F'); c.rect(Math.round(cx - 1), Math.round(hy - 2 - eh), 1, eh - 1, 'P');
      c.ell(cx + 0.4, hy + 0.6, 4.2, 3.8, 'F', 'f', 'D');
      c.ell(cx + 3.2, hy + 2, 1.9, 1.5, 'i');
      c.px(Math.round(cx + 4.8), Math.round(hy + 1.2), 'P');
      eyeSide(x, cx + 1.6, Math.round(hy + 0.4));
      return;
    }
    const ears = [[Math.round(cx - 3), 1], [Math.round(cx + 2), -1]];
    ears.forEach(([ex, d], i) => {
      if (s.flop && i === 1) {
        c.rect(ex, Math.round(hy - 5), 2, 2, 'F'); c.rect(ex + 1, Math.round(hy - 6), 3, 2, 'F'); c.rect(ex + 3, Math.round(hy - 5), 2, 3, 'F'); if (!back) c.px(ex + 2, Math.round(hy - 5), 'P');
        return;
      }
      c.rect(ex, Math.round(hy - 3 - eh), 2, eh + 1, 'F'); c.px(ex + (d > 0 ? 0 : 1), Math.round(hy - 3 - eh), 'f');
      if (!back) c.rect(ex + (d > 0 ? 1 : 0), Math.round(hy - 2 - eh), 1, eh - 1, 'P');
    });
    c.ell(cx, hy + 0.6, 4.6, 3.9, 'F', 'f', 'D');
    if (back) return;
    c.ell(cx, hy + 2.6, 2.3, 1.3, 'i', 'i', 'I');
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.8), 2, 1, 'P');
    eyesFront(x, Math.round(hy + 0.6));
  },
  // Dog (an akita or a shiba): pointed ears, a cream mask, dots for brows.
  dog(x) {
    const { c, s, cx, hy, back, side } = x;
    if (side) {
      pointEar(c, Math.round(cx - 1), Math.round(hy - 3), 3, 1, 'F', 'D');
      c.ell(cx, hy + 0.2, 4.4, 4, 'F', 'f', 'D');
      c.ell(cx + 3.6, hy + 1.8, 2.4, 1.6, 'i', 'i', 'I');
      c.rect(Math.round(cx + 5.4), Math.round(hy + 1), 1, 1, 'n');
      c.px(Math.round(cx + 2), Math.round(hy - 1.6), 'i');
      eyeSide(x, cx + 1.4, Math.round(hy + 0.2));
      return;
    }
    pointEar(c, Math.round(cx - 2.8), Math.round(hy - 2.8), 3, 1, 'F', back ? null : 'D');
    pointEar(c, Math.round(cx + 2.8), Math.round(hy - 2.8), 3, -1, 'F', back ? null : 'D');
    c.ell(cx, hy + 0.2, 4.9, 4.1, 'F', 'f', 'D');
    if (back) return;
    c.ell(cx, hy + 2.6, 3, 1.7, 'i', 'i', 'I');
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.4), 2, 1, 'n');
    c.px(Math.round(cx - 2.5), Math.round(hy - 1.6), 'i'); c.px(Math.round(cx + 2.5), Math.round(hy - 1.6), 'i');
    eyesFront(x, Math.round(hy + 0.4));
  },
  // Weasel or stoat: small round ears, a long face, a cream throat.
  weasel(x) {
    const { c, s, cx, hy, back, side } = x;
    if (side) {
      c.ell(cx - 1.4, hy - 3, 1.2, 1.1, 'F');
      c.ell(cx + 0.6, hy + 0.4, 4.4, 3.6, 'F', 'f', 'D');
      c.ell(cx + 2.6, hy + 2.6, 2.4, 1.2, 'i');
      c.px(Math.round(cx + 5.4), Math.round(hy + 0.8), 'n');
      eyeSide(x, cx + 1.8, Math.round(hy));
      return;
    }
    c.ell(cx - 3.6, hy - 2.8, 1.3, 1.2, 'F'); c.ell(cx + 3.6, hy - 2.8, 1.3, 1.2, 'F');
    c.ell(cx, hy + 0.4, 4.6, 3.8, 'F', 'f', 'D');
    if (back) return;
    c.ell(cx, hy + 2.8, 3.2, 1.3, 'i', 'i', 'I');
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.6), 2, 1, 'n');
    eyesFront(x, Math.round(hy + 0.2));
  },
  // Snow monkey: a pink face in a ring of fur, small pink ears.
  macaque(x) {
    const { c, s, cx, hy, back, side } = x;
    if (side) {
      c.ell(cx, hy, 4.8, 4.2, 'F', 'f', 'D');
      c.ell(cx + 2.6, hy + 0.8, 2.6, 2.8, 'X', 'X', 'Z');
      c.px(Math.round(cx - 1), Math.round(hy + 0.5), 'X');
      c.rect(Math.round(cx + 3.6), Math.round(hy + 2.6), 2, 1, 'Z');
      eyeSide(x, cx + 2.2, Math.round(hy));
      return;
    }
    c.ell(cx, hy, 5.1, 4.4, 'F', 'f', 'D');
    if (back) return;
    c.px(Math.round(cx - 5), Math.round(hy + 0.5), 'X'); c.px(Math.round(cx + 5), Math.round(hy + 0.5), 'X');
    c.ell(cx, hy + 0.9, 3.3, 3.1, 'X', 'X', 'Z');
    c.rect(Math.round(cx - 2.5), Math.round(hy - 1.6), 6, 1, 'D');
    c.px(Math.round(cx - 0.5), Math.round(hy + 1.8), 'Z'); c.px(Math.round(cx + 0.5), Math.round(hy + 1.8), 'Z');
    eyesFront(x, Math.round(hy + 0.4));
  },
  // Birds (sparrows, the pheasant, the duck, the crow): s.bird = { beak,
  // cap, cheek, bib, mask }.
  bird(x) {
    const { c, s, cx, hy, back, side } = x;
    const b = s.bird ?? {};
    const r = s.headR ?? [4.8, 4.3];
    if (side) {
      c.ell(cx, hy, r[0] - 0.4, r[1], 'F', 'f', 'D');
      if (b.cap) c.ell(cx - 0.4, hy - 1.8, r[0] - 0.6, 2.4, 'H', 'L', 'h');
      if (b.cheek) c.px(Math.round(cx + 0.5), Math.round(hy + 1.5), 'n');
      if (b.mask) c.ell(cx + 2, hy + 0.2, 1.6, 1.4, 'X');
      if (b.beak === 'flat') { c.rect(Math.round(cx + 3.6), Math.round(hy + 0.8), 3, 2, 'Y'); c.px(Math.round(cx + 6), Math.round(hy + 1.8), 'y'); }
      else if (b.beak === 'long') { c.rect(Math.round(cx + 4), Math.round(hy + 0.6), 3, 1, 'Y'); c.rect(Math.round(cx + 4), Math.round(hy + 1.6), 2, 1, 'y'); }
      else { c.rect(Math.round(cx + 4), Math.round(hy + 0.6), 2, 2, 'Y'); c.px(Math.round(cx + 5), Math.round(hy + 1.6), 'y'); }
      if (b.bib) c.rect(Math.round(cx + 2), Math.round(hy + 3), 2, 1, 'n');
      eyeSide(x, cx + 1.6, Math.round(hy));
      return;
    }
    if (b.tufts) { c.px(Math.round(cx - 3), Math.round(hy - 4.5), 'F'); c.px(Math.round(cx - 2), Math.round(hy - 5), 'f'); }
    c.ell(cx, hy, r[0], r[1], 'F', 'f', 'D');
    if (b.cap) c.ell(cx, hy - 1.8, r[0] - 0.3, 2.6, 'H', 'L', 'h');
    if (back) return;
    if (b.cheek) { c.px(Math.round(cx - 3.5), Math.round(hy + 1.5), 'n'); c.px(Math.round(cx + 3.5), Math.round(hy + 1.5), 'n'); }
    if (b.mask) { c.ell(cx - 2.2, hy + 0.2, 1.7, 1.5, 'X'); c.ell(cx + 2.2, hy + 0.2, 1.7, 1.5, 'X'); }
    if (b.beak === 'flat') { c.rect(Math.round(cx - 1), Math.round(hy + 1.4), 3, 2, 'Y'); c.rect(Math.round(cx - 1), Math.round(hy + 2.4), 3, 1, 'y'); }
    else { c.rect(Math.round(cx - 0.5), Math.round(hy + 1), 2, 2, 'Y'); c.px(Math.round(cx + 0.5), Math.round(hy + 2), 'y'); }
    if (b.bib) c.rect(Math.round(cx - 1), Math.round(hy + 3.4), 3, 1, 'n');
    eyesFront(x, Math.round(hy + 0.2), 3);
  },
  // Owl: a big round head, a pale face in two discs, round eyes, ear tufts.
  owl(x) {
    const { c, s, cx, hy, back, side } = x;
    if (side) {
      c.px(Math.round(cx - 1), Math.round(hy - 5), 'F');
      c.ell(cx, hy, 5, 4.6, 'F', 'f', 'D');
      c.ell(cx + 2.4, hy + 0.4, 2.4, 2.4, 'i', 'i', 'I');
      c.rect(Math.round(cx + 4.4), Math.round(hy + 1.6), 1, 2, 'Y');
      eyeSide(x, cx + 2, Math.round(hy + 0.4));
      return;
    }
    c.rect(Math.round(cx - 4), Math.round(hy - 5), 2, 2, 'F'); c.rect(Math.round(cx + 3), Math.round(hy - 5), 2, 2, 'F');
    c.ell(cx, hy, 5.4, 4.6, 'F', 'f', 'D');
    if (back) { c.line(Math.round(cx), Math.round(hy - 3), Math.round(cx), Math.round(hy + 3), 'D'); return; }
    c.ell(cx - 2.3, hy + 0.4, 2.4, 2.3, 'i', 'i', 'I'); c.ell(cx + 2.3, hy + 0.4, 2.4, 2.3, 'i', 'i', 'I');
    c.rect(Math.round(cx - 0.5), Math.round(hy + 1.4), 2, 2, 'Y'); c.px(Math.round(cx), Math.round(hy + 3), 'y');
    eyesFront(x, Math.round(hy + 0.6), 3);
  },
  // Frog: wide, eyes up on top, a long mouth.
  frog(x) {
    const { c, s, cx, hy, back, side } = x;
    if (side) {
      c.ell(cx + 0.6, hy + 1, 4.8, 3.4, 'F', 'f', 'D');
      c.ell(cx + 1.6, hy - 1.8, 1.9, 1.8, 'F', 'f', 'D');
      c.line(Math.round(cx + 1), Math.round(hy + 2.6), Math.round(cx + 5), Math.round(hy + 2), 'D');
      c.rect(Math.round(cx + 1), Math.round(hy + 3), 4, 1, 'i');
      eyeSide(x, cx + 1.4, Math.round(hy - 1.6));
      return;
    }
    c.ell(cx - 2.8, hy - 1.9, 2, 1.9, 'F', 'f', 'D'); c.ell(cx + 2.8, hy - 1.9, 2, 1.9, 'F', 'f', 'D');
    c.ell(cx, hy + 1, 5.4, 3.5, 'F', 'f', 'D');
    if (back) return;
    c.ell(cx, hy + 3.2, 3.6, 1.2, 'i');
    c.line(Math.round(cx - 3), Math.round(hy + 2.4), Math.round(cx + 3), Math.round(hy + 2.4), 'D');
    c.px(Math.round(cx - 3.5), Math.round(hy + 1.8), 'D'); c.px(Math.round(cx + 3.5), Math.round(hy + 1.8), 'D');
    eyesFront(x, Math.round(hy - 1.6), 4);
  },
  // Bear: round ears, a pale muzzle, a big nose.
  bear(x) {
    const { c, s, cx, hy, back, side } = x;
    if (side) {
      c.ell(cx - 1.4, hy - 3.6, 1.6, 1.5, 'F', 'f', 'D');
      c.ell(cx, hy + 0.2, 4.8, 4.2, 'F', 'f', 'D');
      c.ell(cx + 3.6, hy + 1.8, 2.2, 1.7, 'i', 'i', 'I');
      c.rect(Math.round(cx + 5), Math.round(hy + 0.8), 1, 2, 'n');
      eyeSide(x, cx + 1.6, Math.round(hy));
      return;
    }
    c.ell(cx - 3.9, hy - 3.4, 1.7, 1.6, 'F', 'f', 'D'); c.ell(cx + 3.9, hy - 3.4, 1.7, 1.6, 'F', 'f', 'D');
    if (!back) { c.px(Math.round(cx - 3.9), Math.round(hy - 3.4), 'D'); c.px(Math.round(cx + 3.9), Math.round(hy - 3.4), 'D'); }
    c.ell(cx, hy + 0.2, 5.2, 4.4, 'F', 'f', 'D');
    if (back) return;
    c.ell(cx, hy + 2.4, 2.6, 1.7, 'i', 'i', 'I');
    c.rect(Math.round(cx - 1), Math.round(hy + 1.4), 3, 1, 'n'); c.px(Math.round(cx), Math.round(hy + 2.2), 'n');
    eyesFront(x, Math.round(hy + 0.2), 3);
  },
};
// Things that go on after the outline, by kind.
const AFTER = {
  mouse(x) {
    const { c, cx, hy, front, side } = x;
    if (front) { c.line(Math.round(cx - 2), Math.round(hy + 2.4), Math.round(cx - 5), Math.round(hy + 1.8), 'm'); c.line(Math.round(cx + 2), Math.round(hy + 2.4), Math.round(cx + 5), Math.round(hy + 1.8), 'm'); }
    if (side) c.line(Math.round(cx + 4), Math.round(hy + 2.6), Math.round(cx + 6), Math.round(hy + 3.2), 'm');
  },
  cat(x) {
    const { c, cx, hy, front } = x;
    if (front) { c.line(Math.round(cx - 2.5), Math.round(hy + 2.4), Math.round(cx - 5.5), Math.round(hy + 2), 'm'); c.line(Math.round(cx + 2.5), Math.round(hy + 2.4), Math.round(cx + 5.5), Math.round(hy + 2), 'm'); }
  },
};

// =====================================================================
// MAKING THE SPRITES
// =====================================================================
// Everyone's standing loop, walks and looks from their `s` and colour table.
// The standing loop: as they are, a blink, a breath (and their trade's beat),
// and the trade's other beat.
function cast(id, s, table) {
  const P = pal({ ...BASE, ...table });
  const make = (dir, p) => P(figure(s, dir, p).closed().rows());
  const idle = s.idle ?? [{ t: 0 }, { t: 0, blink: true }, { t: 1, bob: 1 }, { t: 2 }];
  const loop = {};
  idle.forEach((p, i) => { loop['abcd'[i]] = make('down', p); });
  const walk = (dir) => ({ a: make(dir, { t: 0 }), b: make(dir, { step: 1, t: 1 }), c: make(dir, { t: 2 }), d: make(dir, { step: 2, t: 3 }) });
  const right = walk('right');
  const out = {
    idle: loop,
    down: walk('down'),
    up: walk('up'),
    right,
    left: { a: flip(right.a), b: flip(right.b), c: flip(right.c), d: flip(right.d) },
  };
  C7F_PROP_LOOKS[`c7f_${id}`] = loop.a;
  C7F_PROP_LOOKS[`c7f_${id}_back`] = make('up', { t: 0 });
  C7F_PROP_LOOKS[`c7f_${id}_side`] = right.a;
  CAST.push({ id, name: s.name, ...out });
  return out;
}
// Everybody, in order, for the contact sheet (tools/folkSheet.html).
export const C7F_CAST = [];
const CAST = C7F_CAST;

// --- Things several people have ---
// A hand-held broom of bamboo twigs: the handle up past the shoulder, the
// head on the floor. `t` sweeps it a pixel either way.
function broom(x, at, { t = 0, lean = 0 } = {}) {
  const { c, top, H } = x;
  const sw = t === 1 ? -1 : t === 3 ? 1 : 0;
  const bx = Math.round(at);
  c.line(bx + lean, top - 3, bx + sw, H - 4, 'J');
  c.px(bx + lean, top - 3, 'j');
  for (let j = 0; j < 3; j++) c.rect(bx + sw - 1 - j, H - 4 + j, 3 + j * 2, 1, j === 2 ? 'j' : 'Y');
  c.px(bx + sw, H - 4, 'j');
}
// A conical straw hat over the head.
function strawHat(x, { wide = 13, lift = 0 } = {}) {
  const { c, cx, hy, side } = x;
  const ox = side ? 0.5 : 0;
  const rows = [3, 6, 9, wide];
  rows.forEach((w, j) => {
    const y = Math.round(hy - 6 + j - lift);
    const x0 = Math.round(cx + ox - w / 2 + 0.5);
    c.rect(x0, y, w, 1, j === 3 ? 'h' : 'H');
    if (j < 3) c.px(x0, y, 'L');
  });
  c.px(Math.round(cx + ox), Math.round(hy - 7 - lift), 'h');
}
// A headband (hachimaki), knotted at the side, its ends sticking out.
function headband(x, y, { col = 'H', lo = 'h' } = {}) {
  const { c, cx, back, side } = x;
  const hw = side ? 4 : 5;
  y = Math.round(y);
  for (let xx = Math.round(cx - hw); xx <= Math.round(cx + hw); xx++) if (c.get(xx, y) && c.get(xx, y) !== '.') c.px(xx, y, col);
  if (side) { c.px(Math.round(cx - hw - 1), y, col); c.px(Math.round(cx - hw - 2), y + 1, lo); c.px(Math.round(cx - hw - 1), y + 1, lo); }
  else if (back) { c.rect(Math.round(cx - 0.5), y, 2, 1, lo); c.px(Math.round(cx - 1), y + 1, col); c.px(Math.round(cx + 2), y + 1, col); c.px(Math.round(cx - 1), y + 2, lo); c.px(Math.round(cx + 2), y + 2, lo); }
  else { c.px(Math.round(cx + hw + 1), y, col); c.px(Math.round(cx + hw + 2), y + 1, lo); c.px(Math.round(cx + hw + 1), y - 1, lo); }
}
// A plain apron from the obi down, in front.
function apron(x, { w = 6, mark = null } = {}) {
  const { c, s, cx, top, hem, front, side } = x;
  const y0 = top + (s.obiAt ?? 4) + 2;
  if (front) {
    c.rect(Math.round(cx - w / 2 + 0.5), y0, w, hem - y0, 'A');
    c.rect(Math.round(cx + w / 2 - 0.5), y0, 1, hem - y0, 'a');
    c.rect(Math.round(cx - w / 2 + 0.5), hem - 1, w, 1, 'a');
    if (mark) mark(Math.round(cx), y0 + 2);
  }
  if (side) {
    for (let y = y0; y < hem; y++) { const xe = Math.round(cx + x.half(y) - 0.5); c.px(xe, y, 'A'); c.px(xe - 1, y, 'A'); }
  }
}

// =====================================================================
// GRANDFATHER BILLET, the swordsmith (Whitewall)
// =====================================================================
// A round old tanuki: cheerful, very proud of his tea, deaf in the ear on the
// water-wheel's side (it's folded down flat, as if he'd given up on it). Grey
// in the muzzle, big white brows. An indigo work jacket and trousers, the
// sleeves tied back with a red cord, a scorched leather apron over a belly like
// a kettle, a white headband. He's never without his iron teapot: it steams.
// 20 wide, 24 tall (the hero is 12 x 18): short and very round.
cast('billet', {
  name: 'Grandfather Billet', kind: 'tanuki', w: 18, h: 24, round: 6.4, top: 12, neck: 4.4, headR: [5.6, 4.6],
  foldEar: true, noBlaze: true, eye: 'calm', lid: 'B', arms: 'tied', tasuki: 'X', obiAt: 3, coat: 8, collar: 'u',
  behind(x) {
    // The big ringed tail, out behind.
    const { c, cx, top, front, side } = x;
    if (x.back) return;
    const tx = side ? cx - 6 : cx - 6.5;
    c.ell(tx, top + 7, 2.2, 3.4, 'F', 'f', 'D');
    c.rect(Math.round(tx - 2), top + 6, 4, 1, 'D'); c.rect(Math.round(tx - 2), top + 8, 4, 1, 'D');
    if (front) c.px(Math.round(tx), top + 4, 'D');
  },
  backOver(x) {
    const { c, cx, top } = x;
    c.ell(cx + 0.5, top + 9, 2.4, 3, 'F', 'f', 'D');
    c.rect(Math.round(cx - 1.5), top + 8, 5, 1, 'D'); c.rect(Math.round(cx - 1.5), top + 10, 5, 1, 'D');
  },
  over(x) {
    // The leather apron, scorched, over the belly.
    const { c, cx, top, hem, front, side } = x;
    if (front) {
      for (let y = top + 3; y < hem - 1; y++) { const h = Math.min(3.5, x.half(y) - 1); c.rect(Math.round(cx - h), y, Math.round(h * 2) + 1, 1, 'A'); c.px(Math.round(cx + h), y, 'a'); }
      c.px(Math.round(cx - 1), top + 6, 'a'); c.px(Math.round(cx + 1), top + 9, 'a'); c.px(Math.round(cx - 2), top + 10, 'a');
      c.rect(Math.round(cx - 1), top + 2, 3, 1, 'A');
    }
    if (side) for (let y = top + 3; y < hem - 1; y++) { const xe = Math.round(cx + x.half(y) - 0.5); c.rect(xe - 1, y, 2, 1, 'A'); }
  },
  head(x) {
    const { c, cx, hy, front, side } = x;
    headband(x, hy - 3.6);
    if (front) {
      // Big white brows over the calm eyes.
      c.rect(Math.round(cx - 4), Math.round(hy - 1.5), 2, 1, 'B'); c.rect(Math.round(cx + 3), Math.round(hy - 1.5), 2, 1, 'B');
      // A smile under the nose.
      c.px(Math.round(cx - 1), Math.round(hy + 3), 'I'); c.px(Math.round(cx + 1), Math.round(hy + 3), 'I'); c.px(Math.round(cx), Math.round(hy + 3.4), 'I');
    }
    if (side) { c.rect(Math.round(cx + 1), Math.round(hy - 1), 3, 1, 'B'); c.px(Math.round(cx + 4), Math.round(hy + 3), 'I'); }
  },
  item(x) {
    // The iron teapot, in his right hand.
    const { c, cx, top, back, side } = x;
    const [px, py] = side ? [cx + 5, top + 6] : back ? [cx - 6.5, top + 6] : [cx + 6.2, top + 6];
    c.ell(px, py, 2.2, 1.8, 'Z', 'z', 'Z');
    c.rect(Math.round(px - 1), Math.round(py - 2), 3, 1, 'z'); c.px(Math.round(px), Math.round(py - 3), 'Z');
    const d = back ? -1 : 1;
    c.line(Math.round(px + 2 * d), Math.round(py), Math.round(px + 3 * d), Math.round(py - 2), 'Z');
    c.line(Math.round(px - 2), Math.round(py - 3), Math.round(px + 2), Math.round(py - 3), 'z');
  },
  after(x) {
    const { c, cx, top, p, side, back } = x;
    if (back) return;
    const px = side ? cx + 8 : cx + 9.2;
    const t = p.t ?? 0;
    const sy = top + 1 - (t % 2);
    c.px(Math.round(px), sy, 'w'); if (t >= 1) c.px(Math.round(px + (t === 2 ? 1 : 0)), sy - 2, 's');
  },
  idle: [{ t: 0 }, { t: 1, blink: true }, { t: 2, bob: 1 }, { t: 3 }],
}, {
  F: '#9a7f60', f: '#c2a682', D: '#5e4834', M: '#3c2c24', i: '#efe6d0', I: '#bfae92', B: '#f6f2e8',
  R: '#3e4f7a', r: '#5a6c9c', Q: '#2b3758', V: '#2b3758', v: '#1e2640', u: '#e6e0d0',
  O: '#6a4228', o: '#4a2c18', A: '#8a5a34', a: '#5e3c20', X: '#d8483a',
  H: '#f2ece0', h: '#c4bcae', Z: '#34303a', z: '#5e5866', s: '#dcd6e4',
});

// =====================================================================
// THE TEA-HOUSE SISTERS (Mount Tsuki)
// =====================================================================
// Three sparrows, each running a tea house higher up the mountain than the
// last, each grumpier and each sure the other two water the tea. Brown caps,
// white cheeks with the black spot, a black bib. The higher up, the more
// wrapped against the snow and the more puffed up (a cross sparrow fluffs).
//   the eldest (by the falls): brisk, a bit short, gives you the good cushion.
//     Blue kimono, white apron, a tray of cups.
//   the middle one (in the snow): sweeps the step with short cross strokes.
//     Green kimono, a padded half-coat, her broom.
//   the youngest (the top house, snow to the eaves): bangs the cups down.
//     Red kimono, a thick padded coat and a scarf, arms folded, puffed right up.
const SPARROW = {
  F: '#f4ecdc', f: '#fffaf0', D: '#cfc2a8', H: '#8c5230', L: '#ad6c42', h: '#62381e', Y: '#4a4048', y: '#2c262e',
  W: '#8c5a36',
};
const sparrowBird = { cap: true, cheek: true, bib: true };
cast('tea_sister_1', {
  name: 'The eldest tea-house sister', kind: 'bird', bird: sparrowBird, h: 22, top: 11, headR: [4.8, 4.2],
  hand: 'W', handLo: 'h', bow: true, shoulders: 3.4, flare: 4.6,
  over(x) { apron(x, { w: 6 }); },
  head(x) {
    // Brows down a touch: brisk.
    const { c, cx, hy, front } = x;
    if (front) { c.px(Math.round(cx - 3), Math.round(hy - 1.6), 'h'); c.px(Math.round(cx + 3), Math.round(hy - 1.6), 'h'); }
  },
  item(x) {
    // The tray, held low in both hands, three cups on it.
    const { c, cx, top, front } = x;
    if (x.back) return;
    const y = top + 6;
    if (front) {
      c.rect(Math.round(cx - 5), y, 11, 1, 'Z'); c.rect(Math.round(cx - 5), y + 1, 11, 1, 'z');
      [-3, 0, 3].forEach((d) => { c.rect(Math.round(cx + d - 0.5), y - 1, 2, 1, 'U'); });
    } else {
      c.rect(Math.round(cx + 1), y, 6, 1, 'Z'); c.rect(Math.round(cx + 1), y + 1, 6, 1, 'z');
      c.rect(Math.round(cx + 2), y - 1, 2, 1, 'U'); c.rect(Math.round(cx + 5), y - 1, 2, 1, 'U');
    }
  },
}, {
  ...SPARROW, R: '#4a78a8', r: '#6a98c4', Q: '#33577e', u: '#f4efe4', O: '#e0b84a', o: '#a8822a',
  A: '#f4efe4', a: '#cfc6b2', Z: '#8a5a30', z: '#5e3a1c', U: '#e8f0e0',
});

// =====================================================================
// THE CARETAKERS (Petalford's shrine steps)
// =====================================================================
// An old tortoise couple who have swept the forty-one steps every day since
// they were married, and lose: for every step swept, six petals land. They
// keep score on the gatepost. Old enough to have carried the last sword-bearer's
// bag as a lad, so very old indeed.
//   the old caretaker: stubborn, sure today's the day. A straw hat, a faded
//     ochre work kimono, his broom, always mid-sweep.
//   his wife: drier than him, and fonder of him than she lets on. A headscarf
//     tied back, a plum kimono, her broom stood up with both hands folded on
//     top: she's having a rest. She's had a rest since about noon.
const TORTOISE = {
  F: '#8c9c64', f: '#aabb82', D: '#5e6e42', i: '#dcd8aa', I: '#b2ae80',
  S: '#6e5a3a', s: '#8e7650', Z: '#4a3a24', z: '#c2a46a',
  J: '#d6c46a', j: '#6e5a2a', Y: '#a8884a',
};
function shellBehind(x) {
  const { c, cx, top, front } = x;
  if (!front) return;
  c.ell(cx, top + 4, 6.6, 5, 'S', 's', 'Z');
  c.rect(Math.round(cx - 6), top + 7, 13, 1, 'z');
}
function shellOver(x) {
  const { c, cx, top, back, side } = x;
  if (back) {
    c.ell(cx, top + 4.4, 6, 5.4, 'S', 's', 'Z');
    // The scutes: a row of plates down the middle, a rim at the bottom.
    c.rect(Math.round(cx - 1.5), top + 1, 4, 1, 'Z'); c.rect(Math.round(cx - 1.5), top + 4, 4, 1, 'Z'); c.rect(Math.round(cx - 1.5), top + 7, 4, 1, 'Z');
    c.line(Math.round(cx - 2), top + 1, Math.round(cx - 2), top + 7, 'Z'); c.line(Math.round(cx + 3), top + 1, Math.round(cx + 3), top + 7, 'Z');
    c.line(Math.round(cx - 5), top + 3, Math.round(cx - 3), top + 4, 'Z'); c.line(Math.round(cx + 6), top + 3, Math.round(cx + 4), top + 4, 'Z');
    for (let xx = Math.round(cx - 5); xx <= Math.round(cx + 6); xx++) c.on(xx, top + 9, 'z');
  }
  if (side) {
    c.ell(cx - 2.6, top + 4.2, 3.8, 5, 'S', 's', 'Z');
    c.line(Math.round(cx - 4), top + 2, Math.round(cx - 2), top + 2, 'Z'); c.line(Math.round(cx - 5), top + 5, Math.round(cx - 1), top + 5, 'Z');
    for (let y = top + 1; y <= top + 8; y++) c.on(Math.round(cx - 6.5), y, 'z');
  }
}
cast('caretaker', {
  name: 'The old caretaker', kind: 'tortoise', top: 12, neck: 4.2, eye: 'calm', arms: 'hang',
  behind: shellBehind, over: shellOver,
  head(x) { strawHat(x, { wide: 13 }); },
  item(x) {
    const { cx, front, back, side, p } = x;
    const at = side ? cx + 3 : back ? cx + 5.5 : cx - 5.5;
    broom(x, at, { t: p.t, lean: front ? 1 : back ? -1 : 1 });
  },
  idle: [{ t: 0 }, { t: 1, blink: true }, { t: 2, bob: 1 }, { t: 3 }],
}, {
  ...TORTOISE, R: '#b08040', r: '#c89a5a', Q: '#7e5628', u: '#e8dcc0', O: '#4a4038', o: '#2e2822',
  H: '#e2c27a', L: '#f2dc9e', h: '#b0904a',
});

// More things several people have.
// An open paper umbrella (a wagasa), seen from below and in front: a wide
// shallow dome, ribs, a ring of white paper round the middle.
function wagasa(c, ux, uy, rx, ry, { tilt = 0 } = {}) {
  for (let y = Math.floor(uy - ry); y <= Math.ceil(uy + 1); y++) {
    const k = (y - (uy - ry)) / (ry + 1);
    const h = rx * Math.sqrt(Math.max(0, k * (2 - k)));
    for (let x = Math.round(ux - h + tilt * k); x <= Math.round(ux + h + tilt * k); x++) c.px(x, y, (x - ux) / rx > 0.45 ? 'U' : (x - ux) / rx < -0.5 ? 'e' : 'E');
  }
  c.rect(Math.round(ux - rx * 0.35), Math.round(uy - ry * 0.55), Math.round(rx * 0.7), 1, 'm');
  for (let i = -2; i <= 2; i++) c.line(Math.round(ux), Math.round(uy - ry), Math.round(ux + i * rx * 0.42), Math.round(uy + 1), 'U');
  c.px(Math.round(ux), Math.round(uy - ry - 1), 'j');
}
// A closed paper umbrella, upright: a long thin bundle, a cap, a handle.
function closedBrolly(c, bx, y0, y1) {
  bx = Math.round(bx);
  c.px(bx, y0, 'j');
  for (let y = y0 + 1; y < y1 - 3; y++) { const w = y < y0 + 3 ? 1 : 2; c.rect(bx - (w > 1 ? 1 : 0), y, w, 1, y % 3 === 0 ? 'e' : 'E'); }
  c.rect(bx, y1 - 3, 1, 3, 'J');
}
// A headscarf tied back (tenugui).
function headscarf(x, { col = 'H', lo = 'h', lit = 'L' } = {}) {
  const { c, cx, hy, back, side } = x;
  if (side) { c.ell(cx - 0.4, hy - 1.6, 4.4, 2.8, col, lit, lo); c.rect(Math.round(cx - 5), Math.round(hy - 1), 2, 2, lo); return; }
  c.ell(cx, hy - 1.8, 5, 2.9, col, lit, lo);
  if (back) { c.rect(Math.round(cx - 1), Math.round(hy), 3, 2, lo); c.px(Math.round(cx - 2), Math.round(hy + 2), col); c.px(Math.round(cx + 2), Math.round(hy + 2), col); }
  else c.rect(Math.round(cx - 4), Math.round(hy - 0.4), 9, 1, lo);
}
// A thick scarf wound round the neck.
function scarf(x) {
  const { c, cx, top, front, back, side } = x;
  c.rect(Math.round(cx - 4 - (side ? 0 : 0)), top - 1, side ? 7 : 9, 2, 'S');
  c.rect(Math.round(cx - 4), top, side ? 7 : 9, 1, 's');
  if (front) { c.rect(Math.round(cx + 2), top + 1, 2, 3, 'S'); c.px(Math.round(cx + 3), top + 3, 's'); }
  if (back) { c.rect(Math.round(cx - 3), top + 1, 2, 2, 'S'); }
  if (side) { c.rect(Math.round(cx - 5), top, 2, 3, 'S'); }
}
// Brows: 'cross' (inner ends down), 'worried' (inner ends up), in letter b.
function brows(x, kind, col = 'D', gap = 2) {
  const { c, cx, hy, front, side } = x;
  const y = Math.round(hy - 2);
  if (side) { c.px(Math.round(cx + 2), y, col); c.px(Math.round(cx + 3), y + (kind === 'cross' ? 1 : -1), col); return; }
  if (!front) return;
  const L = Math.round(cx - 1 - gap / 2 - 0.5);
  const Rr = Math.round(cx + gap / 2 + 0.5);
  if (kind === 'cross') { c.px(L, y, col); c.px(L + 1, y + 1, col); c.px(Rr + 1, y, col); c.px(Rr, y + 1, col); }
  else { c.px(L, y + 1, col); c.px(L + 1, y, col); c.px(Rr + 1, y + 1, col); c.px(Rr, y, col); }
}
// Something held at the side (in the right hand from the front, carried in
// front from the side): returns where the hand is.
function handAt(x, { low = 6 } = {}) {
  const { cx, top, front, back, side } = x;
  if (side) return [cx + 3, top + low];
  const h = x.half(top + 1);
  return back ? [Math.round(cx - h - 1), top + low] : [Math.round(cx + h + 1), top + low];
}

// The middle sister: a padded half-coat over a green kimono, the broom.
cast('tea_sister_2', {
  name: 'The middle tea-house sister', kind: 'bird', bird: sparrowBird, h: 22, top: 11, headR: [5.2, 4.5],
  hand: 'W', handLo: 'h', shoulders: 4, flare: 4.9, coat: 6, obiAt: 3,
  head(x) { brows(x, 'cross', 'h', 3); },
  item(x) {
    const { cx, front, back, side, p } = x;
    broom(x, side ? cx + 3 : back ? cx + 5.5 : cx - 5.5, { t: p.t, lean: front ? 1 : back ? -1 : 1 });
  },
  idle: [{ t: 0 }, { t: 1, blink: true }, { t: 3, bob: 1 }, { t: 1 }],
}, {
  ...SPARROW, R: '#a8683e', r: '#c4865a', Q: '#7a4826', V: '#4e8a5a', v: '#35653f', u: '#f0e8d8',
  O: '#7a4826', o: '#5a3418', J: '#d6c46a', j: '#6e5a2a', Y: '#4a4048',
});
// The youngest: puffed right up, wrapped to the beak, arms folded.
cast('tea_sister_3', {
  name: 'The youngest tea-house sister', kind: 'bird', bird: sparrowBird, h: 22, top: 11, headR: [5.6, 4.8],
  hand: 'W', handLo: 'h', shoulders: 4.6, flare: 5.4, coat: 7, obiAt: 3, arms: 'fold', noCollar: true,
  petals: [[-3, 2], [2, 4], [-1, 6], [3, 1]],
  head(x) {
    brows(x, 'cross', 'h', 3);
    const { c, cx, hy, front } = x;
    if (front) { c.px(Math.round(cx - 4), Math.round(hy - 2.4), 'f'); c.px(Math.round(cx + 4), Math.round(hy - 3), 'f'); }
  },
  over(x) { scarf(x); },
}, {
  ...SPARROW, R: '#38466e', r: '#4e5e8a', Q: '#262f4e', V: '#c0403a', v: '#8e2a26', u: '#f0e8d8',
  O: '#38466e', o: '#262f4e', S: '#e8c050', s: '#b8902c', p: '#e8e0f0', q: '#a8b4d8',
});

// The caretaker's wife.
cast('caretaker_wife', {
  name: "The caretaker's wife", kind: 'tortoise', top: 12, neck: 4.2, eye: 'calm', arms: 'fold', bow: true,
  behind: shellBehind, over: shellOver, shoulders: 3.4, flare: 4.6,
  head(x) { headscarf(x); },
  item(x) {
    const { c, cx, top, front, back, side } = x;
    // Her broom, stood up beside her.
    const bx = Math.round(side ? cx + 4 : back ? cx - 6 : cx + 6);
    c.line(bx, top - 2, bx, x.H - 4, 'J'); c.px(bx, top - 2, 'j');
    for (let j = 0; j < 3; j++) c.rect(bx - 1 - j, x.H - 4 + j, 3 + j * 2, 1, j === 2 ? 'j' : 'Y');
    if (front) c.rect(bx - 1, top + 3, 2, 2, 'F');
  },
  idle: [{ t: 0 }, { t: 0, blink: true }, { t: 0, bob: 1 }, { t: 0, blink: true }],
}, {
  ...TORTOISE, R: '#7a4a72', r: '#966490', Q: '#56304f', u: '#efe2d0', O: '#d8b870', o: '#a8884a',
  H: '#e8e0c8', L: '#fff8e6', h: '#bcb29a',
});

// =====================================================================
// THE FIREWORK-MAKER (Whitewall)
// =====================================================================
// A fox (foxfire, of course). Delighted to be asked about anything, every shell
// "a test". No eyebrows: last year's test. Soot on his face, the tips of his
// ears and tail singed black, a headband with a scorch in it, a festival coat
// with a red starburst on the back. He carries a smoking taper.
cast('firework_maker', {
  name: 'The firework-maker', kind: 'fox', top: 12, earTip: 'S', tail: 'fox', tailTip: 'S', coat: 7, legs: 'split',
  openCoat: true, collar: 'u', obiAt: 4,
  head(x) {
    const { c, cx, hy, front, side } = x;
    headband(x, hy - 2.6);
    c.on(Math.round(cx + 2), Math.round(hy - 2.6), 'S');
    if (front) {
      // Soot: a black smear across the face, bare pink where the brows were.
      c.px(Math.round(cx - 3), Math.round(hy - 1.2), 'P'); c.px(Math.round(cx - 2), Math.round(hy - 1.2), 'P');
      c.px(Math.round(cx + 2), Math.round(hy - 1.2), 'P'); c.px(Math.round(cx + 3), Math.round(hy - 1.2), 'P');
      c.px(Math.round(cx - 4), Math.round(hy + 1), 'S'); c.px(Math.round(cx - 3), Math.round(hy + 2), 'S'); c.px(Math.round(cx + 3), Math.round(hy + 2.4), 'S'); c.px(Math.round(cx + 1), Math.round(hy + 3), 'S');
    }
    if (side) { c.px(Math.round(cx + 2), Math.round(hy - 1.2), 'P'); c.px(Math.round(cx + 3), Math.round(hy + 2), 'S'); }
  },
  over(x) {
    const { c, cx, top, back } = x;
    if (!back) return;
    // The starburst crest.
    const y = top + 3;
    c.px(Math.round(cx), y - 2, 'X'); c.px(Math.round(cx), y + 2, 'X'); c.px(Math.round(cx - 2), y, 'X'); c.px(Math.round(cx + 2), y, 'X');
    c.rect(Math.round(cx - 1), y - 1, 3, 3, 'X'); c.px(Math.round(cx), y, 'Y');
  },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.line(hx, hy2, hx + (x.side ? 2 : 1), hy2 - 5, 'J');
    c.px(hx + (x.side ? 2 : 1), hy2 - 5, 'O');
  },
  after(x) {
    const { c, p, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    const tx = hx + (x.side ? 2 : 1);
    const t = p.t ?? 0;
    c.px(tx + (t % 2), hy2 - 7, 's'); if (t > 0) c.px(tx + (t === 2 ? -1 : 1), hy2 - 9, 's');
    if (t === 3) c.px(tx - 1, hy2 - 6, 'Y');
  },
}, {
  F: '#e07a34', f: '#f6a05a', D: '#a8501e', i: '#f8efe0', I: '#d6c8b0', P: '#e8a0a0', S: '#2e2a2e', s: '#b8b0bc',
  R: '#2f3f6a', r: '#46598a', Q: '#212c4c', V: '#3a3438', v: '#26222a', u: '#e8e2d4', O: '#c8402e', o: '#902a1e',
  H: '#efe8dc', h: '#bdb4a6', X: '#d84a30', Y: '#ffd860', J: '#8a6a40',
});

// =====================================================================
// THE UMBRELLA-MAKERS (Petalford)
// =====================================================================
// A family of mice in a shop full of open umbrellas drying.
//   the grandmother: tiny, bent, gruff, likes stubborn people. Round
//     spectacles, a white bun with a pin in it, a plum kimono, an apron
//     spotted with oil and paint. She walks with a closed umbrella for a stick.
//   her son: quiet, never looks up from the work; carries a finished one open
//     over his shoulder to dry.
//   her daughter: sleeves tied back, a brush in her hand, a blossom pin.
const MOUSE = { F: '#a49a92', f: '#c8bfb6', D: '#6e6660', i: '#efe6e0', I: '#cbbfb8', P: '#eea2aa' };
cast('umbrella_gran', {
  name: 'The umbrella grandmother', kind: 'mouse', h: 21, top: 10, neck: 3.8, stoop: 1, tail: 'mouse', eye: 'calm',
  bow: true, shoulders: 3.2, flare: 4.4,
  over(x) { apron(x, { w: 6, mark: (mx, my) => { x.c.px(mx - 1, my, 'q'); x.c.px(mx + 1, my + 2, 'a'); } }); },
  head(x) {
    const { c, cx, hy, front, back, side } = x;
    // The bun and its pin.
    const bx = side ? cx - 1.5 : cx;
    c.ell(bx, hy - 3.8, 2.1, 1.6, 'H', 'H', 'h');
    c.line(Math.round(bx - 3), Math.round(hy - 4.6), Math.round(bx + 2), Math.round(hy - 3.4), 'Y'); c.px(Math.round(bx + 2), Math.round(hy - 4.4), 'p');
    if (!back) c.rect(Math.round(side ? cx - 1 : cx - 3), Math.round(hy - 2.4), side ? 4 : 7, 1, 'H');
    // Round spectacles.
    if (front) { c.px(Math.round(cx - 2.5), Math.round(hy + 1), 'Y'); c.px(Math.round(cx + 2.5), Math.round(hy + 1), 'Y'); c.px(Math.round(cx), Math.round(hy), 'Y'); }
    if (side) c.px(Math.round(cx + 3), Math.round(hy + 1), 'Y');
  },
  item(x) {
    const { c, cx, top, H, back, side } = x;
    const bx = side ? cx + 3.5 : back ? cx - 5.5 : cx + 5.5;
    closedBrolly(c, bx, top - 2, H - 1);
  },
}, {
  ...MOUSE, R: '#7a3e62', r: '#985a80', Q: '#562a44', u: '#efe4d8', O: '#4e6e8a', o: '#344c62',
  A: '#ece4d2', a: '#c4b8a2', H: '#f4f0ea', h: '#c8c2ba', Y: '#d8b048', E: '#d8443a', e: '#a02c28', J: '#7a5430', j: '#3a2a20',
});
cast('umbrella_son', {
  name: "The umbrella-makers' son", kind: 'mouse', w: 20, h: 26, top: 14, tail: 'mouse', coat: 7, legs: 'split', openCoat: true,
  behind(x) {
    const { c, cx, hy, front, side } = x;
    if (x.back) return;
    wagasa(c, side ? cx - 2 : cx + 2.5, hy - 2.5, 7.5, 4.2);
    c.line(Math.round(side ? cx - 2 : cx + 2.5), Math.round(hy - 1), Math.round(side ? cx + 1 : cx + 4), Math.round(hy + 8), 'J');
  },
  backOver(x) {
    const { c, cx, hy } = x;
    wagasa(c, cx - 2.5, hy - 1.5, 7.5, 4.2);
    c.line(Math.round(cx - 2.5), Math.round(hy), Math.round(cx - 4), Math.round(hy + 8), 'J');
  },
}, {
  ...MOUSE, F: '#8c8078', f: '#b0a49a', D: '#5c524c', R: '#46506a', r: '#5e6a88', Q: '#2e3650', V: '#5a4a40', v: '#3e3028',
  u: '#e4dccc', O: '#c8a050', o: '#987428', E: '#e0544a', e: '#a8342e', U: '#f0e4c8', J: '#7a5430', j: '#3a2a20',
});
cast('umbrella_daughter', {
  name: "The umbrella-makers' daughter", kind: 'mouse', h: 24, top: 12, tail: 'mouse', arms: 'tied', tasuki: 'X', bow: true,
  petals: [[-3, 1], [2, 3], [-2, 7], [3, 8], [0, 10]],
  head(x) {
    const { c, cx, hy, back, side } = x;
    const fx = side ? cx - 2 : back ? cx + 2 : cx - 2.5;
    c.px(Math.round(fx), Math.round(hy - 3.6), 'p'); c.px(Math.round(fx - 1), Math.round(hy - 3.6), 'q'); c.px(Math.round(fx), Math.round(hy - 4.6), 'q'); c.px(Math.round(fx + 1), Math.round(hy - 3.6), 'q');
  },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.line(hx, hy2 + 1, hx + 1, hy2 - 4, 'J'); c.rect(hx + 1, hy2 - 6, 1, 2, 'n');
  },
}, {
  ...MOUSE, F: '#b4a69a', f: '#d4c8bc', R: '#e8a0a8', r: '#f6c0c4', Q: '#c07884', u: '#fff4ee', O: '#5a7a4a', o: '#3e5832',
  X: '#d84a3a', p: '#ffffff', q: '#f080a0', J: '#c8a060',
});

// =====================================================================
// THE STALLHOLDERS (the festival night, Whitewall)
// =====================================================================
// The goldfish stall: a black cat who has run a tub of goldfish for years and
//   never eaten one; proud of the Duchess. A paper scoop and a bag with a fish.
// The ring toss: a rabbit, rope rings over her arm, cheerful, thrown by Ves.
// The top duel: an old akita, gruff, arms folded; his top, the Widow, at his belt.
// The cork-gun gallery: a weasel, worried, cork gun on his shoulder.
// Shaved ice: a stoat in his white winter coat, a towel round his neck.
// The prize booth: a pheasant with a prize rosette.
cast('goldfish_stall', {
  name: 'The goldfish stallholder', kind: 'cat', tail: 'cat', eye: 'cat', coat: 7, legs: 'split', stripes: true,
  head(x) { headband(x, x.hy - 2, { col: 'H', lo: 'h' }); },
  item(x) {
    const { c, cx, top, back, side } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 6 });
    // The water bag with a goldfish in it.
    c.ell(hx + 0.5, hy2 + 2.5, 1.8, 2, 'b', 'B', 'b'); c.px(hx + 1, hy2 + 3, 'O'); c.px(hx, hy2 + 2, 'O'); c.px(hx + 0.5, hy2, 'U');
    // The paper scoop in the other hand.
    if (!side) { const lx = Math.round(cx - x.half(top + 1) - 2); c.rect(lx, top + 6, 1, 3, 'J'); c.ell(lx, top + 4.5, 1.6, 1.6, 'U'); c.px(lx, top + 4.5, 'm'); }
  },
}, {
  F: '#2e2a36', f: '#4a4456', D: '#1c1a22', i: '#f2eee6', I: '#c8c2b6', P: '#f0a0b0', E: '#f2d040', m: '#f2ecdc',
  R: '#3a7ab8', r: '#a8d0f0', Q: '#285a8a', V: '#3a3438', v: '#26222a', u: '#f4f0e6', O: '#f08030', o: '#b85a18',
  H: '#f4f0e6', h: '#c8c2b6', b: '#a8d8f0', B: '#e0f4ff', U: '#f4f0e6', J: '#c8a060',
});
cast('ring_stall', {
  name: 'The ring-toss stallholder', kind: 'rabbit', flop: true, bow: true, petals: [[-3, 2], [3, 3], [-1, 8], [2, 9]],
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 3 });
    [0, 1, 2].forEach((i) => { c.ell(hx + 0.5, hy2 + 1 + i, 1.6, 2.2, 'J'); c.ell(hx + 0.5, hy2 + 1 + i, 0.6, 1.2, '.'); });
    c.ell(hx + 0.5, hy2 + 3, 1.6, 2.2, 'J'); c.ell(hx + 0.5, hy2 + 3, 0.5, 1, 'j');
  },
}, {
  F: '#d8b894', f: '#f0d8b8', D: '#a6845e', i: '#faf2e6', I: '#d6c8b0', P: '#f0a0a8',
  R: '#f0c040', r: '#f8dc80', Q: '#c09018', u: '#fff8e8', O: '#c84a3a', o: '#903028', J: '#c8a468', j: '#8a6a38', p: '#ffffff', q: '#e86a5a',
});
cast('top_stall', {
  name: 'The top-duel stallholder', kind: 'dog', tail: 'curl', arms: 'fold', coat: 8, legs: 'split', eye: 'calm',
  head(x) { headband(x, x.hy - 1.8, { col: 'H', lo: 'h' }); brows(x, 'cross', 'D', 2); },
  over(x) {
    const { c, cx, top, front, side } = x;
    if (x.back) return;
    // The Widow, black with a red band, hung at his belt.
    const tx = side ? cx + 1 : cx - 3;
    c.ell(tx, top + 7.5, 1.6, 1.3, 'Z'); c.rect(Math.round(tx - 1), top + 7, 3, 1, 'X'); c.px(Math.round(tx), top + 9, 'Z');
  },
}, {
  F: '#d88a44', f: '#eeaa66', D: '#9e5a26', i: '#f6ecda', I: '#d0c2a8',
  R: '#5a5a62', r: '#76767e', Q: '#3c3c44', V: '#2e2e34', v: '#1e1e24', u: '#e8e2d4', O: '#a8342a', o: '#7a2018',
  H: '#2a2a30', h: '#14141a', Z: '#1e1a20', X: '#d0402e',
});
cast('gallery_stall', {
  name: 'The cork-gun stallholder', kind: 'weasel', tail: 'stub', coat: 7, legs: 'split', openCoat: true,
  head(x) { brows(x, 'worried', 'D', 2); },
  item(x) {
    const { c, cx, top, back, side } = x;
    // The cork gun over his shoulder.
    const sx = side ? cx - 4 : back ? cx - 4 : cx + 4;
    c.line(Math.round(sx), top - 4, Math.round(sx + (back ? -1 : 1) * 2), top + 5, 'J');
    c.rect(Math.round(sx), top - 5, 1, 1, 'Z');
  },
  after(x) { if (x.front) x.c.px(Math.round(x.cx + 5), Math.round(x.hy - 1), 'b'); },
}, {
  F: '#9a6a3c', f: '#bc8a58', D: '#6a4422', i: '#f2e4c4', I: '#cdbb98', b: '#a8e0ff',
  R: '#a03a3a', r: '#c45656', Q: '#742424', V: '#4a3a30', v: '#30261e', u: '#f0e8d8', O: '#2e2a2e', o: '#1a181c', J: '#8a6038', Z: '#2e2a2e',
});
cast('ice_stall', {
  name: 'The shaved-ice seller', kind: 'weasel', tail: 'stoat', bow: false,
  head(x) {
    const { c, cx, hy, front } = x;
    if (front) { c.px(Math.round(cx - 1), Math.round(hy + 3.4), 'n'); c.px(Math.round(cx), Math.round(hy + 3.8), 'n'); c.px(Math.round(cx + 1), Math.round(hy + 3.4), 'n'); }
  },
  over(x) {
    // A striped towel round his neck.
    const { c, cx, top, front } = x;
    c.rect(Math.round(cx - 3), top - 1, 7, 1, 'A'); c.rect(Math.round(cx - 3), top, 7, 1, 'a');
    if (front) c.rect(Math.round(cx - 3), top + 1, 2, 3, 'A');
  },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.rect(hx - 1, hy2, 3, 2, 'U'); c.ell(hx, hy2 - 1, 2, 1.6, 'w'); c.px(hx - 1, hy2 - 1, 'X'); c.px(hx, hy2 - 2, 'X'); c.px(hx + 1, hy2 - 1, 'B');
  },
}, {
  F: '#f6f4f0', f: '#ffffff', D: '#c8c6d0', i: '#fffef8', I: '#dedad0', n: '#221820',
  R: '#8ec8e8', r: '#b8e0f4', Q: '#5e9ac0', u: '#ffffff', O: '#3a6a9a', o: '#26486e',
  A: '#f0f0f0', a: '#e05050', U: '#d8e8f0', X: '#f05a7a', B: '#5ab0f0',
});
cast('prize_stall', {
  name: 'The prize-booth keeper', kind: 'bird', bird: { mask: true, tufts: true }, tail: 'pheasant', coat: 8, legs: 'split',
  hand: 'D', handLo: 'h', headR: [4.6, 4.2],
  over(x) {
    // The white ring round his neck.
    const { c, cx, top } = x;
    for (let xx = Math.round(cx - 3); xx <= Math.round(cx + 3); xx++) c.on(xx, top - 1, 'i');
  },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 4 });
    c.ell(hx + 0.5, hy2, 1.8, 1.8, 'X'); c.px(hx + 0.5, hy2, 'Y'); c.rect(hx, hy2 + 2, 1, 2, 'X'); c.rect(hx + 1, hy2 + 2, 1, 3, 'x');
  },
}, {
  F: '#2e7a5e', f: '#46a07e', D: '#1e5440', i: '#f4efe4', X: '#d83a30', x: '#a02a22', Y: '#f2d48a', y: '#c8a860', h: '#4a3420',
  R: '#8a5a32', r: '#a8784c', Q: '#64401e', V: '#4a3a30', v: '#30261e', u: '#f0e8d8', O: '#2e7a5e', o: '#1e5440',
});

// =====================================================================
// THE GATE-TENDERS (Pilgrims' Foot)
// =====================================================================
// Three snow monkeys who paint the mountain's two thousand gates red, one a
// day, and will never finish, and are proud of it.
//   the old one: white with age, gleeful, a big brush and a pot of red.
//   the middle one: strong and steady, a coil of rope and a pilgrim's hook.
//   the youngest: small and kind, paints the knee-high gates; red on his nose.
const MONKEY = { F: '#8a7a6c', f: '#aa9a8a', D: '#5e5046', X: '#e88a86', Z: '#b85a5a' };
cast('gate_tender_old', {
  name: 'The old gate-tender', kind: 'macaque', tail: 'stub', arms: 'tied', tasuki: 'X', coat: 8, legs: 'split', eye: 'calm', lid: 'f',
  head(x) {
    const { c, cx, hy, front } = x;
    if (front) { c.px(Math.round(cx - 1), Math.round(hy + 3), 'Z'); c.rect(Math.round(cx - 1), Math.round(hy + 3), 3, 1, 'n'); }
  },
  item(x) {
    const { c, cx, top, back, side } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 6 });
    // The pot of red in one hand, the brush up in the other.
    c.rect(hx - 1, hy2, 3, 3, 'G'); c.rect(hx - 1, hy2, 3, 1, 'X'); c.px(hx + 1, hy2 + 2, 'g');
    if (!side) { const lx = Math.round(cx - x.half(top + 1) - 2); c.line(lx, top + 6, lx - 1, top - 2, 'J'); c.rect(lx - 2, top - 4, 2, 2, 'X'); }
  },
}, {
  F: '#e6e0d8', f: '#fffaf2', D: '#b4aca0', X: '#e88a86', Z: '#b85a5a',
  R: '#6a5a8a', r: '#8676a6', Q: '#4a3e66', V: '#3e3a48', v: '#28242e', u: '#f0e8d8', O: '#c03030', o: '#882020', J: '#8a6038',
});
cast('gate_tender', {
  name: 'The gate-tender', kind: 'macaque', tail: 'stub', arms: 'tied', coat: 8, legs: 'split', w: 18,
  over(x) {
    // A coil of rope over the shoulder and across the chest.
    const { c, cx, top, back, side } = x;
    if (side) { c.ell(cx - 0.5, top + 3, 3, 3.4, 'Y'); c.ell(cx - 0.5, top + 3, 1.6, 2, 'R'); return; }
    const d = back ? -1 : 1;
    c.line(Math.round(cx - 3 * d), top, Math.round(cx + 3 * d), top + 6, 'Y'); c.line(Math.round(cx - 3 * d), top + 1, Math.round(cx + 3 * d), top + 7, 'y');
  },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 6 });
    c.rect(hx, hy2 - 1, 1, 4, 'Z'); c.px(hx + 1, hy2 + 3, 'Z'); c.px(hx + 2, hy2 + 2, 'Z');
  },
}, {
  ...MONKEY, R: '#c04a3a', r: '#d8685a', Q: '#8a3026', V: '#3e3a48', v: '#28242e', u: '#f0e8d8', O: '#3e3a48', o: '#28242e',
  Y: '#d8c08a', y: '#a88c5a', Z: '#4a4652',
});
cast('gate_tender_young', {
  name: 'The young gate-tender', kind: 'macaque', tail: 'stub', w: 14, h: 19, top: 10, neck: 4, eye: 'big', coat: 6, legs: 'split',
  head(x) { const { c, cx, hy, front, side } = x; if (front) c.px(Math.round(cx), Math.round(hy + 1.8), 'R'); if (side) c.px(Math.round(cx + 4), Math.round(hy + 1.6), 'R'); },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.line(hx, hy2, hx + 1, hy2 - 3, 'J'); c.px(hx + 1, hy2 - 4, 'R');
  },
}, {
  ...MONKEY, F: '#9a8a7a', R: '#c04a3a', r: '#d8685a', Q: '#8a3026', V: '#5a4e44', v: '#3e342c', u: '#f0e8d8', O: '#e0b84a', o: '#a8822a', J: '#c8a060',
});

// =====================================================================
// PETALFORD'S FOLK
// =====================================================================
// The town has been ready for a hundred years and can't stop welcoming.
//   the townswoman: kind and practical, pushes rice cakes on everyone; a pink
//     kimono with blossom on it and a plate of rice cakes.
//   the townsman: easily delighted ("Modest, too!"), a skewer of
//     three-coloured dumplings held up.
//   the speech-giver: a very old owl in his best black coat, and a speech on a
//     scroll so long it reaches the floor.
//   the bandleader: a round bear with a small drum at his belly.
//   a paddy farmer (a frog under a straw hat, a basket of greens on his back),
//   a mother (a mouse) with the baby on her back, and three petal-race kids:
//   a rabbit in the straw hat she's "allowed", a mouse with a petal he says
//   he caught, a little tanuki girl with a goldfish in a bag.
cast('townswoman', {
  name: 'Townswoman', kind: 'rabbit', bow: true, petals: [[-3, 1], [2, 2], [-2, 6], [3, 7], [0, 9], [-3, 10]],
  item(x) {
    const { c, cx, top, back, side } = x;
    if (back) return;
    const px = side ? cx + 3 : cx;
    c.rect(Math.round(px - 3), top + 5, 7, 1, 'U'); c.rect(Math.round(px - 2), top + 6, 5, 1, 'u');
    [-2, 0, 2].forEach((d) => c.px(Math.round(px + d), top + 4, 'w'));
    c.px(Math.round(px - 1), top + 3, 'w'); c.px(Math.round(px + 1), top + 3, 'p');
  },
}, {
  F: '#f2ece4', f: '#ffffff', D: '#c8bcb2', i: '#fffaf4', I: '#dcd0c4', P: '#f0a0b0',
  R: '#f0a8c0', r: '#f8c8d8', Q: '#c87898', u: '#fff4f0', O: '#7a4a8a', o: '#563266', U: '#7a5a3a', p: '#ffffff', q: '#d0507a',
});
cast('townsman', {
  name: 'Townsman', kind: 'dog', tail: 'curl', coat: 8, legs: 'split', openCoat: true,
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 4 });
    c.line(hx, hy2 + 1, hx, hy2 - 7, 'J');
    c.rect(hx - 1, hy2 - 7, 2, 2, 'p'); c.rect(hx - 1, hy2 - 5, 2, 2, 'w'); c.rect(hx - 1, hy2 - 3, 2, 2, 'g');
  },
}, {
  F: '#d8964e', f: '#f0b670', D: '#a0642a', i: '#f8eedc', I: '#d6c6a8',
  R: '#4a8a5a', r: '#6aaa78', Q: '#2e6440', V: '#3e3a48', v: '#28242e', u: '#f0e8d8', O: '#e0b84a', o: '#a8822a', J: '#c8a060', g: '#8ac06a', p: '#f8a8c0',
});
cast('speech_giver', {
  name: 'The speech-giver', kind: 'owl', eye: 'calm', lid: 'f', coat: 7, arms: 'none', w: 18, h: 25, top: 13,
  over(x) {
    // The crest on the black coat, and the striped hakama.
    const { c, cx, top, front, back, hem } = x;
    if (front) { c.px(Math.round(cx - 3), top + 1, 'u'); c.px(Math.round(cx + 3), top + 1, 'u'); }
    if (back) c.px(Math.round(cx), top + 1, 'u');
    for (let y = top + 8; y < hem; y++) for (let xx = 0; xx < x.W; xx += 2) if (c.get(xx, y) === 'V') c.px(xx, y, 'v');
  },
  item(x) {
    // The speech: unrolled from both hands, down to the floor and along it.
    const { c, cx, top, H, front, back, side } = x;
    if (back) return;
    const sx = side ? cx + 3 : cx - 1;
    c.rect(Math.round(sx - 2), top + 3, side ? 3 : 5, 1, 'R');
    c.rect(Math.round(sx - 1), top + 3, 3, 1, 'f');
    c.rect(Math.round(sx), top + 4, 2, H - top - 5, 'U'); c.rect(Math.round(sx + 1), top + 4, 1, H - top - 5, 'u');
    c.rect(Math.round(sx), H - 1, side ? 5 : 6, 1, 'U');
    for (let y = top + 5; y < H - 2; y += 2) c.px(Math.round(sx), y, 'n');
  },
}, {
  F: '#a8946e', f: '#c8b490', D: '#76664a', i: '#f0e6d0', I: '#c8bca4', E: '#f0b030', Y: '#d8b878', y: '#a08850',
  R: '#2a2630', r: '#403a48', Q: '#1a1720', V: '#8a8690', v: '#5e5a66', u: '#f4f0e6', O: '#2a2630', o: '#1a1720', U: '#f4ecd6',
});
cast('bandleader', {
  name: 'The bandleader', kind: 'bear', w: 18, round: 6, coat: 8, legs: 'split', arms: 'tied',
  head(x) { headband(x, x.hy - 2.4, { col: 'H', lo: 'h' }); },
  item(x) {
    const { c, cx, top, back, side, p } = x;
    if (back) return;
    // The small drum at his belly, sticks up.
    const dx = side ? cx + 3.5 : cx;
    c.ell(dx, top + 6, side ? 1.6 : 3.4, 2, 'U', 'w', 'u'); c.rect(Math.round(dx - (side ? 1 : 3)), top + 6, side ? 3 : 7, 2, 'X'); c.rect(Math.round(dx - (side ? 1 : 3)), top + 7, side ? 3 : 7, 1, 'x');
    const t = p.t ?? 0;
    if (!side) { c.line(Math.round(cx - 4), top + 4, Math.round(cx - 6), top + (t === 2 ? 2 : 0), 'J'); c.line(Math.round(cx + 4), top + 4, Math.round(cx + 6), top + (t === 2 ? 0 : 2), 'J'); }
  },
}, {
  F: '#7a5236', f: '#9a6e4c', D: '#523420', i: '#d8b890', I: '#b0906a',
  R: '#c8402e', r: '#e06a50', Q: '#902a1e', V: '#2e2a30', v: '#1e1a20', u: '#f4f0e6', O: '#2e2a30', o: '#1e1a20',
  H: '#f4f0e6', h: '#c8c2b6', U: '#f2e6c8', X: '#a8342a', x: '#702018', J: '#d8b070',
});
cast('paddy_farmer', {
  name: 'Paddy farmer', kind: 'frog', coat: 7, legs: 'split', feet: 'bare', arms: 'hang',
  behind(x) {
    // A basket of greens on his back.
    const { c, cx, top, front, side } = x;
    if (x.back) return;
    const bx = side ? cx - 4.5 : cx;
    c.rect(Math.round(bx - (side ? 2 : 4)), top - 3, side ? 4 : 9, 6, 'U'); c.rect(Math.round(bx - (side ? 2 : 4)), top - 4, side ? 4 : 9, 1, 'g');
    if (front) { c.px(Math.round(bx - 3), top - 5, 'g'); c.px(Math.round(bx + 3), top - 5, 'g'); }
  },
  backOver(x) {
    const { c, cx, top } = x;
    c.rect(Math.round(cx - 4), top - 2, 9, 8, 'U'); for (let y = top - 1; y < top + 6; y += 2) c.rect(Math.round(cx - 4), y, 9, 1, 'u');
    c.rect(Math.round(cx - 4), top - 3, 9, 1, 'g'); c.px(Math.round(cx - 2), top - 4, 'g'); c.px(Math.round(cx + 2), top - 4, 'g');
  },
  head(x) { strawHat(x, { wide: 14, lift: 0 }); },
}, {
  F: '#7ab04e', f: '#9ccc6a', D: '#4e8030', i: '#e8f0c0', I: '#c0cc94',
  R: '#5a6a8a', r: '#7686a6', Q: '#3e4a66', V: '#5a6a8a', v: '#3e4a66', u: '#e8e2d4', O: '#8a6a40', o: '#5e4426',
  H: '#e2c27a', L: '#f2dc9e', h: '#b0904a', U: '#b08a52', g: '#6ab048',
});
cast('mother', {
  name: 'Mother with a baby', kind: 'mouse', tail: 'mouse', bow: false, arms: 'hang',
  behind(x) {
    const { c, cx, hy, front, side } = x;
    if (x.back) return;
    // The baby looking over her shoulder.
    const bx = side ? cx - 4 : cx + 4.5;
    c.ell(bx, hy + 1.5, 2.4, 2.2, 'F', 'f', 'D'); c.ell(bx - 1.6, hy - 0.4, 1.1, 1.1, 'F'); c.ell(bx + 1.6, hy - 0.4, 1.1, 1.1, 'F');
    if (front) { c.px(Math.round(bx - 1), Math.round(hy + 1.5), 'n'); c.px(Math.round(bx + 1), Math.round(hy + 1.5), 'n'); c.px(Math.round(bx), Math.round(hy + 2.5), 'P'); }
  },
  backOver(x) {
    // The baby in its sling, from behind.
    const { c, cx, top, hy } = x;
    c.ell(cx, top + 4, 3.4, 3.6, 'S', 's', 'z');
    c.ell(cx, hy + 3, 2.4, 2.2, 'F', 'f', 'D'); c.ell(cx - 1.8, hy + 1.2, 1.1, 1.1, 'F'); c.ell(cx + 1.8, hy + 1.2, 1.1, 1.1, 'F');
  },
  over(x) {
    // The sling's straps.
    const { c, cx, top, front } = x;
    if (front) { c.line(Math.round(cx - 3), top, Math.round(cx + 2), top + 5, 'S'); c.line(Math.round(cx + 3), top, Math.round(cx - 2), top + 5, 'S'); }
  },
}, {
  ...MOUSE, F: '#b8a48c', f: '#d8c4ac', D: '#86725c',
  R: '#6a8ab0', r: '#8aa8cc', Q: '#4a6a90', u: '#f0eee6', O: '#e0b84a', o: '#a8822a', S: '#d8a070', s: '#f0c090', z: '#a87040',
});
const KID = { w: 14, h: 18, top: 9, neck: 3.8, eye: 'big', shoulders: 3, flare: 3.8, sleeve: 4, obiAt: 3 };
cast('petal_kid_rabbit', {
  ...KID, name: 'Petal-race kid (the one with the hat)', kind: 'rabbit', earH: 4, bow: true,
  head(x) {
    // The straw hat she's allowed: a flat round one, tied under the chin.
    const { c, cx, hy, side } = x;
    const ox = side ? 0.5 : 0;
    c.rect(Math.round(cx + ox - 4), Math.round(hy - 3), 9, 1, 'H'); c.rect(Math.round(cx + ox - 5), Math.round(hy - 2), 11, 1, 'h');
    c.rect(Math.round(cx + ox - 2), Math.round(hy - 4), 5, 1, 'L'); c.rect(Math.round(cx + ox - 2), Math.round(hy - 3), 5, 1, 'X');
  },
}, {
  F: '#c89a6a', f: '#e4ba8a', D: '#946a40', i: '#faf0e0', I: '#d8c6a8', P: '#f0a0a8',
  R: '#f2d24a', r: '#f8e888', Q: '#c09a20', u: '#fff8e0', O: '#d84a3a', o: '#a03028', H: '#e8c878', L: '#f8e0a0', h: '#b8964a', X: '#d84a3a',
});
cast('petal_kid_mouse', {
  ...KID, name: 'Petal-race kid (the cheat)', kind: 'mouse', tail: 'mouse', coat: 5, legs: 'split', feet: 'bare',
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 2 });
    c.px(hx, hy2 - 1, 'p'); c.px(hx + 1, hy2 - 1, 'q'); c.px(hx, hy2 - 2, 'q');
  },
}, {
  ...MOUSE, F: '#8a7e74', f: '#aca096', D: '#5e544c',
  R: '#3e7ab0', r: '#5e9ad0', Q: '#285a88', V: '#8a7e74', v: '#5e544c', u: '#f4f0e6', O: '#f4f0e6', o: '#c8c2b6',
});
cast('petal_kid_tanuki', {
  ...KID, name: 'Petal-race kid (the goldfish girl)', kind: 'tanuki', headR: [4.6, 4], bow: true, petals: [[-2, 2], [2, 4], [0, 6]],
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 4 });
    c.ell(hx + 0.5, hy2 + 2, 1.6, 1.8, 'b', 'B', 'b'); c.px(hx + 1, hy2 + 2, 'X'); c.px(hx, hy2 + 3, 'X');
  },
}, {
  F: '#9a7a56', f: '#bc9a74', D: '#664c32', M: '#3c2c24', i: '#f2e8d4', I: '#c8b898',
  R: '#e86a8a', r: '#f490aa', Q: '#b84a68', u: '#fff4f4', O: '#f4f0e6', o: '#c8c2b6', b: '#a8d8f0', B: '#e0f4ff', X: '#f08030',
});

// (draft, 5 Dec 2026) THE PETAL ROAD (chapter 7, area 1): two people on the road down into the valley.
//   the lone tea house's owner: an old calico cat, small and a bit stooped, in a plain brown kimono
//     with the sleeves tied back and an apron, who reads your mood from how you hold a cup.
//   the lookout kid at the valley gate: a young pup in a short festival coat, chewing a grass stalk,
//     bored stiff up on the gatepost until the sword goes by.
cast('tea_owner', {
  name: 'The tea-house owner', kind: 'cat', tail: 'cat', eye: 'calm', lid: 'f', stoop: 1, h: 22, top: 11, neck: 4,
  arms: 'tied', tasuki: 'X', bow: true, shoulders: 3.4, flare: 4.6,
  over(x) { apron(x, { w: 6 }); },
  head(x) {
    // The calico patches: a ginger one over one ear, a dark one by the other.
    const { c, cx, hy, front, side, back } = x;
    if (front) { c.px(Math.round(cx - 3), Math.round(hy - 2), 'O'); c.px(Math.round(cx - 2), Math.round(hy - 2), 'O'); c.px(Math.round(cx + 3), Math.round(hy - 1), 'o'); }
    if (side) { c.px(Math.round(cx + 1), Math.round(hy - 2), 'O'); c.px(Math.round(cx + 2), Math.round(hy - 2), 'O'); }
    if (back) { c.px(Math.round(cx - 2), Math.round(hy - 1), 'O'); c.px(Math.round(cx + 2), Math.round(hy - 2), 'o'); }
  },
}, {
  F: '#f2ece2', f: '#ffffff', D: '#c8bcae', i: '#fffaf2', I: '#dcd0c0', P: '#f0a0b0', E: '#b8c070',
  R: '#7a5a3e', r: '#9a7a58', Q: '#563e2a', u: '#f4ece0', O: '#e09a4a', o: '#3a2e2a', X: '#c84a3a',
  A: '#f0ead8', a: '#c8bea4', J: '#3a2a20', j: '#3a2a20',
});
cast('lookout_kid', {
  ...KID, name: 'The lookout kid', kind: 'dog', tail: 'curl', coat: 6, legs: 'split', eye: 'big',
  head(x) {
    // The grass stalk in the corner of the mouth, sticking out sideways.
    const { c, cx, hy, front, side } = x;
    if (front) { c.px(Math.round(cx + 1), Math.round(hy + 2), 'g'); c.px(Math.round(cx + 2), Math.round(hy + 2), 'g'); c.px(Math.round(cx + 3), Math.round(hy + 1), 'g'); c.px(Math.round(cx + 4), Math.round(hy + 1), 'G'); }
    if (side) { c.px(Math.round(cx + 4), Math.round(hy + 2), 'g'); c.px(Math.round(cx + 5), Math.round(hy + 1), 'g'); c.px(Math.round(cx + 6), Math.round(hy + 1), 'G'); }
  },
}, {
  F: '#e0b070', f: '#f4cc90', D: '#a8783e', i: '#faf0dc', I: '#dccaa8',
  R: '#d84a3a', r: '#f06a5a', Q: '#a03028', V: '#3e3a48', v: '#28242e', u: '#fff4e0', O: '#f4f0e6', o: '#c8c2b6',
  g: '#8ac06a', G: '#d8e090',
});

// (draft, 7 Dec 2026) PETALFORD (chapter 7, area 2): the sword teacher, the shopkeepers and the welcome committee.
//   the sword teacher (the dojo above town): a red fox swordswoman, middle-aged, quick, a show-off. Teaches by
//     beating you first and grinning about it after. A dark indigo practice top with the sleeves tied back by a
//     red cord, a red sash, black split trousers, a real sword at her hip in a red scabbard, and a wooden one she never
//     puts down: on her shoulder, spun out level, twirled upright, back on her shoulder (her standing loop).
//     Amber eyes, grey coming in at the cheeks, a lopsided grin.
//   the storekeeper: a brisk weasel in a green shop coat and apron, an abacus always in hand, a pencil behind
//     one ear.
//   the sweet-shop keeper: a round golden mouse in a pink kimono and a white headscarf, holding up a steaming
//     basket of buns.
//   the innkeeper: a round, beaming tanuki in an indigo coat with the inn's red circle on its back, a towel
//     over one shoulder, hands tucked in his sleeves.
//   the welcome committee's banner-bearer: a young white dog in an orange festival coat, a tall pink banner
//     on a bamboo pole (far too tall for him).
//   the welcome committee's singer: a grey tabby cat with her song sheet held out in front, singing, notes
//     coming off it.
nearMatch = true;
cast('dojo_teacher', {
  name: 'The sword teacher', kind: 'fox', w: 20, h: 24, top: 12, tail: 'fox', tailTip: 'i', eye: 'cat',
  coat: 6, legs: 'split', arms: 'tied', tasuki: 'X', obiAt: 5, collar: 'u', shoulders: 3.4, flare: 5.2,
  head(x) {
    const { c, cx, hy, front, side } = x;
    if (front) {
      // One brow up (she's pleased with herself), grey at the cheeks, a lopsided grin.
      c.px(Math.round(cx + 2), Math.round(hy - 2), 'D'); c.px(Math.round(cx + 3), Math.round(hy - 3), 'D');
      c.px(Math.round(cx - 4), Math.round(hy + 2), 'G'); c.px(Math.round(cx + 4), Math.round(hy + 3), 'G');
      c.px(Math.round(cx), Math.round(hy + 3), 'D'); c.px(Math.round(cx + 1), Math.round(hy + 3), 'D'); c.px(Math.round(cx + 2), Math.round(hy + 2), 'D');
    }
    if (side) { c.px(Math.round(cx + 2), Math.round(hy - 2), 'D'); c.px(Math.round(cx + 4), Math.round(hy + 3), 'D'); c.px(Math.round(cx + 1), Math.round(hy + 2), 'G'); }
  },
  over(x) {
    // The real sword at her left hip, in its red scabbard.
    const { c, cx, top, front, side } = x;
    if (front) { c.line(Math.round(cx - 2), top + 5, Math.round(cx - 6), top + 10, 'S'); c.px(Math.round(cx - 1), top + 5, 'Y'); c.px(Math.round(cx - 2), top + 4, 'k'); }
    if (side) { c.line(Math.round(cx), top + 5, Math.round(cx - 6), top + 9, 'S'); c.px(Math.round(cx + 1), top + 5, 'Y'); }
  },
  item(x) {
    // The wooden sword: on the shoulder, spun out level, upright, and back.
    const { c, back, side, p } = x;
    const t = p.t ?? 0;
    const [hx, hy2] = handAt(x, { low: 5 });
    if (back) { c.line(hx, hy2, hx + 6, hy2 - 9, 'J'); c.px(hx + 6, hy2 - 9, 'j'); return; }
    const d = side ? 1 : 1;
    const ends = [[-6, -10], [7 * d, -1], [1, -11], [-5, -10]];
    const [ex, ey] = ends[t % 4];
    c.line(hx + 1, hy2, hx + ex + 1, hy2 + ey, 'j');
    c.line(hx, hy2, hx + ex, hy2 + ey, 'J');
    c.px(hx + ex, hy2 + ey, 'j');
    c.rect(hx - 1, hy2 - (t === 1 ? 1 : 0), 2, 1, 'k');
  },
  idle: [{ t: 0 }, { t: 1 }, { t: 2, bob: 1 }, { t: 3, blink: true }],
}, {
  F: '#c8461e', f: '#e8683a', D: '#8a2e14', i: '#fbf2e6', I: '#d8c8b4', E: '#f0b030', G: '#cfc8c0',
  R: '#3a3450', r: '#544c70', Q: '#262236', V: '#1e1c28', v: '#121018', u: '#f4f0e8', O: '#c8382e', o: '#8a2418',
  X: '#e8483a', J: '#d8aa70', j: '#8a6a40', S: '#7a1c18', Y: '#d8b050', k: '#1a1220',
});
cast('storekeeper', {
  name: 'The storekeeper', kind: 'weasel', tail: 'stoat', coat: 7, legs: 'split', arms: 'none', obiAt: 4,
  over(x) { apron(x, { w: 6, mark: (mx, my) => { x.c.px(mx, my, 'a'); x.c.px(mx - 1, my + 1, 'a'); x.c.px(mx + 1, my + 1, 'a'); } }); },
  head(x) {
    // A pencil behind his ear.
    const { c, cx, hy, front, side } = x;
    if (front) c.line(Math.round(cx + 3), Math.round(hy - 3), Math.round(cx + 6), Math.round(hy - 1), 'Y');
    if (side) c.line(Math.round(cx - 2), Math.round(hy - 3), Math.round(cx - 4), Math.round(hy - 1), 'Y');
  },
  item(x) {
    // The abacus, held in front in both hands, its beads clicking along (t).
    const { c, cx, top, back, side, p } = x;
    if (back) return;
    const t = p.t ?? 0;
    const ax = side ? cx + 2 : cx - 4;
    const w = side ? 5 : 9;
    c.rect(Math.round(ax), top + 4, w, 5, 'J');
    c.rect(Math.round(ax) + 1, top + 5, w - 2, 3, 'U');
    for (let i = 0; i < w - 2; i += 2) { c.px(Math.round(ax) + 1 + i, top + 5 + ((i + t) % 3 === 0 ? 0 : 2), 'b'); c.px(Math.round(ax) + 1 + i, top + 6, 'B'); }
    c.rect(Math.round(ax) - 1, top + 6, 1, 2, 'F'); c.rect(Math.round(ax) + w, top + 6, 1, 2, 'F');
  },
  idle: [{ t: 0 }, { t: 1, blink: true }, { t: 2, bob: 1 }, { t: 3 }],
}, {
  F: '#a87848', f: '#c89a68', D: '#704a28', i: '#f4e6c8', I: '#d0bc98',
  R: '#3e6a44', r: '#5a8a5e', Q: '#2c4e32', V: '#3a3a44', v: '#26262e', u: '#f0e8d8', O: '#8a6a40', o: '#5e4426',
  A: '#e8dcc0', a: '#9a8a6a', J: '#5a3a24', U: '#2a1e1a', b: '#c8402e', B: '#e8c060', Y: '#e8c060',
});
cast('sweets_keeper', {
  name: 'The sweet-shop keeper', kind: 'mouse', w: 18, h: 22, top: 11, round: 5.4, tail: 'mouse', arms: 'none', bow: true, obiAt: 4,
  head(x) { headscarf(x, { col: 'H', lo: 'h', lit: 'L' }); },
  over(x) { apron(x, { w: 6 }); },
  item(x) {
    // The bamboo steamer, held up in both hands, its lid tipped back to show the buns.
    const { c, cx, top, back, side } = x;
    if (back) return;
    const bx = side ? cx + 3 : cx;
    const w = side ? 3 : 5;
    c.rect(Math.round(bx - w), top + 2, w * 2 + 1, 4, 'U');
    c.rect(Math.round(bx - w), top + 2, w * 2 + 1, 1, 'Z');
    c.rect(Math.round(bx - w), top + 5, w * 2 + 1, 1, 'z');
    for (let i = -w + 1; i < w; i += 2) c.px(Math.round(bx + i), top + 1, 'w');
    c.px(Math.round(bx - w - 1), top + 4, 'F'); c.px(Math.round(bx + w + 1), top + 4, 'F');
  },
  after(x) {
    const { c, cx, top, back, side, p } = x;
    if (back) return;
    const bx = side ? cx + 3 : cx;
    const t = p.t ?? 0;
    c.px(Math.round(bx - 1 + (t % 2)), top - 1, 's');
    if (t > 0) c.px(Math.round(bx + 1 - (t % 2)), top - 3, 's');
    if (t === 2) c.px(Math.round(bx), top - 5, 's');
  },
  idle: [{ t: 0 }, { t: 1, blink: true }, { t: 2, bob: 1 }, { t: 3 }],
}, {
  F: '#e0b070', f: '#f4cc90', D: '#a8783e', i: '#fff6e8', I: '#e0cfb0', P: '#f0a0a8',
  R: '#f08aa8', r: '#f8b0c4', Q: '#c05a7a', u: '#fff4f0', O: '#7a4a8a', o: '#563266',
  H: '#f8f6f0', h: '#d8d2c8', L: '#ffffff', A: '#fbf8f2', a: '#d8d2c8',
  U: '#c8a060', Z: '#e8c880', z: '#8a6a30', s: '#f4f2f8',
});
cast('innkeeper', {
  name: 'The innkeeper', kind: 'tanuki', w: 18, h: 24, top: 12, round: 6.2, eye: 'calm', lid: 'M', arms: 'fold', coat: 8, legs: 'split', obiAt: 4,
  behind(x) {
    // The big ringed tail, out behind.
    const { c, cx, top, front, side } = x;
    if (x.back) return;
    const tx = side ? cx - 6 : cx + 6.5;
    c.ell(tx, top + 8, 2.2, 3.2, 'F', 'f', 'D');
    c.rect(Math.round(tx - 2), top + 7, 4, 1, 'D'); c.rect(Math.round(tx - 2), top + 9, 4, 1, 'D');
    if (front) c.px(Math.round(tx), top + 5, 'D');
  },
  over(x) {
    // The towel over his shoulder; on his back, the inn's red circle.
    const { c, cx, top, front, back, side } = x;
    if (front) { c.rect(Math.round(cx - 5), top - 1, 3, 6, 'H'); c.rect(Math.round(cx - 5), top + 4, 3, 1, 'h'); }
    if (side) c.rect(Math.round(cx - 1), top - 1, 3, 4, 'H');
    if (back) { c.ell(cx, top + 3, 2.2, 2.2, 'X'); c.px(Math.round(cx), top + 3, 'R'); c.rect(Math.round(cx + 2), top - 1, 3, 6, 'H'); }
  },
  head(x) {
    const { c, cx, hy, front } = x;
    if (front) { c.px(Math.round(cx - 1), Math.round(hy + 3), 'I'); c.px(Math.round(cx + 1), Math.round(hy + 3), 'I'); c.px(Math.round(cx), Math.round(hy + 3.4), 'n'); }
  },
}, {
  F: '#8a7058', f: '#ab9070', D: '#5a4636', M: '#3a2c24', i: '#efe4cc', I: '#c2b090',
  R: '#33427a', r: '#46589a', Q: '#24305a', V: '#33427a', v: '#24305a', u: '#f0ece0', O: '#d8c8a0', o: '#a8987a',
  H: '#f4f2ea', h: '#cfcabe', X: '#c8382e',
});
cast('banner_bearer', {
  name: 'The banner-bearer', kind: 'dog', w: 22, dx: -3, h: 34, top: 22, tail: 'curl', coat: 7, legs: 'split', openCoat: true,
  item(x) {
    // The tall pink banner on its bamboo pole, the pole's foot on the ground beside him.
    const { c, back, side, H, p } = x;
    const [hx] = handAt(x, { low: 5 });
    const pxl = back ? hx : hx + (side ? 0 : 0);
    c.rect(pxl, 1, 1, H - 2, 'J'); c.rect(pxl, 1, 1, 1, 'j');
    for (let y = 6; y < H - 2; y += 5) c.px(pxl, y, 'j');
    // The cloth: hung from a short bar at the top, tied down the pole, its free edge rippling.
    const d = back ? -1 : 1;
    const t = p.t ?? 0;
    c.line(pxl, 2, pxl + 5 * d, 2, 'j');
    for (let y = 3; y < 17; y++) {
      const edge = pxl + (5 + ((y + t) % 4 === 0 ? 1 : 0)) * d;
      c.line(pxl + d, y, edge, y, y < 5 || y > 14 ? 'q' : 'C');
    }
    for (let y = 7; y < 13; y += 2) c.px(pxl + 3 * d, y, 'p');
  },
}, {
  F: '#f4f0e8', f: '#ffffff', D: '#c8c0b4', i: '#fffaf2', I: '#dcd4c8',
  R: '#d8642e', r: '#f08a50', Q: '#a8481e', V: '#3a3a48', v: '#26262e', u: '#fff4e0', O: '#2a2a30', o: '#1a1a20',
  J: '#b0c060', j: '#6a7a34', p: '#ee8db2', q: '#ee8db2', C: '#ffd6e4',
});
cast('song_singer', {
  name: 'The singer', kind: 'cat', tail: 'cat', eye: 'cat', bow: true, arms: 'none', petals: [[-3, 2], [2, 5], [-1, 8], [3, 10]],
  head(x) {
    // Tabby stripes on the brow, and her mouth open on a note.
    const { c, cx, hy, front, side, back } = x;
    if (front || back) { c.px(Math.round(cx - 1), Math.round(hy - 3), 'D'); c.px(Math.round(cx + 1), Math.round(hy - 3), 'D'); c.px(Math.round(cx), Math.round(hy - 2), 'D'); }
    if (front) { c.rect(Math.round(cx), Math.round(hy + 3), 2, 1, 'n'); }
    if (side) { c.px(Math.round(cx + 1), Math.round(hy - 3), 'D'); c.px(Math.round(cx + 3), Math.round(hy + 3), 'n'); }
  },
  item(x) {
    // The song sheet, held out in both hands.
    const { c, cx, top, back, side } = x;
    if (back) return;
    const sx = side ? cx + 3 : cx - 3;
    const w = side ? 3 : 7;
    c.rect(Math.round(sx), top + 2, w, 5, 'U');
    for (let y = top + 3; y < top + 7; y += 2) c.rect(Math.round(sx) + 1, y, w - 2, 1, 'N');
    c.px(Math.round(sx) - 1, top + 4, 'F'); c.px(Math.round(sx) + w, top + 4, 'F');
  },
  after(x) {
    const { c, cx, hy, back, p } = x;
    if (back) return;
    const t = p.t ?? 0;
    // A note floating up off the song.
    const nx = Math.round(cx + 4 + (t % 2));
    const ny = Math.round(hy - 1 - t);
    c.px(nx, ny, 'N'); c.px(nx + 1, ny - 1, 'N'); c.px(nx + 1, ny - 2, 'N');
  },
  idle: [{ t: 0 }, { t: 1 }, { t: 2, bob: 1 }, { t: 3, blink: true }],
}, {
  F: '#a8a49c', f: '#c8c4bc', D: '#6e6a64', i: '#f4f0ea', I: '#d4d0c8', P: '#f0a0b0', E: '#88c060',
  R: '#7ab0d8', r: '#a0cce8', Q: '#4a80a8', u: '#f8f4ec', O: '#f4d878', o: '#c8a848', U: '#f8f2e0', N: '#3a3040',
});

// (draft, 7 Dec 2026) THE PADDY STEPS' FROST-CHIPPER (area 3, ps_1): one of the mill folk, an old fawn dog (grey in the muzzle) in
// a padded indigo work coat and trousers, a pale blue towel tied over her head, her sleeves tied back, chipping the frost
// off a channel's edge with a short hand hoe. "Colder every year." Said with a shrug.
// Her standing loop (facing you) and 'c7f_frost_chipper_chip' (side on, chipping at the ground in front of
// her: hoe up, down, CHIP with ice flying, up again; 'c7f_frost_chipper_chip_left' the same turned round).
function chipHoe(x) {
  const { c, cx, top, H, back, side, p } = x;
  if (back) return;
  const t = p.t ?? 0;
  if (side) {
    // Hands together on the handle; the blade goes up over her shoulder, then down to the ground ahead.
    // t 0: raised over her head; 1: swinging forward; 2: down on the ground ahead (the chip); 3: lifting.
    const hx = Math.round(cx + 3);
    const hy = top + (t === 0 ? 1 : t === 1 ? 2 : t === 2 ? 5 : 3);
    const end = t === 0 ? [hx - 4, hy - 9] : t === 1 ? [hx + 5, hy - 7] : t === 2 ? [hx + 6, H - 2] : [hx + 5, hy - 3];
    c.line(hx, hy, end[0], end[1], 'J');
    c.line(hx + 1, hy, end[0] + 1, end[1], 'J');
    c.rect(hx - 1, hy - 1, 3, 2, 'F');
    // The blade, square to the handle's end, catching the light.
    if (t === 2) { c.rect(end[0] - 1, end[1] - 1, 4, 2, 's'); c.rect(end[0], end[1] - 1, 2, 1, 'S'); }
    else if (t === 1) { c.rect(end[0], end[1], 2, 3, 's'); c.px(end[0] + 1, end[1], 'S'); }
    else if (t === 3) { c.rect(end[0], end[1], 2, 3, 's'); c.px(end[0], end[1], 'S'); }
    else { c.rect(end[0] - 2, end[1] - 1, 3, 2, 's'); c.px(end[0] - 2, end[1] - 1, 'S'); }
    return;
  }
  // Facing you: the hoe held across in front, its blade up at her right, tapping down on t 2.
  const [hx, hy2] = handAt(x, { low: 5 });
  const down = t === 2 ? 3 : t === 1 ? 1 : 0;
  c.line(hx, hy2, hx - 5, hy2 - 5 + down * 2, 'J');
  c.rect(hx - 7, hy2 - 6 + down * 2, 3, 2, 's'); c.px(hx - 7, hy2 - 6 + down * 2, 'S');
}
const FROST_CHIPPER = {
  name: 'Frost-chipper', kind: 'dog', tail: 'curl', coat: 8, legs: 'split', arms: 'tied', tasuki: 'O',
  head(x) { headscarf(x, { col: 'H', lo: 'h', lit: 'L' }); },
  item: chipHoe,
  after(x) {
    // Ice chips flying off the strike (side on), or a puff of breath in the cold (facing you).
    const { c, cx, hy, H, side, back, p } = x;
    if (back) return;
    const t = p.t ?? 0;
    if (side && t === 2) {
      const gx = Math.round(cx + 8);
      c.px(gx + 2, H - 6, 'w'); c.px(gx - 1, H - 7, 'Z'); c.px(gx + 3, H - 8, 'Z'); c.px(gx + 1, H - 9, 'w'); c.px(gx - 2, H - 5, 'w');
    }
    if (!side && t === 3) { c.px(Math.round(cx + 3), Math.round(hy + 3), 'Z'); c.px(Math.round(cx + 4), Math.round(hy + 2), 'Z'); }
  },
  idle: [{ t: 0 }, { t: 1 }, { t: 2, bob: 1 }, { t: 3, blink: true }],
};
const FROST_CHIPPER_COLOURS = {
  F: '#a8845e', f: '#c8a47c', D: '#6e5438', i: '#f4ead8', I: '#d4c4a8',
  R: '#33427a', r: '#46589a', Q: '#24305a', V: '#3e3a48', v: '#28242e', u: '#f0e8d8', O: '#c8402e', o: '#902a1e',
  H: '#6a9cc4', L: '#8cbadc', h: '#4a7aa0', J: '#c8985c', s: '#8a8e96', S: '#c8ccd4', Z: '#d8eef8',
};
cast('frost_chipper', FROST_CHIPPER, FROST_CHIPPER_COLOURS);
const FROST_CHIP_P = pal({ ...BASE, ...FROST_CHIPPER_COLOURS });
const frostChip = (t) => FROST_CHIP_P(figure(FROST_CHIPPER, 'right', { t, bob: t === 2 ? 1 : 0 }).closed().rows());
const FROST_CHIP_FRAMES = [0, 0, 1, 2, 2, 3].map(frostChip);

// (draft, 6 Dec 2026) THE RIVER (chapter 7, area 4): the ferryman and the tea-house heron.
//   The ferryman: an old otter, a river animal who will not get in the river. Grey-brown and grizzled, the
//     grey gone right through his face, long drooping grey whiskers, heavy lids, cross brows; a battered flat
//     straw hat with a frayed brim (a straw sticking out of a hole in the crown), a straw rain cape over his
//     shoulders, a faded patched indigo work coat with a rope for a belt, trousers rolled up, bare webbed feet,
//     a thick tapering tail. Nothing like the coast's otters (the fisher in his red woolly cap and blue stripes,
//     the kid in her yellow coat) or the black Sooty Otters.
//     Looks and animations: 'c7f_ferryman' (standing, arms folded, a puff of breath in the cold), walks and
//     looks as everyone has; 'c7f_ferryman_grumble' (arms folded, tapping a foot, harrumphing);
//     'c7f_ferryman_sit' (sitting on an upturned bucket, his pole across his knees, 32 x 26: give it
//     `sprite: 'c7f_ferryman_sit'`, it's 2 tiles wide); 'c7f_ferryman_pole' / 'c7f_ferryman_pole_left' (side on,
//     poling from the back of the ferry: plant, push, push through, lift; 32 x 36, facing the way the ferry goes).
//   The tea-house heron: an old grey heron who keeps the tea house on stilts (she stands in the river
//     without a thought). White face and neck, the black stripe and long crest plume, a long yellow bill,
//     calm half-shut eyes; a plum kimono, a white apron, a gold obi; she carries a lacquered tray with two
//     steaming cups and a sweet on it. 'c7f_tea_heron' (with the tray, the cups steaming), walks and looks.
HEADS.otter = function otter(x) {
  const { c, cx, hy, back, side } = x;
  if (side) {
    c.ell(cx - 2.2, hy - 1.6, 1.2, 1.1, 'D');
    c.ell(cx + 0.6, hy + 0.4, 4.6, 3.6, 'F', 'f', 'D');
    c.ell(cx + 3.2, hy + 1.8, 2.6, 1.7, 'i', 'i', 'I');
    c.rect(Math.round(cx + 5.2), Math.round(hy + 0.8), 1, 1, 'n');
    c.px(Math.round(cx - 1), Math.round(hy - 2.4), 'G'); c.px(Math.round(cx + 1), Math.round(hy - 2.8), 'G');
    eyeSide(x, cx + 1.8, Math.round(hy - 0.2));
    return;
  }
  // Small round ears set low on a broad flat head.
  c.ell(cx - 4.6, hy - 1.4, 1.3, 1.2, 'D'); c.ell(cx + 4.6, hy - 1.4, 1.3, 1.2, 'D');
  c.ell(cx, hy + 0.4, 5.3, 3.9, 'F', 'f', 'D');
  if (back) { c.px(Math.round(cx - 1), Math.round(hy - 2), 'G'); c.px(Math.round(cx + 2), Math.round(hy - 1), 'G'); return; }
  // The grizzled pale face, the broad muzzle with its whisker pads, the nose.
  c.ell(cx, hy + 2.2, 4, 1.9, 'i', 'i', 'I');
  c.px(Math.round(cx - 2), Math.round(hy + 2.6), 'I'); c.px(Math.round(cx + 2), Math.round(hy + 2.6), 'I');
  c.rect(Math.round(cx - 1), Math.round(hy + 1), 3, 1, 'n');
  for (const [dx, dy] of [[-3, -2], [2, -2.6], [-1, -2.8], [4, -1]]) c.px(Math.round(cx + dx), Math.round(hy + dy), 'G');
  eyesFront(x, Math.round(hy - 0.2), 3);
};
AFTER.otter = (x) => {
  // Long grey whiskers, drooping.
  const { c, cx, hy, front, side } = x;
  if (front) {
    c.line(Math.round(cx - 3), Math.round(hy + 2.4), Math.round(cx - 7), Math.round(hy + 3.6), 'm');
    c.line(Math.round(cx - 3), Math.round(hy + 3.2), Math.round(cx - 6), Math.round(hy + 4.8), 'm');
    c.line(Math.round(cx + 3), Math.round(hy + 2.4), Math.round(cx + 7), Math.round(hy + 3.6), 'm');
    c.line(Math.round(cx + 3), Math.round(hy + 3.2), Math.round(cx + 6), Math.round(hy + 4.8), 'm');
  }
  if (side) { c.line(Math.round(cx + 4), Math.round(hy + 2.4), Math.round(cx + 7), Math.round(hy + 3.8), 'm'); c.line(Math.round(cx + 3), Math.round(hy + 3), Math.round(cx + 5), Math.round(hy + 4.6), 'm'); }
};
HEADS.heron = function heron(x) {
  const { c, s, cx, hy, top, back, side } = x;
  // The long white neck down to the collar.
  c.rect(Math.round(cx - 1 + (side ? 0.5 : 0)), Math.round(hy + 2), side ? 2 : 3, Math.max(1, Math.round(top - hy - 1)), 'i');
  if (side) {
    c.ell(cx + 0.5, hy, 3.2, 2.6, 'F', 'f', 'D');
    c.ell(cx + 1, hy + 0.6, 2.2, 1.8, 'i');
    c.rect(Math.round(cx - 2), Math.round(hy - 2), 5, 1, 'H');
    c.line(Math.round(cx - 2), Math.round(hy - 1.6), Math.round(cx - 6), Math.round(hy + 0.6), 'H');
    c.rect(Math.round(cx + 3.4), Math.round(hy + 0.4), 5, 1, 'Y'); c.rect(Math.round(cx + 3.4), Math.round(hy + 1.4), 4, 1, 'y');
    eyeSide(x, cx + 1.2, Math.round(hy));
    return;
  }
  c.ell(cx, hy, 3.4, 2.8, 'F', 'f', 'D');
  c.rect(Math.round(cx - 2), Math.round(hy - 2.6), 5, 1, 'H');
  // The crest plume, trailing off behind to one side.
  c.line(Math.round(cx + 2), Math.round(hy - 2), Math.round(cx + 6), Math.round(hy - 0.6), 'H');
  c.line(Math.round(cx + 2), Math.round(hy - 1.6), Math.round(cx + 5), Math.round(hy + 0.6), 'H');
  if (back) return;
  c.ell(cx, hy + 0.8, 2.4, 1.6, 'i');
  // The bill, pointing down from the front.
  c.rect(Math.round(cx - 0.5), Math.round(hy + 1.2), 2, 3, 'Y'); c.px(Math.round(cx + 0.5), Math.round(hy + 4), 'y');
  eyesFront(x, Math.round(hy), s.eyeGap ?? 3);
};

// His hat: a battered flat straw hat, wide frayed brim, a dark band, a straw poking out of a hole in the crown.
function flatStraw(x, { tilt = 0 } = {}) {
  const { c, cx, hy, side, back } = x;
  const ox = side ? 0.5 : 0;
  const by = Math.round(hy - 3 + (tilt ? 0 : 0));
  const half = side ? 6 : 7;
  for (let i = -half; i <= half; i++) {
    const frayed = (i * 7 + 3) % 5 === 0;
    c.px(Math.round(cx + ox + i), by + (tilt && i > 0 ? -1 : 0), frayed ? 'y' : 'Y');
    if (!frayed && Math.abs(i) < half) c.px(Math.round(cx + ox + i), by + 1 + (tilt && i > 0 ? -1 : 0), 'y');
  }
  c.rect(Math.round(cx + ox - 3), by - 3, 7, 3, 'Y');
  c.rect(Math.round(cx + ox - 3), by - 3, 7, 1, 'L');
  c.rect(Math.round(cx + ox - 3), by - 1, 7, 1, 'h');
  if (!back) { c.px(Math.round(cx + ox + 1), by - 2, 'y'); c.line(Math.round(cx + ox + 1), by - 3, Math.round(cx + ox + 3), by - 5, 'L'); }
}
// His straw rain cape over his shoulders: straw hanging in streaks to the elbow.
function rainCape(x) {
  const { c, cx, top, side, back } = x;
  const half = side ? 4 : 5.5;
  for (let y = top; y < top + 5; y++) {
    const w = half + (y - top) * 0.25;
    for (let xx = Math.round(cx - w - (side ? 0.5 : 0)); xx <= Math.round(cx + w - (side ? 0.5 : 0)); xx++) {
      const streak = (xx * 3 + (y > top + 3 ? 1 : 0)) % 4 === 0;
      c.px(xx, y, y === top + 4 ? ((xx % 2) ? 'y' : '.') : streak ? 'y' : y === top ? 'L' : 'Y');
    }
  }
  if (!back && !side) c.rect(Math.round(cx - 1), top, 3, 1, 'h');
}
// His tail: thick at the root, tapering, curving out at the side (from the front) or behind (from the side).
function otterTail(x) {
  const { c, cx, hem, side, back } = x;
  if (back) return;
  if (side) { c.thick(Math.round(cx - 4), hem - 2, Math.round(cx - 8), hem, 3, 'F'); c.line(Math.round(cx - 8), hem, Math.round(cx - 10), hem, 'D'); return; }
  c.thick(Math.round(cx + 4), hem - 1, Math.round(cx + 7), hem, 3, 'F'); c.px(Math.round(cx + 8), hem, 'D');
}
function otterTailBack(x) {
  const { c, cx, hem } = x;
  c.thick(Math.round(cx), hem - 6, Math.round(cx + 1), hem, 3, 'F'); c.px(Math.round(cx + 1), hem + 1, 'D');
}
const FERRYMAN = {
  name: 'The ferryman', kind: 'otter', coat: 8, legs: 'split', feet: 'bare', arms: 'fold', eye: 'calm', lid: 'D',
  shoulders: 3.8, flare: 4.6, stoop: 0.5,
  behind: otterTail,
  backOver: otterTailBack,
  over(x) {
    const { c, cx, top, front, back } = x;
    // A patch on the coat, the rope belt's knot.
    if (front) { c.rect(Math.round(cx - 3), top + 8, 2, 2, 'P'); c.px(Math.round(cx - 3), top + 8, 'p'); }
    if (back) c.rect(Math.round(cx + 1), top + 7, 2, 2, 'P');
    rainCape(x);
  },
  head(x) {
    brows(x, 'cross', 'B', 3);
    flatStraw(x, { tilt: x.p.tilt });
  },
  after(x) {
    // His breath, showing in the cold, now and then (or a harrumph).
    const { c, cx, hy, side, back, p } = x;
    if (back) return;
    const t = p.t ?? 0;
    if (t === 2 || p.huff) {
      const bx = side ? Math.round(cx + 6) : Math.round(cx + 2);
      const by = Math.round(hy + 3);
      c.px(bx, by, 'Z'); c.px(bx + 1, by - 1, 'Z'); c.px(bx + 2, by - 1, 'w');
      if (p.huff) { c.px(bx - 4, by, 'Z'); c.px(bx - 5, by - 1, 'Z'); }
    }
  },
  idle: [{ t: 0 }, { t: 0, blink: true }, { t: 1, bob: 1 }, { t: 2 }],
};
const FERRYMAN_COLOURS = {
  F: '#6e5a48', f: '#8e7a66', D: '#4a3c30', i: '#d8d0c2', I: '#aaa092', G: '#b4aea4', m: '#c4c0b8', B: '#dcd8d0',
  R: '#4e5e7e', r: '#64769a', Q: '#36425a', V: '#5a5040', v: '#3e3628', u: '#c8c0ae', O: '#a08a5a', o: '#6e5c3a',
  Y: '#c4a65a', y: '#8a6c34', L: '#dcc27a', h: '#5a3e22', P: '#8a5a3a', p: '#a87a52', Z: '#e4eef4',
  J: '#8a6a3a', j: '#b8965e',
};
cast('ferryman', FERRYMAN, FERRYMAN_COLOURS);
const FERRY_P = pal({ ...BASE, ...FERRYMAN_COLOURS });
// Grumbling: arms folded, a foot tapping, a harrumph of breath.
const FERRY_GRUMBLE = [{ t: 0 }, { t: 1, step: 1, huff: true }, { t: 0, blink: true }, { t: 3, step: 1, huff: true }]
  .map((p) => FERRY_P(figure(FERRYMAN, 'down', p).closed().rows()));
// Lay a figure's drawing (a Cv) onto another at (ox, oy): only what's drawn.
function laid(dst, src, ox, oy, rows = src.h) {
  for (let y = 0; y < Math.min(rows, src.h); y++) for (let x = 0; x < src.w; x++) { const v = src.g[y][x]; if (v !== '.') dst.px(x + ox, y + oy, v); }
}
// Sitting on an upturned bucket, the pole across his knees, his hands on it.
function ferrymanSit(p = {}) {
  const S = { ...FERRYMAN, arms: 'none' };
  const fig = figure(S, 'down', p);
  const c = new Cv(32, 26);
  // The bucket, his legs bent forward off it, his bare feet, his tail curled round the bucket.
  c.rect(11, 19, 10, 7, 'J'); c.rect(11, 19, 10, 1, 'j');
  for (let x = 12; x < 21; x += 3) c.rect(x, 20, 1, 6, 'o');
  c.rect(11, 21, 10, 1, 'h'); c.rect(11, 24, 10, 1, 'h');
  c.ell(13, 19.5, 2.6, 2, 'V', 'V', 'v'); c.ell(18.5, 19.5, 2.6, 2, 'V', 'V', 'v');
  c.rect(11, 20, 4, 4, 'V'); c.rect(17, 20, 4, 4, 'V');
  c.rect(11, 23, 1, 1, 'v'); c.rect(20, 23, 1, 1, 'v');
  c.rect(10, 24, 5, 2, 'F'); c.rect(17, 24, 5, 2, 'F'); c.px(11, 25, 'D'); c.px(13, 25, 'D'); c.px(18, 25, 'D'); c.px(20, 25, 'D');
  c.thick(21, 22, 25, 24, 3, 'F'); c.thick(25, 24, 27, 22, 2, 'F'); c.px(27, 21, 'D');
  c.outline();
  // Him, from the waist up.
  laid(c, fig, 8, 1, 20);
  // The pole across his knees, out past both sides; his sleeves and hands on it.
  c.rect(0, 18, 32, 2, 'J'); c.rect(0, 18, 32, 1, 'j');
  c.rect(0, 17, 32, 1, 'k'); c.rect(0, 20, 32, 1, 'k'); c.px(0, 18, 'k'); c.px(0, 19, 'k'); c.px(31, 18, 'k'); c.px(31, 19, 'k');
  const top = fig.h - 12 + 1 + (p.bob ?? 0);
  c.thick(12, top + 1, 12, 17, 2, 'R'); c.thick(19, top + 1, 19, 17, 2, 'Q');
  c.rect(11, 17, 3, 2, 'F'); c.rect(18, 17, 3, 2, 'F');
  c.px(10, 17, 'k'); c.px(14, 17, 'k'); c.px(17, 17, 'k'); c.px(21, 17, 'k');
  // His breath in the cold on the third beat.
  if ((p.t ?? 0) === 2) { c.px(19, top - 3, 'Z'); c.px(20, top - 4, 'Z'); c.px(21, top - 4, 'w'); }
  return FERRY_P(c.rows());
}
const FERRY_SIT = [{ t: 0 }, { t: 0, blink: true }, { t: 1, bob: 1 }, { t: 2 }].map(ferrymanSit);
// Poling from the back of the ferry, facing the way it goes: plant the pole, push, push through, lift it out.
function ferrymanPole(phase) {
  const S = { ...FERRYMAN, arms: 'none' };
  const p = [{ t: 0 }, { t: 1, bob: 1, step: 1 }, { t: 2, bob: 1, step: 1 }, { t: 3 }][phase];
  const fig = figure(S, 'right', p);
  const c = new Cv(32, 36);
  const ox = 10;
  const oy = 12;
  const cx = (fig.w - 1) / 2 + ox;
  const top = fig.h - 12 + oy + (p.bob ?? 0);
  // The pole, through his hands: the upper hand just in front of his chest, the lower a little further down the
  // pole; it leans further back (its foot further behind him) as he pushes through, and comes up out of the water.
  const hand = [[3, 0], [4, 2], [4, 3], [3, -2]][phase];
  const slope = [-0.3, -0.7, -1.05, -0.55][phase];
  const hx = cx + hand[0];
  const hy = top + hand[1];
  const xAt = (y) => Math.round(hx + (y - hy) * slope);
  const yTop = hy - [13, 10, 7, 12][phase];
  const yFoot = phase === 3 ? 27 : 35;
  const [x0, y0, x1, y1] = [xAt(yTop), yTop, xAt(yFoot), yFoot];
  const pole = new Cv(32, 36);
  pole.thick(x0, y0, x1, y1, 2, 'J'); pole.line(x0, y0, x1, y1, 'j');
  pole.outline();
  // He holds it on the near side: the pole over him.
  laid(c, fig, ox, oy);
  laid(c, pole, 0, 0);
  // His sleeves from the shoulder to his two hands on the pole.
  for (const y of [hy, hy + 4]) {
    const x = xAt(y);
    c.thick(Math.round(cx), top + 1, x, y, 2, 'R');
    c.px(Math.round(cx) - 1, top + 1, 'r');
    c.rect(x, y - 1, 2, 2, 'F'); c.px(x - 1, y - 1, 'k'); c.px(x + 2, y, 'k');
  }
  // A splash where it goes in, or drips as it comes out.
  if (phase === 0 || phase === 1) { c.px(x1 - 2, 35, 'Z'); c.px(x1 + 2, 34, 'w'); c.px(x1 + 3, 35, 'Z'); }
  if (phase === 3) { c.px(x1, y1 + 2, 'Z'); c.px(x1 - 1, y1 + 5, 'Z'); }
  return FERRY_P(c.rows());
}
const FERRY_POLE = [0, 1, 2, 3].map(ferrymanPole);
C7F_PROP_LOOKS.c7f_ferryman_sit = FERRY_SIT[0];
C7F_PROP_LOOKS.c7f_ferryman_pole = FERRY_POLE[0];
C7F_PROP_LOOKS.c7f_ferryman_pole_left = flip(FERRY_POLE[0]);
C7F_FOOTPRINTS.c7f_ferryman_sit = 2;
C7F_FOOTPRINTS.c7f_ferryman_pole = 2;
C7F_FOOTPRINTS.c7f_ferryman_pole_left = 2;

// The tea-house heron, with her tray.
function teaTray(x) {
  const { c, s, cx, top, front, side, back } = x;
  if (back) {
    const h = x.half(top + 1);
    c.rect(Math.round(cx - h - 2), top + 1, 2, 5, 'R'); c.rect(Math.round(cx + h), top + 1, 2, 5, 'Q');
    return;
  }
  if (side) {
    c.rect(Math.round(cx - 1.5), top + 1, 3, 4, 'R'); c.rect(Math.round(cx), top + 4, 4, 2, 'R');
    c.rect(Math.round(cx + 2), top + 6, 7, 1, 'J'); c.rect(Math.round(cx + 2), top + 7, 7, 1, 'j');
    c.rect(Math.round(cx + 3), top + 4, 2, 2, 'A'); c.rect(Math.round(cx + 6), top + 4, 2, 2, 'A');
    c.rect(Math.round(cx + 3), top + 5, 2, 1, 'a'); c.rect(Math.round(cx + 6), top + 5, 2, 1, 'a');
    c.rect(Math.round(cx + 3), top + 6, 2, 1, 'F');
    return;
  }
  // Facing you: both sleeves bent forward, the tray held level at her waist, two cups and a sweet on it.
  const h = x.half(top + 1);
  c.rect(Math.round(cx - h - 2), top + 1, 3, 5, 'R'); c.rect(Math.round(cx + h), top + 1, 3, 5, 'Q');
  c.rect(Math.round(cx - 6), top + 6, 13, 1, 'J'); c.rect(Math.round(cx - 6), top + 7, 13, 1, 'j');
  c.rect(Math.round(cx - 4), top + 4, 2, 2, 'A'); c.rect(Math.round(cx + 2), top + 4, 2, 2, 'A');
  c.px(Math.round(cx - 4), top + 4, 'G'); c.px(Math.round(cx + 2), top + 4, 'G');
  c.rect(Math.round(cx - 1), top + 5, 2, 1, 'p');
  c.rect(Math.round(cx - h - 1), top + 6, 2, 1, 'F'); c.rect(Math.round(cx + h), top + 6, 2, 1, 'F');
  void s;
}
// Her head and neck red (above the collar), and puffs of steam climbing off her crown and either side of it.
function fumeSteam(x) {
  const { c, cx, hy, top, p } = x;
  const to = { i: 'V', I: 'v', f: 'V', F: 'e' };
  for (let y = 0; y < top; y++) for (let xx = 0; xx < c.w; xx++) { const ch = c.get(xx, y); if (to[ch]) c.px(xx, y, to[ch]); }
  const k = p.fume - 1;
  for (const [dx, dy, drift, off] of [[-5, 1, -2, 0], [5, 1, 2, 2], [0, -4, 0, 1], [-3, -2, -1, 3], [3, -2, 1, 3]]) {
    const t = ((k + off) % 4) / 4;
    const px = cx + dx + drift * t * 2; const py = hy + dy - t * 9;
    const r = 0.8 + t * 1.4;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const d = Math.hypot(i, j);
      if (d > r + 0.5 || (c.get(px + i, py + j) ?? '.') !== '.') continue;
      c.px(px + i, py + j, d > r - 0.4 ? 'z' : 'Z');
    }
  }
}
const TEA_HERON = {
  name: 'The river tea-house heron', kind: 'heron', h: 26, top: 14, neck: 6.5, arms: 'none', eye: 'calm', lid: 'f',
  shoulders: 3.2, flare: 4.6, bow: true, petals: [[-3, 2], [3, 4], [-2, 9], [2, 10]],
  over(x) { apron(x, { w: 6 }); },
  item: teaTray,
  after(x) {
    // The cups steaming, quick in the cold.
    const { c, cx, top, front, side, p } = x;
    const t = p.t ?? 0;
    if (p.fume) fumeSteam(x);
    if (front) for (const [dx, o] of [[-3.5, 0], [2.5, 2]]) { const k = (t + o) % 4; c.px(Math.round(cx + dx + (k % 2)), top + 3 - k, 'Z'); if (k < 2) c.px(Math.round(cx + dx), top + 2 - k * 2, 'w'); }
    if (side) { const k = t % 4; c.px(Math.round(cx + 4 + (k % 2)), top + 3 - k, 'Z'); c.px(Math.round(cx + 7), top + 2 - ((k + 2) % 4), 'Z'); }
  },
  idle: [{ t: 0 }, { t: 1 }, { t: 2, bob: 1 }, { t: 3, blink: true }],
};
const TEA_HERON_COLOURS = {
  F: '#9aa4b0', f: '#c4ccd6', D: '#6a7480', i: '#f4f6f8', I: '#d0d6dc', Y: '#e8c040', y: '#b08a20', H: '#2a2a32', E: '#e8c040',
  R: '#8a6a9a', r: '#a888b8', Q: '#5e4870', u: '#f4f0f4', O: '#e8c060', o: '#b8962c', A: '#f4f0e6', a: '#cfc6b2',
  J: '#7a2e22', j: '#a8483a', G: '#7a8a3a', Z: '#e8eef2',
  // (draft, 7 Dec 2026) Fuming: a red face and neck, and the steam's grey rim.
  V: '#e2523c', v: '#b83a2e', e: '#9a2e2a', z: '#aab6c4',
};
cast('tea_heron', TEA_HERON, TEA_HERON_COLOURS);

// (draft, 7 Dec 2026) THE KITCHEN DOOR (rf_3's gag, scene rf_kitchen_door): Mrs Osier going off. The same heron on a taller
// canvas (8 rows of sky over her head, her feet in the same place), her head and neck red and steam puffing out of her
// head, in four frames; the cups' steam stays. 'c7f_tea_heron_fume' plays on her actor for the cross lines.
const TEA_HERON_FUME = { ...TEA_HERON, h: 34, top: 22, fume: true };
{
  const P = pal({ ...BASE, ...TEA_HERON_COLOURS });
  const fume = (k) => {
    const c = figure(TEA_HERON_FUME, 'down', { t: k, fume: k + 1 });
    return P(c.closed().rows());
  };
  C7F_TEA_HERON_FUME = Object.fromEntries([0, 1, 2, 3].map((k) => [`f${k + 1}`, fume(k)]));
}

// (draft, 7 Dec 2026) LIVID (the kitchen door's meltdown): the same heron on a wide canvas with the tray gone and both wings
// thrown out and flapping (plum sleeves, pale primaries), the feathers on her head standing up in spikes, her face and
// neck red, and bigger steam bursting off her. Four frames: 'c7f_tea_heron_rage' (the wings beat up, out, up, down).
// A teacup (a prop look, 'c7f_teacup') for flinging off the bench.
function rageWings(x) {
  const { c, cx, top, p } = x;
  const k = (p.rage ?? 1) - 1;
  // Where each wing tip goes in each frame: up high, straight out, up again, swept down.
  const tip = [[-13, -8], [-14, -2], [-11, -10], [-12, 4]][k];
  for (const sign of [-1, 1]) {
    const sx = cx + sign * 5;
    const sy = top + 2;
    const wx = cx + sign * Math.abs(tip[0]);
    const wy = top + tip[1];
    c.thick(sx, sy, wx, wy, 3, 'R');
    c.line(sx, sy + 2, wx, wy + 2, 'Q');
    c.line(sx, sy - 1, wx, wy - 1, 'r');
    // The long feathers fanned off the tip.
    for (let f = -2; f <= 2; f++) {
      const fx = wx + sign * 3;
      const fy = wy + f * 2;
      c.line(wx, wy + f, fx, fy, f % 2 ? 'u' : 'r');
    }
    // The hand at the shoulder end.
    c.rect(sx - 1, sy + 1, 2, 2, 'F');
  }
}
function rageCrest(x) {
  const { c, cx, hy } = x;
  // The feathers up on her head, standing in spikes.
  for (const [dx, h] of [[-4, 4], [-2, 6], [0, 7], [2, 6], [4, 4]]) {
    for (let j = 0; j < h; j++) c.px(cx + dx + (dx > 0 ? j * 0.3 : dx < 0 ? -j * 0.3 : 0), hy - 4 - j, j < h - 1 ? 'F' : 'f');
  }
}
function rageSteam(x) {
  const { c, cx, hy, p } = x;
  const to = { i: 'V', I: 'v', f: 'V', F: 'e' };
  for (let y = 0; y < x.top; y++) for (let xx = 0; xx < c.w; xx++) { const ch = c.get(xx, y); if (to[ch]) c.px(xx, y, to[ch]); }
  const k = (p.rage ?? 1) - 1;
  // Big puffs bursting off the crown and both sides, each swelling as it climbs.
  for (const [dx, dy, drift, off] of [[-8, 0, -4, 0], [8, 0, 4, 2], [0, -8, 0, 1], [-5, -4, -2, 3], [5, -4, 2, 3], [-9, 3, -5, 1], [9, 3, 5, 3]]) {
    const t = ((k + off) % 4) / 4;
    const px = cx + dx + drift * t * 2.5; const py = hy + dy - t * 10;
    const r = 1.4 + t * 2.4;
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const d = Math.hypot(i, j);
      if (d > r + 0.5 || (c.get(px + i, py + j) ?? '.') !== '.') continue;
      c.px(px + i, py + j, d > r - 0.5 ? 'z' : 'Z');
    }
  }
}
const TEA_HERON_RAGE = {
  ...TEA_HERON, w: 34, h: 38, top: 26, rage: true, item: rageWings, head: rageCrest,
  after(x) { rageSteam(x); },
};
{
  const P = pal({ ...BASE, ...TEA_HERON_COLOURS });
  const rage = (k) => P(figure(TEA_HERON_RAGE, 'down', { t: k, rage: k + 1 }).closed().rows());
  C7F_TEA_HERON_RAGE = Object.fromEntries([0, 1, 2, 3].map((k) => [`f${k + 1}`, rage(k)]));
  // A white teacup with a green rim and a plum-red saucer, for knocking off the bench.
  const cup = new Cv(8, 7);
  cup.rect(1, 1, 5, 4, 'A'); cup.rect(1, 1, 5, 1, 'G'); cup.rect(1, 4, 5, 1, 'a'); cup.rect(6, 2, 1, 2, 'a'); cup.rect(0, 5, 7, 1, 'J'); cup.rect(0, 6, 7, 1, 'j');
  cup.outline();
  C7F_PROP_LOOKS.c7f_teacup = P(cup.rows());
  C7F_FOOTPRINTS.c7f_teacup = 1;
}

nearMatch = false;
// =====================================================================
// WHITEWALL'S FOLK
// =====================================================================
// A castle town by the sea: a bit grander and busier than the valley.
//   a lady with a parasol (a grey-and-white cat, very particular),
//   a porter (a brown dog with a wooden box strapped to his back),
//   a fishwife (a duck, a basket of fish on her hip, loud and cheerful),
//   a dandy (a crow in a striped coat, an open fan),
//   a girl with a festival fox mask pushed up on her head (a hare).
cast('parasol_lady', {
  name: 'Lady with a parasol', kind: 'cat', tail: 'cat', eye: 'cat', bow: true, petals: [[-3, 3], [3, 5], [-1, 9], [2, 10]],
  item(x) {
    const { c, cx, top, H, back, side } = x;
    const bx = side ? cx + 3.5 : back ? cx - 5.5 : cx + 5.5;
    closedBrolly(c, bx, top - 3, H - 1);
  },
}, {
  F: '#d8d6d2', f: '#f4f2ee', D: '#9e9a96', i: '#ffffff', I: '#dad6d0', P: '#f0a0b0', E: '#7ac0e0',
  R: '#5a4a8a', r: '#7a6aaa', Q: '#3e3266', u: '#f4f0f8', O: '#e8c860', o: '#b8962c', e: '#b0a0d0', J: '#3a2a20', j: '#3a2a20',
});
cast('porter', {
  name: 'Porter', kind: 'dog', tail: 'curl', coat: 7, legs: 'split', arms: 'tied',
  behind(x) {
    const { c, cx, top, side } = x;
    if (x.back) return;
    const bx = side ? cx - 4.5 : cx;
    c.rect(Math.round(bx - (side ? 2 : 5)), top - 6, side ? 4 : 11, 8, 'U'); c.rect(Math.round(bx - (side ? 2 : 5)), top - 6, side ? 4 : 11, 1, 'u');
  },
  backOver(x) {
    const { c, cx, top } = x;
    c.rect(Math.round(cx - 5), top - 6, 11, 11, 'U'); c.rect(Math.round(cx - 5), top - 6, 11, 1, 'u'); c.rect(Math.round(cx - 5), top - 1, 11, 1, 'z'); c.rect(Math.round(cx - 1), top - 6, 2, 11, 'z');
  },
  head(x) { headband(x, x.hy - 2, { col: 'H', lo: 'h' }); },
}, {
  F: '#a06a3c', f: '#c28a58', D: '#6e4422', i: '#f2e2c4', I: '#cdb896',
  R: '#6a7a8a', r: '#8696a6', Q: '#4a5664', V: '#3e3a48', v: '#28242e', u: '#f0e8d8', O: '#3e3a48', o: '#28242e',
  U: '#b08a52', z: '#7a5a30', H: '#f4f0e6', h: '#c8c2b6',
});
cast('fishwife', {
  name: 'Fishwife', kind: 'bird', bird: { beak: 'flat' }, hand: 'F', handLo: 'D', arms: 'tied', bow: true,
  over(x) { apron(x, { w: 6 }); },
  head(x) { headscarf(x, { col: 'H', lo: 'h', lit: 'L' }); },
  item(x) {
    const { c, back, side } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.ell(hx + 1, hy2 + 1.5, 2.6, 2, 'U', 'U', 'z'); c.px(hx, hy2 - 1, 's'); c.px(hx + 1, hy2 - 1, 'S'); c.px(hx + 2, hy2 - 1, 's');
  },
}, {
  F: '#f4f0e6', f: '#ffffff', D: '#cec6b6', Y: '#f0a030', y: '#c07818',
  R: '#3e6aa0', r: '#5e8ac0', Q: '#284a78', u: '#f4f0e6', O: '#f0c040', o: '#c09018', A: '#f4efe4', a: '#cfc6b2',
  H: '#d84a3a', L: '#f06a5a', h: '#a03028', U: '#b08a52', z: '#7a5a30', s: '#c8d4e0', S: '#8898ac',
});
cast('dandy', {
  name: 'Dandy with a fan', kind: 'bird', bird: { beak: 'long' }, hand: 'F', handLo: 'D', coat: 8, legs: 'split', stripes: true,
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 3 });
    for (let i = -2; i <= 2; i++) c.line(hx, hy2, hx + i, hy2 - 4, i % 2 ? 'U' : 'u');
    c.rect(hx - 2, hy2 - 4, 5, 1, 'X');
  },
}, {
  F: '#2a2a36', f: '#44445a', D: '#16161e', Y: '#3a3a44', y: '#202028', i: '#f4f0e6',
  R: '#8a2a4a', r: '#b85a7a', Q: '#5e1a32', V: '#2a2a36', v: '#16161e', u: '#f4f0e6', O: '#e8c860', o: '#b8962c',
  U: '#f4ecd6', X: '#d84a3a',
});
cast('mask_girl', {
  name: 'Girl with a fox mask', kind: 'rabbit', earH: 5, bow: true, petals: [[-3, 2], [3, 3], [-2, 7], [2, 9]],
  head(x) {
    // The festival fox mask, pushed up to the side of her head.
    const { c, cx, hy, back, side } = x;
    const mx = side ? cx - 1.5 : back ? cx + 3 : cx - 3.5;
    c.ell(mx, hy - 2.4, 2, 1.8, 'U', 'U', 'u'); c.px(Math.round(mx - 1.5), Math.round(hy - 4), 'U'); c.px(Math.round(mx + 1.5), Math.round(hy - 4), 'U');
    if (!back) { c.px(Math.round(mx - 1), Math.round(hy - 2.6), 'X'); c.px(Math.round(mx + 1), Math.round(hy - 2.6), 'X'); c.px(Math.round(mx), Math.round(hy - 1.4), 'X'); }
  },
}, {
  F: '#b88a66', f: '#d4a886', D: '#86603e', i: '#f6ecdc', I: '#d4c4a8', P: '#f0a0a8',
  R: '#3e8a8a', r: '#5eaaaa', Q: '#286464', u: '#f4f0e6', O: '#f2a0b8', o: '#c87090', U: '#fffaf0', X: '#d83a30',
});

// (polish G, 13 Dec 2026) Two more of Whitewall's shopkeepers (they were Petalford's townsman and townswoman):
//   the armourer (a big old bear in an iron-grey coat with red lacing at the cuffs, asleep on his feet behind his
//     counter; his head nods now and then and he wakes only to haggle),
//   the grocer at the market's general store (a stout dog in a blue headscarf and apron, a long white radish
//     under her arm).
cast('ww_armourer', {
  name: 'The armourer', kind: 'bear', eye: 'shut', arms: 'fold', coat: 8, legs: 'split', obiAt: 4,
  head(x) { brows(x, 'worried', 'D', 3); },
  idle: [{ t: 0 }, { t: 0, bob: 1 }, { t: 1, bob: 1 }, { t: 2 }],
}, {
  // (Colours all borrowed from tables above: the file has no colour characters left to spare.)
  F: '#a87848', f: '#c89a68', D: '#704a28', i: '#f4e6c8', I: '#d0bc98',
  R: '#6a7a8a', r: '#8696a6', Q: '#4a5664', V: '#3a3a44', v: '#26262e', u: '#f0e8d8', O: '#a8342a', o: '#7a2018',
});
cast('ww_grocer', {
  name: 'The grocer', kind: 'dog', tail: 'curl', arms: 'none', bow: true, obiAt: 4,
  over(x) { apron(x, { w: 6 }); },
  head(x) { headscarf(x, { col: 'H', lo: 'h', lit: 'L' }); },
  item(x) {
    // A long white radish (daikon) held up in front, its leaves out at the top.
    const { c, cx, top, back, side } = x;
    if (back) return;
    const rx = side ? cx + 3 : cx + 2;
    c.thick(Math.round(rx), top + 4, Math.round(rx - 1), top + 8, 3, 'U');
    c.thick(Math.round(rx - 1), top + 8, Math.round(rx - 2), top + 10, 2, 'U');
    c.px(Math.round(rx + 1), top + 4, 'u'); c.px(Math.round(rx - 2), top + 11, 'u');
    c.px(Math.round(rx), top + 2, 'g'); c.px(Math.round(rx - 1), top + 1, 'g'); c.px(Math.round(rx + 1), top + 1, 'G');
    c.px(Math.round(rx + 2), top + 2, 'g'); c.px(Math.round(rx), top + 3, 'G'); c.px(Math.round(rx - 2), top + 2, 'G');
  },
}, {
  F: '#d8964e', f: '#f0b670', D: '#a0642a', i: '#f8eedc', I: '#d6c6a8',
  R: '#a03a3a', r: '#c45656', Q: '#742424', u: '#f0e8d8', O: '#e0b84a', o: '#a8822a', A: '#f4efe4', a: '#cfc6b2',
  H: '#3e6aa0', L: '#5e8ac0', h: '#284a78', U: '#f4f0e6', g: '#8ac06a', G: '#5a8a5e',
});

// (draft, 13 Dec 2026) The mask-makers' lane (ww_5): its two shopkeepers.
//   the mask-maker (a macaque in a dark work coat, three masks pushed up on his head one on top of another: a white
//     fox, a red demon, a cat; a carving knife in his hand),
//   the doll-painter (a round old owl in a plum coat, a brush in one hand and a red wishing doll in the other).
cast('mask_maker', {
  name: 'The mask-maker', kind: 'macaque', tail: 'stub', arms: 'tied', coat: 8, legs: 'split',
  head(x) {
    // Three masks stacked up on his head, pushed back: the fox at the bottom, the demon, the cat on top.
    const { c, cx, hy, back, side } = x;
    const mx = side ? cx - 0.5 : cx;
    [['U', 'H'], ['H', 'L'], ['u', 'H']].forEach(([fill, mark], k) => {
      const my = hy - 4.2 - k * 1.8;
      const dx = k === 1 ? (back ? -1 : 1) : 0;
      c.ell(mx + dx, my, 2.6, 1.3, fill);
      if (!back) { c.px(Math.round(mx + dx - 1), Math.round(my), mark); c.px(Math.round(mx + dx + 1), Math.round(my), mark); }
    });
    c.px(Math.round(mx - 2), Math.round(hy - 9.2), 'u'); c.px(Math.round(mx + 2), Math.round(hy - 9.2), 'u');
  },
  item(x) {
    const { c, back } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 6 });
    c.rect(hx, hy2 - 1, 1, 3, 'J'); c.px(hx, hy2 - 2, 'Y'); c.px(hx, hy2 - 3, 'Y');
  },
}, {
  ...MONKEY, R: '#3a3a44', r: '#4a5664', Q: '#26262e', V: '#5a4e44', v: '#3e342c', u: '#f0e8d8', O: '#c8a060', o: '#8a6038',
  U: '#fffaf0', H: '#d84a3a', L: '#f0c040', J: '#8a6038', Y: '#c8d4e0',
});
cast('doll_painter', {
  name: 'The doll-painter', kind: 'owl', eye: 'calm', lid: 'f', coat: 7, arms: 'tied', w: 18, h: 23, top: 11,
  item(x) {
    // A red wishing doll held up in one hand; a brush in the other, its tip red.
    const { c, cx, top, back, side } = x;
    if (back) return;
    const [hx, hy2] = handAt(x, { low: 5 });
    c.ell(hx + 1, hy2, 2, 2, 'H'); c.px(hx, hy2 - 1, 'U'); c.px(hx + 1, hy2 - 1, 'U'); c.px(hx, hy2 - 1, 'k');
    if (!side) { const lx = Math.round(cx - x.half(top + 1) - 2); c.line(lx, top + 6, lx - 1, top + 1, 'J'); c.px(lx - 1, top, 'H'); }
  },
}, {
  F: '#9a8a7a', f: '#bcb29a', D: '#76664a', i: '#f0e6d0', I: '#c8bca4', E: '#f0b030',
  R: '#56304f', r: '#7a4a72', Q: '#4a4038', V: '#3a2e2a', v: '#221820', u: '#f4f0e6', O: '#e8c860', o: '#b8962c',
  U: '#fffaf0', H: '#d84a3a', J: '#8a6038',
});

// =====================================================================
// THE DUCHESS
// =====================================================================
// The goldfish who has been in the goldfish stall's tub four years and beaten
// everybody, Ves included. Fat, orange and white, a long trailing veil of a
// tail, an expression of complete calm. She is never in a hurry.
//   C7F_DUCHESS_SPRITES        swimming about, facing right (12 x 9)
//   C7F_DUCHESS_LEFT_SPRITES   the same, facing left
//   C7F_DUCHESS_ASLEEP_SPRITES drifting, eyes shut, a bubble (the morning after)
//   C7F_DUCHESS_BOWL_SPRITES   in her bowl (16 x 16), for the umbrella twirl
const DUCHESS = pal({ ...BASE, O: '#f27a2a', o: '#ffb060', d: '#c04a14', W: '#fff4e8', b: '#bfe4f8', B: '#e8f8ff', g: '#a8d0e4', G: '#d8f0fa', z: '#7ab0d0' });
function duchess(c, x0, y0, t, { asleep = false } = {}) {
  // The veil tail: three long fins that ripple.
  const r = [0, 1, 0, -1][t % 4];
  c.line(x0 + 3, y0 + 3, x0, y0 + 1 + r, 'o'); c.line(x0 + 3, y0 + 4, x0, y0 + 4 - r, 'W'); c.line(x0 + 3, y0 + 4, x0 + 1, y0 + 7 + r, 'o');
  c.px(x0, y0 + 2 + r, 'W'); c.px(x0 + 1, y0 + 6, 'W');
  // The body: a fat little egg, orange with a white saddle.
  c.ell(x0 + 7, y0 + 4, 3.6, 2.8, 'O', 'o', 'd');
  c.rect(x0 + 6, y0 + 2, 2, 2, 'W'); c.px(x0 + 5, y0 + 3, 'W');
  c.px(x0 + 7, y0 + 7, 'o'); c.px(x0 + 6, y0 + 1 - (t % 2), 'o');
  c.outline('k');
  if (asleep) c.rect(x0 + 9, y0 + 3, 2, 1, 'n'); else { c.px(x0 + 9, y0 + 3, 'n'); c.px(x0 + 10, y0 + 3, 'n'); c.px(x0 + 9, y0 + 2, 'w'); }
  c.px(x0 + 11, y0 + 5, 'd');
}
function duchessFrame(t, o) { const c = new Cv(12, 9); duchess(c, 0, 0, t, o); return c; }
export const C7F_DUCHESS_SPRITES = { a: DUCHESS(duchessFrame(0).rows()), b: DUCHESS(duchessFrame(1).rows()), c: DUCHESS(duchessFrame(2).rows()), d: DUCHESS(duchessFrame(3).rows()) };
export const C7F_DUCHESS_LEFT_SPRITES = Object.fromEntries(Object.entries(C7F_DUCHESS_SPRITES).map(([k, v]) => [k, flip(v)]));
function asleepFrame(t) {
  const c = new Cv(12, 12);
  duchess(c, 0, 3 + (t === 2 ? 1 : 0), t === 1 || t === 3 ? 0 : 1, { asleep: true });
  if (t >= 1) c.px(10 + (t === 3 ? 1 : 0), 2 - (t - 1), 'B');
  if (t >= 2) c.px(11, 0, 'b');
  return c;
}
export const C7F_DUCHESS_ASLEEP_SPRITES = { a: DUCHESS(asleepFrame(0).rows()), b: DUCHESS(asleepFrame(1).rows()), c: DUCHESS(asleepFrame(2).rows()), d: DUCHESS(asleepFrame(3).rows()) };
function bowlFrame(t) {
  const c = new Cv(16, 16);
  c.ell(7.5, 9, 7, 6.4, 'b', 'B', 'g');
  c.rect(2, 3, 12, 2, '.');
  c.rect(3, 4, 10, 1, 'G'); c.rect(3, 5, 10, 1, 'z');
  c.outline('k');
  const fish = new Cv(12, 9); duchess(fish, 0, 0, t);
  const dx = t === 1 ? 3 : t === 3 ? 1 : 2;
  fish.rows().forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.' && ch !== 'k') c.px(dx + i, 6 + j, ch); else if (ch === 'k' && c.get(dx + i, 6 + j) !== 'k') c.px(dx + i, 6 + j, 'd'); }));
  c.px(4, 7, 'G'); c.px(4, 8, 'G');
  return c;
}
export const C7F_DUCHESS_BOWL_SPRITES = { a: DUCHESS(bowlFrame(0).rows()), b: DUCHESS(bowlFrame(1).rows()), c: DUCHESS(bowlFrame(2).rows()), d: DUCHESS(bowlFrame(3).rows()) };
Object.assign(C7F_PROP_LOOKS, {
  c7f_duchess: C7F_DUCHESS_SPRITES.a,
  c7f_duchess_asleep: C7F_DUCHESS_ASLEEP_SPRITES.a,
  c7f_duchess_bowl: C7F_DUCHESS_BOWL_SPRITES.a,
});

// =====================================================================
// THE EXPORTS (as the animations and props look for them)
// =====================================================================
const BY = Object.fromEntries(CAST.map((m) => [m.id, m]));
export const C7F_BILLET_SPRITES = BY.billet.idle;
export const C7F_BILLET_WALK_DOWN_SPRITES = BY.billet.down;
export const C7F_BILLET_WALK_UP_SPRITES = BY.billet.up;
export const C7F_BILLET_WALK_RIGHT_SPRITES = BY.billet.right;
export const C7F_BILLET_WALK_LEFT_SPRITES = BY.billet.left;
export const C7F_TEA_SISTER_1_SPRITES = BY.tea_sister_1.idle;
export const C7F_TEA_SISTER_1_WALK_DOWN_SPRITES = BY.tea_sister_1.down;
export const C7F_TEA_SISTER_1_WALK_UP_SPRITES = BY.tea_sister_1.up;
export const C7F_TEA_SISTER_1_WALK_RIGHT_SPRITES = BY.tea_sister_1.right;
export const C7F_TEA_SISTER_1_WALK_LEFT_SPRITES = BY.tea_sister_1.left;
export const C7F_CARETAKER_SPRITES = BY.caretaker.idle;
export const C7F_CARETAKER_WALK_DOWN_SPRITES = BY.caretaker.down;
export const C7F_CARETAKER_WALK_UP_SPRITES = BY.caretaker.up;
export const C7F_CARETAKER_WALK_RIGHT_SPRITES = BY.caretaker.right;
export const C7F_CARETAKER_WALK_LEFT_SPRITES = BY.caretaker.left;
export const C7F_TEA_SISTER_2_SPRITES = BY.tea_sister_2.idle;
export const C7F_TEA_SISTER_2_WALK_DOWN_SPRITES = BY.tea_sister_2.down;
export const C7F_TEA_SISTER_2_WALK_UP_SPRITES = BY.tea_sister_2.up;
export const C7F_TEA_SISTER_2_WALK_RIGHT_SPRITES = BY.tea_sister_2.right;
export const C7F_TEA_SISTER_2_WALK_LEFT_SPRITES = BY.tea_sister_2.left;
export const C7F_TEA_SISTER_3_SPRITES = BY.tea_sister_3.idle;
export const C7F_TEA_SISTER_3_WALK_DOWN_SPRITES = BY.tea_sister_3.down;
export const C7F_TEA_SISTER_3_WALK_UP_SPRITES = BY.tea_sister_3.up;
export const C7F_TEA_SISTER_3_WALK_RIGHT_SPRITES = BY.tea_sister_3.right;
export const C7F_TEA_SISTER_3_WALK_LEFT_SPRITES = BY.tea_sister_3.left;
export const C7F_CARETAKER_WIFE_SPRITES = BY.caretaker_wife.idle;
export const C7F_CARETAKER_WIFE_WALK_DOWN_SPRITES = BY.caretaker_wife.down;
export const C7F_CARETAKER_WIFE_WALK_UP_SPRITES = BY.caretaker_wife.up;
export const C7F_CARETAKER_WIFE_WALK_RIGHT_SPRITES = BY.caretaker_wife.right;
export const C7F_CARETAKER_WIFE_WALK_LEFT_SPRITES = BY.caretaker_wife.left;
export const C7F_FIREWORK_MAKER_SPRITES = BY.firework_maker.idle;
export const C7F_FIREWORK_MAKER_WALK_DOWN_SPRITES = BY.firework_maker.down;
export const C7F_FIREWORK_MAKER_WALK_UP_SPRITES = BY.firework_maker.up;
export const C7F_FIREWORK_MAKER_WALK_RIGHT_SPRITES = BY.firework_maker.right;
export const C7F_FIREWORK_MAKER_WALK_LEFT_SPRITES = BY.firework_maker.left;
export const C7F_UMBRELLA_GRAN_SPRITES = BY.umbrella_gran.idle;
export const C7F_UMBRELLA_GRAN_WALK_DOWN_SPRITES = BY.umbrella_gran.down;
export const C7F_UMBRELLA_GRAN_WALK_UP_SPRITES = BY.umbrella_gran.up;
export const C7F_UMBRELLA_GRAN_WALK_RIGHT_SPRITES = BY.umbrella_gran.right;
export const C7F_UMBRELLA_GRAN_WALK_LEFT_SPRITES = BY.umbrella_gran.left;
export const C7F_UMBRELLA_SON_SPRITES = BY.umbrella_son.idle;
export const C7F_UMBRELLA_SON_WALK_DOWN_SPRITES = BY.umbrella_son.down;
export const C7F_UMBRELLA_SON_WALK_UP_SPRITES = BY.umbrella_son.up;
export const C7F_UMBRELLA_SON_WALK_RIGHT_SPRITES = BY.umbrella_son.right;
export const C7F_UMBRELLA_SON_WALK_LEFT_SPRITES = BY.umbrella_son.left;
export const C7F_UMBRELLA_DAUGHTER_SPRITES = BY.umbrella_daughter.idle;
export const C7F_UMBRELLA_DAUGHTER_WALK_DOWN_SPRITES = BY.umbrella_daughter.down;
export const C7F_UMBRELLA_DAUGHTER_WALK_UP_SPRITES = BY.umbrella_daughter.up;
export const C7F_UMBRELLA_DAUGHTER_WALK_RIGHT_SPRITES = BY.umbrella_daughter.right;
export const C7F_UMBRELLA_DAUGHTER_WALK_LEFT_SPRITES = BY.umbrella_daughter.left;
export const C7F_GOLDFISH_STALL_SPRITES = BY.goldfish_stall.idle;
export const C7F_GOLDFISH_STALL_WALK_DOWN_SPRITES = BY.goldfish_stall.down;
export const C7F_GOLDFISH_STALL_WALK_UP_SPRITES = BY.goldfish_stall.up;
export const C7F_GOLDFISH_STALL_WALK_RIGHT_SPRITES = BY.goldfish_stall.right;
export const C7F_GOLDFISH_STALL_WALK_LEFT_SPRITES = BY.goldfish_stall.left;
export const C7F_RING_STALL_SPRITES = BY.ring_stall.idle;
export const C7F_RING_STALL_WALK_DOWN_SPRITES = BY.ring_stall.down;
export const C7F_RING_STALL_WALK_UP_SPRITES = BY.ring_stall.up;
export const C7F_RING_STALL_WALK_RIGHT_SPRITES = BY.ring_stall.right;
export const C7F_RING_STALL_WALK_LEFT_SPRITES = BY.ring_stall.left;
export const C7F_TOP_STALL_SPRITES = BY.top_stall.idle;
export const C7F_TOP_STALL_WALK_DOWN_SPRITES = BY.top_stall.down;
export const C7F_TOP_STALL_WALK_UP_SPRITES = BY.top_stall.up;
export const C7F_TOP_STALL_WALK_RIGHT_SPRITES = BY.top_stall.right;
export const C7F_TOP_STALL_WALK_LEFT_SPRITES = BY.top_stall.left;
export const C7F_GALLERY_STALL_SPRITES = BY.gallery_stall.idle;
export const C7F_GALLERY_STALL_WALK_DOWN_SPRITES = BY.gallery_stall.down;
export const C7F_GALLERY_STALL_WALK_UP_SPRITES = BY.gallery_stall.up;
export const C7F_GALLERY_STALL_WALK_RIGHT_SPRITES = BY.gallery_stall.right;
export const C7F_GALLERY_STALL_WALK_LEFT_SPRITES = BY.gallery_stall.left;
export const C7F_ICE_STALL_SPRITES = BY.ice_stall.idle;
export const C7F_ICE_STALL_WALK_DOWN_SPRITES = BY.ice_stall.down;
export const C7F_ICE_STALL_WALK_UP_SPRITES = BY.ice_stall.up;
export const C7F_ICE_STALL_WALK_RIGHT_SPRITES = BY.ice_stall.right;
export const C7F_ICE_STALL_WALK_LEFT_SPRITES = BY.ice_stall.left;
export const C7F_PRIZE_STALL_SPRITES = BY.prize_stall.idle;
export const C7F_PRIZE_STALL_WALK_DOWN_SPRITES = BY.prize_stall.down;
export const C7F_PRIZE_STALL_WALK_UP_SPRITES = BY.prize_stall.up;
export const C7F_PRIZE_STALL_WALK_RIGHT_SPRITES = BY.prize_stall.right;
export const C7F_PRIZE_STALL_WALK_LEFT_SPRITES = BY.prize_stall.left;
export const C7F_GATE_TENDER_OLD_SPRITES = BY.gate_tender_old.idle;
export const C7F_GATE_TENDER_OLD_WALK_DOWN_SPRITES = BY.gate_tender_old.down;
export const C7F_GATE_TENDER_OLD_WALK_UP_SPRITES = BY.gate_tender_old.up;
export const C7F_GATE_TENDER_OLD_WALK_RIGHT_SPRITES = BY.gate_tender_old.right;
export const C7F_GATE_TENDER_OLD_WALK_LEFT_SPRITES = BY.gate_tender_old.left;
export const C7F_GATE_TENDER_SPRITES = BY.gate_tender.idle;
export const C7F_GATE_TENDER_WALK_DOWN_SPRITES = BY.gate_tender.down;
export const C7F_GATE_TENDER_WALK_UP_SPRITES = BY.gate_tender.up;
export const C7F_GATE_TENDER_WALK_RIGHT_SPRITES = BY.gate_tender.right;
export const C7F_GATE_TENDER_WALK_LEFT_SPRITES = BY.gate_tender.left;
export const C7F_GATE_TENDER_YOUNG_SPRITES = BY.gate_tender_young.idle;
export const C7F_GATE_TENDER_YOUNG_WALK_DOWN_SPRITES = BY.gate_tender_young.down;
export const C7F_GATE_TENDER_YOUNG_WALK_UP_SPRITES = BY.gate_tender_young.up;
export const C7F_GATE_TENDER_YOUNG_WALK_RIGHT_SPRITES = BY.gate_tender_young.right;
export const C7F_GATE_TENDER_YOUNG_WALK_LEFT_SPRITES = BY.gate_tender_young.left;
export const C7F_TOWNSWOMAN_SPRITES = BY.townswoman.idle;
export const C7F_TOWNSWOMAN_WALK_DOWN_SPRITES = BY.townswoman.down;
export const C7F_TOWNSWOMAN_WALK_UP_SPRITES = BY.townswoman.up;
export const C7F_TOWNSWOMAN_WALK_RIGHT_SPRITES = BY.townswoman.right;
export const C7F_TOWNSWOMAN_WALK_LEFT_SPRITES = BY.townswoman.left;
export const C7F_TOWNSMAN_SPRITES = BY.townsman.idle;
export const C7F_TOWNSMAN_WALK_DOWN_SPRITES = BY.townsman.down;
export const C7F_TOWNSMAN_WALK_UP_SPRITES = BY.townsman.up;
export const C7F_TOWNSMAN_WALK_RIGHT_SPRITES = BY.townsman.right;
export const C7F_TOWNSMAN_WALK_LEFT_SPRITES = BY.townsman.left;
export const C7F_SPEECH_GIVER_SPRITES = BY.speech_giver.idle;
export const C7F_SPEECH_GIVER_WALK_DOWN_SPRITES = BY.speech_giver.down;
export const C7F_SPEECH_GIVER_WALK_UP_SPRITES = BY.speech_giver.up;
export const C7F_SPEECH_GIVER_WALK_RIGHT_SPRITES = BY.speech_giver.right;
export const C7F_SPEECH_GIVER_WALK_LEFT_SPRITES = BY.speech_giver.left;
export const C7F_BANDLEADER_SPRITES = BY.bandleader.idle;
export const C7F_BANDLEADER_WALK_DOWN_SPRITES = BY.bandleader.down;
export const C7F_BANDLEADER_WALK_UP_SPRITES = BY.bandleader.up;
export const C7F_BANDLEADER_WALK_RIGHT_SPRITES = BY.bandleader.right;
export const C7F_BANDLEADER_WALK_LEFT_SPRITES = BY.bandleader.left;
export const C7F_PADDY_FARMER_SPRITES = BY.paddy_farmer.idle;
export const C7F_PADDY_FARMER_WALK_DOWN_SPRITES = BY.paddy_farmer.down;
export const C7F_PADDY_FARMER_WALK_UP_SPRITES = BY.paddy_farmer.up;
export const C7F_PADDY_FARMER_WALK_RIGHT_SPRITES = BY.paddy_farmer.right;
export const C7F_PADDY_FARMER_WALK_LEFT_SPRITES = BY.paddy_farmer.left;
export const C7F_MOTHER_SPRITES = BY.mother.idle;
export const C7F_MOTHER_WALK_DOWN_SPRITES = BY.mother.down;
export const C7F_MOTHER_WALK_UP_SPRITES = BY.mother.up;
export const C7F_MOTHER_WALK_RIGHT_SPRITES = BY.mother.right;
export const C7F_MOTHER_WALK_LEFT_SPRITES = BY.mother.left;
export const C7F_PETAL_KID_RABBIT_SPRITES = BY.petal_kid_rabbit.idle;
export const C7F_PETAL_KID_RABBIT_WALK_DOWN_SPRITES = BY.petal_kid_rabbit.down;
export const C7F_PETAL_KID_RABBIT_WALK_UP_SPRITES = BY.petal_kid_rabbit.up;
export const C7F_PETAL_KID_RABBIT_WALK_RIGHT_SPRITES = BY.petal_kid_rabbit.right;
export const C7F_PETAL_KID_RABBIT_WALK_LEFT_SPRITES = BY.petal_kid_rabbit.left;
export const C7F_PETAL_KID_MOUSE_SPRITES = BY.petal_kid_mouse.idle;
export const C7F_PETAL_KID_MOUSE_WALK_DOWN_SPRITES = BY.petal_kid_mouse.down;
export const C7F_PETAL_KID_MOUSE_WALK_UP_SPRITES = BY.petal_kid_mouse.up;
export const C7F_PETAL_KID_MOUSE_WALK_RIGHT_SPRITES = BY.petal_kid_mouse.right;
export const C7F_PETAL_KID_MOUSE_WALK_LEFT_SPRITES = BY.petal_kid_mouse.left;
export const C7F_PETAL_KID_TANUKI_SPRITES = BY.petal_kid_tanuki.idle;
export const C7F_PETAL_KID_TANUKI_WALK_DOWN_SPRITES = BY.petal_kid_tanuki.down;
export const C7F_PETAL_KID_TANUKI_WALK_UP_SPRITES = BY.petal_kid_tanuki.up;
export const C7F_PETAL_KID_TANUKI_WALK_RIGHT_SPRITES = BY.petal_kid_tanuki.right;
export const C7F_PETAL_KID_TANUKI_WALK_LEFT_SPRITES = BY.petal_kid_tanuki.left;
export const C7F_PARASOL_LADY_SPRITES = BY.parasol_lady.idle;
export const C7F_PARASOL_LADY_WALK_DOWN_SPRITES = BY.parasol_lady.down;
export const C7F_PARASOL_LADY_WALK_UP_SPRITES = BY.parasol_lady.up;
export const C7F_PARASOL_LADY_WALK_RIGHT_SPRITES = BY.parasol_lady.right;
export const C7F_PARASOL_LADY_WALK_LEFT_SPRITES = BY.parasol_lady.left;
export const C7F_PORTER_SPRITES = BY.porter.idle;
export const C7F_PORTER_WALK_DOWN_SPRITES = BY.porter.down;
export const C7F_PORTER_WALK_UP_SPRITES = BY.porter.up;
export const C7F_PORTER_WALK_RIGHT_SPRITES = BY.porter.right;
export const C7F_PORTER_WALK_LEFT_SPRITES = BY.porter.left;
export const C7F_FISHWIFE_SPRITES = BY.fishwife.idle;
export const C7F_FISHWIFE_WALK_DOWN_SPRITES = BY.fishwife.down;
export const C7F_FISHWIFE_WALK_UP_SPRITES = BY.fishwife.up;
export const C7F_FISHWIFE_WALK_RIGHT_SPRITES = BY.fishwife.right;
export const C7F_FISHWIFE_WALK_LEFT_SPRITES = BY.fishwife.left;
export const C7F_DANDY_SPRITES = BY.dandy.idle;
export const C7F_DANDY_WALK_DOWN_SPRITES = BY.dandy.down;
export const C7F_DANDY_WALK_UP_SPRITES = BY.dandy.up;
export const C7F_DANDY_WALK_RIGHT_SPRITES = BY.dandy.right;
export const C7F_DANDY_WALK_LEFT_SPRITES = BY.dandy.left;
export const C7F_MASK_GIRL_SPRITES = BY.mask_girl.idle;
export const C7F_MASK_GIRL_WALK_DOWN_SPRITES = BY.mask_girl.down;
export const C7F_MASK_GIRL_WALK_UP_SPRITES = BY.mask_girl.up;
export const C7F_MASK_GIRL_WALK_RIGHT_SPRITES = BY.mask_girl.right;
export const C7F_MASK_GIRL_WALK_LEFT_SPRITES = BY.mask_girl.left;
export const C7F_WW_ARMOURER_SPRITES = BY.ww_armourer.idle;
export const C7F_WW_ARMOURER_WALK_DOWN_SPRITES = BY.ww_armourer.down;
export const C7F_WW_ARMOURER_WALK_UP_SPRITES = BY.ww_armourer.up;
export const C7F_WW_ARMOURER_WALK_RIGHT_SPRITES = BY.ww_armourer.right;
export const C7F_WW_ARMOURER_WALK_LEFT_SPRITES = BY.ww_armourer.left;
export const C7F_WW_GROCER_SPRITES = BY.ww_grocer.idle;
export const C7F_WW_GROCER_WALK_DOWN_SPRITES = BY.ww_grocer.down;
export const C7F_WW_GROCER_WALK_UP_SPRITES = BY.ww_grocer.up;
export const C7F_WW_GROCER_WALK_RIGHT_SPRITES = BY.ww_grocer.right;
export const C7F_WW_GROCER_WALK_LEFT_SPRITES = BY.ww_grocer.left;
export const C7F_MASK_MAKER_SPRITES = BY.mask_maker.idle;
export const C7F_MASK_MAKER_WALK_DOWN_SPRITES = BY.mask_maker.down;
export const C7F_MASK_MAKER_WALK_UP_SPRITES = BY.mask_maker.up;
export const C7F_MASK_MAKER_WALK_RIGHT_SPRITES = BY.mask_maker.right;
export const C7F_MASK_MAKER_WALK_LEFT_SPRITES = BY.mask_maker.left;
export const C7F_DOLL_PAINTER_SPRITES = BY.doll_painter.idle;
export const C7F_DOLL_PAINTER_WALK_DOWN_SPRITES = BY.doll_painter.down;
export const C7F_DOLL_PAINTER_WALK_UP_SPRITES = BY.doll_painter.up;
export const C7F_DOLL_PAINTER_WALK_RIGHT_SPRITES = BY.doll_painter.right;
export const C7F_DOLL_PAINTER_WALK_LEFT_SPRITES = BY.doll_painter.left;
// (draft, 5 Dec 2026) The Petal Road's two.
export const C7F_TEA_OWNER_SPRITES = BY.tea_owner.idle;
export const C7F_TEA_OWNER_WALK_DOWN_SPRITES = BY.tea_owner.down;
export const C7F_TEA_OWNER_WALK_UP_SPRITES = BY.tea_owner.up;
export const C7F_TEA_OWNER_WALK_RIGHT_SPRITES = BY.tea_owner.right;
export const C7F_TEA_OWNER_WALK_LEFT_SPRITES = BY.tea_owner.left;
export const C7F_LOOKOUT_KID_SPRITES = BY.lookout_kid.idle;
export const C7F_LOOKOUT_KID_WALK_DOWN_SPRITES = BY.lookout_kid.down;
export const C7F_LOOKOUT_KID_WALK_UP_SPRITES = BY.lookout_kid.up;
export const C7F_LOOKOUT_KID_WALK_RIGHT_SPRITES = BY.lookout_kid.right;
export const C7F_LOOKOUT_KID_WALK_LEFT_SPRITES = BY.lookout_kid.left;

// (draft, 7 Dec 2026) Petalford's people.
export const C7F_DOJO_TEACHER_SPRITES = BY.dojo_teacher.idle;
export const C7F_DOJO_TEACHER_WALK_DOWN_SPRITES = BY.dojo_teacher.down;
export const C7F_DOJO_TEACHER_WALK_UP_SPRITES = BY.dojo_teacher.up;
export const C7F_DOJO_TEACHER_WALK_RIGHT_SPRITES = BY.dojo_teacher.right;
export const C7F_DOJO_TEACHER_WALK_LEFT_SPRITES = BY.dojo_teacher.left;
export const C7F_STOREKEEPER_SPRITES = BY.storekeeper.idle;
export const C7F_STOREKEEPER_WALK_DOWN_SPRITES = BY.storekeeper.down;
export const C7F_STOREKEEPER_WALK_UP_SPRITES = BY.storekeeper.up;
export const C7F_STOREKEEPER_WALK_RIGHT_SPRITES = BY.storekeeper.right;
export const C7F_STOREKEEPER_WALK_LEFT_SPRITES = BY.storekeeper.left;
export const C7F_SWEETS_KEEPER_SPRITES = BY.sweets_keeper.idle;
export const C7F_SWEETS_KEEPER_WALK_DOWN_SPRITES = BY.sweets_keeper.down;
export const C7F_SWEETS_KEEPER_WALK_UP_SPRITES = BY.sweets_keeper.up;
export const C7F_SWEETS_KEEPER_WALK_RIGHT_SPRITES = BY.sweets_keeper.right;
export const C7F_SWEETS_KEEPER_WALK_LEFT_SPRITES = BY.sweets_keeper.left;
export const C7F_INNKEEPER_SPRITES = BY.innkeeper.idle;
export const C7F_INNKEEPER_WALK_DOWN_SPRITES = BY.innkeeper.down;
export const C7F_INNKEEPER_WALK_UP_SPRITES = BY.innkeeper.up;
export const C7F_INNKEEPER_WALK_RIGHT_SPRITES = BY.innkeeper.right;
export const C7F_INNKEEPER_WALK_LEFT_SPRITES = BY.innkeeper.left;
export const C7F_BANNER_BEARER_SPRITES = BY.banner_bearer.idle;
export const C7F_BANNER_BEARER_WALK_DOWN_SPRITES = BY.banner_bearer.down;
export const C7F_BANNER_BEARER_WALK_UP_SPRITES = BY.banner_bearer.up;
export const C7F_BANNER_BEARER_WALK_RIGHT_SPRITES = BY.banner_bearer.right;
export const C7F_BANNER_BEARER_WALK_LEFT_SPRITES = BY.banner_bearer.left;
export const C7F_SONG_SINGER_SPRITES = BY.song_singer.idle;
export const C7F_SONG_SINGER_WALK_DOWN_SPRITES = BY.song_singer.down;
export const C7F_SONG_SINGER_WALK_UP_SPRITES = BY.song_singer.up;
export const C7F_SONG_SINGER_WALK_RIGHT_SPRITES = BY.song_singer.right;
export const C7F_SONG_SINGER_WALK_LEFT_SPRITES = BY.song_singer.left;

// (draft, 7 Dec 2026) The Paddy Steps' frost-chipper, and her chipping (side on).
export const C7F_FROST_CHIPPER_SPRITES = BY.frost_chipper.idle;
export const C7F_FROST_CHIPPER_WALK_DOWN_SPRITES = BY.frost_chipper.down;
export const C7F_FROST_CHIPPER_WALK_UP_SPRITES = BY.frost_chipper.up;
export const C7F_FROST_CHIPPER_WALK_RIGHT_SPRITES = BY.frost_chipper.right;
export const C7F_FROST_CHIPPER_WALK_LEFT_SPRITES = BY.frost_chipper.left;
export const C7F_FROST_CHIPPER_CHIP_SPRITES = Object.fromEntries(FROST_CHIP_FRAMES.map((rows, i) => [`f${i + 1}`, rows]));
export const C7F_FROST_CHIPPER_CHIP_LEFT_SPRITES = Object.fromEntries(FROST_CHIP_FRAMES.map((rows, i) => [`f${i + 1}`, flip(rows)]));

// (draft, 6 Dec 2026) The River's ferryman (standing, grumbling, sitting with his pole, poling the ferry) and the tea-house heron.
export const C7F_FERRYMAN_SPRITES = BY.ferryman.idle;
export const C7F_FERRYMAN_WALK_DOWN_SPRITES = BY.ferryman.down;
export const C7F_FERRYMAN_WALK_UP_SPRITES = BY.ferryman.up;
export const C7F_FERRYMAN_WALK_RIGHT_SPRITES = BY.ferryman.right;
export const C7F_FERRYMAN_WALK_LEFT_SPRITES = BY.ferryman.left;
export const C7F_FERRYMAN_GRUMBLE_SPRITES = Object.fromEntries(FERRY_GRUMBLE.map((rows, i) => [`f${i + 1}`, rows]));
export const C7F_FERRYMAN_SIT_SPRITES = Object.fromEntries(FERRY_SIT.map((rows, i) => [`f${i + 1}`, rows]));
export const C7F_FERRYMAN_POLE_SPRITES = Object.fromEntries(FERRY_POLE.map((rows, i) => [`f${i + 1}`, rows]));
export const C7F_FERRYMAN_POLE_LEFT_SPRITES = Object.fromEntries(FERRY_POLE.map((rows, i) => [`f${i + 1}`, flip(rows)]));
export const C7F_TEA_HERON_FUME_SPRITES = C7F_TEA_HERON_FUME;
export const C7F_TEA_HERON_RAGE_SPRITES = C7F_TEA_HERON_RAGE;
export const C7F_TEA_HERON_SPRITES = BY.tea_heron.idle;
export const C7F_TEA_HERON_WALK_DOWN_SPRITES = BY.tea_heron.down;
export const C7F_TEA_HERON_WALK_UP_SPRITES = BY.tea_heron.up;
export const C7F_TEA_HERON_WALK_RIGHT_SPRITES = BY.tea_heron.right;
export const C7F_TEA_HERON_WALK_LEFT_SPRITES = BY.tea_heron.left;

// (draft, 6 Dec 2026) THE TEMPLE GATE (chapter 7, area 5): the stall-keeper at the foot of the temple steps. An old
//   moon bear: black fur gone grizzled round the muzzle, the pale crescent on her chest showing at the collar, a
//   tan muzzle; a white headscarf, a faded moss-green kimono, an orange obi, a white apron, hands folded on it.
//   She has kept the stall at the foot of the steps a long time and sells to pilgrims who mostly don't come.
//   'c7f_stall_keeper' (standing, a blink, a breath), walks and looks as everyone has.
const STALL_KEEPER = cast('stall_keeper', {
  name: 'The stall-keeper', kind: 'bear', w: 18, h: 24, round: 6, eye: 'calm', arms: 'fold', obiAt: 4,
  head(x) {
    // A white scarf tied over the crown, between the ears, the knot at the back: her eyes stay clear.
    const { c, cx, hy, back, side } = x;
    if (side) { c.ell(cx - 0.6, hy - 3.2, 3.8, 1.6, 'H', 'L', 'h'); c.rect(Math.round(cx - 5), Math.round(hy - 3), 2, 2, 'h'); return; }
    c.ell(cx, hy - 3.6, 2.6, 1.5, 'H', 'L', 'h');
    if (back) { c.rect(Math.round(cx - 1), Math.round(hy - 2), 3, 2, 'h'); }
  },
  over(x) {
    apron(x, { w: 6 });
    // The crescent at her collar.
    const { c, cx, top, front } = x;
    if (front) { c.px(Math.round(cx - 2), top, 'C'); c.px(Math.round(cx - 1), top + 1, 'C'); c.px(Math.round(cx + 1), top + 1, 'C'); c.px(Math.round(cx + 2), top, 'C'); }
  },
}, {
  F: '#3e383e', f: '#5a525a', D: '#262026', i: '#d0aa84', I: '#a8825e',
  R: '#6e8a5a', r: '#8aa874', Q: '#4e6a40', V: '#3a3a44', v: '#26262e', u: '#f0e8d8', O: '#d8782e', o: '#a8521c',
  H: '#f4f0e6', h: '#c8c2b6', L: '#ffffff', A: '#f4f0e6', a: '#cfc8ba', C: '#e8e2d4',
});
export const C7F_STALL_KEEPER_SPRITES = STALL_KEEPER.idle;
export const C7F_STALL_KEEPER_WALK_DOWN_SPRITES = STALL_KEEPER.down;
export const C7F_STALL_KEEPER_WALK_UP_SPRITES = STALL_KEEPER.up;
export const C7F_STALL_KEEPER_WALK_RIGHT_SPRITES = STALL_KEEPER.right;
export const C7F_STALL_KEEPER_WALK_LEFT_SPRITES = STALL_KEEPER.left;

// (draft, 11 Dec 2026) THE RIVER ROAD (chapter 7, area 9): the two old neighbours at the well village's one well
//   (rr_3). Forty years of arguing about which peg the rope goes on. Each carries a wooden bucket on a rope handle.
//   She: an old rabbit, fur gone oatmeal-grey, an indigo headscarf, a faded plum kimono, a white apron. He: an old
//   dog, grey in the face, white brows, stooped, a brown work coat open over a grey kimono, a towel round his neck.
//   'c7f_well_her' / 'c7f_well_him' (standing, facing you), walks and looks as everyone has, and
//   'c7f_well_her_talk' (side on, facing right, the bucket swinging as she makes her point) and 'c7f_well_him_talk'
//   (the same facing left), as animations and as looks: put her on the well's left and him on its right.
// A wooden bucket on a rope handle, hanging from the hand. `t` swings it a pixel.
function bucket(x, { low = 7 } = {}) {
  const { c, back, p } = x;
  if (back) return;
  const [hx, hy2] = handAt(x, { low });
  const sw = p.t === 1 ? -1 : p.t === 3 ? 1 : 0;
  const bx = Math.round(hx + sw);
  c.px(bx - 1, hy2, 'J'); c.px(bx + 1, hy2, 'J'); c.px(bx, hy2 - 1, 'J');
  c.rect(bx - 2, hy2 + 1, 5, 4, 'U'); c.rect(bx - 2, hy2 + 1, 5, 1, 'j'); c.rect(bx - 2, hy2 + 3, 5, 1, 'j');
  c.px(bx - 1, hy2 + 2, 'W'); c.px(bx + 2, hy2 + 2, 'J'); c.px(bx + 2, hy2 + 4, 'J'); c.rect(bx - 1, hy2 + 1, 3, 1, 'B');
}
function wellFolk(id, s, table, faceLeft) {
  const out = cast(id, s, table);
  const P = pal({ ...BASE, ...table });
  const side = [{ t: 0 }, { t: 1, bob: 1 }, { t: 0, blink: true }, { t: 3, bob: 1 }].map((p) => P(figure(s, 'right', p).closed().rows()));
  const frames = side.map((rows) => (faceLeft ? flip(rows) : rows));
  C7F_PROP_LOOKS[`c7f_${id}_talk`] = frames[0];
  return { ...out, talk: { a: frames[0], b: frames[1], c: frames[2], d: frames[3] } };
}
const WELL_HER = wellFolk('well_her', {
  name: 'The neighbour with the left peg', kind: 'rabbit', h: 22, top: 11, neck: 4, stoop: 1, eye: 'calm', earH: 5,
  bow: true, shoulders: 3.2, flare: 4.4,
  over(x) { apron(x, { w: 6 }); },
  head(x) {
    // The headscarf over her crown, between the ears, tied under: it stops above her eyes.
    const { c, cx, hy, back, side } = x;
    if (side) { c.ell(cx - 0.6, hy - 2.6, 4, 1.8, 'H', 'L', 'h'); c.rect(Math.round(cx - 5), Math.round(hy - 2), 2, 2, 'h'); return; }
    c.ell(cx, hy - 2.8, 4.6, 1.9, 'H', 'L', 'h');
    if (back) { c.rect(Math.round(cx - 1), Math.round(hy - 1), 3, 2, 'h'); c.px(Math.round(cx - 2), Math.round(hy + 1), 'H'); c.px(Math.round(cx + 2), Math.round(hy + 1), 'H'); }
  },
  item(x) { bucket(x, { low: 5 }); },
}, {
  F: '#cbbfae', f: '#e2d8ca', D: '#9a8e7e', i: '#f4eee4', I: '#d4cabc', P: '#d8a0a0',
  R: '#7e5a72', r: '#9a768c', Q: '#5a3e52', u: '#efe6d8', O: '#5a6e8a', o: '#3e4e66',
  A: '#eee6d6', a: '#c6bca8', H: '#3e5486', L: '#5a72a6', h: '#2a3a60', U: '#c8995c', W: '#e8c890', J: '#8a6238', j: '#5a3e24', B: '#8ab4d4',
}, false);
const WELL_HIM = wellFolk('well_him', {
  name: 'The neighbour with the right peg', kind: 'dog', h: 22, top: 11, neck: 4, stoop: 1, eye: 'calm', coat: 8,
  legs: 'split', openCoat: true,
  head(x) {
    // White brows, bushy, over the eyes.
    const { c, cx, hy, front, side } = x;
    if (front) { c.rect(Math.round(cx - 3), Math.round(hy - 1.6), 2, 1, 'Y'); c.rect(Math.round(cx + 2), Math.round(hy - 1.6), 2, 1, 'Y'); }
    if (side) c.rect(Math.round(cx + 1), Math.round(hy - 1.6), 3, 1, 'Y');
  },
  over(x) { scarf(x); },
  item(x) { bucket(x, { low: 5 }); },
}, {
  F: '#a89e94', f: '#c8c0b6', D: '#786e66', i: '#efe8de', I: '#c8beb2', Y: '#ffffff',
  R: '#8a8478', r: '#a49e92', Q: '#625c52', V: '#6a4e36', v: '#4a3424', u: '#ece4d4', O: '#7a6a4a', o: '#54482e',
  S: '#e8e2d2', s: '#bab2a0', U: '#c8995c', W: '#e8c890', J: '#8a6238', j: '#5a3e24', B: '#8ab4d4',
}, true);
export const C7F_WELL_HER_SPRITES = WELL_HER.idle;
export const C7F_WELL_HER_WALK_DOWN_SPRITES = WELL_HER.down;
export const C7F_WELL_HER_WALK_UP_SPRITES = WELL_HER.up;
export const C7F_WELL_HER_WALK_RIGHT_SPRITES = WELL_HER.right;
export const C7F_WELL_HER_WALK_LEFT_SPRITES = WELL_HER.left;
export const C7F_WELL_HER_TALK_SPRITES = WELL_HER.talk;
export const C7F_WELL_HIM_SPRITES = WELL_HIM.idle;
export const C7F_WELL_HIM_WALK_DOWN_SPRITES = WELL_HIM.down;
export const C7F_WELL_HIM_WALK_UP_SPRITES = WELL_HIM.up;
export const C7F_WELL_HIM_WALK_RIGHT_SPRITES = WELL_HIM.right;
export const C7F_WELL_HIM_WALK_LEFT_SPRITES = WELL_HIM.left;
export const C7F_WELL_HIM_TALK_SPRITES = WELL_HIM.talk;

// (draft, 12 Dec 2026) The body kit, for the Moat's people (ch7MoatFolk.js), who are drawn the same way.
export const C7F_KIT = { Cv, figure, HEADS, AFTER, BASE, flip, eyesFront, eyeSide, apron, headscarf, scarf, brows, handAt, closedBrolly, headband, flatStraw, rainCape };
