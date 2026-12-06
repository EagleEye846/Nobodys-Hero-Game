import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { isAshWeather } from './ashWeather.js';

// THE BURNING, GETTING WORSE (Chapter 6; draft, 4 Dec 2026).
//
// The chapter's aim is to stop the burning, so the burning has to be seen getting worse the nearer
// you get to where it started. Nobody says so: the land shows it, the same way all chapter.
//
//   - more ash coming down, a step up every stretch of the road (the weather's flakes and haze);
//   - the ember light in the sky to the north-east: first low and faint from the Open Flats, then in
//     every stretch a little higher and brighter, and in the Breathing Hills and on the stair under
//     the cave it's overhead;
//   - the land's breath (breathingHills.js): felt once underground in the Flint Pits, as dust shaken
//     down off the gallery roofs; heard faintly on the hot ground past them; then the hills' own.
//
// One table, by room id, in the order you walk it. Hearth is left out on purpose: down in its
// trenches you can't see the skyline, and Haw's orange nights are still only "some nights" there.
// Rooms under a roof or under the ground get no sky. The cave mouth keeps its own light.
// Once the fire is out (dragon_beaten) all of it stops: no glow, no breath, the ash as it was.
//
//   ash     how much more ash than the room asks for (1 is none)
//   glow    0..1, how strong the ember glow in the north-east is
//   over    0..1, how far it has come overhead
//   breath  the land's breath here, where the room has none of its own (see breathingHills.js)

const STRETCHES = [
  // The Ash Road: nothing in the sky until the Open Flats.
  [/^ash_(seabed|tideline|buried_road|cinder_field|orchard)$/, { ash: 1, glow: 0 }],
  [/^ash_/, { ash: 1, glow: 0.14 }],
  // The buried woods and the six old camps.
  [/^aw_/, { ash: 1.05, glow: 0.16 }],
  [/^(camps_|secret_goat)/, { ash: 1.08, glow: 0.22 }],
  // The Ashwater, Cinderford, the Kilnworks.
  [/^rv_/, { ash: 1.14, glow: 0.26 }],
  [/^fd_/, { ash: 1.18, glow: 0.32 }],
  [/^kw_/, { ash: 1.22, glow: 0.38 }],
  // The High Downs and the Watch: above most of the ash, so the sky is plain to see.
  [/^(dn_|wt_)/, { ash: 1.26, glow: 0.46 }],
  [/^fp_shaft_head$/, { ash: 1.3, glow: 0.5 }],
  // The ash line to Pim's hollow: the hot ground, and the first breaths heard, far off.
  [/^el_(ash_line|scale_field|glowing_flats|bellows|pims_hollow)$/, { ash: 1.3, glow: 0.58, breath: { every: 24, strength: 0.35, far: 0.4 } }],
  // The Slag Rivers and Slagside.
  [/^(sr_|ss_)/, { ash: 1.34, glow: 0.68, over: 0.2, breath: { every: 19, strength: 0.5, far: 0.6 } }],
  // The Breathing Hills (their rooms set their own breath), and the last climb.
  [/^bh_/, { ash: 1.38, glow: 0.82, over: 0.6 }],
  [/^el_(wind_bridge|claw_stair|chalk_scale)$/, { ash: 1.4, glow: 0.92, over: 1, breath: { every: 7, strength: 1.1 } }],
];

// Flint Pits galleries where the first breath is felt: dust off the roof, once a visit.
const QUAKE_ROOMS = new Set(['fp_prop_gallery', 'fp_echo_galleries', 'fp_flint_cathedral', 'fp_lost_level']);

const fireIsOut = () => (WORLD_STATE.seenScenes ?? []).includes('dragon_beaten');

// What the burning is doing in this room (null: nothing, or the fire is out).
export function burningAt(roomData) {
  const id = roomData?.id ?? '';
  if (fireIsOut()) return null;
  for (const [test, stretch] of STRETCHES) if (test.test(id)) return stretch;
  return null;
}

// The ash weather's settings with this stretch's step up (ashWeather.js).
export function worseAsh(roomData, settings) {
  const ash = burningAt(roomData)?.ash ?? 1;
  if (ash === 1) return settings;
  return { ...settings, flakes: settings.flakes * ash, haze: Math.min(0.9, settings.haze * (1 + (ash - 1) * 0.6)) };
}

