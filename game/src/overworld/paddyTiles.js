import { TILE_SIZE as T } from '../config.js';

// How THE PADDY STEPS look (chapter 7, area 3): rice paddies stepping up the valley side under the
// blossom, mud dykes between them, stone water channels, terrace banks. (draft, 7 December 2026)
//
// A Paddy Steps room is a blossom-valley room (`tileLook: 'blossom'`, so the grass, the cherries, the
// falling petals, the gusts, frost and Mount Tsuki all still come from blossomTiles.js) with
// `town: 'paddy'`. For those rooms only, these letters are drawn the paddies' way:
//
//   $  a flooded paddy (solid): a shallow mirror of the sky, clouds and the blossom on its far bank,
//      young rice in rows, petals afloat. Its banks are drawn on its own edges (the far bank a sloping
//      earth face, the near one a thin lip), wandering in and out, rounded at every corner, so a
//      field of paddies never reads as a grid of boxes.
//   ;  the same paddy DRAINED (walkable): wet mud, the rice standing in it, puddles left holding the
//      sky, petals stranded. Exactly the same banks as `$`, so draining a paddy is just swapping its
//      `$` for `;` (a scene's `tileSwaps`, or a puzzle doing the same) and drawing the room again.
//   ~  a stone water channel (solid): dressed granite kerbs, water running along it, now and then a
//      petal riding it. Where a channel meets a paddy it opens into it. Cut through a terrace face
//      (an `E` either side of it) it becomes a little stone chute with the water falling.
//   y  the same channel run dry (walkable): its bed of stones, a damp line and a trickle down the
//      middle. Water that comes and goes goes on top of it as a prop (`pds_flow_across` /
//      `pds_flow_down`, with `wet: [...]`, as Hushwood's channels do).
//   E  a terrace face (solid): the bank between a higher level and a lower one, earth faced with
//      rounded field stones, grass hanging over its lip, a seep of water where a paddy's above it,
//      moss low down. Its lip wanders up and down and its ends round off into the slope.
//   s  steps up a terrace face (walkable): flat stones set in the earth, two treads a tile.
//
// Everything else is the blossom valley's: `,` grass, `.` trodden earth (the dyke-top paths), `#` / `W`
// cherry walls, `T` / `J` / `I` trees, `b` / `B` raised banks, `_` open air.
//
// The finished picture gets two more passes (blossomTiles.js calls them): `paddyShade` lays the
// shadow a terrace face casts on the ground below it; `paddyIce`, when the room has frost, lays ice
// in the corners of the paddies and channels (thicker the frostier it is) with petals frozen in it.
//
// tileset.js calls installPaddyTiles after the blossom valley's and Petalford's.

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
// Draw a tile's worth of colours (16 x 16, null = leave) in runs, so it's quick.
function blit(ctx, x, y, cells) {
  for (let j = 0; j < T; j++) {
    let i = 0;
    while (i < T) {
      const c = cells[j * T + i];
      let k = i + 1;
      while (k < T && cells[j * T + k] === c) k++;
      if (c) px(ctx, c, x + i, y + j, k - i, 1);
      i = k;
    }
  }
}

export const isPaddyRoom = (room) => room?.town === 'paddy' && !room.indoors;

