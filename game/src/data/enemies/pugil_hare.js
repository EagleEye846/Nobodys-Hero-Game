import { PUGIL_HARE_PALETTE, PUGIL_HARE_SPRITE, PUGIL_HARE_ANIM } from '../art/pugil_hare.js';

// (draft, 24 Nov 2026) The PUGIL HARE's numbers: an ash-grey hare of the High Downs, up on its hind legs
// with its paws up like a boxer's, red rag bound round them. It has boxed every spring for a hundred
// springs and never lost (there's nothing left up here to lose to). Its words are in
// text/enemies/pugil_hare.txt; its attacks in src/battle/attacks/pugil_hare.js.
export const PUGIL_HARE = {
  name: 'PUGIL HARE',
  gait: 'hop',
  textFile: 'enemies/pugil_hare.txt',
  area: 'ashroad',
  sprite: { rows: PUGIL_HARE_SPRITE, palette: PUGIL_HARE_PALETTE },
  anim: PUGIL_HARE_ANIM,
  feel: { hit: 'ash', idle: 'motes', windup: 'glint', at: [0.2, 0.4], color: '#b0402c' },
  music: 'ashBattle',
  // (The High Downs' pair: see gustling.js.)
  maxHp: 33200, // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 23700.
  damage: 139, // 29 Nov 2026 (second step): was 126.
  difficulty: { density: 2.5, speed: 1.95 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 2.3.
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.9, delay: 1.2 },
  battlePos: { x: 212, y: 50 },

  patterns: [
    { name: 'hareJabs', weight: 3 },
    { name: 'hareKicks', weight: 3 },
    { name: 'hareLeap', weight: 2 },
    { name: 'hareEars', weight: 3 },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Touch paws', calm: 35 },
    { name: 'Raise your fists', calm: 25 },
    { name: 'Throw in the towel', calm: 40 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4230 / 23): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 7100, coins: 24 },

  // An orange slice, the kind a boxer gets in the corner between rounds (src/data/items.js).
  drops: [{ item: 'corner_orange', chance: 0.4 }],
};
