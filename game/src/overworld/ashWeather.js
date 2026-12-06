import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { music } from '../audio/music.js';
import { whiteScale } from '../state/settings.js';
import { glowSprite } from './lamplight.js';
import { hash } from '../engine/noise.js';
// (draft, 4 Dec 2026) More ash the nearer the fire (burning.js).
import { worseAsh } from './burning.js';

// ASH WEATHER (Chapter 6, draft): the weather of the burnt country, for any
// room under the open sky. A room asks for it with its `weather` field, the
// same field the mountain's snow uses (an ash kind is never drawn as snow):
//
//   weather: 'ash'         the Ash Road: ash coming down like slow snow, smoke
//                          haze that thickens and thins over half a minute,
//                          and now and then an EMBER GUST: a rush of wind
//                          (you hear it) sweeping across from the east with
//                          sparks in it, the ash and the haze shoved along,
//                          coats and umbrellas blown about (gustFlutter.js)
//   weather: 'ash_thin'    the edge of it (the bare seabed): a little ash, far smoke
//   weather: 'ash_light'   a sheltered place (Hearth's trenches): light ash, faint
//                          haze, a gust only now and then, and gentler
//   weather: 'ash_still'   hushed high ground (the last camp): slow ash, haze, rare soft gusts
//   weather: 'ash_warm'    nearer the ember lands: the haze warmer, more sparks in the gusts
//   weather: 'ash_storm'   the Open Flats: thicker, and its gusts are SQUALLS that
//                          close the view in round you for a second or two; with
//                          the room's `ashStorm` (ashRoad.js) the storm itself
//                          comes down as a driven, textured wall
//
// Or tune one: `weather: { kind: 'ash', flakes: 0.8, haze: 0.3, gusts: 0.5,
// embers: 1, warm: 0, fall: 1, squalls: 0 }` (any left out come from `kind`).
// Indoors (`indoors: true`) there is none.
//
// Cheap to draw: the haze is one small noise texture made once (two sizes of
// it drift over each other), the flakes and sparks are tiny ready-made
// sprites, and everything is worked out from the time, so there's nothing to
// update. The haze is cleared a little round the party so you, your friends
// and what's near you stay sharp; text boxes draw over all of it. With REDUCE
// FLASHING on, the sparks don't glow and a squall closes in more slowly.
//
// The wind always blows from the right of the screen to the left (the way
// gustFlutter.js blows the party's coats). On the Ash Road the old falling ash
// in ashRoad.js steps aside for this when a room has an ash `weather`.

const KINDS = {
  ash: { flakes: 1, haze: 0.62, gusts: 1, embers: 1 },
  ash_thin: { flakes: 0.45, haze: 0.4, gusts: 0.55, embers: 0.6 },
  ash_light: { flakes: 0.42, haze: 0.3, gusts: 0.4, embers: 0.45, sound: 0.6 },
  ash_still: { flakes: 0.62, haze: 0.52, gusts: 0.35, embers: 0.55, fall: 0.72 },
  ash_warm: { flakes: 0.62, haze: 0.55, gusts: 0.6, embers: 1.3, warm: 1, fall: 0.85 },
  ash_storm: { flakes: 1.2, haze: 0.66, gusts: 1.45, embers: 0.9, squalls: 1 },
};

// Is this `weather` one of ours (so not snow)?
export function isAshWeather(weather) {
  return typeof weather === 'string' ? weather in KINDS : Boolean(weather && typeof weather === 'object' && (weather.kind ?? 'ash') in KINDS);
}

// The room's snow, if its `weather` is snow (for weather.js and the cold): never an ash kind.
export function snowWeather(data) {
  return isAshWeather(data?.weather) ? null : data?.weather ?? null;
}

export function makeAshWeather(scene) {
  const data = scene.roomData;
  if (data.indoors || scene.spire || !isAshWeather(data.weather)) return null;
  const w = data.weather;
  const kind = typeof w === 'string' ? w : w.kind ?? 'ash';
  return new AshWeather(scene, worseAsh(data, { flakes: 1, haze: 0.3, gusts: 1, embers: 1, warm: 0, fall: 1, squalls: 0, sound: 1, ...KINDS[kind], ...(typeof w === 'object' ? w : {}) }));
}

// --- The ready-made pictures -------------------------------------------------

