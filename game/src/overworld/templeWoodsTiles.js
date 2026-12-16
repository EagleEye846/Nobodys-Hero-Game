import { TILE_SIZE as T } from '../config.js';
import { GRASS_STYLE, CANOPY_STYLE } from './templeWoodsStyle.js';

// How THE TEMPLE WOODS look (chapter 7, area 6): stone steps going up through old cedars with blossom
// between them, mossy and cold, the spring, the walled court, the moss garden, the bell house roof; and
// inside the pagoda. (draft, 8 December 2026)
//
// Out of doors a Temple Woods room is a blossom-valley room (`tileLook: 'blossom'`, so the falling petals,
// the gusts, frost, the cherries `T` / `J` / `I` and the open air `_` with Mount Tsuki all still come from
// blossomTiles.js) with `town: 'temple'`. For those rooms only, these letters are drawn the woods' way:
//
//   #  the cedar canopy from above (solid): dark needle sprays in round clumps lit from the top left, and
//      here and there a cherry in flower between them (pink clumps), so a wall of woods reads as old tall
//      forest, not a park.
//   W  the woods' front (solid): huge cedar trunks, red-brown and stringy, going up into the needles; the
//      gloom between them, fainter trunks further in; a hanging fringe of needles (or blossom) along the
//      top, roots flaring and moss at the foot. Two rows of W make a taller front.
//   V  the same with one great old cedar right in front: a broad trunk, its roots spread across the tile.
//   R  cedar roots (solid): thick roots knotted over the mossy ground, for the woods' ragged edges and
//      for splitting a flight of steps.
//   s  mossy stone steps (walkable): granite treads two to a tile, moss in the joints and creeping in from
//      the sides, a petal or a needle lying on them. Lay flights going up the screen.
//   !  a LOOSE tread (walkable, the Dead City's crumbling floor, crumble.js): the same steps, but this
//      tread's split, sunk a pixel, a dark seam round it, its moss torn. It goes if you stop on it; the
//      cracks, the chunks, the dust and the hole are drawn in mossy stone and dark earth (crumble.js).
//   n  old flagstones, moss between them (walkable): the court, the landings, the bell house floor.
//   ;  moss (walkable): deep cushion moss, needles and petals in it.
//   ,  grass in the woods' shade (walkable): darker and thinner than the valley's, moss through it.
//   .  trodden earth under the cedars (walkable): needles lying thick.
//   =  raked gravel (walkable): pale, raked in lines, and in rings round whatever stands in it.
//   A  the court wall (solid): white plaster gone green at the foot, a stone footing, a coping of grey
//      tiles. A run going up the screen shows its tiled top; a run across shows its face (two rows of A
//      make a taller face: coping on the top row, footing on the bottom).
//   ~  the spring (solid): clear deep water, teal going dark in the middle, stones on its rim.
//   u  the spring's shallows (walkable, you wade): clear water over pebbles. River Koi swim here.
//      Frost lays ice along the spring's edges (templeIce below), thicker the frostier, petals in it.
//   g  the stone bridge's deck (walkable): granite slabs, lighter on the crown, a low kerb each side. The
//      arch's face over the water is a prop (`twp_bridge`, templeWoodsProps.js) on the row below.
//   r  a roof you can walk on (walkable): grey clay tiles in rows with moss on them, a ridge cap along its
//      top row. The bell house roof (from the ridge behind it).
//   e  the eaves (solid): the roof's lower edge, round tile ends, the dark under them.
//   h  the bell house as a tall face, seen from its yard (solid): its roof's front on the top two rows (ridge,
//      courses, the eave with icicles), then the old boards of its back wall, posts every four tiles, a stone
//      sill at the foot. For the bell rope (templeWoods.js: Bramble climbs ropes hanging on it); the beams, the
//      hatch, the striker and the rope ladder are props (`twp_beam`, `twp_wall_hatch`, `twp_striker_*`, ...).
//
// Indoors, the PAGODA (`town: 'pagoda'`, `indoors: true`; its top floor `tileLook: 'blossom'` and not
// indoors, so the valley shows past the balcony):
//   #  the dark up in the rafters        h  a wall: dark old posts and a beam, faded plaster panels
//   o  the old floor: wide boards, dust and fallen petals, worn pale where feet went
//   0  a gap in the floor (solid): broken board ends, the joists, the floor below far down in the dark
//   I  a corner post (standing)          f  the balcony rail (solid): red-brown rail on posts
//   e  the roof below, seen from the balcony (solid): grey tiles sloping away, moss, the eave's edge
//   _  open air (the valley; blossomTiles.js draws it)
//
// After the tiles (blossomTiles.js calls them): `templeShade` darkens the ground along the foot of the
// woods and under the canopy's edge; `templeIce` lays ice on the spring's edges and freezes petals to
// the steps and flagstones where the room has frost.
//
// tileset.js calls installTempleWoodsTiles after the River's.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;
const n2 = (x, y, s) => hash(Math.floor(x), Math.floor(y), s);
function smooth(x, y, scale, salt) {
  const fx = x / scale;
  const fy = y / scale;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const ux = fx - ix;
  const uy = fy - iy;
  const s = (t) => t * t * (3 - 2 * t);
  const a = n2(ix, iy, salt);
  const b = n2(ix + 1, iy, salt);
  const c = n2(ix, iy + 1, salt);
  const d = n2(ix + 1, iy + 1, salt);
  const top = a + (b - a) * s(ux);
  const bottom = c + (d - c) * s(ux);
  return top + (bottom - top) * s(uy);
}

export const isTempleRoom = (room) => room?.town === 'temple' && !room.indoors;
export const isPagodaRoom = (room) => room?.town === 'pagoda';

// --- Palettes ---
const NEEDLE = ['#13251b', '#1a3023', '#223d2b', '#2c4c34', '#3a5e40', '#4d744e'];
const NEEDLE_HI = '#6a9064';
const CROWN = ['#e79bbb', '#f4b2cc', '#f7c2d6', '#fbd3e1'];
const CROWN_DARK = '#b8668e';
const CROWN_DEEP = '#8e4a70';
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'];
const PETAL_DEEP = '#d8709a';
const BARK = ['#2e1a14', '#45271b', '#5e3524', '#784530', '#94593c', '#ad7050'];
const GLOOM = ['#0f1a14', '#142219', '#1a2b20'];
const MOSS = ['#345a2c', '#426e38', '#517e40', '#62904a', '#78a656', '#98c468'];
const STONE = ['#6c6f68', '#7f827a', '#92958c', '#a5a79d', '#b9baaf', '#cfcfc4'];
const JOINT = '#4a5046';
const EARTH = ['#6e5236', '#7c5e40', '#8a6a48', '#987652'];
// (draft, 9 Dec 2026) Muted: the old bright orange read as stray scratch marks.
const LITTER = ['#6a5034', '#77603f', '#5a442e', '#82684a'];
const GRAVEL = ['#d6d4ca', '#dcdad1', '#cfccc1'];
const GROOVE = '#aaa79b';
const GROOVE_HI = '#eeede6';
const PLASTER = ['#d9d3c4', '#e6e1d4', '#c9c2b0'];
const ROOFTILE = ['#3a3f48', '#4a505a', '#5c636e', '#727a86', '#8c94a0'];
const WATER_DEEP = [38, 92, 112];
const WATER_MID = [64, 140, 150];
const WATER_SHALLOW = [128, 196, 192];
const BOARD = ['#4a3324', '#563c2a', '#634632', '#70513a', '#7e5c42'];
const BOARD_PALE = '#8e6e52';
const LACQUER = ['#5a1e18', '#7a2a20', '#963a2a', '#b05038'];

const hex = ([r, g, b]) => `rgb(${r | 0},${g | 0},${b | 0})`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// A few petals lying about on a tile.
function petals(ctx, x, y, tx, ty, salt, count) {
  for (let i = 0; i < count; i++) {
    const roll = hash(tx, ty, salt + i);
    const bx = x + 1 + rnd(tx, ty, salt + 20 + i, 13);
    const by = y + 1 + rnd(tx, ty, salt + 40 + i, 13);
    const c = pick(PETAL, roll);
    if (roll < 0.5) { px(ctx, c, bx, by, 2, 1); px(ctx, PETAL_DEEP, bx + 1, by + 1, 1, 1); }
    else { px(ctx, c, bx, by, 1, 2); px(ctx, PETAL[2], bx, by, 1, 1); }
  }
}
// Cedar needles: little brown strokes, two or three pixels on the slant.
function needles(ctx, x, y, tx, ty, salt, count) {
  for (let i = 0; i < count; i++) {
    const bx = x + 1 + rnd(tx, ty, salt + i, 13);
    const by = y + 1 + rnd(tx, ty, salt + 30 + i, 13);
    const c = pick(LITTER, hash(tx, ty, salt + 60 + i));
    const dir = hash(tx, ty, salt + 90 + i) < 0.5 ? 1 : -1;
    px(ctx, c, bx, by, 1, 1); px(ctx, c, bx + dir, by + 1, 1, 1);
    if (hash(tx, ty, salt + 120 + i) < 0.5) px(ctx, c, bx + dir * 2, by + 2, 1, 1);
  }
}

// --- The canopy: clumps of foliage, the front-most (lowest) clump on top ---
// (draft, 9 Dec 2026) Three looks (templeWoodsStyle.js CANOPY_STYLE): 1 big separate crowns with gloom between them,
// 2 flat drooping boughs laid over each other like shingles, 3 one soft painted mass lit from the top left. The old
// small round clumps (cell 10) read as a heap of little balls, so all three use bigger shapes.
const CANOPY = {
  1: { cell: 22, r0: 12, rr: 7, squash: 1.0, droop: 0, tearS: 4, tearA: 6, tearN: 1.4, reach: 2 },
  2: { cell: 14, r0: 9, rr: 5, squash: 1.9, droop: 0.05, tearS: 2.5, tearA: 3, tearN: 1.2, reach: 2 },
  3: { cell: 16, r0: 11, rr: 5, squash: 1.1, droop: 0, tearS: 6, tearA: 8, tearN: 0.6, reach: 2 },
}[CANOPY_STYLE];
const CELL = CANOPY.cell;
function clumpAt(X, Y) {
  const P = CANOPY;
  const cx0 = Math.floor(X / CELL);
  const cy0 = Math.floor(Y / CELL);
  const tear = (smooth(X, Y, P.tearS, 704) - 0.5) * P.tearA + (n2(X, Y, 705) - 0.5) * P.tearN;
  let best = null;
  for (let j = -P.reach; j <= P.reach; j++) {
    for (let i = -P.reach; i <= P.reach; i++) {
      const cx = cx0 + i;
      const cy = cy0 + j;
      const mx = cx * CELL + hash(cx, cy, 701) * CELL;
      const my = cy * CELL + hash(cx, cy, 702) * CELL;
      const r = P.r0 + hash(cx, cy, 703) * P.rr;
      const dx = X - mx;
      // Boughs hang: the middle of a pad rides higher than its tips.
      const dy = Y - my - P.droop * dx * dx;
      const d = Math.hypot(dx, dy * P.squash) + tear;
      if (d > r) continue;
      if (!best || my > best.my) best = { mx, my, r, d, dx, dy, cx, cy };
    }
  }
  return best;
}
// Where cherries stand among the cedars (pink clumps): broad patches, about one clump in five.
const isCherry = (c) => smooth(c.mx, c.my, 46, 711) > 0.66 || hash(c.cx, c.cy, 712) < 0.04;
// (draft, 7 Dec 2026) Blossom is per pixel, not per clump: a drift of pink through the green (broad patches, ragged
// edges, flecks of each in the other), like a cherry in flower among the cedars, not a pink ball beside a green one.
function cherryAt(c, X, Y) {
  const patch = smooth(X, Y, 40, 711) + (smooth(X, Y, 5, 713) - 0.5) * 0.3 + (n2(X, Y, 714) - 0.5) * 0.18 + (hash(c.cx, c.cy, 712) - 0.5) * 0.12;
  return patch > 0.68;
}
// (draft, 9 Dec 2026) The three canopy looks' colours.
const CROWN5 = [CROWN_DEEP, CROWN_DARK, CROWN[0], CROWN[1], CROWN[3]];
const CROWN5_SOFT = [CROWN_DARK, CROWN[0], CROWN[1], CROWN[2], CROWN[3]];
const NEEDLE5 = [NEEDLE[1], NEEDLE[2], NEEDLE[3], NEEDLE[4], NEEDLE[5]];
const tone5 = (pal, k) => pal[k > 0.62 ? 0 : k > 0.25 ? 1 : k > -0.15 ? 2 : k > -0.55 ? 3 : 4];
// 1: big crowns. A crown is a whole tree from above: a cherry is a whole pink crown, a cedar a whole green one,
// lumpy inside (sub-clumps of foliage), a two-pixel shadow under its lower lip.
function canopyColor1(c, X, Y) {
  const t = (c.dy * 0.8 + c.dx * 0.5) / c.r;
  const lump = smooth(X, Y, 3.5, 760) - 0.5;
  const rim = c.d > c.r - 2.2 && c.dy > c.r * 0.05;
  const cherry = hash(c.cx, c.cy, 712) < 0.12 || smooth(c.mx, c.my, 70, 711) > 0.75;
  const pal = cherry ? CROWN5 : NEEDLE5;
  if (rim) return cherry ? CROWN_DEEP : (n2(X, Y, 706) < 0.7 ? NEEDLE[0] : NEEDLE[1]);
  const k = t + lump * 0.8 + (n2(X, Y, 761) - 0.5) * 0.15;
  if (k < -0.75 && n2(X, Y, 762) < 0.5) return cherry ? '#fff0f5' : NEEDLE_HI;
  return tone5(pal, k);
}
// 2: drooping boughs. Each pad lit along its top, dark along its hanging lower edge, the needles in short hanging
// strokes; blossom drifts through in broad patches.
function canopyColor2(c, X, Y) {
  const u = (c.dy * CANOPY.squash) / c.r; // -1 top of the pad .. +1 its hanging edge
  const stroke = n2(X, Math.floor(Y / 3) + (X & 1), 763) < 0.3 ? 0.35 : 0;
  const rim = c.d > c.r - 1.6 && u > 0;
  const cherry = cherryAt(c, X, Y);
  if (rim) return cherry ? CROWN_DEEP : NEEDLE[0];
  const k = u * 0.95 + c.dx / c.r * 0.25 + stroke - 0.1 + (n2(X, Y, 764) - 0.5) * 0.2;
  if (k < -0.7 && n2(X, Y, 765) < 0.6) return cherry ? '#fff0f5' : NEEDLE_HI;
  return tone5(cherry ? CROWN5 : NEEDLE5, k);
}
// 3: one soft mass. A height field of foliage lit from the top left: bulges and hollows, no little balls.
const fol = (X, Y) => smooth(X, Y, 9, 770) * 0.65 + smooth(X, Y, 4, 771) * 0.35;
function canopyColor3(c, X, Y) {
  const h = fol(X, Y);
  const slope = (fol(X + 1.5, Y + 1.5) - fol(X - 1.5, Y - 1.5)) * 9;
  // The lip only where the mass really ends (open ground just below), not round every clump inside it.
  const rim = c.d > c.r - 2 && c.dy > 0 && !clumpAt(X, Y + 2);
  const cherry = smooth(X, Y, 28, 711) + (smooth(X, Y, 6, 767) - 0.5) * 0.12 > 0.74;
  if (rim) return cherry ? CROWN_DARK : NEEDLE[0];
  const k = slope * 0.7 + (0.5 - h) * 0.9 + (c.dy / c.r) * 0.25;
  if (k < -0.8 && n2(X, Y, 768) < 0.5) return cherry ? '#fff0f5' : NEEDLE_HI;
  return tone5(cherry ? CROWN5_SOFT : NEEDLE5, k);
}
const CANOPY_COLOR = { 1: canopyColor1, 2: canopyColor2, 3: canopyColor3 }[CANOPY_STYLE];
function canopyColor(X, Y) {
  const c = clumpAt(X, Y);
  if (!c) return smooth(X, Y, 4, 720) < 0.5 ? GLOOM[0] : GLOOM[1];
  return CANOPY_COLOR(c, X, Y);
}
function canopy(ctx, x, y) {
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) px(ctx, canopyColor(x + i, y + j), x + i, y + j);
}

