// The end of chapter 5, restaged (src/data/scenes/tideHeldFinale.js): the storm
// taking Corrie one last time, the wave through the lamp room's glass, the beach
// under the Last Light, Bramble's dive and the haul out, and Haddock's things on
// the water. All animations, so a scene actor can play them ('anim:tr_hat_float').
// Every id starts `tr_`. Where a character already has a drawing (the hero's and
// Ves's heads, Bramble's walking frames) these start from it, so they stay the
// same people. (Corrie's own frames for this are coastFolk.js's cf_corrie_tired
// and cf_corrie_possessed.)
//
// In the world (standing on the bottom edge):
//   tr_hero_struggle     the hero drowning: the sea at his chin, slapping at it, ducking
//                        under and up again (6, 26x24, the surface 8 up from the bottom)
//   tr_hero_sink         going under for good: the sea over his mouth, hands pawing (3)
//   tr_ves_struggle      Ves the same, no umbrella (6, 26x24); tr_ves_sink (3)
//   tr_umbrella_float    her umbrella upside down on the swell, rocking (4, 22x12)
//   tr_hat_float         Haddock's sou'wester on the water, alone, turning (6, 28x15)
//   tr_bramble_lie       washed up face down on the sand (2, 24x14)
//   tr_bramble_dive      from behind: the crouch, the spring, arms up, flying (3, 18x27, `once`)
//   tr_bramble_haul      facing you, leaning into it, hauling the two up the sand
//                        behind him (4, 24x22)
//   tr_hero_dragged, tr_ves_dragged   the two of them on their backs, being dragged by
//                        a hand each, then lying on the sand (2 each, lying sideways)
//   tr_hero_limp, tr_ves_limp   out cold in the water, being towed in (2 each)
//   tr_hatchet           his hatchet, dropped on the sand (2, 14x7)
//   tr_ves_mouth         Ves with a mitten pressed to her mouth, trembling (2, 16x26)
// Props (TR_PROP_SPRITES, merged into props.js): the lamp room after the fight.
//   tr_glass_broken      a run of the lantern glass with the panes blown in: jagged teeth
//                        of glass left in the frame, a mullion snapped, the storm sky
//                        straight through (2 wide, like il_lantern_glass)
//   tr_glass_broken_corner, tr_glass_broken_corner_r   the corners the same
//   tr_glass_shards      glass all over the boards, glinting (flat, 2 wide)
//   tr_spar              a length of the iron frame, torn off and fallen (flat, 2 wide)
//   tr_lamp_lit          the great lamp (ll_dead_lamp) burning: the rings of its glass warm
//                        and bright, the heart of it white (4 wide)
//   tr_sill              a length of the brass foot rail the glass stood in, where the wall
//                        has gone (2 wide; the rest of the wreck is drawn by
//                        src/overworld/lampWreck.js, this is what you press Z on)
//   tr_boards_torn       boards ripped up, the iron grating of the gallery under them and
//                        the dark below that (flat, 2 wide)
// Under the water (side on, for the 'undertow' vision in tideVisions.js, drawn
// big there):
//   tr_uw_bramble        diving head first, straight down: arms digging, legs kicking (4, 24x36)
//   tr_uw_bramble_reach  head down, one arm reaching down as far as it goes (2)
//   tr_uw_bramble_reach2 head down, holding Ves, reaching with the other hand (2)
//   tr_uw_bramble_puff   climbing, the right way up, cheeks puffed, holding them both (4)
//   tr_uw_hero, tr_uw_ves  limp, sinking: hair, scarf and coat drifting up (2 each)
//   tr_uw_hero_towed, tr_uw_ves_towed  being pulled up: everything trailing down (2 each)
// (draft).

import { PLAYER_SPRITES, PLAYER_PALETTE } from './player.js';
import { VES_FRAMES, VES_PALETTE } from './vesper.js';
import { BRAMBLE_FRAMES, BRAMBLE_PALETTE } from './bramble.js';
import { IL_PROP_SPRITES, IL_PALETTE } from './islesProps.js';
import { LL_PROP_SPRITES, LL_PALETTE_EXTRA } from './lastLightProps.js';

// --- A tiny painter (colours in the cells; turned into rows at the end) ---
const colors = new Map();
const palette = {};
function char(color) {
  if (!colors.has(color)) {
    const c = String.fromCharCode(0x6200 + colors.size);
    colors.set(color, c);
    palette[c] = color;
  }
  return colors.get(color);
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
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      const k = 1 - (dy * dy) / (ry * ry + 0.25);
      if (k < 0) continue;
      const w = Math.round(rx * Math.sqrt(k));
      this.rect(Math.round(cx) - w, Math.round(cy) + dy, w * 2 + 1, 1, c);
    }
  }

  line(x0, y0, x1, y1, c, thick = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = y0 + ((y1 - y0) * i) / steps;
      this.set(x, y, c);
      if (thick > 1) { this.set(x + 1, y, c); this.set(x, y + 1, c); }
    }
  }

  // Another drawing's rows on top, at (ox, oy): `keep(color, x, y)` can leave a pixel out,
  // `swap` changes colours on the way in.
  paste(rows, pal, ox = 0, oy = 0, { keep = null, swap = {} } = {}) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const color = pal[ch];
      if (!color) return;
      if (keep && !keep(color, x, y)) return;
      this.set(ox + x, oy + y, swap[color] ?? color);
    }));
  }

  // A one-pixel outline round everything drawn, skipping colours in `skip`.
  outline(c, skip = []) {
    const solid = (x, y) => {
      const v = this.get(x, y);
      return v && !skip.includes(v);
    };
    const edge = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y)) continue;
        if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) edge.push([x, y]);
      }
    }
    for (const [x, y] of edge) this.set(x, y, c);
    return this;
  }

  rows() {
    return this.cells.map((row) => row.map((c) => (c ? char(c) : '.')).join(''));
  }
}

// A drawing turned a quarter (or any angle) about its middle, into a size x size square.
function turned(rows, pal, angle, size) {
  const h = rows.length;
  const w = rows[0].length;
  const g = new Grid(size, size);
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - size / 2 + 0.5;
      const dy = y - size / 2 + 0.5;
      const sx = Math.round(dx * cos - dy * sin + w / 2 - 0.5);
      const sy = Math.round(dx * sin + dy * cos + h / 2 - 0.5);
      const color = pal[rows[sy]?.[sx]];
      if (color) g.set(x, y, color);
    }
  }
  return g;
}

const OUT = '#120c1c';

