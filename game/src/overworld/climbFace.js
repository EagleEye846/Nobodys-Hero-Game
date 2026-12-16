import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { sfx } from '../audio/music.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { drawSpeechBubble, narrationWords } from './narration.js';
import { textFile } from '../engine/textLoader.js';
// (draft, 13 Dec 2026) The window folk are the town's own (ch7MoatFolk.js).
import { C7F_MT_CAST, C7F_MT_PALETTE } from '../data/art/ch7MoatFolk.js';
import { drawHang } from './hookLines.js';
import { makeSprite, flipHorizontal } from '../engine/sprite.js';
import {
  MOAT_WALL_GULL_SPRITES, MOAT_WALL_GULL_PALETTE, MOAT_WALL_CRAB_SPRITES, MOAT_WALL_CRAB_PALETTE,
  MOAT_WALL_NET_GHOST_SPRITES, MOAT_WALL_NET_GHOST_PALETTE,
} from '../data/art/ch7MoatMonsters.js';
// (draft, 13 Dec 2026) The Sluice Heron, the net ghost's stand-in on the swing rings ('heron').
import { MOAT_WALL_HERON_SPRITES, MOAT_WALL_HERON_PALETTE } from '../data/art/ch7MoatHeron.js';

// (draft, 12 Dec 2026) The hazards are the Moat's own monsters, small (ch7MoatMonsters.js): made once, on first use.
let WALL_ART = null;
function wallArt() {
  if (WALL_ART) return WALL_ART;
  const frames = (set, palette) => Object.values(set).map((rows) => makeSprite(rows, palette));
  const gull = frames(MOAT_WALL_GULL_SPRITES, MOAT_WALL_GULL_PALETTE);
  WALL_ART = {
    gull,
    gullRight: gull.map(flipHorizontal),
    crab: frames(MOAT_WALL_CRAB_SPRITES, MOAT_WALL_CRAB_PALETTE),
    netGhost: frames(MOAT_WALL_NET_GHOST_SPRITES, MOAT_WALL_NET_GHOST_PALETTE),
    heron: frames(MOAT_WALL_HERON_SPRITES, MOAT_WALL_HERON_PALETTE),
  };
  return WALL_ART;
}
const drawCentred = (ctx, img, x, y) => ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));

// THE CLIMB FACE (draft, 11 Dec 2026; chapter 7 act two, the Moat): things on a swing-ring climb's wall
// (climbing.js) besides the rings. Rooms without these fields climb exactly as before.
//
// HAZARDS (`climbHazards`): things that move about the face. Swing or fling into one while you're on the rope
// and it knocks you off: a knock, a moment's tumble, and you fall back to where you started (no damage).
//
//   climbHazards: [
//     { kind: 'gull', path: [[4, 12], [11, 12], [11, 9]], speed: 34, loop: true },
//     { kind: 'gull', circle: { x: 8, y: 10, r: 2 }, speed: 40 },
//     { kind: 'crab', path: [[3, 15], [9, 15]], speed: 20, rest: 0.8 },
//     { kind: 'net', x: 6, y: 8, w: 2, h: 2, sway: 1, every: 3 },
//   ],
//
//   kind    'gull' (flaps along, its shadow on the wall half a second ahead of it: the tell), 'crab' (scuttles
//           sideways, stopping at each end), 'net' (an old net hung from two pegs, swaying) or 'netGhost' (below)
//   path    tiles it goes between, out and back (`loop: true`: round and back to the first); a gull or a crab
//   circle  { x, y, r } (tiles) instead of a path: round and round (a gull)
//   speed   pixels a second along its path (gull 34, crab 20)
//   rest    seconds it stops at each end of its path (crab 0.8, gull 0)
//   r       how near counts as a hit, in pixels (6)
//   x, y, w, h   a net: its top-left tile and its size in tiles; `sway` tiles it swings each way, over `every`
//           seconds (1 and 3)
//   phase   0 to 1, where along its round it starts (so two don't move in step)
//
//   { kind: 'netGhost', rings: [[6, 12], [9, 10]], period: 3 }
//           a tangle of net clinging ON a ring: that ring can't be caught while it's there. Every `period`
//           seconds it shivers (the last 0.6 s), lets go, drifts to its other ring (1 s, both free) and clings
//           again. Touching it knocks you off like any hazard.
//   { kind: 'heron', rings: [[6, 12], [9, 10]], period: 3 }
//           (draft, 13 Dec 2026) the same, but a Sluice Heron perched on the ring, bobbing; it flaps across.
//
// FACE LIFE (`climbLife`): the wall being lived in. None of it is in your way.
//
//   climbLife: [
//     { kind: 'shutters', x: 5, y: 11 },
//     { kind: 'leaner', x: 9, y: 7, text: 'mt_washer_shout', who: 'washer' },
//     { kind: 'washing', from: [3, 9], to: [8, 9], items: ['shirt', 'sheet', 'socks'] },
//   ],
//
//   shutters  a window in the wall (on that tile) whose shutters swing open as you climb past (`near`: tiles,
//             2.5) and close again once you've gone. `broom: { period: 3, side: 1 }`: instead, on a beat you
//             can read (rattle, open, broom, shut, every `period` seconds), somebody pokes a broom out to that
//             side (1 right, -1 left): it knocks you off like a hazard
//   leaner    the same, but someone leans out and says something in a small bubble (no text box): `text` is a
//             section of the room's `textFile`, or the words themselves. Once each time you lean out.
//             (13 Dec 2026: each line of the section is one pass, in turn; the words show in a bubble by the window,
//             one bubble at a time, clear of you where it can be.) `wave: true`: waves (kids always do).
//             The folk (ch7MoatFolk.js, head and shoulders on the sill; `who`): 'washer' (spotted seal, blue
//             headscarf), 'fisher' (gull, red watch cap), 'old' (old gull in a shawl), 'oilskin' (seal in a
//             sou'wester), 'porter' (seal, flat cap), 'kid' (gull chick), 'pup' (seal pup, cap). A broom window's
//             poker is `broom.who` (default 'washer').
//   thrower   (draft, 13 Dec 2026) a window whose somebody throws things at you, on a beat you can read every
//             `period` seconds (4.5): the shutters rattle (0.4 s, a clack), they open and somebody holds it up on the
//             sill to show you (0.6 s), raises it over their head and leans back (0.5 s: a shout, if `text`), and
//             throws; then shuts. What flies (`throws`): 'pot' (a flowerpot in bloom), 'fish' (a fish head), 'sock'
//             (a wet sock) or 'bucket' (a bucket of sea water: the water goes, the bucket stays). `side`: -1 left,
//             1 right, 0 straight down; `speed` px/s across (30), `lift` px/s up (40; water 12), `phase` 0 to 1, `r`
//             hit size in px (4; water 5). It falls past the wall and windows and lands on anything else (a roof, a
//             ledge, the street) below its window. If it touches you on the rope it knocks you off like any hazard (no damage).
//             `text`: as a leaner's, a line a throw, shouted as they wind up (only when you're near).
//               { kind: 'thrower', x: 6, y: 8, throws: 'pot', side: 1, period: 4.5, who: 'old', text: 'pot_gran' }
//   washing   a line between two iron pegs (tiles) with things pegged on it: 'shirt', 'sheet', 'socks', 'flag'
//
// LEDGES: build a long face in two halves with an open floor row between them (as the Sheer Face is): a fall
// only ever takes you back to where that half's climb began. Nothing more is needed for a rest ledge.
//
// EVENTS (`climbEvents`): something happens as you catch a ring.
//
//   climbEvents: [
//     { ring: [13, 2], narrate: 'sun_rising', at: { x: 17, y: 1 } },
//   ],
//
//   ring     the tile of a `swing_ring` or the clifftop's `grapple_ring`: it happens when you catch it (for the
//            clifftop ring, as you're hauled over the edge)
//   narrate  floating narration (narration.js): a section of the room's `textFile`, or the words themselves;
//            `at` / `screen` / `align` / `hold` as for narration. Once each time you're in the room, or with
//            `once: 'ever'` once in the whole game.