// The land's breath for a room with none of its own (breathingHills.js). A room's own always wins.
export function breathAt(roomData) {
  if (fireIsOut()) return null;
  if (roomData.breathing) return roomData.breathing;
  if (roomData.indoors) return null;
  return burningAt(roomData)?.breath ?? null;
}

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// The ember glow in the sky, and the Flint Pits' dust.
class Burning {
  constructor(scene, stretch, quake) {
    this.scene = scene;
    this.glow = stretch?.glow ?? 0;
    this.over = stretch?.over ?? 0;
    this.t = 0;
    // The quake: a few seconds after you come in, once a visit.
    this.quakeAt = quake ? 5 + Math.random() * 3 : null;
    this.dust = [];
  }

  update(dt) {
    this.t += dt;
    if (this.quakeAt !== null && this.t >= this.quakeAt && !this.scene.player?.hidden) {
      this.quakeAt = null;
      sfx('hillBreath');
      this.scene.shakeCamera?.(1.5, 1.1);
      // Dust off the roof: down the whole view, thicker in a few places.
      for (let i = 0; i < 90; i++) {
        const lane = hash(i * 3.7) < 0.6 ? Math.floor(hash(i) * 5) * (W / 5) + hash(i * 9.1) * 30 : hash(i * 5.3) * W;
        this.dust.push({ x: lane, y: -hash(i * 2.3) * 40, vy: 34 + hash(i * 7.7) * 46, delay: hash(i * 1.3) * 1.2, age: 0, life: 1.6 + hash(i * 4.1) * 1.4 });
      }
    }
    for (const d of this.dust) {
      if (d.delay > 0) { d.delay -= dt; continue; }
      d.age += dt;
      d.y += d.vy * dt;
      d.x += Math.sin(d.age * 4 + d.vy) * 0.2;
    }
    if (this.dust.length) this.dust = this.dust.filter((d) => d.age < d.life);
  }

  drawOver(ctx) {
    if (this.glow > 0) {
      // A slow swell, never still, never quick: something breathing on the clouds from underneath.
      const swell = 0.8 + 0.2 * Math.sin(this.t * 0.7) + 0.06 * Math.sin(this.t * 1.9 + 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Low in the north-east: the top right of the view.
      const r = W * (0.45 + 0.5 * this.glow);
      const g = ctx.createRadialGradient(W, 0, 0, W, 0, r);
      const a = 0.28 * this.glow * swell;
      g.addColorStop(0, `rgba(240, 124, 40, ${a.toFixed(3)})`);
      g.addColorStop(0.5, `rgba(210, 88, 28, ${(a * 0.4).toFixed(3)})`);
      g.addColorStop(1, 'rgba(170, 60, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // Overhead: down from the top of the view.
      if (this.over > 0) {
        const o = ctx.createLinearGradient(0, 0, 0, H * 0.75);
        o.addColorStop(0, `rgba(214, 100, 34, ${(0.09 * this.over * swell).toFixed(3)})`);
        o.addColorStop(1, 'rgba(214, 100, 34, 0)');
        ctx.fillStyle = o;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }
  }

  // The dust off the roof, over the pits' dark (faint: you half see it, by the ember).
  drawDust(ctx) {
    for (const d of this.dust) {
      if (d.delay > 0) continue;
      const k = 1 - d.age / d.life;
      ctx.fillStyle = `rgba(214, 208, 194, ${(k * 0.5).toFixed(2)})`;
      ctx.fillRect(Math.round(d.x), Math.round(d.y), d.vy > 60 ? 2 : 1, d.vy > 60 ? 2 : 1);
    }
  }
}

// A chapter 6 room under the open sky with the glow over it, or a Flint Pits gallery with its
// quake, gets this; anywhere else (and everywhere once the fire is out), nothing.
export function makeBurning(scene) {
  const data = scene.roomData;
  if (fireIsOut()) return null;
  const quake = QUAKE_ROOMS.has(data.id);
  const sky = !data.indoors && isAshWeather(data.weather) ? burningAt(data) : null;
  if (!quake && !(sky && sky.glow > 0)) return null;
  return new Burning(scene, sky, quake);
}