// =====================================================================
// THE THREE OF THEM, FROM THEIR OWN DRAWINGS
// =====================================================================
// (18 Nov 2026, draft.) Every figure below is cut from their real overworld frames
// (player.js, vesper.js, bramble.js) at their real size: the same heads, faces, hair and
// colours, and only their own pieces moved. The quality goes into the motion instead: long
// eased cycles, a pixel at a time.
const P = PLAYER_PALETTE;
const V = VES_PALETTE;
const B = BRAMBLE_PALETTE;
const TAU = Math.PI * 2;
const LID = '#9a6450';
// Smooth in and out (0-1 to 0-1).
const smooth = (k) => k * k * (3 - 2 * k);
// A sprite's pixels, { x, y, c }, without its outside outline (each drawing gets a fresh one
// round wherever its pieces end up). The dark pixels inside (eyes, a mouth) stay.
function pixelsOf(rows, pal) {
  const solid = (x, y) => Boolean(pal[rows[y]?.[x]]);
  const out = [];
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (!pal[ch]) return;
    if (ch === 'k' && (!solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1))) return;
    out.push({ x, y, c: pal[ch] });
  }));
  return out;
}
// A thin limb from a shoulder to a hand: a one-pixel sleeve with an elbow bent `bend` pixels
// out of the straight, and the hand (`hand` colour, `long` pixels) at the end.
function limb(put, [sx, sy], [hx, hy], sleeve, hand, bend = 0, long = 1) {
  const mx = (sx + hx) / 2;
  const my = (sy + hy) / 2;
  const len = Math.hypot(hx - sx, hy - sy) || 1;
  const ex = mx + ((hy - sy) / len) * bend;
  const ey = my - ((hx - sx) / len) * bend;
  const seg = (x0, y0, x1, y1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), sleeve);
  };
  seg(sx, sy, ex, ey);
  seg(ex, ey, hx, hy);
  for (let i = 0; i < long; i++) put(Math.round(hx), Math.round(hy) + i, hand);
}
// A trailing end (a scarf's, hair's): `n` pixels from `from`, each one step along `dir`, swaying
// sideways by a wave that travels down it (`p` the cycle's phase); `colors` by the pixel.
function trail(put, from, dir, n, p, colors, amp = 1.2) {
  const side = [-dir[1], dir[0]];
  for (let i = 0; i < n; i++) {
    const w = Math.sin(p - i * 0.9) * amp * (i / n);
    put(Math.round(from[0] + dir[0] * i + side[0] * w), Math.round(from[1] + dir[1] * i + side[1] * w), colors[Math.min(i, colors.length - 1)]);
  }
}

// His walking frames with the hatchet taken off his shoulder (he drops it).
// (Its outline too, down the left of his head: that was left behind as a black smear, 18 Nov.)
const noHatchet = (rows) => rows.map((row, y) => [...row].map((ch, x) => (
  (x <= 4 && 'SMOl'.includes(ch)) || (y < 12 && ch === 'k' && (x <= 3 || (x === 4 && y < 5))) ? '.' : ch)).join(''));

const HERO_PIX = pixelsOf(PLAYER_SPRITES.downIdle, P);
const VES_ROWS = VES_FRAMES.downIdle.map((row, y) => {
  if (y < 6) return '.'.repeat(row.length);
  const r = [...row.replace(/d/g, '.')];
  if (y === 15 || y === 16) { r[13] = '.'; r[14] = '.'; r[15] = '.'; r[12] = y === 15 ? 'k' : r[12]; }
  return r.join('');
});
const VES_PIX = pixelsOf(VES_ROWS, V);
const BRAMBLE_SWIM_ROWS = noHatchet(BRAMBLE_FRAMES.downIdle).map((row, y) => {
  const r = [...row];
  // (The hand that held the hatchet, and its sleeve; and his right arm, drawn again.)
  for (let x = 0; x < 16; x++) {
    if ((y >= 12 && y <= 14 && x <= 4) || (y >= 14 && y <= 17 && x >= 12)) r[x] = r[x] === 'k' && x === 4 ? 'k' : '.';
  }
  if (y === 8) { r[7] = 'C'; r[11] = 'C'; }
  if (y === 9) { r[6] = 'k'; r[12] = 'k'; }
  return r.join('');
});
const BRAMBLE_PIX = pixelsOf(BRAMBLE_SWIM_ROWS, B);
// `n` frames (f0, f1, ...) of a cycle: `make(f, phase)`, the phase going once round (0 to 2 pi).
const cycle = (n, make) => Object.fromEntries(Array.from({ length: n }, (_, f) => [`f${f}`, make(f, (f / n) * TAU)]));
// A drawing turned a quarter: `cw` clockwise (its top goes to the right), else the other way.
function turnGrid(g, cw) {
  const t = new Grid(g.h, g.w);
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      if (cw) t.set(g.h - 1 - y, x, g.get(x, y));
      else t.set(y, g.w - 1 - x, g.get(x, y));
    }
  }
  return t;
}


// =====================================================================
// THE HERO AND VES IN THE SEA
// =====================================================================
// Redone 18 Nov 2026 (draft), from their own drawings (see above). They're drowning: low in
// the water, the sea at the chin; the head bobbing down under and up again, gasping when
// it's out; one arm then the other crooked up out of the water and brought down to slap it,
// spray off the hand that hits; white water churning round them. Eight-frame cycles, eased.
// Each drawing is 26x24 with the surface on row 16 (`SEA_LINE`), so the scene's `sink` steps
// use `line: 8`: what's under it (the body, kicking) the scene draws dim and sea-dark.
const SPRAY = ['#ffffff', 'rgba(220, 250, 240, 0.85)'];
const FOAM = 'rgba(214, 244, 236, 0.9)';
const SEA_W = 26;
const SEA_H = 24;
const SEA_LINE = 16;
const SEA_SKIP = [...SPRAY, FOAM];
const L0 = SEA_LINE;
// Where each of them stands in the drawing, which row is the chin, the shoulders (their own
// sleeves start there), and where their eyes and mouth are (in their own drawing's pixels).
const SEA_WHO = {
  hero: { pix: () => HERO_PIX, x: 7, chin: 8, shoulders: [[1, 11], [10, 11]], sleeve: P.c, hand: P.s, eyes: [[2, 6], [3, 6], [8, 6], [9, 6]], mouth: [[5, 7], [6, 7]], arms: (x, y) => y >= 11 && y <= 13 && (x <= 1 || x >= 10) },
  ves: { pix: () => VES_PIX, x: 5, chin: 13, shoulders: [[3, 16], [12, 16]], sleeve: V.G, hand: V['4'], eyes: [[5, 11], [6, 11], [9, 11], [10, 11]], mouth: [[7, 12], [8, 12]], arms: () => false },
};
// A hand's way round one thrash (out from the shoulder's side, and up from the surface; the
// right hand is the mirror, half a beat behind): just slapped down; pawing at the top of the
// water; coming up; crooked up out of it at the top; and down again, fast, to slap.
const THRASH = [[0, [5, 1]], [0.3, [3, 0]], [0.55, [4, -3]], [0.82, [3, -5]], [1, [5, 1]]];
function thrashHand(u) {
  u = ((u % 1) + 1) % 1;
  let i = 0;
  while (THRASH[i + 1][0] < u) i++;
  const [t0, a] = THRASH[i];
  const [t1, b] = THRASH[i + 1];
  const k = smooth((u - t0) / (t1 - t0));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}

