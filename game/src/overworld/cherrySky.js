import { SCREEN_WIDTH as SW, SCREEN_HEIGHT as SH, TILE_SIZE as T } from '../config.js';
import { music } from '../audio/music.js';
import { flashScale } from '../state/settings.js';
import { daylight } from './daylight.js';
import { glowSprite } from './lamplight.js';
import { animationFrame, animationLength } from '../engine/animations.js';
import { chwkPaintSky, chwkPaintFarPagoda, CHWK_FIREWORK_COLOURS } from '../data/art/cherrywickConcept.js';

// CHERRYWICK'S SKY (draft, 16 Dec 2026; chapter 7, the festival town). A Cherrywick room whose top rows are open air
// above the roofs says so:
//
//   cherrySky: 'dusk' | 'night'        (or true: dusk or night by the room's hour; or { mood, h, seed, pagodas })
//   fireworks: 2                       about how many bursts are in the air over one screen's width (0: none)
//
// The room's top rows are solid `a` (behind the houses); the buildings, walls and lantern towers are props standing on
// the last of those rows. Over the `a` rows the sky is painted (the concept painters in cherrywickConcept.js: bands of
// colour dithered together, stars by night, far hills with blossom on them, a line of far roofs with lit windows, a far
// pagoda), so wherever a roof, a wall or a gap between houses leaves the air open, there's the sky. The horizon sits
// `h` pixels down (default: 28 above the last `a` row's foot); below it, down to the houses' feet, a dark band of far
// roofs and garden trees, in case a gap shows that low.
//
// Fireworks burst in the sky now and then, behind the roofs: a rocket's trail climbs, the shell blooms out, the sparks
// slow, droop and fade, and the next one goes up somewhere else a few seconds later. About one in three makes a soft
// far-off pop (the festival's own `burst`, turned well down). Everything is worked out from the room's clock.
//
// The night's shade (lamplight.js) is lifted off the open sky above the horizon, so the sky and the fireworks keep
// their colour while the street below is lit by its lanterns: drawShade (overworldScene.js) asks `cutShade`.
// Cheap to draw: one picture of the sky per room (kept), a few hundred one-pixel sparks, one picture for the cut.

const MOODS = new Set(['dusk', 'night', 'day']);
const SKY_CACHE = new Map();
const PALETTES = {
  night: ['red', 'gold', 'pink', 'green', 'blue', 'violet', 'white', 'gold', 'pink'],
  dusk: ['gold', 'pink', 'white', 'gold', 'red', 'violet'],
  day: ['pink', 'white', 'gold'],
};
const KINDS = ['peony', 'peony', 'willow', 'ring', 'peony', 'chrys'];
const INNER = { red: 'gold', gold: 'red', pink: 'white', green: 'gold', blue: 'white', violet: 'pink', white: 'pink' };
const FAR = { dusk: ['#3e2350', '#5a2c58'], night: ['#120e26', '#1c1634'], day: ['#7aa88a', '#8cb898'] };

