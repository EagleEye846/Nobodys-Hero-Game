// FERRIS IN HIS FIGHT (draft, 4 Dec 2026): chapter 6, the cave mouth (src/data/enemies/ferris.js).
//
// He is the same fox as on the road: every picture of him here is drawn by `tatter` in hearth.js, the
// function that draws him in the overworld, at the same size (the battle draws enemies at twice their
// size, like everyone). Only the poses are new:
//   idle     chest out, sword up, the plume and tail going
//   talk     the same, mouth going
//   windup   the flourish: the sword swept out and round, a bow, and back up (as his attack starts)
//   hurt     the shield comes up in front of him and he flinches behind it
// And for when the dragon takes him (src/battle/ferrisStage.js draws these itself), FERRIS_SNATCH:
// frightened, turned round with the shield up at the dark, and with the shield and helm gone.
//
// His things, drawn once here and used three ways: as overworld animations for the scene after
// (FERRIS_SHIELD_*_SPRITES, FERRIS_HELM_TUMBLE_SPRITES: `anim:ferris_shield_spin` and so on), by the
// stage when the shield is knocked off his arm, and as the bullets of his attacks (FERRIS_BITS:
// src/battle/attacks/ferris.js). The shield is the one on his arm: round, too big, a cream rim, a blue
// field with somebody else's tower on it; close up you can see the plank he's nailed over a hole.
import { Grid, AR_PALETTE, OUT } from './ashProps.js';
import { tatter } from './hearth.js';

const mirror = (rows) => rows.map((row) => [...row].reverse().join(''));

// --- Him ---
const B = (frame, opts = {}) => tatter(frame, { wide: true, ...opts });
const IDLE = [0, 1, 2, 3].map((f) => B(f, { proud: true }));
const TALK = [0, 1, 2, 3].map((f) => B(f, { proud: true, talk: true }));
// The flourish, eleven frames: up, out and round, the bow, held, and back.
const SWINGS = [[0, 0], [20, 0], [45, 0], [70, 0], [95, 0], [120, 1], [140, 2], [150, 3], [150, 3], [100, 2], [45, 0]];
const WINDUP = SWINGS.map(([swing, bow], i) => B(i % 4, { swing, bow, proud: true }));
// Hit: the shield up, a flinch behind it, and down again.
const HURT = [
  B(0, { proud: true, guard: 0.5, flinch: true }),
  B(1, { proud: true, guard: 1, flinch: true }),
  B(1, { proud: true, guard: 1, flinch: true }),
  B(2, { proud: true, guard: 1 }),
  B(3, { proud: true, guard: 0.5 }),
];

export const FERRIS_SPRITE = IDLE[0];
export const FERRIS_ANIM = {
  idle: { fps: 5, frames: IDLE },
  talk: { fps: 7, frames: TALK },
  windup: { fps: 11, frames: WINDUP },
  hurt: { fps: 10, frames: HURT },
};

// The snatch. `back` pictures are him turned round to the cave (his shield arm toward it).
export const FERRIS_SNATCH = {
  // The sword still up, the flourish stopped half way.
  stalled: [B(0, { swing: 45, proud: true }), B(1, { swing: 45, proud: true })],
  // Frightened, looking at you.
  scared: [B(0, { scared: true }), B(1, { scared: true })],
  // Turning round: the shield comes up as he goes.
  turning: [B(0, { scared: true, guard: 0.5 }), mirror(B(1, { scared: true, guard: 0.5 }))],
  // Turned, the shield right up between him and it.
  back: [mirror(B(0, { scared: true, guard: 1 })), mirror(B(1, { scared: true, guard: 1 }))],
  // The shield knocked off his arm.
  bare: [mirror(B(0, { scared: true, noShield: true })), mirror(B(1, { scared: true, noShield: true }))],
};

// --- His things ---
const SHADE = (g, cx, cy, r, base, hi, lo) => {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const n = (x - cx) / r;
    const m = (y - cy) / r;
    if (n * n + m * m > 1) continue;
    const v = -0.6 * n - 0.8 * m;
    g.set(x, y, v > 0.55 ? hi : v < -0.5 ? lo : base);
  }
};