// One moment of somebody in the sea. `drop`: how far the head has gone down (0: the sea at the
// chin; 2: over the mouth; 4: only the hair out). `hands`: [out, up] for each hand from its
// shoulder's side and the surface. `slap`: [left, right] a hand has just hit the water.
// `gasp`, `shut` (eyes), `churn` (white water round them), `lean` (the head tipping), `p` the
// cycle's phase (for the hair on the water and the foam).
function inSea(who, { drop = 0, hands, slap = [false, false], gasp = false, shut = false, churn = true, lean = 0, p = 0 }) {
  const w = SEA_WHO[who];
  const g = new Grid(SEA_W, SEA_H);
  const oy = L0 - w.chin + drop;
  // The head tips a pixel one way or the other as they thrash (from the chin up).
  const put = (x, y, c) => g.set(w.x + x + (y < w.chin ? Math.round((w.chin - y) * lean) : 0), oy + y, c);
  // Arms, their own thin sleeves, from the shoulders to the hands (at most an arm's length).
  hands.forEach(([out, up], side) => {
    const [sx, sy] = w.shoulders[side];
    const s0 = [w.x + sx, oy + sy];
    let h = [side ? s0[0] + out : s0[0] - out, L0 - 1 + up];
    const d = Math.hypot(h[0] - s0[0], h[1] - s0[1]);
    if (d > 8.5) h = [s0[0] + ((h[0] - s0[0]) * 8.5) / d, s0[1] + ((h[1] - s0[1]) * 8.5) / d];
    limb((x, y, c) => g.set(x, y, c), s0, h, w.sleeve, w.hand, side ? -0.8 : 0.8, who === 'ves' ? 2 : 1);
  });
  for (const { x, y, c } of w.pix()) {
    if (w.arms(x, y)) continue;
    // Ves's long hair: what's down in the water floats out on the surface either side of her.
    if (who === 'ves' && (x === 4 || x === 11) && (c === V.L || c === V.l) && oy + y >= L0 - 1) {
      const out = oy + y - (L0 - 2);
      const sway = Math.round(Math.sin(p - out * 0.8) * 0.6);
      g.set(w.x + x + (x === 4 ? -out : out) + sway, L0 - 1 + (out % 2), c);
      continue;
    }
    put(x, y, c);
  }
  if (shut) for (const [x, y] of w.eyes) put(x, y, LID);
  if (gasp) for (const [x, y] of w.mouth) put(x, y, who === 'ves' ? V.k : P.e);
  g.outline(OUT, SEA_SKIP);
  // White water: a broken ring round them, churning frame to frame; spray off a hand that has
  // just slapped the water; and when the head goes under, the water closing over it.
  if (churn) {
    for (let x = 2; x < SEA_W - 2; x++) {
      const v = g.get(x, L0 - 1);
      if (v && !SEA_SKIP.includes(v)) continue;
      const n = Math.sin(x * 1.7 + p * 2) + Math.sin(x * 0.6 - p);
      if (n > 0.2) g.set(x, L0 - 1, n > 1 ? SPRAY[0] : FOAM);
      if (n > 1.5) g.set(x, L0 - 2, SPRAY[1]);
    }
    hands.forEach(([out], side) => {
      if (!slap[side]) return;
      const [sx] = w.shoulders[side];
      const hx = side ? w.x + sx + out : w.x + sx - out;
      for (const [dx, dy] of [[-2, -2], [0, -3], [2, -2], [-3, -4], [1, -5], [3, -4], [-1, -6], [-4, -1], [4, -1]]) {
        if (!g.get(hx + (side ? -dx : dx), L0 - 1 + dy)) g.set(hx + (side ? -dx : dx), L0 - 1 + dy, (dx + dy) % 2 ? SPRAY[1] : SPRAY[0]);
      }
    });
    if (drop >= 3) for (const [x, y] of [[10, L0 - 3], [15, L0 - 4], [12, L0 - 5], [13, L0 - 2]]) if (!g.get(x, y)) g.set(x, y, SPRAY[0]);
  }
  return g.rows();
}

// Struggling, eight frames round: the head bobbing down under and up (a long ease), one arm
// then the other slapping, gasping when the mouth's out.
const struggle = (who) => cycle(8, (f, p) => {
  // (Out gasping most of the time; a short ducking under, eased in and out.)
  const drop = Math.round(3 * smooth(Math.max(0, -Math.cos(p))));
  const u = f / 8;
  const slapped = (k) => ((k % 1) + 1) % 1 < 0.13;
  return inSea(who, {
    drop,
    hands: [thrashHand(u), thrashHand(u + 0.5)],
    slap: [slapped(u), slapped(u + 0.5)],
    gasp: drop <= 1,
    lean: Math.sin(p + 1) * 0.15,
    p,
  });
});
// Going under for good: no strength left, the sea over the mouth, bobbing lower and lower in
// a slow swell, the hands only pawing weakly at the top of it.
const sinking = (who) => cycle(8, (f, p) => inSea(who, {
  drop: 2 + Math.round((1 - Math.cos(p)) * 0.9),
  hands: [[3.5 + Math.sin(p) * 0.6, Math.round(Math.sin(p) * 0.6)], [3.5 + Math.sin(p + 2) * 0.6, Math.round(Math.sin(p + 2) * 0.6)]],
  lean: Math.sin(p) * 0.08,
  p,
}));
// Out cold, being towed in: eyes shut, face just out, the arms lying out on the water and
// drifting slowly, the head rolling a little; only the water lapping.
const limp = (who) => cycle(12, (f, p) => inSea(who, {
  drop: 0,
  hands: [[5 + Math.round(Math.sin(p) * 0.8), 0], [5 + Math.round(Math.sin(p + 2.4) * 0.8), Math.round(Math.sin(p + 1) * 0.5)]],
  shut: true,
  churn: false,
  lean: Math.sin(p) * 0.1,
  p,
}));
export const TR_HERO_STRUGGLE_SPRITES = struggle('hero');
export const TR_VES_STRUGGLE_SPRITES = struggle('ves');
export const TR_HERO_SINK_SPRITES = sinking('hero');
export const TR_VES_SINK_SPRITES = sinking('ves');
export const TR_HERO_LIMP_SPRITES = limp('hero');
export const TR_VES_LIMP_SPRITES = limp('ves');

// =====================================================================
// THINGS ON THE WATER
// =====================================================================
const LAP = 'rgba(206, 240, 236, 0.75)';
const UNDER = 'rgba(8, 30, 34, 0.55)';

// Her umbrella, blown inside out and floating upside down: the bowl of the canopy
// on the water, the ribs, the handle crooked up out of it, rocking.
function umbrellaFloat(f) {
  const g = new Grid(22, 12);
  const tilt = [0, 1, 0, -1][f];
  g.oval(10, 9, 10, 1.6, UNDER);
  g.oval(10, 7, 9, 3, V.q);
  g.oval(10, 6 + (tilt > 0 ? 1 : 0), 7, 2, V.Q);
  // The ribs, out to the scalloped rim.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + tilt * 0.15;
    g.line(10, 6, 10 + Math.cos(a) * 8, 7 + Math.sin(a) * 2.6, V.q);
    g.set(10 + Math.cos(a) * 9, 7 + Math.sin(a) * 3, V.Q);
  }
  // The handle, crooked up and over.
  const top = 14 + tilt;
  g.line(10, 6, top, 1, V.d);
  g.set(top + 1, 0, V.d);
  g.set(top + 2, 1, V.d);
  g.set(top + 2, 2, V.d);
  g.set(10, 6, V['4']);
  // The swell lapping at the rim.
  g.rect(1 + f % 2, 9, 3, 1, LAP);
  g.rect(15 - f % 2, 10, 4, 1, LAP);
  return g.outline(OUT, [UNDER, LAP]).rows();
}
export const TR_UMBRELLA_FLOAT_SPRITES = { a: umbrellaFloat(0), b: umbrellaFloat(1), c: umbrellaFloat(2), d: umbrellaFloat(3) };