// --- The woods' front: trunks in the gloom ---
const TRUNK_GAP = 27;
const CANOPY_DEPTH = 9; // rows of a foot-row W tile that are foliage; the rest are trunk bases
function trunkAt(X, near) {
  const k0 = Math.floor(X / TRUNK_GAP);
  for (let k = k0 - 1; k <= k0 + 1; k++) {
    const salt = near ? 750 : 760;
    const cx = k * TRUNK_GAP + 5 + hash(k, near ? 1 : 2, salt) * 17 + (near ? 0 : 13);
    const half = near ? 4 + hash(k, 3, salt) * 3 : 1.5 + hash(k, 4, salt) * 1.5;
    if (Math.abs(X - cx) <= half) return { cx, half, k };
  }
  return null;
}
function barkColor(X, Y, cx, half, dim) {
  const u = (X - cx) / half; // -1 lit side .. +1 shade
  const fibre = n2(X, Math.floor(Y / 3) + Math.floor(X * 0.5), 770) < 0.3 ? 1 : 0;
  let k = Math.round(3.2 - u * 1.6 - fibre * 0.9 - dim);
  if (Math.abs(u) > 0.85) k = Math.min(k, 1);
  return BARK[Math.max(0, Math.min(5, k))];
}
function woodsFront(ctx, x, y, tx, ty, room, great = false) {
  const top = at(room, tx, ty - 1);
  const below = at(room, tx, ty + 1);
  const topRow = top !== 'W' && top !== 'V';
  const footRow = below !== 'W' && below !== 'V';
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      // Above the trunks' bases the needles hang down in the same round clumps as the canopy (so the front has no
      // ruled top or sides); under them, the gloom between the trunks, lighter toward the foot.
      // (draft, 7 Dec 2026) The foliage's lower edge is torn (it drooped in a flat line over the trunks, so their
      // bases read as brown boxes): it hangs lower here, higher there, with loose sprays below it.
      const tear = Math.round((smooth(X, ty, 5, 806) - 0.5) * 5 + (n2(X, Y, 807) - 0.5) * 1.5);
      const roofJ = footRow ? CANOPY_DEPTH + tear : T + 1;
      if (j < roofJ && !(great && false)) {
        const cc = canopyColor(X, Y);
        // Where the clump field has no clump at all, a dark hollow of needles in shade.
        px(ctx, cc, X, Y);
        // The trunks show through gaps between clumps, low down only.
        if (!clumpAt(X, Y) && j > 4) {
          const tr0 = trunkAt(X, true);
          if (tr0) px(ctx, barkColor(X, Y, tr0.cx, tr0.half, 0.6), X, Y);
        }
        continue;
      }
      // Loose sprays hanging a few pixels below the torn edge, over the trunks' tops, so a trunk never shows a flat
      // cut (the brown boxes): the closer to the edge, the more of them.
      if (footRow && j - roofJ < 4 && n2(X, Y, 808) < 0.62 - (j - roofJ) * 0.15) {
        px(ctx, canopyColor(X, y + roofJ - 1 - (j - roofJ)), X, Y);
        continue;
      }
      let c = (footRow && j > 9) ? GLOOM[2] : smooth(X, Y, 6, 780) < 0.45 ? GLOOM[0] : GLOOM[1];
      const far = trunkAt(X, false);
      if (far) c = n2(X, Math.floor(Y / 4), 781) < 0.3 ? '#26302a' : '#2b2420';
      const near = trunkAt(X, true);
      let g = null;
      if (great) {
        const cx = x + 8;
        const flare = footRow ? Math.max(0, j - 8) * 0.9 : 0;
        const half = 6.5 + flare;
        if (Math.abs(X - cx) <= half) g = { cx, half };
      }
      const tr = g ?? near;
      if (tr) {
        let half = tr.half;
        if (!g && footRow && j > 10) half += (j - 10) * 0.7;
        if (Math.abs(X - tr.cx) <= half) c = barkColor(X, Y, tr.cx, half, 0);
      }
      px(ctx, c, X, Y);
    }
  }
  // Moss up the trunks' shaded side low down, and in the root crotches.
  if (footRow) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const h = Math.round(smooth(X, ty, 3, 790) * 4);
      for (let k = 0; k < h; k++) px(ctx, k === h - 1 ? MOSS[3] : MOSS[1], X, y + T - 1 - k);
    }
    for (let k = 0; k < 3; k++) if (hash(tx, ty, 791 + k) < 0.5) px(ctx, MOSS[4], x + rnd(tx, ty, 795 + k, 14), y + 11 + rnd(tx, ty, 798 + k, 4), 2, 1);
  }
  // The hanging fringe of needles (or blossom) along the top: the canopy coming down over the trunks.
  if (topRow) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const depth = 2 + Math.round(smooth(X, ty, 4, 800) * 3 + n2(X, ty, 801));
      for (let j = 0; j < depth; j++) px(ctx, canopyColor(X, y + j), X, y + j);
      // A darker lip under the fringe.
      const lip = canopyColor(X, y) === CROWN[0] || canopyColor(X, y).startsWith('#f') ? CROWN_DEEP : NEEDLE[0];
      px(ctx, lip, X, y + depth);
    }
  }
}

// --- Roots: thick cedar roots knotted over moss ---
function roots(ctx, x, y, tx, ty) {
  moss(ctx, x, y, tx, ty);
  const n = 2 + rnd(tx, ty, 810, 2);
  for (let r = 0; r < n; r++) {
    const y0 = y + 2 + rnd(tx, ty, 811 + r, 12);
    const bend = (hash(tx, ty, 815 + r) - 0.5) * 8;
    const w = 3 + rnd(tx, ty, 818 + r, 2);
    for (let i = -1; i <= T; i++) {
      const X = x + i;
      if (X < x || X >= x + T) continue;
      const u = i / T;
      const cy = Math.round(y0 + Math.sin(u * Math.PI) * bend * 1.6 + (smooth(X, y0, 4, 828) - 0.5) * 2);
      // (draft, 9 Dec 2026) Tapered at both ends and wandering, so a root is a gnarled cord and not a square plank.
      const wEff = Math.max(1, Math.round(w * Math.min(1, Math.sin(Math.min(1, Math.max(0, (i + 1.5) / (T + 1))) * Math.PI) * 1.5)));
      for (let k = 0; k < wEff; k++) {
        const Y = cy + k;
        if (Y < y || Y >= y + T) continue;
        px(ctx, k === 0 ? BARK[4] : k === wEff - 1 ? BARK[1] : n2(X, Y, 819) < 0.3 ? BARK[2] : BARK[3], X, Y);
      }
      if (cy + wEff < y + T) px(ctx, 'rgba(10,20,12,0.35)', X, cy + wEff, 1, 1);
    }
  }
  if (hash(tx, ty, 825) < 0.6) px(ctx, MOSS[4], x + 3 + rnd(tx, ty, 826, 9), y + 4 + rnd(tx, ty, 827, 8), 3, 1);
}

// --- Floors ---
// Deep cushion moss: darker hollows between soft humps, a lit crown on each hump.
function mossPx(X, Y) {
  const hump = smooth(X, Y, 4, 830);
  const broad = smooth(X, Y, 11, 831);
  const k = hump * 0.6 + broad * 0.4;
  if (k < 0.3) return MOSS[0];
  if (k < 0.45) return MOSS[1];
  if (k < 0.6) return MOSS[2];
  if (k < 0.72) return MOSS[3];
  return n2(X, Y, 832) < 0.3 ? MOSS[4] : MOSS[3];
}
function moss(ctx, x, y, tx, ty) {
  ground(ctx, x, y, tx, ty, true);
}
// (draft, 9 Dec 2026) The woods' floor, three looks (templeWoodsStyle.js GRASS_STYLE). Moss and grass share ONE
// ground colour laid in world space, so a patch of moss beside grass never shows as a square of another green;
// they differ only in what grows on top (cushions on moss, blades and flowers on grass).
const GROUND = ['#2f5a2e', '#3a6934', '#45783b', '#528843', '#62994d', '#78ae5c', '#94c46e'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (X, Y) => (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16;
function ground(ctx, x, y, tx, ty, isMoss) {
  if (GRASS_STYLE === 2) groundBlades(ctx, x, y, tx, ty, isMoss);
  else if (GRASS_STYLE === 3) groundClean(ctx, x, y, tx, ty, isMoss);
  else groundMeadow(ctx, x, y, tx, ty, isMoss);
}
// 1: soft meadow. Three greens in broad slow drifts, the borders between them dithered soft; tufts only where a
// drift of them runs (clustered, not sprinkled), moss cushions as low rounded lumps.
// (draft, 12 Dec 2026) Its floor is worked out into one tile-sized block and put down at once (256 one-pixel fills a
// tile made the woods' rooms slow to open). putImageData ignores transforms, so it's only used on an untransformed
// context; otherwise the fills as before.
const GROUND_RGB = GROUND.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
let groundBlock = null;
// One pixel of that floor (the bank's rounded corners shave back to it).
function meadowPx(X, Y) {
  const v = smooth(X, Y, 26, 1830) * 0.7 + smooth(X, Y, 9, 1831) * 0.3;
  const f = v * 2.6 + 0.9 + (dith(X, Y) - 0.5) * 0.5;
  return GROUND[Math.max(1, Math.min(4, Math.floor(f)))];
}
function groundMeadow(ctx, x, y, tx, ty, isMoss) {
  const plain = ctx.putImageData && (() => { const m = ctx.getTransform?.(); return !m || (m.a === 1 && m.d === 1 && m.b === 0 && m.c === 0 && m.e === 0 && m.f === 0); })();
  if (plain) {
    groundBlock ??= new ImageData(T, T);
    const b = groundBlock.data;
    for (let j = 0; j < T; j++) {
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const Y = y + j;
        const v = smooth(X, Y, 26, 1830) * 0.7 + smooth(X, Y, 9, 1831) * 0.3;
        const f = v * 2.6 + 0.9 + (dith(X, Y) - 0.5) * 0.5;
        const c = GROUND_RGB[Math.max(1, Math.min(4, Math.floor(f)))];
        const q = (j * T + i) * 4;
        b[q] = c[0]; b[q + 1] = c[1]; b[q + 2] = c[2]; b[q + 3] = 255;
      }
    }
    ctx.putImageData(groundBlock, x, y);
  } else {
    for (let j = 0; j < T; j++) {
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const Y = y + j;
        const v = smooth(X, Y, 26, 1830) * 0.7 + smooth(X, Y, 9, 1831) * 0.3;
        const f = v * 2.6 + 0.9 + (dith(X, Y) - 0.5) * 0.5;
        px(ctx, GROUND[Math.max(1, Math.min(4, Math.floor(f)))], X, Y);
      }
    }
  }
  for (let k = 0; k < 7; k++) {
    const bx = x + 1 + rnd(tx, ty, 1840 + k, 14);
    const by = y + 3 + rnd(tx, ty, 1850 + k, 12);
    if (smooth(bx, by, 14, 1832) < 0.45) continue;
    if (isMoss && k % 2) {
      // A cushion: a lit top, a soft shade under.
      px(ctx, GROUND[5], bx, by - 1, 2, 1); px(ctx, GROUND[4], bx - 1, by, 4, 1); px(ctx, GROUND[2], bx - 1, by + 1, 4, 1);
      continue;
    }
    // A tuft: three blades fanning from a dark root, the left ones lit.
    px(ctx, GROUND[1], bx - 1, by + 1, 3, 1);
    px(ctx, GROUND[5], bx - 1, by - 1); px(ctx, GROUND[5], bx, by); px(ctx, GROUND[6], bx, by - 2);
    px(ctx, GROUND[4], bx + 1, by - 1); px(ctx, GROUND[4], bx, by - 1);
  }
  if (!isMoss && hash(tx, ty, 1860) < 0.08) flower(ctx, x, y, tx, ty);
  if (hash(tx, ty, 1872) < 0.18) petals(ctx, x, y, tx, ty, 1873, 1);
}
// 2: dense blades. A darker floor almost covered in blade strokes (a dark root, the blade, a lit tip), leaning
// with a slow wind; moss grows them shorter and rounder.
function groundBlades(ctx, x, y, tx, ty, isMoss) {
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const v = smooth(X, Y, 20, 1830) + (dith(X, Y) - 0.5) * 0.25;
      px(ctx, v < 0.42 ? GROUND[1] : v < 0.66 ? GROUND[2] : GROUND[3], X, Y);
    }
  }
  const n = 26;
  for (let k = 0; k < n; k++) {
    const bx = x + rnd(tx, ty, 1840 + k, T);
    const by = y + 3 + rnd(tx, ty, 1880 + k, T - 2);
    const lit = smooth(bx, by, 20, 1830);
    const h = (isMoss ? 1 : 2) + rnd(tx, ty, 1920 + k, 2);
    const lean = smooth(bx, by, 30, 1833) < 0.5 ? -1 : 1;
    px(ctx, GROUND[0], bx, by);
    for (let s = 1; s <= h; s++) {
      const c = s === h ? GROUND[lit > 0.55 ? 6 : 5] : GROUND[lit > 0.55 ? 5 : 4];
      px(ctx, c, bx + (s === h && h > 2 ? lean : 0), by - s);
    }
  }
  if (!isMoss && hash(tx, ty, 1860) < 0.06) flower(ctx, x, y, tx, ty);
  if (hash(tx, ty, 1872) < 0.18) petals(ctx, x, y, tx, ty, 1873, 1);
}
// 3: clean tones. Two flat greens in big soft-edged shapes and little else: clover leaves, a few small flowers and
// fallen petals as accents, moss as a few round cushions.
function groundClean(ctx, x, y, tx, ty, isMoss) {
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const v = smooth(X, Y, 30, 1830) * 0.8 + smooth(X, Y, 7, 1831) * 0.2;
      px(ctx, v < 0.36 ? GROUND[2] : v < 0.6 ? GROUND[3] : GROUND[4], X, Y);
      // A thin lit line on the top edge of each lighter shape, a shade on the lower edge, so the shapes read.
      const up = smooth(X, Y - 1, 30, 1830) * 0.8 + smooth(X, Y - 1, 7, 1831) * 0.2;
      if ((v >= 0.6) !== (up >= 0.6) && v >= 0.6) px(ctx, GROUND[5], X, Y);
    }
  }
  if (hash(tx, ty, 1890) < 0.35) {
    // Clover: three round leaves round a dark heart.
    const cx = x + 3 + rnd(tx, ty, 1891, 10);
    const cy = y + 3 + rnd(tx, ty, 1892, 10);
    px(ctx, GROUND[5], cx - 1, cy); px(ctx, GROUND[5], cx + 1, cy); px(ctx, GROUND[6], cx, cy - 1); px(ctx, GROUND[1], cx, cy + 1);
  }
  if (isMoss && hash(tx, ty, 1893) < 0.5) {
    const bx = x + 2 + rnd(tx, ty, 1894, 11);
    const by = y + 3 + rnd(tx, ty, 1895, 10);
    px(ctx, GROUND[4], bx, by - 1, 3, 1); px(ctx, GROUND[5], bx, by - 1, 1, 1); px(ctx, GROUND[3], bx - 1, by, 5, 1); px(ctx, GROUND[1], bx, by + 1, 3, 1);
  }
  for (let k = 0; k < 2; k++) {
    if (hash(tx, ty, 1896 + k) > 0.3) continue;
    const bx = x + 2 + rnd(tx, ty, 1898 + k, 12);
    const by = y + 3 + rnd(tx, ty, 1900 + k, 11);
    px(ctx, GROUND[1], bx, by + 1); px(ctx, GROUND[5], bx - 1, by); px(ctx, GROUND[5], bx + 1, by - 1);
  }
  if (!isMoss && hash(tx, ty, 1860) < 0.16) flower(ctx, x, y, tx, ty);
  if (hash(tx, ty, 1872) < 0.25) petals(ctx, x, y, tx, ty, 1873, 1);
}
// A small wild flower: four petals round a yellow eye, white or violet.
function flower(ctx, x, y, tx, ty) {
  const fx = x + 3 + rnd(tx, ty, 1861, 10);
  const fy = y + 3 + rnd(tx, ty, 1862, 9);
  const c = hash(tx, ty, 1863) < 0.6 ? '#f2ecd8' : '#d8c0ec';
  px(ctx, GROUND[1], fx, fy + 2);
  px(ctx, c, fx - 1, fy); px(ctx, c, fx + 1, fy); px(ctx, c, fx, fy - 1); px(ctx, c, fx, fy + 1);
  px(ctx, '#f0d060', fx, fy);
}
// (draft, 9 Dec 2026) Turf, shared by moss and grass: two close greens in slow broad drifts (calm, no speckle), then
// tufts on a loose grid: a dark root, a fan of three lit blades, a soft shadow under each, so it reads as grass.
function turf(ctx, x, y, tx, ty, G, salt) {
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const v = smooth(X, Y, 18, salt) * 0.65 + smooth(X, Y, 7, salt + 1) * 0.35;
      px(ctx, G[v < 0.38 ? 0 : v < 0.62 ? 1 : 2], X, Y);
    }
  }
  for (let cy = 0; cy < 2; cy++) {
    for (let cx = 0; cx < 3; cx++) {
      const k = cy * 3 + cx;
      const bx = x + 2 + cx * 5 + rnd(tx, ty, salt + 10 + k, 3);
      const by = y + 5 + cy * 7 + rnd(tx, ty, salt + 20 + k, 4);
      const lit = hash(tx, ty, salt + 30 + k) < 0.5;
      px(ctx, G[0], bx - 1, by + 1, 3, 1);
      px(ctx, G[lit ? 2 : 1], bx, by, 1, 1);
      px(ctx, G[lit ? 3 : 2], bx - 1, by - 1, 1, 1);
      px(ctx, G[lit ? 3 : 2], bx + 1, by - 1, 1, 1);
      px(ctx, G[lit ? 4 : 3], bx, by - 2, 1, 1);
      if (lit) { px(ctx, G[4], bx - 2, by - 2, 1, 1); }
    }
  }
}
// Grass under the cedars: shade grass, thinner than the valley's, moss coming through it, needles in it.
function woodGrass(ctx, x, y, tx, ty, room) {
  ground(ctx, x, y, tx, ty, false);
}
// Moss creeping onto a tile from any side where moss (or grass) lies next to it: a ragged, soft-edged fringe,
// so paths and flagstones never meet the moss on a ruled line.
const MOSSY = (c) => c === ';' || c === ',' || c === 'N' || c === 'R';
function mossCreep(ctx, x, y, tx, ty, room, reach = 5) {
  // (draft, 12 Dec 2026) Trodden earth beside creeps in the same way (earth over the edge stones), so a landing
  // never meets an earth path on a ruled line either.
  const sides = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([dx, dy]) => { const c = at(room, tx + dx, ty + dy); return MOSSY(c) || c === '.'; });
  if (!sides.length) return;
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      let d = 99;
      let dirt = false;
      for (const [dx, dy] of sides) {
        const dd = dx < 0 ? i : dx > 0 ? T - 1 - i : dy < 0 ? j : T - 1 - j;
        if (dd < d) { d = dd; dirt = at(room, tx + dx, ty + dy) === '.'; }
      }
      const edge = 1 + smooth(X, Y, 3, 836) * reach + (smooth(X, Y, 9, 837) - 0.5) * 3;
      // (draft, 12 Dec 2026) The creeping moss is the woods' own floor colour (meadowPx), not the older moss
      // greens, which showed as a square of another green wherever a tile was mostly crept over.
      if (d < edge) px(ctx, dirt ? earthPx(X, Y) : meadowPx(X, Y), X, Y);
      else if (d < edge + 1 && n2(X, Y, 838) < 0.5) px(ctx, GROUND[1], X, Y);
    }
  }
}
// (draft, 12 Dec 2026) Where trodden earth meets moss the line between them is worked out per pixel from the tile
// map, blended between tile centres and wobbled by noise, so a patch of earth is a worn, rounded shape and never a
// square: it reaches a few pixels onto the moss here and the moss a few onto it there, corners rounded off.
// (The woods' tiles count as moss too: the ground under the trees is the same moss, so a path stops short of them.)
const earthVal = (c) => (c === '.' ? 1 : MOSSY(c) || c === '#' || c === 'W' || c === 'V' ? 0 : -1);
function earthAt(room, X, Y) {
  const own = earthVal(at(room, Math.floor(X / T), Math.floor(Y / T)));
  const fx = X / T - 0.5;
  const fy = Y / T - 0.5;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const v = (tx, ty) => { const e = earthVal(at(room, tx, ty)); return e < 0 ? Math.max(0, own) : e; };
  const s = (t) => t * t * (3 - 2 * t);
  const ux = s(fx - ix);
  const uy = s(fy - iy);
  const a = v(ix, iy);
  const b = v(ix + 1, iy);
  const c = v(ix, iy + 1);
  const d = v(ix + 1, iy + 1);
  const f = (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
  return f - (0.5 + (smooth(X, Y, 7, 2301) - 0.5) * 0.6 + (smooth(X, Y, 2.5, 2302) - 0.5) * 0.18);
}
const earthPx = (X, Y) => { const k = smooth(X, Y, 4, 860); return k < 0.35 ? EARTH[1] : k < 0.7 ? EARTH[2] : EARTH[3]; };
// A moss tile beside earth: the earth's worn edge reaching onto it.
function earthOntoMoss(ctx, x, y, tx, ty, room) {
  let near = false;
  for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (at(room, tx + dx, ty + dy) === '.') { near = true; break; }
  if (!near) return;
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const e = earthAt(room, x + i, y + j);
      if (e > 0.05) px(ctx, earthPx(x + i, y + j), x + i, y + j);
      else if (e > -0.02) px(ctx, EARTH[0], x + i, y + j);
    }
  }
}
function earth(ctx, x, y, tx, ty, room) {
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const e = room ? earthAt(room, X, Y) : 1;
      px(ctx, e > 0.05 ? earthPx(X, Y) : e > -0.02 ? EARTH[0] : meadowPx(X, Y), X, Y);
    }
  }
  needles(ctx, x, y, tx, ty, 862, 3 + rnd(tx, ty, 863, 3));
  if (hash(tx, ty, 864) < 0.5) petals(ctx, x, y, tx, ty, 865, 1 + rnd(tx, ty, 866, 2));
  if (hash(tx, ty, 867) < 0.3) { const bx = x + 2 + rnd(tx, ty, 868, 11); const by = y + 2 + rnd(tx, ty, 869, 11); px(ctx, STONE[2], bx, by, 2, 1); px(ctx, STONE[4], bx, by, 1, 1); }
}