const KNOCK_R = 6;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const centre = ([x, y]) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T });

function pathOf(h) {
  const pts = h.path.map(centre);
  if (h.loop) pts.push(pts[0]);
  let len = 0;
  const legs = pts.map((p, i) => {
    if (i) len += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
    return { ...p, d: len };
  });
  return { legs, len };
}

function along(path, d) {
  const legs = path.legs;
  for (let i = 1; i < legs.length; i++) {
    if (legs[i].d >= d) {
      const a = legs[i - 1];
      const b = legs[i];
      const k = b.d > a.d ? (d - a.d) / (b.d - a.d) : 1;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dx: b.x - a.x };
    }
  }
  const last = legs[legs.length - 1];
  return { x: last.x, y: last.y, dx: 0 };
}

class Hazard {
  constructor(spec) {
    this.spec = spec;
    this.kind = spec.kind ?? 'gull';
    this.r = spec.r ?? KNOCK_R;
    this.x = 0;
    this.y = 0;
    this.dir = 1;
    this.t = (spec.phase ?? 0) * 10;
    if (spec.path?.length >= 2) {
      this.path = pathOf(spec);
      this.speed = spec.speed ?? (this.kind === 'crab' ? 20 : 34);
      this.rest = spec.rest ?? (this.kind === 'crab' ? 0.8 : 0);
      // Out and back (or round): how long one whole trip takes.
      const leg = this.path.len / this.speed;
      this.cycle = spec.loop ? leg + this.rest : 2 * (leg + this.rest);
      this.t = (spec.phase ?? 0) * this.cycle;
    }
    this.update(0);
  }

  update(dt) {
    const s = this.spec;
    this.t += dt;
    if (this.kind === 'netGhost' || this.kind === 'heron') {
      const [a, b] = (s.rings ?? []).map(([x, y]) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T, tx: x, ty: y }));
      if (!a || !b) return;
      const hold = s.period ?? 3;
      const round = 2 * (hold + 1);
      const k = this.t % round;
      const leg = k < hold + 1 ? 0 : 1;
      const at = k - leg * (hold + 1);
      const from = leg ? b : a;
      const to = leg ? a : b;
      if (at < hold) {
        this.x = from.x;
        this.y = from.y;
        this.on = from;
        this.shiver = at > hold - 0.6;
      } else {
        const m = at - hold;
        const e = m < 0.5 ? 2 * m * m : 1 - 2 * (1 - m) * (1 - m);
        this.x = from.x + (to.x - from.x) * e;
        this.y = from.y + (to.y - from.y) * e - Math.sin(Math.PI * m) * 6;
        this.on = null;
        this.shiver = false;
      }
      return;
    }
    if (this.kind === 'net') {
      const swing = Math.sin((this.t / (s.every ?? 3)) * Math.PI * 2);
      this.swing = swing * (s.sway ?? 1) * T;
      this.box = { x: s.x * T + this.swing * 0.6, y: s.y * T + 2, w: (s.w ?? 2) * T, h: (s.h ?? 2) * T - 2 };
      return;
    }
    if (s.circle) {
      const r = (s.circle.r ?? 2) * T;
      const a = (this.t * (s.speed ?? 34)) / r + (s.phase ?? 0) * Math.PI * 2;
      const c = centre([s.circle.x, s.circle.y]);
      this.x = c.x + Math.cos(a) * r;
      this.y = c.y + Math.sin(a) * r * 0.7;
      this.dir = -Math.sin(a) >= 0 ? 1 : -1;
      this.moving = true;
      return;
    }
    if (!this.path) return;
    const leg = this.path.len / this.speed;
    let k = this.t % this.cycle;
    let d;
    let back = false;
    if (s.loop) d = Math.min(this.path.len, k * this.speed);
    else {
      if (k >= leg + this.rest) { back = true; k -= leg + this.rest; }
      d = Math.min(this.path.len, k * this.speed);
      if (back) d = this.path.len - d;
    }
    this.moving = k < leg;
    const at = along(this.path, d);
    this.x = at.x;
    this.y = at.y;
    if (this.moving && Math.abs(at.dx) > 0.5) this.dir = Math.sign(at.dx) * (back ? -1 : 1);
  }

  // Where it'll be `ahead` seconds from now (a gull's shadow leads it: the tell).
  ahead(seconds) {
    const t = this.t;
    this.update(seconds);
    const at = { x: this.x, y: this.y };
    this.t = t;
    this.update(0);
    return at;
  }

  // Whether this knocks someone hanging with their feet at (x, y).
  hits(x, y) {
    if (this.kind === 'net') {
      const b = this.box;
      return x + 4 > b.x && x - 4 < b.x + b.w && y > b.y && y - 16 < b.y + b.h;
    }
    // The body: from the feet up to the hands.
    const cy = Math.max(y - 16, Math.min(y - 2, this.y));
    const cx = Math.max(x - 4, Math.min(x + 4, this.x));
    return Math.hypot(this.x - cx, this.y - cy) < this.r;
  }

  draw(ctx, cam, time) {
    if (this.kind === 'net') return drawNet(ctx, cam, this.spec, this.swing, time);
    const x = Math.round(this.x - cam.x);
    const y = Math.round(this.y - cam.y);
    if (x < -16 || y < -16 || x > ctx.canvas.width || y > ctx.canvas.height) return;
    if (this.kind === 'crab') drawCrab(ctx, x, y, this.dir, this.moving ? this.t : 0);
    else if (this.kind === 'heron') drawHeron(ctx, x + (this.shiver ? (Math.floor(time * 30) % 2 ? 1 : -1) : 0), y, time, !this.on);
    else if (this.kind === 'netGhost') drawNetGhost(ctx, x + (this.shiver ? (Math.floor(time * 30) % 2 ? 1 : -1) : 0), y, time, !this.on);
    else {
      // Its shadow on the wall, half a second ahead of it.
      const s = this.ahead(0.5);
      ctx.fillStyle = 'rgba(20, 30, 46, 0.28)';
      ctx.fillRect(Math.round(s.x - cam.x) - 5, Math.round(s.y - cam.y) + 7, 11, 2);
      ctx.fillRect(Math.round(s.x - cam.x) - 2, Math.round(s.y - cam.y) + 6, 5, 4);
      drawGull(ctx, x, y, this.dir, this.t);
    }
  }
}

// A gull bandit, side on, wings beating (its mask on), facing the way it's going.
function drawGull(ctx, x, y, dir, t) {
  const art = wallArt();
  const frame = Math.floor(t / 0.14) % 2;
  // Shadow on the wall.
  ctx.fillStyle = 'rgba(20, 30, 40, 0.18)';
  ctx.fillRect(x - 4, y + 6, 9, 2);
  drawCentred(ctx, (dir > 0 ? art.gullRight : art.gull)[frame], x, y);
}