// Haddock's sou'wester (coastFolk.js's navy), on the water by itself, the right way
// up, turning slowly round: the crown, the wide brim, the long flap at the back
// coming round, and the end of its cord trailing.
const HAT = { Y: '#46587a', y: '#33415c', Z: '#6a7c9c', X: '#222b40', t: '#6b4a2c', k: '#1a1220' };
function hatFloat(f) {
  const g = new Grid(28, 15);
  const a = (f / 6) * Math.PI * 2;
  const bob = [0, 0, 1, 1, 1, 0][f];
  g.oval(14, 13, 13, 1.4, UNDER);
  // The back flap, coming round as it turns (behind the brim when it's at the back).
  const fx = 14 + Math.cos(a) * 11;
  const fy = 9 + bob + Math.sin(a) * 2.6;
  if (Math.sin(a) < 0) g.oval(fx, fy, 2.6, 1.4, HAT.y);
  // The brim: wide, floppy, its near edge catching the light.
  g.oval(14, 9.6 + bob, 12, 3, HAT.y);
  g.oval(14, 9 + bob, 11, 2.4, HAT.Y);
  for (let x = 4; x <= 24; x++) {
    const k = (x - 14) / 11;
    g.set(x, Math.round(9 + bob + Math.sqrt(Math.max(0, 1 - k * k)) * 2.4), HAT.Z);
  }
  if (Math.sin(a) >= 0) g.oval(fx, fy, 2.6, 1.4, HAT.y);
  // The crown: a round dome standing up out of the brim, a band round its foot.
  const cx = 14 - Math.round(Math.cos(a) * 0.8);
  g.oval(cx, 5.4 + bob, 5.5, 3.6, HAT.Y);
  g.oval(cx - 2, 4 + bob, 2, 1.2, HAT.Z);
  g.rect(cx - 5, 8 + bob, 11, 1, HAT.X);
  // The cord's end, trailing in the water.
  const tx = 14 + Math.cos(a + 2.2) * 12;
  g.line(14 + Math.cos(a + 2.2) * 7, 11 + bob, tx, 13, HAT.t);
  // The swell lapping at the brim.
  g.rect(2 + (f % 3), 13, 4, 1, LAP);
  g.rect(21 - (f % 2), 13, 4, 1, LAP);
  return g.outline(HAT.k, [UNDER, LAP]).rows();
}
export const TR_HAT_FLOAT_SPRITES = Object.fromEntries(Array.from({ length: 6 }, (_, f) => ['abcdef'[f], hatFloat(f)]));

// (draft, 2026-11-22) Haddock's things washed out of the tower door by the sea and left on the rock
// as it slackens: his sou'wester lying the right way up, a little tipped, sodden and dark, water
// pooled round it; his bell on its side in a wet patch. Two frames each: a glint, a drip.
//   tr_hat_wet           the sou'wester on the rock (2, 28x13)
//   tr_bell_wet          the brass handbell on its side on the rock (2, 12x7)
const WET = 'rgba(12, 34, 36, 0.45)';
const SHEEN = 'rgba(206, 240, 236, 0.85)';
function hatWet(f) {
  const g = new Grid(28, 13);
  // The wet round it, darker on the rock.
  g.oval(14, 10, 13, 2.4, WET);
  // The back flap lying out flat behind, the brim sagging, the crown dented in on one side.
  g.oval(22, 9, 3, 1.4, HAT.y);
  g.oval(14, 8.4, 12, 3, HAT.y);
  g.oval(14, 7.8, 11, 2.4, HAT.Y);
  for (let x = 4; x <= 24; x++) {
    const k = (x - 14) / 11;
    g.set(x, Math.round(7.8 + Math.sqrt(Math.max(0, 1 - k * k)) * 2.4), HAT.Z);
  }
  g.oval(13, 4.6, 5.5, 3.4, HAT.Y);
  g.oval(15, 3.6, 2, 1, HAT.y);
  g.rect(8, 7, 11, 1, HAT.X);
  // The cord lying out on the rock.
  g.line(18, 9, 25, 11, HAT.t);
  // Wet: light caught on the crown and the brim, and a drip running off the brim's edge.
  g.set(11, 3, SHEEN);
  g.set(12, 3, SHEEN);
  g.set(6 + f * 9, 8, SHEEN);
  g.set(4 + f * 18, 10 + f, SHEEN);
  return g.outline(HAT.k, [WET, SHEEN]).rows();
}
export const TR_HAT_WET_SPRITES = { a: hatWet(0), b: hatWet(1) };

const BELLW = ['#5c3e10', '#a07020', '#d8a838', '#fae27c'];
function bellWet(f) {
  // (Handbell size: the bell in the sluice room, laid down, about half the height it stands.)
  const g = new Grid(12, 7);
  g.oval(6, 5.5, 5.5, 1.2, WET);
  // On its side, mouth to the right: the stub of handle out to the left, the brass flaring to the lip.
  g.rect(1, 2, 3, 1, '#6c5440');
  for (let x = 4; x <= 9; x++) {
    const half = 1 + (x - 4) * 0.35;
    for (let y = Math.round(2.5 - half); y <= Math.round(2.5 + half); y++) g.set(x, y, BELLW[1]);
  }
  for (let x = 5; x <= 8; x++) g.set(x, 1, BELLW[3]);
  g.rect(9, 0, 1, 5, BELLW[0]);
  g.set(10, 3, '#505c6a');
  // Wet light running down it.
  g.set(5 + f * 2, 2, SHEEN);
  return g.outline(OUT, [WET, SHEEN]).rows();
}
export const TR_BELL_WET_SPRITES = { a: bellWet(0), b: bellWet(1) };


// =====================================================================
// BRAMBLE ON THE BEACH
// =====================================================================
const HATCHET = [B.S, B.M, B.O, B.l];
// Washed up face down: his own drawing laid down flat, wet; `heave`, his back lifts.
function brambleLie(heave) {
  const flat = turned(noHatchet(BRAMBLE_FRAMES.downIdle), B, -Math.PI / 2, 24);
  const g = new Grid(24, 14);
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const c = flat.get(x, y);
    if (c && c !== B.k) g.set(x, y - 7 - (heave && x > 8 && x < 16 ? 1 : 0), c);
  }
  // The wet sand dark round him, the sea's last wash running off.
  g.outline(OUT);
  for (const [x, y] of [[2, 13], [9, 13], [15, 13], [21, 12]]) if (!g.get(x, y)) g.set(x, y, LAP);
  return g.rows();
}
export const TR_BRAMBLE_LIE_SPRITES = { a: brambleLie(false), b: brambleLie(true) };