const STEPPY = (c) => c === 's' || c === '!';
// Two treads to a tile. `loose`: this tile's treads are split and sunk (the crumbling kind).
function steps(ctx, x, y, tx, ty, room, loose = false) {
  const left = !STEPPY(at(room, tx - 1, ty));
  const right = !STEPPY(at(room, tx + 1, ty));
  px(ctx, '#3c3f38', x, y, T, T);
  for (let k = 0; k < 2; k++) {
    const sy = y + k * 8;
    const row = ty * 2 + k;
    const sink = loose ? 1 : 0;
    // The tread: a flat top lit along its front edge, the riser in shade under it.
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const tone = smooth(X, row, 5, 870);
      const top = tone < 0.3 ? STONE[2] : tone < 0.65 ? STONE[3] : STONE[4];
      px(ctx, top, X, sy + sink, 1, 5);
      px(ctx, STONE[5], X, sy + sink, 1, 1);
      px(ctx, STONE[1], X, sy + 5 + sink, 1, 1);
      px(ctx, STONE[0], X, sy + 6 + sink, 1, 2 - sink);
    }
    // Joints between the stones of a tread, lined up with the row's own stones.
    const joint = 3 + rnd(tx, row, 871, 10);
    px(ctx, JOINT, x + joint, sy + sink, 1, 6);
    px(ctx, MOSS[1], x + joint, sy + 2 + sink, 1, 2);
    // Moss: cushions in the riser's crack and on the tread.
    for (let i = 0; i < T; i++) {
      const X = x + i;
      if (smooth(X, row, 3, 872) > 0.62) px(ctx, smooth(X, row, 2, 873) > 0.5 ? MOSS[2] : MOSS[1], X, sy + 5 + sink, 1, 2);
    }
    if (hash(tx, row, 874) < 0.35) {
      const mx = x + 2 + rnd(tx, row, 875, 10);
      px(ctx, MOSS[3], mx, sy + 3 + sink, 3, 1); px(ctx, MOSS[2], mx + 1, sy + 2 + sink, 2, 1); px(ctx, MOSS[4], mx + 1, sy + 2 + sink, 1, 1);
    }
    if (loose) {
      // Loose: split across, its front edge dropped a pixel with a thin dark gap behind it, the moss on it torn
      // (a bare scar), a crumb of grit spilled off the riser. Readable if you look; not a different floor.
      const cx = x + 4 + rnd(tx, row, 876, 8);
      let cxx = cx;
      for (let j = 0; j < 5; j++) { px(ctx, '#3a3a34', cxx, sy + 1 + j, 1, 1); if (j % 2) px(ctx, STONE[5], cxx + 1, sy + 1 + j, 1, 1); cxx += hash(tx, row, 877 + j) < 0.5 ? 1 : -1; }
      px(ctx, '#2c2a26', x + 1, sy, T - 2, 1);
      if (hash(tx, row, 884) < 0.6) px(ctx, '#5a4a3a', x + 3 + rnd(tx, row, 885, 8), sy + 2, 3, 1);
      px(ctx, STONE[1], x + 2 + rnd(tx, row, 878, 11), sy + 7, 1, 1);
      px(ctx, '#5a3e2a', x + 2 + rnd(tx, row, 879, 11), sy + 7, 2, 1);
    } else {
      if (hash(tx, row, 880) < 0.4) petals(ctx, x, sy - 4, tx, row, 881, 1);
      if (hash(tx, row, 882) < 0.35) needles(ctx, x, sy - 5, tx, row, 883, 1);
    }
  }
  // The flight's sides: moss creeping onto the ends of the treads, a kerb of earth beside it.
  for (const [edge, side] of [[left, -1], [right, 1]]) {
    if (!edge) continue;
    for (let j = 0; j < T; j++) {
      const Y = y + j;
      const reach = 2 + Math.round(smooth(Y, tx * 2 + (side > 0 ? 1 : 0), 3, 885) * 4);
      for (let k = 0; k < reach; k++) {
        const X = side < 0 ? x + k : x + T - 1 - k;
        px(ctx, k < reach - 1 ? (k === 0 ? MOSS[0] : MOSS[2]) : MOSS[3], X, Y);
      }
    }
  }
}
// Old flagstones: stones of all sizes, moss in every joint.
const FLAG_CELL = 8;
function flagCell(X, Y) {
  const cx0 = Math.floor(X / FLAG_CELL);
  const cy0 = Math.floor(Y / FLAG_CELL);
  let a = 1e9;
  let b = 1e9;
  let id = null;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const cx = cx0 + i;
      const cy = cy0 + j;
      const mx = cx * FLAG_CELL + 1 + hash(cx, cy, 890) * (FLAG_CELL - 2);
      const my = cy * FLAG_CELL + 1 + hash(cx, cy, 891) * (FLAG_CELL - 2);
      const d = Math.hypot((X - mx) * 0.8, Y - my);
      if (d < a) { b = a; a = d; id = cx * 7919 + cy; } else if (d < b) b = d;
    }
  }
  return { id, edge: b - a };
}
function flags(ctx, x, y, tx, ty, room) {
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const { id, edge } = flagCell(X, Y);
      let c;
      if (edge < 1.1) c = smooth(X, Y, 3, 892) < 0.55 ? MOSS[1] : JOINT;
      else if (edge < 2 && flagCell(X, Y - 1).id !== id) c = STONE[5];
      else c = STONE[2 + Math.floor(hash(id, 0, 893) * 3)];
      px(ctx, c, X, Y);
    }
  }
  if (hash(tx, ty, 894) < 0.4) petals(ctx, x, y, tx, ty, 895, 1);
  if (hash(tx, ty, 896) < 0.4) needles(ctx, x, y, tx, ty, 897, 1);
  if (room) mossCreep(ctx, x, y, tx, ty, room, 6);
}
// Raked gravel: lines across, and rings round anything standing in it (the rake goes round it).
const isGravel = (c) => c === '=';
// What the rake goes round in the gravel: the moss hills, rocks and stepping stones standing in it (pixels).
const RAKED_ROUND = new WeakMap();
function rakedRound(room) {
  if (!room) return [];
  if (!RAKED_ROUND.has(room)) {
    RAKED_ROUND.set(room, (room.allProps ?? []).filter((p) => /^twp_(moss_hill|garden_rock|step_stone)/.test(String(p.baseLook ?? '')))
      .map((p) => ({ cx: p.x + p.width / 2, cy: p.y + T / 2, r: Math.max(5, p.width / 2 - 2) })));
  }
  return RAKED_ROUND.get(room);
}
function gravel(ctx, x, y, tx, ty, room) {
  const round = rakedRound(room);
  // The nearest edge of anything that isn't gravel, within a tile and a half.
  const others = [];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (!dx && !dy) continue;
    const c = at(room, tx + dx, ty + dy);
    if (c != null && !isGravel(c)) others.push([(tx + dx) * T, (ty + dy) * T]);
  }
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      let d = 99;
      for (const [ox, oy] of others) {
        const ddx = Math.max(ox - X, 0, X - (ox + T - 1));
        const ddy = Math.max(oy - Y, 0, Y - (oy + T - 1));
        d = Math.min(d, Math.hypot(ddx, ddy));
      }
      for (const o of round) d = Math.min(d, Math.max(0, Math.hypot(X - o.cx, (Y - o.cy) * 1.3) - o.r));
      let groove;
      let lit;
      if (d < 13) {
        const r = Math.round(d);
        groove = r % 3 === 0;
        lit = r % 3 === 1;
      } else {
        const w = Math.round(Y + Math.sin(X / 11) * 1.2);
        groove = w % 3 === 0;
        lit = w % 3 === 2;
      }
      let c = groove ? GROOVE : lit ? GROOVE_HI : GRAVEL[Math.floor(n2(X, Y, 900) * 3)];
      if (!groove && n2(X, Y, 901) < 0.05) c = '#bdbab0';
      px(ctx, c, X, Y);
    }
  }
  if (hash(tx, ty, 902) < 0.35) petals(ctx, x, y, tx, ty, 903, 1);
}

// (draft, 12 Dec 2026) The raked gravel's outline, the whole room at once after the tiles: the gravel tiles' shape
// with its inside corners filled and its outside corners rounded off (a closing, then an opening, by distance), so a
// garden laid in tiles reads as one tended, rounded bed and not a stepped diamond. The rake then follows that
// outline (and rings round whatever stands in it), and a thin dark line of moss edges it.
function chamfer(W, H, inside) {
  const d = new Float32Array(W * H);
  for (let i = 0; i < d.length; i++) d[i] = inside(i) ? 1e6 : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!d[i]) continue;
    let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + 3);
    if (y > 0) { v = Math.min(v, d[i - W] + 3); if (x > 0) v = Math.min(v, d[i - W - 1] + 4); if (x < W - 1) v = Math.min(v, d[i - W + 1] + 4); }
    d[i] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x;
    if (!d[i]) continue;
    let v = d[i];
    if (x < W - 1) v = Math.min(v, d[i + 1] + 3);
    if (y < H - 1) { v = Math.min(v, d[i + W] + 3); if (x < W - 1) v = Math.min(v, d[i + W + 1] + 4); if (x > 0) v = Math.min(v, d[i + W - 1] + 4); }
    d[i] = v;
  }
  for (let i = 0; i < d.length; i++) d[i] /= 3;
  return d;
}
function gravelBeds(ctx, room) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let ty = 0; ty < room.height; ty++) for (let tx = 0; tx < room.width; tx++) {
    if (!isGravel(at(room, tx, ty))) continue;
    x0 = Math.min(x0, tx); y0 = Math.min(y0, ty); x1 = Math.max(x1, tx); y1 = Math.max(y1, ty);
  }
  if (x1 < 0) return;
  const PW = room.width * T;
  const PH = room.height * T;
  const bx0 = Math.max(0, (x0 - 1) * T);
  const by0 = Math.max(0, (y0 - 1) * T);
  const W = Math.min(PW, (x1 + 2) * T) - bx0;
  const H = Math.min(PH, (y1 + 2) * T) - by0;
  const tileIn = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isGravel(at(room, (bx0 + x) >> 4, (by0 + y) >> 4))) tileIn[y * W + x] = 1;
  // Only fill or round where the neighbour is open ground (moss, grass, earth), never over a wall or the woods.
  const ground = (x, y) => { const c = at(room, (bx0 + x) >> 4, (by0 + y) >> 4); return isGravel(c) || MOSSY(c) || c === '.'; };
  const RC = 8;
  const RO = 10;
  const toBed = chamfer(W, H, (i) => !tileIn[i]);
  const filled = chamfer(W, H, (i) => toBed[i] <= RC && ground(i % W, (i / W) | 0));
  const inB = chamfer(W, H, (i) => filled[i] > RC || (tileIn[i] && filled[i] > 0));
  const opened = chamfer(W, H, (i) => !(inB[i] > RO));
  const bed = new Uint8Array(W * H);
  for (let i = 0; i < bed.length; i++) bed[i] = opened[i] <= RO && inB[i] > 0 ? 1 : 0;
  const edge = chamfer(W, H, (i) => bed[i] === 1);
  const round = rakedRound(room);
  const img = ctx.getImageData(bx0, by0, W, H);
  const d = img.data;
  const rgbMemo = new Map();
  const put = (i, c) => {
    let q = rgbMemo.get(c);
    if (!q) { q = rgbOf(c); rgbMemo.set(c, q); }
    d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2];
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const X = bx0 + x;
      const Y = by0 + y;
      if (!bed[i]) {
        // A gravel tile's corner shaved back: the woods' floor there, a dark lip along the bed.
        if (tileIn[i]) put(i, meadowPx(X, Y));
        continue;
      }
      let dd = edge[i];
      if (dd <= 1) { put(i, n2(X, Y, 904) < 0.6 ? GROUND[1] : MOSS[1]); continue; }
      dd -= 1;
      for (const o of round) dd = Math.min(dd, Math.max(0, Math.hypot(X - o.cx, (Y - o.cy) * 1.3) - o.r));
      let groove;
      let lit;
      if (dd < 13) {
        const r = Math.round(dd);
        groove = r % 3 === 0;
        lit = r % 3 === 1;
      } else {
        const w = Math.round(Y + Math.sin(X / 11) * 1.2);
        groove = w % 3 === 0;
        lit = w % 3 === 2;
      }
      let c = groove ? GROOVE : lit ? GROOVE_HI : GRAVEL[Math.floor(n2(X, Y, 900) * 3)];
      if (!groove && n2(X, Y, 901) < 0.05) c = '#bdbab0';
      put(i, c);
    }
  }
  ctx.putImageData(img, bx0, by0);
  // A few petals lying on it.
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!isGravel(at(room, tx, ty)) || hash(tx, ty, 902) >= 0.35) continue;
    const X = tx * T + 3 + rnd(tx, ty, 905, 10);
    const Y = ty * T + 3 + rnd(tx, ty, 906, 10);
    if (bed[(Y - by0) * W + (X - bx0)]) { px(ctx, PETAL[rnd(tx, ty, 907, 4)], X, Y, 2, 1); px(ctx, PETAL_DEEP, X + 1, Y + 1, 1, 1); }
  }
}

// --- The court wall ---
// A run going up the screen shows its tiled top; a run across shows its face. A face two (or more) rows tall
// gets its coping on its top row and its footing on its bottom row, plaster between.
function courtWall(ctx, x, y, tx, ty, room) {
  const isWall = (c) => c === 'A';
  const across = isWall(at(room, tx - 1, ty)) || isWall(at(room, tx + 1, ty));
  if (!across) {
    // Its top, seen from above as it runs up the screen: the tiled coping with its ridge down the middle.
    moss(ctx, x, y, tx, ty);
    px(ctx, 'rgba(14,26,20,0.35)', x + 14, y, 2, T);
    px(ctx, ROOFTILE[0], x + 2, y, 12, T);
    for (let j = 0; j < T; j++) {
      const Y = y + j;
      px(ctx, Y % 4 === 0 ? ROOFTILE[1] : ROOFTILE[2], x + 3, Y, 10, 1);
      px(ctx, ROOFTILE[3], x + 7, Y, 2, 1);
      px(ctx, ROOFTILE[4], x + 7, Y, 1, 1);
    }
    for (let k = 0; k < 2; k++) if (hash(tx, ty, 910 + k) < 0.6) px(ctx, MOSS[2], x + 3 + rnd(tx, ty, 912 + k, 9), y + rnd(tx, ty, 914 + k, 14), 2, 2);
    return;
  }
  const topRow = !isWall(at(room, tx, ty - 1)) || !(isWall(at(room, tx - 1, ty - 1)) || isWall(at(room, tx + 1, ty - 1)));
  const footRow = !isWall(at(room, tx, ty + 1));
  const plasterTop = topRow ? 6 : 0;
  const plasterBottom = footRow ? 12 : T;
  for (let j = plasterTop; j < plasterBottom; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const fromFoot = footRow ? (j - plasterTop) / Math.max(1, plasterBottom - plasterTop) : 0;
      const stain = smooth(X, Y, 4, 916) * 0.7 + fromFoot * 0.5;
      px(ctx, stain > 0.95 ? MOSS[2] : stain > 0.8 ? '#b4b89c' : stain > 0.62 ? PLASTER[2] : PLASTER[n2(X, Y, 917) < 0.8 ? 1 : 0], X, Y);
    }
  }
  if (topRow) {
    // The coping: a ridge of round tiles, the tile ends along its eave, its shadow on the plaster.
    px(ctx, ROOFTILE[2], x, y, T, 2);
    px(ctx, ROOFTILE[4], x, y, T, 1);
    px(ctx, ROOFTILE[1], x, y + 2, T, 2);
    for (let i = 0; i < T; i += 3) { px(ctx, ROOFTILE[3], x + i, y + 2, 2, 2); px(ctx, ROOFTILE[4], x + i, y + 2, 1, 1); }
    px(ctx, ROOFTILE[0], x, y + 4, T, 1);
    for (let i = 1; i < T; i += 3) px(ctx, ROOFTILE[3], x + i, y + 4, 1, 1);
    px(ctx, 'rgba(30,30,40,0.3)', x, y + 5, T, 2);
    for (let k = 0; k < 2; k++) if (hash(tx, ty, 921 + k) < 0.5) px(ctx, MOSS[3], x + rnd(tx, ty, 923 + k, 14), y + 1, 2, 1);
  }
  if (footRow) {
    // The footing: rough granite blocks, moss along its foot.
    px(ctx, STONE[2], x, y + 12, T, 4);
    px(ctx, STONE[4], x, y + 12, T, 1);
    px(ctx, JOINT, x + 3 + rnd(tx, ty, 918, 10), y + 12, 1, 4);
    for (let i = 0; i < T; i++) if (smooth(x + i, ty, 3, 919) > 0.5) px(ctx, MOSS[2], x + i, y + 15, 1, 1);
  }
  // The wall's ends.
  if (!isWall(at(room, tx - 1, ty))) px(ctx, 'rgba(255,255,255,0.18)', x, y + plasterTop, 1, plasterBottom - plasterTop);
  if (!isWall(at(room, tx + 1, ty))) px(ctx, 'rgba(0,0,0,0.2)', x + T - 1, y + plasterTop, 1, plasterBottom - plasterTop);
}