// A tangled net ghost: a hooded tangle of net with glass-float eyes, swaying; fainter while it drifts.
function drawNetGhost(ctx, x, y, t, drifting) {
  const art = wallArt();
  const wob = Math.round(Math.sin(t * 4) * 1);
  ctx.save();
  if (drifting) ctx.globalAlpha = 0.75;
  drawCentred(ctx, art.netGhost[Math.floor(t / 0.4) % 2], x, y + wob);
  ctx.restore();
}

// (draft, 13 Dec 2026) A Sluice Heron perched on a ring, head bobbing; wings out while it flaps across.
function drawHeron(ctx, x, y, t, flying) {
  const art = wallArt();
  drawCentred(ctx, flying ? art.heron[2] : art.heron[Math.floor(t / 0.5) % 2], x, y - 2);
}

// A barnacle crab, from the front: claws up, legs going as it scuttles.
function drawCrab(ctx, x, y, dir, t) {
  const art = wallArt();
  ctx.fillStyle = 'rgba(20, 30, 40, 0.2)';
  ctx.fillRect(x - 6, y + 4, 13, 2);
  drawCentred(ctx, art.crab[t ? Math.floor(t / 0.09) % 2 : 0], x, y - 1);
}

// An old net hung from two pegs, sagging and swaying, with a float or two caught in it.
function drawNet(ctx, cam, s, swing, t) {
  const x0 = s.x * T - cam.x;
  const y0 = s.y * T - cam.y;
  const w = (s.w ?? 2) * T;
  const h = (s.h ?? 2) * T;
  if (x0 > W + 20 || x0 + w < -20) return;
  // The pegs it hangs from.
  for (const px of [x0 + 1, x0 + w - 3]) {
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(Math.round(px) - 1, Math.round(y0) - 1, 4, 4);
    ctx.fillStyle = '#8a8a96';
    ctx.fillRect(Math.round(px), Math.round(y0), 2, 2);
  }
  // The mesh: each row swings further the lower it hangs.
  const cols = Math.max(3, Math.round(w / 5));
  const rows = Math.max(3, Math.round(h / 5));
  const node = (i, j) => {
    const k = j / rows;
    const sag = Math.sin((i / cols) * Math.PI) * 3 * (1 - k * 0.5);
    return { x: x0 + 2 + (i / cols) * (w - 4) + swing * k, y: y0 + 1 + k * (h - 2) + sag };
  };
  ctx.fillStyle = 'rgba(30, 22, 14, 0.55)';
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const p = node(i, j);
      if (i < cols) {
        const q = node(i + 1, j);
        for (let k = 0; k <= 4; k++) ctx.fillRect(Math.round(p.x + (q.x - p.x) * k / 4), Math.round(p.y + (q.y - p.y) * k / 4), 1, 1);
      }
      if (j < rows) {
        const q = node(i, j + 1);
        for (let k = 0; k <= 4; k++) ctx.fillRect(Math.round(p.x + (q.x - p.x) * k / 4), Math.round(p.y + (q.y - p.y) * k / 4), 1, 1);
      }
    }
  }
  ctx.fillStyle = '#c8b48a';
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const p = node(i, j); ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
  // Two cork floats tangled in it, and weed trailing off the bottom.
  for (const [i, j, col] of [[1, 1, '#d9553f'], [cols - 1, rows - 1, '#f2c94c']]) {
    const p = node(i, j);
    ctx.fillStyle = '#2a1c12';
    ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 1, 4, 3);
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2);
  }
  ctx.fillStyle = '#3a5a3a';
  for (let i = 1; i < cols; i += 2) {
    const p = node(i, rows);
    ctx.fillRect(Math.round(p.x + Math.sin(t * 2 + i)), Math.round(p.y) + 1, 1, 3);
  }
}

// --- The lived-in wall ---
// (draft, 13 Dec 2026) The window folk are the Moat's own townsfolk (ch7MoatFolk.js), seen head and shoulders in
// the window, leaning out on the sill. `who` picks one; their arms are drawn here in their sleeve colours (edge,
// base, lit) with their own hands (a seal's flipper, a gull's white wing-tip). `top`: the sprite's shoulder row.
const WINDOW_FOLK = {
  washer: { cast: 'mt_townswoman', top: 12, sleeve: ['#3e4652', '#5a6470', '#76808c'], hand: '#a8a49a' },
  fisher: { cast: 'mt_fisher_b', top: 12, sleeve: ['#1e2a40', '#2e3e5a', '#46587a'], hand: '#f4f2ee' },
  old: { cast: 'mt_net_mender', top: 12, sleeve: ['#56422a', '#7a6040', '#9a7e58'], hand: '#f4f2ee' },
  oilskin: { cast: 'mt_fisher', top: 12, sleeve: ['#b8901c', '#e8c03a', '#f6da6a'], hand: '#7a6a5e' },
  porter: { cast: 'mt_porter', top: 12, sleeve: ['#28506e', '#3a6a8e', '#5a8cae'], hand: '#7e868e' },
  kid: { cast: 'mt_kid', top: 9, sleeve: ['#28506e', '#3a6a8e', '#5a8cae'], hand: '#9a8e80' },
  pup: { cast: 'mt_kid_b', top: 9, sleeve: ['#902a24', '#c8443a', '#e2645a'], hand: '#a8a49a' },
};
const INK = '#1a1220';
let FOLK_FRAMES = null;
function folkFrames(who) {
  FOLK_FRAMES ??= {};
  const f = WINDOW_FOLK[who] ?? WINDOW_FOLK.washer;
  if (!FOLK_FRAMES[f.cast]) {
    const c = C7F_MT_CAST.find((m) => m.id === f.cast);
    FOLK_FRAMES[f.cast] = { open: makeSprite(c.idle.a, C7F_MT_PALETTE), blink: makeSprite(c.idle.b, C7F_MT_PALETTE) };
  }
  return { ...f, ...FOLK_FRAMES[f.cast] };
}

// Things thrown from the windows (and held up first), small pixel pictures. Each is drawn upright; in the air it
// tumbles (a quarter turn at a time). Water from a bucket is drawn as it flies (drawWater).
const THROWN_PALETTE = {
  k: INK, w: '#ffffff', n: '#221820',
  R: '#e08a52', r: '#c0663a', d: '#8a4428', s: '#5a3a22', p: '#f9c0d2', q: '#e9879f', y: '#f2d64a', g: '#5aa04a', G: '#3a7a3a',
  S: '#d8e2ea', T: '#a8b8c6', U: '#7a8a9a', X: '#c8443a', b: '#ece6d6',
  O: '#f4f2ee', o: '#c8c6be', E: '#c8443a', e: '#902a24',
  W: '#9a7a4a', V: '#6a5030', B: '#8ac8e8', A: '#d8f0fa',
};
const THROWN_ROWS = {
  // A flowerpot of spring: a pink bloom and two leaves over terracotta.
  pot: [
    '...kkk....',
    '..kpqpk...',
    '.kpqyqpk..',
    '..kpqpkk..',
    '...kgkgGk.',
    '..kkgGkk..',
    '.kRRRRRRk.',
    '.kddsssdk.',
    '..kRrrrk..',
    '..kRrrdk..',
    '...kkkk...',
  ],
  // A fish head, eye and all, its backbone trailing.
  fish: [
    '..kkkkk.....',
    '.kSSSSTk....',
    'kSSwnSXkbkbk',
    'kSSSSSXkbbbb',
    '.kTTTUXkbkbk',
    '..kkkkk.....',
  ],
  // A wet striped sock.
  sock: [
    '.kkkk...',
    '.kOOk...',
    '.kEEk...',
    '.kOOk...',
    '.kEEk...',
    '.kOOkk..',
    '.kEEEEk.',
    '.kOOOOOk',
    '..kkkkk.',
  ],
  // A wooden bucket of sea water (it stays in the hands: the water goes).
  bucket: [
    '.k.....k.',
    'kkkkkkkkk',
    'kABBBBBAk',
    'kWWVWWVWk',
    '.kWVWWVk.',
    '.kWVWWVk.',
    '..kkkkk..',
  ],
};
const rotate = (rows) => [...rows[0]].map((_, x) => rows.map((row) => row[x]).reverse().join(''));
let THROWN_ART = null;
function thrownArt(kind) {
  THROWN_ART ??= {};
  if (!THROWN_ART[kind]) {
    const turns = [THROWN_ROWS[kind] ?? THROWN_ROWS.pot];
    for (let i = 1; i < 4; i++) turns.push(rotate(turns[i - 1]));
    THROWN_ART[kind] = turns.map((rows) => makeSprite(rows, THROWN_PALETTE));
  }
  return THROWN_ART[kind];
}