// From behind, going for the water. `stage` 0: crouched to spring, arms swung back;
// 1: springing, stretched tall, arms straight up; 2: in the air, flat out, arms
// together over his head, boots together.
function brambleDive(stage) {
  const g = new Grid(18, 27);
  const up = noHatchet(BRAMBLE_FRAMES.upIdle);
  if (stage === 0) {
    // Head and shirt three rows lower, the knees bent out, hands back by his hips.
    g.paste(up.slice(0, 15), B, 1, 8);
    g.paste(['..k))Lk..k))Lk..'], B, 1, 26);
    g.paste(['...kDDDDDDDDk...', '..kDDk....kDDk..', '..kDk......kDk..'], B, 1, 23);
    g.rect(2, 21, 2, 2, B.C);
    g.rect(14, 21, 2, 2, B.C);
  } else {
    const lift = stage === 2 ? 2 : 0;
    // (Without the arms hanging at his sides: they go up.)
    g.paste(up, B, 1, 6 - lift, { keep: (color, x, y) => !(y >= 12 && color === B.C && (x <= 4 || x >= 12)) });
    // Arms up over his head, his own length (not a pixel longer), hands up by his crown.
    // (18 Nov, draft: they were stretched to twice their length before.)
    for (const [sx, hx] of [[5, 4], [13, 14]]) limb((x, y, c) => g.set(x, y, c), [sx, 19 - lift], [hx, 11 - lift], B[3], B.C, 0, 2);
    if (stage === 2) {
      // Flat out: boots together and pointed, off the ground.
      for (let y = 22; y < 27; y++) g.rect(0, y, 18, 1, null);
      g.paste(['....kDDDDDDk....', '.....kDDDDk.....', '.....k)LL)k.....'], B, 1, 22);
    } else {
      // One boot pushing off, the other already up.
      for (let y = 25; y < 27; y++) g.rect(0, y, 18, 1, null);
      g.paste(['...kDwk..kDDk...', '..k))Lk..k))k...', '.........kLk....'], B, 1, 24);
    }
  }
  return g.outline(OUT).rows();
}
export const TR_BRAMBLE_DIVE_SPRITES = { a: brambleDive(0), b: brambleDive(1), c: brambleDive(2) };

// Facing you, bent into it, walking backwards up the sand: his own drawing (eyes screwed
// shut, teeth gritted), elbows out, both fists up at his shoulders gripping what's behind him
// (the hero's hand and Ves's). Eight frames: a slow heave down and up, a boot lifting and
// digging in, then the other; sea water running off him. 24x22, the fists at (5,10) and
// (19,10) as the scene's `hold` offsets expect (redone 18 Nov from his sprite, draft).
const HAUL_W = 24;
const HAUL_H = 22;
const HAUL_FISTS = [[5, 10], [19, 10]];
function brambleHaul(f, p) {
  const g = new Grid(HAUL_W, HAUL_H);
  const dip = Math.round(smooth((1 - Math.cos(p)) / 2));
  const step = [Math.round(-Math.max(0, Math.sin(p)) * 1.4), Math.round(-Math.max(0, -Math.sin(p)) * 1.4)];
  const put = (x, y, c) => g.set(4 + x, y, c);
  // Arms first (behind his head): shoulders to the fists, the fists his own bare hands.
  HAUL_FISTS.forEach(([fx, fy], side) => {
    const sh = [side ? 4 + 13 : 4 + 5, 13 + dip];
    limb((x, y, c) => g.set(x, y, c), sh, [fx, fy + dip], B[3], B.C, side ? 1 : -1);
    g.rect(fx - (side ? 0 : 1), fy + dip - 1, 2, 2, B.C);
  });
  for (const { x, y, c } of BRAMBLE_PIX) {
    if (y < 18) { put(x, y + dip, c); continue; }
    // Legs: the one lifting comes up a pixel (the trousers' top row stays to join it).
    const leg = x < 8 ? 0 : 1;
    put(x, y + (y >= 19 ? step[leg] : 0), c);
    if (y === 18 && dip) put(x, y, c);
  }
  // Teeth gritted.
  for (const x of [8, 9, 10]) put(x, 11 + dip, '#ffffff');
  put(7, 11 + dip, B.k);
  put(11, 11 + dip, B.k);
  g.outline(OUT, [LAP]);
  // Sea water running off him, a drop at a time.
  const drip = Math.floor((p / TAU) * 4);
  g.set(6, 15 + drip, LAP);
  g.set(18, 17 + ((drip + 2) % 4) - 1, LAP);
  if (dip) g.set(18, 4, '#d8f0fa');
  return g.rows();
}
export const TR_BRAMBLE_HAUL_SPRITES = cycle(8, brambleHaul);

// The two of them dragged on their backs, each by one arm up past the head into his fist,
// lying the way the game draws someone lying (on their side, as tr_bramble_lie): the hero to
// his left with his head toward him, Ves to his right with hers. Their own drawings, eyes
// shut; eight frames of the legs and loose arm trailing, the scarf's end wavering, her hair
// fanned out on the sand. The hero's is 28x16 and Ves's 31x18 (as before), but the held hand
// is now at the end of an arm of their own length, so the scene's `hold` offsets are
// { x: -16, y: -9 } for the hero and { x: 20, y: -8 } for Ves.
function heroDragged(f, p) {
  const g = new Grid(16, 28);
  const put = (x, y, c) => g.set(2 + x, 1 + y, c);
  // The held arm (his right), up past his head.
  limb((x, y, c) => g.set(x, y, c), [12, 12], [13, 4], P.c, P.s);
  // The other arm loose at his side, drifting a pixel out and back.
  const loose = Math.round(smooth((1 + Math.sin(p)) / 2));
  limb(put, [1, 11], [1 - loose, 14], P.c, P.s);
  for (const { x, y, c } of HERO_PIX) {
    if (SEA_WHO.hero.arms(x, y)) continue;
    // Legs dragging, a pixel one way and the other.
    const dx = y >= 16 ? Math.round(Math.sin(p + (x < 6 ? 0 : 2)) * 0.6) : 0;
    put(x + dx, y, c);
  }
  for (const [x, y] of SEA_WHO.hero.eyes) put(x, y, LID);
  // The scarf's end trailing down along him, wavering.
  trail(put, [3, 10], [-0.2, 1], 5, p * 2, [P.f, P.f, P.f, '#c85a2a'], 1);
  return turnGrid(g.outline(OUT), true).rows();
}
function vesDragged(f, p) {
  const g = new Grid(18, 31);
  const put = (x, y, c) => g.set(1 + x, y - 5, c);
  // The held arm (her left), up past her head; the other loose, drifting.
  limb((x, y, c) => g.set(x, y, c), [4, 11], [3, 3], V.G, V['4'], 0, 2);
  const loose = Math.round(smooth((1 + Math.sin(p + 1)) / 2));
  limb(put, [12, 16], [13 + loose, 21], V.G, V['4'], 0, 2);
  for (const { x, y, c } of VES_PIX) {
    let dx = 0;
    // Her long hair fanned out on the sand, the ends shifting a little.
    if ((x === 4 || x === 11) && y >= 12 && y <= 15 && (c === V.L || c === V.l)) dx = (x === 4 ? -1 : 1) * Math.round((y - 11) * 0.5 + Math.sin(p - y) * 0.5);
    if (y >= 23) dx = Math.round(Math.sin(p + (x < 8 ? 0 : 2.4)) * 0.6);
    put(x + dx, y, c);
  }
  for (const [x, y] of SEA_WHO.ves.eyes) put(x, y, LID);
  trail(put, [11, 16], [0.3, 1], 5, p * 2, [V.E, V.E, V.T, V.E, V.E], 1);
  return turnGrid(g.outline(OUT), false).rows();
}
export const TR_HERO_DRAGGED_SPRITES = cycle(8, heroDragged);
export const TR_VES_DRAGGED_SPRITES = cycle(8, vesDragged);

