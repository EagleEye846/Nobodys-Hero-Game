// CHAPTER 7, WAVE 2 SPELL LOOKS (draft, 6 Dec 2026): one look per new spell, drawn over the stage like the rest of
// src/battle/spellEffects.js (which looks here for any kind it doesn't have). Stage pixels, 2-pixel squares, each
// effect worked out every frame from a few numbers (where, how long, a seed). Real art where there is some: Ves's
// umbrella is her own sprite (src/data/art/partyBattle.js), Bramble is his own (member sprites, passed in `sprite`).
// The things that stay up over a fight (an ice crust, a wedge, a laced pair, the thunder egg) are drawn by
// spells7.js and weather.js, with the same little helpers exported here.

import { makeSprite } from '../engine/sprite.js';
import { KIT_WEAPONS } from '../data/art/partyBattle.js';

export const PX = 2;
const STAGE_W = 320;
const STAGE_H = 164;

export function rand(seed, i, salt = 0) {
  let n = (seed * 374761393 + i * 668265263 + salt * 2246822519) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function square(ctx, x, y, color, size = PX) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x / PX) * PX, Math.round(y / PX) * PX, size, size);
}
export function streak(ctx, ax, ay, bx, by, color, upTo = 1, size = PX) {
  const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / PX));
  const last = Math.floor(steps * Math.max(0, Math.min(1, upTo)));
  for (let s = 0; s <= last; s++) square(ctx, ax + ((bx - ax) * s) / steps, ay + ((by - ay) * s) / steps, color, size);
}
export function ring(ctx, x, y, radius, color, squash = 0.6, gaps = 0) {
  const count = Math.max(8, Math.round(radius * 1.2));
  for (let i = 0; i < count; i++) {
    if (gaps && i % gaps === 0) continue;
    const a = (i / count) * Math.PI * 2;
    square(ctx, x + Math.cos(a) * radius, y + Math.sin(a) * radius * squash, color);
  }
}
export function plus(ctx, x, y, color, arm = 1) {
  for (let k = -arm; k <= arm; k++) {
    square(ctx, x + k * PX, y, color);
    square(ctx, x, y + k * PX, color);
  }
}
const fade = (t, life, tail = 0.35) => Math.max(0, Math.min(1, (life - t) / (life * tail)));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => 1 - (1 - clamp01(t)) ** 3;
// A point along a hop from a to b (p 0-1), `lift` pixels up at its top.
const arc = (a, b, p, lift) => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p - Math.sin(Math.PI * p) * lift });
// A jagged bolt from a to b (the same jags for a few frames, then new ones).
export function bolt(ctx, a, b, colors, seed, flick) {
  let x = a.x;
  let y = a.y;
  const steps = 7;
  for (let s = 1; s <= steps; s++) {
    const nx = a.x + ((b.x - a.x) * s) / steps + (s < steps ? (rand(seed, s, flick) - 0.5) * 14 : 0);
    const ny = a.y + ((b.y - a.y) * s) / steps + (s < steps ? (rand(seed, s, flick + 9) - 0.5) * 8 : 0);
    streak(ctx, x, y, nx, ny, colors[1], 1, PX * 2);
    streak(ctx, x, y, nx, ny, colors[0]);
    x = nx;
    y = ny;
  }
}

// Ves's real umbrella, furled and open (her own battle sprite).
let umbrellaArt = null;
export function umbrellaSprites() {
  umbrellaArt ??= { shut: makeSprite(KIT_WEAPONS.umbrella.rows, KIT_WEAPONS.umbrella.palette), open: makeSprite(KIT_WEAPONS.umbrellaOpen.rows, KIT_WEAPONS.umbrellaOpen.palette) };
  return umbrellaArt;
}
// A sprite turned about its middle, at (x, y), `scale` times its size.
export function spun(ctx, sprite, x, y, angle, scale = 2) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  ctx.drawImage(sprite, (-sprite.width * scale) / 2, (-sprite.height * scale) / 2, sprite.width * scale, sprite.height * scale);
  ctx.restore();
}

// Tiny glyphs (5x5) for Repertoire's ribbon: one per kind of move.
const GLYPHS = {
  fight: ['....#', '...#.', '#.#..', '.#...', '#.#..'], // a sword
  talk: ['####.', '#..#.', '####.', '.#...', '#....'], // a speech bubble
  spell: ['..#..', '.###.', '#####', '.###.', '..#..'], // a star
  item: ['.##..', '.##..', '####.', '####.', '.##..'], // a flask
  defend: ['#####', '#####', '#####', '.###.', '..#..'], // a shield
  friend: ['.#.#.', '#####', '#####', '.###.', '..#..'], // two of them, one shape
  team: ['#.#.#', '.###.', '#####', '.###.', '#.#.#'], // the crest's knot
};
const GLYPH_COLORS = { fight: '#ff5470', talk: '#ffe14d', spell: '#b07cff', item: '#7dff9a', defend: '#7fd0ff', friend: '#ff9ec0', team: '#e8c35a' };
export function glyph(ctx, kind, x, y, color = GLYPH_COLORS[kind] ?? '#ffffff', size = 1) {
  const rows = GLYPHS[kind] ?? GLYPHS.spell;
  ctx.fillStyle = color;
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '#') ctx.fillRect(Math.round(x - 2 * size + i * size), Math.round(y - 2 * size + j * size), size, size);
  }));
}

// A petal (two squares that tumble).
function petal(ctx, x, y, i, t, colors) {
  const flip = Math.floor(t * 9 + i) % 2;
  square(ctx, x, y, colors[i % colors.length]);
  square(ctx, x + (flip ? PX : 0), y + (flip ? 0 : PX), colors[(i + 1) % colors.length]);
}
const PETALS = ['#ffd6e4', '#ff9ec0', '#ffffff', '#ff7aa8'];
const ICE = ['#ffffff', '#d8f4ff', '#9ad8ff', '#5fb8ff'];
const BARK = ['#c08a4e', '#7a4f2a', '#5a3a1e', '#e0b888'];
const RAINBOW = ['#ff5470', '#ff8c1a', '#ffe14d', '#7dff9a', '#4fe3d0', '#5f8aff', '#b07cff'];

export const LIFE7 = {
  kingfisher: 1.0, bellNote: 1.4, hone: 0.9, spotlight: 1.3, rocket: 1.1, rocketBurst: 1.5, repertoire: 1.3,
  foxMask: 1.6, pond: 1.5, pondReturn: 1.1, noon: 1.4, meltwater: 1.4, hoarfrost: 1.3, icebreak: 1.0, thinIce: 1.2,
  swallow: 1.3, toss: 1.25, snub: 1.3, herbarium: 1.3, weatherCall: 1.4, weatherBreak: 1.4, teaLeaves: 1.3,
  eggStrike: 0.7, stormStrike: 0.7, rainCheck: 1.5, rainbow: 1.4, curtain: 1.3, veil: 1.2, drawFire: 1.2,
  warmingPan: 1.4, suddenFrost: 1.2, frostFlower: 1.3, snowGlobe: 1.3, umbrellaStand: 1.0, cloudburst: 1.4,
  acorns: 1.0, rainyDay: 1.3, peas: 1.2, goodStick: 1.3, wedge: 0.9, dropIn: 0.8, mudPie: 1.1, laces: 1.2,
  dare: 1.3, sawdust: 1.4, logWall: 1.1, stubbedToe: 1.3, bearHug: 1.0, stoneShoe: 1.1, core: 1.4, avalanche: 1.6,
};
// When one lands hard enough to shake the stage.
export const IMPACT7 = { rocketBurst: 0.05, icebreak: 0.12, dropIn: 0.3, core: 0.55, avalanche: 0.5, cloudburst: 0.35, stubbedToe: 0.35 };

