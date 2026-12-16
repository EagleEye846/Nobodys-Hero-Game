import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { makeSprite } from '../engine/sprite.js';
import { music } from '../audio/music.js';
import { PLAYER_PALETTE, PLAYER_SPRITES } from '../data/art/player.js';
import { VES_FRAMES, VES_PALETTE } from '../data/art/vesper.js';
import { BRAMBLE_FRAMES, BRAMBLE_PALETTE } from '../data/art/bramble.js';
import { KIT_WEAPONS } from '../data/art/partyBattle.js';
import { TILES } from './tileset.js';

// (draft, 12 Dec 2026) THE DREAM IN PETALFORD'S INN (pf_inn_dream, actOneClose.js), the night after the bell:
// one whole-screen vision, 'innDream', cut to its song, "Counting Sheep" (countingSheepTheme.js), a little music
// box that winds up, plays its tune, sticks, races and stops. Nothing in it says anything: it is the day's
// pieces shuffled, the way a dream does, and it goes wrong. Bar by bar (a bar is 1.875 s):
//   0      a key turning in the dark, four times (the box being wound)
//   1-5    on black, a new shape on every note the box plays: you, you again, your friends, a tree
//   5-9    walking through four woods, a bar each; on the last beat someone else is walking instead
//   9-11   a row of trees going off into the dark; the box sticks, and they go to outlines, nearest first
//   11-13  the race: a new shape every eighth, the ground changing on the beat
//   13-14  rings pouring out of the middle, white noise eating in from the edges, the picture shaking
//   14     dead silence: the picture folds to a line, the line to a dot
//   15-    the box's last two notes, one small thing each, then nothing
// It keeps time with the song itself (music.songTime), so a slow first load of the instruments only holds
// the first frame; with no sound it runs on its own clock.

const BAR = 1.875;
const TITLE = 'Counting Sheep';
const CX = 160, FOOT = 158;
const HERO = '#3e7bd6', VES = '#a8608a', BRAM = '#c8452c';

const fract = (x) => x - Math.floor(x);
const hash = (a, b = 0, d = 0) => fract(Math.sin(a * 127.1 + b * 311.7 + d * 74.7) * 43758.5453);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const canvasOf = (w, h) => {
  const k = document.createElement('canvas');
  k.width = w;
  k.height = h;
  const x = k.getContext('2d');
  x.imageSmoothingEnabled = false;
  return [k, x];
};

// ---------------------------------------------------------------- the art
function trim(src) {
  const { width: w, height: h } = src;
  const data = src.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  const [k, kx] = canvasOf(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1));
  kx.drawImage(src, -x0, -y0);
  return k;
}
// A tree, as the tiles draw it, on its own.
function tree(letter, room, tx, ty) {
  const [k, kx] = canvasOf(96, 96);
  TILES[letter].draw(kx, 40, 64, tx, ty, room);
  return trim(k);
}
const flip = (img) => {
  const [k, kx] = canvasOf(img.width, img.height);
  kx.translate(img.width, 0);
  kx.scale(-1, 1);
  kx.drawImage(img, 0, 0);
  return k;
};
// Everything that can be on screen: { img, s }, `s` how big it's drawn beside the others.
let F = null;
function art() {
  if (F) return F;
  F = {};
  const add = (name, img, s = 1) => { F[name] = { img, s }; };
  for (const name of ['downIdle', 'downStep', 'upIdle', 'upStep', 'leftIdle', 'leftStep']) {
    add(`hero.${name}`, makeSprite(PLAYER_SPRITES[name], PLAYER_PALETTE));
    add(`ves.${name}`, makeSprite(VES_FRAMES[name], VES_PALETTE));
    add(`bramble.${name}`, makeSprite(BRAMBLE_FRAMES[name], BRAMBLE_PALETTE));
  }
  for (const who of ['hero', 'ves', 'bramble']) {
    for (const name of ['leftIdle', 'leftStep']) add(`${who}.${name.replace('left', 'right')}`, flip(F[`${who}.${name}`].img));
  }
  add('umbrella', makeSprite(KIT_WEAPONS.umbrella.rows, KIT_WEAPONS.umbrella.palette), 5 / 3);
  const blossom = { tileLook: 'blossom' };
  const safeTree = (name, letter, room, tx, ty) => {
    try { add(name, tree(letter, room, tx, ty), 2 / 3); } catch { /* (drawn without it) */ }
  };
  safeTree('cherry', 'T', blossom, 3, 4);
  safeTree('weeping', 'I', blossom, 5, 2);
  safeTree('scarlet', 'L', {}, 2, 7);
  safeTree('pine', 'T', {}, 4, 4);
  for (const name of ['cherry', 'weeping', 'scarlet', 'pine']) if (!F[name]) F[name] = F['hero.downIdle'];
  return F;
}