// A gout of sea water in the air: a curling splash with a foam crest, stretched as it falls, drops flying off it.
const WATER_ROWS = [
  [
    '....uu.....',
    '...uAAu.u..',
    '..uABBAuAu.',
    '.uABBBBAu..',
    'uABBCBBBAu.',
    'uBBBCBBBBu.',
    '.uBBBCBBu..',
    '..uBBBBu...',
    '...uuuu....',
  ],
  [
    '.....uu....',
    '..u.uAAu...',
    '.uAuABBAu..',
    '..uABBBBAu.',
    '.uABBBCBBAu',
    '.uBBBBCBBBu',
    '..uBBCBBBu.',
    '...uBBBBu..',
    '....uuuu...',
  ],
];
const WATER_PALETTE = { u: '#1e4a6e', A: '#f2faff', B: '#7ac0e8', C: '#3a88c0' };
let WATER_ART = null;
function drawWater(ctx, x, y, vy, t) {
  WATER_ART ??= WATER_ROWS.map((rows) => makeSprite(rows, WATER_PALETTE));
  const img = WATER_ART[Math.floor(t / 0.1) % 2];
  const stretch = Math.round(Math.min(5, Math.max(0, vy / 50)));
  ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2 - stretch), img.width, img.height + stretch);
  ctx.fillStyle = '#7ac0e8';
  for (let i = 0; i < 4; i++) {
    const a = t * 9 + i * 1.7;
    ctx.fillRect(Math.round(x + Math.sin(a) * 7), Math.round(y - img.height / 2 - stretch - 2 - ((t * 30 + i * 5) % 7)), 1, 2);
  }
}

// The window: a deep stone recess, the lamplit room behind with a curtain either side, the sill, maybe somebody
// (arms behind them, then them, then the sill, then arms and things in front), the shutters folded back.
// `pose`: { who, lean (0 back in the room, 1 out on the sill), blink, bob, arms: 'sill' | 'wave' | 'hold' | 'up' |
// 'throw' | 'broom' | 'broomReady', side, item }.
function drawWindow(ctx, x, y, open, pose, t) {
  // The stone surround and its lintel.
  ctx.fillStyle = '#6e6a66';
  ctx.fillRect(x - 1, y, 18, 13);
  ctx.fillStyle = '#c8c2b6';
  ctx.fillRect(x - 2, y - 1, 20, 2);
  ctx.fillStyle = '#9a948a';
  ctx.fillRect(x - 2, y + 1, 20, 1);
  // The room: dim, warm, darker up under the lintel; curtains drawn back.
  ctx.fillStyle = '#2a2230';
  ctx.fillRect(x, y + 2, 16, 10);
  ctx.fillStyle = '#3e3244';
  ctx.fillRect(x + 1, y + 4, 14, 8);
  ctx.fillStyle = '#4c3e4c';
  ctx.fillRect(x + 3, y + 7, 10, 5);
  ctx.fillStyle = '#7a4a4a';
  ctx.fillRect(x + 1, y + 2, 2, 9);
  ctx.fillRect(x + 13, y + 2, 2, 9);
  ctx.fillStyle = '#9a5e58';
  ctx.fillRect(x + 1, y + 2, 1, 8);
  ctx.fillRect(x + 14, y + 2, 1, 8);
  const lean = pose ? clamp01(pose.lean) : 0;
  let f = null;
  if (pose && open > 0.5) {
    f = folkFrames(pose.who);
    const sy = Math.round(y + 9 - f.top + (1 - lean) * 3 + (pose.bob ?? 0));
    const clipTop = Math.round(y + 2 - 4 * lean);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 1, clipTop, 14, y + 12 - clipTop);
    ctx.clip();
    drawPoseArms(ctx, x, y, f, pose, t, lean, 'behind');
    ctx.drawImage(pose.blink ? f.blink : f.open, x, sy);
    // Back in the room they're in its shadow.
    if (lean < 1) {
      ctx.fillStyle = `rgba(22, 16, 26, ${(0.6 * (1 - lean)).toFixed(3)})`;
      ctx.fillRect(x + 1, clipTop, 14, y + 12 - clipTop);
    }
    ctx.restore();
  }
  // The sill: a lit top, a lip, its shadow on the wall.
  ctx.fillStyle = INK;
  ctx.fillRect(x - 2, y + 12, 20, 3);
  ctx.fillStyle = '#e4e0d6';
  ctx.fillRect(x - 1, y + 12, 18, 1);
  ctx.fillStyle = '#b8b2a6';
  ctx.fillRect(x - 1, y + 13, 18, 1);
  ctx.fillStyle = 'rgba(20, 24, 34, 0.22)';
  ctx.fillRect(x - 1, y + 15, 18, 1);
  // The shutters: two blue leaves on hinges at the frame, swinging back flat against the wall beside it.
  const k = clamp01(open);
  const leafW = Math.round(6 * Math.abs(Math.cos(Math.PI * k)));
  if (leafW > 0) {
    for (const s of [-1, 1]) {
      const hinge = s < 0 ? x + 1 : x + 15;
      const inward = k < 0.5;
      const lx = s < 0 ? (inward ? hinge : hinge - leafW - 1) : (inward ? hinge - leafW : hinge + 1);
      ctx.fillStyle = '#16243a';
      ctx.fillRect(lx - 1, y + 1, leafW + 2, 12);
      ctx.fillStyle = '#3d7fb8';
      ctx.fillRect(lx, y + 2, leafW, 10);
      ctx.fillStyle = '#6aa8d8';
      for (let i = 0; i < 10; i += 2) ctx.fillRect(lx, y + 2 + i, leafW, 1);
      ctx.fillStyle = '#2a5a8a';
      if (leafW > 2) ctx.fillRect(s < 0 ? lx + leafW - 1 : lx, y + 2, 1, 10);
    }
  }
  // Arms on the sill and things in the hands come out over the shutters.
  if (f && lean > 0.4) drawPoseArms(ctx, x, y, f, pose, t, lean, 'front');
}