// --- Palettes ---
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'];
const PETAL_DEEP = '#d8709a';
// The sky in the water: three blues, cloud, the glint of the sun.
const SKY = ['#7fc2e4', '#8ccbe9', '#9ad3ed'];
const CLOUD = '#bde2f3';
const CLOUD_HI = '#d4edf8';
const RIPPLE = '#b4ddf1';
const SHALLOW = '#93c2c0';
// The blossom on the far bank, upside down in the water.
const BLOSSOM_IN_WATER = ['#e9b4cc', '#dca0bc', '#f2c8da'];
const TRUNK_IN_WATER = '#7a8a9e';
// Where rice grows: clumps a few shoots across (a coarse grid of patches, about a third of them planted,
// their shoots thinning toward the patch's edge so it isn't a square), and a stray shoot here and there.
function riceHere(X, Y) {
  const cw = 30;
  const ch = 25;
  const cx = Math.floor(X / cw);
  const cy = Math.floor(Y / ch);
  if (n2(cx, cy, 65) < 0.32) {
    // How near the middle of its patch (0 at the middle, 1 at the edge).
    const dx = Math.abs((X % cw) / cw - 0.5) * 2;
    const dy = Math.abs((Y % ch) / ch - 0.5) * 2;
    const edge = Math.max(dx, dy);
    return n2(X, Y, 61) > edge * edge * 0.9;
  }
  return n2(X, Y, 66) < 0.04;
}
// (6 Dec 2026) Lotuses float in the paddies (lotusProps.js, the `lotus_*` props): no rice is planted under or
// round them, so each one sits in clear water.  Boxes in pixels, worked out once per room.
const LOTUS_BOXES = new WeakMap();
function lotusBoxes(room) {
  if (!LOTUS_BOXES.has(room)) {
    LOTUS_BOXES.set(room, (room.allProps ?? []).filter((p) => String(p.baseLook ?? '').startsWith('lotus_'))
      .map((p) => ({ l: p.x - 6, r: p.x + p.width + 6, t: p.y - 30, b: p.y + T + 5 })));
  }
  return LOTUS_BOXES.get(room);
}
// Rice: young shoots in rows.
const RICE = ['#4e9a3c', '#62ac46'];
const RICE_TIP = '#a6dc74';
const RICE_IN_WATER = '#79b3b0';
// Mud.
const MUD = ['#7a5c40', '#735538', '#816346'];
const MUD_WET = '#5e4530';
const MUD_DRY = '#977a58';
const MUD_SHEEN = '#a08a76';
const CRACK = '#5a4430';
// The banks.
const BANK = ['#9a7650', '#a27e56', '#8e6c48'];
const BANK_LO = '#7a5a3c';
const WETLINE = '#56402c';
const TURF = '#8fcf68';
const TURF_HI = '#a9e07f';
const TURF_LO = '#72b356';
// Stone.
const STONE = ['#b8b2a8', '#c4beb4', '#aca69c', '#bfb9ae'];
const STONE_HI = '#dcd7ce';
const STONE_LO = '#8a847a';
const STONE_DARK = '#6e6960';
const MOSS = ['#6e9a4c', '#86b25c'];
// Channel water.
const CHAN = '#5cb2da';
const CHAN_HI = '#94d4ee';
const CHAN_LO = '#4796c4';
const CHAN_SHADE = '#3d7fa8';
const FOAM = '#f2fbff';

// --- What's what ---
const isBasin = (c) => c === '$' || c === ';';
const isChannel = (c) => c === '~' || c === 'y';
// A paddy's water runs on into its neighbour (no bank between): more paddy, a channel, a bridge, the room's edge.
const basinOpen = (c) => c === null || isBasin(c) || isChannel(c) || c === 'g' || c === 'j';
const chanOpen = (c) => c === null || isBasin(c) || isChannel(c) || c === 'g' || c === 'j';
const TREEISH = new Set(['#', 'W', 'V', 'T', 'J', 'I']);

// How far a pixel is inside the water (or mud) of a paddy tile, from the bank: negative in the bank.
// The far (north) bank is a slope you see the face of, so it's deeper; the near (south) one a lip.
function basinShape(room, tx, ty) {
  const c = (dx, dy) => at(room, tx + dx, ty + dy);
  const closed = { l: !basinOpen(c(-1, 0)), r: !basinOpen(c(1, 0)), u: !basinOpen(c(0, -1)), d: !basinOpen(c(0, 1)) };
  const x0 = tx * T;
  const y0 = ty * T;
  // Bank widths along each closed side, wandering with the world position so neighbours match.
  const wl = (Y) => 1.5 + smooth(x0, Y, 9, 11) * 4.5;
  const wr = (Y) => 1.5 + smooth(x0 + T, Y, 9, 11) * 4.5;
  const wu = (X) => 3 + smooth(X, y0, 10, 12) * 4.5;
  const wd = (X) => 1 + smooth(X, y0 + T, 9, 13) * 3;
  const inner = [];
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const ortho = basinOpen(c(dx, 0)) && basinOpen(c(0, dy));
    if (ortho && !basinOpen(c(dx, dy))) inner.push([dx < 0 ? -0.5 : T - 0.5, dy < 0 ? -0.5 : T - 0.5, dy < 0 ? 4 : 2.5]);
  }
  return (i, j) => {
    const X = x0 + i;
    const Y = y0 + j;
    let e = 99;
    const L = closed.l ? i - wl(Y) : 99;
    const R = closed.r ? T - 1 - i - wr(Y) : 99;
    const U = closed.u ? j - wu(X) : 99;
    const D = closed.d ? T - 1 - j - wd(X) : 99;
    e = Math.min(L, R, U, D);
    // Rounded outer corners.
    const RAD = 7 + smooth(X, Y, 11, 15) * 4;
    const corner = (a, b) => {
      if (a < RAD && b < RAD) e = Math.min(e, RAD - Math.hypot(RAD - a, RAD - b));
    };
    if (closed.l && closed.u) corner(L, U);
    if (closed.r && closed.u) corner(R, U);
    if (closed.l && closed.d) corner(L, D);
    if (closed.r && closed.d) corner(R, D);
    // Little rounded fillets where the land comes in at a corner only.
    for (const [cx, cy, r] of inner) e = Math.min(e, Math.hypot(i - cx, j - cy) - r - smooth(X, Y, 3, 14) * 1.5);
    let side = 'u';
    if (e === L) side = 'l'; else if (e === R) side = 'r'; else if (e === D) side = 'd';
    return { e, side };
  };
}

