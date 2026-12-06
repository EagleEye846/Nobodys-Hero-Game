import { DUSKLING_PALETTE, DUSKLING_SPRITE } from '../art/duskling.js';

// The DUSKLING's numbers. Everything it says is in text/enemies/duskling.txt.
export const DUSKLING = {
  name: 'DUSKLING',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it drifts and flickers.
  gait: 'float',
  textFile: 'enemies/duskling.txt',
  sprite: { rows: DUSKLING_SPRITE, palette: DUSKLING_PALETTE },
  // (draft, 30 Nov 2026) Was 340: the 13 November rule (4-5 FIGHTs a regular, ~20 rounds a boss) had made
  // chapters 1-2 about three times longer than before. Early chapters ramp up instead, so you can feel yourself
  // growing: chapter 1 regulars ~2.5-3 FIGHTs, Taper ~9 rounds; chapter 2 regulars ~3.5, its bosses ~13-14.
  maxHp: 205,
  damage: 9,

  difficulty: { density: 0.95, speed: 0.9 },

  // Its attacks, in src/battle/attacks/duskling.js: staring eyes, grasping
  // hands, shadows that stretch when a lantern flickers, a cage of tendrils,
  // and itself, following you as your shadow.
  patterns: [
    { name: 'dusklingWatchingEyes', weight: 2 },
    { name: 'dusklingGraspingHands', weight: 2 },
    { name: 'dusklingFlicker', weight: 2 },
    { name: 'dusklingTendrilCage', weight: 2 },
    { name: 'dusklingFollow', weight: 2 },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Stand in its shadow', calm: 30 },
    { name: 'Share a secret', calm: 40 },
    { name: 'Say its name', calm: 35 },
  ],

  rewards: { exp: 80, coins: 100 },

  // Snacks it sometimes leaves behind (src/data/items.js), with the chance of each.
  drops: [{ item: 'dark_chocolate', chance: 0.3 }],
  // Candle-making materials it leaves behind (see src/data/candles.js), beaten or spared.
  materials: [{ id: 'shadow_ash', chance: 0.6, amount: 1 }],
};
