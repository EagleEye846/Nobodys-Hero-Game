import { GUSTLING_PALETTE, GUSTLING_SPRITE, GUSTLING_ANIM } from '../art/gustling.js';

// (draft, 24 Nov 2026) The GUSTLING's numbers: a little whirlwind of ash off the High Downs, knee high,
// with two round eyes and a grin that keep coming round to the front. It giggles. It has never been
// still in its life. Its words are in text/enemies/gustling.txt; its attacks in
// src/battle/attacks/gustling.js.
export const GUSTLING = {
  name: 'GUSTLING',
  // How it gets about in a room (GAITS in src/overworld/npc.js).
  gait: 'float',
  textFile: 'enemies/gustling.txt',
  area: 'ashroad',
  sprite: { rows: GUSTLING_SPRITE, palette: GUSTLING_PALETTE },
  anim: GUSTLING_ANIM,
  feel: { hit: 'ash', idle: 'motes', color: '#d6d2ca' },
  music: 'ashBattle',
  // The High Downs' pair (chapter-6-next-areas-plan.md): 13,500 to 14,000 HP, 116 to 118 damage, over the
  // Kilnworks' and under the Flint Pits'. EXP two-thirds of the plan's 6,600 (about 6 fights a level).
  maxHp: 32300, // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 23100.
  damage: 136, // 29 Nov 2026 (second step): was 124.
  difficulty: { density: 2.15, speed: 1.6 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.88.
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  secondWind: { below: 0.4, density: 0.3, delay: 1.6 },
  battlePos: { x: 214, y: 54 },

  patterns: [
    { name: 'gustBlow', weight: 3 },
    { name: 'gustSpiral', weight: 3 },
    { name: 'gustDevil', weight: 3 },
    { name: 'gustFling', weight: 2 },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Spin round too', calm: 35 },
    { name: 'Giggle back', calm: 30 },
    { name: 'Stand very still', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4200 / 23): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 7050, coins: 24 },

  // A stoppered bottle with a breeze in it (src/data/items.js).
  drops: [{ item: 'bottled_breeze', chance: 0.4 }],
};