// The sky in the water at world pixel (X, Y): soft clouds drawn out sideways, ripples, a glint now and then.
// (The river, riverTiles.js, mirrors the same sky.)
export function skyAt(X, Y) {
  const n = smooth(X * 0.5, Y * 1.4, 18, 21) * 0.7 + smooth(X, Y, 7, 22) * 0.3;
  let col = n < 0.36 ? SKY[0] : n < 0.6 ? SKY[1] : SKY[2];
  const cl = smooth(X * 0.35, Y * 1.2, 22, 23);
  if (cl > 0.7) col = cl > 0.8 ? CLOUD_HI : CLOUD;
  if ((Y % 5 === 0) && smooth(X, Y, 4, 24) > 0.72) col = RIPPLE;
  return col;
}

// How far down from the far bank (in pixels), and whether trees stand on it, for the blossom reflection.
function reflectionAbove(room, tx, ty) {
  let k = 0;
  while (k < 6 && isBasin(at(room, tx, ty - k - 1))) k++;
  const bankRow = ty - k - 1;
  const bank = at(room, tx, bankRow);
  const beyond = at(room, tx, bankRow - 1);
  if (TREEISH.has(bank) || TREEISH.has(beyond)) return { from: (ty - k) * T, kind: TREEISH.has(bank) ? 2 : 1 };
  return null;
}