// --- The spring ---
const WET = (c) => c === '~' || c === 'u';
// How wet a pixel is (0 land .. 1 water), smoothly between tile centres, so the spring's edge is a curve, never
// a row of steps: 0.5 is the waterline. `deep`: counts only the deep water `~`. `r`: blur over (2r+1)^2 tiles.
function wetAt(room, X, Y, deep = false, r = 0) {
  const fx = X / T - 0.5;
  const fy = Y / T - 0.5;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const ux = fx - ix;
  const uy = fy - iy;
  const w = (tx, ty) => {
    let sum = 0;
    let n = 0;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const c = at(room, tx + dx, ty + dy);
      sum += (deep ? c === '~' : WET(c) || c === 'g') ? 1 : 0;
      n += 1;
    }
    return sum / n;
  };
  const a = w(ix, iy);
  const b = w(ix + 1, iy);
  const c = w(ix, iy + 1);
  const d = w(ix + 1, iy + 1);
  const s = (t) => t * t * (3 - 2 * t);
  return (a + (b - a) * s(ux)) * (1 - s(uy)) + (c + (d - c) * s(ux)) * s(uy);
}
// Pixels in from the waterline (0 at it, about 8 a tile in), wobbled a little.
// (draft, 9 Dec 2026) The waterline wanders 0 to 7 pixels inward, in broad slow bends and small ones, so a row of
// water tiles never has a ruled bank (it used to sit exactly on the tile line, with only a pixel of wobble).
const landDistance = (room, X, Y) => {
  const w = wetAt(room, X, Y);
  // The wander fades out toward open water, so only the bank moves (the ice and the shallows use this too).
  const fade = Math.max(0, 1 - (w - 0.5) * 4);
  return (w - 0.5) * 16 - (smooth(X, Y, 9, 920) * 5.5 + smooth(X, Y, 3, 919) * 1.6) * fade + 1.5 * fade;
};
// (draft, 12 Dec 2026) How much a pixel of the spring is shallows (0 deep .. 1 over pebbles), blended between tile
// centres and wobbled; land counts as whatever the pixel's own tile is.
function shallowAt(room, X, Y, ownShallow) {
  const own = ownShallow ? 1 : 0;
  const v = (tx, ty) => { const c = at(room, tx, ty); return c === 'u' ? 1 : c === '~' ? 0 : own; };
  const fx = X / T - 0.5;
  const fy = Y / T - 0.5;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const s = (t) => t * t * (3 - 2 * t);
  const ux = s(fx - ix);
  const uy = s(fy - iy);
  const a = v(ix, iy);
  const b = v(ix + 1, iy);
  const c = v(ix, iy + 1);
  const d = v(ix + 1, iy + 1);
  const f = (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy + (smooth(X, Y, 5, 929) - 0.5) * 0.5;
  return Math.max(0, Math.min(1, (f - 0.25) * 2));
}
function spring(ctx, x, y, tx, ty, room, shallow) {
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const l = landDistance(room, X, Y);
      // The bank comes round the corners: moss here, then its lip.
      if (l < 0) { px(ctx, meadowPx(X, Y), X, Y); continue; }
      // (draft, 12 Dec 2026) Deep and shallow water blend into each other between tile centres (shallowAt): the
      // shallows used to be drawn per tile, so a pool with a few `u` in it showed a checkerboard of pale squares.
      const sh = shallowAt(room, X, Y, shallow);
      const t = Math.max(0, Math.min(1, wetAt(room, X, Y, true, 1) * 1.25 - 0.15));
      let col = t < 0.5 ? mix(WATER_SHALLOW, WATER_MID, t * 2) : mix(WATER_MID, WATER_DEEP, (t - 0.5) * 2);
      if (t < 0.45 && smooth(X, Y, 2, 922) > 0.65) col = mix(col, [150, 150, 130], 0.3);
      if (sh > 0) {
        // Over pebbles: light, the pebbles showing, deepening toward the deep water.
        const t0 = wetAt(room, X, Y, true, 0);
        let cs = mix(WATER_SHALLOW, WATER_MID, Math.min(1, t0 * 1.2) * 0.8);
        const peb = smooth(X, Y, 2, 921);
        if (peb > 0.62) cs = mix(cs, [160, 150, 128], 0.35);
        else if (peb < 0.25) cs = mix(cs, [70, 110, 100], 0.25);
        col = mix(col, cs, sh);
      }
      const shallowPx = sh > 0.5;
      // A glint of light on the surface, long and thin.
      if (n2(Math.floor(X / 5), Y, 923) < 0.04 && smooth(X, Y, 6, 924) > 0.5) col = mix(col, [230, 248, 250], 0.55);
      let c = hex(col);
      // The lip: a dark wet line, a mossy stone or two half in the water.
      if (l < 1.2) c = n2(X, Y, 928) < 0.5 ? '#2e3a30' : MOSS[0];
      else if (l < 3.5 && !shallowPx) {
        const st = smooth(X, Y, 3, 925);
        if (st > 0.55) c = st > 0.78 ? STONE[4] : st > 0.66 ? STONE[3] : STONE[2];
        else if (st > 0.5) c = MOSS[1];
      }
      px(ctx, c, X, Y);
    }
  }
  // A petal or two floating.
  if (hash(tx, ty, 926) < 0.4) petals(ctx, x, y, tx, ty, 927, 1);
}

// --- The stone bridge's deck (the stream runs under it, up and down the screen) ---
// Lay it as a run of tiles across the stream and a tile or two onto each bank: the two end tiles are
// stepped slabs that run out onto the path (earth shows past a ragged end, with a newel post at the parapet).
function bridgeDeck(ctx, x, y, tx, ty, room) {
  // (draft, 9 Dec 2026) The bridge is one picture now (`twp_bridge`, two tiles high, drawn over this row and the
  // one below), so the tile under it is just the path's earth, showing at the ragged ends.
  earth(ctx, x, y, tx, ty, null);
}

// --- Roofs (the bell house roof you walk on, its eaves; the pagoda's lower roof from the balcony) ---
function roofTiles(ctx, x, y, tx, ty, j0, j1) {
  for (let j = j0; j < j1; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      // Round tiles in columns (every 4 px), courses every 5 px.
      const col = X % 4;
      const course = Y % 5;
      let c = col === 0 ? ROOFTILE[0] : col === 1 ? ROOFTILE[3] : col === 2 ? ROOFTILE[2] : ROOFTILE[1];
      if (course === 4) c = ROOFTILE[0];
      else if (course === 0 && col === 1) c = ROOFTILE[4];
      // Moss on the old tiles, thick in drifts.
      const m = smooth(X, Y, 5, 940);
      if (m > 0.72) c = m > 0.85 ? MOSS[3] : col === 1 ? MOSS[2] : MOSS[1];
      px(ctx, c, X, Y);
    }
  }
}
function roof(ctx, x, y, tx, ty, room) {
  const isRoof = (c) => c === 'r' || c === 'e';
  roofTiles(ctx, x, y, tx, ty, 0, T);
  // The slope darkens down toward the eaves; the ridge row catches the light.
  let down = 0;
  while (at(room, tx, ty + down + 1) === 'r') down++;
  let up = 0;
  while (at(room, tx, ty - up - 1) === 'r') up++;
  const t = (up + 0.5) / (up + down + 1);
  px(ctx, `rgba(10,14,24,${(0.04 + t * 0.2).toFixed(3)})`, x, y, T, T);
  // The hips: the roof's ends turned down on a slant, darker.
  for (const side of [-1, 1]) {
    if (isRoof(at(room, tx + side, ty))) continue;
    for (let j = 0; j < T; j++) {
      const w = 2 + Math.round(((up * T + j) / ((up + down + 1) * T)) * 5);
      px(ctx, 'rgba(10,14,24,0.25)', side < 0 ? x : x + T - w, y + j, w, 1);
    }
  }
  // The ridge along the top: a cap of round tiles.
  if (!isRoof(at(room, tx, ty - 1))) {
    px(ctx, ROOFTILE[1], x, y, T, 4);
    px(ctx, ROOFTILE[4], x, y, T, 1);
    for (let i = 0; i < T; i += 4) px(ctx, ROOFTILE[0], x + i, y + 1, 1, 3);
    px(ctx, ROOFTILE[0], x, y + 4, T, 1);
  }
  // A gable end: the barge board.
  if (!isRoof(at(room, tx - 1, ty))) { px(ctx, BARK[2], x, y, 2, T); px(ctx, BARK[4], x, y, 1, T); }
  if (!isRoof(at(room, tx + 1, ty))) { px(ctx, BARK[2], x + T - 2, y, 2, T); px(ctx, BARK[1], x + T - 1, y, 1, T); }
  if (hash(tx, ty, 945) < 0.5) petals(ctx, x, y, tx, ty, 946, 1);
}
function eaves(ctx, x, y, tx, ty, room) {
  const isRoof = (c) => c === 'r' || c === 'e';
  roofTiles(ctx, x, y, tx, ty, 0, 8);
  // The round tile ends along the edge, and the dark under the eaves.
  px(ctx, ROOFTILE[0], x, y + 8, T, 3);
  for (let i = 0; i < T; i += 4) { px(ctx, ROOFTILE[2], x + i, y + 8, 3, 2); px(ctx, ROOFTILE[4], x + i, y + 8, 1, 1); }
  px(ctx, '#1a1614', x, y + 11, T, 5);
  for (let i = 1; i < T; i += 5) px(ctx, BARK[2], x + i, y + 11, 2, 2);
  if (!isRoof(at(room, tx - 1, ty))) { px(ctx, BARK[2], x, y, 2, 11); px(ctx, BARK[4], x, y, 1, 11); }
  if (!isRoof(at(room, tx + 1, ty))) { px(ctx, BARK[2], x + T - 2, y, 2, 11); px(ctx, BARK[1], x + T - 1, y, 1, 11); }
}
// The bell house seen from its yard as a tall face (`h` in a temple room): the roof's front on its top two rows
// (tile courses with moss and rime, round tile ends along the eave, icicles off it), then the dark old boards of
// the house's back wall in a timber frame, posts every four tiles, a stone sill along its foot. The bell rope's
// beams, hatch, striker and the rope ladder are props on it (templeWoodsProps.js).
function bellFace(ctx, x, y, tx, ty, room) {
  const isFace = (c) => c === 'h';
  let up = 0;
  while (isFace(at(room, tx, ty - up - 1))) up++;
  const footRow = !isFace(at(room, tx, ty + 1));
  if (up === 0) {
    // The roof's front, its ridge along the top.
    roofTiles(ctx, x, y, tx, ty, 0, T);
    px(ctx, ROOFTILE[1], x, y, T, 3); px(ctx, ROOFTILE[4], x, y, T, 1);
    for (let i = 0; i < T; i += 4) px(ctx, ROOFTILE[0], x + i, y + 1, 1, 2);
    px(ctx, 'rgba(10,14,24,0.08)', x, y + 3, T, T - 3);
    return;
  }
  if (up === 1) {
    // The eave: the last courses, the round tile ends, the dark under them, icicles.
    roofTiles(ctx, x, y, tx, ty, 0, 7);
    px(ctx, 'rgba(10,14,24,0.18)', x, y, T, 7);
    px(ctx, ROOFTILE[0], x, y + 7, T, 3);
    for (let i = 0; i < T; i += 4) { px(ctx, ROOFTILE[2], x + i, y + 7, 3, 2); px(ctx, ROOFTILE[4], x + i, y + 7, 1, 1); }
    px(ctx, '#1a1614', x, y + 10, T, 6);
    for (let i = 1; i < T; i += 5) px(ctx, BARK[2], x + i, y + 10, 2, 2);
    for (let i = 0; i < T; i += 3) {
      const l = 2 + rnd(tx * 5 + i, ty, 1910, 5);
      px(ctx, '#c2e0f0', x + i, y + 10, 1, l); px(ctx, '#ffffff', x + i, y + 10 + l - 1, 1, 1);
    }
    return;
  }
  // The back wall: weathered vertical boards in the gloom under the roof.
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const board = Math.floor(X / 5);
      let c = BOARD[1 + Math.floor(hash(board, 0, 1920) * 2)];
      if (X % 5 === 0) c = BOARD[0];
      else if (n2(X, Math.floor(Y / 3), 1921) < 0.08) c = BOARD[3];
      px(ctx, c, X, Y);
    }
  }
  // Darker high up, under the roof; a post every four tiles; a rail at the wall's middle.
  if (up <= 3) px(ctx, `rgba(8,6,4,${(0.4 - up * 0.1).toFixed(2)})`, x, y, T, T);
  if (tx % 4 === 0) { px(ctx, WOODPOST[1], x, y, 4, T); px(ctx, WOODPOST[2], x, y, 1, T); px(ctx, WOODPOST[0], x + 3, y, 1, T); }
  if (footRow) {
    px(ctx, STONE[2], x, y + 12, T, 4); px(ctx, STONE[4], x, y + 12, T, 1);
    px(ctx, JOINT, x + 3 + rnd(tx, ty, 1922, 10), y + 12, 1, 4);
    for (let i = 0; i < T; i++) if (smooth(x + i, ty, 3, 1923) > 0.55) px(ctx, MOSS[2], x + i, y + 15, 1, 1);
  }
}
const WOODPOST = ['#3a2418', '#5a3a24', '#7a5236'];

// --- The pagoda (draft, 9 Dec 2026: redrawn) ---
// Inside: old wide boards with long planks, grain and knots, worn pale and smooth along the ways feet go (between
// the doors), dust gathering at the walls; the room dim at its edges and warm where daylight gets in: a pool of it
// spreading in from a doorway in the front wall, a shaft across the floor from an open shutter, thin barred light
// under each shut lattice shutter on the back wall, motes hanging in it. The walls: a heavy head beam with bracket
// blocks on round lacquered posts, old plaster panels with water stains, a tie rail, a board wainscot and a sill.
// The dark round the room is its structure seen from above: ceiling rafters over the back wall, the side and front
// walls' timber tops. The corner posts are round lacquered pillars on stone bases.
// The top floor (out of doors): the roof below slopes away on every side (its tiles run down each slope, hips at the
// corners, moss low down), and past its edges (pagodaRoofEdges, after the tiles) the eave's lip and the dark under
// it, the brackets, and under the front eave the storey below and the next roof, so the floor stands on the pagoda.
const rgb = (c) => `rgb(${Math.max(0, Math.min(255, c[0])) | 0},${Math.max(0, Math.min(255, c[1])) | 0},${Math.max(0, Math.min(255, c[2])) | 0})`;
const pDith = (X, Y) => BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47;
const FLOOR = [[44, 30, 21], [60, 41, 29], [74, 51, 36], [88, 62, 43], [103, 74, 52], [120, 88, 62], [136, 102, 74]];
const FLOOR_GAP = [30, 20, 14];
const DUSTY = [104, 94, 80];
const SUN = [118, 82, 34];
const PLASTER_P = [[166, 146, 112], [188, 168, 132], [204, 186, 150], [216, 200, 164]];
const TIMBER = [[34, 22, 16], [52, 35, 24], [72, 49, 33], [94, 65, 44], [118, 84, 58]];
const LACQ = [[52, 20, 15], [80, 30, 21], [112, 42, 30], [140, 56, 38], [164, 76, 52]];
const OCHRE_P = [[150, 112, 62], [182, 142, 84], [214, 180, 120]];
const ROOF_P = [[50, 55, 64], [66, 72, 82], [84, 91, 102], [104, 112, 124], [130, 138, 150]];
const MOSS_P = [[46, 78, 40], [60, 98, 50], [78, 120, 60], [104, 148, 74]];
const shadeC = (c, m, add = 0) => [c[0] * m + SUN[0] * add, c[1] * m + SUN[1] * add, c[2] * m + SUN[2] * add];
const isFloorC = (c) => c === 'o' || c === 'I' || c === 'f' || c === '0';

