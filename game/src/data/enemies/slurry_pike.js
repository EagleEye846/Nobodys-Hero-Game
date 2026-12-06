import { SLURRY_PIKE_PALETTE, SLURRY_PIKE_SPRITE, SLURRY_PIKE_ANIM } from '../art/slurry_pike.js';

// (draft, 24 Nov 2026) The SLURRY PIKE's numbers: a pike made of the grey river itself, eyes like two wet
// pebbles. It lies under the slurry by the landings and comes up at anything going by on the water, the
// ferry included. It has been hungry for a hundred years and has a very long memory for faces. Its words are
// in text/enemies/slurry_pike.txt.
export const SLURRY_PIKE = {
  name: 'SLURRY PIKE',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it lies under the slurry (burrow) and comes
  // up out of it at you.
  gait: 'ooze',
  // It goes through the slurry that stops everyone else (npc.js).
  swims: true,
  textFile: 'enemies/slurry_pike.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'ashroad',
  sprite: { rows: SLURRY_PIKE_SPRITE, palette: SLURRY_PIKE_PALETTE },
  anim: SLURRY_PIKE_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): grey drops flung off it, a glint at its teeth before it goes.
  feel: { hit: 'splash', idle: 'drip', windup: 'glint', at: [0.24, 0.3], color: '#8a857d', defeat: 'splash' },
  // "What the Fire Left" (ashBattleRiffTheme.js): the grey stretch's fight song (draft).
  music: 'ashBattleRiff',
  // (draft) Over the Ash Road's regulars (10,500-12,200 HP, 106-112) for the Ashwater, met about LV 55-58.
  maxHp: 13000,
  damage: 113,

  difficulty: { density: 2.0, speed: 1.78 },
  encore: { at: 0.72, seconds: 5.4, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.35, delay: 1.5 },
  battlePos: { x: 214, y: 56 },

  // Its attacks live in src/battle/attacks/slurry_pike.js.
  patterns: [
    { name: 'pikeLeap', weight: 3 },
    { name: 'pikeSilt', weight: 3 },
    { name: 'pikeWhirl', weight: 3 },
    { name: 'pikeUnder', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Hold very still', calm: 40 },
    { name: 'Offer a ration', calm: 35 },
    { name: 'Compliment the teeth', calm: 30 },
  ],

  // (draft, 24 Nov 2026) Two-thirds of the plan's 5,400 (about 6 fights a level).
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 3550 / 21): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 3730, coins: 22 },

  // A cake of grey roe, river food (src/data/items.js).
  drops: [{ item: 'grey_roe_cake', chance: 0.4 }],
};