// A short limb in pixels: an outlined sleeve along a run of points (each a rect `w` x `h`), the hand at the end.
function limb(ctx, f, pts, hand = true) {
  ctx.fillStyle = INK;
  for (const [px, py] of pts) ctx.fillRect(px - 1, py - 1, 4, 4);
  for (const [px, py] of pts) { ctx.fillStyle = f.sleeve[1]; ctx.fillRect(px, py, 2, 2); ctx.fillStyle = f.sleeve[2]; ctx.fillRect(px, py, 2, 1); }
  if (!hand) return;
  const [hx, hy] = pts[pts.length - 1];
  ctx.fillStyle = f.hand;
  ctx.fillRect(hx, hy, 2, 2);
  ctx.fillStyle = f.sleeve[0];
  ctx.fillRect(hx, hy + 1, 2, 1);
  ctx.fillStyle = f.hand;
  ctx.fillRect(hx, hy + 1, 1, 1);
}
const run = (x0, y0, x1, y1) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  return Array.from({ length: n + 1 }, (_, i) => [Math.round(x0 + ((x1 - x0) * i) / (n || 1)), Math.round(y0 + ((y1 - y0) * i) / (n || 1))]);
};

// Arms and whatever's in the hands, by pose: `layer` 'behind' (raised arms, drawn behind the head) or 'front'
// (on the sill, things held, thrown after). The shoulders sit just above the sill either side of the head.
function drawPoseArms(ctx, x, y, f, pose, t, lean, layer) {
  const side = pose.side || 1;
  const item = pose.item ? thrownArt(pose.item)[0] : null;
  const arms = pose.arms ?? 'sill';
  if (layer === 'behind') {
    if (arms === 'up') {
      // Both arms straight up past the head, holding it overhead.
      limb(ctx, f, run(x + 3, y + 10, x + 3, y + 1), false);
      limb(ctx, f, run(x + 11, y + 10, x + 11, y + 1), false);
    }
    return;
  }
  switch (arms) {
    case 'up': {
      if (!item) break;
      const ix = Math.round(x + 8 - item.width / 2);
      const iy = Math.round(y + 1 - item.height + (pose.item === 'pot' ? 1 : 2));
      ctx.drawImage(item, ix, iy);
      // The hands on its corners.
      for (const hx of [x + 3, x + 11]) { ctx.fillStyle = INK; ctx.fillRect(hx - 1, y - 1, 4, 4); ctx.fillStyle = f.hand; ctx.fillRect(hx, y, 2, 2); }
      break;
    }
    case 'wave': {
      limb(ctx, f, run(x + 2, y + 10, x + 5, y + 10));
      const wag = Math.round(Math.sin(t * 14) * 1.2);
      limb(ctx, f, [...run(x + 13, y + 10, x + 15, y + 7), ...run(x + 15, y + 6, x + 16 + wag, y + 2)]);
      break;
    }
    case 'hold': {
      // Shown off on the sill beside them, a hand on it; the other arm on the sill.
      if (item) {
        // Held out at the side of the window (clear of the face), resting on the sill's end.
        const ix = Math.round(x + 8 + side * 10 - item.width / 2);
        ctx.drawImage(item, ix, y + 13 - item.height);
        limb(ctx, f, run(x + 8 - side * 6, y + 10, x + 8 - side * 2, y + 10));
        limb(ctx, f, run(x + 8 + side * 3, y + 10, x + 8 + side * 6, y + 9));
      }
      break;
    }
    case 'throw': {
      if (pose.side === 0) {
        // Let go straight down: both hands out over the sill, open.
        limb(ctx, f, run(x + 4, y + 10, x + 5, y + 13));
        limb(ctx, f, run(x + 12, y + 10, x + 11, y + 13));
        break;
      }
      // Arms flung out after it, over the sill (a bucket stays in the hands, tipped over).
      const hx = x + 8 + side * 9;
      limb(ctx, f, run(x + 8 + side * 1, y + 9, hx - side, y + 6));
      limb(ctx, f, run(x + 8 - side * 3, y + 10, hx - side * 2, y + 8));
      if (pose.item === 'bucket') {
        const tipped = thrownArt('bucket')[side > 0 ? 1 : 3];
        ctx.drawImage(tipped, Math.round(hx + side * 2 - tipped.width / 2), y + 2);
      }
      break;
    }
    case 'broomReady':
    case 'broom': {
      // Both hands on the handle, low across the sill; ready, the head's just at the window's edge.
      if (arms === 'broomReady') drawBroomAt(ctx, side > 0 ? x + 2 : x + 14, x + 8 + side * 9, y + 10, side);
      limb(ctx, f, run(x + 3, y + 10, x + 5, y + 10));
      limb(ctx, f, run(x + 13, y + 10, x + 11, y + 10));
      break;
    }
    default: {
      // Forearms folded on the sill.
      limb(ctx, f, run(x + 2, y + 10, x + 6, y + 10));
      limb(ctx, f, run(x + 14, y + 10, x + 9, y + 10));
    }
  }
}

// (draft, 13 Dec 2026) Throwers: what's thrown, how it flies (px/s across and up, gravity), and how near is a hit.
const THROW_GRAVITY = 260;
const THROWN_R = { pot: 4, fish: 4, sock: 4, bucket: 5 };
// Tiles a thrown thing falls past (the wall and its windows); anything else (a roof, a ledge, the street) it lands on.
const FACE_TILES = new Set(['5', '6', '8', 'W', 'V']);
const ALL_LINES = (roomData, text) => {
  // Every line of a section, in order (a line a pass, a line a throw), or the words themselves.
  if (roomData?.textFile) {
    try {
      const entries = textFile(roomData.textFile)[text];
      if (entries?.length) return entries.flatMap((e) => String(e).split('\n')).filter((l) => l.trim());
    } catch { /* not loaded */ }
  }
  return text ? [String(text)] : [];
};

export class ClimbFace {
  constructor(scene) {
    this.scene = scene;
    const data = scene.roomData;
    this.hazards = (data.climbHazards ?? []).map((h) => new Hazard(h));
    this.windows = (data.climbLife ?? []).filter((l) => ['shutters', 'leaner', 'thrower'].includes(l.kind)).map((l) => ({ spec: l, open: 0, away: 99, said: false, lean: 0, turn: 0 }));
    this.washing = (data.climbLife ?? []).filter((l) => l.kind === 'washing');
    this.events = data.climbEvents ?? [];
    this.done = new Set();
    this.bubbles = [];
    this.queue = [];
    this.thrown = [];
    this.splats = [];
    this.time = 0;
    // The wall's life is part of the wall: drawn before anyone on it.
    this.things = [{ sortY: -1e9, draw: (ctx, cam) => this.drawWall(ctx, cam) }];
    scene.room.climbFace = this;
  }

  // (draft, 13 Dec 2026) Somebody at a window says something: one bubble at a time, the rest wait their turn (and
  // are let go if they've waited too long to still make sense).
  // A shout (`now`) is said straight away or not at all: it belongs to its moment.
  say(w, text, now = false) {
    if (!text || this.bubbles.some((b) => b.w === w) || this.queue.some((q) => q.w === w)) return false;
    if (now && (this.bubbles.length || this.queue.length)) return false;
    this.queue.push({ w, text, at: this.time });
    return true;
  }