// The room's light, worked out once: `lum` (how dim, about 0.55 at the walls to 1 in the room's heart) and `sun`
// (warm daylight, 0 to 1), per pixel; and the worn ways between the doors.
const pagodaLightCache = new WeakMap();
function pagodaLight(room) {
  if (!room) return null;
  const hit = pagodaLightCache.get(room);
  if (hit) return hit;
  const W = room.width * T;
  const H = room.height * T;
  const lum = new Float32Array(W * H).fill(1);
  const sun = new Float32Array(W * H);
  const add = (X, Y, v) => { if (X >= 0 && Y >= 0 && X < W && Y < H) { const i = Y * W + X; if (v > sun[i]) sun[i] = v; } };
  if (room.indoors) {
    for (let Y = 0; Y < H; Y++) {
      for (let X = 0; X < W; X++) {
        const e = Math.min(X - T, W - T - X, (Math.max(Y, 4.5 * T) - 3 * T) * 1.3, (H - T - Y) * 0.9) / T;
        const v = Math.max(0, Math.min(1, e / 6));
        lum[Y * W + X] = 0.6 + 0.4 * v * v * (3 - 2 * v);
      }
    }
  }
  // Doorways in the front wall: daylight spreading in from them.
  for (const d of room.doors ?? []) {
    if (d.y !== room.height - 1) continue;
    const x0 = d.x * T;
    const x1 = (d.x + (d.w ?? 1)) * T;
    for (let k = 0; k < T * 5; k++) {
      const Y = d.y * T + 8 - k;
      const spread = k * 0.55;
      const fall = 1 - k / (T * 5);
      for (let X = Math.floor(x0 - spread - 4); X < x1 + spread + 4; X++) {
        const edge = Math.min(X - (x0 - spread), x1 + spread - X);
        const soft = Math.max(0, Math.min(1, (edge + 4) / 8));
        add(X, Y, 0.75 * fall * fall * soft);
      }
    }
  }
  // Shutters: an open one throws a shaft across the floor; a shut lattice one on the back wall lets thin barred light.
  for (const p of room.allProps ?? []) {
    const look = p.look ?? '';
    if (!look.startsWith('twp_shutter')) continue;
    const open = look.includes('open');
    if (look.startsWith('twp_shutter_w') || look.startsWith('twp_shutter_e') || look.startsWith('twp_shutter_west') || look.startsWith('twp_shutter_east')) {
      if (!open) continue;
      const west = look.includes('_w');
      const sx = west ? p.x + T : p.x;
      const cy = p.y + 2;
      for (let k = 0; k < T * 8; k++) {
        const X = west ? sx + k : sx - k;
        const fall = 1 - k / (T * 8);
        const y0 = cy - 10 + k * 0.4;
        const y1 = cy + 10 + k * 0.55;
        for (let Y = Math.floor(y0 - 3); Y < y1 + 3; Y++) {
          const edge = Math.min(Y - y0, y1 - Y);
          add(X, Y, 0.85 * fall * Math.max(0, Math.min(1, (edge + 3) / 6)));
        }
      }
    } else if (look === 'twp_shutter' || look === 'twp_shutter_open' || look === 'twp_shutter_north' || look === 'twp_shutter_north_open') {
      const wide = look === 'twp_shutter' || look === 'twp_shutter_open';
      const a = p.x + (wide ? 5 : 3);
      const b = p.x + (wide ? 27 : 13);
      const top = p.y + T;
      const reach = open ? T * 5 : T * 3;
      for (let k = 0; k < reach; k++) {
        const Y = top + k;
        const fall = 1 - k / reach;
        const off = k * 0.35;
        for (let X = Math.floor(a + off - 2); X < b + off + 2; X++) {
          const edge = Math.min(X - (a + off), b + off - X);
          let v = (open ? 0.8 : 0.42) * fall * Math.max(0, Math.min(1, (edge + 2) / 4));
          // The lattice's bars across the light.
          if (!open && (Math.round(X - off - a) % 3 === 0 || k % 4 === 3)) v *= 0.35;
          add(X, Y, v);
        }
      }
    }
  }
  const ways = [];
  const doors = (room.doors ?? []).map((d) => [(d.x + (d.w ?? 1) / 2) * T, (d.y + (d.h ?? 1) / 2) * T]);
  for (let i = 0; i < doors.length; i++) for (let j = i + 1; j < doors.length; j++) ways.push([...doors[i], ...doors[j]]);
  const L = { W, H, lum, sun, ways };
  pagodaLightCache.set(room, L);
  return L;
}
// How worn the floor is here (0..1): near the ways between the doors, ragged.
function wearAt(L, X, Y) {
  let best = 0;
  for (const [ax, ay, bx, by] of L.ways) {
    const vx = bx - ax;
    const vy = by - ay;
    const t = Math.max(0, Math.min(1, ((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy || 1)));
    const d = Math.hypot(X - ax - vx * t, Y - ay - vy * t) / T;
    const w = 1 - d / (1.3 + smooth(X, Y, 12, 973) * 1.2);
    if (w > best) best = w;
  }
  return Math.max(0, Math.min(1, best));
}
// Put a pixel lit by the room's light (dithered into a few steps, so it stays pixel art).
function litPx(ctx, L, c, X, Y, sunScale = 1) {
  let m = 1;
  let s = 0;
  if (L) {
    const i = Y * L.W + X;
    m = L.lum[i] ?? 1;
    s = (L.sun[i] ?? 0) * sunScale;
  }
  const d = pDith(X, Y);
  const mq = Math.round(m * 8 + d) / 8;
  const sq = Math.max(0, Math.round(s * 5 + d) / 5);
  px(ctx, rgb(shadeC(c, mq + sq * 0.25, sq * 0.9)), X, Y);
}

function boards(ctx, x, y, tx, ty, room) {
  const L = pagodaLight(room);
  const wallAbove = at(room, tx, ty - 1) === 'h';
  for (let j = 0; j < T; j++) {
    const Y = y + j;
    const plank = Math.floor(Y / 5);
    const r = Y % 5;
    const segLen = 44 + Math.floor(hash(plank, 0, 955) * 52);
    const off = Math.floor(hash(plank, 1, 955) * segLen);
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const along = X + off;
      const seg = Math.floor(along / segLen);
      const w = L ? wearAt(L, X, Y) : 0;
      let k = 2 + Math.floor(hash(seg, plank, 956) * 3);
      // Grain: long streaks along the plank, fewer where it's worn smooth.
      const gr = smooth(X * 0.14, plank * 5 + r, 1, 957);
      if (w < 0.6) { if (gr > 0.74) k -= 1; else if (gr < 0.16) k += 1; }
      if (r === 0) k += 1;
      k += Math.round(w * 1.4);
      let c = FLOOR[Math.max(0, Math.min(6, k))];
      if (r === 4) c = w > 0.5 ? FLOOR[1] : FLOOR_GAP;
      // A butt joint, its two nails.
      const a = along % segLen;
      if (a === 0) c = FLOOR_GAP;
      if ((a === 2 || a === segLen - 2) && r === 2) c = [32, 26, 22];
      // A knot now and then.
      if (r === 2 && hash(seg, plank, 958) < 0.12 && Math.abs(a - Math.floor(segLen / 2)) < 2) c = a === Math.floor(segLen / 2) ? FLOOR[0] : FLOOR[1];
      // Dust gathered along the walls.
      const nearWall = L && room.indoors ? Math.max(0, 1 - Math.min(X - T, L.W - T - X, Y - 3 * T, L.H - T - Y) / 14) : 0;
      if (nearWall > 0 && r !== 4) { const t = nearWall * 0.55; c = [c[0] + (DUSTY[0] - c[0]) * t, c[1] + (DUSTY[1] - c[1]) * t, c[2] + (DUSTY[2] - c[2]) * t]; }
      // The wall's foot throws a shadow onto the first boards.
      if (wallAbove && j < 6) c = shadeC(c, 0.55 + j * 0.075);
      litPx(ctx, L, c, X, Y);
      // Motes hanging in the light.
      if (L && L.sun[Y * L.W + X] > 0.3 && n2(X, Y, 974) < 0.012) px(ctx, '#f6e2b0', X, Y);
    }
  }
  if (hash(tx, ty, 958) < 0.22) petals(ctx, x, y, tx, ty, 959, 1);
}
// A gap in the floor: broken board ends round it, the joists crossing it, the floor below far down in the dark.
function floorGap(ctx, x, y, tx, ty, room) {
  const gap = (c) => c === '0';
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      // The floor below: its boards just made out, a little warmth down there.
      const r = (Y + 2) % 6;
      const glow = smooth(X, Y, 20, 963);
      const base = r === 5 ? [14, 10, 8] : glow > 0.6 ? [40, 28, 20] : [26, 18, 13];
      px(ctx, rgb(base), X, Y);
    }
  }
  // Joists, running up the screen every 8 px, in shadow, lit on one side.
  for (let i = 3; i < T; i += 8) { px(ctx, '#2a1d14', x + i, y, 3, T); px(ctx, '#46321f', x + i, y, 1, T); px(ctx, '#160f0b', x + i + 3, y, 1, T); }
  const edge = (dx, dy) => !gap(at(room, tx + dx, ty + dy)) && at(room, tx + dx, ty + dy) != null;
  if (edge(0, -1)) {
    // The floor's broken edge above the gap: board ends, lit tops, their thickness, a shadow under them.
    for (let i = 0; i < T; i++) {
      const d = 1 + Math.round(smooth(x + i, ty, 2, 965) * 4);
      px(ctx, rgb(FLOOR[3]), x + i, y, 1, d);
      px(ctx, rgb(FLOOR[1]), x + i, y + d, 1, 2);
      px(ctx, 'rgba(0,0,0,0.55)', x + i, y + d + 2, 1, 3);
      if (n2(x + i, ty, 966) < 0.12) px(ctx, rgb(FLOOR[5]), x + i, y + d, 1, 1);
    }
  }
  if (edge(0, 1)) {
    for (let i = 0; i < T; i++) {
      const d = 1 + Math.round(smooth(x + i, ty, 2, 967) * 3);
      px(ctx, rgb(FLOOR[4]), x + i, y + T - d, 1, d);
      px(ctx, rgb(FLOOR[5]), x + i, y + T - d, 1, 1);
    }
  }
  if (edge(-1, 0)) for (let j = 0; j < T; j++) { const d = 1 + Math.round(smooth(tx, y + j, 2, 968) * 3); px(ctx, rgb(FLOOR[4]), x, y + j, d, 1); px(ctx, rgb(FLOOR[1]), x + d, y + j, 1, 1); }
  if (edge(1, 0)) for (let j = 0; j < T; j++) { const d = 1 + Math.round(smooth(tx, y + j, 2, 969) * 3); px(ctx, rgb(FLOOR[3]), x + T - d, y + j, d, 1); }
}

function rafters(ctx, x, y, tx, ty, room) {
  const L = pagodaLight(room);
  px(ctx, '#100a08', x, y, T, T);
  const below = at(room, tx, ty + 1);
  const above = at(room, tx, ty - 1);
  const left = at(room, tx - 1, ty);
  const right = at(room, tx + 1, ty);
  if (below === 'h') {
    // The ceiling over the back wall: rafters running back into the dark, the wall plate along the bottom.
    for (let j = 0; j < T; j++) {
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const Y = y + j;
        const k = (X + 2) % 8;
        let c = k < 3 ? (k === 0 ? TIMBER[2] : TIMBER[1]) : [16, 11, 8];
        if (k < 3 && j < 6) c = shadeC(c, 0.5 + j * 0.08);
        if (j >= 11) c = j === 11 ? TIMBER[3] : j === 15 ? TIMBER[0] : TIMBER[2];
        litPx(ctx, L, c, X, Y, 0);
      }
    }
    return;
  }
  // The side and front walls seen from above: their timber tops along the room's edge.
  const sill = (X0, Y0, w, h, litSide) => {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const X = X0 + i;
        const Y = Y0 + j;
        const grain = smooth(X * (w > h ? 0.2 : 1), Y * (w > h ? 1 : 0.2), 1, 976) > 0.7;
        let c = grain ? TIMBER[1] : TIMBER[2];
        if (litSide === 'r' && i === w - 1) c = TIMBER[4];
        if (litSide === 'r' && i === w - 2) c = TIMBER[3];
        if (litSide === 'l' && i === 0) c = TIMBER[3];
        if (litSide === 't' && j === 0) c = TIMBER[4];
        if (litSide === 't' && j === 1) c = TIMBER[3];
        litPx(ctx, L, c, X, Y, 0);
      }
    }
  };
  if (isFloorC(right) || right === 'h') sill(x + T - 6, y, 6, T, 'r');
  if (isFloorC(left) || left === 'h') sill(x, y, 6, T, 'l');
  if (isFloorC(above)) sill(x, y, T, 6, 't');
}
function pagodaWall(ctx, x, y, tx, ty, room) {
  const L = pagodaLight(room);
  const isW = (c) => c === 'h';
  const up = isW(at(room, tx, ty - 1)) ? 1 : 0;
  const post = ((tx % 4) + 4) % 4 === 0;
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const wy = up * T + j;
      let c;
      if (wy < 4) {
        // The head beam: lit along its top, its grain, a dark line under.
        c = wy === 0 ? TIMBER[1] : wy === 1 ? TIMBER[4] : wy === 3 ? TIMBER[0] : smooth(X * 0.2, wy, 1, 977) > 0.65 ? TIMBER[2] : TIMBER[3];
      } else if (wy < 22) {
        // Old plaster, the colour of weak tea, stains running down from the beam, darker high up under it.
        const s = smooth(X, Y, 6, 950);
        c = PLASTER_P[s > 0.68 ? 1 : s > 0.32 ? 2 : 3];
        const stain = hash(X, 0, 978) < 0.08 && wy < 6 + hash(X, 1, 978) * 14;
        if (stain) c = PLASTER_P[1];
        if (wy < 7) c = shadeC(c, 0.62 + (wy - 4) * 0.1);
        if (wy === 21) c = PLASTER_P[0];
      } else if (wy < 24) {
        c = wy === 22 ? TIMBER[4] : TIMBER[2];
      } else if (wy < 30) {
        // The wainscot: upright boards.
        const b = Math.floor(X / 5);
        c = X % 5 === 0 ? TIMBER[0] : TIMBER[2 + Math.floor(hash(b, 0, 979) * 2)];
        if (X % 5 === 1) c = TIMBER[3];
      } else {
        c = wy === 30 ? TIMBER[3] : TIMBER[1];
      }
      litPx(ctx, L, c, X, Y, 0);
    }
  }
  // A crack in the plaster now and then.
  if (!up && hash(tx, ty, 951) < 0.35) {
    const cx = x + 4 + rnd(tx, ty, 952, 8);
    px(ctx, '#6e6250', cx, y + 7, 1, 3); px(ctx, '#6e6250', cx + 1, y + 10, 1, 3); px(ctx, '#6e6250', cx, y + 13, 1, 2);
  }
  if (up && hash(tx, ty, 953) < 0.25) { const cx = x + 3 + rnd(tx, ty, 954, 10); px(ctx, '#6e6250', cx, y, 1, 3); px(ctx, '#6e6250', cx - 1, y + 3, 1, 2); }
  // A round lacquered post every four tiles, a bracket block on top under the beam, the lacquer worn at the foot.
  if (post) {
    for (let j = 0; j < T; j++) {
      const wy = up * T + j;
      if (wy < 2) continue;
      for (let i = 0; i < 6; i++) {
        let c = LACQ[[1, 3, 4, 3, 2, 0][i]];
        if (wy > 24 && n2(x + i, y + j, 980) < 0.3) c = TIMBER[3];
        if (wy < 7) c = i === 0 || i === 5 ? TIMBER[0] : OCHRE_P[wy === 2 ? 2 : i < 3 ? 1 : 0];
        litPx(ctx, L, c, x + i, y + j, 0);
      }
    }
    if (!up) { px(ctx, rgb(TIMBER[0]), x + 6, y + 2, 1, 5); }
  }
}
function cornerPost(ctx, x, y, room) {
  // A round lacquered pillar on a stone base, drawn from the floor up past the tile (height 40): indoors its top goes
  // up into the dark; on the open top floor it ends in a bracket block under the roof.
  const out = room && !room.indoors;
  px(ctx, 'rgba(0,0,0,0.35)', x + 1, y + 13, 15, 3);
  px(ctx, '#6a665c', x + 2, y + 11, 12, 4); px(ctx, '#9a968a', x + 2, y + 11, 12, 1); px(ctx, '#827e72', x + 1, y + 12, 1, 2); px(ctx, '#827e72', x + 14, y + 12, 1, 2);
  const shades = [0, 2, 3, 4, 3, 3, 2, 1, 0];
  for (let i = 0; i < 9; i++) {
    for (let j = -24; j < 11; j++) {
      let c = LACQ[shades[i]];
      if (j > 4 && n2(x + i, j, 981) < 0.25) c = TIMBER[3];
      if (!out && j < -16) c = shadeC(c, 0.3 + (j + 24) * 0.08);
      px(ctx, rgb(c), x + 4 + i, y + j);
    }
  }
  if (out) {
    px(ctx, rgb(OCHRE_P[1]), x + 2, y - 24, 13, 3); px(ctx, rgb(OCHRE_P[2]), x + 2, y - 24, 13, 1); px(ctx, rgb(OCHRE_P[0]), x + 2, y - 22, 13, 1);
  }
}
// The balcony rail: lacquered posts with a top rail; along a run up the screen, seen from above.
function rail(ctx, x, y, tx, ty, room, floorDraw) {
  const isRail = (c) => c === 'f';
  const across = isRail(at(room, tx - 1, ty)) || isRail(at(room, tx + 1, ty));
  floorDraw(ctx, x, y, tx, ty, room);
  if (across) {
    // From the front: the top rail (lit, its shadow), a middle rail, short balusters, the balcony's edge board.
    px(ctx, 'rgba(0,0,0,0.25)', x, y + 15, T, 1);
    px(ctx, rgb(TIMBER[2]), x, y + 12, T, 3); px(ctx, rgb(TIMBER[4]), x, y + 12, T, 1);
    for (const i of [2, 10]) { px(ctx, rgb(LACQ[2]), x + i, y + 3, 2, 9); px(ctx, rgb(LACQ[4]), x + i, y + 3, 1, 9); }
    for (const i of [6, 14]) { px(ctx, rgb(LACQ[1]), x + i, y + 8, 1, 4); }
    px(ctx, rgb(LACQ[2]), x, y + 1, T, 3); px(ctx, rgb(LACQ[4]), x, y + 1, T, 1); px(ctx, rgb(LACQ[0]), x, y + 4, T, 1);
    px(ctx, rgb(LACQ[2]), x, y + 7, T, 2); px(ctx, rgb(LACQ[3]), x, y + 7, T, 1);
  } else {
    // From above: the rail's top running up the screen, a post at the tile's middle, its shadow on the boards.
    px(ctx, 'rgba(0,0,0,0.3)', x + 10, y, 2, T);
    px(ctx, rgb(LACQ[2]), x + 6, y, 4, T); px(ctx, rgb(LACQ[4]), x + 6, y, 1, T); px(ctx, rgb(LACQ[0]), x + 9, y, 1, T);
    px(ctx, rgb(LACQ[3]), x + 5, y + 6, 6, 4); px(ctx, rgb(LACQ[4]), x + 5, y + 6, 6, 1); px(ctx, rgb(LACQ[0]), x + 5, y + 9, 6, 1);
  }
}
// What the floor beside a standing tile or rail is.
function floorBeside(ctx, x, y, tx, ty, room) {
  boards(ctx, x, y, tx, ty, room);
}