// Other ways of seeing the same sprite, made from its own pixels.
const seen = new Map();
function look(img, kind, color = '#fff') {
  if (kind === 'real') return img;
  const key = `${kind}:${color}`;
  if (!seen.has(img)) seen.set(img, new Map());
  const cache = seen.get(img);
  if (cache.has(key)) return cache.get(key);
  const { width: w, height: h } = img;
  const [k, kx] = canvasOf(w, h);
  kx.drawImage(img, 0, 0);
  const px = kx.getImageData(0, 0, w, h);
  const d = px.data;
  const src = new Uint8ClampedArray(d);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.length === 4 ? color[(i + 1) / 2].repeat(2) : color.slice(i, i + 2), 16));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!src[i + 3]) continue;
    if (kind === 'flat') { d[i] = r; d[i + 1] = g; d[i + 2] = b; }
    else if (kind === 'neg') { d[i] = 255 - src[i]; d[i + 1] = 255 - src[i + 1]; d[i + 2] = 255 - src[i + 2]; }
    else if (kind === 'line') {
      // Just the edge of it: the shape, with nobody in it.
      const edge = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
      if (edge) { d[i] = r; d[i + 1] = g; d[i + 2] = b; } else d[i + 3] = 0;
    }
  }
  kx.putImageData(px, 0, 0);
  cache.set(key, k);
  return k;
}

// ---------------------------------------------------------------- drawing
const [low, c] = canvasOf(W, H);
let fx;
const black = () => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); };
// Draws one standing on (x, y); `S` 3 is three screen pixels to one of the hero's.
function put(name, x, y, S = 3, { kind = 'real', color = '#fff', alpha = 1, sx = 1 } = {}) {
  const f = art()[name];
  const img = look(f.img, kind, color);
  const scale = S * f.s;
  const w = img.width * scale * sx, h = img.height * scale;
  c.globalAlpha = alpha;
  c.save();
  c.translate(Math.round(x), Math.round(y - h));
  c.scale(sx < 0 ? -1 : 1, 1);
  c.drawImage(img, Math.round(-Math.abs(w) / 2), 0, Math.round(Math.abs(w)), Math.round(h));
  c.restore();
  c.globalAlpha = 1;
  return { w: Math.abs(w), h };
}
// A form written short: 'hero.downIdle', or with a look: 'hero.downIdle|flat|#fff'.
function show(spec, x, y, S, more = {}) {
  const [name, kind = 'real', color = '#fff'] = spec.split('|');
  return put(name, x, y, S, { kind, color, ...more });
}
const pick = (list, beats, per = 1) => list[Math.floor(beats * per + 1e-6) % list.length];

// ---------------------------------------------------------------- the scenes (b: beats into the scene)
// bar 0: a key turning, four times.
function crank(b) {
  black();
  const t = b * (BAR / 3);
  const turn = Math.floor((t - 0.12) / 0.4), into = (t - 0.12) - turn * 0.4;
  if (t < 0.12 || turn > 3) return;
  const a = (turn + ease(into / 0.27)) * Math.PI;
  const w = Math.cos(a);
  c.fillStyle = '#d8d0e8';
  for (const side of [-1, 1]) {
    const x = CX + side * 7 * w;
    const rw = Math.max(1, Math.abs(Math.round(6 * w)));
    for (let y = -6; y <= 6; y++) {
      const half = Math.round(Math.sqrt(36 - y * y) * rw / 6);
      const inner = Math.round(Math.sqrt(Math.max(0, 9 - y * y)) * rw / 6);
      c.fillRect(Math.round(x - half), 106 + y, Math.max(1, half - inner), 1);
      c.fillRect(Math.round(x + inner), 106 + y, Math.max(1, half - inner), 1);
    }
  }
  c.fillRect(CX - 1, 111, 3, 21);
  c.fillStyle = '#8a80a0';
  c.fillRect(CX - 4, 130, 9, 3);
}