  update(dt) {
    this.time += dt;
    for (const h of this.hazards) h.update(dt);
    const p = this.scene.player;
    const climbing = Boolean(this.scene.climb);
    for (const w of this.windows) {
      const s = w.spec;
      const cx = (s.x + 0.5) * T;
      const cy = (s.y + 0.5) * T;
      const near = Math.hypot(p.x - cx, p.y - 8 - cy) <= (s.near ?? 2.5) * T;
      const onScreen = Math.abs(cx - p.x) < 10 * T && Math.abs(cy - p.y) < 8 * T;
      w.away = near ? 0 : w.away + dt;
      w.blink = (this.time + s.x * 0.7 + s.y * 1.3) % 3.4 < 0.14;
      if (s.broom) {
        // On its own beat: rattle, open (the broom held ready), the broom out, shut.
        const period = s.broom.period ?? 3;
        const k = (this.time + (s.broom.phase ?? 0) * period) % period;
        const was = w.stage;
        w.stage = k < period - 1.6 ? 'shut' : k < period - 1.2 ? 'rattle' : k < period - 0.9 ? 'ready' : k < period - 0.2 ? 'broom' : 'open';
        w.open = w.stage === 'shut' || w.stage === 'rattle' ? 0 : 1;
        w.lean = w.stage === 'broom' ? 1 : w.stage === 'ready' ? 0.7 : 0.5;
        w.rattle = w.stage === 'rattle';
        if (onScreen && was !== w.stage && w.stage === 'rattle') sfx('clack');
        if (onScreen && was !== w.stage && w.stage === 'broom') sfx('whoosh');
        continue;
      }
      if (s.kind === 'thrower') {
        this.updateThrower(w, dt, onScreen);
        continue;
      }
      const want = near || w.away < (s.kind === 'leaner' ? 3 : 1.5);
      if (want && w.open === 0 && climbing) sfx('shutterOpen');
      if (!want && w.open === 1) sfx('shutterShut');
      w.open = clamp01(w.open + (want ? dt / 0.25 : -dt / 0.35));
      if (s.kind === 'leaner') {
        w.lean = clamp01(w.lean + ((want && w.open > 0.8) ? dt / 0.3 : -dt / 0.2));
        // (draft, 12 Dec 2026) Leant back in and out again: the next pass gets the next line of the section, staying
        // on the last ("Morning." "Morning again." "Still morning."). (13 Dec: each line of the section is a pass.)
        if (w.lean <= 0 && w.said) {
          w.said = false;
          w.turn += 1;
        }
        if (near && w.lean >= 1 && !w.said) {
          w.said = true;
          const lines = ALL_LINES(this.scene.roomData, s.text ?? '');
          this.say(w, lines[Math.min(w.turn, lines.length - 1)]);
        }
      }
    }
    this.updateThrown(dt);
    // The bubbles: the one up runs its time; then the next in line, if it hasn't waited too long.
    for (const b of this.bubbles) b.t += dt;
    this.bubbles = this.bubbles.filter((b) => b.t < b.life);
    // (A leaner who's gone back in, or a window that's shut, has nothing more to say.)
    this.queue = this.queue.filter((q) => this.time - q.at < 2.5 && q.w.lean > 0);
    for (const b of this.bubbles) if (b.w.open <= 0 && b.t < b.life - 0.3) b.t = b.life - 0.3; // shut: fade it out
    if (!this.bubbles.length && this.queue.length) {
      const q = this.queue.shift();
      this.bubbles.push({ w: q.w, text: q.text, t: 0, life: q.w.spec.seconds ?? Math.max(2.2, q.text.length * 0.065) });
    }
  }

  // (draft, 13 Dec 2026) A thrower's beat, every `period` seconds: the shutters rattle, they open and somebody
  // shows you what they've got, raises it (leaning back: a shout, if they have one), throws, and shuts.
  updateThrower(w, dt, onScreen) {
    const s = w.spec;
    const period = s.period ?? 4.5;
    const k = (this.time + (s.phase ?? 0) * period) % period;
    const was = w.stage;
    w.stage = k < period - 2.3 ? 'shut' : k < period - 1.9 ? 'rattle' : k < period - 1.3 ? 'show' : k < period - 0.8 ? 'windup' : k < period - 0.25 ? 'after' : 'closing';
    const showing = w.stage === 'show' || w.stage === 'windup' || w.stage === 'after';
    w.open = clamp01(w.open + (showing ? dt / 0.12 : -dt / 0.2));
    const want = w.stage === 'windup' ? 0.85 : showing ? 1 : 0;
    w.lean = want > w.lean ? Math.min(want, w.lean + dt / 0.2) : Math.max(want, w.lean - dt / 0.2);
    w.rattle = w.stage === 'rattle';
    if (was === w.stage || was === undefined) return;
    if (onScreen && w.stage === 'rattle') sfx('clack');
    if (onScreen && w.stage === 'show') sfx('shutterOpen');
    if (onScreen && w.stage === 'closing') sfx('shutterShut');
    if (w.stage === 'windup' && s.text && onScreen) {
      const lines = ALL_LINES(this.scene.roomData, s.text);
      const p = this.scene.player;
      if (Math.hypot(p.x - (s.x + 0.5) * T, p.y - (s.y + 0.5) * T) < 6 * T) {
        if (this.say(w, lines[Math.min(w.turn, lines.length - 1)], true)) w.turn += 1;
      }
    }
    if (w.stage === 'after') {
      const kind = s.throws ?? 'pot';
      const side = s.side ?? 0;
      const water = kind === 'bucket';
      const speed = s.speed ?? 30;
      this.thrown.push({
        kind, x: (s.x + 0.5) * T + side * (water ? 8 : 3), y: s.y * T - (water ? 1 : 4),
        vx: side * (water ? speed * 0.6 : speed), vy: -(s.lift ?? (water ? 12 : 40)), t: 0, spin: side || 1, r: s.r ?? THROWN_R[kind] ?? 4, row: s.y,
      });
      if (onScreen) sfx('whoosh');
    }
  }

  updateThrown(dt) {
    const data = this.scene.roomData;
    const rows = data.tiles;
    for (const o of this.thrown) {
      o.t += dt;
      o.vy += THROW_GRAVITY * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      const tx = Math.floor(o.x / T);
      const ty = Math.floor((o.y + 3) / T);
      const tile = rows[ty]?.[tx];
      if (tile === undefined || o.t > 4) o.done = true;
      else if (ty > o.row && o.vy > 0 && !FACE_TILES.has(tile)) this.land(o);
    }
    this.thrown = this.thrown.filter((o) => !o.done);
    for (const s of this.splats) s.t += dt;
    this.splats = this.splats.filter((s) => s.t < 0.6);
  }

  // It hits a roof, a ledge or the street (or somebody): smash, splash, flop.
  land(o) {
    o.done = true;
    this.splats.push({ kind: o.kind, x: o.x, y: o.y, t: 0 });
    const p = this.scene.player;
    if (Math.abs(o.x - p.x) < 12 * T && Math.abs(o.y - p.y) < 9 * T) sfx(o.kind === 'pot' ? 'chop' : 'splash');
  }

  // Whether something on the face knocks someone hanging with their feet at (x, y).
  hits(x, y) {
    const hazard = this.hazards.find((h) => h.hits(x, y));
    if (hazard) return hazard;
    for (const w of this.windows) {
      if (w.stage !== 'broom') continue;
      const b = broomBox(w.spec);
      if (x + 4 > b.x && x - 4 < b.x + b.w && y > b.y && y - 16 < b.y + b.h) return w;
    }
    // (draft, 13 Dec 2026) Something thrown from a window: it bursts on you as it knocks you off.
    for (const o of this.thrown) {
      const cy = Math.max(y - 16, Math.min(y - 2, o.y));
      const cx = Math.max(x - 4, Math.min(x + 4, o.x));
      if (Math.hypot(o.x - cx, o.y - cy) < o.r) {
        this.land(o);
        return o;
      }
    }
    return null;
  }