// The pagoda's lower roof seen from its balcony: the tiles run down each slope away from the floor (up the screen on
// the far side, down it on the near side, across on the ends), the hips at the corners capped with ridge tiles, moss
// thick low down where it stays wet, a few petals.
const roofBoxCache = new WeakMap();
function floorBox(room) {
  let b = roofBoxCache.get(room);
  if (b) return b;
  b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (let ty = 0; ty < room.height; ty++) for (let tx = 0; tx < room.width; tx++) {
    const c = at(room, tx, ty);
    if (c === 'f' || c === 'I') { b.x0 = Math.min(b.x0, tx); b.y0 = Math.min(b.y0, ty); b.x1 = Math.max(b.x1, tx); b.y1 = Math.max(b.y1, ty); }
  }
  b.X0 = b.x0 * T; b.Y0 = b.y0 * T; b.X1 = (b.x1 + 1) * T - 1; b.Y1 = (b.y1 + 1) * T - 1;
  roofBoxCache.set(room, b);
  return b;
}
function roofPixel(room, X, Y) {
  const b = floorBox(room);
  const dx = X < b.X0 ? b.X0 - X : X > b.X1 ? X - b.X1 : 0;
  const dy = Y < b.Y0 ? b.Y0 - Y : Y > b.Y1 ? Y - b.Y1 : 0;
  const side = dy >= dx ? (Y < b.Y0 ? 'n' : 's') : X < b.X0 ? 'w' : 'e';
  const dist = Math.max(dx, dy);
  // Along the slope (a) and across it (c).
  const a = side === 'n' || side === 's' ? dy : dx;
  const c = side === 'n' || side === 's' ? X : Y;
  const col = ((c % 4) + 4) % 4;
  let k = col === 0 ? 0 : col === 1 ? 3 : 2;
  if (a % 5 === 4) k = Math.max(0, k - 1);
  // Light from the upper left: the far and west slopes lit, the near and east ones in shade.
  if (side === 'n' || side === 'w') k = Math.min(4, k + (col === 1 ? 1 : 0));
  let colr = ROOF_P[k];
  if (side === 's' || side === 'e') colr = shadeC(colr, 0.86);
  // Darker as it falls away.
  colr = shadeC(colr, 1 - Math.min(0.18, dist / 200));
  // The hips: ridge tiles where two slopes meet.
  if (dx > 0 && dy > 0 && Math.abs(dx - dy) <= 1) colr = dx - dy === 0 ? ROOF_P[4] : ROOF_P[1];
  // Next to the floor: the shadow of the rail and the edge board.
  if (dist < 3) colr = shadeC(ROOF_P[0], 0.7);
  // Moss in drifts, low on the slopes.
  const m = smooth(X, Y, 3, 982) + Math.min(0.2, dist / 140);
  if (m > 0.84 && dist > 4 && !(dx > 0 && dy > 0 && Math.abs(dx - dy) <= 1)) colr = col === 0 ? MOSS_P[0] : m > 0.95 ? MOSS_P[2] : MOSS_P[1];
  return colr;
}
function lowerRoof(ctx, x, y, tx, ty, room) {
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) px(ctx, rgb(roofPixel(room, x + i, y + j)), x + i, y + j);
  if (hash(tx, ty, 983) < 0.35) petals(ctx, x, y, tx, ty, 984, 1);
}
// After the tiles, on the top floor: the roof's edges. Its eave lip (round tile ends) and the dark under it where it
// meets the air on every side, the corners turned up with a bronze bell hung from each; under the near eave, the
// rafter ends, the bracket blocks, the storey below (red posts, plaster, lattice) and the next roof's tiles, so the
// floor stands on the pagoda and the pagoda goes on down.
function pagodaRoofEdges(ctx, room) {
  if (room.indoors) return;
  const W = room.width;
  const H = room.height;
  const isRoof = (tx, ty) => at(room, tx, ty) === 'e';
  const air = (tx, ty) => { const c = at(room, tx, ty); return c === '_' || c == null; };
  const b = floorBox(room);
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (!isRoof(tx, ty)) continue;
      const x = tx * T;
      const y = ty * T;
      // The eave along each edge that meets the air.
      if (air(tx, ty + 1)) {
        for (let i = 0; i < T; i++) {
          const X = x + i;
          px(ctx, rgb(X & 1 ? ROOF_P[4] : ROOF_P[2]), X, y + 13); px(ctx, rgb(ROOF_P[0]), X, y + 14); px(ctx, rgb(LACQ[1]), X, y + 15);
          // Under it, over the air: rafter ends in the dark, then (under the front, over the storey below) brackets.
          px(ctx, rgb([22, 15, 11]), X, y + 16, 1, 3);
          if (X & 1) px(ctx, rgb(OCHRE_P[1]), X, y + 16);
          if (!(X & 1)) px(ctx, rgb(OCHRE_P[0]), X, y + 17);
        }
      }
      if (air(tx, ty - 1)) for (let i = 0; i < T; i++) { px(ctx, rgb(ROOF_P[1]), x + i, y); px(ctx, rgb(x + i & 1 ? ROOF_P[3] : ROOF_P[1]), x + i, y + 1); }
      for (const side of [-1, 1]) {
        if (!air(tx + side, ty)) continue;
        const ex = side < 0 ? x : x + T - 1;
        for (let j = 0; j < T; j++) { px(ctx, rgb(j & 1 ? ROOF_P[4] : ROOF_P[2]), ex, y + j); px(ctx, rgb([22, 15, 11]), ex + side, y + j); px(ctx, rgb(LACQ[1]), ex + side * 2, y + j); }
      }
    }
  }
  // The corners turned up, a bell hung from each.
  const corners = [];
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
    if (!isRoof(tx, ty)) continue;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (air(tx + sx, ty) && air(tx, ty + sy) && air(tx + sx, ty + sy)) corners.push([tx, ty, sx, sy]);
  }
  for (const [tx, ty, sx, sy] of corners) {
    const X = sx < 0 ? tx * T : tx * T + T - 1;
    const Y = sy < 0 ? ty * T : ty * T + T - 1;
    // The tip curling out and up.
    px(ctx, rgb(ROOF_P[3]), X + sx, Y - 1); px(ctx, rgb(ROOF_P[4]), X + sx * 2, Y - 2); px(ctx, rgb(ROOF_P[3]), X + sx * 3, Y - 4); px(ctx, rgb(ROOF_P[4]), X + sx * 3, Y - 3);
    px(ctx, rgb(ROOF_P[2]), X + sx * 2, Y - 1); px(ctx, rgb(ROOF_P[1]), X + sx, Y);
    // The bell on its hook.
    const bx = X + sx * 2;
    const by = Y + 1;
    px(ctx, '#2a2a30', bx, by); px(ctx, '#2c5448', bx, by + 1); px(ctx, '#3c6e5c', bx, by + 2);
    px(ctx, '#55907a', bx - 1, by + 3, 3, 1); px(ctx, '#3c6e5c', bx - 1, by + 4, 3, 2); px(ctx, '#7cb49c', bx - 1, by + 4);
    px(ctx, '#2c5448', bx, by + 6); px(ctx, '#ece6d6', bx, by + 7, 1, 2);
  }
  // Under the near eave: the storey below, then the roof below it, down to the room's foot.
  let sRow = -1;
  for (let ty = b.y1 + 1; ty < H; ty++) {
    let any = false;
    for (let tx = 0; tx < W; tx++) if (isRoof(tx, ty) && air(tx, ty + 1)) any = true;
    if (any) sRow = ty;
  }
  if (sRow < 0) return;
  const top = (sRow + 1) * T + 3;
  const bottom = H * T;
  if (bottom - top < 6) return;
  const wl = b.X0 + 10;
  const wr = b.X1 - 10;
  for (let Y = top; Y < bottom; Y++) {
    const k = Y - top;
    for (let X = wl; X <= wr; X++) {
      if (!air(Math.floor(X / T), Math.floor(Y / T))) continue;
      let c;
      if (k < 3) {
        // Bracket blocks on the tie beam.
        const bb = (X - wl) % 6;
        c = k === 2 ? LACQ[2] : bb < 3 ? OCHRE_P[k === 0 ? 2 : 1] : [20, 14, 10];
      } else {
        const s = smooth(X, Y, 5, 985);
        c = PLASTER_P[s > 0.6 ? 2 : 3];
        if (k < 6) c = shadeC(c, 0.6 + (k - 3) * 0.1);
        // Lattice windows in the bays.
        const bay = (X - wl) % 48;
        if (bay > 12 && bay < 36 && k > 5 && k < 14) c = (X & 1) ? TIMBER[3] : [24, 16, 12];
        // Posts.
        const pp = (X - wl) % 48;
        if (pp < 4) c = LACQ[[1, 3, 4, 2][pp]];
      }
      px(ctx, rgb(c), X, Y);
    }
  }
  // The next roof, broad, its tiles running down and away at the very foot.
  const roofTop = Math.max(top + 14, bottom - 7);
  for (let Y = roofTop; Y < bottom; Y++) {
    for (let X = 0; X < W * T; X++) {
      if (!air(Math.floor(X / T), Math.floor(Y / T))) continue;
      const k = Y - roofTop;
      const reach = (b.X1 - b.X0) / 2 + 40 + k * 6;
      if (Math.abs(X - (b.X0 + b.X1) / 2) > reach) continue;
      const col = X % 4;
      let c = k === 0 ? ROOF_P[1] : ROOF_P[col === 0 ? 0 : col === 1 ? 3 : 2];
      if (smooth(X, Y, 5, 986) > 0.75 && k > 1) c = MOSS_P[col === 0 ? 0 : 2];
      px(ctx, rgb(c), X, Y);
    }
  }
}

// (draft, 9 Dec 2026) In look 1 the woods are painted afterwards for the whole room (calmWoods), so their tiles only
// lay down a dark ground here.
const calmBase = (ctx, x, y, tx, ty) => ground(ctx, x, y, tx, ty, true);
// (draft, 12 Dec 2026) A mossy bank in the woods (b, B: jump up onto it). It used the valley's bright lime grass,
// which glowed like a pasted block against the woods' dark floor. Now: the woods' own moss on top (a touch lit),
// a face of dark earth with roots and stones, moss hanging over its lip in uneven drips, and its outer corners
// rounded off and its edges wobbling so a run of it reads as one bank, not a stack of boxes.
const BANK_RAISE = { b: 12, B: 24 };
function woodsBank(raise) {
  return (ctx, x, y, tx, ty, room) => {
    ground(ctx, x, y, tx, ty, true);
    const rAt = (dx, dy) => BANK_RAISE[at(room, tx + dx, ty + dy)] ?? 0;
    const top = y - raise;
    const openL = rAt(-1, 0) < raise;
    const openR = rAt(1, 0) < raise;
    const openU = rAt(0, -1) < raise;
    const openD = rAt(0, 1) < raise;
    // Its shadow on the ground in front.
    if (openD) px(ctx, 'rgba(10, 24, 12, 0.35)', x, y + T - 2, T, 2);
    // The face: dark earth in rough courses, roots and a stone or two, darker toward the foot.
    for (let j = 0; j < raise; j++) {
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const Y = top + T + j;
        const k = smooth(X, Y, 3, 2210) + j / raise * 0.5;
        px(ctx, k < 0.5 ? EARTH[1] : k < 0.85 ? EARTH[0] : '#5a4230', X, Y);
      }
    }
    if (hash(tx, ty, 2211) < 0.6) { const rx = x + 2 + rnd(tx, ty, 2212, 10); for (let j = 2; j < raise - 2; j++) px(ctx, BARK[1], rx + ((j >> 2) & 1), top + T + j); }
    if (hash(tx, ty, 2213) < 0.4) { const sx = x + 3 + rnd(tx, ty, 2214, 9); const sy = top + T + 4 + rnd(tx, ty, 2215, Math.max(1, raise - 8)); px(ctx, STONE[1], sx, sy, 3, 2); px(ctx, STONE[3], sx, sy, 2, 1); }
    // The top: the woods' moss, a little lit.
    ground(ctx, x, top, tx, ty + 977, true);
    px(ctx, 'rgba(210, 240, 160, 0.13)', x, top, T, T);
    // Moss over the lip, hanging in uneven drips.
    if (openD) {
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const d = 1 + Math.floor(smooth(X, top, 2, 2216) * 3) + (n2(X, top, 2217) < 0.15 ? 2 : 0);
        px(ctx, MOSS[1], X, top + T, 1, d);
        px(ctx, MOSS[0], X, top + T + d, 1, 1);
        px(ctx, MOSS[4], X, top + T - 1, 1, 1);
      }
    }
    // The back and side edges: a dark rim that wobbles in and out.
    const rim = (X, Y) => px(ctx, MOSS[0], X, Y);
    if (openU) for (let i = 0; i < T; i++) { const w = Math.floor(smooth(x + i, top, 3, 2218) * 2.2); for (let k = 0; k <= w; k++) rim(x + i, top + k); }
    if (openL) for (let j = 0; j < T; j++) { const w = Math.floor(smooth(x, top + j, 3, 2219) * 2.2); for (let k = 0; k <= w; k++) rim(x + k, top + j); px(ctx, EARTH[0], x, top + T + Math.min(j, raise - 1)); }
    if (openR) for (let j = 0; j < T; j++) { const w = Math.floor(smooth(x + T, top + j, 3, 2220) * 2.2); for (let k = 0; k <= w; k++) rim(x + T - 1 - k, top + j); px(ctx, EARTH[0], x + T - 1, top + T + Math.min(j, raise - 1)); }
    // Rounded outer corners: shaved back in a quarter circle to the ground behind (the same world-space floor).
    const R = 7;
    const corner = (cx, cy, sx, sy, back) => {
      for (let k = 0; k < R; k++) for (let m = 0; m < R; m++) {
        const ddx = R - 0.5 - m;
        const ddy = R - 0.5 - k;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);
        const X = cx + sx * m;
        const Y = cy + sy * k;
        if (dist > R) px(ctx, meadowPx(X, Y), X, Y);
        else if (dist > R - 1.3) px(ctx, back ? MOSS[0] : EARTH[0], X, Y);
      }
    };
    if (openU && openL) corner(x, top, 1, 1, true);
    if (openU && openR) corner(x + T - 1, top, -1, 1, true);
    if (openD && openL) corner(x, top + T + raise - 1, 1, -1, false);
    if (openD && openR) corner(x + T - 1, top + T + raise - 1, -1, -1, false);
    if (hash(tx, ty, 2221) < 0.3) petals(ctx, x, top, tx, ty, 2222, 1);
  };
}

// (draft, 12 Dec 2026) The banks are now painted for the whole room at once after the tiles (woodsBanks below), so
// a run of b reads as one grown mound with a rounded, wandering outline, not a stack of tile-sized slabs with seams.
// The tile itself only lays the floor under it. (woodsBank above is kept for comparing.)
const OUTDOOR = {
  b: (ctx, x, y, tx, ty) => ground(ctx, x, y, tx, ty, true),
  B: (ctx, x, y, tx, ty) => ground(ctx, x, y, tx, ty, true),
  '#': (ctx, x, y, tx, ty) => (CANOPY_STYLE === 1 ? calmBase(ctx, x, y, tx, ty) : canopy(ctx, x, y)),
  W: (ctx, x, y, tx, ty, room) => (CANOPY_STYLE === 1 ? calmBase(ctx, x, y, tx, ty) : woodsFront(ctx, x, y, tx, ty, room, false)),
  V: (ctx, x, y, tx, ty, room) => (CANOPY_STYLE === 1 ? calmBase(ctx, x, y, tx, ty) : woodsFront(ctx, x, y, tx, ty, room, true)),
  R: (ctx, x, y, tx, ty) => roots(ctx, x, y, tx, ty),
  s: (ctx, x, y, tx, ty, room) => steps(ctx, x, y, tx, ty, room, false),
  '!': (ctx, x, y, tx, ty, room) => steps(ctx, x, y, tx, ty, room, true),
  n: flags,
  ';': (ctx, x, y, tx, ty, room) => { moss(ctx, x, y, tx, ty); earthOntoMoss(ctx, x, y, tx, ty, room); },
  ',': (ctx, x, y, tx, ty, room) => { woodGrass(ctx, x, y, tx, ty, room); earthOntoMoss(ctx, x, y, tx, ty, room); },
  '.': earth,
  '=': gravel,
  A: courtWall,
  '~': (ctx, x, y, tx, ty, room) => spring(ctx, x, y, tx, ty, room, false),
  u: (ctx, x, y, tx, ty, room) => spring(ctx, x, y, tx, ty, room, true),
  g: bridgeDeck,
  r: roof,
  e: eaves,
  h: bellFace,
};
const INSIDE = {
  '#': rafters,
  h: pagodaWall,
  o: boards,
  '0': floorGap,
  I: (ctx, x, y, tx, ty, room) => { floorBeside(ctx, x, y, tx, ty, room); cornerPost(ctx, x, y, room); },
  f: (ctx, x, y, tx, ty, room) => rail(ctx, x, y, tx, ty, room, boards),
  e: lowerRoof,
};

export function installTempleWoodsTiles(TILES) {
  for (const char of new Set([...Object.keys(OUTDOOR), ...Object.keys(INSIDE)])) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => {
      if (isTempleRoom(room) && OUTDOOR[char]) return OUTDOOR[char](ctx, x, y, tx, ty, room);
      if (isPagodaRoom(room) && INSIDE[char]) return INSIDE[char](ctx, x, y, tx, ty, room);
      return original(ctx, x, y, tx, ty, room);
    };
  }
}

// The soft-edge pass (blossomTiles.js asks): these draw their own edges.
export const TEMPLE_KINDS = {
  ',': null, h: null, s: null, '!': null, n: null, ';': null, '.': null, '=': null, A: null, '~': null, u: null, g: null, r: null, e: null, R: null,
};
export const PAGODA_KINDS = { o: null, h: null, 0: null, f: null, e: null, I: null };
// The woods' edges bulge needles (not blossom) past their straight lines (tileBlend.js's hedges).
// (draft, 9 Dec 2026) Not in look 1: calmWoods draws the woods' whole edge itself.
export const TEMPLE_HEDGE = CANOPY_STYLE === 1 ? null : { dark: NEEDLE[0], mid: NEEDLE[2], light: NEEDLE[4], top: NEEDLE[3], topHi: NEEDLE[5], topLo: NEEDLE[1], letters: '#', faces: '' };

// --- After the tiles (blossomTiles.js paintBlossomExtras) ---

