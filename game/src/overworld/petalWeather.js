import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { music } from '../audio/music.js';
import { hash } from '../engine/noise.js';

// PETAL WEATHER (Chapter 7, draft 5 December 2026): the blossom valley's sky. Every outdoor room
// drawn as the valley (`tileLook: 'blossom'`, not `indoors`) has it without asking:
//
//  - petals coming down all the time, slow and fluttering, each turning over as it falls (four
//    little shapes in turn), drifting with the air and swaying;
//  - PETAL GUSTS on a rhythm: first a TELL (petals lifting in at the upwind edge of the screen,
//    about a second before), then the gust itself, a rush of wind you hear, with ribbons of
//    petals streaming across the whole view the way it blows and the falling petals shoved along.
//    A BIG gust (a 2 in the rhythm's pattern) is longer, thicker and brighter.
//
// The gusts are what lift Ves's glide (petalGlide.js), so their rhythm is the room's to set:
//
//   petalWind: { dir: 'left', every: 7, blow: 2.4, offset: 0, pattern: [1, 1, 2] },
//
//   dir      which way it blows: 'left' or 'right' (the way the petals stream)
//   every    seconds from the start of one gust to the start of the next
//   blow     how many seconds a gust blows (a big one blows a third longer)
//   offset   seconds to shift the rhythm by (so two rooms side by side don't gust together)
//   pattern  each gust in turn, 1 an ordinary gust, 2 a big one; it repeats
//
// Without `petalWind` a room still gusts now and then (every 12 s or so, all ordinary). How much
// falls can be tuned with `petals: { amount: 0.5 }`; `petals: false` turns it all off (a room
// under a roof of trees, say).
//
// Everything is worked out from the scene's clock, so a still of a room comes out the same; the
// one thing kept from frame to frame is how far the wind has shoved the falling petals.

const TELL = 1.1;           // seconds of warning before each gust
const RISE = 0.35;          // seconds for a gust to get up to strength
const FALL = 0.6;           // and to die away
const DEFAULT_WIND = { dir: 'left', every: 12, blow: 2.2, pattern: [1] };

const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2', '#fbd3e1'];
const PETAL_SHADE = '#d8709a';
const PETAL_LIT = '#fff4f8';

const wrap = (v, n) => ((v % n) + n) % n;

export const isBlossomData = (data) => data?.tileLook === 'blossom';