const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// The haze: tileable soft noise (three octaves of value noise), white with the
// shape in its alpha, made once per colour. 128 px, drawn 2 to 4 times as big.
const HAZE_SIZE = 128;
const hazeTextures = new Map();
function hazeTexture(rgb) {
  if (hazeTextures.has(rgb)) return hazeTextures.get(rgb);
  const c = makeCanvas(HAZE_SIZE, HAZE_SIZE);
  const g = c.getContext('2d');
  const img = g.createImageData(HAZE_SIZE, HAZE_SIZE);
  const [r, gr, b] = rgb.split(',').map(Number);
  const lattice = (cells, ix, iy, k) => hash(((ix % cells) + cells) % cells * 17.31 + (((iy % cells) + cells) % cells) * 131.7 + k * 7.13);
  const smooth = (v) => v * v * (3 - 2 * v);
  const noise = (x, y, cells, k) => {
    const fx = x * cells, fy = y * cells;
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const sx = smooth(fx - ix), sy = smooth(fy - iy);
    const a = lattice(cells, ix, iy, k), bb = lattice(cells, ix + 1, iy, k);
    const cc = lattice(cells, ix, iy + 1, k), d = lattice(cells, ix + 1, iy + 1, k);
    return (a + (bb - a) * sx) * (1 - sy) + (cc + (d - cc) * sx) * sy;
  };
  for (let y = 0; y < HAZE_SIZE; y++) {
    for (let x = 0; x < HAZE_SIZE; x++) {
      const u = x / HAZE_SIZE, v = y / HAZE_SIZE;
      const n = 0.55 * noise(u, v, 4, 1) + 0.3 * noise(u, v, 8, 2) + 0.15 * noise(u, v, 16, 3);
      // Banks with thin places between, never quite empty, never solid.
      const a = Math.max(0, Math.min(1, (n - 0.28) / 0.5));
      const i = (y * HAZE_SIZE + x) * 4;
      img.data[i] = r; img.data[i + 1] = gr; img.data[i + 2] = b;
      img.data[i + 3] = Math.round(255 * (0.1 + 0.9 * a * a * (3 - 2 * a)));
    }
  }
  g.putImageData(img, 0, 0);
  hazeTextures.set(rgb, c);
  return c;
}

// The clear place round the party: opaque in the middle, nothing at the edge.
let holeSprite = null;
function hole() {
  if (holeSprite) return holeSprite;
  holeSprite = makeCanvas(128, 128);
  const g = holeSprite.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.8)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return holeSprite;
}

// Ash flakes. Each has a faint dark edge below it, so it shows on pale ash and
// on black rock alike. The near ones are papery and tumble: flat, then edge on.
let flakeSprites = null;
function flakes() {
  if (flakeSprites) return flakeSprites;
  const paint = (w, h, cells) => {
    const c = makeCanvas(w, h);
    const g = c.getContext('2d');
    for (const [x, y, color] of cells) { g.fillStyle = color; g.fillRect(x, y, 1, 1); }
    return c;
  };
  const L = '#e6e1d8', M = '#c4bdb3', D = 'rgba(52, 46, 42, 0.45)';
  flakeSprites = {
    far: paint(1, 1, [[0, 0, '#b4aea5']]),
    mid: paint(3, 3, [[0, 0, L], [1, 0, M], [0, 1, M], [1, 1, M], [1, 2, D], [2, 1, D], [2, 2, D]]),
    flat: paint(4, 3, [[0, 0, M], [1, 0, L], [2, 0, L], [0, 1, M], [1, 1, L], [2, 1, M], [1, 2, D], [2, 2, D], [3, 1, D]]),
    edge: paint(3, 2, [[0, 0, L], [1, 0, M], [1, 1, D], [2, 0, D]]),
  };
  return flakeSprites;
}

// Each flake's own numbers (made once, the same for every room).
const FLAKE_COUNT = 260;
const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, i) => {
  // About half far, a third mid, the rest near.
  const r = hash(i + 4000);
  const layer = r < 0.48 ? 0 : r < 0.82 ? 1 : 2;
  return {
    layer,
    x: hash(i + 4100),
    y: hash(i + 4200),
    fall: [7, 11, 16][layer] * (0.75 + hash(i + 4300) * 0.5),
    drift: [3, 5, 8][layer] * (0.6 + hash(i + 4400) * 0.8),
    sway: [2, 4, 6][layer] * (0.5 + hash(i + 4500)),
    swayRate: 0.5 + hash(i + 4600) * 0.7,
    phase: hash(i + 4700) * Math.PI * 2,
    tumble: 1.2 + hash(i + 4800) * 2.2,
    // How much the camera moves it: far ash hangs back, near ash rushes past.
    parallax: [0.35, 0.75, 1.15][layer],
  };
});

