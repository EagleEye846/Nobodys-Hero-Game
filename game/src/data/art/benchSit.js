// Sitting on a bench (draft, 6 December 2026): the hero, Ves and Bramble sat down for a breather on one of chapter
// 7's red benches (src/overworld/breather.js). Nothing here is redrawn: every frame is the character's own walking
// frame, cut off at the hips (from behind, sat on a bench, the legs are on the far side of you). The scene puts
// them on the seat's line, sorted just behind the bench, so the bench's front edge sits across their middle.
//
//   bench_<who>_up      sat with their back to you, looking out at the view (two frames: a slow breath)
//   bench_<who>_left    turned to the left on the seat, to talk to whoever's there (two frames)
//   bench_<who>_right   turned to the right
//   bench_rest          a soft glimmer rising off someone who's had a sit down (8 frames, play `once`)
//
// <who> is hero, ves or bramble. The breath: the head and shoulders sink a pixel, and come back.

import { PLAYER_PALETTE, PLAYER_SPRITES } from './player.js';
import { VES_PALETTE, VES_FRAMES } from './vesper.js';
import { BRAMBLE_PALETTE, BRAMBLE_FRAMES } from './bramble.js';

const flip = (rows) => rows.map((row) => [...row].reverse().join(''));

// Their own frame down to (and including) the row their hips are on.
const seated = (rows, hips) => rows.slice(0, hips + 1);

// The breath: a blank row on top, and one row out of the middle of the body, so everything above it sinks a pixel.
const breathe = (rows, chest) => ['.'.repeat(rows[0].length), ...rows.slice(0, chest), ...rows.slice(chest + 1)];

// Sat, and breathing, from a standing frame. `hips`: the last row kept (the seat of their trousers, or the hem of
// a coat). `chest`: the row taken out for the breath.
function sitting(rows, hips, chest) {
  const still = seated(rows, hips);
  return { sit: still, breath: breathe(still, chest) };
}

// The hero: 12 x 18. Head 0-8, body 9-14, trousers 15 (kept), legs 16-17 (gone).
export const BENCH_HERO_PALETTE = PLAYER_PALETTE;
export const BENCH_HERO_UP_SPRITES = sitting(PLAYER_SPRITES.upIdle, 15, 12);
export const BENCH_HERO_LEFT_SPRITES = sitting(PLAYER_SPRITES.leftIdle, 15, 12);
export const BENCH_HERO_RIGHT_SPRITES = sitting(flip(PLAYER_SPRITES.leftIdle), 15, 12);

// Ves: 16 x 26. The umbrella up over her (0-5), her head, the coat down to its hem (22, kept), her legs 23-25.
export const BENCH_VES_PALETTE = VES_PALETTE;
export const BENCH_VES_UP_SPRITES = sitting(VES_FRAMES.upIdle, 22, 18);
export const BENCH_VES_LEFT_SPRITES = sitting(VES_FRAMES.leftIdle, 22, 18);
export const BENCH_VES_RIGHT_SPRITES = sitting(flip(VES_FRAMES.leftIdle), 22, 18);

// Bramble: 16 x 21. His hair and the hatchet on his shoulder, the flannel down to 17, his trousers 18 (kept), the
// rest of his legs and his boots 19-20.
export const BENCH_BRAMBLE_PALETTE = BRAMBLE_PALETTE;
export const BENCH_BRAMBLE_UP_SPRITES = sitting(BRAMBLE_FRAMES.upIdle, 18, 14);
export const BENCH_BRAMBLE_LEFT_SPRITES = sitting(BRAMBLE_FRAMES.leftIdle, 18, 14);
export const BENCH_BRAMBLE_RIGHT_SPRITES = sitting(flip(BRAMBLE_FRAMES.leftIdle), 18, 14);

// The glimmer: a few soft motes, pink, cream and a little green, drifting up and going out. 14 x 22.
export const BENCH_REST_PALETTE = { a: '#ffffff', b: '#ffe2ec', c: '#f9a9c6', d: '#c8f0b0', e: '#fff2c0' };
function rest(frame) {
  const w = 14;
  const h = 22;
  const grid = Array.from({ length: h }, () => Array(w).fill('.'));
  // Each mote: where it starts (x, from the bottom), when it sets off, its colour, and whether it's a little cross.
  const motes = [[3, 0, 'b', true], [10, 1, 'c', false], [6, 2, 'a', true], [12, 3, 'd', false], [1, 3, 'e', false], [8, 4, 'b', true]];
  for (const [x0, start, c, cross] of motes) {
    const age = frame - start;
    if (age < 0 || age > 4) continue;
    const y = h - 3 - age * 4;
    const x = x0 + (age % 2 ? 1 : 0) * (x0 > 6 ? -1 : 1);
    const colour = age >= 4 ? 'b' : c;
    const put = (px, py) => { if (px >= 0 && py >= 0 && px < w && py < h) grid[py][px] = colour; };
    put(x, y);
    if (cross && age > 0 && age < 4) { put(x - 1, y); put(x + 1, y); put(x, y - 1); put(x, y + 1); }
  }
  return grid.map((row) => row.join(''));
}
export const BENCH_REST_SPRITES = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`r${i}`, rest(i)]));