// bars 1-5: on black, a new shape on every note the box plays.
const FIRST = [
  'hero.downIdle', 'hero.downStep', 'hero.leftIdle', 'hero.downIdle',
  'ves.downIdle', 'hero.downIdle', 'hero.upIdle',
  'hero.downIdle|flat|#fff', 'hero.downIdle', 'bramble.downIdle', 'hero.downIdle',
  'hero.downIdle|line',
];
// Which eighths of each bar of the tune have a note on them.
const NOTES = [[0, 2, 4, 5], [0, 2, 4], [0, 2, 4, 5], [0, 4]];
function first(b) {
  black();
  fx.zoom = 1 + 0.1 * (b / 12);
  const bar = Math.floor(b / 3 + 1e-6), eighth = Math.floor((b - bar * 3) * 2 + 1e-6);
  let n = -1;
  for (let k = 0; k < bar; k++) n += NOTES[k].length;
  n += NOTES[bar].filter((e) => e <= eighth).length;
  if (n < FIRST.length) { show(FIRST[n], CX, FOOT, 3); return; }
  // The long last note: you, and a tree beside you.
  show('cherry', CX + 52, FOOT, 3);
  show('hero.downIdle', CX - 14, FOOT, 3);
}

// bars 5-9: walking through four woods, a bar each.
const WOODS = [
  { tree: 'cherry', sky: ['#1a1030', '#3a2048'], ground: '#2a1a30' },
  { tree: 'scarlet', sky: ['#200c0c', '#3a1414'], ground: '#2a1010' },
  { tree: 'pine', sky: ['#0a141e', '#16283a'], ground: '#0e1a22' },
  { tree: 'weeping', sky: ['#160c24', '#2c1a3e'], ground: '#1e1228' },
];
const FLICKS = [null, 'bramble.rightIdle', 'hero.rightIdle|flat|#fff', 'ves.rightIdle'];
function walk(b) {
  const bar = Math.floor(b / 3 + 1e-6), into = b - bar * 3;
  const wood = WOODS[bar % WOODS.length];
  const grad = c.createLinearGradient(0, 0, 0, FOOT);
  grad.addColorStop(0, wood.sky[0]);
  grad.addColorStop(1, wood.sky[1]);
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);
  c.fillStyle = wood.ground;
  c.fillRect(0, FOOT - 2, W, H - FOOT + 2);
  // The trees going by behind, the far ones dimmer.
  for (const [depth, gap, speed, S, dim] of [[0, 70, 14, 2, 0.5], [1, 110, 34, 3, 1]]) {
    for (let i = -1; i < 5; i++) {
      const x = ((i * gap - into * speed * 3 - bar * 37 * (depth + 1)) % (gap * 5) + gap * 5) % (gap * 5) - 40;
      put(wood.tree, x, FOOT + (depth ? 6 : -10), S, { alpha: dim });
    }
    if (!depth) { c.fillStyle = 'rgba(0, 0, 0, 0.35)'; c.fillRect(0, 0, W, H); }
  }
  const who = into >= 2.5 && FLICKS[bar] ? FLICKS[bar] : pick(['hero.rightIdle', 'hero.rightStep'], b, 2);
  show(who, CX, FOOT + 14, 2.5);
  if (into >= 2.5 && bar === 2) fx.invert = true;
  // Each cut tears a little.
  if (into < 0.1 && bar > 0) { fx.slices = 6; fx.seed = bar; fx.split = 3; }
}

// bars 9-11: a row of trees going off into the dark; the box sticks and they go to outlines, nearest first.
const ROW = ['cherry', 'pine', 'cherry', 'weeping', 'scarlet', 'cherry'];
function row(b) {
  black();
  const slide = b * 0.22;
  const second = b >= 3;
  const kind = pick(ROW, b);
  const gone = second ? Math.floor((b - 3) * 2 + 1e-6) * 2 : 0;
  for (let i = 12; i >= 0; i--) {
    const d = i + 1 - fract(slide);
    const scale = 3 / d;
    const x = 48 + (1 - 1 / d) * 270;
    const y = 200 - (1 - 1 / d) * 92;
    const alpha = clamp(1.5 / d, 0, 1) * clamp((d - 0.35) * 3, 0, 1);
    c.globalAlpha = alpha * 0.5;
    c.fillStyle = '#4a3a66';
    c.fillRect(Math.round(x - 20 * scale), Math.round(y), Math.round(60 * scale), Math.max(1, Math.round(scale)));
    c.globalAlpha = 1;
    put(kind, x, y, scale, second && i < gone / 2 ? { alpha, kind: 'line', color: '#e8e0f4' } : { alpha });
  }
  // Stuck: on each repeated note the picture slips sideways.
  if (second) { fx.slices = 4 + Math.floor(b); fx.seed = Math.floor(b * 2); fx.split = 2; }
}