const wrap = (v, span) => ((v % span) + span) % span;

// --- The weather -------------------------------------------------------------

export class AshWeather {
  constructor(scene, opts) {
    this.scene = scene;
    this.o = opts;
    this.seed = [...(scene.roomData.id ?? 'room')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) / 9973;
    // Pale smoke, a shade warm (paler than the ash on the ground, so it reads as air, not floor).
    // (4 Dec 2026) Not in the ember lands, though: there the grey smoke washed the whole screen out like soot.
    // A warm room's haze is HEAT instead, a dim red-orange added on top (it brightens, never greys).
    this.heat = Boolean(opts.warm);
    this.smoke = this.heat ? '150, 58, 18' : '184, 174, 160';
    this.buffer = null;
    // The gust now (0 to 1, for gustFlutter.js), how far the gusts have pushed the ash so
    // far, the last frame's time, and the last gust and storm we heard.
    this.gust = 0;
    this.pushX = 0;
    this.pushY = 0;
    this.last = null;
    this.heardN = -1;
    this.heardStorm = false;
  }

  // The room's ash storm (ashRoad.js), 0 to 1.
  get storm() {
    return this.scene.ash?.stormLevel?.() ?? 0;
  }

  // The gust at time t: { k (0 to 1 now), n (which gust), d (seconds into it), y (the band it
  // runs along), strength }. One in every `22 / gusts` seconds, each room on its own clock.
  gustAt(t) {
    const g = this.o.gusts;
    if (!(g > 0)) return { k: 0, n: -1, d: -1, y: H / 2, strength: 0 };
    const period = 22 / g;
    const LAST = 3.4;
    const clock = t + this.seed * 131;
    const n = Math.floor(clock / period);
    const d = clock - n * period - (1.5 + hash(n * 3.7 + this.seed * 17) * Math.max(0.5, period - LAST - 3));
    const strength = 0.6 + 0.4 * hash(n * 1.9 + 2.3);
    const y = 50 + hash(n * 5.1 + 0.7) * (H - 100);
    if (d < 0 || d > LAST) return { k: 0, n, d, y, strength };
    const s = Math.sin((Math.PI * d) / LAST);
    return { k: s * s * strength, n, d, y, strength };
  }

  // Before the party is drawn (OverworldScene): the wind for their coats.
  windNow(t) {
    return Math.max(this.gustAt(t).k, this.storm * 0.85);
  }

  draw(ctx) {
    const scene = this.scene;
    const t = scene.time;
    const amount = scene.weatherAmount ?? 1;
    if (amount <= 0) return;
    const o = this.o;
    const storm = this.storm;
    const g = this.gustAt(t);
    this.gust = Math.max(g.k, storm * 0.85);
    // The wind's push, added up a frame at a time (so the ash never jumps back after a gust).
    const dt = this.last === null ? 0 : Math.max(0, Math.min(0.1, t - this.last));
    this.last = t;
    this.pushX += (g.k * 150 + storm * 210) * dt;
    this.pushY += (g.k * 10) * dt;
    this.listen(g, storm);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    this.drawHaze(ctx, t, g, storm, amount);
    ctx.restore();
  }

  // After the Ash Road's storm wall and its markers (ashRoad.js drawOver): the ash, the
  // sparks and the driven streaks, so they show against the wall too.
  drawAfter(ctx) {
    const t = this.scene.time;
    const amount = this.scene.weatherAmount ?? 1;
    if (amount <= 0) return;
    const storm = this.storm;
    const g = this.gustAt(t);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    this.drawFlakes(ctx, t, storm, amount);
    if (g.k > 0) this.drawGust(ctx, g, amount);
    if (storm > 0) this.drawDriven(ctx, t, storm, amount);
    ctx.restore();
  }