// --- $ and ; : the paddies ---
function paddy(ctx, x, y, tx, ty, room, drained) {
  const shape = basinShape(room, tx, ty);
  const refl = drained ? null : reflectionAbove(room, tx, ty);
  // Neighbouring tiles that hold the other state (a half-drained field): the wet edge between them.
  const cells = new Array(T * T);
  const meta = new Float32Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const { e, side } = shape(i, j);
      meta[j * T + i] = e;
      let col;
      if (e < 0) {
        // The bank: grass on its crown, earth down its slope, a dark wet line at the water.
        const d = -e;
        if (d < 1.1) col = WETLINE;
        else if (side === 'u') {
          // The far bank's face: earth, banded, a stone now and then, turf along its top.
          const top = d > (3 + smooth(X, Y, 7, 12) * 4) - 1.4;
          col = top ? (smooth(X, Y, 3, 31) > 0.5 ? TURF : TURF_LO) : (Y % 3 === 0 ? BANK_LO : pick(BANK, smooth(X, Y, 4, 32)));
          if (!top && smooth(X, Y, 3, 33) > 0.78) col = STONE[1];
        } else {
          col = d > 2.6 ? (smooth(X, Y, 3, 34) > 0.45 ? TURF : TURF_HI) : pick(BANK, smooth(X, Y, 4, 35));
        }
      } else if (drained) {
        // Wet mud, drier towards the banks, puddles holding the sky.
        const p = smooth(X, Y, 6, 41);
        if (p > 0.76 && e > 2) col = p > 0.79 ? skyAt(X, Y) : MUD_SHEEN;
        else if (e < 1.6) col = MUD_WET;
        else if (e < 3.2 && smooth(X, Y, 3, 42) > 0.5) col = MUD_DRY;
        else col = pick(MUD, smooth(X, Y, 3, 43));
      } else {
        col = e < 1.5 ? SHALLOW : skyAt(X, Y);
        // The blossom on the far bank, hanging upside down in the water, broken by ripples.
        if (refl) {
          const down = Y - refl.from;
          const reach = refl.kind === 2 ? 22 : 12;
          const wob = Math.round(Math.sin(Y * 1.7) * 1);
          const b = smooth(X + wob, Y, 4, 51);
          if (down < reach && b > 0.3 + (down / reach) * 0.55) col = pick(BLOSSOM_IN_WATER, smooth(X, Y, 3, 52));
          else if (refl.kind === 2 && down < 6 && smooth(X, 0, 5, 53) > 0.82) col = TRUNK_IN_WATER;
        }
      }
      cells[j * T + i] = col;
    }
  }
  blit(ctx, x, y, cells);
  // The rice: young shoots in rows (planted on a grid through the field), each with its reflection in the
  // water (or a dark wet foot in the mud). (6 Dec 2026, Patrick) Not on every tile: in clumps dotted about
  // the water, ragged at their edges, and the odd stray shoot between them; open water in between.
  for (let Y = Math.ceil(y / 5) * 5 + 2; Y < y + T; Y += 5) {
    for (let X = Math.ceil(x / 6) * 6 + 1; X < x + T; X += 6) {
      if (!riceHere(X, Y)) continue;
      if (lotusBoxes(room).some((q) => X >= q.l && X < q.r && Y >= q.t && Y < q.b)) continue;
      const jx = X + (n2(X, Y, 62) < 0.3 ? 1 : 0);
      const i = jx - x;
      const j = Y - y;
      if (i < 0 || i >= T || j < 1 || j >= T - 1) continue;
      if (meta[j * T + i] < 2 || meta[(j - 1) * T + i] < 2) continue;
      if (drained) px(ctx, MUD_WET, jx - 1, Y + 1, 3, 1);
      else px(ctx, RICE_IN_WATER, jx, Y + 1, 1, 2);
      px(ctx, RICE[n2(X, Y, 63) < 0.5 ? 0 : 1], jx, Y - 1, 1, 2);
      px(ctx, RICE[0], jx - 1, Y, 1, 1);
      px(ctx, RICE_TIP, jx + 1, Y - 2, 1, 1);
      if (n2(X, Y, 64) < 0.5) px(ctx, RICE_TIP, jx - 1, Y - 1, 1, 1);
    }
  }
  // Petals: afloat (a ring of ripple round one or two), or stranded on the mud.
  const count = 1 + rnd(tx, ty, 70, 4);
  for (let k = 0; k < count; k++) {
    const i = 2 + rnd(tx, ty, 71 + k, 12);
    const j = 2 + rnd(tx, ty, 81 + k, 12);
    if (meta[j * T + i] < 1) continue;
    const c = pick(PETAL, hash(tx, ty, 91 + k));
    if (!drained && hash(tx, ty, 101 + k) < 0.25) { px(ctx, RIPPLE, x + i - 2, y + j, 1, 1); px(ctx, RIPPLE, x + i + 3, y + j, 1, 1); px(ctx, RIPPLE, x + i, y + j - 2, 2, 1); px(ctx, RIPPLE, x + i, y + j + 2, 2, 1); }
    px(ctx, c, x + i, y + j, 2, 1);
    px(ctx, drained ? CRACK : PETAL_DEEP, x + i + 1, y + j + 1, 1, 1);
  }
  // Drained: cracks drying at the edges, and bird tracks now and then.
  if (drained) {
    for (let k = 0; k < 2; k++) {
      if (hash(tx, ty, 120 + k) > 0.5) continue;
      let cx = 1 + rnd(tx, ty, 122 + k, 13);
      let cy = 1 + rnd(tx, ty, 124 + k, 13);
      for (let s = 0; s < 6; s++) {
        if (cx < 0 || cy < 0 || cx >= T || cy >= T || meta[cy * T + cx] < 0.5) break;
        px(ctx, CRACK, x + cx, y + cy, 1, 1);
        cx += hash(tx, ty, 130 + s + k * 7) < 0.5 ? 1 : 0;
        cy += hash(tx, ty, 140 + s + k * 7) < 0.6 ? 1 : 0;
      }
    }
    if (hash(tx, ty, 150) < 0.15) {
      const bx = x + 3 + rnd(tx, ty, 151, 8);
      const by = y + 3 + rnd(tx, ty, 152, 6);
      for (let s = 0; s < 3; s++) { px(ctx, CRACK, bx + s * 3, by + s * 2, 1, 1); px(ctx, CRACK, bx + s * 3 - 1, by + s * 2 - 1, 1, 1); px(ctx, CRACK, bx + s * 3 + 1, by + s * 2 - 1, 1, 1); }
    }
  }
}