// bars 11-13: the race. A change every eighth, the ground changing on the beat.
const RACE = [
  'hero.downIdle', 'cherry', 'bramble.downIdle', 'umbrella', `hero.downIdle|flat|${HERO}`, 'scarlet',
  `bramble.downIdle|flat|${BRAM}`, 'ves.downIdle', 'hero.upIdle', 'pine', 'hero.downIdle|neg', 'weeping',
  'hero.downIdle|line', `ves.downIdle|flat|${VES}`,
];
const GROUNDS = ['#000', '#2a1230', '#000', '#3a2408', '#000', '#0e2a30'];
function raceOne(b) {
  c.fillStyle = GROUNDS[Math.floor(b + 1e-6) % GROUNDS.length];
  c.fillRect(0, 0, W, H);
  fx.zoom = 1 + 0.07 * (1 - fract(b)) ** 2;
  show(pick(RACE, b, 2), CX, FOOT + 6, 3);
}

// bar 13: rings pouring out of the middle, white noise closing in, the shape in the middle running.
function diamonds(b) {
  const travel = b * 2.2;
  const on = b >= 2 ? '#ffffff' : '#7a3a5e', off = b >= 2 ? '#3a1040' : '#000';
  for (let y = 0; y < H; y++) {
    const dy = Math.abs(y - 120) * 1.25;
    let x = 0;
    while (x < W) {
      const band = Math.floor((Math.abs(x - CX) + dy) / 16 - travel);
      let x2 = x + 1;
      while (x2 < W && Math.floor((Math.abs(x2 - CX) + dy) / 16 - travel) === band) x2++;
      c.fillStyle = ((band % 2) + 2) % 2 ? on : off;
      c.fillRect(x, y, x2 - x, 1);
      x = x2;
    }
  }
  const n = Math.floor(b * 4 + 1e-6);
  const spec = RACE[(n * 5) % RACE.length];
  c.fillStyle = '#000';
  const hole = 40 + 5 * Math.sin(b * Math.PI * 2);
  for (let y = -hole; y <= hole; y++) c.fillRect(Math.round(CX - (hole - Math.abs(y)) * 1.25), 120 + y, Math.round((hole - Math.abs(y)) * 2.5), 1);
  const r = show(spec, CX, 150, 2.5);
  // It starts to run: its own bottom pixels dripping down.
  const run = clamp((b - 1) / 2, 0, 1);
  if (run > 0) {
    const [name, kind = 'real', color = '#fff'] = spec.split('|');
    const f = art()[name];
    const img = look(f.img, kind, color);
    const scale = 2.5 * f.s;
    const x0 = Math.round(CX - r.w / 2);
    for (let x = 0; x < img.width; x++) {
      const len = Math.round(run * 50 * hash(x, 4) ** 2);
      if (len > 0) c.drawImage(img, x, img.height - 2, 1, 1, x0 + Math.round(x * scale), 150 - Math.round(scale), Math.ceil(scale), len);
    }
  }
  fx.noise = clamp(b / 3, 0, 1) * 0.9;
  fx.zoom = 1 + 0.07 * (1 - fract(b * 2)) ** 2;
  fx.shake = 1 + Math.floor(b);
  fx.split = 2 + Math.floor(b);
  fx.invert = b >= 2 && n % 2 === 1;
}

// bars 15-: the box's last two notes, one small thing to each, low in the corner; then nothing.
function ending(b) {
  black();
  if (b < 1) show('cherry', 262, 222, 1.5);
  else if (b < 2.6) show('hero.upIdle', 262, 222, 1.5);
}

const SCENES = [[0, crank], [1, first], [5, walk], [9, row], [11, raceOne], [13, diamonds], [14, null], [15, ending], [18, null]];
const FOLD = { at: 14 * BAR, len: 0.7 };

