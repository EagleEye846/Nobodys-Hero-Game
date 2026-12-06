import { RATION_RAT_PALETTE, RATION_RAT_SPRITE, RATION_RAT_ANIM } from '../art/ration_rat.js';

// (draft) The RATION RAT's numbers: a big grey rat in Cinderford, wearing an
// army ration tin for a helmet and carrying a bent fork like a pike. It guards
// the town's stores: tins and cheeses and ship's biscuit, put by for a hard
// winter, for a town that never came back to eat them. Nobody told it to
// stand guard. Nobody told it to stop. It is funny and a bit sad, and very
// serious about the beans. Its words are in text/enemies/ration_rat.txt.
export const RATION_RAT = {
  name: 'RATION RAT',
  // How it gets about in a room (GAITS in src/overworld/npc.js): quick little runs.
  gait: 'dash',
  textFile: 'enemies/ration_rat.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'ashroad',
  sprite: { rows: RATION_RAT_SPRITE, palette: RATION_RAT_PALETTE },
  anim: RATION_RAT_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): its tin rings when it's
  // hit, a little dust as it winds up, and it goes down in a clatter of tin.
  feel: { hit: 'brass', windup: 'dust', defeat: 'clatter', color: '#b8b6a6' },
  // "What the Fire Left" (ashBattleRiffTheme.js): the grey stretch's fight song (draft).
  music: 'ashBattleRiff',
  maxHp: 14000,
  // (28 Nov 2026, draft) 113 to 128, the top of chapter 6's old band: a tougher fight than the town's others.
  damage: 128,

  difficulty: { density: 2.2, speed: 1.88 },
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.35, delay: 1.5 },
  battlePos: { x: 204, y: 58 },

  // Its attacks live in src/battle/attacks/ration_rat.js.
  patterns: [
    { name: 'ratBeans', weight: 3 },
    { name: 'ratScuttle', weight: 3 },
    { name: 'ratCheese', weight: 3 },
    { name: 'ratCrumbs', weight: 3 },
    // (28 Nov 2026, draft) The top shelf going over, and its hoard guarded with the fork.
    { name: 'ratShelf', weight: 3 },
    { name: 'ratHoard', weight: 3 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Salute', calm: 40 },
    { name: 'Show your empty pockets', calm: 35 },
    { name: 'Ask what is for tea', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4050 / 22): fewer monsters in the busiest rooms, the same levels.
  // (28 Nov 2026, draft) EXP 4250 to 4680 (x1.1): it hits harder (128) and has two more, harder attacks. Coins left alone.
  rewards: { exp: 4680, coins: 23 },

  // A tin of beans from the stores, a hundred years old (src/data/items.js).
  drops: [{ item: 'tin_of_ancient_beans', chance: 0.4 }],
};
