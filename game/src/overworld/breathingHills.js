import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { sfx, music } from '../audio/music.js';
// (draft, 4 Dec 2026) The breath is heard before the hills, and stops when the fire is out (burning.js).
import { breathAt } from './burning.js';

// THE BREATHING HILLS (Chapter 6, area 12): the land breathes. (draft, 24 Nov 2026)
//
// Every so often the whole land breathes out. Just before, the light dims, as if everything had
// drawn in. Then a long slow push of hot air comes up out of every crack: the cracks glow brighter,
// ash lifts off the ground and drifts up, coats stir, and a sound far down, felt more than heard.
// Then it goes still again. It's only atmosphere: nothing hangs on it (Patrick dropped "the breath" as
// a puzzle), and nobody ever says what's breathing.
//
//   room:  breathing: { every: 13, phase: 0, strength: 1 }
//          every     seconds from one breath to the next (about 11-15 is right: slow, like sleep)
//          phase     seconds into the cycle the room starts (so the rooms aren't all in step)
//          strength  0..1.5, how big (the wallow and the listening rock feel it most)
//          quiet     true: no sound (a room with its own)
//          far       0..1: heard from a long way off, that much quieter (the hot ground before the hills)
// (draft, 4 Dec 2026) The breaths come quicker the nearer the cave: 13 s at the start of the hills, 6.5 s by
// the Bellows Pass. A room with no `breathing` of its own may be given one by burning.js.
//
// What it touches: the screen's light (drawOver), the ash weather's gust (windNow, which also stirs
// coats), and a lift of ash and sparks off the room's cracks (`*` and `+` tiles) near you.

const DIM_BEFORE = 1.6;   // seconds of the light drawing in before it breathes out
const OUT_RISE = 1.2;     // the push up
const OUT_HOLD = 0.8;
const OUT_FALL = 2.0;     // and it settles

// A quieter way in for the far-off breaths: the same sound, turned down.
const farBuses = new Map();
function farBus(level) {
  if (!music.ctx || !music.sfxBus) return null;
  if (!farBuses.has(level)) {
    const gain = music.ctx.createGain();
    gain.gain.value = level;
    gain.connect(music.sfxBus);
    farBuses.set(level, gain);
  }
  return farBuses.get(level);
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export class BreathingHills {
  constructor(scene, cfg) {
    this.scene = scene;
    this.every = cfg.every ?? 13;
    this.strength = cfg.strength ?? 1;
    this.quiet = Boolean(cfg.quiet);
    this.far = cfg.far ?? 1;
    this.t = (cfg.phase ?? 0) % this.every;
    this.heard = false;
    this.motes = [];
    // The cracks in the room, to lift ash off.
    this.cracks = [];
    const tiles = scene.roomData.tiles;
    for (let y = 0; y < tiles.length; y++) {
      for (let x = 0; x < tiles[y].length; x++) if (tiles[y][x] === '*' || tiles[y][x] === '+') this.cracks.push([x, y]);
    }
  }

  // Where in a breath we are: `dim` (0..1, the drawing in) and `out` (0..1, the breath out).
  phase() {
    const start = this.every - DIM_BEFORE - OUT_RISE - OUT_HOLD - OUT_FALL;
    const t = this.t - Math.max(0, start);
    let dim = 0;
    let out = 0;
    if (t > 0 && t < DIM_BEFORE) dim = Math.sin((t / DIM_BEFORE) * Math.PI / 2);
    const o = t - DIM_BEFORE;
    if (o >= 0) {
      if (o < OUT_RISE) { out = Math.sin((o / OUT_RISE) * Math.PI / 2); dim = 1 - out; }
      else if (o < OUT_RISE + OUT_HOLD) out = 1;
      else if (o < OUT_RISE + OUT_HOLD + OUT_FALL) out = 1 - (o - OUT_RISE - OUT_HOLD) / OUT_FALL;
    }
    return { dim, out, o };
  }

  update(dt) {
    this.t += dt;
    if (this.t >= this.every) { this.t -= this.every; this.heard = false; }
    const { out, o } = this.phase();
    if (!this.heard && o >= 0) {
      this.heard = true;
      if (!this.quiet && !this.scene.player?.hidden) {
        const bus = this.far < 1 ? farBus(this.far) : null;
        if (bus) music.sfx('hillBreath', bus);
        else if (this.far >= 1) sfx('hillBreath');
      }
    }
    // Ash lifting off the cracks near you, and a few sparks with it.
    if (out > 0.2 && this.cracks.length) {
      const cam = this.scene.camera;
      const want = Math.round(out * 3 * this.strength);
      for (let i = 0; i < want; i++) {
        const [cx, cy] = this.cracks[Math.floor(Math.random() * this.cracks.length)];
        const x = (cx + Math.random()) * T;
        const y = (cy + 0.6) * T;
        if (x < cam.x - T || x > cam.x + W + T || y < cam.y - T || y > cam.y + H + 2 * T) continue;
        this.motes.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: -(14 + Math.random() * 18), life: 1.4 + Math.random() * 1.2, age: 0, spark: Math.random() < 0.2 });
      }
    }
    for (const m of this.motes) {
      m.age += dt;
      m.x += m.vx * dt + Math.sin(m.age * 3 + m.y) * 0.15;
      m.y += m.vy * dt;
      m.vy *= 1 - dt * 0.4;
    }
    this.motes = this.motes.filter((m) => m.age < m.life);
    if (this.motes.length > 220) this.motes.splice(0, this.motes.length - 220);
  }

  // How hard the breath is pushing now, 0..1 (stirs the coats and the ash weather a little).
  windNow() {
    return this.phase().out * 0.45 * Math.min(1, this.strength);
  }

  drawOver(ctx) {
    const { dim, out } = this.phase();
    const s = this.strength;
    const cam = this.scene.camera;
    // The light drawing in.
    if (dim > 0) {
      ctx.fillStyle = `rgba(8, 4, 6, ${(0.16 * dim * s).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    // The breath out: a warm push of light up from below, and the cracks brightening.
    if (out > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, H, 0, 0);
      g.addColorStop(0, `rgba(120, 36, 12, ${(0.16 * out * s).toFixed(3)})`);
      g.addColorStop(1, 'rgba(120, 36, 12, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (const [cx, cy] of this.cracks) {
        const x = (cx + 0.5) * T - cam.x;
        const y = (cy + 0.5) * T - cam.y;
        if (x < -T || x > W + T || y < -T || y > H + T) continue;
        if (hash(cx * 31 + cy) > 0.5) continue;
        ctx.fillStyle = `rgba(255, 120, 40, ${(0.18 * out * s).toFixed(3)})`;
        ctx.fillRect(Math.round(x - 6), Math.round(y - 2), 12, 4);
      }
      ctx.restore();
    }
    // The ash and sparks it lifts.
    for (const m of this.motes) {
      const k = 1 - m.age / m.life;
      const x = Math.round(m.x - cam.x);
      const y = Math.round(m.y - cam.y);
      if (m.spark) ctx.fillStyle = k > 0.6 ? 'rgba(255, 190, 90, 0.9)' : `rgba(220, 90, 30, ${(k * 0.9).toFixed(2)})`;
      else ctx.fillStyle = `rgba(150, 146, 140, ${(k * 0.7).toFixed(2)})`;
      ctx.fillRect(x, y, m.spark ? 1 : 2, 1);
    }
  }
}

// A room in the Breathing Hills (with `breathing`) gets this; anywhere else, nothing.
export function makeBreathingHills(scene) {
  const cfg = breathAt(scene.roomData);
  return cfg ? new BreathingHills(scene, cfg) : null;
}