// --- ~ and y : the stone channels ---
function channel(ctx, x, y, tx, ty, room, dry) {
  const c = (dx, dy) => at(room, tx + dx, ty + dy);
  // Cut through a terrace face: a stone chute, the water falling down it.
  if (c(-1, 0) === 'E' && c(1, 0) === 'E') return chute(ctx, x, y, tx, ty, room, dry);
  const open = { l: chanOpen(c(-1, 0)), r: chanOpen(c(1, 0)), u: chanOpen(c(0, -1)), d: chanOpen(c(0, 1)) };
  const across = open.l || open.r || !(open.u || open.d);
  const K = 3;
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      // The kerb stones: blocks along the closed sides, their joints by the world position.
      const inL = !open.l && i < K;
      const inR = !open.r && i >= T - K;
      const inU = !open.u && j < K;
      const inD = !open.d && j >= T - K;
      // A corner block where the land comes in at a corner only.
      const cornerIn = (dx, dy, ii, jj) => open[dx < 0 ? 'l' : 'r'] && open[dy < 0 ? 'u' : 'd'] && !chanOpen(c(dx, dy)) && ii && jj;
      const inCorner = cornerIn(-1, -1, i < K, j < K) || cornerIn(1, -1, i >= T - K, j < K) || cornerIn(-1, 1, i < K, j >= T - K) || cornerIn(1, 1, i >= T - K, j >= T - K);
      let col;
      if (inL || inR || inU || inD || inCorner) {
        const along = inU || inD ? X : Y;
        const blk = Math.floor((along + n2(Math.floor(along / 6), inU || inD ? Y : X, 201) * 3) / 6);
        const joint = (along + Math.floor(n2(blk, 0, 202) * 3)) % 6 === 0;
        col = joint ? STONE_LO : pick(STONE, n2(blk, inU || inD ? ty : tx, 203));
        // The top of the kerb lit, its water side shaded.
        if ((inU && j === 0) || (inD && j === T - K) || (inL && i === 0) || (inR && i === T - K)) col = joint ? STONE_LO : STONE_HI;
        if ((inU && j === K - 1) || (inD && j === T - 1) || (inL && i === K - 1) || (inR && i === T - 1)) col = STONE_DARK;
        if (!joint && n2(X, Y, 204) < 0.05) col = MOSS[0];
      } else if (dry) {
        // The bed: cobbles, a damp line down the middle with a trickle in it.
        const mid = across ? Math.abs(j - 7.5) : Math.abs(i - 7.5);
        const cob = smooth(X, Y, 2.2, 211);
        col = cob > 0.62 ? '#b6ae9e' : cob > 0.35 ? '#a49c8c' : '#8e8676';
        if (mid < 2.5) col = cob > 0.6 ? '#948a78' : '#7c7364';
        const wander = (smooth(across ? X : Y, 0, 6, 213) - 0.5) * 3;
        if (Math.abs((across ? j : i) - 7.5 - wander) < 0.8 && smooth(across ? X : Y, 0, 9, 212) > 0.22) col = CHAN_HI;
      } else {
        // Running water: streaks along the flow, the kerb's shadow along the far side.
        const along = across ? X : Y;
        const cross = across ? Y : X;
        const s = smooth(along * 0.25, cross * 2, 3, 221);
        col = s > 0.7 ? CHAN_HI : s < 0.25 ? CHAN_LO : CHAN;
        if (!open.u && j === K) col = CHAN_SHADE;
        if (!open.u && j === K + 1 && n2(X, Y, 222) < 0.5) col = CHAN_LO;
      }
      cells[j * T + i] = col;
    }
  }
  blit(ctx, x, y, cells);
  if (!dry && hash(tx, ty, 230) < 0.3) {
    const i = 5 + rnd(tx, ty, 231, 6);
    const j = 5 + rnd(tx, ty, 232, 6);
    px(ctx, pick(PETAL, hash(tx, ty, 233)), x + i, y + j, 2, 1);
    px(ctx, PETAL_DEEP, x + i + 1, y + j + 1, 1, 1);
  }
}
// A channel coming down through a terrace face: stone cheeks either side, the water sliding down a
// stone chute in white streaks, a splash at its foot.
function chute(ctx, x, y, tx, ty, room, dry) {
  face(ctx, x, y, tx, ty, room);
  const below = at(room, tx, ty + 1);
  px(ctx, STONE_LO, x + 2, y, 12, T);
  px(ctx, STONE[0], x + 2, y, 2, T);
  px(ctx, STONE[0], x + 12, y, 2, T);
  px(ctx, STONE_HI, x + 2, y, 1, T);
  px(ctx, STONE_DARK, x + 4, y, 1, T);
  if (dry) {
    px(ctx, '#8e8676', x + 4, y, 8, T);
    for (let k = 1; k < T; k += 3) px(ctx, '#7c7364', x + 5 + (k % 5), y + k, 2, 1);
    return;
  }
  px(ctx, CHAN, x + 4, y, 8, T);
  for (let k = 0; k < T; k += 2) {
    const s = rnd(tx, ty, 240 + k, 6);
    px(ctx, CHAN_HI, x + 4 + s, y + k, 1, 2);
    if (k % 4 === 0) px(ctx, FOAM, x + 5 + ((s + 3) % 6), y + k, 1, 1);
  }
  if (below !== 'E') {
    px(ctx, FOAM, x + 3, y + T - 3, 10, 2);
    px(ctx, CHAN_HI, x + 2, y + T - 1, 12, 1);
  }
}