// The shield from the front, 15 x 15.
function shieldFace() {
  const g = new Grid(15, 15);
  SHADE(g, 7, 7, 7.2, '#c8c0a8', '#e0d8c0', '#9a9480');
  SHADE(g, 7, 7, 5.3, '#3a5a8a', '#4a6ea0', '#2c4670');
  // The tower: somebody else's crest.
  g.rect(6, 5, 3, 6, '#e0d8c0');
  g.rect(5, 4, 5, 1, '#e0d8c0');
  g.set(5, 3, '#e0d8c0'); g.set(7, 3, '#e0d8c0'); g.set(9, 3, '#e0d8c0');
  g.set(7, 9, '#3a5a8a'); g.set(7, 10, '#3a5a8a');
  // His mending: a bit of plank nailed over a hole, and a dent.
  g.rect(9, 9, 3, 3, '#8a5a2a'); g.rect(9, 9, 3, 1, '#a87a3a'); g.set(11, 11, '#e0c060');
  g.set(3, 9, '#2c4670'); g.set(4, 10, '#2c4670');
  return g;
}
// And from behind: planks, and the strap his arm went through.
function shieldBack() {
  const g = new Grid(15, 15);
  SHADE(g, 7, 7, 7.2, '#9a9480', '#c8c0a8', '#7a7464');
  SHADE(g, 7, 7, 5.6, '#64503c', '#806a50', '#45362a');
  for (const x of [5, 9]) for (let y = 3; y < 12; y++) if (g.get(x, y) === '#64503c') g.set(x, y, '#45362a');
  g.rect(3, 6, 9, 2, '#5a3a20'); g.rect(3, 6, 9, 1, '#7a5230');
  g.set(3, 6, '#c8984a'); g.set(11, 6, '#c8984a');
  return g;
}
// His helm, 11 x 11: dented steel, a brim, half a red plume.
function helm() {
  const g = new Grid(11, 11);
  for (let y = 3; y <= 7; y++) for (let x = 1; x <= 9; x++) {
    const n = (x - 5) / 4.4;
    const m = (y - 7) / 4.4;
    if (n * n + m * m <= 1) g.set(x, y, -0.6 * n - 0.8 * m > 0.6 ? '#b8bcc4' : n > 0.45 ? '#5a5e66' : '#8a8e96');
  }
  g.rect(0, 8, 11, 1, '#5a5e66');
  g.set(3, 6, '#5a5e66'); g.set(4, 7, '#5a5e66');
  g.line(5, 2, 2, 0, '#c83a3a'); g.line(6, 2, 4, 0, '#e05a4a'); g.set(5, 3, '#c83a3a');
  return g;
}
// The scholar's tea tin, 9 x 9: green, a cream label, a brass lid.
function teaTin() {
  const g = new Grid(9, 9);
  g.rect(2, 1, 5, 7, '#3a7a5a'); g.rect(2, 1, 1, 7, '#5aa07a'); g.rect(6, 1, 1, 7, '#2a5a42');
  g.rect(3, 3, 3, 3, '#e0d8c0'); g.set(4, 4, '#8a2a24');
  g.rect(2, 0, 5, 1, '#c8984a'); g.set(2, 0, '#e0c060');
  return g;
}

// A square picture turned by `angle` and squashed by sx, sy (about its middle), outlined.
function turned(base, angle = 0, sx = 1, sy = 1) {
  const g = new Grid(base.w + 2, base.h + 2);
  const c = (g.w - 1) / 2;
  const bc = (base.w - 1) / 2;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const dx = (x - c) / sx;
    const dy = (y - c) / sy;
    const col = base.get(Math.round(dx * cos + dy * sin + bc), Math.round(-dx * sin + dy * cos + bc));
    if (col) g.set(x, y, col);
  }
  g.outline(OUT);
  return g.rows();
}
const named = (list) => Object.fromEntries(list.map((rows, i) => [`f${String(i + 1).padStart(2, '0')}`, rows]));
const TAU = Math.PI * 2;

const FACE = shieldFace();
const BACK = shieldBack();
const HELM = helm();
const TIN = teaTin();

// Flying, flipping over and over like a tossed coin: front, edge, back, edge (16 frames).
const SHIELD_SPIN = Array.from({ length: 16 }, (_, i) => {
  const s = Math.cos((i / 16) * TAU);
  return turned(s >= 0 ? FACE : BACK, 0, Math.max(0.16, Math.abs(s)), 1);
});
// Rolling along on its rim (toward the right, out of the cave to where you stand), 12 frames.
const SHIELD_ROLL = Array.from({ length: 12 }, (_, i) => turned(FACE, (i / 12) * TAU));
// Going over and ringing down flat, the way a dropped plate does: 14 frames, the last one lying still.
const SETTLE = [[0, 1], [-0.3, 0.92], [-0.5, 0.78], [-0.3, 0.6], [0, 0.5], [0.25, 0.62], [0.4, 0.5], [0.2, 0.42], [0, 0.5], [-0.15, 0.4], [0, 0.46], [0.08, 0.38], [0, 0.42], [0, 0.38]];
const SHIELD_SETTLE = SETTLE.map(([a, sy]) => {
  const rows = turned(FACE, a, 1, sy);
  // (Lying down, it sits on the ground: slid to the bottom of its picture.)
  const blank = '.'.repeat(rows[0].length);
  let last = rows.length - 1;
  while (last > 0 && rows[last] === blank) last--;
  const drop = rows.length - 1 - last;
  return [...Array(drop).fill(blank), ...rows.slice(0, rows.length - drop)];
});
// The helm coming down, turning over and over like a leaf, 12 frames.
const HELM_TUMBLE = Array.from({ length: 12 }, (_, i) => turned(HELM, (i / 12) * TAU));

