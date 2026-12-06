import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { sfx } from '../audio/music.js';
import { hash } from '../engine/noise.js';
import { animationFrame } from '../engine/animations.js';
import { glowSprite } from './lamplight.js';

// THE STILLWATER, ALIVE (28 Nov 2026, draft). Chapter 4's great black lake
// (every room of the 'stillwater' area): the water moving, and things
// moving in it. None of it changes how a room plays. Logs sink, bridges
// form and rooms reset exactly when room.js says; this only draws it and
// gives it sound.
//
// Under the surface (drawUnder, before reflections): caustic light wavering
// on the shallows' sand, faint on the black water and thrown up onto the rock
// faces over it; pale blind fish gliding deep down, glowing specks drifting,
// and little fry darting in the shallows (they scatter when you wade near).
//
// On the surface (drawFloor, after reflections): a slow swell, two layers of
// ripple lines sliding across each other, water lapping in and out along
// every shore (patchy, never one straight line), specks and fluff floating,
// glints, and rings: from drips off the roof, from feet in the shallows and
// at the water's edge, from fish touching the surface, round the pillars and
// Gubb's punt, and round a sunk log.
//
// Over everyone (drawOver): the water round your legs when you wade, splashes
// thrown up, drips falling from the roof, and low mist drifting over the lake.
//
// THE LOGS SINKING (the Isles' drift logs: their only sinking). As a log rolls
// off the bank its front tips into the water. The moment room.sinkLog has it
// (the same frame), it hits with a splash and a crown of drops, wobbles and
// tilts as the water takes it, the surface bulging round it, bubbles coming
// up, rings spreading, the waterline creeping up its sides as it slowly dips
// (deeper than it will stay), bobs back up and settles low and wet, with a
// last swirl and a few bubbles. Sound: the splash, a deep glug, the water
// lapping, a plop. Sunk, it rides the water: it bobs, and dips when anyone
// steps on it, and they dip with it.
// Reset by the stump (or by Z twice on a log), the sunk ones let go and go
// right under (bubbles, a swirl, gone) and the logs come back home dripping.
//
// The glowing reeds sway in slow gusts that run across the room, and lean
// out of the way of anyone brushing past (with a rustle and a seed of light).

const WATER_TILES = new Set(['~', ';', '0']);
const DEEP_TILES = new Set(['~', '0']);
// Ground next to water: what the shore's blended edge may have painted water onto.
const SHORE_TILES = new Set(['.', 'q', ';', '~', '0', 'g', 'o']);
const WALL_TILES = new Set(['W', 'h']);

// The log's picture (roll_log): its body is rows 5 to 14 of 16, columns 0 to 15.
// Where the water stands on it once it's in, and how deep it rides at rest.
const WATERLINE = 13;
const REST_DEPTH = 2;

// --- Small helpers ---
const ease = (k) => k * k * (3 - 2 * k);
const clamp01 = (k) => Math.max(0, Math.min(1, k));
const h2 = (a, b, k = 0) => hash(a * 12.9898 + b * 78.233 + k * 37.719);
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// A repeating fill of a picture, made once for each layer that uses it.
const PATTERNS = new WeakMap();
function pattern(g, img) {
  let byImg = PATTERNS.get(g);
  if (!byImg) PATTERNS.set(g, (byImg = new Map()));
  let p = byImg.get(img);
  if (!p) byImg.set(img, (p = g.createPattern(img, 'repeat')));
  return p;
}
const wrapMod = (v, n) => ((v % n) + n) % n;

