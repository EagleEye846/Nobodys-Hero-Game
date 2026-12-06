import { WAXLING_PALETTE, WAXLING_SPRITE } from '../art/waxling.js';

// The WAXLING's numbers. Everything it says is in text/enemies/waxling.txt.
export const WAXLING = {
  name: 'WAXLING',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it rocks side to side.
  gait: 'waddle',
  textFile: 'enemies/waxling.txt',
  sprite: { rows: WAXLING_SPRITE, palette: WAXLING_PALETTE },
  // (draft, 30 Nov 2026) Was 340: the 13 November rule (4-5 FIGHTs a regular, ~20 rounds a boss) had made
  // chapters 1-2 about three times longer than before. Early chapters ramp up instead, so you can feel yourself
  // growing: chapter 1 regulars ~2.5-3 FIGHTs, Taper ~9 rounds; chapter 2 regulars ~3.5, its bosses ~13-14.
  maxHp: 205,
  damage: 9,

  difficulty: { density: 0.95, speed: 0.9 },

  // Its attacks, in src/battle/attacks/waxling.js: wax drips that splash,
  // candles whose flames shoot up, tossed matchsticks, a fuse laid across the
  // box that burns along its path, and the Waxling itself running laps, a
  // little shorter (and faster) each time.
  patterns: [
    { name: 'waxlingDripSplash', weight: 2 },
    { name: 'waxlingCandleColumns', weight: 2 },
    { name: 'waxlingMatchToss', weight: 2 },
    { name: 'waxlingFuse', weight: 2 },
    { name: 'waxlingHurry', weight: 2 },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Shield its flame', calm: 35 },
    { name: 'Admire its glow', calm: 30 },
    { name: 'Tell it a story', calm: 40 },
  ],

  rewards: { exp: 60, coins: 90 },

  // Snacks it sometimes leaves behind (src/data/items.js), with the chance of each.
  drops: [{ item: 'wax_drop', chance: 0.45 }],
  // Candle-making materials it leaves behind (see src/data/candles.js), beaten or spared.
  materials: [{ id: 'wax', chance: 0.8, amount: 2 }],
};