export const DRAW7 = {
  // ----- the hero -----
  // A blue-and-orange streak darting from the hero to each hit in turn, a splash ring where it strikes.
  kingfisher(ctx, e) {
    const pts = e.points ?? [];
    const leg = 0.16;
    for (let k = 1; k < pts.length; k++) {
      const start = (k - 1) * leg;
      const p = clamp01((e.t - start) / leg);
      if (p <= 0) continue;
      const a = pts[k - 1];
      const b = pts[k];
      const head = { x: a.x + (b.x - a.x) * ease(p), y: a.y + (b.y - a.y) * ease(p) - Math.sin(Math.PI * p) * 10 };
      ctx.globalAlpha = Math.max(0, 1 - (e.t - start - leg) / 0.3);
      streak(ctx, a.x, a.y, head.x, head.y, '#2a8fd8', 1, PX);
      streak(ctx, a.x, a.y + PX, head.x, head.y + PX, '#ff8c1a', 1, PX);
      ctx.globalAlpha = 1;
      if (p < 1) {
        square(ctx, head.x, head.y, '#4fc8ff', PX * 2);
        square(ctx, head.x + PX, head.y + PX, '#ff8c1a');
      } else {
        const after = e.t - start - leg;
        ctx.globalAlpha = Math.max(0, 1 - after / 0.45);
        ring(ctx, b.x, b.y + 8, 4 + after * 40, '#bfe8ff', 0.4, 2);
        for (let i = 0; i < 6; i++) square(ctx, b.x + (rand(e.seed, k * 9 + i) - 0.5) * 22, b.y + 6 - after * 50 + after * after * 160 * rand(e.seed, i, k), '#7fd0ff');
        ctx.globalAlpha = 1;
      }
    }
  },

  // One gold ring rolling out from the hero across the whole stage, petals shaken loose as it passes.
  bellNote(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (let k = 0; k < 2; k++) {
      const t = e.t - k * 0.12;
      if (t < 0) continue;
      ctx.globalAlpha = alpha * Math.max(0, 1 - t / 1.1);
      ring(ctx, e.x, e.y, 8 + t * 260, k ? '#ffffff' : '#ffd25e', 0.55, k ? 3 : 0);
    }
    for (let i = 0; i < 40; i++) {
      const x = rand(e.seed, i) * STAGE_W;
      const passed = e.t - Math.abs(x - e.x) / 260;
      if (passed < 0) continue;
      ctx.globalAlpha = alpha * Math.max(0, 1 - passed / 1.0);
      petal(ctx, x + Math.sin(passed * 5 + i) * 4, rand(e.seed, i, 1) * 60 + 10 + passed * 50, i, e.t, PETALS);
    }
    ctx.globalAlpha = 1;
  },

  // The blade drawn along a whetstone: a grey stone, and sparks flying off where steel meets it.
  hone(ctx, e) {
    const alpha = fade(e.t, e.life);
    const sx = e.x + 14;
    const sy = e.y + 2;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#5a5468';
    ctx.fillRect(Math.round(sx - 6), Math.round(sy), 12, 4);
    ctx.fillStyle = '#8a8296';
    ctx.fillRect(Math.round(sx - 6), Math.round(sy), 12, 2);
    const stroke = (e.t * 3.2) % 1;
    const bx = sx - 8 + stroke * 18;
    streak(ctx, bx - 10, sy - 2, bx + 4, sy - 2, '#e6ecf4');
    for (let i = 0; i < 14; i++) {
      const age = (e.t * 1.6 + rand(e.seed, i)) % 0.4;
      const a = -0.3 - rand(e.seed, i, 1) * 2.4;
      square(ctx, bx + Math.cos(a) * age * 70, sy - 2 + Math.sin(a) * age * 50 + age * age * 120, i % 3 ? '#ffd25e' : '#ffffff');
    }
    ctx.globalAlpha = 1;
  },

  // Everything else goes dark; one beam comes down on the target.
  spotlight(ctx, e) {
    const up = clamp01(e.t / 0.2) * fade(e.t, e.life, 0.4);
    ctx.globalAlpha = up * 0.62;
    ctx.fillStyle = '#05030a';
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    for (let y = 0; y < e.y + 30; y += PX) {
      const half = 6 + (y / (e.y + 30)) * 22;
      ctx.globalAlpha = up * 0.28 * (0.6 + 0.4 * (y / (e.y + 30)));
      ctx.fillStyle = '#fff6d0';
      ctx.fillRect(Math.round(e.x - half), y, Math.round(half * 2), PX);
    }
    ctx.globalAlpha = up * 0.7;
    ring(ctx, e.x, e.y + 30, 24, '#fff2a0', 0.25);
    ctx.globalAlpha = 1;
  },

  // A festival rocket off the ground beside the hero, up past the top of the stage on a trail of sparks.
  rocket(ctx, e) {
    const p = clamp01((e.t - 0.15) / 0.7);
    const x = e.x + 18 + p * 10;
    const y = e.y + 10 - ease(p) * 160;
    ctx.globalAlpha = fade(e.t, e.life);
    for (let i = 0; i < 16; i++) {
      const back = i * 0.035;
      const q = clamp01((e.t - 0.15 - back) / 0.7);
      if (q <= 0) continue;
      square(ctx, e.x + 18 + q * 10 + (rand(e.seed, i) - 0.5) * 4, e.y + 10 - ease(q) * 160 + 6, i % 2 ? '#ffd25e' : '#ff8c1a');
    }
    ctx.fillStyle = '#ff5470';
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 4, 3, 7);
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 6, 3, 2);
    ctx.globalAlpha = 1;
  },

  // The burst over the box: a chrysanthemum of gold and pink stars, falling sparks.
  rocketBurst(ctx, e) {
    const out = ease(e.t / 0.5);
    const alpha = fade(e.t, e.life, 0.5);
    ctx.globalAlpha = alpha * Math.max(0, 1 - e.t / 0.18);
    ctx.fillStyle = '#fff6d0';
    ctx.fillRect(e.x - 50, e.y - 50, 100, 100);
    const colors = ['#ffd25e', '#ff7aa8', '#ffffff', '#7fd0ff'];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + rand(e.seed, i) * 0.1;
      const r = out * (48 + rand(e.seed, i, 1) * 14);
      const drop = Math.max(0, e.t - 0.4) ** 2 * 30;
      ctx.globalAlpha = alpha;
      const x = e.x + Math.cos(a) * r;
      const y = e.y + Math.sin(a) * r * 0.85 + drop;
      square(ctx, x, y, colors[i % 4]);
      ctx.globalAlpha = alpha * 0.5;
      square(ctx, e.x + Math.cos(a) * r * 0.75, e.y + Math.sin(a) * r * 0.64 + drop, colors[(i + 1) % 4]);
    }
    ctx.globalAlpha = 1;
  },

  // A ribbon of little icons, one for each kind of move made this fight, curling into the enemy.
  repertoire(ctx, e) {
    const kinds = e.kinds ?? ['spell'];
    const from = e.from ?? { x: 70, y: 100 };
    kinds.forEach((kind, i) => {
      const p = clamp01((e.t - i * 0.07) / 0.6);
      if (p <= 0) return;
      const at = arc(from, e, ease(p), 34 + i * 3);
      const wob = Math.sin(e.t * 9 + i) * 2;
      ctx.globalAlpha = p >= 1 ? Math.max(0, 1 - (e.t - i * 0.07 - 0.6) / 0.3) : 1;
      glyph(ctx, kind, at.x, at.y + wob, undefined, PX);
      if (p >= 1) ring(ctx, e.x, e.y, 6 + (e.t - i * 0.07 - 0.6) * 60, GLYPH_COLORS[kind] ?? '#ffffff', 0.7, 2);
    });
    ctx.globalAlpha = 1;
  },

  // A red festival fox mask on the hero's face; question marks over every enemy as they lose him.
  foxMask(ctx, e) {
    const alpha = fade(e.t, e.life);
    const pop = ease(e.t / 0.2);
    const x = Math.round(e.x);
    const y = Math.round(e.y - 6 - (1 - pop) * 6);
    ctx.globalAlpha = alpha;
    const rows = ['w.....w', 'ww...ww', 'wwwwwww', 'wrwwwrw', 'wwwkwww', '.wwrww.', '..www..'];
    const pal = { w: '#fff6ec', r: '#e0383e', k: '#1a1020' };
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (pal[ch]) { ctx.fillStyle = pal[ch]; ctx.fillRect(x - 7 + i * 2, y - 7 + j * 2, 2, 2); }
    }));
    for (const [k, p] of (e.points ?? []).entries()) {
      const t = e.t - 0.3 - k * 0.1;
      if (t < 0) continue;
      ctx.globalAlpha = alpha * clamp01(t / 0.15);
      const qx = p.x + Math.sin(t * 6 + k) * 4;
      const qy = p.y - 30 - Math.min(t, 0.3) * 20;
      const q = ['###', '..#', '.##', '...', '.#.'];
      q.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') square(ctx, qx - 2 + i * 2, qy + j * 2, '#ffffff'); }));
    }
    ctx.globalAlpha = 1;
  },

  // Still water spreading under the party, the light rippling on it.
  pond(ctx, e) {
    const alpha = fade(e.t, e.life);
    const grow = ease(e.t / 0.4);
    for (let y = -6; y <= 6; y += PX) {
      const half = grow * 54 * Math.sqrt(1 - (y / 7) ** 2);
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = y < 0 ? '#2a6fb0' : '#1a4a80';
      ctx.fillRect(Math.round(e.x - half), Math.round(e.y + 14 + y), Math.round(half * 2), PX);
    }
    for (let k = 0; k < 3; k++) {
      ctx.globalAlpha = alpha * 0.8 * Math.max(0, 1 - ((e.t * 0.8 + k * 0.33) % 1));
      ring(ctx, e.x, e.y + 14, 6 + ((e.t * 0.8 + k * 0.33) % 1) * 46, '#bfe8ff', 0.15, 2);
    }
    ctx.globalAlpha = 1;
  },

  // The hits coming back up out of the pond as drops, and away to the attackers.
  pondReturn(ctx, e) {
    const from = e.from ?? { x: 70, y: 130 };
    for (const [k, p] of (e.points ?? []).entries()) {
      for (let i = 0; i < 8; i++) {
        const q = clamp01((e.t - i * 0.03 - k * 0.08) / 0.5);
        if (q <= 0) continue;
        const at = arc({ x: from.x + (i - 4) * 4, y: from.y }, p, q, 40);
        ctx.globalAlpha = q >= 1 ? Math.max(0, 1 - (e.t - 0.5 - i * 0.03) / 0.3) : 1;
        square(ctx, at.x, at.y, i % 2 ? '#7fd0ff' : '#ffffff');
        if (q >= 1) ring(ctx, p.x, p.y, 4 + (e.t - 0.5) * 30, '#bfe8ff', 0.6, 2);
      }
    }
    ctx.globalAlpha = 1;
  },

  // The sun climbing the backdrop (higher the later in the fight), then its beam on the target.
  noon(ctx, e) {
    const level = e.level ?? 0;
    const alpha = fade(e.t, e.life);
    const sx = 230;
    const sy = 120 - ease(e.t / 0.6) * (30 + level * 80);
    ctx.globalAlpha = alpha * 0.9;
    for (let r = 12; r > 0; r -= 2) {
      ctx.fillStyle = r > 8 ? '#ffb43a' : r > 4 ? '#ffd25e' : '#fff6d0';
      ctx.fillRect(Math.round(sx - r), Math.round(sy - r), r * 2, r * 2);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + e.t;
      streak(ctx, sx + Math.cos(a) * 15, sy + Math.sin(a) * 15, sx + Math.cos(a) * 21, sy + Math.sin(a) * 21, '#ffe14d');
    }
    if (e.t > 0.6) {
      const p = clamp01((e.t - 0.6) / 0.15);
      ctx.globalAlpha = alpha * (1 - clamp01((e.t - 0.9) / 0.4));
      streak(ctx, sx, sy, e.x, e.y, '#fff6d0', p, PX * 2);
      streak(ctx, sx, sy, e.x, e.y, '#ffd25e', p);
      if (p >= 1) ring(ctx, e.x, e.y, 6 + (e.t - 0.75) * 50, '#ffe14d', 0.7);
    }
    ctx.globalAlpha = 1;
  },

  // A cold, clear trickle over each of the party, pooling at their feet.
  meltwater(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (const [k, p] of (e.points ?? [e]).entries()) {
      for (let i = 0; i < 14; i++) {
        const age = (e.t * 1.3 + rand(e.seed, i, k)) % 0.7;
        const x = p.x + (rand(e.seed, i, k + 3) - 0.5) * 14;
        const y = p.y - 26 + age * age * 120;
        ctx.globalAlpha = alpha * 0.9;
        square(ctx, x, y, i % 3 ? '#bfe8ff' : '#ffffff');
        square(ctx, x, y - PX, '#e6f6ff');
      }
      ctx.globalAlpha = alpha * 0.7 * ease(e.t / 0.6);
      ring(ctx, p.x, p.y + (p.h ?? 30) / 2, 8 + Math.sin(e.t * 5) * 2, '#9ad8ff', 0.3);
    }
    ctx.globalAlpha = 1;
  },

  // Frost creeping up the enemy from its feet: ice spikes growing upward, then the whole of it rimed.
  hoarfrost(ctx, e) {
    const alpha = fade(e.t, e.life, 0.3);
    const up = ease(e.t / 0.7);
    const base = e.y + (e.h ?? 40) / 2;
    for (let i = 0; i < 16; i++) {
      const x = e.x - 22 + rand(e.seed, i) * 44;
      const tall = (8 + rand(e.seed, i, 1) * 26) * up;
      ctx.globalAlpha = alpha;
      for (let y = 0; y < tall; y += PX) square(ctx, x + (y / tall) * (rand(e.seed, i, 2) - 0.5) * 6, base - y, y > tall - 4 ? '#ffffff' : ICE[(i + (y >> 2)) % 3 + 1]);
    }
    for (let i = 0; i < 10; i++) {
      ctx.globalAlpha = alpha * (0.5 + 0.5 * Math.sin(e.t * 10 + i));
      plus(ctx, e.x + (rand(e.seed, i, 5) - 0.5) * 40, base - rand(e.seed, i, 6) * 40 * up, '#ffffff', 1);
    }
    ctx.globalAlpha = 1;
  },

  // A downward cut, then ice shards flying everywhere.
  icebreak(ctx, e) {
    const cut = clamp01(e.t / 0.1);
    ctx.globalAlpha = Math.max(0, 1 - e.t / 0.4);
    streak(ctx, e.x + 6, e.y - 34, e.x - 4, e.y + 30, '#ffffff', cut, PX * 2);
    streak(ctx, e.x + 7, e.y - 34, e.x - 3, e.y + 30, '#9ad8ff', cut);
    const t = e.t - 0.1;
    if (t > 0) {
      for (let i = 0; i < 26; i++) {
        const a = rand(e.seed, i) * Math.PI * 2;
        const d = t * (60 + rand(e.seed, i, 1) * 80);
        const x = e.x + Math.cos(a) * d;
        const y = e.y + Math.sin(a) * d * 0.7 + t * t * 140;
        ctx.globalAlpha = Math.max(0, 1 - t / 0.8);
        square(ctx, x, y, ICE[i % 4], i % 3 ? PX : PX * 2);
        square(ctx, x + PX, y + PX, ICE[(i + 1) % 4]);
      }
    }
    ctx.globalAlpha = 1;
  },

  // Cracks spreading out from under the hero's feet along the floor to the target, then the floor gives.
  thinIce(ctx, e) {
    const from = e.from ?? { x: 70, y: 130 };
    const p = clamp01(e.t / 0.55);
    const alpha = fade(e.t, e.life);
    for (let b = 0; b < 3; b++) {
      let x = from.x;
      let y = from.y;
      const steps = 10;
      ctx.globalAlpha = alpha;
      for (let s = 1; s <= steps * p; s++) {
        const nx = from.x + ((e.x - from.x) * s) / steps;
        const ny = from.y + ((e.y + 24 - from.y) * s) / steps + (rand(e.seed, s, b) - 0.5) * 8 + (b - 1) * 4;
        streak(ctx, x, y, nx, ny, b === 1 ? '#ffffff' : '#9ad8ff');
        x = nx;
        y = ny;
      }
    }
    if (e.t > 0.55) {
      const t = e.t - 0.55;
      ctx.globalAlpha = Math.max(0, 1 - t / 0.5);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        streak(ctx, e.x, e.y + 24, e.x + Math.cos(a) * (8 + t * 40), e.y + 24 + Math.sin(a) * (4 + t * 16), '#d8f4ff', 1);
      }
      streak(ctx, e.x - 18, e.y - 20, e.x + 18, e.y + 20, '#ffffff', clamp01(t / 0.08), PX * 2);
    }
    ctx.globalAlpha = 1;
  },

  // A white paper swallow folding itself out of the air and looping up round the hero.
  swallow(ctx, e) {
    const alpha = fade(e.t, e.life);
    const a = e.t * 7;
    const r = 6 + ease(e.t / 0.5) * 14;
    const x = e.x + Math.cos(a) * r;
    const y = e.y - 4 + Math.sin(a) * r * 0.6 - e.t * 10;
    ctx.globalAlpha = alpha;
    drawSwallow(ctx, x, y, Math.floor(e.t * 10) % 2, Math.cos(a) < 0, 2);
    for (let i = 0; i < 8; i++) {
      const back = a - i * 0.25;
      ctx.globalAlpha = alpha * (1 - i / 8) * 0.5;
      square(ctx, e.x + Math.cos(back) * r, e.y - 4 + Math.sin(back) * r * 0.6 - e.t * 10, '#ffffff');
    }
    ctx.globalAlpha = 1;
  },

  // ----- Ves -----
  // Her real umbrella thrown, spinning, out to the first, on to the second, and back to her hand.
  toss(ctx, e) {
    const { shut } = umbrellaSprites();
    const from = e.from ?? { x: 70, y: 110 };
    const a = e.a ?? e;
    const b = e.b ?? a;
    const legs = [[from, a, 0, 0.32], [a, b, 0.32, 0.62], [b, from, 0.62, 1.0]];
    for (const [p0, p1, t0, t1] of legs) {
      if (e.t < t0 || e.t > t1) continue;
      const p = (e.t - t0) / (t1 - t0);
      const at = arc(p0, p1, p, p1 === from ? -18 : 22);
      for (let k = 1; k <= 5; k++) {
        const q = Math.max(0, p - k * 0.06);
        const ghost = arc(p0, p1, q, p1 === from ? -18 : 22);
        ctx.globalAlpha = 0.35 * (1 - k / 6);
        square(ctx, ghost.x, ghost.y, '#a8608a', PX * 2);
      }
      ctx.globalAlpha = 1;
      spun(ctx, shut, at.x, at.y, e.t * 26, 2);
    }
    for (const [hit, at] of [[a, 0.32], [b, 0.62]]) {
      const t = e.t - at;
      if (t < 0 || t > 0.35) continue;
      ctx.globalAlpha = 1 - t / 0.35;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        streak(ctx, hit.x + Math.cos(ang) * 6, hit.y + Math.sin(ang) * 6, hit.x + Math.cos(ang) * (8 + t * 50), hit.y + Math.sin(ang) * (8 + t * 50), i % 2 ? '#d8f0fa' : '#9a7ad8');
      }
    }
    ctx.globalAlpha = 1;
  },

  // A cold look: a pale line of frost from Ves to the enemy, a puff of frost, and its hackles up.
  snub(ctx, e) {
    const from = e.from ?? { x: 70, y: 100 };
    const alpha = fade(e.t, e.life);
    const p = clamp01(e.t / 0.35);
    ctx.globalAlpha = alpha * 0.8;
    for (let s = 0; s < 18 * p; s++) {
      const q = s / 18;
      square(ctx, from.x + (e.x - from.x) * q, from.y + (e.y - from.y) * q + Math.sin(q * 20 + e.t * 8) * 2, s % 3 ? '#bfe8ff' : '#ffffff');
    }
    if (e.t > 0.35) {
      const t = e.t - 0.35;
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 10; i++) {
        const ang = rand(e.seed, i) * Math.PI * 2;
        square(ctx, e.x + Math.cos(ang) * t * 30, e.y + Math.sin(ang) * t * 20, ICE[i % 4]);
      }
      // Its hackles: three marks over its head.
      for (let k = -1; k <= 1; k++) streak(ctx, e.x + k * 6, e.y - 26, e.x + k * 8, e.y - 32 - Math.abs(k) * -2, '#ff5470', clamp01(t / 0.1));
    }
    ctx.globalAlpha = 1;
  },

  // A petal on each of them, growing, then pressed flat with a page's snap.
  herbarium(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (const [k, p] of (e.points ?? [e]).entries()) {
      const t = e.t - k * 0.08;
      if (t < 0) continue;
      const big = t < 0.35 ? ease(t / 0.35) * 8 : 8;
      const flat = t < 0.35 ? 1 : Math.max(0.25, 1 - (t - 0.35) / 0.08);
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        for (let r = 0; r < big; r += PX) square(ctx, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * flat, PETALS[(i + (r >> 1)) % 4]);
      }
      square(ctx, p.x, p.y, '#ffe14d');
      if (t > 0.35 && t < 0.6) {
        const s = (t - 0.35) / 0.25;
        ctx.globalAlpha = alpha * (1 - s);
        ctx.fillStyle = '#fff6ec';
        ctx.fillRect(Math.round(p.x - 14), Math.round(p.y - 14 + s * 12), 28, 2);
        ctx.fillRect(Math.round(p.x - 14), Math.round(p.y + 12 - s * 12), 28, 2);
      }
    }
    ctx.globalAlpha = 1;
  },

  // The sky answering her: a cloud gathering over the stage, and its first rain, snow or flash.
  weatherCall(ctx, e) {
    const alpha = fade(e.t, e.life, 0.5);
    const kind = e.kind ?? 'rain';
    const g = ease(e.t / 0.5);
    for (let i = 0; i < 14; i++) {
      const cx = 60 + i * 16 + Math.sin(e.t + i) * 3;
      const r = (8 + rand(e.seed, i) * 6) * g;
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = kind === 'storm' ? (i % 2 ? '#3a3450' : '#2a2440') : kind === 'snow' ? '#d8e4f0' : '#8a98b0';
      ctx.fillRect(Math.round(cx - r), Math.round(10 - r / 2), Math.round(r * 2), Math.round(r));
    }
    if (kind === 'storm' && e.t > 0.5 && e.t < 0.62) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }
    ctx.globalAlpha = 1;
  },

  // The clouds torn open: a shaft of hard sun down on each of them.
  weatherBreak(ctx, e) {
    const alpha = fade(e.t, e.life);
    const p = ease(e.t / 0.3);
    for (const [k, pt] of (e.points ?? [e]).entries()) {
      for (let y = 0; y < pt.y + 24; y += PX) {
        const half = 4 + (y / (pt.y + 24)) * 12;
        ctx.globalAlpha = alpha * 0.4 * p;
        ctx.fillStyle = k % 2 ? '#fff2a0' : '#fff6d0';
        ctx.fillRect(Math.round(pt.x - half), y, Math.round(half * 2), PX);
      }
      ctx.globalAlpha = alpha;
      ring(ctx, pt.x, pt.y + 20, 6 + e.t * 30, '#ffe14d', 0.3, 2);
    }
    for (let i = 0; i < 10; i++) {
      ctx.globalAlpha = alpha * (1 - p);
      ctx.fillStyle = '#5a6478';
      const x = 40 + i * 26 - p * (i % 2 ? 60 : -60);
      ctx.fillRect(Math.round(x), 6, 22, 8);
    }
    ctx.globalAlpha = 1;
  },

  // Tea leaves spun up out of her flask, drifting over to the box and settling into lines.
  teaLeaves(ctx, e) {
    const from = e.from ?? { x: 70, y: 100 };
    const to = { x: 160, y: 84 };
    for (let i = 0; i < 18; i++) {
      const p = clamp01((e.t - i * 0.025) / 0.8);
      if (p <= 0) continue;
      const at = arc(from, { x: to.x + (rand(e.seed, i) - 0.5) * 60, y: to.y + (rand(e.seed, i, 1) - 0.5) * 50 }, ease(p), 30);
      const spin = e.t * 8 + i;
      ctx.globalAlpha = fade(e.t, e.life);
      square(ctx, at.x + Math.cos(spin) * 3, at.y + Math.sin(spin) * 2, i % 3 ? '#5a6b2a' : '#8a7a3a');
    }
    ctx.globalAlpha = 1;
  },

  // Lightning from the thunder egg to whichever attacked first.
  eggStrike(ctx, e) {
    const flick = Math.floor(e.t * 30);
    ctx.globalAlpha = Math.max(0, 1 - e.t / e.life) * (flick % 3 === 0 ? 0.6 : 1);
    bolt(ctx, e.from, e, ['#ffffff', '#ffe14d'], e.seed, flick);
    ring(ctx, e.x, e.y, 4 + e.t * 40, '#fff2a0', 0.7, 2);
    ctx.globalAlpha = 1;
  },

  // THUNDERY's strike after an enemy turn: out of the cloud at the top of the stage.
  stormStrike(ctx, e) {
    const flick = Math.floor(e.t * 30);
    ctx.globalAlpha = Math.max(0, 1 - e.t / e.life) * (flick % 3 === 0 ? 0.6 : 1);
    bolt(ctx, { x: e.x + 10, y: 4 }, e, ['#ffffff', '#bfe8ff'], e.seed, flick);
    if (e.t < 0.08) {
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    }
    ctx.globalAlpha = 1;
  },

  // A cloud over the enemies, heavy with rain, held back: the rain stops dead on a dome over the party.
  rainCheck(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (let i = 0; i < 40; i++) {
      const x = 20 + rand(e.seed, i) * 140;
      const y = ((rand(e.seed, i, 1) * 60 + e.t * 160) % 60) + 30;
      const dome = e.y - 30 + ((x - e.x) / 60) ** 2 * 30;
      if (y > dome) continue;
      ctx.globalAlpha = alpha * 0.8;
      streak(ctx, x, y, x - 2, y + 6, '#8fd0ff');
    }
    ctx.globalAlpha = alpha * ease(e.t / 0.3);
    for (let dx = -60; dx <= 60; dx += 3) square(ctx, e.x + dx, e.y - 30 + (dx / 60) ** 2 * 30, dx % 9 === 0 ? '#ffffff' : '#bfe8ff');
    ctx.globalAlpha = 1;
  },

  // Seven bands of colour arcing out of the umbrella, shared out between the enemies.
  rainbow(ctx, e) {
    const from = e.from ?? { x: 70, y: 100 };
    const alpha = fade(e.t, e.life);
    let band = 0;
    for (const target of e.points ?? []) {
      for (let k = 0; k < (target.bands ?? 1); k++, band++) {
        const p = clamp01((e.t - band * 0.05) / 0.5);
        ctx.globalAlpha = alpha;
        for (let s = 0; s <= 24 * p; s++) {
          const at = arc(from, target, s / 24, 40 + band * 3);
          square(ctx, at.x, at.y + k * 2, RAINBOW[band % 7]);
        }
      }
    }
    ctx.globalAlpha = 1;
  },

  // A curtain of rain drawn across between the party and the enemies.
  curtain(ctx, e) {
    const alpha = fade(e.t, e.life);
    const across = ease(e.t / 0.4);
    for (let i = 0; i < 50; i++) {
      const x = 110 + rand(e.seed, i) * 30;
      if (x > 110 + across * 30 + 2) continue;
      const y = ((rand(e.seed, i, 1) * 140 + e.t * 220) % 140) + 6;
      ctx.globalAlpha = alpha * 0.75;
      streak(ctx, x, y, x, y + 8, i % 4 ? '#8fd0ff' : '#ffffff');
    }
    ctx.globalAlpha = 1;
  },

  // Blossom shaken off the umbrella, falling into long strings.
  veil(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (let i = 0; i < 30; i++) {
      const x = e.x + (rand(e.seed, i) - 0.5) * 40;
      const y = e.y - 20 + clamp01(e.t / 0.6) * (20 + rand(e.seed, i, 1) * 30);
      ctx.globalAlpha = alpha;
      petal(ctx, x + Math.sin(e.t * 4 + i) * 3, y, i, e.t, PETALS);
    }
    ctx.globalAlpha = 1;
  },

  // The umbrella's tip crackling as she plants it: little sparks running up the shaft.
  drawFire(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (let i = 0; i < 12; i++) {
      const age = (e.t * 2 + rand(e.seed, i)) % 0.5;
      ctx.globalAlpha = alpha * (1 - age / 0.5);
      square(ctx, e.x + (rand(e.seed, i, 1) - 0.5) * 10, e.y + 10 - age * 50, i % 2 ? '#fff2a0' : '#ffffff');
    }
    ctx.globalAlpha = 1;
  },

  // A copper warming pan passed over the friend, warm motes rising off it.
  warmingPan(ctx, e) {
    const alpha = fade(e.t, e.life);
    const sweep = Math.sin(e.t * 6) * 10;
    const px = e.x + sweep;
    const py = e.y + 4;
    ctx.globalAlpha = alpha;
    streak(ctx, px + 6, py - 2, px + 24, py - 12, '#7a4f2a');
    for (let r = 6; r > 0; r -= 2) {
      ctx.fillStyle = r > 4 ? '#8a4a1e' : r > 2 ? '#c87a3a' : '#ffb06a';
      ctx.fillRect(Math.round(px - r), Math.round(py - r / 2), r * 2, r);
    }
    for (let i = 0; i < 12; i++) {
      const age = (e.t * 1.2 + rand(e.seed, i)) % 0.8;
      ctx.globalAlpha = alpha * (1 - age / 0.8);
      square(ctx, e.x + (rand(e.seed, i, 1) - 0.5) * 24, e.y - age * 40, i % 3 ? '#ffb06a' : '#ffe14d');
    }
    ctx.globalAlpha = 1;
  },

  // Everything frosting over at once: a pale flash, rime on each of them, flakes hanging still.
  suddenFrost(ctx, e) {
    const alpha = fade(e.t, e.life);
    ctx.globalAlpha = Math.max(0, 0.45 - e.t * 1.5);
    ctx.fillStyle = '#e6f6ff';
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    for (const [k, p] of (e.points ?? []).entries()) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + k;
        const r = ease(e.t / 0.25) * (10 + rand(e.seed, i, k) * 10);
        ctx.globalAlpha = alpha;
        streak(ctx, p.x, p.y, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, ICE[i % 3 + 1]);
      }
    }
    for (let i = 0; i < 30; i++) {
      ctx.globalAlpha = alpha * 0.8;
      plus(ctx, rand(e.seed, i, 7) * STAGE_W, rand(e.seed, i, 8) * 120, '#ffffff', 0);
    }
    ctx.globalAlpha = 1;
  },

  // A six-petalled flower of ice opening on the enemy.
  frostFlower(ctx, e) {
    const alpha = fade(e.t, e.life, 0.25);
    drawIceFlower(ctx, e.x, e.y, ease(e.t / 0.5), alpha, e.t);
  },

  // A glass dome closing over the box, snow swirling inside it.
  snowGlobe(ctx, e) {
    const alpha = fade(e.t, e.life);
    const close = ease(e.t / 0.5);
    ctx.globalAlpha = alpha * 0.8;
    const r = 70 - close * 22;
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI + (i / 40) * Math.PI;
      square(ctx, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.9, i % 5 ? '#d8f4ff' : '#ffffff');
    }
    for (let i = 0; i < 24; i++) {
      const a = e.t * 3 + i;
      ctx.globalAlpha = alpha * 0.9;
      square(ctx, e.x + Math.cos(a) * rand(e.seed, i) * r * 0.8, e.y - rand(e.seed, i, 1) * r * 0.7 + Math.sin(a) * 4, '#ffffff');
    }
    ctx.globalAlpha = 1;
  },

  // A puff as the umbrella is stood up on its own.
  umbrellaStand(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (let i = 0; i < 10; i++) {
      const a = rand(e.seed, i) * Math.PI;
      ctx.globalAlpha = alpha;
      square(ctx, e.x + Math.cos(a) * e.t * 30, e.y - Math.sin(a) * e.t * 14, '#d8f0fa');
    }
    ctx.globalAlpha = 1;
  },

  // A black cloud over the one enemy, bursting: a column of heavy rain and a splash at its feet.
  cloudburst(ctx, e) {
    const alpha = fade(e.t, e.life);
    const g = ease(e.t / 0.3);
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = i % 2 ? '#2a2440' : '#3a3450';
      const r = (7 + rand(e.seed, i) * 5) * g;
      ctx.fillRect(Math.round(e.x - 28 + i * 8 - r / 2), Math.round(e.y - 52 - r / 3), Math.round(r), Math.round(r / 1.5));
    }
    if (e.t > 0.3) {
      for (let i = 0; i < 40; i++) {
        const x = e.x - 24 + rand(e.seed, i) * 48;
        const y = ((rand(e.seed, i, 1) * 80 + e.t * 260) % 80) + e.y - 46;
        ctx.globalAlpha = alpha * 0.9;
        streak(ctx, x, y, x - 1, y + 8, i % 3 ? '#5fb8ff' : '#ffffff');
      }
      ctx.globalAlpha = alpha;
      ring(ctx, e.x, e.y + 26, 10 + ((e.t * 2) % 1) * 20, '#bfe8ff', 0.3, 2);
    }
    ctx.globalAlpha = 1;
  },

  // ----- Bramble -----
  // Acorns hopping up into his pocket, one for each in the stash.
  acorns(ctx, e) {
    const n = e.count ?? 1;
    for (let i = 0; i < n; i++) {
      const p = clamp01((e.t - i * 0.1) / 0.4);
      const at = arc({ x: e.x + 16, y: e.y + 16 }, { x: e.x, y: e.y }, ease(p), 14);
      ctx.globalAlpha = p >= 1 ? Math.max(0, 1 - (e.t - 0.4 - i * 0.1) / 0.2) : 1;
      drawAcorn(ctx, at.x + i * 3, at.y);
    }
    ctx.globalAlpha = 1;
  },

  // The whole stash flung out: acorns arcing onto every enemy and bouncing off.
  rainyDay(ctx, e) {
    const from = e.from ?? { x: 70, y: 110 };
    const per = Math.max(1, e.count ?? 1);
    for (const [k, p] of (e.points ?? []).entries()) {
      for (let i = 0; i < per + 1; i++) {
        const q = clamp01((e.t - i * 0.06 - k * 0.04) / 0.45);
        if (q <= 0) continue;
        const target = { x: p.x + (i - per / 2) * 6, y: p.y - 6 };
        const at = q < 1 ? arc(from, target, q, 50) : { x: target.x + (e.t - 0.45) * 30, y: target.y - Math.sin(clamp01((e.t - 0.45) / 0.3) * Math.PI) * 12 + Math.max(0, e.t - 0.75) * 80 };
        ctx.globalAlpha = fade(e.t, e.life);
        drawAcorn(ctx, at.x, at.y);
      }
    }
    ctx.globalAlpha = 1;
  },

  // Eight dried peas, one after another, plinking off the target.
  peas(ctx, e) {
    const from = e.from ?? { x: 70, y: 110 };
    for (let i = 0; i < 8; i++) {
      const q = clamp01((e.t - i * 0.07) / 0.18);
      if (q <= 0) continue;
      const tx = e.x + (rand(e.seed, i) - 0.5) * 16;
      const ty = e.y + (rand(e.seed, i, 1) - 0.5) * 16;
      if (q < 1) {
        square(ctx, from.x + (tx - from.x) * q, from.y + (ty - from.y) * q, '#7ac850', PX * 2);
      } else {
        const t = e.t - i * 0.07 - 0.18;
        ctx.globalAlpha = Math.max(0, 1 - t / 0.3);
        square(ctx, tx - t * 40, ty - t * 30 + t * t * 200, '#7ac850');
        plus(ctx, tx, ty, '#ffffff', t < 0.06 ? 1 : 0);
      }
      ctx.globalAlpha = 1;
    }
  },

  // The stick held up to the light: a glint running along it, and a little shine round him.
  goodStick(ctx, e) {
    const alpha = fade(e.t, e.life);
    const x = e.x + 12;
    const y = e.y - 10 - ease(e.t / 0.2) * 8;
    ctx.globalAlpha = alpha;
    streak(ctx, x - 2, y + 16, x + 4, y - 8, '#7a4f2a', 1, PX);
    streak(ctx, x - 1, y + 16, x + 5, y - 8, '#a8743a');
    square(ctx, x + 3, y - 2, '#5fa83a');
    const g = (e.t * 1.5) % 1;
    plus(ctx, x - 2 + g * 6, y + 16 - g * 24, '#ffffff', 1);
    ring(ctx, e.x, e.y, 14 + Math.sin(e.t * 6) * 2, '#ffe14d', 0.8, 3);
    ctx.globalAlpha = 1;
  },

  // A little wooden wedge flying in and tapped home: two knocks.
  wedge(ctx, e) {
    const from = e.from ?? { x: 70, y: 110 };
    const p = clamp01(e.t / 0.3);
    const at = arc(from, e, ease(p), 20);
    ctx.globalAlpha = fade(e.t, e.life);
    drawWedgePeg(ctx, at.x, at.y, 1);
    if (p >= 1) for (const knock of [0.3, 0.5]) {
      const t = e.t - knock;
      if (t < 0 || t > 0.2) continue;
      for (let i = 0; i < 5; i++) streak(ctx, e.x - 6, e.y, e.x - 6 - Math.cos(i - 2) * (6 + t * 30), e.y + Math.sin(i - 2) * (6 + t * 30), '#e0b888');
    }
    ctx.globalAlpha = 1;
  },

  // Bramble himself (his own sprite) dropping out of the tree onto the enemy, leaves coming with him.
  dropIn(ctx, e) {
    const p = clamp01(e.t / 0.3);
    if (e.sprite) {
      const w = e.sprite.width * 2;
      const h = e.sprite.height * 2;
      const y = -h + (e.y - 6 + h / 2) * (p * p);
      if (p < 1) ctx.drawImage(e.sprite, Math.round(e.x - w / 2), Math.round(y - h / 2), w, h);
    }
    for (let i = 0; i < 14; i++) {
      const t = e.t - rand(e.seed, i) * 0.2;
      if (t < 0) continue;
      ctx.globalAlpha = fade(e.t, e.life);
      petal(ctx, e.x + (rand(e.seed, i, 1) - 0.5) * 40 + Math.sin(t * 6 + i) * 4, -4 + t * 120, i, e.t, ['#2f6b45', '#4a9a5a', '#8ad07a', '#1f4a30']);
    }
    if (e.t > 0.3) {
      const t = e.t - 0.3;
      ctx.globalAlpha = Math.max(0, 1 - t / 0.4);
      ring(ctx, e.x, e.y + 20, 6 + t * 60, '#ffffff', 0.4);
      ring(ctx, e.x, e.y + 20, 4 + t * 40, '#e0b888', 0.4, 2);
    }
    ctx.globalAlpha = 1;
  },

  // A mud pie lobbed in a high arc: SPLAT, drips running down.
  mudPie(ctx, e) {
    const from = e.from ?? { x: 70, y: 110 };
    for (const [k, p] of (e.points ?? [e]).entries()) {
      const q = clamp01((e.t - k * 0.08) / 0.45);
      if (q <= 0) continue;
      if (q < 1) {
        const at = arc(from, p, q, 46);
        ctx.fillStyle = '#5a3a1e';
        ctx.fillRect(Math.round(at.x - 3), Math.round(at.y - 2), 6, 4);
        ctx.fillStyle = '#7a4f2a';
        ctx.fillRect(Math.round(at.x - 2), Math.round(at.y - 2), 4, 2);
      } else {
        const t = e.t - k * 0.08 - 0.45;
        ctx.globalAlpha = fade(e.t, e.life);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const d = ease(t / 0.15) * (6 + rand(e.seed, i, k) * 6);
          square(ctx, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.6 + t * 20 * (i % 3 === 0 ? 1 : 0), i % 2 ? '#5a3a1e' : '#7a4f2a');
        }
      }
    }
    ctx.globalAlpha = 1;
  },

  // A lace whipped between the two of them, pulled tight, tied in a bow.
  laces(ctx, e) {
    const a = e.a ?? e;
    const b = e.b ?? e;
    const p = ease(e.t / 0.4);
    ctx.globalAlpha = fade(e.t, e.life, 0.3);
    drawLace(ctx, a, b, p, e.t);
    ctx.globalAlpha = 1;
  },

  // Bramble's dare: a red ring under him, pulsing, and a bob of "come on" marks.
  dare(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (let k = 0; k < 3; k++) {
      const t = (e.t + k * 0.3) % 0.9;
      ctx.globalAlpha = alpha * (1 - t / 0.9);
      ring(ctx, e.x, e.y + 22, 6 + t * 30, '#ff5470', 0.3);
    }
    ctx.globalAlpha = alpha;
    for (let k = 0; k < 2; k++) streak(ctx, e.x + 14 + k * 5, e.y - 18 + Math.sin(e.t * 10 + k) * 2, e.x + 16 + k * 5, e.y - 10, '#ffe14d');
    ctx.globalAlpha = 1;
  },

  // Sawdust shaken out over them; sneezes go off like little bursts.
  sawdust(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (const [k, p] of (e.points ?? []).entries()) {
      for (let i = 0; i < 26; i++) {
        const age = e.t - rand(e.seed, i, k) * 0.4;
        if (age < 0) continue;
        ctx.globalAlpha = alpha * 0.85;
        square(ctx, p.x + (rand(e.seed, i, k + 1) - 0.5) * 40 + Math.sin(age * 4 + i) * 3, p.y - 40 + age * 50, i % 3 ? '#e0c890' : '#c8a870');
      }
      for (const at of [0.55, 0.8, 1.05]) {
        const t = e.t - at - k * 0.05;
        if (t < 0 || t > 0.2) continue;
        ctx.globalAlpha = 1 - t / 0.2;
        for (let i = 0; i < 6; i++) streak(ctx, p.x, p.y - 10, p.x + Math.cos(i) * (6 + t * 40), p.y - 10 + Math.sin(i) * (6 + t * 30), '#ffffff');
      }
    }
    ctx.globalAlpha = 1;
  },

  // Logs tumbling down into the box from the top of the stage.
  logWall(ctx, e) {
    for (let i = 0; i < (e.count ?? 3); i++) {
      const p = clamp01((e.t - i * 0.1) / 0.45);
      const x = 130 + i * (60 / Math.max(1, (e.count ?? 3) - 1));
      const y = -10 + ease(p) * 70;
      ctx.globalAlpha = fade(e.t, e.life);
      drawLog(ctx, x - 8, y, 16, 4, p * 6);
    }
    ctx.globalAlpha = 1;
  },

  // A stump booted across the floor, knocking into each of them; stars over Bramble.
  stubbedToe(ctx, e) {
    const from = e.from ?? { x: 70, y: 120 };
    const pts = [...(e.points ?? [])].sort((a, b) => a.x - b.x);
    const end = pts.length ? pts[pts.length - 1] : e;
    const p = clamp01(e.t / 0.6);
    const x = from.x + (end.x + 20 - from.x) * p;
    const y = from.y - Math.abs(Math.sin(p * Math.PI * 3)) * 10;
    ctx.globalAlpha = fade(e.t, e.life);
    drawLog(ctx, x - 6, y - 5, 12, 10, p * 14);
    for (const pt of pts) {
      const t = e.t - 0.6 * ((pt.x - from.x) / Math.max(1, end.x + 20 - from.x));
      if (t < 0 || t > 0.3) continue;
      ctx.globalAlpha = 1 - t / 0.3;
      ring(ctx, pt.x, pt.y + 10, 4 + t * 40, '#e0b888', 0.5, 2);
    }
    ctx.globalAlpha = fade(e.t, e.life);
    for (let i = 0; i < 3; i++) {
      const a = e.t * 6 + (i / 3) * Math.PI * 2;
      plus(ctx, from.x + Math.cos(a) * 8, from.y - 34 + Math.sin(a) * 3, '#ffe14d', 1);
    }
    ctx.globalAlpha = 1;
  },

  // A squeeze: brackets pressing in on it from both sides.
  bearHug(ctx, e) {
    const alpha = fade(e.t, e.life);
    const squeeze = 22 - Math.abs(Math.sin(e.t * 8)) * 6;
    ctx.globalAlpha = alpha;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) streak(ctx, e.x + side * (squeeze + k * 4), e.y - 10, e.x + side * (squeeze + k * 4 - 3), e.y + 10, k ? '#e0662c' : '#ffffff');
    }
    ctx.globalAlpha = 1;
  },

  // A little stone dropped into its shoe, and a wobble as it starts to limp.
  stoneShoe(ctx, e) {
    const p = clamp01(e.t / 0.4);
    const x = e.x + 6;
    const y = e.y - 30 + ease(p) * 50;
    ctx.globalAlpha = fade(e.t, e.life);
    square(ctx, x, y, '#8a8296', PX * 2);
    square(ctx, x, y, '#b8c0d0');
    if (p >= 1) {
      const t = e.t - 0.4;
      for (let k = -1; k <= 1; k += 2) streak(ctx, e.x + k * 14, e.y + 18, e.x + k * (14 + t * 20), e.y + 12 - t * 10, '#ffffff');
    }
    ctx.globalAlpha = 1;
  },

  // Split through the heart: a long pause, then one stroke straight down, and the rings of the grain going out.
  core(ctx, e) {
    const cut = clamp01((e.t - 0.45) / 0.08);
    ctx.globalAlpha = e.t < 0.45 ? 0.5 + 0.5 * Math.sin(e.t * 30) : 1;
    if (e.t < 0.45) streak(ctx, e.x, e.y - 40, e.x, e.y + 34, '#ffe14d', 1, PX);
    ctx.globalAlpha = Math.max(0, 1 - (e.t - 0.6) / 0.6);
    streak(ctx, e.x, e.y - 40, e.x, e.y + 34, '#ffffff', cut, PX * 2);
    if (e.t > 0.55) {
      const t = e.t - 0.55;
      for (let k = 0; k < 5; k++) {
        ctx.globalAlpha = Math.max(0, 1 - t / 0.8) * (1 - k * 0.15);
        ring(ctx, e.x, e.y, 4 + k * 6 + t * 30, BARK[k % 4], 1, k % 2 ? 3 : 0);
      }
      ctx.globalAlpha = Math.max(0, 1 - t / 0.25);
      square(ctx, e.x - 1, e.y - 1, '#ffe14d', PX * 2);
    }
    ctx.globalAlpha = 1;
  },

  // The mountain answering: snow and boulders pouring down from the top right across them all.
  avalanche(ctx, e) {
    const alpha = fade(e.t, e.life);
    for (let i = 0; i < 70; i++) {
      const start = rand(e.seed, i) * 0.5;
      const t = e.t - start;
      if (t < 0) continue;
      const x = STAGE_W + 10 - t * (220 + rand(e.seed, i, 1) * 80);
      const y = -10 + t * (150 + rand(e.seed, i, 2) * 60) + Math.sin(t * 8 + i) * 3;
      if (y > 140) continue;
      ctx.globalAlpha = alpha;
      if (i % 9 === 0) {
        ctx.fillStyle = '#5a5468';
        ctx.fillRect(Math.round(x - 4), Math.round(y - 3), 8, 6);
        ctx.fillStyle = '#8a8296';
        ctx.fillRect(Math.round(x - 4), Math.round(y - 3), 8, 2);
      } else square(ctx, x, y, i % 3 ? '#ffffff' : '#d8e4f0', i % 4 ? PX : PX * 2);
    }
    ctx.globalAlpha = 1;
  },
};