// Keyframes [time, value], smoothly between.
function track(keys, s) {
  if (s <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    if (s <= t1) {
      const [t0, v0] = keys[i - 1];
      return v0 + (v1 - v0) * ease((s - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
}
// How deep a log rides, from the moment it goes in: it takes the water slowly,
// goes deeper than it will stay, bobs back up, and settles.
const SINK_DEPTH = [[0, 1.1], [0.3, 1.6], [1.0, 5], [1.55, 1.3], [2.05, 2.8], [2.6, REST_DEPTH]];
// Let go by a reset: it slips right under.
const GONE_DEPTH = [[0, REST_DEPTH], [0.25, 1], [0.7, 4], [1.5, 16]];

// --- Pictures made once (shared by every lake room) ---
let ART = null;
function art() {
  if (ART) return ART;
  ART = { caustics: [], rings: new Map() };
  // Caustic light: a net of bright wavering lines, tiling every 64 px and looping in time.
  const TAU = Math.PI * 2;
  for (let f = 0; f < 8; f++) {
    const p = (f / 8) * TAU;
    const c = canvas(64, 64);
    const g = c.getContext('2d');
    const img = g.createImageData(64, 64);
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const u = (x / 64) * TAU;
        const v = (y / 64) * TAU;
        const a = Math.sin(2 * u + v + 1.6 * Math.sin(u - 2 * v + p) + p);
        const b = Math.sin(-u + 2 * v + 1.6 * Math.sin(3 * u + v - p) + 2 * p);
        const d = Math.sin(3 * u - v + 1.2 * Math.sin(v + 2 * u + 2 * p) - p);
        const val = 1 - Math.min(Math.abs(a + b), Math.abs(b + d), Math.abs(a - d)) / 0.9;
        const alpha = val > 0.82 ? 255 : val > 0.62 ? 120 : val > 0.45 ? 40 : 0;
        const i = (y * 64 + x) * 4;
        img.data[i] = 176; img.data[i + 1] = 236; img.data[i + 2] = 255; img.data[i + 3] = alpha;
      }
    }
    g.putImageData(img, 0, 0);
    ART.caustics.push(c);
  }
  // The swell: broad soft bands of a lighter water, tiling every 128 px.
  {
    const c = canvas(128, 128);
    const g = c.getContext('2d');
    const img = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const k = 0.5 + 0.5 * Math.sin(((y / 128) * 2 + 0.25 * Math.sin((x / 128) * TAU) + 0.12 * Math.sin((x / 128) * TAU * 3)) * TAU);
        const q = k > 0.9 ? 60 : k > 0.75 ? 34 : k > 0.55 ? 14 : 0;
        const i = (y * 128 + x) * 4;
        img.data[i] = 70; img.data[i + 1] = 120; img.data[i + 2] = 180; img.data[i + 3] = q;
      }
    }
    g.putImageData(img, 0, 0);
    ART.swell = c;
  }
  // Ripple lines: short pale dashes, two tones, tiling every 64 px.
  for (const [name, seed, n] of [['streaksA', 1, 26], ['streaksB', 2, 18]]) {
    const c = canvas(64, 64);
    const g = c.getContext('2d');
    for (let i = 0; i < n; i++) {
      const x = Math.floor(h2(i, seed, 1) * 64);
      const y = Math.floor(h2(i, seed, 2) * 64);
      const len = 3 + Math.floor(h2(i, seed, 3) * 6);
      const bright = h2(i, seed, 4) < 0.3;
      g.fillStyle = bright ? 'rgba(150, 196, 236, 0.85)' : 'rgba(64, 104, 158, 0.9)';
      g.fillRect(x, y, len, 1);
      if (x + len > 64) g.fillRect(x - 64, y, len, 1);
      // A darker trough just under a bright crest.
      if (bright) { g.fillStyle = 'rgba(2, 5, 12, 0.6)'; g.fillRect(x + 1, (y + 1) % 64, len - 1, 1); }
    }
    ART[name] = c;
  }
  // Patches for the lapping (so the shore doesn't light up in one even line).
  {
    const c = canvas(64, 64);
    const g = c.getContext('2d');
    for (let i = 0; i < 22; i++) {
      const x = h2(i, 9, 1) * 64;
      const y = h2(i, 9, 2) * 64;
      const r = 5 + h2(i, 9, 3) * 9;
      for (const ox of [-64, 0, 64]) for (const oy of [-64, 0, 64]) {
        const grad = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.6, 'rgba(255,255,255,0.7)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
    ART.patches = c;
  }
  // The water's own colours over a log, as it goes under: wet, and seen through the water.
  ART.logs = new Map();
  return ART;
}

// A ring on the water, drawn in pixels (crisp, like the rest of the art), cached by size.
function ringSprite(rx, ry) {
  const cache = art().rings;
  const key = `${rx}|${ry}`;
  let c = cache.get(key);
  if (c) return c;
  const w = rx * 2 + 3;
  const h = ry * 2 + 3;
  c = canvas(w, h);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  const steps = Math.max(16, Math.round((rx + ry) * 3));
  let last = '';
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = Math.round(rx + 1 + Math.cos(a) * rx);
    const y = Math.round(ry + 1 + Math.sin(a) * ry);
    const k = `${x},${y}`;
    if (k === last) continue;
    last = k;
    // The near side of a ring catches more light than the far side.
    g.globalAlpha = Math.sin(a) > 0.2 ? 1 : 0.6;
    g.fillRect(x, y, 1, 1);
  }
  if (cache.size > 400) cache.clear();
  cache.set(key, c);
  return c;
}

// A log's picture three ways: dry (its own), wet (darkened, bluer), and under
// the water (seen dimly through it). Made once per picture.
function logLooks(sprite) {
  const cache = art().logs;
  let looks = cache.get(sprite);
  if (looks) return looks;
  const tint = (color) => {
    const c = canvas(sprite.width, sprite.height);
    const g = c.getContext('2d');
    g.drawImage(sprite, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  };
  looks = { dry: sprite, wet: tint('rgba(12, 28, 58, 0.42)'), under: tint('rgba(8, 18, 34, 0.74)') };
  cache.set(sprite, looks);
  return looks;
}

export function makeLakeLife(scene) {
  if (scene.spire || scene.roomData?.area !== 'stillwater') return null;
  return new LakeLife(scene);
}

class LakeLife {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.ready = false;
    this.rings = [];
    this.drops = [];
    this.bubbles = [];
    this.swirls = [];
    this.bulges = [];
    this.plumes = [];
    this.foams = [];
    this.ghosts = [];
    this.logs = new Map();
    this.reeds = new Map();
    this.walk = new Map();
    this.drips = [];
    this.fish = [];
    this.schools = [];
    this.laps = [];
    this.lastT = null;
    this.wrapProps();
  }

  get t() {
    return this.scene.time;
  }

  // --- Setting up (once, the first time the room is drawn: the masks need its picture) ---

  build() {
    this.ready = true;
    const room = this.room;
    const tw = room.width;
    const th = room.height;
    const pw = tw * T;
    const ph = th * T;
    this.pw = pw;
    this.ph = ph;
    const tile = (x, y) => room.tileAt(x, y);
    const nearWater = (x, y) => {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (WATER_TILES.has(tile(x + dx, y + dy))) return true;
      return false;
    };
    // Which pixels are water (1 deep, 2 shallows), read off the room's own
    // picture so the masks follow the blended, ragged shores.
    let data = null;
    try { data = room.background.getContext('2d').getImageData(0, 0, pw, ph).data; } catch { data = null; }
    const kind = new Uint8Array(pw * ph);
    this.deepTiles = [];
    this.shallowTiles = [];
    let any = false;
    for (let ty = 0; ty < th; ty++) {
      for (let tx = 0; tx < tw; tx++) {
        const ch = tile(tx, ty);
        const water = WATER_TILES.has(ch);
        if (water) (DEEP_TILES.has(ch) ? this.deepTiles : this.shallowTiles).push([tx, ty]);
        if (!water && !(SHORE_TILES.has(ch) && nearWater(tx, ty))) continue;
        for (let py = 0; py < T; py++) {
          for (let px = 0; px < T; px++) {
            const x = tx * T + px;
            const y = ty * T + py;
            const i = y * pw + x;
            if (!data) { if (water) kind[i] = DEEP_TILES.has(ch) ? 1 : 2; continue; }
            const r = data[i * 4];
            const g = data[i * 4 + 1];
            const b = data[i * 4 + 2];
            const deepish = r + g + b < 150 && b > r;
            const shallowish = g - r > 22 && b > g && b - r > 40;
            if (DEEP_TILES.has(ch)) kind[i] = deepish || shallowish ? 1 : 0;
            else if (ch === ';') kind[i] = shallowish || deepish ? 2 : 0;
            else kind[i] = deepish ? 1 : shallowish ? 2 : 0;
            if (kind[i]) any = true;
          }
        }
      }
    }
    this.kind = kind;
    this.hasWater = any;
    // How far each water pixel is from the shore (for the lapping), out to 5.
    const dist = new Uint8Array(pw * ph).fill(255);
    const queue = new Int32Array(pw * ph);
    let head = 0;
    let tail = 0;
    for (let i = 0; i < pw * ph; i++) {
      if (kind[i]) continue;
      const x = i % pw;
      const y = (i - x) / pw;
      // Only land that touches water starts the count.
      if ((x > 0 && kind[i - 1]) || (x < pw - 1 && kind[i + 1]) || (y > 0 && kind[i - pw]) || (y < ph - 1 && kind[i + pw])) { dist[i] = 0; queue[tail++] = i; }
    }
    while (head < tail) {
      const i = queue[head++];
      const d = dist[i];
      if (d >= 5) continue;
      const x = i % pw;
      for (const j of [x > 0 ? i - 1 : -1, x < pw - 1 ? i + 1 : -1, i - pw, i + pw]) {
        if (j < 0 || j >= pw * ph || !kind[j] || dist[j] <= d + 1) continue;
        dist[j] = d + 1;
        queue[tail++] = j;
      }
    }
    // The masks, as pictures the size of the room.
    const mask = (fill) => {
      const c = canvas(pw, ph);
      const g = c.getContext('2d');
      const img = g.createImageData(pw, ph);
      for (let i = 0; i < pw * ph; i++) {
        const a = fill(i);
        if (!a) continue;
        img.data[i * 4] = 255; img.data[i * 4 + 1] = 255; img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = a;
      }
      g.putImageData(img, 0, 0);
      return c;
    };
    // Rock faces standing over the water catch the light thrown up off it.
    const wallGlow = new Uint8Array(pw * ph);
    for (let ty = 0; ty < th; ty++) {
      for (let tx = 0; tx < tw; tx++) {
        if (!WALL_TILES.has(tile(tx, ty))) continue;
        let below = 0;
        while (below < 3 && WALL_TILES.has(tile(tx, ty + below + 1))) below++;
        if (!WATER_TILES.has(tile(tx, ty + below + 1))) continue;
        for (let py = 0; py < T; py++) {
          const up = (below * T + (T - 1 - py)) / (3 * T);
          const a = Math.round(110 * (1 - up) ** 1.6);
          for (let px = 0; px < T; px++) wallGlow[(ty * T + py) * pw + tx * T + px] = a;
        }
      }
    }
    this.maskAll = mask((i) => (kind[i] ? 255 : 0));
    this.maskLight = mask((i) => (kind[i] === 2 ? 255 : kind[i] === 1 ? (dist[i] <= 5 ? 120 : 62) : wallGlow[i]));
    this.shore = [1, 2, 3].map((band) => mask((i) => (kind[i] && (band === 3 ? dist[i] >= 3 && dist[i] <= 4 : dist[i] === band) ? 255 : 0)));
    this.dist = dist;

    // Offscreen layers, one screen big.
    this.layerA = canvas(W, H);
    this.layerB = canvas(W, H);
    this.layerC = canvas(W, H);
    for (const c of [this.layerA, this.layerB, this.layerC]) c.getContext('2d').imageSmoothingEnabled = false;

    this.placeLife();
  }

  // Tiles of open water with room round them (for the fish): how many tiles to the nearest shore.
  openness(tx, ty) {
    let r = 0;
    while (r < 4) {
      const n = r + 1;
      let open = true;
      for (let dy = -n; dy <= n && open; dy++) for (let dx = -n; dx <= n && open; dx++) if (!DEEP_TILES.has(this.room.tileAt(tx + dx, ty + dy))) open = false;
      if (!open) break;
      r = n;
    }
    return r;
  }

  placeLife() {
    const room = this.room;
    const id = [...(this.scene.roomData.id ?? 'lake')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
    // Fish, deep down, wherever there's open water enough to turn in.
    const roomy = this.deepTiles.map(([tx, ty]) => ({ tx, ty, r: this.openness(tx, ty) })).filter((w) => w.r >= 1);
    const fishCount = Math.min(9, Math.round(roomy.length / 30));
    for (let i = 0; i < fishCount; i++) {
      const w = roomy[Math.floor(h2(i, id, 1) * roomy.length)];
      const reach = (w.r + 0.3) * T;
      this.fish.push({
        x: (w.tx + 0.5) * T, y: (w.ty + 0.5) * T, rx: reach * (0.6 + 0.4 * h2(i, id, 2)), ry: reach * (0.35 + 0.3 * h2(i, id, 3)),
        speed: (0.1 + 0.12 * h2(i, id, 4)) * (h2(i, id, 5) < 0.5 ? 1 : -1), phase: h2(i, id, 6) * 6.3,
        size: h2(i, id, 7) < 0.25 ? 9 : h2(i, id, 7) < 0.7 ? 7 : 5, kiss: 7 + h2(i, id, 8) * 9,
      });
    }
    // Fry in the shallows, in little schools.
    const schoolCount = Math.min(6, Math.round(this.shallowTiles.length / 14));
    for (let i = 0; i < schoolCount; i++) {
      const [tx, ty] = this.shallowTiles[Math.floor(h2(i, id, 11) * this.shallowTiles.length)];
      this.schools.push({ hx: (tx + 0.5) * T, hy: (ty + 0.5) * T, x: (tx + 0.5) * T, y: (ty + 0.5) * T, a: h2(i, id, 12) * 6.3, scare: 0, sx: 0, sy: 0, n: 3 + Math.floor(h2(i, id, 13) * 3) });
    }
    // Drips off the roof: over the water mostly, a few onto the stone.
    const water = [...this.deepTiles, ...this.shallowTiles];
    const dripCount = Math.min(22, Math.max(water.length ? 4 : 0, Math.round(water.length / 22)));
    for (let i = 0; i < dripCount; i++) {
      const [tx, ty] = water[Math.floor(h2(i, id, 21) * water.length)];
      this.drips.push({ x: tx * T + 3 + Math.floor(h2(i, id, 22) * 10), y: ty * T + 4 + Math.floor(h2(i, id, 23) * 9), period: 3.5 + h2(i, id, 24) * 6, phase: h2(i, id, 25) * 9, fall: 46 + h2(i, id, 26) * 40, water: true, last: -1 });
    }
    // On a stair or a shore with no water to speak of: drips onto the stone.
    if (!water.length) {
      for (let ty = 0, n = 0; ty < room.height && n < 6; ty++) {
        for (let tx = 0; tx < room.width && n < 6; tx++) {
          const ch = room.tileAt(tx, ty);
          if ((ch === '.' || ch === 'q') && h2(tx, ty, id) < 0.06) {
            this.drips.push({ x: tx * T + 4 + Math.floor(h2(tx, ty, 3) * 8), y: ty * T + 6 + Math.floor(h2(tx, ty, 4) * 8), period: 4 + h2(tx, ty, 5) * 5, phase: h2(tx, ty, 6) * 9, fall: 40 + h2(tx, ty, 7) * 30, water: false, last: -1 });
            n++;
          }
        }
      }
    }
    // Things standing in the water that the lake laps round: pillars and broken pillars,
    // the sunken pillar tops, and Gubb's punt.
    for (let ty = 0; ty < room.height; ty++) {
      for (let tx = 0; tx < room.width; tx++) {
        const ch = room.tileAt(tx, ty);
        if ((ch === 'I' || ch === 'J') && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => DEEP_TILES.has(room.tileAt(tx + dx, ty + dy)))) {
          this.laps.push({ x: tx * T + 8, y: ty * T + 14, rx: 7, period: 3.2 + h2(tx, ty, 31) * 2.5, phase: h2(tx, ty, 32) * 5 });
        }
      }
    }
    for (const p of room.allProps) {
      if (p.look === 'sunken_pillar_top' || p.baseLook === 'sunken_pillar_top') this.laps.push({ x: p.x + 8, y: p.y + 13, rx: 6, period: 3 + h2(p.x, p.y, 33) * 2, phase: h2(p.x, p.y, 34) * 5 });
      if (p.baseLook === 'bf_punt') this.laps.push({ x: p.x + 8, y: p.y + 13, rx: 14, period: 2.6, phase: 0, prop: p });
    }
    // Specks floating on the surface, and glowing specks drifting under it.
    this.specks = Array.from({ length: Math.min(90, Math.round(water.length * 0.4)) }, (_, i) => ({ x: h2(i, id, 41) * this.pw, y: h2(i, id, 42) * this.ph, k: h2(i, id, 43) }));
    this.glow = Array.from({ length: Math.min(80, Math.round(this.deepTiles.length * 0.25)) }, (_, i) => ({ x: h2(i, id, 51) * this.pw, y: h2(i, id, 52) * this.ph, k: h2(i, id, 53) }));
    // Mist lying on the water.
    const deep = this.deepTiles;
    this.mist = deep.length ? Array.from({ length: Math.min(16, Math.round(deep.length / 14) + 2) }, (_, i) => {
      const [tx, ty] = deep[Math.floor(h2(i, id, 61) * deep.length)];
      return { x: (tx + 0.5) * T, y: (ty + 0.5) * T, w: 90 + h2(i, id, 62) * 90, h: 14 + h2(i, id, 63) * 12, k: h2(i, id, 64) };
    }) : [];
    this.fog = this.scene.roomData.fog ?? 0.15;
  }

  // The logs and the reeds draw themselves through us (their place among the
  // people in front of and behind them is kept: only the picture changes).
  wrapProps() {
    for (const p of this.room.allProps) this.wrap(p);
  }

  wrap(p) {
    if (p.lakeWrapped) return;
    const base = Object.getPrototypeOf(p).draw;
    if (p.log && (p.baseLook === 'roll_log' || p.look === 'roll_log')) {
      p.lakeWrapped = true;
      p.draw = (ctx, camera) => { if (!this.drawLogProp(p, ctx, camera)) base.call(p, ctx, camera); };
    } else if (p.animation === 'glow_reeds' || p.animation === 'glow_reeds_tall') {
      p.lakeWrapped = true;
      p.draw = (ctx, camera) => { if (!this.drawReed(p, ctx, camera)) base.call(p, ctx, camera); };
    }
  }

  // --- Each frame ---

  update(dt) {
    if (!this.ready) this.build();
    const t = this.t;
    if (this.lastT === null) this.lastT = t;
    const before = this.lastT;
    this.lastT = t;
    // Logs made since (a felled one, a bridge put back): wrapped too.
    for (const p of this.room.allProps) if (p.log && !p.lakeWrapped) this.wrap(p);
    this.watchLogs(t);
    this.watchWalkers(dt, t);
    this.updateReeds(dt);
    this.updateSchools(dt);
    this.fallDrips(before, t);
    this.kissFish(before, t);
    this.lapThings(before, t);
    this.updateShows(before, t);
    this.updateBits(dt, t);
  }

  // A log going in, or let go by a reset, at the moment room.js says.
  watchLogs(t) {
    for (const log of this.room.allProps) {
      if (!log.log || !log.lakeWrapped) continue;
      let st = this.logs.get(log);
      if (!st) {
        st = { sunk: log.sunk, at: log.sunk ? { x: log.x, y: log.y } : null, show: null, spring: 0, vel: 0, phase: h2(log.x, log.y, 5) * 6, dir: [0, 0], load: 0, wetUntil: 0 };
        this.logs.set(log, st);
      }
      if (log.slide) {
        st.dir = [log.slide.dx ?? 0, log.slide.dy ?? 0];
        if (log.slide.sink && !st.entering) {
          st.entering = true;
          // The front edge meeting the water: the first spray.
          this.spray(log.slide.toX + 8 - st.dir[0] * 7, log.slide.toY + 10 - st.dir[1] * 5, 5, st.dir, 0.6);
        }
      }
      if (!log.sunk) log.dryLook = log.sprite;
      if (!st.sunk && log.sunk) this.startSink(log, st, t);
      else if (st.sunk && !log.sunk) this.letGo(log, st, t);
      st.sunk = log.sunk;
      if (!log.slide) st.entering = false;
    }
  }

  startSink(log, st, t) {
    st.at = { x: log.x, y: log.y };
    st.show = { kind: 'sink', t0: t, fired: new Set() };
    const cx = log.x + 8;
    const cy = log.y + 10;
    // The hit: a plume of water thrown up, a crown of drops, foam, the surface
    // heaving, the first big ring, and the ground jolting a pixel.
    this.spray(cx, cy, 22, st.dir, 1.1);
    this.plumes.push({ x: cx, y: log.y + 13, t0: t, life: 0.55, big: 1 });
    this.foams.push({ x: cx, y: cy, t0: t, life: 2.4, w: 13, h: 6 });
    this.bulges.push({ x: cx, y: cy, t0: t, life: 0.9 });
    this.scene.shakeCamera?.(1, 0.16);
    this.ring(cx, cy, 0, { life: 1.3, grow: 30, a: 0.75, log: true });
    this.ring(cx, cy, 0.12, { life: 1.6, grow: 22, a: 0.55, log: true });
    sfx('lakeSplash');
  }

  letGo(log, st, t) {
    if (st.at) {
      const looks = logLooks(this.dryLook(log));
      this.ghosts.push({ x: st.at.x, y: st.at.y, t0: t, looks, phase: st.phase, fired: new Set() });
      sfx('lakeGlug');
    }
    // Back home, dripping.
    st.at = null;
    st.show = null;
    st.wetUntil = t + 4.5;
  }

  // The log's own (dry) picture, even for one that was made already sunk.
  dryLook(log) {
    if (!log.dryLook) {
      if (!log.sunk) log.dryLook = log.sprite;
      else {
        const now = log.look;
        log.setLook();
        log.dryLook = log.sprite;
        log.setLook(now);
      }
    }
    return log.dryLook;
  }

  // The sunk logs (and their tiles), for who's standing on what.
  sunkAt(tx, ty) {
    for (const [log, st] of this.logs) if (log.sunk && !log.hidden && log.x === tx * T && log.y === ty * T) return st;
    return null;
  }

  // How far down a sunk log is riding just now (from its dry height), and its tilt.
  logPose(log, st, t) {
    let depth = REST_DEPTH;
    let slope = 0;
    const show = st.show;
    if (show) {
      const s = t - show.t0;
      depth = track(SINK_DEPTH, s);
      const tip = (st.dir[0] || 0) * 2.4;
      slope = tip * Math.exp(-1.6 * s) * Math.cos(5.5 * s) + 1.1 * Math.exp(-1.3 * s) * Math.sin(8.5 * s);
    } else {
      // Riding the water: a slow bob, and a slower roll.
      depth = REST_DEPTH + 0.6 * Math.sin(t * 1.15 + st.phase);
      slope = 0.55 * Math.sin(t * 0.7 + st.phase * 2);
    }
    depth += st.spring;
    return { depth, slope };
  }

  watchWalkers(dt, t) {
    const scene = this.scene;
    const room = this.room;
    const walkers = scene.walkers?.() ?? [scene.player];
    const seen = new Set();
    for (const [, st] of this.logs) st.loadNow = 0;
    for (const body of walkers) {
      if (!body || body.hidden || body.tucked) continue;
      seen.add(body);
      let w = this.walk.get(body);
      if (!w) { w = { x: body.x, y: body.y, stride: 0, idle: 0, onLog: null, edge: 0 }; this.walk.set(body, w); }
      const moved = Math.hypot(body.x - w.x, body.y - w.y);
      w.x = body.x;
      w.y = body.y;
      const up = (body.ground ?? 0) > 0 || body.isAirborne || (body.z ?? 0) > 0.5;
      const tx = Math.floor(body.x / T);
      const ty = Math.floor((body.y - 1) / T);
      const ch = room.tileAt(tx, ty);
      // Standing on a sunk log: it takes the weight, and you ride it.
      const log = up ? null : this.sunkAt(tx, ty);
      if (log) {
        log.loadNow += 1;
        if (w.onLog !== log) { log.vel += 9; this.ring(body.x, body.y - 2, 0, { life: 1.1, grow: 16, a: 0.5, log: true }); }
      }
      w.onLog = log;
      if (up) { w.stride = 0; continue; }
      const moving = moved > 0.05;
      if (moving) w.stride += moved;
      const wading = ch === ';';
      const deep = DEEP_TILES.has(ch) && !log;
      if (wading || deep) {
        if (moving && w.stride > (deep ? 6 : 9)) {
          w.stride = 0;
          // Each step in the shallows: a ring round the feet and a flick of drops ahead.
          this.ring(body.x, body.y - 1, 0, { life: 1.0, grow: deep ? 16 : 12, a: deep ? 0.55 : 0.6 });
          if (!deep) this.spray(body.x, body.y - 1, 2 + Math.floor(Math.random() * 2), [0, 0], 0.35);
        }
        w.idle = moving ? 0 : w.idle + dt;
        // Standing still in the water: now and then a slow ring.
        if (!moving && w.idle > 1.6) { w.idle = 0; this.ring(body.x, body.y - 1, 0, { life: 1.6, grow: 9, a: 0.4 }); }
      } else if (moving && w.stride > 12) {
        w.stride = 0;
        // Walking along the edge: a little ring where the water meets your foot.
        const near = this.waterNear(body.x, body.y - 2, 6);
        if (near) this.ring(near.x, near.y, 0, { life: 0.9, grow: 8, a: 0.4 });
      }
    }
    for (const body of this.walk.keys()) if (!seen.has(body)) this.walk.delete(body);
    // The logs spring under their load, and the riders go down with them.
    for (const [, st] of this.logs) {
      const target = st.loadNow * 1.2;
      st.vel += (target - st.spring) * 70 * dt;
      st.vel *= Math.exp(-6 * dt);
      st.spring += st.vel * dt;
    }
    for (const body of walkers) {
      const w = this.walk.get(body);
      if (!w?.onLog) continue;
      const log = [...this.logs.entries()].find(([, st]) => st === w.onLog)?.[0];
      if (!log) continue;
      const { depth } = this.logPose(log, w.onLog, t);
      body.sag = (body.sag ?? 0) + Math.round(depth - REST_DEPTH + 0.6);
    }
  }

  // The nearest water pixel within `r` of a point, if any.
  waterNear(x, y, r) {
    if (!this.kind) return null;
    const pw = this.pw;
    let best = null;
    for (let dy = -r; dy <= r; dy += 2) {
      for (let dx = -r; dx <= r; dx += 2) {
        const px = Math.round(x + dx);
        const py = Math.round(y + dy);
        if (px < 0 || py < 0 || px >= pw || py >= this.ph || !this.kind[py * pw + px]) continue;
        const d = dx * dx + dy * dy;
        if (!best || d < best.d) best = { x: px, y: py, d };
      }
    }
    return best;
  }

  updateReeds(dt) {
    const walkers = this.scene.walkers?.() ?? [this.scene.player];
    for (const p of this.room.props) {
      if (!p.lakeWrapped || p.log) continue;
      let r = this.reeds.get(p);
      if (!r) { r = { lean: 0, vel: 0, brushed: 0 }; this.reeds.set(p, r); }
      const cx = p.x + 8;
      const cy = p.y + T;
      let target = 0;
      for (const b of walkers) {
        if (!b || b.hidden) continue;
        const dx = cx - b.x;
        const dy = cy - b.y;
        if (Math.abs(dy) > 12 || Math.abs(dx) > 15) continue;
        target += Math.sign(dx || 1) * 3.2 * (1 - Math.abs(dx) / 15) * (1 - Math.abs(dy) / 14);
        // Brushed hard: a rustle, a ring at the root, and a seed of light let go.
        if (Math.abs(dx) < 9 && Math.abs(dy) < 8 && this.t - r.brushed > 1.4) {
          r.brushed = this.t;
          sfx('reedBrush');
          this.ring(cx, cy - 2, 0, { life: 1.0, grow: 10, a: 0.4 });
          this.drops.push({ x: cx + (Math.random() * 8 - 4), y: cy, z: 22 + Math.random() * 6, vx: Math.random() * 6 - 3, vy: -2, vz: 6, g: -1, life: 2.2, age: 0, seed: true });
        }
      }
      r.vel += (Math.max(-4, Math.min(4, target)) - r.lean) * 60 * dt;
      r.vel *= Math.exp(-5 * dt);
      r.lean += r.vel * dt;
    }
  }

  updateSchools(dt) {
    const walkers = this.scene.walkers?.() ?? [this.scene.player];
    for (const s of this.schools) {
      // Somebody wading close: they dart away, then drift home.
      let fx = 0;
      let fy = 0;
      for (const b of walkers) {
        if (!b || b.hidden) continue;
        const dx = s.x - b.x;
        const dy = s.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < 28 && d > 0.1) { fx += (dx / d) * (28 - d); fy += (dy / d) * (28 - d); }
      }
      if (fx || fy) s.scare = 1;
      s.scare = Math.max(0, s.scare - dt * 0.5);
      s.a += dt * (0.5 + s.scare * 3);
      const tx = s.hx + Math.cos(s.a) * 7 + fx * 0.9;
      const ty = s.hy + Math.sin(s.a * 1.3) * 4 + fy * 0.6;
      const k = 1 - Math.exp(-dt * (1.5 + s.scare * 6));
      const nx = s.x + (tx - s.x) * k;
      const ny = s.y + (ty - s.y) * k;
      // Only through water.
      if (this.isWater(nx, ny)) { s.x = nx; s.y = ny; }
    }
  }

  isWater(x, y) {
    const px = Math.round(x);
    const py = Math.round(y);
    return px >= 0 && py >= 0 && px < this.pw && py < this.ph && this.kind[py * this.pw + px] > 0;
  }

  fallDrips(before, t) {
    const player = this.scene.player;
    for (const d of this.drips) {
      const n = Math.floor((t + d.phase) / d.period);
      if (n === d.last) continue;
      const first = d.last === -1;
      d.last = n;
      if (first) continue;
      // It lands: a ring and a crown on water, a dark spot and a scatter on stone.
      if (d.water && this.isWater(d.x, d.y)) {
        this.ring(d.x, d.y, 0, { life: 1.4, grow: 11, a: 0.65 });
        this.ring(d.x, d.y, 0.22, { life: 1.2, grow: 7, a: 0.4 });
        this.spray(d.x, d.y, 3, [0, 0], 0.4);
        this.plumes.push({ x: d.x, y: d.y, t0: this.t, life: 0.3, big: 0 });
      } else {
        this.bits(d.x, d.y, 3);
        this.ghosts.push({ spot: true, x: d.x, y: d.y, t0: t });
      }
      const cam = this.scene.camera;
      const onScreen = d.x > cam.x && d.x < cam.x + W && d.y > cam.y && d.y < cam.y + H;
      if (onScreen && player && Math.hypot(d.x - player.x, d.y - player.y) < 6 * T) sfx('lakeDrip');
    }
  }

  // A fish coming up under the surface, now and then: a little ring where it touched.
  kissFish(before, t) {
    for (const f of this.fish) {
      const n = Math.floor((t + f.phase * 3) / f.kiss);
      if (f.lastKiss === undefined) { f.lastKiss = n; continue; }
      if (n === f.lastKiss) continue;
      f.lastKiss = n;
      const { x, y } = this.fishAt(f, t);
      if (!this.isWater(x, y)) continue;
      f.rose = t;
      this.ring(x, y, 0, { life: 1.5, grow: 10, a: 0.55 });
      this.ring(x, y, 0.3, { life: 1.3, grow: 6, a: 0.35 });
    }
  }

  fishAt(f, t) {
    const a = f.phase + t * f.speed * 2.2;
    return { x: f.x + Math.cos(a) * f.rx, y: f.y + Math.sin(a * 1) * f.ry + Math.sin(a * 3) * 2, a };
  }

  lapThings(before, t) {
    for (const l of this.laps) {
      if (l.prop && (l.prop.hidden || !this.room.props.includes(l.prop))) continue;
      const n = Math.floor((t + l.phase) / l.period);
      if (l.last === undefined) { l.last = n; continue; }
      if (n === l.last) continue;
      l.last = n;
      this.ring(l.x, l.y, 0, { life: 2.2, grow: 10, a: 0.4, base: l.rx });
    }
    // A sunk log at rest laps too.
    for (const [log, st] of this.logs) {
      if (!log.sunk || log.hidden || st.show) continue;
      const n = Math.floor((t + st.phase) / 2.8);
      if (st.lapN === undefined) { st.lapN = n; continue; }
      if (n === st.lapN) continue;
      st.lapN = n;
      this.ring(log.x + 8, log.y + 11, 0, { life: 2.0, grow: 9, a: 0.4, log: true });
      if (Math.random() < 0.35) this.bubble(log.x + 8 + (Math.random() * 18 - 9), log.y + 12 + Math.random() * 3, t);
    }
  }

  // The sinking shows' timed parts: rings, bubbles, the swirl, and the sounds.
  updateShows(before, t) {
    const at = (show, s, key) => {
      if (show.fired.has(key) || t - show.t0 < s) return false;
      show.fired.add(key);
      return true;
    };
    for (const st of this.logs.values()) {
      const show = st.show;
      if (!show) continue;
      const s = t - show.t0;
      const cx = st.at.x + 8;
      const cy = st.at.y + 11;
      if (at(show, 0.16, 'glug')) sfx('lakeGlug');
      if (at(show, 0.95, 'lap')) sfx('lakeLapping');
      if (at(show, 1.9, 'plop')) sfx('lakePlop');
      // A ring off the log every so often while it's settling.
      for (const r of [0.45, 0.85, 1.25, 1.7, 2.2]) if (at(show, r, `ring${r}`)) this.ring(cx, cy, 0, { life: 1.6, grow: 24 - r * 5, a: 0.55 - r * 0.12, log: true });
      // Bubbles: thick at first, then a few, then the last ones.
      const rate = s < 1.2 ? 9 : s < 2.3 ? 3 : 0;
      if (rate && Math.random() < rate * (t - before)) this.bubble(cx + (Math.random() * 20 - 10), cy + (Math.random() * 6 - 2), t);
      if (at(show, 1.7, 'swirl')) this.swirls.push({ x: cx, y: cy, t0: t, life: 1.3, r: 11 });
      if (at(show, 2.3, 'last')) { this.bubble(cx - 3, cy + 2, t); this.bubble(cx + 4, cy + 1, t + 0.2); }
      if (s > 2.6) st.show = null;
    }
    for (const g of this.ghosts) {
      if (g.spot) continue;
      const s = t - g.t0;
      const cx = g.x + 8;
      const cy = g.y + 11;
      if (s < 1.2 && Math.random() < 10 * (t - before)) this.bubble(cx + (Math.random() * 16 - 8), cy + (Math.random() * 5 - 2), t);
      if (!g.fired.has('swirl') && s > 0.9) { g.fired.add('swirl'); this.swirls.push({ x: cx, y: cy, t0: t, life: 1.6, r: 12 }); }
      if (!g.fired.has('ring') && s > 0.5) { g.fired.add('ring'); this.ring(cx, cy, 0, { life: 1.6, grow: 22, a: 0.6, log: true }); }
      if (!g.fired.has('plop') && s > 1.35) { g.fired.add('plop'); sfx('lakePlop'); this.ring(cx, cy, 0, { life: 1.2, grow: 8, a: 0.5 }); }
    }
    this.ghosts = this.ghosts.filter((g) => t - g.t0 < (g.spot ? 2.5 : 2.6));
  }

  updateBits(dt, t) {
    // Drops in the air: up, over and down; where they come down on water, a pinprick ring.
    for (const d of this.drops) {
      d.age += dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vz += (d.g ?? 260) * -dt;
      d.z += d.vz * dt;
      if (d.seed) continue;
      if (d.z <= 0) {
        d.dead = true;
        // On water, a pinprick ring; on the stone, a wet spot drying.
        if (this.isWater(d.x, d.y)) { if (Math.random() < 0.6) this.ring(d.x, d.y, 0, { life: 0.6, grow: 4, a: 0.45 }); } else if (!d.grit) this.ghosts.push({ spot: true, x: d.x, y: d.y, t0: t, small: true });
      }
    }
    this.drops = this.drops.filter((d) => !d.dead && d.age < d.life);
    if (this.drops.length > 160) this.drops.splice(0, this.drops.length - 160);
    this.rings = this.rings.filter((r) => t - r.t0 < r.life + r.delay);
    if (this.rings.length > 120) this.rings.splice(0, this.rings.length - 120);
    this.bubbles = this.bubbles.filter((b) => t - b.t0 < b.life + 0.15);
    this.swirls = this.swirls.filter((s) => t - s.t0 < s.life);
    this.bulges = this.bulges.filter((b) => t - b.t0 < b.life);
    this.plumes = this.plumes.filter((p) => t - p.t0 < p.life);
    this.foams = this.foams.filter((f) => t - f.t0 < f.life);
    if (this.ghosts.length > 80) this.ghosts = this.ghosts.filter((g) => !g.spot || t - g.t0 < 1);
  }

  ring(x, y, delay, { life = 1.2, grow = 12, a = 0.5, log = false, base = 1 } = {}) {
    this.rings.push({ x, y, t0: this.t, delay, life, grow, a, log, base });
  }

  bubble(x, y, t) {
    if (!this.isWater(x, y)) return;
    this.bubbles.push({ x, y, t0: t, life: 0.45 + Math.random() * 0.5, size: Math.random() < 0.45 ? 2 : 1 });
  }

  // Drops thrown up out of the water, leaning away from where it was hit from.
  spray(x, y, n, [dx, dy], power) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (8 + Math.random() * 22) * power;
      this.drops.push({ x: x + Math.cos(a) * 4, y: y + Math.sin(a) * 2, z: 1, vx: Math.cos(a) * sp + dx * 10 * power, vy: Math.sin(a) * sp * 0.5 + dy * 6 * power, vz: (40 + Math.random() * 45) * power, life: 2, age: 0 });
    }
  }

  // Grit and drops scattering off the stone where a drip lands.
  bits(x, y, n) {
    for (let i = 0; i < n; i++) this.drops.push({ x, y, z: 0.5, vx: Math.random() * 30 - 15, vy: Math.random() * 10 - 5, vz: 18 + Math.random() * 14, life: 1, age: 0, grit: true });
  }

  // --- Drawing: under the surface ---

  drawUnder(ctx) {
    if (!this.ready) this.build();
    // (A log that sank or was let go since the update, in this same frame, starts now.)
    this.watchLogs(this.t);
    if (!this.hasWater) return;
    const t = this.t;
    const cam = this.scene.camera;
    const cx = Math.round(cam.x);
    const cy = Math.round(cam.y);
    const A = this.layerA.getContext('2d');
    // Caustic light: two frames of the net, crossfading, sliding slowly, on the
    // shallows' sand (bright), the deep water (faint) and the rock over it.
    const frames = art().caustics;
    const f = (t * 2.2) % frames.length;
    const i0 = Math.floor(f);
    const k = f - i0;
    A.globalCompositeOperation = 'source-over';
    A.clearRect(0, 0, W, H);
    for (const [frame, alpha, sx, sy] of [[frames[i0], 1 - k, 3, 1.4], [frames[(i0 + 1) % frames.length], k, 3, 1.4], [frames[(i0 + 4) % frames.length], 0.45, -2.2, 2.6]]) {
      A.globalAlpha = alpha;
      A.fillStyle = pattern(A, frame);
      A.save();
      A.translate(wrapMod(Math.round(-cx + t * sx), 64) - 64, wrapMod(Math.round(-cy + t * sy), 64) - 64);
      A.fillRect(0, 0, W + 128, H + 128);
      A.restore();
    }
    A.globalAlpha = 1;
    A.globalCompositeOperation = 'destination-in';
    A.drawImage(this.maskLight, -cx, -cy);
    A.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.16 + 0.04 * Math.sin(t * 0.4);
    ctx.drawImage(this.layerA, 0, 0);
    ctx.restore();

    // Things in the water: fish, fry, glowing specks.
    const B = this.layerB.getContext('2d');
    B.globalCompositeOperation = 'source-over';
    B.clearRect(0, 0, W, H);
    for (const fish of this.fish) this.drawFish(B, fish, t, cx, cy);
    for (const s of this.schools) {
      const x = Math.round(s.x - cx);
      const y = Math.round(s.y - cy);
      if (x < -10 || y < -10 || x > W + 10 || y > H + 10) continue;
      for (let j = 0; j < s.n; j++) {
        const ox = Math.round(Math.cos(j * 2.1 + s.a * 1.7) * (2 + j));
        const oy = Math.round(Math.sin(j * 1.7 + s.a * 1.3) * (1 + j * 0.6));
        B.fillStyle = 'rgba(16, 30, 40, 0.65)';
        B.fillRect(x + ox, y + oy, 2, 1);
        B.fillStyle = 'rgba(140, 190, 200, 0.35)';
        B.fillRect(x + ox, y + oy - 1, 1, 1);
      }
    }
    for (const g of this.glow) {
      const x = Math.round(((g.x + Math.sin(t * 0.13 + g.k * 20) * 14 + t * (1 + g.k * 2)) % this.pw) - cx);
      const y = Math.round(g.y + Math.cos(t * 0.11 + g.k * 30) * 8 - cy);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const pulse = 0.5 + 0.5 * Math.sin(t * (0.8 + g.k) + g.k * 40);
      if (pulse < 0.2) continue;
      B.fillStyle = `rgba(120, 240, 214, ${(0.25 + 0.55 * pulse).toFixed(3)})`;
      B.fillRect(x, y, 1, 1);
      if (pulse > 0.85 && g.k < 0.4) { B.fillStyle = 'rgba(120, 240, 214, 0.18)'; B.fillRect(x - 1, y, 3, 1); B.fillRect(x, y - 1, 1, 3); }
    }
    B.globalCompositeOperation = 'destination-in';
    B.drawImage(this.maskAll, -cx, -cy);
    B.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.layerB, 0, 0);
  }

  // A pale blind fish, deep down: a long body that bends as it swims, a
  // flicking tail. It shows brighter when it comes up near the top.
  drawFish(g, f, t, cx, cy) {
    const { x: wx, y: wy, a } = this.fishAt(f, t);
    const x = wx - cx;
    const y = wy - cy;
    if (x < -12 || y < -12 || x > W + 12 || y > H + 12) return;
    // Which way it's heading.
    const da = f.speed > 0 ? 1 : -1;
    const hx = -Math.sin(a) * f.rx * da;
    const hy = (Math.cos(a) * f.ry + Math.cos(a * 3) * 6) * da;
    const len = Math.hypot(hx, hy) || 1;
    const ux = hx / len;
    const uy = hy / len;
    const up = f.rose !== undefined ? clamp01(1 - (t - f.rose) / 1.5) : 0;
    const body = 0.16 + 0.22 * up;
    const n = f.size;
    for (let i = 0; i < n; i++) {
      const s = i / (n - 1);
      const bend = Math.sin(t * 7 + f.phase - s * 3) * s * 1.4;
      const px = Math.round(x - ux * (s - 0.35) * n - uy * bend);
      const py = Math.round(y - uy * (s - 0.35) * n * 0.6 + ux * bend * 0.6);
      const thick = s < 0.6 ? 2 : 1;
      g.fillStyle = `rgba(178, 206, 220, ${(body * (s < 0.85 ? 1 : 0.7)).toFixed(3)})`;
      g.fillRect(px, py, Math.abs(ux) > 0.5 ? 1 : thick, Math.abs(ux) > 0.5 ? thick : 1);
    }
    // Its shadow, a little further down and off to the side.
    g.fillStyle = `rgba(0, 0, 0, ${(0.12 + 0.1 * up).toFixed(3)})`;
    g.fillRect(Math.round(x - 2), Math.round(y + 3), 5, 1);
  }

  // --- Drawing: the surface ---

  drawFloor(ctx) {
    if (!this.ready) this.build();
    if (!this.hasWater) { this.drawSpots(ctx); return; }
    const t = this.t;
    const cam = this.scene.camera;
    const cx = Math.round(cam.x);
    const cy = Math.round(cam.y);
    const C = this.layerC.getContext('2d');
    C.globalCompositeOperation = 'source-over';
    C.clearRect(0, 0, W, H);
    const a = art();
    // The swell, and two layers of ripple lines sliding over each other.
    const tile = (img, alpha, sx, sy, size) => {
      C.globalAlpha = alpha;
      C.fillStyle = pattern(C, img);
      C.save();
      C.translate(wrapMod(Math.round(-cx + t * sx), size) - size, wrapMod(Math.round(-cy + t * sy), size) - size);
      C.fillRect(0, 0, W + size * 2, H + size * 2);
      C.restore();
    };
    tile(a.swell, 0.75 + 0.25 * Math.sin(t * 0.3), 2.2, 3.1, 128);
    tile(a.streaksA, 0.32 + 0.12 * Math.sin(t * 0.7), 4.5, 1.2, 64);
    tile(a.streaksB, 0.26 + 0.1 * Math.sin(t * 0.55 + 2), -3.1, 0.7, 64);
    C.globalAlpha = 1;

    // The water lapping at every shore: three bands, lit one after another as
    // each wave comes in, in patches that slide along.
    const L = this.layerA.getContext('2d');
    L.globalCompositeOperation = 'source-over';
    L.clearRect(0, 0, W, H);
    const wave = (t * 0.55) % 1;
    for (let b = 0; b < 3; b++) {
      const k = Math.max(0, Math.sin((wave - (2 - b) * 0.12) * Math.PI * 2));
      L.globalAlpha = (b === 0 ? 0.7 : b === 1 ? 0.45 : 0.22) * (0.35 + 0.65 * k);
      L.drawImage(this.shore[b], -cx, -cy);
    }
    L.globalAlpha = 1;
    L.globalCompositeOperation = 'destination-in';
    L.fillStyle = pattern(L, a.patches);
    L.save();
    L.translate(wrapMod(Math.round(-cx + t * 5), 64) - 64, wrapMod(Math.round(-cy + t * 1.5), 64) - 64);
    L.fillRect(0, 0, W + 128, H + 128);
    L.restore();
    L.globalCompositeOperation = 'source-over';
    C.globalAlpha = 0.55;
    C.drawImage(this.layerA, 0, 0);
    C.globalAlpha = 1;

    // Specks and fluff floating on the surface, drifting on a slow current.
    for (const s of this.specks) {
      const x = Math.round((((s.x + t * (1.2 + s.k * 1.5) + Math.sin(t * 0.2 + s.k * 30) * 6) % this.pw) + this.pw) % this.pw - cx);
      const y = Math.round(s.y + Math.sin(t * 0.17 + s.k * 50) * 5 - cy);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      C.fillStyle = s.k < 0.25 ? 'rgba(120, 170, 140, 0.7)' : s.k < 0.6 ? 'rgba(190, 210, 230, 0.55)' : 'rgba(150, 175, 205, 0.35)';
      C.fillRect(x, y, s.k < 0.12 ? 2 : 1, 1);
    }
    // Glints on the crests, here and there.
    for (let i = 0; i < 14; i++) {
      const period = 1.7 + (i % 5) * 0.37;
      const n = Math.floor((t + i * 0.61) / period);
      const local = ((t + i * 0.61) % period) / 0.5;
      if (local > 1) continue;
      const gx = Math.floor(hash(i * 7.1 + n * 3.3) * W);
      const gy = Math.floor(hash(i * 5.3 + n * 9.1) * H);
      const kk = Math.sin(local * Math.PI);
      C.fillStyle = `rgba(206, 232, 255, ${(0.6 * kk).toFixed(3)})`;
      C.fillRect(gx - (kk > 0.6 ? 1 : 0), gy, kk > 0.6 ? 3 : 1, 1);
    }
    // The water heaving up round a log as it hits.
    for (const b of this.bulges) {
      const k = (t - b.t0) / b.life;
      const sprite = glowSprite('150, 200, 240');
      const w = 30 + k * 26;
      const h = 14 + k * 10;
      C.globalAlpha = 0.5 * (1 - k);
      C.drawImage(sprite, b.x - cx - w / 2, b.y - cy - h / 2, w, h);
      C.globalAlpha = 0.35 * (1 - k);
      const r = ringSprite(Math.round(15 + k * 16), Math.round(6 + k * 7));
      C.drawImage(r, Math.round(b.x - cx - r.width / 2), Math.round(b.y - cy - r.height / 2));
    }
    // Foam: white flecks round where something hit, spreading and thinning out.
    for (const f of this.foams) {
      const k = (t - f.t0) / f.life;
      for (let i = 0; i < 34; i++) {
        const ang = hash(i * 3.7 + f.x) * Math.PI * 2;
        const rad = 0.35 + 0.65 * hash(i * 5.1 + f.y);
        const spread = 1 + k * 0.9;
        const x = Math.round(f.x + Math.cos(ang) * f.w * rad * spread - cx);
        const y = Math.round(f.y + Math.sin(ang) * f.h * rad * spread - cy);
        const fade = (1 - k) ** 1.5 * (hash(i * 9.3) < k ? 0 : 1);
        if (fade <= 0) continue;
        C.fillStyle = `rgba(226, 242, 255, ${(0.85 * fade).toFixed(3)})`;
        C.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
      }
    }
    // Rings.
    for (const r of this.rings) {
      const s = t - r.t0 - r.delay;
      if (s < 0) continue;
      const k = s / r.life;
      const grow = 1 - (1 - k) * (1 - k);
      const rx = Math.round((r.log ? 9 : r.base) + grow * r.grow);
      const ry = Math.max(1, Math.round((r.log ? 4 : r.base * 0.45) + grow * r.grow * 0.45));
      const x = r.x - cx;
      const y = r.y - cy;
      if (x < -rx - 2 || y < -ry - 2 || x > W + rx + 2 || y > H + ry + 2) continue;
      C.globalAlpha = r.a * (1 - k) ** 1.4;
      const sprite = ringSprite(rx, ry);
      C.drawImage(sprite, Math.round(x - rx - 1), Math.round(y - ry - 1));
    }
    C.globalAlpha = 1;
    // The last swirl as something settles or goes under: specks turning in.
    for (const sw of this.swirls) {
      const k = (t - sw.t0) / sw.life;
      for (let i = 0; i < 9; i++) {
        const ang = i * 0.7 + k * 7 + i * i * 0.05;
        const rad = sw.r * (1 - k * 0.7) * (0.35 + (i / 9) * 0.65);
        C.fillStyle = `rgba(190, 225, 250, ${(0.75 * (1 - k) * (0.5 + 0.5 * (i % 2))).toFixed(3)})`;
        C.fillRect(Math.round(sw.x + Math.cos(ang) * rad - cx), Math.round(sw.y + Math.sin(ang) * rad * 0.45 - cy), i % 3 === 0 ? 2 : 1, 1);
      }
    }
    // Bubbles: up from below, a pale dot that swells, and pops.
    for (const b of this.bubbles) {
      const k = (t - b.t0) / b.life;
      const x = Math.round(b.x - cx);
      const y = Math.round(b.y - cy - k * 1.5);
      if (k < 1) {
        C.fillStyle = 'rgba(200, 230, 255, 0.85)';
        const s = b.size + (k > 0.6 ? 1 : 0);
        C.fillRect(x, y, s, s);
        C.fillStyle = 'rgba(255, 255, 255, 0.9)';
        C.fillRect(x, y, 1, 1);
        C.fillStyle = 'rgba(4, 10, 22, 0.6)';
        C.fillRect(x, y + s, s, 1);
      } else {
        C.globalAlpha = 0.6;
        C.drawImage(ringSprite(2, 1), x - 2, y - 1);
        C.globalAlpha = 1;
      }
    }
    C.globalCompositeOperation = 'destination-in';
    C.drawImage(this.maskAll, -cx, -cy);
    C.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.layerC, 0, 0);

    // A log let go by a reset, slipping under.
    for (const g of this.ghosts) if (!g.spot) this.drawGhost(ctx, g, t, cx, cy);
    this.drawSpots(ctx);
  }

  // Dark wet spots where a drip landed on the stone, drying.
  drawSpots(ctx) {
    const t = this.t;
    const cam = this.scene.camera;
    for (const g of this.ghosts) {
      if (!g.spot) continue;
      const k = (t - g.t0) / 2.5;
      ctx.fillStyle = `rgba(10, 16, 34, ${(0.4 * (1 - k)).toFixed(3)})`;
      if (g.small) { ctx.fillRect(Math.round(g.x - cam.x), Math.round(g.y - cam.y), 1, 1); continue; }
      ctx.fillRect(Math.round(g.x - cam.x - 1), Math.round(g.y - cam.y), 3, 1);
      ctx.fillRect(Math.round(g.x - cam.x), Math.round(g.y - cam.y - 1), 1, 3);
    }
  }

  drawGhost(ctx, g, t, cx, cy) {
    const s = t - g.t0;
    const depth = track(GONE_DEPTH, s);
    const slope = 1.4 * Math.exp(-1.2 * s) * Math.sin(7 * s);
    this.drawLogAt(ctx, g.looks, g.x - cx, g.y - cy, depth, slope, WATERLINE);
  }

  // --- Drawing: over everyone ---

  drawOver(ctx) {
    if (!this.ready) return;
    const t = this.t;
    const cam = this.scene.camera;
    const cx = cam.x;
    const cy = cam.y;
    // The water round your legs as you wade.
    const walkers = this.scene.walkers?.() ?? [this.scene.player];
    for (const body of walkers) {
      if (!body || body.hidden || body.tucked || (body.ground ?? 0) > 0 || body.isAirborne || (body.z ?? 0) > 0.5) continue;
      const ch = this.room.tileAt(Math.floor(body.x / T), Math.floor((body.y - 1) / T));
      if (ch !== ';') continue;
      const x = Math.round(body.x - cx);
      const y = Math.round(body.y + (body.sag ?? 0) - cy);
      const wob = Math.round(Math.sin(t * 5 + body.x * 0.3));
      ctx.fillStyle = 'rgba(44, 86, 112, 0.62)';
      ctx.fillRect(x - 4, y - 2, 8, 2);
      ctx.fillRect(x - 3, y - 3, 6, 1);
      ctx.fillStyle = 'rgba(176, 216, 240, 0.8)';
      ctx.fillRect(x - 4 - (wob > 0 ? 1 : 0), y - 3, 2, 1);
      ctx.fillRect(x + 2, y - 3, 2 + (wob < 0 ? 1 : 0), 1);
      ctx.fillStyle = 'rgba(176, 216, 240, 0.45)';
      ctx.fillRect(x - 2, y - 4, 4, 1);
    }
    // A plume of water thrown up where something hit: a crown of spouts that
    // rises, breaks into drops at the top, and falls back, with foam at its foot.
    for (const p of this.plumes) {
      const k = (t - p.t0) / p.life;
      const x = Math.round(p.x - cx);
      const y = Math.round(p.y - cy);
      if (x < -20 || x > W + 20 || y < -10 || y > H + 30) continue;
      const spouts = p.big ? [[-6, 0.5, 1], [-3, 0.8, 2], [0, 1, 2], [3, 0.7, 2], [6, 0.45, 1]] : [[0, 1, 1]];
      const tall = p.big ? 16 : 6;
      const rise = Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5);
      spouts.forEach(([ox, f, thick], i) => {
        const top = Math.round(tall * f * rise);
        // Each spout leans out from the middle, more as it climbs.
        const lean = (row) => Math.round(ox * 0.45 * rise * (row / Math.max(1, top)));
        if (k < 0.5) {
          for (let row = 0; row < top; row++) {
            const w = row < top * 0.55 ? thick : 1;
            ctx.fillStyle = row > top - 3 ? 'rgba(236, 248, 255, 0.9)' : `rgba(176, 216, 244, ${(0.55 + 0.25 * (row / top)).toFixed(3)})`;
            ctx.fillRect(x + ox + lean(row) - (w > 1 && ox < 0 ? 1 : 0), y - row, w, 1);
          }
          // A drop let go off the tip.
          if (top > 4) { ctx.fillStyle = 'rgba(244, 252, 255, 0.95)'; ctx.fillRect(x + ox + lean(top) + (i % 2 ? 1 : -1), y - top - 2 - (i % 3), 1, 1); }
        } else {
          // Broken up: the water falling back as drops, spreading.
          const fall = (k - 0.5) * 2;
          ctx.fillStyle = 'rgba(214, 238, 255, 0.85)';
          for (let j = 0; j < (thick + 1); j++) {
            const dy = Math.round(-top * (1 - fall * fall) + j * 3);
            ctx.fillRect(x + ox + Math.round(ox * 0.6 * (1 + fall)) + j - 1, y + Math.min(0, dy), 1, dy < -2 ? 2 : 1);
          }
        }
      });
      // Foam boiling at its foot.
      const foam = 1 - k;
      ctx.fillStyle = `rgba(236, 248, 255, ${(0.8 * foam).toFixed(3)})`;
      const fw = p.big ? 16 : 5;
      ctx.fillRect(x - fw / 2, y - 1, fw, 1);
      ctx.fillRect(x - fw / 2 + 2, y - 2, fw - 4, 1);
      ctx.fillStyle = `rgba(236, 248, 255, ${(0.45 * foam).toFixed(3)})`;
      ctx.fillRect(x - fw / 2 - 1, y, fw + 2, 1);
    }
    // Drops in the air (and their shadows on the water), and seeds of light.
    for (const d of this.drops) {
      const x = Math.round(d.x - cx);
      const y = Math.round(d.y - cy);
      if (x < -4 || y < -40 || x > W + 4 || y > H + 4) continue;
      if (d.seed) {
        const k = d.age / d.life;
        ctx.fillStyle = `rgba(190, 255, 236, ${(0.9 * (1 - k)).toFixed(3)})`;
        ctx.fillRect(x + Math.round(Math.sin(d.age * 3) * 2), Math.round(y - d.z - d.age * 5), 1, 1);
        continue;
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(x, y, 1, 1);
      ctx.fillStyle = 'rgba(206, 236, 255, 0.92)';
      ctx.fillRect(x, Math.round(y - d.z), 1, d.vz < -40 ? 2 : 1);
    }
    // Drips falling from the roof.
    for (const d of this.drips) {
      const local = (t + d.phase) % d.period;
      const fallTime = Math.sqrt((2 * d.fall) / 260);
      const start = d.period - fallTime;
      if (local < start) continue;
      const x = Math.round(d.x - cx);
      if (x < -2 || x > W + 2) continue;
      if (local < start) continue;
      const s = local - start;
      const z = d.fall - 0.5 * 260 * s * s;
      const y = Math.round(d.y - z - cy);
      ctx.fillStyle = 'rgba(206, 236, 255, 0.9)';
      ctx.fillRect(x, y, 1, 2);
      ctx.fillStyle = 'rgba(206, 236, 255, 0.35)';
      ctx.fillRect(x, y - 3, 1, 3);
    }
    // Mist lying low on the water, drifting.
    if (this.mist.length) {
      const sprite = glowSprite('176, 206, 230');
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      for (const m of this.mist) {
        const x = m.x + Math.sin(t * (0.04 + m.k * 0.03) + m.k * 20) * 46 + Math.sin(t * 0.13 + m.k * 9) * 6 - cx;
        const y = m.y + Math.sin(t * 0.06 + m.k * 13) * 5 - cy;
        if (x < -m.w || x > W + m.w || y < -m.h || y > H + m.h) continue;
        ctx.globalAlpha = Math.min(0.2, (0.05 + this.fog * 0.28) * (0.55 + 0.45 * Math.sin(t * 0.09 + m.k * 17)));
        ctx.drawImage(sprite, x - m.w / 2, y - m.h / 2, m.w, m.h);
      }
      ctx.restore();
    }
  }

  // --- The logs ---

  // Returns true if it drew the log (false: the ordinary picture).
  drawLogProp(log, ctx, camera) {
    if (log.hidden) return false;
    const st = this.logs.get(log);
    if (!st) return false;
    const t = this.t;
    const x0 = log.x - camera.x;
    const y0 = log.y - camera.y;
    // Rolling off the bank: its front tips into the water.
    if (log.slide?.sink) {
      const s = log.slide;
      const looks = logLooks(log.sprite);
      const k = s.t;
      const destX = s.toX - camera.x;
      const destY = s.toY - camera.y;
      const dx = s.dx ?? 0;
      const dy = s.dy ?? 0;
      // How much of the log is out over the water, column by column; that part dips.
      this.drawLogAt(ctx, looks, x0, y0, 0, 0, WATERLINE, (c) => {
        const wx = x0 + c;
        const over = dx > 0 ? wx >= destX : dx < 0 ? wx < destX + T : true;
        if (!over) return { dy: 0, wl: 99 };
        const edge = dx > 0 ? (wx - destX) / T : dx < 0 ? (destX + T - wx) / T : 1;
        const dip = dx ? Math.round(clamp01(edge) * 2.2 * k) : Math.round(k * 0.8);
        const wl = dx ? WATERLINE + Math.round((1 - clamp01(edge)) * 3) : WATERLINE + Math.round((1 - k) * 4);
        return { dy: dip, wl };
      });
      return true;
    }
    if (log.sunk) {
      const looks = logLooks(this.dryLook(log));
      const { depth, slope } = this.logPose(log, st, t);
      this.drawLogAt(ctx, looks, x0, y0, depth, slope, WATERLINE);
      return true;
    }
    // Back home after a reset, still wet and dripping.
    if (st.wetUntil > t && !log.slide) {
      const looks = logLooks(log.sprite);
      const k = clamp01((st.wetUntil - t) / 4.5);
      ctx.drawImage(looks.dry, x0, y0);
      ctx.save();
      ctx.globalAlpha = k;
      ctx.drawImage(looks.wet, x0, y0);
      ctx.restore();
      const drip = Math.floor(t * 3 + st.phase) % 4;
      if (k > 0.2) {
        ctx.fillStyle = `rgba(190, 226, 250, ${(0.8 * k).toFixed(3)})`;
        ctx.fillRect(Math.round(x0 + 3 + drip * 3), Math.round(y0 + 15 + ((t * 3) % 1) * 2), 1, 1);
        ctx.fillStyle = `rgba(10, 16, 34, ${(0.35 * k).toFixed(3)})`;
        ctx.fillRect(Math.round(x0 + 2), Math.round(y0 + 15), 12, 1);
      }
      return true;
    }
    if (!log.sunk) log.dryLook = log.sprite;
    return false;
  }

  // A log in the water: each column moved down by how deep it rides (and its
  // tilt), dry above the wet band, wet up to the waterline, dim under it, and
  // gone a few pixels down. `columns(c)` can give each column its own
  // { dy, wl } (rolling in off the bank).
  drawLogAt(ctx, looks, x0, y0, depth, slope, waterline, columns = null) {
    const sprite = looks.dry;
    const w = sprite.width;
    const h = sprite.height;
    const x = Math.round(x0);
    const y = Math.round(y0);
    const wetBand = 1 + Math.round(Math.max(0, depth) * 0.6);
    let c = 0;
    while (c < w) {
      const col = columns ? columns(c) : { dy: Math.round(depth + slope * ((c - 7.5) / 7.5)), wl: waterline };
      // Columns that come out the same are drawn together.
      let end = c + 1;
      while (end < w) {
        const next = columns ? columns(end) : { dy: Math.round(depth + slope * ((end - 7.5) / 7.5)), wl: waterline };
        if (next.dy !== col.dy || next.wl !== col.wl) break;
        end++;
      }
      const cw = end - c;
      const dy = col.dy;
      // In the sprite's own rows: where the waterline and the wet band fall.
      const wlRow = Math.max(0, Math.min(h, col.wl - dy));
      const wetRow = Math.max(0, wlRow - wetBand);
      const underRow = Math.min(h, wlRow + 3);
      if (wetRow > 0) ctx.drawImage(sprite, c, 0, cw, wetRow, x + c, y + dy, cw, wetRow);
      if (wlRow > wetRow) ctx.drawImage(looks.wet, c, wetRow, cw, wlRow - wetRow, x + c, y + dy + wetRow, cw, wlRow - wetRow);
      if (underRow > wlRow) {
        ctx.save();
        ctx.globalAlpha *= 0.7;
        ctx.drawImage(looks.under, c, wlRow, cw, underRow - wlRow, x + c, y + dy + wlRow, cw, underRow - wlRow);
        ctx.restore();
      }
      // The waterline round it: a bright thread where the water meets the wood.
      if (col.wl < 50 && wlRow > 5 && wlRow < 15) {
        const left = Math.max(c, 1);
        const right = Math.min(end, w - 1);
        if (right > left) {
          ctx.fillStyle = 'rgba(176, 218, 246, 0.75)';
          ctx.fillRect(x + left, y + col.wl, right - left, 1);
          ctx.fillStyle = 'rgba(4, 10, 22, 0.5)';
          ctx.fillRect(x + left, y + col.wl + 1, right - left, 1);
        }
      }
      c = end;
    }
  }

  // --- The reeds ---

  drawReed(p, ctx, camera) {
    if (p.hidden) return false;
    const frame = animationFrame(p.animation, 1, 1);
    if (!frame) return false;
    const r = this.reeds.get(p);
    const t = this.t;
    // A slow gust running across the room, and whoever's pushing through.
    const wind = 0.9 * Math.sin(t * 0.85 - p.x * 0.03) + 0.45 * Math.sin(t * 1.9 + p.x * 0.11 + p.y * 0.07) + 0.25 * Math.sin(t * 3.1 + p.y * 0.2);
    const lean = wind + (r?.lean ?? 0);
    const x = Math.round(p.x + Math.floor((p.width - frame.width) / 2) - camera.x);
    const y = Math.round(p.y + T - (p.raise ?? 0) - frame.height - camera.y);
    const fh = frame.height;
    let row = 0;
    while (row < fh) {
      const off = Math.round(lean * ((fh - row) / fh) ** 2);
      let end = row + 1;
      while (end < fh && Math.round(lean * ((fh - end) / fh) ** 2) === off) end++;
      ctx.drawImage(frame, 0, row, frame.width, end - row, x + off, y + row, frame.width, end - row);
      row = end;
    }
    return true;
  }
}
