import { KNAPPER_PALETTE, KNAPPER_SPRITE, KNAPPER_ANIM } from '../art/knapper.js';

// (draft, 24 Nov 2026) The KNAPPER's numbers: a stone beetle from the Flint Pits, about the size of a cat,
// its back a great black flint nodule crusted with white rind. It chips flints with its jaws, all day, every
// day, the way the miners did. Its words are in text/enemies/knapper.txt; its attacks in
// src/battle/attacks/knapper.js.
export const KNAPPER = {
  name: 'KNAPPER',
  // How it gets about in a room (GAITS in src/overworld/npc.js): heavy little shuffles.
  gait: 'stomp',
  textFile: 'enemies/knapper.txt',
  area: 'ashroad',
  sprite: { rows: KNAPPER_SPRITE, palette: KNAPPER_PALETTE },
  anim: KNAPPER_ANIM,
  feel: { hit: 'ash', idle: 'motes', windup: 'glint', at: [0.2, 0.42], color: '#e4e0d4' },
  music: 'flintBattle',
  // The Flint Pits' pair (chapter-6-next-areas-plan.md): 14,000 to 14,500 HP, 118 to 120 damage, over the High
  // Downs' (13,500-14,000 / 116-118) and under area 5's scorched front rooms (14,500 / 120-122). EXP is
  // two-thirds of the plan's 7,000 (about 6 fights a level, Patrick's 24 Nov answer).
  maxHp: 45400, // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.3, was 34900. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 24900.
  damage: 168, // 29 Nov 2026 (Flint Pits too weak): x1.2, was 140. Earlier: // 29 Nov 2026 (second step): was 130.
  difficulty: { density: 2.82, speed: 2.05 }, // 29 Nov 2026 (Flint Pits too easy): density x1.15 (was 2.45), speed back to 2.05.
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.5, delay: 1.4 },
  battlePos: { x: 212, y: 58 },

  patterns: [
    { name: 'knapFan', weight: 3 },
    { name: 'knapSparks', weight: 3 },
    { name: 'knapNodule', weight: 2 },
    { name: 'knapShardRain', weight: 3 },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Admire the flint', calm: 35 },
    { name: 'Tap two stones', calm: 30 },
    { name: 'Sit and watch', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4660 / 24): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 9950, coins: 25 },

  // One of its flints, knapped to an edge (src/data/items.js).
  drops: [{ item: 'knapped_flint', chance: 0.4 }],
};