// --- E : a terrace face ---
// Seen from the front: turf hanging over a wandering lip, then a slope of earth faced with rounded field
// stones of all sizes (no courses: each stone sits in its own cell of a jittered grid), lit along their
// tops, moss and damp low down, the earth darkening to the foot. A face two or more rows high reads as a
// proper step up the hill; the lip is only on the top row and the foot only on the bottom.
const FACE_EARTH = ['#a8845c', '#9c7a54', '#8e6e4a', '#7e6042', '#6e533a'];
function faceStone(X, Y) {
  const cx = Math.floor(X / 7);
  const cy = Math.floor(Y / 6);
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const gx = cx + ox;
      const gy = cy + oy;
      if (n2(gx, gy, 321) < 0.2) continue;
      const sx = gx * 7 + 1 + n2(gx, gy, 322) * 5;
      const sy = gy * 6 + 1 + n2(gx, gy, 323) * 4;
      const rx = 2 + n2(gx, gy, 324) * 2.2;
      const ry = 1.4 + n2(gx, gy, 325) * 1.4;
      const dx = (X - sx) / rx;
      const dy = (Y - sy) / ry;
      const r = dx * dx + dy * dy;
      if (r <= 1) return { dy, r, v: n2(gx, gy, 326) };
    }
  }
  return null;
}
function face(ctx, x, y, tx, ty, room, floor) {
  const c = (dx, dy) => at(room, tx + dx, ty + dy);
  const top = c(0, -1) !== 'E';
  const bottom = c(0, 1) !== 'E';
  const endOf = (ch) => ch !== 'E' && !isChannel(ch) && ch !== 's';
  const left = endOf(c(-1, 0));
  const right = endOf(c(1, 0));
  // How far down the face this row is (0 at the top), and how many rows it has, for the shading.
  let up = 0; while (up < 4 && c(0, -up - 1) === 'E') up++;
  let down = 0; while (down < 4 && c(0, down + 1) === 'E') down++;
  const rows = up + down + 1;
  const wetAbove = isBasin(c(0, -up - 1)) || isChannel(c(0, -up - 1));
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const lip = top ? 1 + Math.round(smooth(X, ty, 7, 301) * 3) : -1;
      // The ends round off into the slope below.
      let cut = false;
      if (bottom) {
        const k = T - 1 - j;
        if (left && i < 7) cut = Math.hypot(7 - i, Math.max(0, 7 - k)) > 7.5 && j > lip + 1 && rows === 1;
        if (right && i > T - 8) cut = cut || (Math.hypot(i - (T - 8), Math.max(0, 7 - k)) > 7.5 && j > lip + 1 && rows === 1);
      }
      let col;
      const depth = (up * T + j) / (rows * T);
      if (cut) col = null;
      else if (j < lip) col = j === 0 && top ? TURF_HI : TURF;
      else if (j === lip) col = TURF_LO;
      else if (top && j === lip + 1) col = '#5a4632';
      else {
        const st = faceStone(X, Y);
        if (st) {
          col = st.dy < -0.45 ? STONE_HI : st.dy > 0.55 ? STONE_LO : pick(STONE, st.v);
          if (st.dy > 0.2 && depth > 0.55 && n2(X, Y, 313) < 0.35) col = MOSS[n2(X, Y, 314) < 0.5 ? 0 : 1];
        } else {
          const tone = Math.min(4, Math.floor(depth * 3.2 + smooth(X, Y, 3, 315) * 1.4));
          col = FACE_EARTH[tone];
          // Stones' shadows on the earth just under them.
          if (faceStone(X, Y - 1)) col = FACE_EARTH[Math.min(4, tone + 2)];
        }
        if (bottom && j === T - 1) col = '#4e3a2a';
      }
      cells[j * T + i] = col;
    }
  }
  if (floor && bottom && (left || right) && rows === 1) floor(ctx, x, y, tx, ty, room);
  blit(ctx, x, y, cells);
  // Grass hanging over the lip, a petal or two caught on it.
  if (top) {
    for (let k = 0; k < 5; k++) {
      const i = 1 + rnd(tx, ty, 320 + k, 14);
      const lip = 1 + Math.round(smooth(x + i, ty, 7, 301) * 3);
      px(ctx, TURF_LO, x + i, y + lip + 1, 1, 1 + rnd(tx, ty, 324 + k, 3));
    }
    for (let k = 0; k < 2; k++) if (hash(tx, ty, 330 + k) < 0.6) px(ctx, pick(PETAL, hash(tx, ty, 332 + k)), x + rnd(tx, ty, 334 + k, 14), y + rnd(tx, ty, 336 + k, 2), 2, 1);
  }
  // A seep where water stands above: a dark wet streak and a thread of water down the stones.
  if (wetAbove && hash(tx, Math.floor(ty / 8), 340) < 0.22) {
    const i = 3 + rnd(tx, 0, 341, 10);
    for (let j = (top ? 5 : 0); j < T - (bottom ? 1 : 0); j++) {
      px(ctx, j % 4 === 0 ? '#7ab0c8' : '#5e4e40', x + i + (j % 5 === 0 ? 1 : 0), y + j, 1, 1);
    }
  }
  // A fern or a violet growing out of the face now and then.
  if (hash(tx, ty, 350) < 0.25) {
    const i = 2 + rnd(tx, ty, 351, 11);
    const j = 7 + rnd(tx, ty, 352, 5);
    px(ctx, MOSS[1], x + i, y + j, 3, 1); px(ctx, MOSS[0], x + i + 1, y + j - 1, 1, 1); px(ctx, MOSS[0], x + i - 1, y + j + 1, 1, 1);
    if (hash(tx, ty, 353) < 0.4) px(ctx, '#9b7ad8', x + i + 1, y + j - 2, 1, 1);
  }
}

