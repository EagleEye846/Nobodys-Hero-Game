import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H, TILE_SIZE as T } from '../config.js';
import { music, sfx } from '../audio/music.js';
import { flashScale } from '../state/settings.js';
import { WORLD_STATE } from '../state/saveGame.js';

// THE FIREWORKS AND THE NIGHT VIEW (draft, 15 Dec 2026; chapter 7, area 12, the festival's last hour).
//
// A room with `fireworkSky: { ... }` gets a painted night view wherever it has open air (`_` tiles): the sky and its
// stars, the mountain behind everything, the castle keep and the town's white wall along the far shore, and (for a
// room that looks down on it) the moat. Over that view a scene can fire real shells, one step each:
//
//   { do: 'fireworks', shell: 'ring', x: 22, y: 3, color: 'pink' }
//
// The shell goes up from `from` (the barge), bursts `rise` seconds later at tile (x, y) with a bang, lights the room
// (the night's shade lifts for a moment and a wash of its colour goes over everything: dynamicLight.js reads
// `flashK`), and doubles in the water. Every shell is worked out from the clock alone, so nothing is kept per spark.
//
//   shell   'brown' (a sad small one), 'round', 'willow', 'ring', 'carp', 'blossom', 'saturn', 'palm', 'chrys',
//           'cross', 'white' (the great white one: the whole mountain shows in its flash) or 'ox'
//   x, y    the tile it bursts over        color   'pink' 'gold' 'red' 'green' 'blue' 'violet' 'white' 'brown' 'orange'
//   rise    seconds going up (1.1)         size    1 is usual
//   sound   the bang (an SFX name; 'burst' usual), `quiet: true` for none
//   light   true (the white shell only): a small steady light at the very top of the mountain, for the flash and
//           about a second after. It doesn't fade with the rest.
//
// For the forecourt's view down on the moat (`kind: 'court'`):
//   { do: 'fireworks', freeze: 1.6 }   the moat goes white, far bank to near, in that many seconds
//   { do: 'fireworks', turn: 4 }       something big turns over under the ice, for that many seconds
// A room can start frozen: `fireworkSky: { frozenAfter: 'scene id' }` (then the shape under the ice passes now and then).
//
// The room's `fireworkSky`:
//   kind      'bank' (the moat bank: water is the room's own tiles), 'roof' (the boathouse roof: the view's own water
//             shows below the roof) or 'court' (the forecourt: the mountain close, the moat below the wall)
//   horizon   the far waterline, in room pixels from the top
//   sky       [x, y, w, h] in room pixels: where shells show          water   [x, y, w, h]: where they double
//   peak      { x, y } room pixels: the mountain's top                big     how big the mountain is (1)
//   keep      room-pixel x of the castle keep (bank and roof)         from    { x, y } tile the shells go up from
//   snow      0 to 1: how far down the white has come

