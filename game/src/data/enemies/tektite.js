import { TEKTITE_PALETTE, TEKTITE_SPRITE, TEKTITE_ANIM } from '../art/tektite.js';

// (draft, 29 Nov 2026) The TEKTITE's numbers: a drop of black star-glass the size of a cat, flung out of
// the Glass Hollow when the star came down a hundred years ago and set in the air in the shape of a
// splash. It has been hopping ever since, trying to get back up to the sky it came out of, and it isn't
// discouraged in the least. Keen, bouncy, a bit full of itself (it did come from a star). The Glass
// Hollow's own, in place of the ember lands' ashling there. Its words are in text/enemies/tektite.txt.
export const TEKTITE = {
  name: 'TEKTITE',
  // How it gets about in a room (GAITS in src/overworld/npc.js): little hops with a pause between.
  gait: 'hop',
  textFile: 'enemies/tektite.txt',
  // Where it belongs (the Studio lists it under this area's heading; its journal page shows it).
  area: 'glass',
  sprite: { rows: TEKTITE_SPRITE, palette: TEKTITE_PALETTE },
  anim: TEKTITE_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): a hard clack off the glass when it's hit, amber
  // motes rising off its warm core, a glint on its tip before it springs; beaten, it clatters.
  feel: { hit: 'shell', idle: 'motes', windup: 'glint', at: [0.5, 0.12], color: '#f0b45a', defeat: 'clatter' },
  music: 'ashBattle',
  // The Glass Hollow is an optional detour off the ember lands (through Pim's hollow), so its own
  // monsters stand with the ember lands' scorched ones after their buff (51.5k-55.6k HP, 181-187 damage).
  maxHp: 53800,
  damage: 184,
  difficulty: { density: 2.2, speed: 1.6 },
  // A second of its own attacks layered on top from the start, as the scorched ones do.
  secondWind: { below: 1.01, density: 0.45, delay: 1.4 },
  battlePos: { x: 236, y: 64 },

  // Its attacks live in src/battle/attacks/tektite.js.
  patterns: [
    { name: 'tekSkip', weight: 3 },
    { name: 'tekSplash', weight: 3 },
    { name: 'tekSplit', weight: 3 },
    { name: 'tekHomesick', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Give it a leg up', calm: 40 },
    { name: 'Point at the sky', calm: 35 },
    { name: 'Catch it', calm: 30 },
  ],

  // EXP no higher than the ember lands' (9.8k-11.5k): chapter 6 already levels fast.
  rewards: { exp: 10150, coins: 32 },

  // A boiled sweet as black as it is, with the same warm middle (src/data/items.js).
  drops: [{ item: 'star_glass_drop', chance: 0.4 }],
};