// ---------------------------------------------------------------- the clock
// The song's own time when it's ours and playing, else carrying on from where it was.
let clock = { last: -1, offset: 0 };
function songClock(t) {
  if (t < clock.last) clock = { last: -1, offset: 0 };
  clock.last = t;
  const song = music.current;
  const s = song?.song?.title === TITLE ? music.songTime : null;
  if (s !== null && s !== undefined && !song.ended) { clock.offset = t - s; return s; }
  return t - clock.offset;
}

function drawInnDream(ctx, t) {
  const tv = songClock(t);
  const bar = tv / BAR;
  fx = { zoom: 1, shake: 0, slices: 0, seed: 0, split: 0, invert: false, noise: 0 };
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  // Folding away, the last frame of the rings holds.
  const folding = tv >= FOLD.at && tv < FOLD.at + FOLD.len;
  if (folding) {
    diamonds(2.99);
  } else {
    let k = SCENES.length - 1;
    while (k > 0 && SCENES[k][0] > bar + 1e-9) k--;
    const [from, scene] = SCENES[k];
    if (scene) scene((bar - from) * 3); else black();
  }

  // --- What the mechanism does to the picture.
  if (fx.slices) {
    for (let i = 0; i < fx.slices; i++) {
      const y = Math.floor(hash(i, fx.seed, 1) * H), h = 2 + Math.floor(hash(i, fx.seed, 2) * 16);
      const dx = Math.round((hash(i, fx.seed, 3) - 0.5) * 46);
      c.drawImage(low, 0, y, W, h, dx, y, W, h);
    }
  }
  if (fx.split || fx.invert || fx.noise) {
    const img = c.getImageData(0, 0, W, H);
    const d = img.data;
    if (fx.split) {
      const src = new Uint8ClampedArray(d);
      const s = fx.split;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        d[i] = src[(y * W + clamp(x + s, 0, W - 1)) * 4];
        d[i + 2] = src[(y * W + clamp(x - s, 0, W - 1)) * 4 + 2];
      }
    }
    if (fx.invert) for (let i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; }
    if (fx.noise) {
      // White squares, thick at the edges, eating inward.
      const tick = Math.floor(tv * 24);
      for (let cy = 0; cy < H; cy += 4) for (let cx = 0; cx < W; cx += 4) {
        const far = Math.max(Math.abs(cx - CX) / 160, Math.abs(cy - 120) / 120);
        if (hash(cx, cy, tick) > fx.noise * (0.25 + 1.5 * far ** 2) * 1.05) continue;
        const v = hash(cx, cy, tick + 7) > 0.2 ? 255 : 200;
        for (let y = cy; y < Math.min(H, cy + 4); y++) for (let x = cx; x < Math.min(W, cx + 4); x++) {
          const i = (y * W + x) * 4;
          d[i] = d[i + 1] = d[i + 2] = v;
        }
      }
    }
    c.putImageData(img, 0, 0);
  }

  // --- Onto the screen.
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  if (folding) {
    // The spring running down: the picture folds to a line, and the line to a dot.
    const e = (tv - FOLD.at) / FOLD.len;
    const h = Math.max(2, H * (1 - ease(e / 0.6)) ** 2);
    const w = e < 0.6 ? W : Math.max(2, W * (1 - ease((e - 0.6) / 0.35)));
    if (e < 0.6) ctx.drawImage(low, (W - w) / 2, (H - h) / 2, w, h);
    ctx.fillStyle = `rgba(255, 255, 255, ${clamp(e * 2.2, 0, 1)})`;
    ctx.fillRect(Math.round((W - w) / 2), Math.round((H - h) / 2), Math.round(w), Math.round(h));
  } else {
    const z = fx.zoom;
    const sx = fx.shake ? Math.round((hash(Math.floor(tv * 30), 1) - 0.5) * 2 * fx.shake) : 0;
    const sy = fx.shake ? Math.round((hash(Math.floor(tv * 30), 2) - 0.5) * 2 * fx.shake) : 0;
    ctx.drawImage(low, (W - W * z) / 2 + sx, (H - H * z) / 2 + sy, W * z, H * z);
  }
  ctx.restore();
}

export const INN_DREAM_VISIONS = { innDream: drawInnDream };
// How long the whole dream runs, in seconds of the song (the scene waits this long).
export const INN_DREAM_SECONDS = 18 * BAR;