// The hatchet he dropped on the sand.
function hatchet(glint) {
  const g = new Grid(14, 7);
  g.line(1, 4, 10, 2, B.l);
  g.set(5, 3, '#6a4426');
  g.rect(9, 0, 3, 4, B.M);
  g.rect(12, 1, 1, 3, B.S);
  g.set(10, 3, B.O);
  if (glint) g.set(12, 1, '#ffffff');
  g.outline(OUT);
  g.rect(2, 6, 9, 1, 'rgba(40, 46, 44, 0.35)');
  return g.rows();
}
export const TR_HATCHET_SPRITES = { a: hatchet(false), b: hatchet(true) };

// =====================================================================
// UNDER THE WATER (for the 'undertow' vision in tideVisions.js, drawn twice size)
// =====================================================================
// Redone 18 Nov 2026 (draft), second go: built from the three of them as they are in the
// game (player.js, vesper.js, bramble.js), the same heads, faces, hair, sizes and colours,
// and only their own pieces moved. What makes it is the motion: long, slow cycles (12
// frames for the two sinking, 8 for Bramble's stroke), everything eased, nothing more than a
// pixel or two at a time: hair lifting and settling a lock at a time, a scarf end and a coat
// hem rippling (a wave travelling along them), the body leaning a little one way and back,
// the arms drifting out and back. All of them the right way up as they go; the vision only
// moves them. TR_UW_HANDS says where the hands are, so the vision can join them up.
// --- The hero -------------------------------------------------------------------------
// His standing drawing (12x18), set at (4, 6) in a 22x28 picture. Arms are his own one-pixel
// sleeves and hands (columns 1 and 10, rows 11-13); legs rows 16-17.
const HERO_AT = [5, 6];
function uwHero(f, towed) {
  const n = 12;
  const p = (f / n) * TAU;
  const g = new Grid(22, 28);
  // Leaning, slowly, a pixel at most from head to feet, about his middle.
  const lean = Math.sin(p) * (towed ? 0.05 : 0.08);
  const put = (x, y, c) => g.set(HERO_AT[0] + x + Math.round((y - 12) * lean), HERO_AT[1] + y, c);
  // Arms drifting: sinking, they float up and out a little and settle; towed, they trail down.
  const drift = smooth((1 + Math.sin(p + 0.6)) / 2);
  for (const side of [0, 1]) {
    const m = (x) => (side ? 11 - x : x);
    const sway = side ? drift : 1 - drift;
    const hand = towed ? [m(1 - Math.round(sway)), 15 + Math.round(sway)] : [m(0 - Math.round(sway * 1.5)), 13 - Math.round(1 + sway * 1.5)];
    limb(put, [m(1), 11], hand, P.c, P.s, towed ? 0 : (side ? 1 : -1) * 0.8);
  }
  // Legs, hanging, each easing a pixel to and fro out of step with the other.
  for (const { x, y, c } of HERO_PIX) {
    if (y >= 11 && y <= 13 && (x <= 1 || x >= 10)) continue;
    let dx = 0;
    if (y >= 16) dx = x < 6 ? Math.round(Math.sin(p + 1) * 0.6) : Math.round(Math.sin(p + 2.6) * 0.6);
    put(x + dx, y, c);
  }
  // Eyes shut; the mouth a little open.
  for (const x of [2, 3, 8, 9]) put(x, 6, LID);
  put(6, 7, '#b0705e');
  // His hair lifting off his head in two soft locks, rising and settling out of step;
  // towed up, it's flat to his head.
  if (!towed) {
    // (A pixel at most, two wide: a soft lift, never a spike.)
    [[2, 0], [5, 2.1], [8, 4.2]].forEach(([x, ph]) => {
      if (smooth((1 + Math.sin(p + ph)) / 2) < 0.55) return;
      put(x, 0, P.h);
      put(x + 1, 0, P.h);
    });
  }
  // The scarf's end, off the side of his neck: drifting up and out as he sinks, trailing down
  // as he's pulled up; a wave running along it.
  trail(put, [9, 10], towed ? [0.35, 1] : [0.9, -0.3], 5, p * (towed ? 2 : 1), [P.f, P.f, P.f, '#c85a2a'], 1);
  return g.outline(OUT).rows();
}
export const TR_UW_HERO_SPRITES = Object.fromEntries(Array.from({ length: 12 }, (_, f) => [`f${f}`, uwHero(f, false)]));
export const TR_UW_HERO_TOWED_SPRITES = Object.fromEntries(Array.from({ length: 12 }, (_, f) => [`f${f}`, uwHero(f, true)]));

// --- Ves -----------------------------------------------------------------------------
// Her standing drawing (16x26) without the umbrella (its canopy, the shaft and the mitten on
// it): head, her long hair down both sides, the scarf with its pink stripe, the blue coat,
// stockings and boots. Set at (4, 3) in a 24x32 picture, rows 6 down.
const VES_AT = [4, 3];
function uwVes(f, towed) {
  const n = 12;
  const p = (f / n) * TAU;
  const g = new Grid(24, 32);
  const lean = Math.sin(p + 0.8) * (towed ? 0.04 : 0.07);
  const put = (x, y, c) => g.set(VES_AT[0] + x + Math.round((y - 17) * lean), VES_AT[1] + y, c);
  const drift = smooth((1 + Math.sin(p + 2)) / 2);
  // Arms: thin coat sleeves from under her hair, mittens. Towed, the left one is up in his hand.
  for (const side of [0, 1]) {
    const m = (x) => (side ? 15 - x : x);
    const sway = side ? drift : 1 - drift;
    if (towed && !side) { limb(put, [3, 16], [2, 8], V.G, V['4'], 0, 2); continue; }
    const hand = towed ? [m(3 - Math.round(sway)), 22 + Math.round(sway)] : [m(1 - Math.round(sway * 1.5)), 20 - Math.round(1 + sway * 1.5)];
    limb(put, [m(3), 16], hand, V.G, V['4'], towed ? 0 : (side ? 1 : -1) * 0.8, 2);
  }
  for (const { x, y, c } of VES_PIX) {
    let dx = 0;
    let dy = 0;
    // The long hair down her sides: its ends lift out and settle, the lower the more.
    if ((x === 4 || x === 11) && y >= 12 && y <= 15 && (c === V.L || c === V.l)) {
      const k = (y - 11) / 4;
      const w = smooth((1 + Math.sin(p - (y - 12) * 0.7 + (x === 4 ? 0 : 2))) / 2);
      dx = (x === 4 ? -1 : 1) * Math.round(w * k * (towed ? 1 : 2));
      if (towed) dy = Math.round(w * k);
    }
    // Her boots hanging, easing a pixel to and fro out of step.
    if (y >= 23) dx = x < 8 ? Math.round(Math.sin(p + 1) * 0.6) : Math.round(Math.sin(p + 2.8) * 0.6);
    put(x + dx, y + dy, c);
  }
  // The hair's gap at her sides filled where the ends have lifted out (so it's hair, not a gap).
  // (Two soft locks on top lifting and settling, like the hero's; flat when she's towed up.)
  if (!towed) {
    [[5, 0.5], [8, 2.6]].forEach(([x, ph]) => {
      if (smooth((1 + Math.sin(p + ph)) / 2) < 0.55) return;
      put(x, 6, V.l);
      put(x + 1, 6, V.L);
    });
  }
  // Eyes shut.
  for (const x of [5, 6, 9, 10]) put(x, 11, LID);
  // The coat's hem rippling, a wave running along it.
  for (let x = 3; x <= 12; x++) {
    const up = Math.sin(p * (towed ? 2 : 1) - x * 0.9);
    if (up > 0.35) put(x, 22, x === 4 || x === 11 ? V.J : V.G);
  }
  // The scarf's end off the side of her neck, drifting up or trailing down, with its stripe.
  trail(put, [11, 15], towed ? [0.35, 1] : [0.85, 0.25], 4, p * (towed ? 2 : 1), [V.E, V.E, V.T, V.E], 1);
  return g.outline(OUT).rows();
}
export const TR_UW_VES_SPRITES = Object.fromEntries(Array.from({ length: 12 }, (_, f) => [`f${f}`, uwVes(f, false)]));
export const TR_UW_VES_TOWED_SPRITES = Object.fromEntries(Array.from({ length: 12 }, (_, f) => [`f${f}`, uwVes(f, true)]));