function hash(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');

export class CherrySky {
  constructor(scene, data) {
    this.scene = scene;
    const spec = typeof data.cherrySky === 'object' ? data.cherrySky : { mood: data.cherrySky };
    this.spec = spec;
    this.roomW = data.tiles[0].length * T;
    // The band of open air: every row from the top that is all `a`.
    let rows = 0;
    while (rows < data.tiles.length && /^[aD]+$/.test(data.tiles[rows])) rows++;
    this.bandH = rows * T;
    this.h = spec.h ?? Math.max(24, this.bandH - 28);
    this.amount = data.fireworks ?? null;
    this.picture = null;
    this.mask = null;
    this.mood = null;
    this.popped = new Map();
    this.seed = spec.seed ?? (String(data.id).split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % 97) + 1;
  }

  // Dusk or night: the room's own word, or its hour.
  moodNow() {
    if (MOODS.has(this.spec.mood)) return this.spec.mood;
    return daylight().night > 0.6 ? 'night' : 'dusk';
  }

  paint() {
    const mood = this.moodNow();
    if (this.picture && this.mood === mood) return this.picture;
    this.mood = mood;
    const key = `${this.scene.roomData.id}:${mood}:${this.roomW}:${this.h}:${this.bandH}`;
    let pic = SKY_CACHE.get(key);
    if (!pic) {
      pic = Object.assign(document.createElement('canvas'), { width: this.roomW, height: this.bandH });
      const c = pic.getContext('2d');
      chwkPaintSky(c, this.roomW, this.h, mood, this.seed);
      const pagodas = this.spec.pagodas ?? [[Math.round(this.roomW * (0.3 + hash(this.seed, 3) * 0.4)), 4]];
      for (const [x, tiers] of pagodas) chwkPaintFarPagoda(c, x, this.h - 3, mood, tiers ?? 4);
      // Below the horizon: far roofs and garden trees, dark, with a lit window here and there.
      const [a, b] = FAR[mood] ?? FAR.dusk;
      c.fillStyle = a;
      c.fillRect(0, this.h, this.roomW, this.bandH - this.h);
      for (let x = 0; x < this.roomW; x += 1) {
        const bump = Math.round(Math.sin(x / 9 + this.seed) * 2 + Math.sin(x / 23) * 3 + hash(Math.floor(x / 5), 1, this.seed) * 2);
        c.fillStyle = b;
        c.fillRect(x, this.h + 4 + bump, 1, this.bandH);
        if (mood !== 'day' && hash(Math.floor(x / 3), 2, this.seed) < 0.05 && x % 3 === 0) {
          c.fillStyle = mood === 'night' ? '#ffb860' : '#ffd070';
          c.fillRect(x, this.h + 9 + Math.floor(hash(x, 4, this.seed) * 6), 2, 2);
        }
      }
      if (SKY_CACHE.size > 6) SKY_CACHE.clear();
      SKY_CACHE.set(key, pic);
    }
    this.picture = pic;
    return pic;
  }

  // Where the sky shows above the horizon: everything up there that no prop stands in front of. Worked out once,
  // from the props' own pictures (every frame of an animated one).
  makeMask() {
    const m = Object.assign(document.createElement('canvas'), { width: this.roomW, height: this.h });
    const c = m.getContext('2d');
    c.fillStyle = '#000';
    c.fillRect(0, 0, this.roomW, this.h);
    c.globalCompositeOperation = 'destination-out';
    for (const p of this.scene.room.props ?? []) {
      // (16 Dec 2026) Flat props count too: up here a flat prop is ground laid over the sky band (a lane going up
      // between the houses, chwa_lane), and it must take the shade like the street it is.
      if (!p.sprite) continue;
      const frames = [p.sprite];
      const n = p.animation ? animationLength(p.animation) : 0;
      for (let i = 0; i < n; i++) { const f = animationFrame(p.animation, i, 1); if (f) frames.push(f); }
      for (const f of frames) {
        const x = p.x + Math.floor((p.width - f.width) / 2);
        const y = p.y + T - (p.raise ?? 0) - (p.lift ?? 0) - f.height;
        if (y >= this.h) continue;
        c.drawImage(f, x, y);
      }
    }
    this.mask = m;
    // How deep the open sky goes in each column (the fireworks go up where it's open).
    const px = c.getImageData(0, 0, this.roomW, this.h).data;
    this.open = new Float32Array(this.roomW);
    for (let x = 0; x < this.roomW; x++) {
      let y = 0;
      while (y < this.h && px[(y * this.roomW + x) * 4 + 3] > 0) y++;
      this.open[x] = y;
    }
    return m;
  }

  // drawShade (overworldScene.js): lift the shade off the open sky.
  cutShade(dark) {
    const cam = this.scene.camera;
    if (cam.y >= this.h) return;
    const mask = this.mask ?? this.makeMask();
    dark.globalAlpha = 1;
    dark.drawImage(mask, -Math.round(cam.x), -Math.round(cam.y));
  }

  // The fireworks in the air just now: each slot sends one up, lets it burst and fade, rests, and goes again.
  bursts(t) {
    const mood = this.moodNow();
    const per = this.amount ?? (mood === 'night' ? 5 : mood === 'dusk' ? 1.4 : 0);
    if (!this.open) this.makeMask();
    if (per <= 0) return [];
    const slots = Math.max(1, Math.round(per * this.roomW / SW));
    const out = [];
    const pal = PALETTES[mood] ?? PALETTES.dusk;
    const big = mood === 'night' ? 1 : 0.8;
    for (let k = 0; k < slots; k++) {
      const period = 3.8 + hash(k, 1, this.seed) * 2.6 + (mood === 'night' ? 0 : 2.5);
      const u = t + hash(k, 2, this.seed) * period;
      const cycle = Math.floor(u / period);
      const age = u - cycle * period;
      const rise = 0.75 + hash(k, cycle, 3) * 0.4;
      const kind = KINDS[Math.floor(hash(k, cycle, 4) * KINDS.length)];
      const life = kind === 'willow' ? 3.1 : 2.3;
      if (age > rise + life) continue;
      // Where it goes up: the best of three tries at open sky (over a low roof, a wall, a gap between houses).
      const margin = 24;
      let x = 0; let depth = -1;
      for (let j = 0; j < 3; j++) {
        const cx = Math.round(margin + hash(k, cycle, 5 + j * 17) * (this.roomW - margin * 2));
        const d = this.open[cx] ?? 0;
        if (d > depth) { depth = d; x = cx; }
      }
      // Small and high, like the concept's: the whole flower fits in the open sky over the roof below it.
      const R = (11 + hash(k, cycle, 7) * 9) * big * (kind === 'ring' ? 0.85 : 1);
      const room = Math.max(0, depth - R * 1.6 - 4);
      const y = Math.max(R * 0.6, Math.min(this.h - 10, R * 0.8 + hash(k, cycle, 6) * room));
      const colour = pal[Math.floor(hash(k, cycle, 8) * pal.length)];
      out.push({ k, cycle, age, rise, life, kind, x, y, R, colour, seed: k * 977 + cycle * 131 });
    }
    return out;
  }

  // Behind the room's props (straight after its ground picture): the sky, its stars, the fireworks.
  drawBack(ctx) {
    const cam = this.scene.camera;
    if (cam.y >= this.bandH) return;
    const pic = this.paint();
    const sx = Math.max(0, Math.round(cam.x));
    const w = Math.min(SW, this.roomW - sx);
    const h = Math.min(this.bandH - Math.max(0, Math.round(cam.y)), SH);
    if (w <= 0 || h <= 0) return;
    const sy = Math.max(0, Math.round(cam.y));
    ctx.drawImage(pic, sx, sy, w, h, sx - Math.round(cam.x), sy - Math.round(cam.y), w, h);
    const t = this.scene.time;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, -Math.round(cam.y), SW, this.h);
    ctx.clip();
    // A few stars twinkling (by night).
    if (this.mood === 'night') {
      for (let i = 0; i < 26; i++) {
        const x = Math.round(hash(i, 11, this.seed) * this.roomW - cam.x);
        if (x < 0 || x >= SW) continue;
        const y = Math.round(hash(i, 12, this.seed) * this.h * 0.7 - cam.y);
        const tw = 0.5 + 0.5 * Math.sin(t * (1.1 + hash(i, 13) * 2.2) + i * 1.7);
        ctx.globalAlpha = tw;
        ctx.fillStyle = i % 4 ? '#c8c0e8' : '#ffffff';
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.globalAlpha = 1;
    }
    this.flash = null;
    for (const b of this.bursts(t)) this.drawBurst(ctx, b, cam);
    ctx.restore();
  }

  drawBurst(ctx, b, cam) {
    const ox = -Math.round(cam.x);
    const oy = -Math.round(cam.y);
    if (b.x + ox < -b.R * 1.5 || b.x + ox > SW + b.R * 1.5) return;
    const C = CHWK_FIREWORK_COLOURS[b.colour] ?? CHWK_FIREWORK_COLOURS.gold;
    const dot = (x, y, col, a, s = 1) => {
      if (a <= 0.02) return;
      ctx.globalAlpha = Math.min(1, a);
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x + ox), Math.round(y + oy), s, s);
    };
    if (b.age < b.rise) {
      // The rocket climbing from the horizon, a short wavering trail under it.
      const k = b.age / b.rise;
      const e = 1 - (1 - k) ** 2;
      const y0 = this.h + 4;
      for (let j = 0; j < 8; j++) {
        const kk = Math.max(0, e - j * 0.03);
        const y = y0 + (b.y - y0) * kk;
        const x = b.x + Math.sin(kk * 18 + b.seed) * 1.2;
        dot(x, y, j === 0 ? '#fffbe0' : C[2], j === 0 ? 1 : 0.6 - j * 0.07, j === 0 ? 2 : 1);
      }
      ctx.globalAlpha = 1;
      return;
    }
    const age = b.age - b.rise;
    // The pop: once, as it bursts, about one in three, and only on screen.
    if (age < 0.25 && this.popped.get(b.k) !== b.cycle) {
      this.popped.set(b.k, b.cycle);
      if (hash(b.k, b.cycle, 9) < 0.34) this.pop();
    }
    const lifeK = age / b.life;
    // The burst's own soft light.
    if (age < 0.7) {
      const r = b.R * (1.2 + age * 1.4);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (this.mood === 'night' ? 0.5 : 0.3) * (1 - age / 0.7);
      ctx.drawImage(glowSprite(rgbOf(C[1])), b.x + ox - r, b.y + oy - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'source-over';
      if (age < 0.35) this.flash = { colour: C[2], k: 1 - age / 0.35, x: b.x };
    }
    const willow = b.kind === 'willow';
    const ring = b.kind === 'ring';
    const chrys = b.kind === 'chrys';
    const rays = ring ? 26 : Math.max(18, Math.round(b.R * 1.15));
    const drag = willow ? 3 : 4.2;
    const fall = willow ? 16 : 7;
    const out = (a) => 1 - Math.exp(-drag * a);
    const fade = Math.max(0, 1 - lifeK ** 2.2);
    const colourAt = (lk) => (age < 0.12 ? '#ffffff' : lk < 0.3 ? C[3] : lk < 0.6 ? C[2] : C[1]);
    for (let i = 0; i < rays; i++) {
      const a = ((i + (hash(i, 5, b.seed) - 0.5) * 0.5) / rays) * Math.PI * 2;
      const sp = ring ? 1 : 0.8 + hash(i, 6, b.seed) * 0.25;
      const tw = lifeK > 0.6 ? (hash(i, Math.floor(this.scene.time * 12), b.seed) > 0.4 ? 1 : 0.3) : 1;
      // The star at the ray's head, and its streak back toward the heart: as long as the way it came in the last
      // moment (long while it flies out, shrinking to a spark as it slows), the willow's drooping all the way.
      const back = willow ? 0.5 : chrys ? 0.4 : ring ? 0.18 : 0.32;
      const d0 = b.R * sp * out(age);
      const d1 = b.R * sp * out(Math.max(0, age - back));
      const n = Math.min(willow ? 22 : 16, Math.max(1, Math.ceil((d0 - d1) * 1.3)));
      for (let j = 0; j < n; j++) {
        const f = j / n;
        const aj = Math.max(0, age - back * f);
        const d = d0 + (d1 - d0) * f;
        const x = b.x + Math.cos(a) * d;
        const y = b.y + Math.sin(a) * d * 0.94 + fall * aj * aj;
        const col = j === 0 ? colourAt(lifeK) : willow ? C[f < 0.5 ? 2 : 1] : C[f < 0.35 ? 2 : f < 0.7 ? 1 : 0];
        dot(x, y, col, fade * tw * (j === 0 ? 1 : 0.9 * (1 - f * f)), j === 0 && age < 1.3 && !willow ? 2 : 1);
      }
    }
    // A peony's heart: a smaller ring of the second colour.
    if (b.kind === 'peony') {
      const I = CHWK_FIREWORK_COLOURS[INNER[b.colour] ?? 'gold'];
      const n = Math.max(8, Math.round(b.R * 0.4));
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * Math.PI * 2;
        const d = b.R * 0.42 * out(age);
        dot(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d * 0.94 + fall * 0.6 * age * age, lifeK < 0.4 ? I[2] : I[1], fade * 0.9);
      }
    }
    ctx.globalAlpha = 1;
  }

  // A soft far-off pop: the festival's `burst`, well down, through the ambience's level.
  pop() {
    try {
      const a = music.ctx;
      if (!a || a.state !== 'running' || !music.ambienceBus) return;
      if (!this.popBus) {
        this.popBus = a.createGain();
        this.popBus.gain.value = 0.3;
        this.popBus.connect(music.ambienceBus);
      }
      music.sfx('burst', this.popBus);
    } catch { /* no sound is fine */ }
  }

  // Over everything, after the night's shade: the faintest wash of a fresh burst's colour over the street.
  drawOver(ctx) {
    const f = this.flash;
    if (!f) return;
    const k = f.k * flashScale() * (this.mood === 'night' ? 0.05 : 0.025);
    if (k < 0.004) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = k;
    ctx.fillStyle = f.colour;
    ctx.fillRect(0, 0, SW, SH);
    ctx.restore();
  }
}

export function makeCherrySky(scene) {
  const d = scene.roomData;
  // (Only over a band of solid `a` rows at the top: without one there's no open air to paint.)
  // (16 Dec 2026) `D` counts as part of the band too: a lane can run up through it to a door on the top edge (ww_1).
  if (!d.cherrySky || d.indoors || !/^[aD]*a[aD]*$/.test(d.tiles?.[0] ?? '')) return null;
  return new CherrySky(scene, d);
}