const COLORS = {
  pink: [[255, 150, 190], [255, 205, 225]],
  gold: [[255, 200, 90], [255, 236, 170]],
  red: [[255, 96, 80], [255, 180, 150]],
  green: [[130, 235, 150], [215, 255, 215]],
  blue: [[120, 180, 255], [210, 232, 255]],
  violet: [[190, 140, 255], [232, 212, 255]],
  white: [[255, 255, 255], [235, 244, 255]],
  brown: [[150, 104, 62], [186, 140, 90]],
  orange: [[255, 150, 60], [255, 214, 150]],
};
const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const smooth = (t) => t * t * (3 - 2 * t);
const n1 = (v, seed, scale) => { const f = v / scale; const i = Math.floor(f); const u = smooth(f - i); return hash(i * 3.1 + seed) * (1 - u) + hash((i + 1) * 3.1 + seed) * u; };
const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// --- The shapes ---
// Shape shells are drawn from little pictures: every letter on the picture's edge is a spark.
const OX = [
  '..w......w.................',
  '..ww....ww.................',
  '...oooooo..................',
  '..oooooooopp...............',
  '..oeoooooopppooooooooooo...',
  '..oooooooo.ppoooooooooooo..',
  '...oooooo..ppooooooooooooot',
  '....nnn....poooooooooooooot',
  '...........oooooooooooooo.t',
  '...........oo.oo..oo.oo.oo.',
  '...........oo.oo..oo.oo.oo.',
  '...........oo.oo..oo.oo.oo.',
  '...........oo.oo..oo.oo.o..',
];
const CARP = [
  '...............ooo.........',
  '.t..........ooooooooo......',
  '.tt.......oooooooooooooo...',
  '.ttt....oooowooowoooooooo..',
  '..tttoooooowooowooooooeoo..',
  '..tttoooooowooowoooooooooo.',
  '.ttt....oooowooowoooooooo..',
  '.tt.......oooooooooooooo...',
  '.t..........ooooooooo......',
];
function shapePoints(rows, tints) {
  const at = (x, y) => (rows[y]?.[x] && rows[y][x] !== '.' ? rows[y][x] : null);
  const w = Math.max(...rows.map((r) => r.length));
  const pts = [];
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    const edge = !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1);
    if (ch === 'o' && !edge) return;
    pts.push({ ux: (x - w / 2) / (w / 2), uy: (y - rows.length / 2) / (w / 2), tint: tints[ch] ?? 0, sp: 1 });
  }));
  return pts;
}
const sphere = (n, seed, flat = 1) => Array.from({ length: n }, (_, i) => {
  // Evenly over a ball, seen from the side: a round shell with a bright rim.
  const z = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - z * z);
  const a = i * 2.39996 + seed;
  return { ux: Math.cos(a) * r, uy: z * flat, tint: i % 3 ? 0 : 1, sp: 0.92 + hash(i + seed) * 0.16 };
});
const circle = (n, tilt = 0.42, lean = 0.3, r = 1) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  const x = Math.cos(a) * r;
  const y = Math.sin(a) * r * tilt;
  return { ux: x * Math.cos(lean) - y * Math.sin(lean), uy: x * Math.sin(lean) + y * Math.cos(lean), tint: 0, sp: 1 };
});
// What each kind is: its sparks, how far they fly (px), how they slow (`drag`), how they fall (`fall`), how long they
// last, how long a tail each leaves, and how bright the flash.
const KINDS = {
  brown: () => ({ pts: sphere(22, 3).map((p) => ({ ...p, ux: p.ux * 0.8 + 0.15, sp: p.sp * (0.5 + hash(p.ux * 9) * 0.6) })), reach: 20, drag: 3.2, fall: 16, life: 1.7, tail: 2, flash: 0.22, color: 'brown', sound: 'thud' }),
  round: () => ({ pts: sphere(96, 1), reach: 40, drag: 2.6, fall: 7, life: 2.5, tail: 4, flash: 0.6 }),
  willow: () => ({ pts: sphere(64, 5).map((p) => ({ ...p, uy: p.uy * 0.8 - 0.15 })), reach: 44, drag: 1.5, fall: 15, life: 4.6, tail: 9, flash: 0.55, color: 'gold' }),
  ring: () => ({ pts: circle(44), reach: 42, drag: 2.8, fall: 4, life: 2.4, tail: 3, flash: 0.5 }),
  saturn: () => ({ pts: [...circle(46, 0.3, -0.35, 1.25).map((p) => ({ ...p, tint: 1 })), ...sphere(56, 2).map((p) => ({ ...p, sp: p.sp * 0.62 }))], reach: 40, drag: 2.7, fall: 5, life: 2.6, tail: 3, flash: 0.6 }),
  blossom: () => ({
    pts: [
      ...Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * Math.PI * 2; const r = 0.5 + 0.5 * Math.abs(Math.cos(2.5 * a)); return { ux: Math.sin(a) * r, uy: -Math.cos(a) * r, tint: r > 0.9 ? 1 : 0, sp: 1 }; }),
      ...circle(10, 1, 0, 0.14).map((p) => ({ ...p, tint: 2 })),
    ],
    reach: 40, drag: 2.9, fall: 4, life: 2.9, tail: 2, flash: 0.6, shape: true, color: 'pink', third: [255, 226, 120],
  }),
  palm: () => ({ pts: Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.36; return [0, 1, 2].map((k) => ({ ux: Math.cos(a + k * 0.03), uy: Math.sin(a + k * 0.03), tint: k ? 0 : 1, sp: 1 - k * 0.07 })); }).flat(), reach: 52, drag: 1.9, fall: 22, life: 3.4, tail: 12, flash: 0.55, color: 'gold' }),
  chrys: () => ({ pts: sphere(140, 7), reach: 48, drag: 2.2, fall: 8, life: 3.1, tail: 7, flash: 0.7, turns: 'red' }),
  cross: () => ({ pts: sphere(16, 4), reach: 30, drag: 3, fall: 5, life: 2.7, tail: 2, flash: 0.55, split: 0.75 }),
  white: () => ({ pts: sphere(170, 9), reach: 62, drag: 2.1, fall: 6, life: 3.4, tail: 6, flash: 1, color: 'white', sound: 'boom' }),
  carp: () => ({ pts: shapePoints(CARP, { o: 0, w: 1, t: 2, e: 1 }), reach: 44, drag: 3.2, fall: 3, life: 3.2, tail: 1, flash: 0.55, shape: true, color: 'orange', third: [255, 90, 70] }),
  ox: () => ({ pts: shapePoints(OX, { o: 0, w: 1, e: 1, n: 1, p: 2, t: 0 }), reach: 50, drag: 3, fall: 3, life: 3.8, tail: 1, flash: 0.7, shape: true, color: 'gold', third: [255, 150, 190], sound: 'boom' }),
};
const SHELL_CACHE = new Map();
function kindOf(name) {
  if (!SHELL_CACHE.has(name)) SHELL_CACHE.set(name, (KINDS[name] ?? KINDS.round)());
  return SHELL_CACHE.get(name);
}
export const FIREWORK_SHELLS = Object.keys(KINDS);