// The woods' shade: the ground along the foot of the trees darkens, unevenly, as if the canopy hangs over it.
// (draft, 12 Dec 2026) The mossy banks (b, B), the whole room in one pass: where a bank stands is worked out per
// pixel (blended between tile centres, wobbled by noise), its top is that shape lifted by the bank's height, and the
// face of dark earth fills the drop under its front edge. A soft dark rim round the top, moss hanging over the lip
// in uneven drips, roots and a stone or two in the face, a shadow on the ground in front.
function woodsBanks(ctx, room) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let ty = 0; ty < room.height; ty++) for (let tx = 0; tx < room.width; tx++) {
    if (!BANK_RAISE[at(room, tx, ty)]) continue;
    x0 = Math.min(x0, tx); y0 = Math.min(y0, ty); x1 = Math.max(x1, tx); y1 = Math.max(y1, ty);
  }
  if (x1 < 0) return;
  const PW = room.width * T;
  const PH = room.height * T;
  const bx0 = Math.max(0, (x0 - 1) * T);
  const bx1 = Math.min(PW, (x1 + 2) * T);
  const by0 = Math.max(0, (y0 - 1) * T);
  const by1 = Math.min(PH, (y1 + 2) * T);
  const W = bx1 - bx0;
  const H = by1 - by0;
  const raiseOf = (tx, ty) => BANK_RAISE[at(room, tx, ty)] ?? 0;
  const s3 = (t) => t * t * (3 - 2 * t);
  const ins = new Uint8Array(W * H);
  const rs = new Uint8Array(W * H);
  // The shape: the bank's tiles, their inside corners filled and their outside corners rounded (a closing, then an
  // opening, by distance), the outline then pushed in and out a couple of pixels by noise.
  const dist = (inside) => {
    const d = new Float32Array(W * H);
    for (let i = 0; i < d.length; i++) d[i] = inside(i) ? 1e6 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!d[i]) continue;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + 3);
      if (y > 0) { v = Math.min(v, d[i - W] + 3); if (x > 0) v = Math.min(v, d[i - W - 1] + 4); if (x < W - 1) v = Math.min(v, d[i - W + 1] + 4); }
      d[i] = v;
    }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      if (!d[i]) continue;
      let v = d[i];
      if (x < W - 1) v = Math.min(v, d[i + 1] + 3);
      if (y < H - 1) { v = Math.min(v, d[i + W] + 3); if (x < W - 1) v = Math.min(v, d[i + W + 1] + 4); if (x > 0) v = Math.min(v, d[i + W - 1] + 4); }
      d[i] = v;
    }
    for (let i = 0; i < d.length; i++) d[i] /= 3;
    return d;
  };
  const tileIn = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (raiseOf((bx0 + x) >> 4, (by0 + y) >> 4)) tileIn[y * W + x] = 1;
  const toBank = dist((i) => !tileIn[i]);
  const closed = dist((i) => toBank[i] <= 6); // distance from outside the filled shape
  const inB = dist((i) => closed[i] > 6); // inside the filled shape: how far to its edge
  const opened = dist((i) => !(inB[i] > 7)); // how far from what's left after shaving it back
  for (let Y = by0; Y < by1; Y++) {
    for (let X = bx0; X < bx1; X++) {
      const i0 = (Y - by0) * W + (X - bx0);
      const wob = (smooth(X, Y, 7, 2230) - 0.5) * 5 + (smooth(X, Y, 2.5, 2231) - 0.5) * 1.5;
      if (opened[i0] > 7 + wob) continue;
      const tx = Math.floor(X / T);
      const ty = Math.floor(Y / T);
      let r = raiseOf(tx, ty);
      if (!r) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) r = Math.max(r, raiseOf(tx + dx, ty + dy));
      const i = (Y - by0) * W + (X - bx0);
      ins[i] = 1;
      rs[i] = r;
    }
  }
  const inAt = (X, Y) => X >= bx0 && Y >= by0 && X < bx1 && Y < by1 && ins[(Y - by0) * W + (X - bx0)] === 1;
  const lit = (c, k) => { const q = rgbOf(c); return `rgb(${Math.min(255, q[0] + k)},${Math.min(255, q[1] + k + 4)},${Math.min(255, q[2] + k - 6)})`; };
  for (let X = bx0; X < bx1; X++) {
    for (let Y = by0; Y < by1; Y++) {
      if (!inAt(X, Y)) continue;
      const r = rs[(Y - by0) * W + (X - bx0)];
      const top = Y - r;
      // The front edge: the face under it, its shadow on the ground in front.
      if (!inAt(X, Y + 1)) {
        for (let j = 1; j <= r; j++) {
          const FY = top + j;
          const k = smooth(X, FY, 3, 2210) + j / r * 0.5;
          px(ctx, k < 0.5 ? EARTH[1] : k < 0.85 ? EARTH[0] : '#5a4230', X, FY);
        }
        if (hash(Math.floor(X / 7), Y, 2211) < 0.35 && X % 7 === 3) for (let j = 3; j < r - 1; j++) px(ctx, BARK[1], X + ((j >> 2) & 1), top + j);
        if (n2(Math.floor(X / 5), Y, 2213) < 0.18 && X % 5 === 1 && r > 8) { const sy = top + 4 + (X % 3); px(ctx, STONE[1], X, sy, 3, 2); px(ctx, STONE[3], X, sy, 2, 1); }
        // Moss hanging over the lip in uneven drips.
        const d = 1 + Math.floor(smooth(X, Y, 2, 2216) * 3) + (n2(X, Y, 2217) < 0.15 ? 2 : 0);
        px(ctx, MOSS[1], X, top + 1, 1, d);
        px(ctx, MOSS[0], X, top + 1 + d, 1, 1);
        ctx.fillStyle = 'rgba(10, 24, 12, 0.35)';
        ctx.fillRect(X, Y + 1, 1, 2);
      }
      // The top: the woods' moss, a touch lit, a soft dark rim at the back and sides.
      const back = !inAt(X, Y - 1) || !inAt(X, Y - 2);
      const side = !inAt(X - 1, Y) || !inAt(X + 1, Y);
      let c = lit(meadowPx(X, Y + 977), 20);
      if (!inAt(X, Y + 1)) c = MOSS[4];
      else if (back && !inAt(X, Y - 1)) c = '#22401f';
      else if (side) c = n2(X, Y, 2219) < 0.75 ? '#22401f' : MOSS[0];
      else if (back) c = MOSS[1];
      px(ctx, c, X, top);
    }
  }
  // Tufts and a petal or two on top.
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const r = raiseOf(tx, ty);
    if (!r) continue;
    for (let k = 0; k < 3; k++) {
      const X = tx * T + 2 + rnd(tx, ty, 2240 + k, 12);
      const Y = ty * T + 3 + rnd(tx, ty, 2245 + k, 10);
      if (!inAt(X - 1, Y) || !inAt(X + 1, Y) || !inAt(X, Y - 2) || !inAt(X, Y + 2)) continue;
      const yy = Y - r;
      px(ctx, GROUND[2], X - 1, yy + 1, 3, 1);
      px(ctx, GROUND[6], X - 1, yy - 1); px(ctx, GROUND[5], X, yy); px(ctx, GROUND[6], X, yy - 2); px(ctx, GROUND[5], X + 1, yy - 1);
    }
    if (hash(tx, ty, 2221) < 0.3) petals(ctx, tx * T, ty * T - r, tx, ty, 2222, 1);
  }
}

export function templeShade(ctx, room) {
  // (draft, 9 Dec 2026) The pagoda's top floor: its roof's edges and the storey below (pagodaRoofEdges above).
  if (isPagodaRoom(room)) return pagodaRoofEdges(ctx, room);
  if (!isTempleRoom(room)) return;
  gravelBeds(ctx, room);
  woodsBanks(ctx, room);
  // (draft, 9 Dec 2026) Look 1 paints the whole woods in one pass over the room (calmWoods below).
  if (CANOPY_STYLE === 1) return calmWoods(ctx, room);
  erodeCanopy(ctx, room);
  canopyBulges(ctx, room);
  for (let ty = 0; ty < room.height - 1; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      const c = at(room, tx, ty);
      if (c !== 'W' && c !== 'V') continue;
      const below = at(room, tx, ty + 1);
      if (below === 'W' || below === 'V' || below === '#' || below === '_' || below == null) continue;
      // (draft, 9 Dec 2026) Tapered at a run's ends, so the shade never stops on a tile's ruled side (it left lighter
      // squares of ground between the shaded strips).
      const shadeL = IS_W(at(room, tx - 1, ty)) && !IS_W(at(room, tx - 1, ty + 1));
      const shadeR = IS_W(at(room, tx + 1, ty)) && !IS_W(at(room, tx + 1, ty + 1));
      for (let i = 0; i < T; i++) {
        const X = tx * T + i;
        const taper = Math.min(shadeL ? 1 : (i + 1) / 7, shadeR ? 1 : (T - i) / 7, 1);
        const reach = Math.round((6 + smooth(X, ty, 7, 980) * 14) * taper);
        for (let k = 0; k < reach; k++) {
          const a = 0.26 * (1 - k / reach);
          ctx.fillStyle = `rgba(14,26,20,${a.toFixed(3)})`;
          ctx.fillRect(X, (ty + 1) * T + k, 1, 1);
        }
      }
    }
  }
}

// The canopy's edges are never ruled lines: where the needles (from above) meet open ground beside or below
// them, the same round clumps carry on a few pixels over the ground, with a soft shadow under them.
// The woods' front is never a ruled block either: its dark gloom runs a ragged few pixels out over the open ground
// on its left and right, and a soft shadow after it, so a stand of trees has a grown edge.
function woodsEdges(ctx, room) {
  const isW = (c) => c === 'W' || c === 'V';
  for (let ty = 0; ty < room.height; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      if (!OPEN(at(room, tx, ty))) continue;
      for (const dir of [-1, 1]) {
        const nb = at(room, tx + dir, ty);
        if (!isW(nb)) continue;
        // Skip where the open tile has canopy above it: the canopy's own bulge shapes that corner.
        const foot = !isW(at(room, tx + dir, ty + 1));
        for (let j = 0; j < T; j++) {
          const Y = ty * T + j;
          const depth = 1 + Math.round(smooth(Y, tx, 5, 990 + dir) * 4 + n2(Y, tx, 992) * 1.5) - (foot && j > 9 ? 2 : 0);
          for (let k = 0; k < depth + 3; k++) {
            const X = dir < 0 ? tx * T + T - 1 - k : tx * T + k;
            // The first pixels of the open tile sit next to the wall.
            const edgeX = dir < 0 ? X : X;
            if (k < depth) {
              const t = (foot && j > 9) ? GLOOM[2] : k === depth - 1 ? NEEDLE[0] : (smooth(X, Y, 6, 780) < 0.45 ? GLOOM[0] : GLOOM[1]);
              px(ctx, t, edgeX, Y);
            } else {
              px(ctx, `rgba(14,26,20,${(0.3 - (k - depth) * 0.1).toFixed(2)})`, edgeX, Y);
            }
          }
        }
      }
    }
  }
}

// (draft, 9 Dec 2026) The canopy's edge is cut back as well as bulged: along every side where a '#' tile meets
// moss, grass or earth, a ragged scalloped band (0 to 7 pixels deep, wandering along the edge) of the canopy is
// replaced by the neighbour's ground, mirrored across the line, with a dark lip under what is left. Before this the
// canopy only ever grew outward from its tile lines, so its edge stayed a ruled straight line.
function erodeCanopy(ctx, room) {
  const ground = (c) => MOSSY(c) || c === '.';
  const cache = new Map();
  const tileData = (tx, ty) => {
    const k = `${tx},${ty}`;
    if (!cache.has(k)) cache.set(k, ctx.getImageData(tx * T, ty * T, T, T).data);
    return cache.get(k);
  };
  for (let ty = 0; ty < room.height; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      const here = at(room, tx, ty);
      if (here !== '#' && here !== 'W' && here !== 'V') continue;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        // A trunk-front tile (W, V) is cut back along its foliage only, at its sides and top: its trunk bases and
        // the ground under them stay.
        if (here !== '#' && dy > 0) continue;
        if (!ground(at(room, tx + dx, ty + dy))) continue;
        const data = tileData(tx + dx, ty + dy);
        for (let a = 0; a < T; a++) {
          if (here !== '#' && dx !== 0 && a >= CANOPY_DEPTH - 1) continue;
          const P = dx !== 0 ? ty * T + a : tx * T + a;
          const lane = dx !== 0 ? tx : ty;
          const depth = Math.max(0, Math.round(1 + smooth(P, lane, 5, 1900) * 5 + Math.sin(P * 0.6 + tx * 3 + ty) * 1.4 + (n2(P, lane + dx + dy, 1901) - 0.5)));
          for (let k = 0; k <= depth && k < T; k++) {
            const i = dx < 0 ? k : dx > 0 ? T - 1 - k : a;
            const j = dy < 0 ? k : dy > 0 ? T - 1 - k : a;
            if (k === depth) {
              if (n2(tx * T + i, ty * T + j, 1902) < 0.8) px(ctx, NEEDLE[0], tx * T + i, ty * T + j);
              continue;
            }
            const mi = dx < 0 ? T - 1 - k : dx > 0 ? k : a;
            const mj = dy < 0 ? T - 1 - k : dy > 0 ? k : a;
            const q = (mj * T + mi) * 4;
            px(ctx, `rgb(${data[q]},${data[q + 1]},${data[q + 2]})`, tx * T + i, ty * T + j);
          }
        }
      }
    }
  }
}

const IS_W = (c) => c === 'W' || c === 'V';
const OPEN = (c) => c != null && c !== '#' && c !== 'W' && c !== 'V';
function canopyBulges(ctx, room) {
  const W = room.width;
  const H = room.height;
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (!OPEN(at(room, tx, ty))) continue;
      const nearCanopy = [[-1, 0], [1, 0], [0, -1]].some(([dx, dy]) => at(room, tx + dx, ty + dy) === '#')
        || [[-1, 0], [1, 0]].some(([dx, dy]) => IS_W(at(room, tx + dx, ty + dy)));
      if (!nearCanopy) continue;
      const shade = [];
      for (let j = 0; j < T; j++) {
        for (let i = 0; i < T; i++) {
          const X = tx * T + i;
          const Y = ty * T + j;
          const c = clumpAt(X, Y);
          if (!c) continue;
          const src = at(room, Math.floor(c.mx / T), Math.floor(c.my / T));
          if (src !== '#') {
            // A front's clumps carry on sideways only: not over a trunk's base, nor below the foliage.
            if (!IS_W(src)) continue;
            const sty = Math.floor(c.my / T);
            if (sty !== ty || (!IS_W(at(room, Math.floor(c.mx / T), sty + 1)) && j >= CANOPY_DEPTH)) continue;
          }
          px(ctx, canopyColor(X, Y), X, Y);
          shade.push([X + 1, Y + 1]);
        }
      }
      ctx.fillStyle = 'rgba(14,26,20,0.3)';
      for (const [X, Y] of shade) {
        const c = clumpAt(X, Y);
        if (c && ['#', 'W', 'V'].includes(at(room, Math.floor(c.mx / T), Math.floor(c.my / T)))) continue;
        if (Math.floor(X / T) === tx && Math.floor(Y / T) === ty) ctx.fillRect(X, Y, 1, 1);
      }
    }
  }
}