// ----- shapes shared with spells7.js and boxHelpers.js -----

// A folded paper swallow, `flap` 0 or 1, facing left if `left`. `s` pixels a dot.
export function drawSwallow(ctx, x, y, flap, left = false, s = 1) {
  const rows = flap ? ['#......', '##.....', '.####..', '..#####', '.##....', '#......'] : ['.......', '.......', '#####..', '.######', '##.....', '#......'];
  const shade = flap ? ['.......', '.#.....', '..##...', '.......', '.#.....', '.......'] : ['.......', '.......', '.##....', '...##..', '.#.....', '.......'];
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch !== '#') return;
    const col = left ? i : 6 - i;
    ctx.fillStyle = shade[j][i] === '#' ? '#c8d0e0' : '#ffffff';
    ctx.fillRect(Math.round(x + (col - 3) * s), Math.round(y + (j - 3) * s), s, s);
  }));
}

export function drawAcorn(ctx, x, y) {
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(Math.round(x) - 2, Math.round(y) - 3, 5, 2);
  ctx.fillStyle = '#c08a4e';
  ctx.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 3);
  ctx.fillStyle = '#e0b888';
  ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 1, 1);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(Math.round(x), Math.round(y) + 2, 1, 1);
}

// A log on its side: bark, a lighter top, the cut end with its rings. `turn` spins the end ring a little.
export function drawLog(ctx, x, y, w, h, turn = 0) {
  x = Math.round(x);
  y = Math.round(y);
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#7a4f2a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#a8743a';
  ctx.fillRect(x, y, w, Math.max(1, Math.floor(h / 3)));
  ctx.fillStyle = '#5a3a1e';
  for (let i = 2 + (Math.floor(turn) % 3); i < w - 3; i += 4) ctx.fillRect(x + i, y + Math.floor(h / 2), 2, 1);
  ctx.fillStyle = '#e0b888';
  ctx.fillRect(x + w - 3, y, 3, h);
  ctx.fillStyle = '#c08a4e';
  ctx.fillRect(x + w - 2, y + Math.floor(h / 2) - (h > 3 ? 1 : 0), 1, h > 3 ? 2 : 1);
}