// --- The far view, painted once a room ---
// The mountain: a lone steep peak, white from the top. By night it is hardly there; `lit` is how it looks in the
// white shell's flash (every tree on its lower slopes).
function paintMountain(w, h, peakX, peakY, baseY, big, snow, lit) {
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  const d = img.data;
  const pal = lit
    ? { snowA: [255, 255, 255], snowB: [206, 220, 240], rockA: [150, 158, 190], rockB: [112, 120, 156], treeA: [86, 120, 98], treeB: [58, 88, 76] }
    : { snowA: [120, 134, 172], snowB: [88, 100, 140], rockA: [52, 60, 96], rockB: [40, 47, 80], treeA: [33, 42, 70], treeB: [27, 35, 60] };
  const tall = baseY - peakY;
  const half = 190 * big;
  for (let x = 0; x < w; x++) {
    const dd = Math.abs(x - peakX) / half;
    let k = Math.max(0, 1 - dd ** 0.92 * 1.02);
    // A shoulder to the left, a long arm to the right, and a ragged ridge.
    k = Math.max(k, 0.42 * Math.max(0, 1 - Math.abs(x - (peakX - half * 0.55)) / (half * 0.6)), 0.3 * Math.max(0, 1 - Math.abs(x - (peakX + half * 0.7)) / (half * 0.75)));
    k += (n1(x, 11, 9) - 0.5) * 0.035 + (n1(x, 23, 31) - 0.5) * 0.05;
    const top = Math.round(baseY - Math.max(0, k) * tall);
    const snowLine = peakY + tall * snow + (n1(x, 41, 7) - 0.5) * tall * 0.2 + (n1(x, 57, 23) - 0.5) * tall * 0.16;
    for (let y = Math.max(0, top); y < Math.min(h, baseY); y++) {
      const side = x < peakX + (y - peakY) * 0.25 ? 1 : 0;
      const rib = n1(x + (y - top) * (x < peakX ? -0.9 : 0.9), 71, 6) > 0.52 ? 1 : 0;
      const shade = side ^ (rib && hash(x * 7.3 + y * 3.7) > 0.3 ? 1 : 0);
      const low = (y - peakY) / tall;
      let col;
      if (y < snowLine) col = shade ? pal.snowA : pal.snowB;
      else if (low > 0.62 + (n1(x, 91, 13) - 0.5) * 0.12) col = hash(x * 3.3 + y * 9.1) > (lit ? 0.5 : 0.7) ? pal.treeA : pal.treeB;
      else col = shade ? pal.rockA : pal.rockB;
      const i = (y * w + x) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

// The town along the far shore (the bank's and the roof's view): roofs, the white wall, and the keep on its rise.
function paintTown(w, horizon, keepX, lit) {
  const top = horizon - 78;
  const c = makeCanvas(w, 80);
  const g = c.getContext('2d');
  const y0 = 78;   // the waterline in this picture
  const P = lit
    ? { wall: '#eef2f8', wallB: '#c4cede', stone: '#8d96ac', roof: '#56607c', roofB: '#3c4560', hill: '#55705e', win: '#fff0c0' }
    : { wall: '#8792b4', wallB: '#626d90', stone: '#3d4560', roof: '#3d466c', roofB: '#2b3356', hill: '#222d4a', win: '#e9b266' };
  const px = (col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), ww, hh); };
  // The castle's rise, soft and treed.
  for (let x = 0; x < w; x++) {
    const k = Math.max(0, 1 - Math.abs(x - keepX) / 120);
    const hgt = Math.round(smooth(k) * 22 + n1(x, 3, 8) * 3);
    if (hgt > 0) px(P.hill, x, y0 - 14 - hgt, 1, hgt + 2);
  }
  // Roofs of the town behind the wall: hipped shapes at uneven heights, a ridge line on each.
  for (let x = -6, i = 0; x < w; i++) {
    const rw = 14 + Math.floor(hash(i * 2.7) * 16);
    const rh = 5 + Math.floor(hash(i * 5.1) * 7);
    const by = y0 - 11;
    if (Math.abs(x + rw / 2 - keepX) > 34) {
      for (let j = 0; j < rh; j++) px(j === 0 ? P.roof : P.roofB, x + (rh - j) * 0.9, by - rh + j, Math.max(2, rw - (rh - j) * 1.8), 1);
      px(P.roof, x + rh * 0.9, by - rh, Math.max(2, rw - rh * 1.8), 1);
      if (hash(i * 9.9) > 0.55) px(P.win, x + 4 + Math.floor(hash(i) * (rw - 8)), by - 2, 1, 2);
    }
    x += rw - 3;
  }
  // The keep (end-to-end pass, 15 Dec: it was three plain boxes under flat bars). A battered stone base, three white
  // storeys narrowing upward, each under a dark roof whose eaves turn up at the ends, a timber band and a row of
  // windows (a few lit), a gable on the lowest roof, a ridge with a gold fish at each end on top.
  const gold = lit ? '#ffe7a0' : '#c9a052';
  const dark = P.roofB;
  let ky = y0 - 26;
  for (let j = 0; j < 8; j++) {
    const half = 15 + Math.round(j * 0.55);
    px(j % 3 === 2 ? P.wallB : P.stone, keepX - half, ky + j - 8, half * 2, 1);
    if (j % 3 === 0) for (let b = -half + 3; b < half - 2; b += 6) px(P.roofB, keepX + b + (j % 2) * 3, ky + j - 8, 1, 1);
  }
  ky -= 8;
  [[28, 11], [21, 9], [14, 8]].forEach(([kw, kh], n) => {
    const x = keepX - kw / 2;
    px(P.wall, x, ky - kh, kw, kh);
    px(P.wallB, x + kw - 3, ky - kh, 3, kh);
    px(P.wallB, x, ky - 2, kw, 1);                                   // the timber band near the floor
    for (let wx = x + 3, i = 0; wx < x + kw - 3; wx += 4, i++) {     // the windows
      const on = hash(n * 13.1 + i * 3.7) > 0.55;
      px(on ? P.win : dark, wx, ky - kh + 3, 2, 2);
    }
    // The roof: four rows widening down to the eaves, a shadow under them, the ends turned up.
    const eave = kw / 2 + 5;
    for (let j = 0; j < 4; j++) {
      const half = eave - 6 + j * 2;
      px(j === 0 ? P.roof : dark, keepX - half, ky - kh - 4 + j, half * 2, 1);
    }
    px(P.wallB, keepX - eave + 2, ky - kh, eave * 2 - 4, 1);
    px(dark, keepX - eave - 1, ky - kh - 2, 2, 1); px(dark, keepX + eave - 1, ky - kh - 2, 2, 1);
    px(P.roof, keepX - eave - 2, ky - kh - 3, 1, 1); px(P.roof, keepX + eave + 1, ky - kh - 3, 1, 1);
    // A little gable on the lowest roof.
    if (n === 0) {
      for (let t = 0; t < 4; t++) {
        px(P.roof, keepX - t - 1, ky - kh - 7 + t, 1, 1); px(P.roof, keepX + t, ky - kh - 7 + t, 1, 1);
        if (t > 0) px(P.wall, keepX - t, ky - kh - 7 + t, t * 2, 1);
      }
    }
    ky -= kh + 4;
  });
  // The ridge, and its two gold fish.
  px(P.roof, keepX - 6, ky + 1, 12, 2);
  px(gold, keepX - 7, ky - 1, 1, 2); px(gold, keepX - 6, ky, 1, 1);
  px(gold, keepX + 6, ky - 1, 1, 2); px(gold, keepX + 5, ky, 1, 1);
  // Whitewall's wall along the shore: limewash over a stone foot, a tiled coping, buttress shadows, one water gate.
  for (let x = 0; x < w; x++) {
    const hgt = 9 + (n1(x, 77, 60) > 0.6 ? 1 : 0);
    px(x % 23 === 0 ? P.wallB : P.wall, x, y0 - hgt, 1, hgt - 3);
    if (hash(x * 1.7) > 0.86) px(P.wallB, x, y0 - hgt + 2 + Math.floor(hash(x) * 3), 1, 1);
    px(P.roof, x, y0 - hgt - 1, 1, 2);
    px(P.stone, x, y0 - 3, 1, 3);
  }
  for (const gx of [keepX - 70, keepX + 96]) { px(P.roofB, gx, y0 - 7, 6, 7); px(P.roof, gx - 2, y0 - 12, 10, 2); }
  return { canvas: c, top };
}

export class FireworkShow {
  constructor(scene) {
    this.scene = scene;
    const room = scene.roomData;
    const cfg = room.fireworkSky;
    this.cfg = cfg;
    this.kind = cfg.kind ?? 'bank';
    this.roomW = room.tiles[0].length * T;
    this.roomH = room.tiles.length * T;
    this.horizon = cfg.horizon ?? 128;
    this.peak = cfg.peak ?? { x: this.roomW * 0.6, y: 14 };
    this.big = cfg.big ?? 1;
    this.snow = cfg.snow ?? 0.5;
    this.shells = [];
    this.flashK = 0;
    this.flashN = 0;
    this.pictures = null;
    this.lightUntil = -1;
    const frozen = cfg.frozenAfter && (WORLD_STATE.seenScenes ?? []).includes(cfg.frozenAfter);
    this.freeze = frozen ? { t0: -100, seconds: 1 } : null;
    this.turn = null;
    this.nextTurn = frozen ? 9 : Infinity;
  }

  get time() { return this.scene.time; }

  paint() {
    if (this.pictures) return this.pictures;
    const w = Math.max(this.roomW, W);
    const mh = this.horizon;
    const p = {
      mountain: paintMountain(w, mh, this.peak.x, this.peak.y, mh, this.big, this.snow, false),
      mountainLit: paintMountain(w, mh, this.peak.x, this.peak.y, mh, this.big, this.snow, true),
    };
    if (this.kind !== 'court') {
      p.town = paintTown(w, this.horizon, this.cfg.keep ?? this.peak.x - 60, false);
      p.townLit = paintTown(w, this.horizon, this.cfg.keep ?? this.peak.x - 60, true);
    }
    this.pictures = p;
    return p;
  }

  // How far into the show we are, in seconds: by the song's own clock while it is the one playing (so the bangs land
  // in its gaps), by the room's clock otherwise (no sound yet, or the song is over).
  clock() {
    const own = this.time - (this.showT0 ?? this.time);
    const live = this.song && music.current === this.song && !this.song.ended && music.ctx?.state === 'running';
    const at = live ? music.songTime : null;
    if (at === null || at === undefined || !Number.isFinite(at)) return own;
    this.showT0 = this.time - at;
    return at;
  }

  // A scene's `fireworks` step.
  command(step) {
    if (step.start) {
      this.showT0 = this.time;
      this.song = music.current ?? null;
    }
    if (step.shell) {
      const kind = kindOf(step.shell);
      const from = step.from ?? this.cfg.from ?? { x: step.x, y: this.horizon / T };
      this.shells.push({
        name: step.shell, kind, n: this.flashN++,
        x: (step.x + 0.5) * T, y: (step.y + 0.5) * T,
        fx: (from.x + 0.5) * T, fy: (from.y + 0.5) * T,
        t0: this.time, rise: step.rise ?? 1.1, size: step.size ?? 1,
        color: COLORS[step.color ?? kind.color ?? 'pink'] ?? COLORS.pink,
        turns: kind.turns ? COLORS[kind.turns] : null,
        sound: step.quiet ? null : step.sound ?? kind.sound ?? 'burst', light: Boolean(step.light), banged: false,
      });
      if (!step.quiet && step.whoosh !== false) sfx('whoosh');
    }
    if (step.freeze !== undefined) {
      this.freeze = { t0: this.time, seconds: step.freeze || 1.6 };
      sfx('iceCrack');
    }
    if (step.turn !== undefined) this.turn = { t0: this.time, seconds: step.turn || 4 };
    if (step.clear) this.shells = [];
  }

  // How far the white has got across the moat (0 to 1).
  get frozenK() {
    if (!this.freeze) return 0;
    return Math.max(0, Math.min(1, (this.time - this.freeze.t0) / this.freeze.seconds));
  }

  // The flash just now (dynamicLight.js lifts the room's shade by it), and the bangs, which fall due as time passes.
  tick() {
    const t = this.time;
    let k = 0;
    let n = this.flashN;
    this.wash = [0, 0, 0];
    this.white = 0;
    this.shells = this.shells.filter((s) => t - s.t0 < s.rise + s.kind.life + 0.4);
    for (const s of this.shells) {
      const age = t - s.t0 - s.rise;
      if (age < 0) continue;
      if (!s.banged) {
        s.banged = true;
        if (s.sound) sfx(s.sound);
        if (s.light) this.lightUntil = t + 5.4;
      }
      const f = s.kind.flash * Math.exp(-age * 2.6) * (age < 0.06 ? age / 0.06 : 1);
      if (f > k) { k = f; n = s.n; }
      for (let i = 0; i < 3; i++) this.wash[i] += s.color[0][i] * f;
      if (s.name === 'white') this.white = Math.max(this.white, Math.exp(-age * 0.62) * (age < 0.08 ? age / 0.08 : 1));
    }
    this.flashK = Math.min(1, k) * flashScale();
    this.flashShadowN = n;
    if (this.freeze && !this.turn && t > this.nextTurn && this.freeze.t0 < 0) {
      this.turn = { t0: t, seconds: 5, ambient: true };
      this.nextTurn = t + 16 + hash(t) * 10;
    }
    if (this.turn && t - this.turn.t0 > this.turn.seconds) this.turn = null;
  }

  // --- Behind the room: the sky, the mountain, the town, the far water ---
  drawBack(ctx) {
    this.tick();
    const cam = this.scene.camera;
    const p = this.paint();
    const hy = Math.round(this.horizon - cam.y);
    const ox = Math.round(-cam.x);
    // The sky: deep blue, a little paler and greener down by the roofs.
    const sky = ctx.createLinearGradient(0, hy - 150, 0, hy);
    sky.addColorStop(0, '#0a1030');
    sky.addColorStop(0.6, '#141d48');
    sky.addColorStop(1, '#22305c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, Math.max(0, hy));
    // Stars (fewer low down), a few of them slow twinklers.
    for (let i = 0; i < 90; i++) {
      const sx = Math.round(hash(i * 1.3) * (this.roomW + 40) - 20 + ox * 0.9);
      const sy = Math.round(hy - 12 - hash(i * 2.9) ** 0.7 * 150);
      if (sx < 0 || sx >= W || sy < 0) continue;
      const tw = i % 7 === 0 ? 0.55 + 0.45 * Math.sin(this.time * (1 + hash(i) * 1.5) + i) : 1;
      ctx.fillStyle = `rgba(${i % 5 === 0 ? '255, 236, 200' : '210, 222, 255'}, ${(0.35 + hash(i * 7.7) * 0.5) * tw * (1 - this.white * 0.8)})`;
      ctx.fillRect(sx, sy, 1, 1);
    }
    const lit = Math.min(1, this.white * 1.15 + this.flashK * 0.22);
    ctx.drawImage(p.mountain, ox, hy - this.horizon);
    if (lit > 0.01) { ctx.globalAlpha = lit; ctx.drawImage(p.mountainLit, ox, hy - this.horizon); ctx.globalAlpha = 1; }
    if (p.town) {
      ctx.drawImage(p.town.canvas, ox, hy - 78);
      if (lit > 0.01) { ctx.globalAlpha = lit; ctx.drawImage(p.townLit.canvas, ox, hy - 78); ctx.globalAlpha = 1; }
    }
    // The view's own water, below the far shore (the roof and the forecourt look down on it).
    if (this.kind !== 'bank') this.drawWater(ctx, hy, ox);
    if (this.kind === 'roof') this.drawShells(ctx, true, 0.5);
  }

  drawWater(ctx, hy, ox) {
    const h = H - hy;
    if (h <= 0) return;
    const water = ctx.createLinearGradient(0, hy, 0, hy + 140);
    water.addColorStop(0, '#16303c');
    water.addColorStop(1, '#0c1c28');
    ctx.fillStyle = water;
    ctx.fillRect(0, hy, W, h);
    const frozen = this.frozenK;
    const t = this.time;
    // The far bank's dark line, and the moon lying on the water in broken glints.
    ctx.fillStyle = '#0a141e';
    ctx.fillRect(0, hy, W, 2);
    if (frozen < 1) {
      for (let i = 0; i < 46; i++) {
        const gy = hy + 4 + Math.floor(hash(i * 3.3) * Math.min(h, 220));
        const gx = Math.floor(hash(i * 5.9) * W + Math.sin(t * 0.5 + i) * 3);
        const a = 0.1 + 0.12 * Math.sin(t * (0.8 + hash(i)) + i * 2);
        if (a > 0.06) { ctx.fillStyle = `rgba(170, 205, 220, ${a})`; ctx.fillRect(gx, gy, 3 + (i % 3), 1); }
      }
    }
    if (frozen > 0) {
      // The white: it runs from the far bank to the near one behind a ragged front.
      const cam = this.scene.camera;
      const span = this.roomH - this.horizon;
      for (let x = 0; x < W; x += 2) {
        const front = hy + (frozen * 1.15 - 0.12 * n1(x + cam.x, 5, 9) - 0.03) * span;
        const end = Math.min(H, Math.round(frozen >= 1 ? H : front));
        if (end <= hy + 2) continue;
        ctx.fillStyle = '#dfe9f2';
        ctx.fillRect(x, hy + 2, 2, end - hy - 2);
        if (frozen < 1) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, end - 2, 2, 2); }
      }
      // Ice: paler drifts, blue shadows, long thin cracks, a sparkle here and there.
      const wy = (ry) => hy + ry;
      for (let i = 0; i < 60; i++) {
        const rx = Math.floor(hash(i * 4.1) * (W + 60)) - 30 + (ox % 7);
        const ry = 4 + Math.floor(hash(i * 6.7) * Math.min(span, 400));
        const front = (frozen * 1.15 - 0.1) * span;
        if (ry > front && frozen < 1) continue;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(160, 190, 215, 0.55)' : 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(rx, wy(ry), 5 + (i % 4) * 3, 1);
        if (i % 9 === 0 && Math.sin(t * 2 + i) > 0.7) { ctx.fillStyle = '#ffffff'; ctx.fillRect(rx + 2, wy(ry) - 1, 1, 3); ctx.fillRect(rx + 1, wy(ry), 3, 1); }
      }
      ctx.strokeStyle = 'rgba(120, 150, 180, 0.6)';
      ctx.lineWidth = 1;
      if (frozen >= 0.6) for (let i = 0; i < 7; i++) {
        let x = hash(i * 8.3) * W;
        let y = hy + 10 + hash(i * 2.1) * Math.min(span - 20, 300);
        ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, Math.round(y) + 0.5);
        for (let k = 0; k < 5; k++) { x += (hash(i * 3 + k) - 0.5) * 26; y += 5 + hash(i * 5 + k) * 8; ctx.lineTo(Math.round(x) + 0.5, Math.round(y) + 0.5); }
        ctx.stroke();
      }
      // Something under the ice, turning over: a long dark shape that rolls and slides, and is gone.
      if (this.turn) {
        const k = (t - this.turn.t0) / this.turn.seconds;
        const a = Math.sin(Math.PI * Math.min(1, k)) ** 0.7 * (this.turn.ambient ? 0.26 : 0.5);
        const cx = (this.cfg.turnAt?.x ?? this.roomW - 70) - this.scene.camera.x + (k - 0.5) * 46;
        const cy = (this.cfg.turnAt?.y ?? this.horizon + span * 0.5) - this.scene.camera.y + (k - 0.5) * 30;
        const roll = 0.55 + 0.45 * Math.sin(k * Math.PI * 2.2);
        // Drawn in two-pixel blocks with a torn edge, so it reads as a shadow in the ice, not a clean oval.
        const ang = 0.9 + k * 0.5, ca = Math.cos(ang), sa = Math.sin(ang);
        const bx = Math.round(cx / 2) * 2, by = Math.round(cy / 2) * 2;
        const wide = 9 + 9 * roll, tail = 3 + 9 * (1 - roll);
        for (let dy = -80; dy <= 80; dy += 2) for (let dx = -80; dx <= 80; dx += 2) {
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          const tear = (n1(u + 200, 3, 7) - 0.5) * 0.5 + (hash(dx * 1.7 + dy * 9.1) - 0.5) * 0.22;
          const body = (u / 58) ** 2 + (v / wide) ** 2 + tear;
          const fin = ((u - 62) / 14) ** 2 + (v / tail) ** 2 + tear;
          const d = Math.min(body, fin);
          if (d >= 1) continue;
          ctx.fillStyle = d < 0.42 ? `rgba(14, 30, 42, ${a})` : d < 0.78 ? `rgba(24, 44, 58, ${a * 0.8})` : `rgba(40, 62, 80, ${a * 0.45})`;
          ctx.fillRect(bx + dx, by + dy, 2, 2);
        }
      }
    }
  }

  // --- Over the room, after the night's shade: the shells, their doubles in the water, the wash of light ---
  drawOver(ctx) {
    const cam = this.scene.camera;
    if (this.kind !== 'court') {
      const clipTo = (r) => { ctx.beginPath(); ctx.rect(Math.round(r[0] - cam.x), Math.round(r[1] - cam.y), r[2], r[3]); ctx.clip(); };
      // The steady light at the very top of the mountain: three pixels, the same all the while it is there.
      if (this.time < this.lightUntil) {
        const lx = Math.round(this.peak.x - cam.x);
        const ly = Math.round(this.peak.y - cam.y) + 1;
        ctx.fillStyle = '#fff3d0';
        ctx.fillRect(lx, ly, 2, 1);
        ctx.fillRect(lx, ly + 1, 1, 1);
      }
      if (this.shells.length) {
        ctx.save();
        clipTo(this.cfg.sky ?? [0, 0, this.roomW, this.horizon]);
        this.drawShells(ctx, false, 1);
        ctx.restore();
        if (this.kind === 'bank' && this.cfg.water) {
          ctx.save();
          clipTo(this.cfg.water);
          this.drawShells(ctx, true, 0.55);
          ctx.restore();
        }
      }
    }
    // The wash: every shell's colour over the whole room for a moment.
    const sum = this.wash ? this.wash[0] + this.wash[1] + this.wash[2] : 0;
    if (sum > 4) {
      const scale = flashScale();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(${Math.min(255, Math.round(this.wash[0]))}, ${Math.min(255, Math.round(this.wash[1]))}, ${Math.min(255, Math.round(this.wash[2]))}, ${(0.16 * scale).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  drawShells(ctx, mirror, strength) {
    const cam = this.scene.camera;
    const t = this.time;
    const hy = this.horizon - cam.y;
    // A double in the water is upside down about the far waterline, squashed, and shivers with the ripples.
    const put = (x, y, col, a, size = 1) => {
      let sx = x - cam.x;
      let sy = y - cam.y;
      if (mirror) {
        sy = hy + (hy - sy) * (this.kind === 'roof' ? 0.75 : 0.5) + 3;
        sx += Math.sin(sy * 0.9 + t * 3) * 1.2;
        if (sy < hy + 2) return;
      }
      ctx.fillStyle = rgba(col, a * strength);
      ctx.fillRect(Math.round(sx), Math.round(sy), size, mirror ? 1 : size);
    };
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.shells) {
      const age = t - s.t0 - s.rise;
      const K = s.kind;
      if (age < 0) {
        // Going up: a spark on a wobbling thread.
        const k = (t - s.t0) / s.rise;
        const e = 1 - (1 - k) ** 2;
        for (let j = 0; j < 7; j++) {
          const kk = Math.max(0, e - j * 0.035);
          const x = s.fx + (s.x - s.fx) * kk + Math.sin(kk * 22 + s.n) * 1.5;
          const y = s.fy + (s.y - s.fy) * kk;
          put(x, y, j ? [255, 190, 110] : [255, 240, 200], j ? 0.5 - j * 0.06 : 1, j ? 1 : 2);
        }
        continue;
      }
      // The burst's own glow.
      if (!mirror && age < 0.5) {
        const r = K.reach * s.size * (0.6 + age * 1.4);
        const gx = s.x - cam.x;
        const gy = s.y - cam.y;
        const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
        glow.addColorStop(0, rgba(s.color[1], 0.55 * (1 - age / 0.5)));
        glow.addColorStop(1, rgba(s.color[0], 0));
        ctx.fillStyle = glow;
        ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
      }
      const lifeK = age / K.life;
      const reach = K.reach * s.size;
      const at = (p, a) => {
        const out = 1 - Math.exp(-K.drag * a);
        let x = s.x + p.ux * p.sp * reach * out;
        let y = s.y + p.uy * p.sp * reach * out + K.fall * a * a * (K.shape ? 0.4 : 0.6 + 0.4 * p.sp);
        return [x, y];
      };
      K.pts.forEach((p, i) => {
        const twinkle = lifeK > 0.55 ? (hash(i * 3.7 + Math.floor(t * 14)) > 0.45 ? 1 : 0.25) : 1;
        const fade = Math.max(0, 1 - lifeK ** 2.4) * twinkle;
        if (fade <= 0.02) return;
        let col = p.tint === 2 && K.third ? K.third : s.color[p.tint ? 1 : 0];
        if (s.turns && lifeK > 0.35) col = s.turns[p.tint ? 1 : 0];
        const copies = K.split && age > K.split ? 4 : 1;
        const tail = mirror ? Math.min(2, K.tail) : K.tail;
        for (let c = 0; c < copies; c++) {
          // (A crossette: each star breaks into four, a little cross.)
          const ang = c * 1.5708 + p.ux * 3;
          for (let j = 0; j <= tail; j++) {
            const a = age - j * 0.055;
            if (a < 0) break;
            const [x, y] = at(p, a);
            const b = copies > 1 && a > K.split ? 15 * (1 - Math.exp(-3.5 * (a - K.split))) : 0;
            put(x + Math.cos(ang) * b, y + Math.sin(ang) * b, col, fade * (j ? 0.5 * (1 - j / (tail + 1)) : 1), !j && (K.shape || age < 0.9) ? 2 : 1);
          }
        }
      });
    }
    ctx.restore();
  }
}

export function makeFireworkShow(scene) {
  return scene.roomData.fireworkSky ? new FireworkShow(scene) : null;
}