// For the overworld (src/engine/animations.js finds these by name: ferris_shield_spin, ferris_shield_roll,
// ferris_shield_settle, ferris_helm_tumble). FERRIS_PALETTE is the ash lands' painter's palette.
export const FERRIS_PALETTE = AR_PALETTE;
export const FERRIS_SHIELD_SPIN_SPRITES = named(SHIELD_SPIN);
export const FERRIS_SHIELD_ROLL_SPRITES = named(SHIELD_ROLL);
export const FERRIS_SHIELD_SETTLE_SPRITES = named(SHIELD_SETTLE);
export const FERRIS_HELM_TUMBLE_SPRITES = named(HELM_TUMBLE);

// For the battle (bullets and the stage): the same pictures, without their outline where the bullet
// maker adds its own rim.
const bare = (base, angle = 0, sx = 1, sy = 1) => turned(base, angle, sx, sy).map((row) => row.replaceAll(AR_CHAR_OUT(), '.'));
function AR_CHAR_OUT() {
  // (The painter's character for the outline colour.)
  return Object.entries(AR_PALETTE).find(([, hex]) => hex === OUT)?.[0] ?? '\u0000';
}
const small = (w, h, paint) => { const g = new Grid(w, h); paint(g); return g.rows(); };
export const FERRIS_BITS = {
  shieldSpin: SHIELD_SPIN,
  shieldRoll: SHIELD_ROLL,
  helm: HELM_TUMBLE,
  // Bullets.
  shield: Array.from({ length: 8 }, (_, i) => bare(FACE, -(i / 8) * TAU)),
  tin: Array.from({ length: 8 }, (_, i) => bare(TIN, (i / 8) * TAU)),
  button: [
    small(5, 5, (g) => { g.rect(1, 0, 3, 5, '#c8984a'); g.rect(0, 1, 5, 3, '#c8984a'); g.set(1, 1, '#e0c060'); g.set(1, 2, '#5a3a20'); g.set(3, 2, '#5a3a20'); g.set(3, 3, '#a87a3a'); }),
    small(5, 5, (g) => { g.rect(1, 0, 3, 5, '#c8984a'); g.rect(0, 1, 5, 3, '#c8984a'); g.set(1, 1, '#e0c060'); g.set(2, 1, '#5a3a20'); g.set(2, 3, '#5a3a20'); g.set(3, 3, '#a87a3a'); }),
  ],
  // A stick of chalk, pointing right.
  chalk: [small(6, 2, (g) => { g.rect(0, 0, 6, 1, '#f4f0e6'); g.rect(0, 1, 6, 1, '#c8c4bc'); g.set(5, 0, '#c8c4bc'); })],
  // A pinch of chalk dust.
  dust: [small(2, 2, (g) => { g.set(0, 0, '#f4f0e6'); g.set(1, 1, '#dedad2'); }), small(2, 2, (g) => { g.set(1, 0, '#f4f0e6'); g.set(0, 1, '#dedad2'); })],
  // A tea leaf.
  leaf: [small(3, 2, (g) => { g.rect(0, 0, 2, 1, '#6a9a48'); g.rect(1, 1, 2, 1, '#2e4a26'); }), small(3, 2, (g) => { g.rect(1, 0, 2, 1, '#6a9a48'); g.rect(0, 1, 2, 1, '#2e4a26'); })],
  // A roof slate (he threw one at the Barrow Tortoise).
  slate: [small(7, 5, (g) => { g.rect(0, 0, 7, 5, '#4a5460'); g.rect(0, 0, 7, 1, '#6a7480'); g.rect(0, 4, 7, 1, '#343c46'); g.set(3, 1, '#2a3038'); })],
  // A feather off his plume.
  feather: [
    small(3, 5, (g) => { g.set(1, 0, '#e05a4a'); g.rect(0, 1, 3, 2, '#c83a3a'); g.set(1, 1, '#e05a4a'); g.set(1, 3, '#c83a3a'); g.set(1, 4, '#e0d8c0'); }),
    small(3, 5, (g) => { g.set(2, 0, '#e05a4a'); g.rect(0, 1, 3, 2, '#c83a3a'); g.set(1, 2, '#e05a4a'); g.set(0, 3, '#c83a3a'); g.set(1, 4, '#e0d8c0'); }),
  ],
};

// Only the colours his own pictures use (the painter's palette holds the whole chapter's): what the
// battle makes its white flash from, and the sparks that fly off him.
function usedPalette(...lists) {
  const used = {};
  for (const rows of lists.flat()) for (const row of rows) for (const ch of row) if (AR_PALETTE[ch]) used[ch] = AR_PALETTE[ch];
  return used;
}
export const FERRIS_BATTLE_PALETTE = usedPalette(IDLE, TALK, WINDUP, HURT, ...Object.values(FERRIS_SNATCH), ...Object.values(FERRIS_BITS));