  // The rush of wind with each gust (music.gustCue, the room's ambience), and with each storm.
  listen(g, storm) {
    const level = this.o.sound * (this.scene.weatherAmount ?? 1);
    if (g.k > 0 && g.n !== this.heardN && g.d < 0.6) {
      this.heardN = g.n;
      music.gustCue(Math.min(1.2, g.strength * level * (this.o.squalls ? 1.15 : 0.9)));
    }
    if (storm > 0.05 && !this.heardStorm) { this.heardStorm = true; music.gustCue(1.2 * level); }
    if (storm <= 0) this.heardStorm = false;
  }

  // Smoke haze: two sizes of the noise drifting over each other, thickening and thinning
  // over half a minute or so, cleared a little round the party.
  drawHaze(ctx, t, g, storm, amount) {
    const o = this.o;
    const cam = this.scene.camera;
    // Slow breathing: two long swells out of step, so it never settles into a beat.
    const breath = 0.56 + 0.32 * Math.sin(t * 0.17 + this.seed * 20) + 0.16 * Math.sin(t * 0.271 + this.seed * 9);
    const squall = o.squalls ? g.k * o.squalls : 0;
    const thick = Math.min(1, (o.haze * breath + squall * 0.5 + storm * 0.7) * amount);
    if (thick <= 0.01) return;
    this.buffer ??= makeCanvas(W, H);
    const b = this.buffer.getContext('2d');
    b.globalCompositeOperation = 'source-over';
    b.clearRect(0, 0, W, H);
    b.imageSmoothingEnabled = true;
    const tex = hazeTexture(this.smoke);
    // The big slow bank and the smaller quicker one; the gusts shove both along.
    const layers = [[4, 0.45, 4, 0.62], [2.5, 0.8, 9, 0.48]];
    layers.forEach(([scale, parallax, speed, alpha], i) => {
      const size = HAZE_SIZE * scale;
      const ox = wrap(cam.x * parallax + t * speed * (1 + storm * 6) + this.pushX * (0.25 + 0.2 * i) + i * 300 + this.seed * 900, size);
      const oy = wrap(cam.y * parallax + Math.sin(t * 0.05 + i) * 20 + i * 170, size);
      b.globalAlpha = alpha;
      for (let x = -ox; x < W; x += size) for (let y = -oy; y < H; y += size) b.drawImage(tex, x, y, size, size);
    });
    // A squall or the storm closes in: an even veil under the banks, so the far side goes.
    const veil = squall * 0.6 + storm * 0.55;
    if (veil > 0) {
      b.globalAlpha = Math.min(1, veil);
      b.fillStyle = `rgb(${this.smoke})`;
      b.fillRect(0, 0, W, H);
    }
    // Clear it round the party (or the middle of the view, if nobody's on it), less so in a squall.
    const p = this.scene.player;
    let px = p ? p.x - cam.x : W / 2;
    let py = p ? p.y - 8 - cam.y : H / 2;
    if (!(px > -20 && px < W + 20 && py > -20 && py < H + 20)) { px = W / 2; py = H / 2; }
    // (Calm: a wide soft clearing. In a squall or the storm: a tight one, but you yourself stay sharp.)
    const close = Math.max(squall, storm);
    const radius = 150 - squall * 90 - storm * 100;
    b.globalCompositeOperation = 'destination-out';
    b.globalAlpha = Math.min(0.95, 0.62 + 0.33 * close);
    b.drawImage(hole(), px - radius, py - radius, radius * 2, radius * 2);
    b.globalCompositeOperation = 'source-over';
    b.globalAlpha = 1;
    ctx.globalAlpha = this.heat ? thick * 0.55 : thick;
    if (this.heat) ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(this.buffer, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  // The ash coming down: three depths, falling like slow snow, swaying, drifting left, and
  // flung along in the gusts.
  drawFlakes(ctx, t, storm, amount) {
    const o = this.o;
    const cam = this.scene.camera;
    const sprites = flakes();
    // (4 Dec 2026) Far fewer grey flakes in the heat: the sparks carry it there.
    const count = Math.min(FLAKE_COUNT, Math.round(90 * o.flakes * (this.heat ? 0.25 : 1) * (1 + 1.6 * storm) * amount));
    const spanX = W + 24, spanY = H + 24;
    for (let i = 0; i < count; i++) {
      const f = FLAKES[i];
      const near = f.layer / 2;
      const fall = f.fall * o.fall * (1 + storm * 1.5);
      const y = wrap(f.y * spanY + t * fall - cam.y * f.parallax - this.pushY * (0.5 + near), spanY) - 12;
      const x = wrap(f.x * spanX - t * f.drift * (1 + storm * 8) - cam.x * f.parallax - this.pushX * (0.55 + 0.6 * near)
        + Math.sin(t * f.swayRate + f.phase) * f.sway, spanX) - 12;
      if (f.layer === 0) {
        ctx.globalAlpha = 0.7;
        ctx.drawImage(sprites.far, Math.round(x), Math.round(y));
      } else if (f.layer === 1) {
        ctx.globalAlpha = 0.85;
        ctx.drawImage(sprites.mid, Math.round(x), Math.round(y));
      } else {
        // Papery: it turns over as it falls.
        ctx.globalAlpha = 0.9;
        const flat = Math.sin(t * f.tumble + f.phase) > -0.2;
        ctx.drawImage(flat ? sprites.flat : sprites.edge, Math.round(x), Math.round(y));
      }
    }
    ctx.globalAlpha = 1;
  }

  // An ember gust: streaks of wind and sparks racing across from the right along a band of
  // the view, rising a little and going out as they go.
  drawGust(ctx, g, amount) {
    const o = this.o;
    const d = g.d;
    const k = g.k * amount;
    const band = 70;
    // Streaks of wind, faint, quick.
    ctx.fillStyle = 'rgb(236, 231, 222)';
    for (let i = 0; i < 16; i++) {
      const born = hash(g.n * 7 + i) * 1.6;
      if (d < born) continue;
      const speed = 300 + hash(g.n + i * 3.3) * 140;
      const x = W + 20 - (d - born) * speed;
      if (x < -40) continue;
      const y = g.y + (hash(g.n * 3 + i * 1.7) - 0.5) * band * 1.6;
      // (4 Dec 2026) Fading behind the head, so a streak never looks like a bar.
      const len = 10 + Math.round(hash(i + g.n) * 16);
      for (let s = 0; s < len; s += 2) {
        ctx.globalAlpha = 0.4 * k * (1 - s / len);
        ctx.fillRect(Math.round(x) + s, Math.round(y), 2, 1);
      }
    }
    // The sparks.
    const sparks = Math.round(Math.min(44, 26 * o.embers));
    const glows = whiteScale() >= 1;
    for (let i = 0; i < sparks; i++) {
      const born = hash(g.n * 11 + i * 0.37) * 1.4;
      const age = d - born;
      const life = 1.4 + hash(i * 2.1 + g.n) * 1.2;
      if (age < 0 || age > life) continue;
      const u = age / life;
      const speed = 150 + hash(i * 4.3 + g.n) * 120;
      const x = W + 10 + hash(i * 6.1 + g.n) * 60 - age * speed;
      if (x < -10) continue;
      const y = g.y + (hash(i * 8.7 + g.n) - 0.5) * band + Math.sin(age * 5 + i) * 3 - age * (6 + hash(i) * 12);
      const color = u < 0.35 ? '#ffd27a' : u < 0.7 ? '#ff8a32' : '#9a3a14';
      const a = Math.min(1, (1 - u) * 1.6) * Math.min(1, g.k * 1.8) * amount;
      if (glows && u < 0.7) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.3 * a;
        ctx.drawImage(glowSprite('255, 140, 50'), x - 4, y - 4, 8, 8);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), u < 0.5 && i % 3 === 0 ? 2 : 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // The storm proper (the Open Flats): long streaks of driven ash right across the view.
  drawDriven(ctx, t, storm, amount) {
    ctx.fillStyle = 'rgb(222, 216, 206)';
    for (let i = 0; i < 90; i++) {
      const y = Math.round(hash(i + 5000) * H + Math.sin(t * 0.9 + i) * 5);
      const x = wrap(hash(i + 5100) * (W + 80) - t * (220 + hash(i + 5200) * 160), W + 80) - 40;
      ctx.globalAlpha = (0.25 + 0.3 * hash(i + 5300)) * storm * amount;
      ctx.fillRect(Math.round(x), y, 8 + Math.round(hash(i + 5400) * 14), 1);
    }
    ctx.globalAlpha = 1;
  }
}