  // Whether a ring can't be caught just now (a net ghost clinging on it).
  blocked(ring) {
    const tx = Math.round(ring.x / T);
    const ty = Math.round(ring.y / T);
    return this.hazards.some((h) => h.on && h.on.tx === tx && h.on.ty === ty);
  }

  // A ring has just been caught (climbing.js): its events.
  reached(ring) {
    const tx = Math.round(ring.x / T);
    const ty = Math.round(ring.y / T);
    this.events.forEach((e, i) => {
      if (!e.ring || e.ring[0] !== tx || e.ring[1] !== ty) return;
      const key = e.id ?? `${this.scene.roomData.id}:climb:${i}`;
      if (e.once === 'ever') {
        WORLD_STATE.narrated ??= [];
        if (WORLD_STATE.narrated.includes(key)) return;
        WORLD_STATE.narrated.push(key);
      } else if (this.done.has(key)) return;
      this.done.add(key);
      if (e.narrate) this.scene.narration?.show({ ...e, text: narrationWords(this.scene.roomData, e.narrate) });
    });
  }

  // How the person at a window is standing just now (null: nobody there).
  poseOf(w) {
    const s = w.spec;
    if (s.broom) {
      if (w.stage === 'shut' || w.stage === 'rattle') return null;
      return { who: s.broom.who ?? s.who ?? 'washer', lean: w.lean, blink: w.blink, arms: w.stage === 'broom' ? 'broom' : 'broomReady', side: s.broom.side ?? 1 };
    }
    if (s.kind === 'leaner') {
      const bob = Math.round(Math.sin(this.time * 2.2 + s.x) * 0.6);
      return { who: s.who, lean: w.lean, blink: w.blink, bob, arms: s.wave || s.who === 'kid' || s.who === 'pup' ? 'wave' : 'sill' };
    }
    if (s.kind === 'thrower') {
      if (w.stage === 'shut' || w.stage === 'rattle') return null;
      const item = s.throws ?? 'pot';
      const arms = w.stage === 'show' ? 'hold' : w.stage === 'windup' ? 'up' : 'throw';
      return { who: s.who, lean: w.lean, blink: w.blink && w.stage === 'show', arms, item: item === 'bucket' || arms !== 'throw' ? item : null, side: s.side ?? 0 };
    }
    return null;
  }

  drawWall(ctx, cam) {
    for (const line of this.washing) drawWashing(ctx, cam, line, this.time);
    for (const w of this.windows) {
      const s = w.spec;
      const x = Math.round(s.x * T - cam.x);
      const y = Math.round(s.y * T - cam.y);
      if (x < -40 || y < -20 || x > ctx.canvas.width || y > ctx.canvas.height) continue;
      drawWindow(ctx, x + (w.rattle ? (Math.floor(this.time * 30) % 2) : 0), y, w.open, this.poseOf(w), this.time);
      if (w.stage === 'broom') drawBroom(ctx, cam, s);
    }
  }

  // The hazards, over the wall and whoever's on it; then anything thrown, and a knock's stars.
  drawOver(ctx) {
    const cam = this.scene.camera;
    for (const h of this.hazards) h.draw(ctx, cam, this.time);
    for (const o of this.thrown) {
      const x = Math.round(o.x - cam.x);
      const y = Math.round(o.y - cam.y);
      if (o.kind === 'bucket') drawWater(ctx, x, y, o.vy, o.t);
      else {
        const img = thrownArt(o.kind)[((Math.floor(o.t / 0.09) * o.spin) % 4 + 4) % 4];
        drawCentred(ctx, img, x, y);
      }
    }
    for (const s of this.splats) drawSplat(ctx, s, Math.round(s.x - cam.x), Math.round(s.y - cam.y));
    const knock = this.scene.climb?.state;
    if (knock?.name === 'knocked' || (knock?.name === 'fall' && knock.knocked)) {
      const p = this.scene.player;
      for (let i = 0; i < 3; i++) {
        const a = this.time * 9 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = i % 2 ? '#ffe14d' : '#ffffff';
        ctx.fillRect(Math.round(p.x + Math.cos(a) * 7 - cam.x), Math.round(p.y - 20 + Math.sin(a) * 2.5 - cam.y), 2, 2);
      }
    }
  }

  // (draft, 13 Dec 2026) The windows' words, drawn over the lighting with the other words (overworldScene.js): a
  // bubble beside its window, clear of you where it can be.
  drawWords(ctx) {
    const cam = this.scene.camera;
    const p = this.scene.player;
    const me = { x: p.x - 8 - cam.x, y: p.y - 26 - cam.y, w: 16, h: 28 };
    for (const b of this.bubbles) {
      const s = b.w.spec;
      const anchor = { x: s.x * T - cam.x - 1, y: s.y * T - cam.y - 2, w: 18, h: 16 };
      // A thrower's shout goes beside the window, on the side away from the throw: never over what's raised to throw.
      const side = s.side ?? 0;
      const sides = s.kind !== 'thrower' ? undefined : side > 0 ? ['left', 'right', 'down'] : side < 0 ? ['right', 'left', 'down'] : ['left', 'right', 'down'];
      drawSpeechBubble(ctx, b.text, anchor, { pop: clamp01(b.t / 0.12), alpha: clamp01((b.life - b.t) / 0.3), avoid: [me], maxWidth: 200, sides });
    }
  }
}

// A thing landing: a pot in shards and soil (and its flower), water splashing, a fish head or a sock in a puddle.
function drawSplat(ctx, s, x, y) {
  const k = s.t / 0.6;
  ctx.save();
  ctx.globalAlpha = clamp01(1.4 - k * 1.4);
  if (s.kind === 'pot') {
    const bits = [[-1, -1, '#c0663a'], [1, -1.3, '#e08a52'], [-1.4, -0.6, '#8a4428'], [1.3, -0.5, '#c0663a'], [0, -1.6, '#f9c0d2'], [0.4, -1.2, '#5aa04a']];
    for (const [vx, vy, col] of bits) {
      ctx.fillStyle = col;
      const t = s.t;
      ctx.fillRect(Math.round(x + vx * 18 * t), Math.round(y + vy * 30 * t + 70 * t * t), 2, 2);
    }
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(x - 3, y + 1, 7, 2);
  } else {
    ctx.fillStyle = '#5aa8d8';
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + (i / 5) * Math.PI;
      ctx.fillRect(Math.round(x + Math.cos(a) * 9 * k), Math.round(y + Math.sin(a) * 6 * k + 12 * k * k), 1, 2);
    }
    ctx.fillStyle = 'rgba(90, 168, 216, 0.6)';
    ctx.fillRect(x - 4 - Math.round(k * 2), y + 2, 9 + Math.round(k * 4), 2);
    if (s.kind !== 'bucket') drawCentred(ctx, thrownArt(s.kind)[1], x, y);
  }
  ctx.restore();
}

// Where a window's broom reaches, poked out to its side.
function broomBox(s) {
  const side = s.broom?.side ?? 1;
  const reach = (s.broom?.reach ?? 1.2) * T;
  const x = side > 0 ? (s.x + 1) * T - 2 : s.x * T + 2 - reach;
  return { x, y: s.y * T + 6, w: reach, h: 9 }; // (13 Dec 2026: 2 px lower, matching the redrawn broom)
}