// --- Look 1: the calm woods (draft, 9 Dec 2026) ---
// The woods are painted once for the whole room, after the ground, not tile by tile, so nothing in them follows the
// tile grid. How:
//  1. Where the canopy should be: every '#', 'W' and 'V' tile, except a band along the foot of the woods where open
//     ground lies below (7 pixels under '#', all but the top 7 rows of a front of W / V), so trunks show there. A W or
//     V with open ground above it (a tree standing out on its own) reaches 6 pixels up into that tile for its crown.
//  2. Tree crowns are laid on a jittered grid inside that area. Each is sized by how far it sits from the area's edge,
//     so along an edge the crowns bulge 2 to 7 pixels past it and their round tops make the edge: a row of trees with
//     notches between them, never a ruled line. Lower crowns are in front.
//  3. Under the canopy along the foot, the ground carries on into the shade (mirrored from the open ground below it,
//     darker the deeper in), and the trunks of the front crowns come down to it, roots on the ground.
//  4. Each crown has four flat tones: a dark rim along its lower edge, shade on the lower right, the body, and light
//     on its top left (big crowns only). No dither. The whole silhouette gets a one-pixel dark outline and a soft
//     shadow on the ground to its lower right.
//  5. Here and there a cherry in flower: a whole pink crown, its dark trunk showing if it stands at the foot.
const rgbOf = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const CALM_CEDAR = [
  ['#152819', '#1b3323', '#223d2b', '#2b4a34'].map(rgbOf),
  ['#16291a', '#1e3724', '#26432c', '#305233'].map(rgbOf),
  ['#14261e', '#1a3128', '#203b31', '#29483b'].map(rgbOf),
];
const CALM_CHERRY = ['#844566', '#ad6688', '#c9849f', '#e0a3bb'].map(rgbOf);
const CALM_OUTLINE = rgbOf('#0b1610');
const CALM_GLOOM = rgbOf('#101c15');
const CALM_BARK = ['#2a1712', '#4a2a1c', '#6a3c28', '#8a5236'].map(rgbOf);
const CALM_CHERRY_BARK = ['#231a1c', '#3a2a2c', '#4e3a3a', '#665050'].map(rgbOf);
const FOREST = (c) => c === '#' || c === 'W' || c === 'V';
const CANOPY_MASK = new WeakMap();
// Is this pixel under the woods' canopy as last painted (look 1)? null if the room has no such picture.
export function templeCanopyMask(room) {
  return CANOPY_MASK.get(room) ?? null;
}
function calmWoods(ctx, room) {
  const TW = room.width;
  const TH = room.height;
  const PW = TW * T;
  const PH = TH * T;
  const P = 24; // a margin round the room, so crowns from just outside it reach in
  const AW = PW + P * 2;
  const AH = PH + P * 2;
  const tile = (tx, ty) => at(room, Math.max(0, Math.min(TW - 1, tx)), Math.max(0, Math.min(TH - 1, ty)));
  const kind = (c) => (FOREST(c) ? 1 : c === '_' ? 2 : 0); // 1 woods, 2 open air, 0 open ground
  // 1. Per tile: where the canopy stops (a pixel row), and where the ground the woods stand on starts.
  const floorY = new Float32Array(TW * TH).fill(Infinity);
  const footY = new Float32Array(TW * TH).fill(Infinity);
  const reachUp = new Uint8Array(TW * TH);
  for (let tx = 0; tx < TW; tx++) {
    for (let ty = 0; ty < TH; ty++) {
      if (!FOREST(at(room, tx, ty))) continue;
      let tb = ty;
      while (tb + 1 < TH && FOREST(at(room, tx, tb + 1))) tb++;
      const end = tb + 1 < TH ? kind(at(room, tx, tb + 1)) : 1;
      const isW = (c) => c === 'W' || c === 'V';
      if (end === 0) {
        let ts = tb;
        while (ts - 1 >= 0 && isW(at(room, tx, ts - 1))) ts--;
        floorY[ty * TW + tx] = isW(at(room, tx, tb)) ? ts * T + 7 : (tb + 1) * T - 7;
        footY[ty * TW + tx] = (tb + 1) * T;
      }
      const c = at(room, tx, ty);
      if (isW(c) && ty > 0 && !FOREST(at(room, tx, ty - 1))) reachUp[(ty - 1) * TW + tx] = 1;
    }
  }
  const idx = (X, Y) => Y * AW + X;
  const mc = new Uint8Array(AW * AH);
  const woods = new Uint8Array(AW * AH);
  const air = new Uint8Array(AW * AH);
  // (draft, 12 Dec 2026) The woods' outline is read from the tile map through a slow wobble (up to about 5 pixels
  // each way), so where a run of trees meets the grass down a column or along a row it bends in and out instead of
  // following the tile line. Worked out on a 4-pixel grid and blended between, to stay quick.
  const GW = (AW >> 2) + 2;
  const GH = (AH >> 2) + 2;
  const offX = new Float32Array(GW * GH);
  const offY = new Float32Array(GW * GH);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const X = gx * 4 - P;
    const Y = gy * 4 - P;
    offX[gy * GW + gx] = (smooth(X, Y, 13, 1531) - 0.5) * 9 + (smooth(X, Y, 5, 1532) - 0.5) * 3;
    offY[gy * GW + gx] = (smooth(X, Y, 13, 1533) - 0.5) * 9 + (smooth(X, Y, 5, 1534) - 0.5) * 3;
  }
  const offAt = (arr, X, Y) => {
    const gx = X >> 2;
    const gy = Y >> 2;
    const u = (X & 3) / 4;
    const v = (Y & 3) / 4;
    const i = gy * GW + gx;
    return (arr[i] * (1 - u) + arr[i + 1] * u) * (1 - v) + (arr[i + GW] * (1 - u) + arr[i + GW + 1] * u) * v;
  };
  for (let Y = 0; Y < AH; Y++) {
    for (let X = 0; X < AW; X++) {
      const y = Math.max(0, Math.min(PH - 1, Math.round(Y - P + offAt(offY, X, Y))));
      const ty = y >> 4;
      const x = Math.max(0, Math.min(PW - 1, Math.round(X - P + offAt(offX, X, Y))));
      const tx = x >> 4;
      const k = kind(at(room, tx, ty));
      const i = idx(X, Y);
      if (k === 1) {
        woods[i] = 1;
        mc[i] = y < floorY[ty * TW + tx] ? 1 : 0;
      } else {
        if (k === 2) air[i] = 1;
        if (reachUp[ty * TW + tx] && y >= (ty + 1) * T - 6) mc[i] = 1;
      }
    }
  }
  // Distance (in pixels) from each canopy pixel to the canopy area's edge, and from each pixel of the woods to the
  // open ground (a 3-4 chamfer pass; divide by 3).
  const chamfer = (inside) => {
    const dist = new Float32Array(AW * AH);
    for (let i = 0; i < dist.length; i++) dist[i] = inside(i) ? 1e6 : 0;
    for (let Y = 0; Y < AH; Y++) for (let X = 0; X < AW; X++) {
      const i = idx(X, Y);
      if (!dist[i]) continue;
      let v = dist[i];
      if (X > 0) v = Math.min(v, dist[i - 1] + 3);
      if (Y > 0) {
        v = Math.min(v, dist[i - AW] + 3);
        if (X > 0) v = Math.min(v, dist[i - AW - 1] + 4);
        if (X < AW - 1) v = Math.min(v, dist[i - AW + 1] + 4);
      }
      dist[i] = v;
    }
    for (let Y = AH - 1; Y >= 0; Y--) for (let X = AW - 1; X >= 0; X--) {
      const i = idx(X, Y);
      if (!dist[i]) continue;
      let v = dist[i];
      if (X < AW - 1) v = Math.min(v, dist[i + 1] + 3);
      if (Y < AH - 1) {
        v = Math.min(v, dist[i + AW] + 3);
        if (X < AW - 1) v = Math.min(v, dist[i + AW + 1] + 4);
        if (X > 0) v = Math.min(v, dist[i + AW - 1] + 4);
      }
      dist[i] = v;
    }
    return dist;
  };
  const dist = chamfer((i) => mc[i]);
  const deep = chamfer((i) => woods[i] || air[i]);
  // 2. The crowns.
  const CELLC = 11;
  const crowns = [];
  for (let gy = -1; gy * CELLC < AH + CELLC; gy++) {
    for (let gx = -1; gx * CELLC < AW + CELLC; gx++) {
      const X = Math.round(gx * CELLC + hash(gx, gy, 1501) * CELLC);
      const Y = Math.round(gy * CELLC + hash(gx, gy, 1502) * CELLC);
      if (X < 0 || Y < 0 || X >= AW || Y >= AH || !mc[idx(X, Y)]) continue;
      const D = dist[idx(X, Y)] / 3;
      const bulge = 2 + hash(gx, gy, 1503) * 5;
      const r = Math.min(11 + hash(gx, gy, 1504) * 6, D + bulge);
      if (r < 6) continue;
      crowns.push({ x: X, y: Y, r, gx, gy, edge: D < 14, ph: hash(gx, gy, 1505) * 6.28, ph2: hash(gx, gy, 1506) * 6.28 });
    }
  }
  crowns.sort((a, b) => a.y - b.y || a.x - b.x);
  // Where the trunks come down to the ground: the foot of the woods below a crown, if there is one close by.
  const footBelow = (X, Y) => {
    const x = X - P;
    if (x < 0 || x >= PW) return null;
    const ty = Math.max(0, Math.min(TH - 1, (Y - P) >> 4));
    const f = footY[ty * TW + (x >> 4)];
    return Number.isFinite(f) ? f + P : null;
  };
  // A cherry is a broad, lobed crown, a little wider than tall, mostly where it stands at the foot of the woods.
  const cherries = [];
  crowns.forEach((c) => {
    const foot = footBelow(c.x, c.y);
    // Only at the foot of the woods, where its trunk shows, and well apart.
    const rc = Math.min(c.r * 1.3, 20);
    const gap = foot != null ? foot - (c.y + rc) : -1;
    c.cherry = c.r >= 10 && gap > 3 && gap < 26 && hash(c.gx, c.gy, 1507) < 0.3
      && !cherries.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 100);
    if (c.cherry) { cherries.push(c); c.r = rc; }
    c.foot = foot != null && foot - (c.y + c.r) > 2 && foot - (c.y + c.r) < 40 ? foot : null;
    c.pal = c.cherry ? CALM_CHERRY : CALM_CEDAR[Math.floor(smooth(c.x, c.y, 60, 1508) * 2.99)];
    // A cherry's crown is a few rounded masses of blossom, each lit on its own top left.
    if (c.cherry) {
      c.lobes = [];
      const n = 5;
      for (let k = 0; k < n; k++) {
        const a = c.ph + k * (6.28 / n);
        const out = c.r * (k === 0 ? 0 : 0.42);
        c.lobes.push({ x: (k === 0 ? 0 : Math.cos(a) * out), y: (k === 0 ? -c.r * 0.05 : Math.sin(a) * out * 0.8), r: c.r * (k === 0 ? 0.62 : 0.5) });
      }
      c.lobes.sort((a, b) => a.y - b.y);
    }
  });
  // Cherries stand in front, so each shows whole.
  crowns.sort((a, b) => (a.cherry ? 1 : 0) - (b.cherry ? 1 : 0) || a.y - b.y || a.x - b.x);
  const owner = new Int32Array(AW * AH).fill(-1);
  // Which of a cherry's masses is in front at a point (the lowest that covers it), or -1.
  const cherryLobe = (c, dx, dy) => {
    let best = -1;
    c.lobes.forEach((L, k) => {
      const ex = dx - L.x;
      const ey = dy - L.y;
      const th = Math.atan2(ey, ex);
      const spray = Math.max(0, Math.sin(11 * th + c.ph2 * 3 + k) - 0.5) * 0.2;
      if (Math.hypot(ex, ey) <= L.r * (1 + 0.09 * Math.sin(5 * th + c.ph2 + k) + 0.04 * Math.sin(9 * th + k) + spray)) best = k;
    });
    return best;
  };
  const rimR = (c, dx, dy) => {
    const th = Math.atan2(dy, dx);
    if (c.cherry) return c.r * (1 + 0.11 * Math.sin(4 * th + c.ph) + 0.05 * Math.sin(7 * th + c.ph2));
    // (draft, 9 Dec 2026) Uneven, with sprays of needles: a few broad lobes, finer ones over them, and here and
    // there a spray reaching out a pixel or two (smooth in angle, so the edge stays clean, not speckled).
    const spray = Math.max(0, Math.sin(13 * th + c.ph * 2) - 0.55) * 0.12;
    return c.r * (1 + 0.08 * Math.sin(3 * th + c.ph) + 0.05 * Math.sin(7 * th + c.ph2) + 0.03 * Math.sin(11 * th + c.ph) + spray);
  };
  crowns.forEach((c, n) => {
    const R = Math.ceil(c.r * 1.2);
    for (let Y = Math.max(0, c.y - R); Y <= Math.min(AH - 1, c.y + R); Y++) {
      for (let X = Math.max(0, c.x - R); X <= Math.min(AW - 1, c.x + R); X++) {
        const dx = X - c.x;
        const dy = Y - c.y;
        if (c.cherry) { if (cherryLobe(c, dx, dy) >= 0) owner[idx(X, Y)] = n; continue; }
        // (draft, 12 Dec 2026) rimR stays between 0.84 and 1.23 of r: only the ring between needs the angle maths.
        const d2 = dx * dx + dy * dy;
        if (d2 <= (0.83 * c.r) ** 2 || (d2 <= (1.24 * c.r) ** 2 && Math.sqrt(d2) <= rimR(c, dx, dy))) owner[idx(X, Y)] = n;
      }
    }
  });
  // 3. Paint. Start from the room as drawn so far.
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  const src = new Uint8ClampedArray(d);
  const getSrc = (x, y) => {
    const q = (Math.max(0, Math.min(PH - 1, y)) * PW + Math.max(0, Math.min(PW - 1, x))) * 4;
    return [src[q], src[q + 1], src[q + 2]];
  };
  const put = (x, y, rgb, f = 1) => {
    if (x < 0 || y < 0 || x >= PW || y >= PH) return;
    const q = (y * PW + x) * 4;
    d[q] = rgb[0] * f; d[q + 1] = rgb[1] * f; d[q + 2] = rgb[2] * f; d[q + 3] = 255;
  };
  const isOpenGround = (x, y) => x >= 0 && y >= 0 && x < PW && y < PH && kind(at(room, x >> 4, y >> 4)) === 0;
  // The ground under the trees (the woods' tiles laid the same moss as outside): darker the deeper in, smoothly from
  // the open ground, so no tile line shows.
  for (let y = 0; y < PH; y++) {
    for (let x = 0; x < PW; x++) {
      const i = idx(x + P, y + P);
      if (!woods[i] || owner[i] >= 0) continue;
      const depth = deep[i] / 3;
      const f = Math.max(0.12, 0.92 - depth * 0.05);
      put(x, y, mix(CALM_GLOOM, getSrc(x, y), f));
    }
  }
  // The trunks of the front crowns, down to the ground, roots spread on it.
  const trunk = (cx, top, foot, half, bark) => {
    for (let y = Math.max(0, top); y <= foot + 1 && y < PH + P; y++) {
      const flare = Math.max(0, y - (foot - 4)) * 0.8;
      const h = half + flare;
      for (let x = Math.round(cx - h); x <= Math.round(cx + h); x++) {
        const u = (x - cx) / h;
        let k = u < -0.45 ? 3 : u < 0.2 ? 2 : u < 0.7 ? 1 : 0;
        if (y > foot - 1 && Math.abs(u) > 0.75) k = 0;
        const dim = y < top + 6 ? 0.6 + (y - top) * 0.06 : 1;
        put(x - P, y - P, bark[k], dim);
      }
      // A stringy groove up the bark.
      if (half >= 3 && y < foot - 2 && hash(Math.round(cx), y >> 2, 1511) < 0.7) put(Math.round(cx + half * 0.25) - P, y - P, bark[1]);
    }
    // Its shadow on the ground, to the lower right.
    for (let x = Math.round(cx - half - 1); x <= Math.round(cx + half + 4); x++) {
      for (let k = 2; k <= 3; k++) {
        const gx = x - P;
        const gy = foot + k - P;
        if (!isOpenGround(gx, gy)) continue;
        const q = (gy * PW + gx) * 4;
        d[q] *= 0.72; d[q + 1] *= 0.72; d[q + 2] *= 0.72;
      }
    }
  };
  for (const c of crowns) {
    if (c.foot == null) continue;
    const half = c.cherry ? 1.6 : 2 + c.r * 0.14;
    trunk(c.x + (hash(c.gx, c.gy, 1512) - 0.5) * 3, c.y, c.foot - 1, half, c.cherry ? CALM_CHERRY_BARK : CALM_BARK);
  }
  // A great cedar (V) at the foot of the woods: one broad trunk in the middle of its tile.
  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
    if (at(room, tx, ty) !== 'V' || !Number.isFinite(footY[ty * TW + tx])) continue;
    const foot = footY[ty * TW + tx];
    if (foot !== (ty + 1) * T) continue;
    trunk(tx * T + 8 + P, ty * T - 6 + P, foot - 1 + P, 4.5, CALM_BARK);
  }
  // 4. The crowns, four flat tones each.
  for (let Y = 0; Y < AH; Y++) {
    const y = Y - P;
    if (y < 0 || y >= PH) continue;
    for (let X = 0; X < AW; X++) {
      const x = X - P;
      if (x < 0 || x >= PW) continue;
      const n = owner[idx(X, Y)];
      if (n < 0) continue;
      const c = crowns[n];
      const dx = X - c.x;
      const dy = Y - c.y;
      const pal = c.pal;
      let k = 2;
      const below = Y + 1 < AH ? owner[idx(X, Y + 1)] : n;
      if (c.cherry) {
        const L = c.lobes[cherryLobe(c, dx, dy)];
        const ex = dx - L.x;
        const ey = dy - L.y;
        const right = X + 1 < AW ? owner[idx(X + 1, Y)] : n;
        if (below !== n || right !== n) k = 0;
        else if (cherryLobe(c, dx, dy + 1) !== cherryLobe(c, dx, dy)) k = 1;
        else {
          const wob = (smooth(X, Y, 3, 1521) - 0.5) * L.r * 0.4;
          if (Math.hypot(ex + L.r * 0.15, ey + L.r * 0.2) + wob > L.r * 0.88) k = 1;
          else if (Math.hypot(ex + L.r * 0.3, ey + L.r * 0.35) + wob < L.r * 0.42) k = 3;
        }
        put(x, y, pal[k]);
        continue;
      }
      if (below !== n && dy > 0) k = 0;
      else {
        // Shade: outside a circle nudged to the top left (a crescent on the lower right), its edge uneven.
        const wob = (smooth(X, Y, 4, 1520) - 0.5) * c.r * 0.35;
        if (Math.hypot(dx + c.r * 0.16, dy + c.r * 0.2) + wob > c.r * 0.9) k = 1;
        // Light: an uneven patch on the top left, broken into sprays.
        const lx = dx + c.r * 0.34;
        const ly = dy + c.r * 0.38;
        const lr = c.r * 0.5 * (1 + 0.18 * Math.sin(6 * Math.atan2(ly, lx) + c.ph2));
        if (c.r >= 9 && Math.hypot(lx, ly) + wob < lr) k = 3;
      }
      put(x, y, pal[k]);
    }
  }
  // The silhouette's outline, and the canopy's shadow on whatever is under and beside it.
  const canopyAt = (X, Y) => X >= 0 && Y >= 0 && X < AW && Y < AH && owner[idx(X, Y)] >= 0;
  // (draft, 12 Dec 2026) Where the canopy lies, pixel by pixel, for the frost (blossomTiles.js): it used to skip
  // whole '#' tiles and frost whole W tiles, so a patch of frost by the woods showed grey squares in the trees.
  const mask = new Uint8Array(PW * PH);
  // 1: the canopy; 2: the dark ground under the trees (frost only lightly there, or it shows as grey boxes).
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const i = idx(x + P, y + P);
    if (owner[i] >= 0) mask[y * PW + x] = 1;
    else if (woods[i]) mask[y * PW + x] = 2;
  }
  CANOPY_MASK.set(room, mask);
  for (let y = 0; y < PH; y++) {
    for (let x = 0; x < PW; x++) {
      const X = x + P;
      const Y = y + P;
      const q = (y * PW + x) * 4;
      if (canopyAt(X, Y)) {
        if (!canopyAt(X - 1, Y) || !canopyAt(X + 1, Y) || !canopyAt(X, Y - 1) || !canopyAt(X, Y + 1)) {
          // A soft edge: the crown's own darkest tone, darker still only on its shaded lower side.
          const cr = crowns[owner[idx(X, Y)]];
          const shadedSide = !canopyAt(X, Y + 1) || !canopyAt(X + 1, Y);
          put(x, y, shadedSide && !air[idx(X, Y)] ? mix(cr.pal[0], CALM_OUTLINE, 0.5) : cr.pal[0]);
        }
        continue;
      }
      if (air[idx(X, Y)]) continue;
      let f = 1;
      if (canopyAt(X - 1, Y - 3) || canopyAt(X, Y - 2)) f = 0.6;
      else if (canopyAt(X - 2, Y - 6) || canopyAt(X - 1, Y - 5)) f = 0.75;
      else if (canopyAt(X - 3, Y - 9)) f = 0.88;
      if (f < 1) { d[q] *= f; d[q + 1] *= f; d[q + 2] *= f; }
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Ice on the spring's edges (thicker the frostier), petals frozen in it, and petals frozen to the steps and
// flagstones (`field`: blossomTiles.js's frost, 0 to 1 a pixel).
const ICE = [226, 240, 248];
export function templeIce(ctx, room, field) {
  if (!isTempleRoom(room) || !field) return;
  const PW = room.width * T;
  const PH = room.height * T;
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  const iced = new Uint8Array(PW * PH);
  // (draft, 12 Dec 2026) Not over the trees' crowns where they hang out over the water.
  const canopy = CANOPY_MASK.get(room);
  for (let ty = 0; ty < room.height; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      if (!WET(at(room, tx, ty))) continue;
      for (let j = 0; j < T; j++) {
        for (let i = 0; i < T; i++) {
          const X = tx * T + i;
          const Y = ty * T + j;
          const v = field[Y * PW + X];
          if (v < 0.25 || canopy?.[Y * PW + X] === 1) continue;
          const land = landDistance(room, X, Y);
          const wob = (smooth(X, Y, 4, 990) - 0.5) * 3;
          if (land + wob > 1.5 + v * 4.5 || land < 1) continue;
          const q = (Y * PW + X) * 4;
          const a = 0.62 + smooth(X, Y, 3, 991) * 0.28;
          d[q] += (ICE[0] - d[q]) * a;
          d[q + 1] += (ICE[1] - d[q + 1]) * a;
          d[q + 2] += (ICE[2] - d[q + 2]) * a;
          iced[Y * PW + X] = 1;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  for (let Y = 1; Y < PH - 1; Y++) {
    for (let X = 1; X < PW - 1; X++) {
      const k = Y * PW + X;
      if (!iced[k]) continue;
      const edge = !iced[k - 1] || !iced[k + 1] || !iced[k - PW] || !iced[k + PW];
      if (edge) { if (n2(X, Y, 992) < 0.7) px(ctx, '#f2fafe', X, Y, 1, 1); continue; }
      if (n2(X, Y, 993) < 0.012) {
        for (let s = 0; s < 4; s++) if (iced[k + s * (PW + 1)]) px(ctx, '#a6c6da', X + s, Y + s, 1, 1);
      } else if (n2(X, Y, 994) < 0.022 && iced[k + 1] && iced[k + PW]) {
        px(ctx, '#ecc4d6', X, Y, 2, 1); px(ctx, '#d8a2bc', X + 1, Y + 1, 1, 1); px(ctx, '#ffffff', X, Y, 1, 1);
      }
    }
  }
  // Petals frozen to the treads and flagstones: pale pink under a skin of rime, a white glint on each.
  for (let ty = 0; ty < room.height; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      const c = at(room, tx, ty);
      if (c !== 's' && c !== '!' && c !== 'n' && c !== ';') continue;
      const v = field[(ty * T + 8) * PW + tx * T + 8];
      if (v < 0.4) continue;
      const count = Math.round(v * 3);
      for (let i = 0; i < count; i++) {
        if (hash(tx, ty, 995 + i) > 0.7) continue;
        const X = tx * T + 2 + rnd(tx, ty, 996 + i, 12);
        const Y = ty * T + 1 + rnd(tx, ty, 998 + i, 13);
        if (canopy?.[Y * PW + X] === 1) continue;
        px(ctx, '#f0d2e0', X, Y, 2, 1); px(ctx, '#e2b2c8', X + 1, Y + 1, 1, 1); px(ctx, '#ffffff', X, Y, 1, 1);
      }
    }
  }
}
