import { FUG_PALETTE, FUG_SPRITE, FUG_ANIM } from '../art/fug.js';

// (draft, 24 Nov 2026) The FUG's numbers: a creature of smoke that drifted down a shaft into the Flint Pits a
// hundred years ago and never found the way out, two embers for eyes, and a cough. Its words are in
// text/enemies/fug.txt; its attacks in src/battle/attacks/fug.js.
export const FUG = {
  name: 'CHOKEDAMP', // (29 Nov 2026, Patrick: 'FUG' sounded too close to a swear) The miners' word for bad air.
  gait: 'float',
  textFile: 'enemies/fug.txt',
  area: 'ashroad',
  sprite: { rows: FUG_SPRITE, palette: FUG_PALETTE },
  anim: FUG_ANIM,
  feel: { hit: 'ash', idle: 'motes', color: '#7e7770' },
  music: 'flintBattle',
  // The Flint Pits' pair: see knapper.js.
  maxHp: 45500, // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.3, was 35000. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 25000.
  damage: 167, // 29 Nov 2026 (Flint Pits too weak): x1.2, was 139. Earlier: // 29 Nov 2026 (second step): was 129.
  difficulty: { density: 2.01, speed: 1.65 }, // 29 Nov 2026 (Flint Pits too easy): density x1.15 (was 1.75), speed back to 1.65.
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  secondWind: { below: 0.4, density: 0.3, delay: 1.6 },
  battlePos: { x: 214, y: 52 },

  patterns: [
    { name: 'fugRings', weight: 3 },
    { name: 'fugCough', weight: 3 },
    { name: 'fugFill', weight: 2 },
    { name: 'fugEyes', weight: 3 },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Pat its back', calm: 35 },
    { name: 'Point the way out', calm: 30 },
    { name: 'Hold your breath', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4640 / 24): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 9920, coins: 25 },

  // A paper twist of the miners' mints, smelling of smoke (src/data/items.js).
  drops: [{ item: 'miners_mint', chance: 0.4 }],
};