// --- s : steps up a terrace ---
function steps(ctx, x, y, tx, ty, room) {
  const c = (dx, dy) => at(room, tx + dx, ty + dy);
  px(ctx, BANK[1], x, y, T, T);
  for (let k = 0; k < 2; k++) {
    const sy = y + k * 8;
    // A flat stone tread, uneven ends, its riser in shade below.
    const l = 1 + rnd(tx, ty * 2 + k, 401, 2);
    const r = T - 1 - rnd(tx, ty * 2 + k, 402, 2);
    px(ctx, pick(STONE, hash(tx, ty * 2 + k, 403)), x + l, sy + 1, r - l, 4);
    px(ctx, STONE_HI, x + l + 1, sy + 1, r - l - 2, 1);
    px(ctx, STONE_LO, x + l, sy + 5, r - l, 1);
    px(ctx, BANK_LO, x, sy + 6, T, 2);
    // A crack, a split between two stones.
    const jx = x + 4 + rnd(tx, ty * 2 + k, 404, 8);
    px(ctx, STONE_LO, jx, sy + 2, 1, 3);
    if (hash(tx, ty * 2 + k, 405) < 0.5) px(ctx, pick(PETAL, hash(tx, ty, 406 + k)), x + 3 + rnd(tx, ty, 407 + k, 10), sy + 2, 2, 1);
  }
  // Turf at the sides where the flight meets the bank.
  if (c(-1, 0) !== 's') { px(ctx, TURF_LO, x, y, 1, T); for (let j = 0; j < T; j += 3) px(ctx, TURF, x, y + j, 2, 1); }
  if (c(1, 0) !== 's') { px(ctx, TURF_LO, x + T - 1, y, 1, T); for (let j = 1; j < T; j += 3) px(ctx, TURF, x + T - 2, y + j, 2, 1); }
}

const LOOK = {
  $: (ctx, x, y, tx, ty, room) => paddy(ctx, x, y, tx, ty, room, false),
  ';': (ctx, x, y, tx, ty, room) => paddy(ctx, x, y, tx, ty, room, true),
  '~': (ctx, x, y, tx, ty, room) => channel(ctx, x, y, tx, ty, room, false),
  y: (ctx, x, y, tx, ty, room) => channel(ctx, x, y, tx, ty, room, true),
  E: face,
  s: steps,
};

// `helpers.floorUnder(room, tx, ty)` says what ground a tile stands on (tileset.js).
export function installPaddyTiles(TILES, helpers) {
  const floor = (ctx, x, y, tx, ty, room) => {
    const under = helpers.floorUnder(room, tx, ty);
    if (under === 'E' || under === 's') return;
    TILES[under]?.draw(ctx, x, y, tx, ty, room);
  };
  for (const [char, look] of Object.entries(LOOK)) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => (isPaddyRoom(room) ? look(ctx, x, y, tx, ty, room, floor) : original(ctx, x, y, tx, ty, room));
  }
}

// The soft-edge pass (blossomTiles.js asks): the paddies, channels, faces and steps draw their own
// edges, so the brook's fringe is kept off the channels.
export const PADDY_KINDS = { '~': null, y: null, $: null, ';': null, E: null, s: null };

// --- After the tiles (blossomTiles.js paintBlossomExtras) ---