// --- Bramble -------------------------------------------------------------------------
// His standing drawing (16x21) with the hatchet and the hand on it taken off, holding his
// breath: eyes screwed shut, cheeks puffed pink. Set at (6, 8) in a 28x32 picture, the right
// way up; turned over for the dive. Arms are his own thin red sleeves and bare hands, drawn
// from the shoulders (5,13) and (13,13); legs kick a pixel each way, out of step.
const BR_AT = [6, 8];
const SHOULDERS = [[5, 13], [13, 13]];
// His left hand's way round one stroke (the right is the mirror): up past his head, out wide,
// pulled down to his hip, back in to his chest; eased from one to the next.
const STROKE_KEYS = [[3, 5], [-3, 9], [1, 19], [4, 17]];
const strokeHand = (k) => {
  const i = Math.floor(k * 4) % 4;
  const u = smooth(k * 4 - Math.floor(k * 4));
  const a = STROKE_KEYS[i];
  const b = STROKE_KEYS[(i + 1) % 4];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
};
// Where each hand is held when he's reaching (up and out, the right way up) and climbing
// (down and out at his sides, so the two of them hang clear of him).
const REACH_HAND = [[0, 6], [18, 6]];
const CLIMB_HAND = [[-1, 19], [19, 19]];
function brambleSwim(f, n, { arms = 'stroke', reachOut = 1 } = {}) {
  const p = (f / n) * TAU;
  const g = new Grid(28, 32);
  const put = (x, y, c) => g.set(BR_AT[0] + x, BR_AT[1] + y, c);
  const mirror = ([x, y]) => [18 - x, y];
  const hands = [];
  if (arms === 'stroke') {
    const k = f / n;
    hands.push(strokeHand(k), mirror(strokeHand(k)));
  } else if (arms === 'reach') {
    // One arm stretching down for her, the fingers opening and closing; the other still pulling.
    const r = REACH_HAND[0];
    hands.push([r[0], r[1] + Math.round((1 - reachOut) * 3)], mirror(strokeHand(f / n)));
  } else if (arms === 'hold') hands.push(REACH_HAND[0], REACH_HAND[1]);
  else hands.push(CLIMB_HAND[0], CLIMB_HAND[1]);
  // (No arm longer than his own: eight pixels from the shoulder at most, or he goes lanky.)
  const reachable = (h, side) => {
    const [sx, sy] = SHOULDERS[side];
    const d = Math.hypot(h[0] - sx, h[1] - sy);
    return d <= 8.5 ? h : [sx + ((h[0] - sx) * 8.5) / d, sy + ((h[1] - sy) * 8.5) / d];
  };
  hands.forEach((h, side) => limb(put, SHOULDERS[side], reachable(h, side), B[3], B.C, arms === 'stroke' ? (side ? -1 : 1) : 0, 2));
  // Legs kicking, out of step, eased: a pixel up, a pixel down.
  const kick = [Math.round(Math.sin(p) * 1), Math.round(Math.sin(p + Math.PI) * 1)];
  for (const { x, y, c } of BRAMBLE_PIX) {
    if (y < 19) { put(x, y, c); continue; }
    const leg = x < 8 ? 0 : 1;
    const dy = kick[leg];
    put(x, y + dy, c);
    if (dy > 0 && y === 19) put(x, y, c);
  }
  // Cheeks puffed pink, holding his breath.
  put(6, 10, '#f0a090');
  put(12, 10, '#f0a090');
  return g.outline(OUT);
}
const upsideDown = (g) => {
  const t = new Grid(g.w, g.h);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) t.set(g.w - 1 - x, g.h - 1 - y, g.get(x, y));
  return t;
};
const frames8 = (make) => Object.fromEntries(Array.from({ length: 8 }, (_, f) => [`f${f}`, make(f)]));
// Diving head first, straight down: the whole stroke, eight frames.
export const TR_UW_BRAMBLE_SPRITES = frames8((f) => upsideDown(brambleSwim(f, 8)).rows());
// Reaching down for Ves, the hand stretching out and the fingers going; then holding her and
// reaching for the hero (both arms out); then climbing the right way up, holding them both.
export const TR_UW_BRAMBLE_REACH_SPRITES = frames8((f) => upsideDown(brambleSwim(f, 8, { arms: 'reach', reachOut: smooth((1 + Math.sin((f / 8) * TAU)) / 2) })).rows());
export const TR_UW_BRAMBLE_REACH2_SPRITES = frames8((f) => upsideDown(brambleSwim(f, 8, { arms: 'hold' })).rows());
export const TR_UW_BRAMBLE_PUFF_SPRITES = frames8((f) => brambleSwim(f, 8, { arms: 'climb' }).rows());

// Where the hands are, in pixels of each drawing (from its top-left corner): Bramble's two
// hands as he dives (`dive`, upside down: [his left, his right]) and as he climbs (`climb`);
// where he holds the hero (the scarf at his neck) and Ves (her held-up mitten), in their
// `towed` drawings (which line up with the sinking ones, so only the arm moves).
const flipPoint = ([x, y]) => [27 - x, 31 - y];
export const TR_UW_HANDS = {
  dive: REACH_HAND.map(([x, y]) => flipPoint([BR_AT[0] + x, BR_AT[1] + y])),
  climb: CLIMB_HAND.map(([x, y]) => [BR_AT[0] + x, BR_AT[1] + y]),
  hero: [HERO_AT[0] + 7, HERO_AT[1] + 9],
  ves: [VES_AT[0] + 2, VES_AT[1] + 8],
};