// The wedge sticking out of an enemy.
export function drawWedgePeg(ctx, x, y, s = 1) {
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(Math.round(x - 5 * s), Math.round(y - 3 * s), 8 * s, 6 * s);
  ctx.fillStyle = '#c08a4e';
  ctx.fillRect(Math.round(x - 4 * s), Math.round(y - 2 * s), 6 * s, 4 * s);
  ctx.fillStyle = '#e0b888';
  ctx.fillRect(Math.round(x - 4 * s), Math.round(y - 2 * s), 2 * s, 4 * s);
}

// A six-petalled ice flower, `open` 0-1.
export function drawIceFlower(ctx, x, y, open, alpha = 1, t = 0) {
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    const len = 2 + open * 8;
    for (let r = 0; r < len; r += PX) {
      const w = Math.sin((r / len) * Math.PI) * 2;
      square(ctx, x + Math.cos(a) * r - Math.sin(a) * w, y + Math.sin(a) * r * 0.8 + Math.cos(a) * w, ICE[(r >> 1) % 3]);
    }
  }
  square(ctx, x, y, '#ffffff');
  ctx.globalAlpha = alpha * (0.4 + 0.3 * Math.sin(t * 6));
  ring(ctx, x, y, 4 + open * 8, '#d8f4ff', 0.8, 3);
  ctx.globalAlpha = 1;
}

// A lace from a to b, `p` of the way drawn, with a bow in the middle once it's tight.
export function drawLace(ctx, a, b, p, t) {
  const ay = a.y + 22;
  const by = b.y + 22;
  for (let s = 0; s <= 30 * p; s++) {
    const q = s / 30;
    const sag = Math.sin(q * Math.PI) * (p < 1 ? 10 : 3 + Math.sin(t * 3) * 1);
    square(ctx, a.x + (b.x - a.x) * q, ay + (by - ay) * q + sag, s % 4 ? '#f4ecdc' : '#c8b8a0');
  }
  if (p >= 1) {
    const mx = (a.x + b.x) / 2;
    const my = (ay + by) / 2 + 3;
    for (const side of [-1, 1]) {
      square(ctx, mx + side * 3, my - 2, '#f4ecdc');
      square(ctx, mx + side * 5, my, '#f4ecdc');
      square(ctx, mx + side * 3, my + 2, '#f4ecdc');
    }
    square(ctx, mx, my, '#c8b8a0');
  }
}