// The room's rhythm of gusts, with everything filled in.
export function petalWindOf(data) {
  const spec = { ...DEFAULT_WIND, ...(data?.petalWind ?? {}) };
  if (data?.petalWind?.offset == null) {
    // Rooms without a set rhythm: shifted by their id, so neighbours don't gust in step.
    let h = 0;
    for (const ch of String(data?.id ?? '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    spec.offset = data?.petalWind ? 0 : (h % 1000) / 1000 * spec.every;
  }
  spec.sign = spec.dir === 'right' ? 1 : -1;
  spec.pattern = spec.pattern?.length ? spec.pattern : [1];
  return spec;
}

// The wind at time `t`:
//   k         how hard it's blowing now, 0 (still) to 1 (the gust at full strength)
//   strength  this gust's strength from the pattern (1 or 2); while still, the next one's
//   blowing   whether a gust is blowing now
//   tell      0 to 1 over the second before a gust (the petals lifting in)
//   left      seconds of this gust still to blow
//   n         which gust this is (counting from the start of the clock)
//   sign      -1 blowing left, 1 blowing right
export function gustAt(wind, t) {
  const c = t + wind.offset;
  const n = Math.floor(c / wind.every);
  const phase = c - n * wind.every;
  const strength = wind.pattern[wrap(n, wind.pattern.length)];
  const blow = wind.blow * (strength >= 2 ? 4 / 3 : 1);
  const blowing = phase < blow;
  const k = blowing ? Math.min(1, phase / RISE) * Math.min(1, (blow - phase) / FALL) : 0;
  const tell = !blowing && phase > wind.every - TELL ? (phase - (wind.every - TELL)) / TELL : 0;
  const next = wind.pattern[wrap(n + 1, wind.pattern.length)];
  return { k, strength: blowing ? strength : next, blowing, tell, left: blowing ? blow - phase : 0, phase, n: blowing ? n : n + 1, sign: wind.sign };
}

export function makePetalWeather(scene) {
  const data = scene.roomData;
  if (!isBlossomData(data) || data.indoors || scene.spire || data.petals === false) return null;
  return new PetalWeather(scene, data);
}

export class PetalWeather {
  constructor(scene, data) {
    this.scene = scene;
    this.wind = petalWindOf(data);
    this.amount = data.petals?.amount ?? 1;
    this.push = 0;
    this.heardN = null;
  }

  gustAt(t = this.scene.time) {
    return gustAt(this.wind, t);
  }

  // How hard the party's coats and Ves's umbrella blow (gustFlutter.js only blows them leftwards).
  windNow(t = this.scene.time) {
    const g = this.gustAt(t);
    return this.wind.sign < 0 ? g.k * (g.strength >= 2 ? 0.95 : 0.62) : 0;
  }

  update(dt) {
    const g = this.gustAt();
    // The air always moves a little the way the wind blows; a gust shoves it hard.
    this.push += dt * this.wind.sign * (5 + g.k * (g.strength >= 2 ? 190 : 130));
    // The rush of wind, once at the start of each gust.
    if (g.blowing && g.n !== this.heardN && g.phase < 0.5) {
      this.heardN = g.n;
      music.gustCue?.(g.strength >= 2 ? 0.9 : 0.55);
    }
  }

  // A petal at (x, y) on the screen, turned to one of four shapes as it tumbles.
  petal(ctx, x, y, turn, color, big) {
    const s = turn & 3;
    x = Math.round(x);
    y = Math.round(y);
    ctx.fillStyle = color;
    if (s === 0) ctx.fillRect(x, y, big ? 3 : 2, 1);
    else if (s === 1) { ctx.fillRect(x, y, 2, 1); ctx.fillRect(x + 1, y + 1, 1, 1); }
    else if (s === 2) ctx.fillRect(x, y, 1, big ? 2 : 1);
    else { ctx.fillRect(x, y, 2, 2); }
    if (s === 0 || s === 3) {
      ctx.fillStyle = s === 3 ? PETAL_LIT : PETAL_SHADE;
      ctx.fillRect(x + (s === 3 ? 0 : 1), y + (s === 3 ? 0 : 1), 1, 1);
    }
  }

  drawOver(ctx) {
    const scene = this.scene;
    const t = scene.time;
    const amount = this.amount * (scene.weatherAmount ?? 1);
    if (amount <= 0) return;
    const cam = scene.camera;
    const g = this.gustAt(t);
    const sign = this.wind.sign;
    // Falling petals: three depths, the near ones bigger, quicker and moving more with the camera.
    const count = Math.round(70 * amount);
    const spanW = W + 40;
    const spanH = H + 30;
    for (let i = 0; i < count; i++) {
      const depth = i % 3;
      const par = 0.7 + depth * 0.15;
      const fall = 8 + hash(i * 3.1) * 7 + depth * 4;
      const sway = 4 + hash(i * 5.7) * 9;
      const freq = 0.6 + hash(i * 7.3) * 0.9;
      const x0 = hash(i * 1.7) * spanW;
      const y0 = hash(i * 2.9) * spanH;
      const x = wrap(x0 - cam.x * par + this.push * (0.5 + depth * 0.3) + Math.sin(t * freq + i) * sway, spanW) - 20;
      const y = wrap(y0 + t * fall - cam.y * par + Math.sin(t * freq * 1.7 + i) * 2, spanH) - 15;
      const turn = Math.floor(t * (3 + hash(i * 9.1) * 4) + i);
      this.petal(ctx, x, y, turn, PETAL[i % PETAL.length], depth === 2);
    }
    // The tell: petals lifting in at the upwind edge, more and more of them.
    if (g.tell > 0) this.drawTell(ctx, t, g);
    if (g.k > 0) this.drawGust(ctx, t, g);
  }

  drawTell(ctx, t, g) {
    const sign = this.wind.sign;
    const n = Math.round(24 * g.tell * (g.strength >= 2 ? 1.5 : 1));
    for (let i = 0; i < n; i++) {
      const lane = hash(i * 4.3 + g.n) * H;
      const reach = g.tell * (30 + hash(i * 6.1) * 50);
      const x = sign > 0 ? reach - 10 : W - reach + 10;
      const y = lane + Math.sin(t * 6 + i) * 3 - g.tell * 6;
      this.petal(ctx, x, y, Math.floor(t * 9 + i), PETAL[(i + 2) % PETAL.length], false);
    }
  }

  // The gust: long curving streaks of wind sweeping right across the view the way it blows, each
  // with a ribbon of petals riding it, bright at its head and fading down its tail. A big gust has
  // more of them, longer and thicker, and the petals crowd thicker along them.
  drawGust(ctx, t, g) {
    const sign = this.wind.sign;
    const big = g.strength >= 2;
    const streaks = big ? 7 : 4;
    const speed = big ? 320 : 250;
    const cam = this.scene.camera;
    for (let r = 0; r < streaks; r++) {
      const laneY = wrap(hash(r * 13.1 + g.n * 0.7) * (H + 40) - cam.y * 0.25, H + 40) - 20;
      const wave = 6 + hash(r * 3.3) * 10;
      const length = (big ? 90 : 60) + hash(r * 5.9) * 50;
      const span = W + length + 80;
      // Each streak starts at its own moment in the gust, so they come through one after another.
      const head = (g.phase - hash(r * 2.7 + g.n) * 0.8) * speed;
      if (head < 0) continue;
      const along = head % span;
      const fade = g.k * Math.min(1, head / 60);
      for (let d = 0; d < length; d += 1) {
        const a = along - d;
        const x = sign > 0 ? a - 40 : W + 40 - a;
        if (x < -2 || x > W + 2) continue;
        const y = laneY + Math.sin((a + r * 40) * 0.03 + t * 1.2) * wave + d * 0.04 * wave;
        const alpha = fade * (1 - d / length) * (big ? 0.75 : 0.6);
        if (alpha < 0.04) continue;
        ctx.fillStyle = `rgba(255, 250, 252, ${alpha.toFixed(3)})`;
        ctx.fillRect(Math.round(x), Math.round(y), 1, big && d < length * 0.5 ? 2 : 1);
        // Petals riding it, thickest near the head.
        if (d % (big ? 4 : 6) === 0 && hash(r * 31 + d) < 1 - d / length) {
          const off = (hash(r * 17 + d * 3) - 0.5) * 8;
          this.petal(ctx, x, y + off, Math.floor(t * 14 + d + r), PETAL[(d + r) % PETAL.length], big);
        }
      }
    }
  }
}