// (draft, 13 Dec 2026) The broom, thrust out along the wall from the hands at the window: the handle low across
// the sill (under the face), a red binding, the bristles splayed in a fan.
function drawBroom(ctx, cam, s) {
  const b = broomBox(s);
  const side = s.broom?.side ?? 1;
  const wx = Math.round(s.x * T - cam.x);
  const head = Math.round((side > 0 ? b.x + b.w - 7 : b.x + 7) - cam.x);
  drawBroomAt(ctx, side > 0 ? wx + 3 : wx + 13, head, Math.round(s.y * T - cam.y) + 10, side);
}
// A broom from a handle end `from` to its binding at `head` (screen x), its handle at height `hy`, bristles out to `side`.
function drawBroomAt(ctx, from, head, hy, side) {
  const lo = Math.min(from, head);
  const len = Math.abs(head - from);
  ctx.fillStyle = INK;
  ctx.fillRect(lo, hy - 1, len, 4);
  ctx.fillStyle = '#9c7a52';
  ctx.fillRect(lo, hy, len, 2);
  ctx.fillStyle = '#c8a070';
  ctx.fillRect(lo, hy, len, 1);
  ctx.fillStyle = INK;
  ctx.fillRect(head - 2, hy - 2, 4, 6);
  ctx.fillStyle = '#c8443a';
  ctx.fillRect(head - 1, hy - 1, 2, 4);
  for (let i = 1; i <= 6; i++) {
    const cx = head + side * (i + 1);
    const half = 2 + Math.floor(i / 2);
    ctx.fillStyle = INK;
    ctx.fillRect(cx, hy + 1 - half - 1, 1, half * 2 + 2);
    ctx.fillStyle = i === 6 ? '#b89040' : '#e0c070';
    ctx.fillRect(cx, hy + 1 - half, 1, half * 2);
    ctx.fillStyle = '#b89040';
    if (i > 1) for (let j = -half + 1; j < half; j += 2) ctx.fillRect(cx, hy + 1 + j, 1, 1);
    ctx.fillStyle = '#f0d890';
    ctx.fillRect(cx, hy + 1 - half, 1, 1);
  }
}

// A washing line on the wall: two iron pegs, a sagging rope, things pegged on it, lifting in the breeze.
function drawWashing(ctx, cam, line, t) {
  const a = { x: (line.from[0] + 0.5) * T - cam.x, y: (line.from[1] + 0.3) * T - cam.y };
  const b = { x: (line.to[0] + 0.5) * T - cam.x, y: (line.to[1] + 0.3) * T - cam.y };
  if (Math.max(a.x, b.x) < -20 || Math.min(a.x, b.x) > W + 20) return;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const sag = Math.min(8, 2 + len * 0.05);
  const at = (u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u + sag * 4 * u * (1 - u) });
  for (const p of [a, b]) {
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3);
    ctx.fillStyle = '#8a8a96';
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
  }
  ctx.fillStyle = '#c8b48a';
  const n = Math.ceil(len);
  for (let i = 0; i <= n; i++) {
    const p = at(i / n);
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
  }
  const items = line.items ?? ['shirt', 'sheet', 'socks'];
  items.forEach((look, i) => {
    const p = at((i + 1) / (items.length + 1));
    drawHang(ctx, Math.round(p.x), Math.round(p.y) + 1, look, t, i * 40);
  });
}

// The room check: hazards and windows inside the room, every event on a ring that's there.
export function climbFaceProblems(data) {
  const problems = [];
  const w = data.tiles[0].length;
  const h = data.tiles.length;
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  for (const z of data.climbHazards ?? []) {
    if (!['gull', 'crab', 'net', 'netGhost', 'heron'].includes(z.kind)) problems.push(`climb hazard of unknown kind '${z.kind}'`);
    if (z.kind === 'netGhost' || z.kind === 'heron') {
      if (z.rings?.length !== 2) problems.push(`a ${z.kind} needs two rings`);
      for (const [x, y] of z.rings ?? []) if (!(data.props ?? []).some((p) => (p.sprite === 'swing_ring' || p.swing) && p.x === x && p.y === y)) problems.push(`a netGhost clings to ${x},${y}, where there's no swing_ring`);
      continue;
    }
    const pts = z.path ?? (z.circle ? [[z.circle.x, z.circle.y]] : [[z.x, z.y]]);
    if (z.kind !== 'net' && !(z.path?.length >= 2) && !z.circle) problems.push(`climb hazard '${z.kind}' needs a path of two or more tiles, or a circle`);
    for (const [x, y] of pts) if (!inside(x, y)) problems.push(`climb hazard '${z.kind}' goes outside the room at ${x},${y}`);
  }
  for (const l of data.climbLife ?? []) {
    if (!['shutters', 'leaner', 'thrower', 'washing'].includes(l.kind)) problems.push(`climb life of unknown kind '${l.kind}'`);
    // (draft, 13 Dec 2026) Throwers and window folk.
    if (l.who && !WINDOW_FOLK[l.who]) problems.push(`climb life at ${l.x},${l.y}: nobody called '${l.who}' (${Object.keys(WINDOW_FOLK).join(', ')})`);
    if (l.kind === 'thrower') {
      if (l.throws && !THROWN_ROWS[l.throws]) problems.push(`a thrower at ${l.x},${l.y} throws '${l.throws}' (pot, fish, sock or bucket)`);
      if (l.side !== undefined && ![-1, 0, 1].includes(l.side)) problems.push(`a thrower at ${l.x},${l.y} has side ${l.side} (-1, 0 or 1)`);
      if ((l.period ?? 4.5) < 3) problems.push(`a thrower at ${l.x},${l.y} has a period under 3 seconds (no fair tell)`);
    }
    if (l.kind === 'washing' ? !(inside(...l.from) && inside(...l.to)) : !inside(l.x, l.y)) problems.push(`climb life '${l.kind}' is outside the room`);
    if (l.kind === 'leaner' && !l.text) problems.push(`a leaner at ${l.x},${l.y} has no 'text'`);
  }
  for (const e of data.climbEvents ?? []) {
    const ring = (data.props ?? []).find((p) => (p.sprite === 'swing_ring' || p.sprite === 'grapple_ring' || p.swing || p.grapple) && p.x === e.ring?.[0] && p.y === e.ring?.[1]);
    if (!ring) problems.push(`climb event at ${e.ring} has no ring on that tile`);
  }
  return problems;
}

export function makeClimbFace(scene) {
  const d = scene.roomData;
  return d.climbHazards?.length || d.climbLife?.length || d.climbEvents?.length ? new ClimbFace(scene) : null;
}

// (draft, 13 Dec 2026) For check pages (notes/, tools/): a window, its somebody and a thrown thing, drawn alone.
export function drawWindowStill(ctx, x, y, open, pose, t) { drawWindow(ctx, x, y, open, pose, t); }
export function drawThrownStill(ctx, kind, x, y, turn = 0, vy = 60, t = 0) {
  if (kind === 'bucket') drawWater(ctx, x, y, vy, t);
  else drawCentred(ctx, thrownArt(kind)[turn % 4], x, y);
}
export function drawBroomStill(ctx, x, y, side = 1) { drawBroom(ctx, { x: 16 * 4 - x, y: 16 * 2 - y }, { x: 4, y: 2, broom: { side } }); }