// Ves, a mitten pressed to her mouth (her own standing drawing), a tremble.
function vesMouth(f) {
  const g = new Grid(16, 26);
  g.paste(VES_FRAMES.downIdle, V, 0, 0);
  // The arm up across the coat, the mitten over her mouth.
  g.line(4, 17, 6, 13, V.G, 2);
  g.rect(6, 12, 3, 2, V['4']);
  g.set(5, 12, V.k);
  return g.rows().map((row) => (f ? row : row));
}
export const TR_VES_MOUTH_SPRITES = { a: vesMouth(0), b: ['................', ...vesMouth(1).slice(0, 25)] };

// --- The lamp room's glass, blown in ------------------------------------------------
const IL_GLASS = ['#16303a', '#22444e', '#3a6670', '#8ab8b4'];
const SKY = ['#081814', '#10261f', '#1c4434', '#4c8a6c'];
const SHARD = ['#3a6670', '#8ab8b4', '#c8eee6'];
const h2 = (x, y, k = 0) => {
  const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
// Any of the glass's drawings with its panes gone: what's left of each pane is a ragged
// edge of teeth along the iron, and through the rest the storm sky, rain streaking it.
// `snap`: columns of mullion broken out (from x0 to x1, rows y0 to y1).
function blownIn(rows, snaps = []) {
  const h = rows.length;
  const w = rows[0].length;
  const g = new Grid(w, h);
  const colour = (x, y) => IL_PALETTE[rows[y]?.[x]];
  const isGlass = (x, y) => IL_GLASS.includes(colour(x, y));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = colour(x, y);
      if (!c) continue;
      const broken = snaps.some(([x0, x1, y0, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
      if (!isGlass(x, y) && !broken) { g.set(x, y, c); continue; }
      // How far in from the frame this bit of the pane is.
      let d = 9;
      for (let k = 1; k < 9; k++) {
        if (!isGlass(x - k, y) || !isGlass(x + k, y) || !isGlass(x, y - k) || !isGlass(x, y + k)) { d = k; break; }
      }
      // A few long teeth left in the frame (in clumps), the odd short one; the rest gone.
      const clump = h2(Math.floor(x / 3), Math.floor(y / 5), 4) > 0.9;
      const tooth = !broken && ((d === 1 && h2(x, y) > 0.82) || (clump && d <= 2));
      if (tooth) g.set(x, y, d === 1 && h2(x, y, 2) > 0.5 ? SHARD[2] : SHARD[h2(x, y, 3) > 0.4 ? 1 : 0]);
      else {
        // The storm sky through it: green-black, lighter low down where the sea throws the light back, rain.
        const streak = (x * 2 - y * 3 + 40) % 9 === 0;
        g.set(x, y, streak ? SKY[3] : SKY[y > h * 0.45 ? 2 : h2(x, y, 5) > 0.8 ? 1 : 0]);
      }
    }
  }
  return g.rows();
}

// Glass all over the boards, and a length of iron torn out of the frame.
function shards() {
  const g = new Grid(32, 12);
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(h2(i, 1) * 31);
    const y = Math.floor(h2(i, 2) * 11);
    const big = h2(i, 3) > 0.75;
    g.set(x, y, SHARD[big ? 1 : 0]);
    if (big) { g.set(x + 1, y, SHARD[0]); g.set(x, y - 1, SHARD[2]); }
  }
  for (const [x, y] of [[4, 6], [17, 3], [26, 8], [11, 9]]) g.set(x, y, '#ffffff');
  return g.rows();
}
function spar() {
  const g = new Grid(32, 10);
  g.line(1, 7, 29, 2, '#2e343c', 2);
  g.line(2, 8, 30, 3, '#1c2026');
  g.line(1, 6, 28, 1, '#4a5260');
  // Bolts, a bent end, a tooth of glass still in it.
  for (const x of [6, 14, 22]) g.set(x, 6 - Math.round(x / 6), '#6a7480');
  g.set(30, 1, '#2e343c');
  g.set(31, 0, '#2e343c');
  g.set(18, 3, SHARD[1]);
  g.set(18, 2, SHARD[2]);
  g.outline(OUT);
  g.rect(3, 9, 26, 1, 'rgba(0, 0, 0, 0.3)');
  return g.rows();
}
// The great lamp, lit: the dead lamp's drawing with its glass burning. The rings go from
// white at the heart to gold at the rim; the crack stays, black across the light.
function lampLit() {
  const rows = LL_PROP_SPRITES.ll_dead_lamp;
  const g = new Grid(rows[0].length, rows.length);
  const WARM = { '#0e1c20': '#ffd878', '#16282e': '#f6c458', '#22404a': '#fff0b0', '#3a6670': '#fffbe0', '#1a1a1a': '#ffffff' };
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const c = LL_PALETTE_EXTRA[ch];
    if (!c) return;
    const d = Math.hypot(x - 34, y - 30);
    // (Only the glass in the drum: the same dark colours are in the brass's shadows lower down.)
    g.set(x, y, d < 25 && WARM[c] ? (d < 8 ? '#ffffff' : WARM[c]) : c);
  }));
  return g.rows();
}
function sill() {
  const g = new Grid(32, 2);
  g.rect(0, 0, 32, 1, '#a07820');
  g.rect(0, 1, 32, 1, '#2a1c08');
  return g.rows();
}
function boardsTorn() {
  const g = new Grid(32, 14);
  // The hole: dark, the grating's bars across it, the sea's green far down between them.
  for (let y = 2; y < 12; y++) {
    const x0 = 3 + Math.round(h2(y, 1, 8) * 3);
    const x1 = 28 - Math.round(h2(y, 2, 8) * 4);
    for (let x = x0; x <= x1; x++) g.set(x, y, (x % 4 === 0 || y % 4 === 1) ? '#2a343c' : h2(x, y, 9) > 0.86 ? '#17574a' : '#06090c');
    g.set(x0, y, '#141c24');
  }
  for (let x = 4; x < 28; x += 4) g.set(x, 5, '#4a5a66');
  // Board ends, split and lifted round its edge.
  for (const [x, y, w] of [[1, 1, 7], [10, 0, 6], [19, 1, 8], [2, 12, 9], [14, 13, 7], [23, 12, 6]]) {
    g.rect(x, y, w, 1, '#564838');
    g.set(x + w - 1, y, '#6a5a46');
    g.set(x, y + (y < 6 ? 1 : -1), '#2e241a');
  }
  g.line(26, 3, 31, 0, '#4e4034');
  g.line(27, 3, 31, 1, '#2e241a');
  return g.rows();
}
export const TR_PROP_SPRITES = {
  tr_lamp_lit: lampLit(),
  tr_sill: sill(),
  tr_boards_torn: boardsTorn(),
  tr_glass_broken: blownIn(IL_PROP_SPRITES.il_lantern_glass, [[16, 17, 4, 11]]),
  tr_glass_broken_b: blownIn(IL_PROP_SPRITES.il_lantern_glass, [[8, 9, 13, 22], [24, 25, 3, 8]]),
  tr_glass_broken_corner: blownIn(IL_PROP_SPRITES.il_lantern_glass_corner),
  tr_glass_broken_corner_r: blownIn(IL_PROP_SPRITES.il_lantern_glass_corner_r),
  tr_glass_shards: shards(),
  tr_spar: spar(),
};

export const TR_PALETTE = palette;
// For props.js: every colour these drawings use.
export const TR_PALETTE_EXTRA = palette;