// The shadow a terrace face throws on the ground at its foot, soft and uneven.
export function paddyShade(ctx, room) {
  if (!isPaddyRoom(room)) return;
  ctx.fillStyle = 'rgba(40, 30, 50, 0.16)';
  for (let ty = 0; ty < room.height - 1; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      if (at(room, tx, ty) !== 'E' || at(room, tx, ty + 1) === 'E') continue;
      const below = at(room, tx, ty + 1);
      if (below === '_' || below === '#') continue;
      for (let i = 0; i < T; i++) {
        const X = tx * T + i;
        const h = 2 + Math.round(smooth(X, ty, 5, 501) * 3);
        ctx.fillRect(X, (ty + 1) * T, 1, h);
        if (h > 3) ctx.fillRect(X, (ty + 1) * T, 1, 2);
      }
    }
  }
}

// Ice in the corners of the paddies and channels where it's frosty (`field`: blossomTiles.js's frost,
// 0 to 1 a pixel), its edge ragged, cracks across it, and petals frozen into it.
const ICE = [228, 242, 250];
export function paddyIce(ctx, room, field) {
  if (!isPaddyRoom(room) || !field) return;
  const PW = room.width * T;
  const PH = room.height * T;
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  const iced = new Uint8Array(PW * PH);
  for (let ty = 0; ty < room.height; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      const ch = at(room, tx, ty);
      if (ch !== '$' && ch !== '~') continue;
      const open = ch === '$' ? basinOpen : chanOpen;
      const shape = ch === '$' ? basinShape(room, tx, ty) : null;
      const closed = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy]) => !open(at(room, tx + dx, ty + dy)));
      const [cl, cr, cu, cd] = closed;
      if (!cl && !cr && !cu && !cd) continue;
      for (let j = 0; j < T; j++) {
        for (let i = 0; i < T; i++) {
          const X = tx * T + i;
          const Y = ty * T + j;
          const v = field[Y * PW + X];
          if (v < 0.3) continue;
          // Only on the water: never over a bank or a kerb.
          if (shape ? shape(i, j).e < 0.5 : (cl && i < 3) || (cr && i > T - 4) || (cu && j < 3) || (cd && j > T - 4)) continue;
          // Distance to the nearest closed side, and to a corner where two closed sides meet.
          const dl = cl ? i : 99;
          const dr = cr ? T - 1 - i : 99;
          const du = cu ? j : 99;
          const dd = cd ? T - 1 - j : 99;
          const side = Math.min(dl, dr, du, dd);
          const corner = Math.min(
            cl && cu ? Math.hypot(dl, du) : 99, cr && cu ? Math.hypot(dr, du) : 99,
            cl && cd ? Math.hypot(dl, dd) : 99, cr && cd ? Math.hypot(dr, dd) : 99,
          );
          const wob = (smooth(X, Y, 4, 601) - 0.5) * 4;
          if (Math.min(corner - (5 + v * 9), side - (shape ? 5 : 3) - Math.max(0, v - 0.6) * 6) + wob > 0) continue;
          const k = Y * PW + X;
          const q = k * 4;
          const a = 0.6 + smooth(X, Y, 3, 602) * 0.3;
          d[q] = d[q] + (ICE[0] - d[q]) * a;
          d[q + 1] = d[q + 1] + (ICE[1] - d[q + 1]) * a;
          d[q + 2] = d[q + 2] + (ICE[2] - d[q + 2]) * a;
          iced[k] = 1;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  // The ice's edge catches the light; cracks; petals frozen in it.
  for (let Y = 1; Y < PH - 1; Y++) {
    for (let X = 1; X < PW - 1; X++) {
      const k = Y * PW + X;
      if (!iced[k]) continue;
      const edge = !iced[k - 1] || !iced[k + 1] || !iced[k - PW] || !iced[k + PW];
      if (edge) { if (n2(X, Y, 610) < 0.7) px(ctx, '#eef8fd', X, Y, 1, 1); continue; }
      if (n2(X, Y, 611) < 0.012) {
        // A crack: a few pixels on the slant.
        for (let s = 0; s < 4; s++) if (iced[k + s * (PW + 1)]) px(ctx, '#a8c8dc', X + s, Y + s, 1, 1);
      } else if (n2(X, Y, 612) < 0.02 && iced[k + 1] && iced[k + PW]) {
        // A petal frozen in: pale under the ice, a white glint on it.
        px(ctx, '#ecc4d6', X, Y, 2, 1);
        px(ctx, '#d8a2bc', X + 1, Y + 1, 1, 1);
        px(ctx, '#ffffff', X, Y, 1, 1);
      }
    }
  }
}
