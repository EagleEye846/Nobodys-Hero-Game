import { CULLET_PALETTE, CULLET_SPRITE, CULLET_ANIM } from '../art/cullet.js';

// (draft, 29 Nov 2026) The CULLET's numbers: a heap of the Glass Hollow's broken glass that crawls about on
// slivers of itself. When the star's glass cooled it cracked, and some of the pieces never settled. It
// is always rebuilding itself and the pieces never quite fit, and it minds very much. Fussy, patient,
// house-proud about a body made of rubbish. The Glass Hollow's own, in place of the ember lands' cinder
// adder there. Its words are in text/enemies/cullet.txt.
export const CULLET = {
  name: 'CULLET',
  // How it gets about in a room (GAITS in src/overworld/npc.js): darts, then freezes, like a crab.
  gait: 'dash',
  textFile: 'enemies/cullet.txt',
  // Where it belongs (the Studio lists it under this area's heading; its journal page shows it).
  area: 'glass',
  sprite: { rows: CULLET_SPRITE, palette: CULLET_PALETTE },
  anim: CULLET_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): a clack and white streaks off the glass when it's
  // hit, a glint on its edges before it goes; beaten, it clatters down.
  feel: { hit: 'shell', idle: 'motes', windup: 'glint', at: [0.5, 0.25], color: '#bfe6d8', defeat: 'clatter' },
  music: 'ashBattle',
  // The Glass Hollow is an optional detour off the ember lands (through Pim's hollow), so its own
  // monsters stand with the ember lands' scorched ones after their buff (51.5k-55.6k HP, 181-187 damage);
  // this one is the tougher of the two, a heap of glass being hard to break.
  maxHp: 57200,
  damage: 189,
  difficulty: { density: 2.4, speed: 1.6 },
  // A second of its own attacks layered on top from the start, as the scorched ones do.
  secondWind: { below: 1.01, density: 0.55, delay: 1.4 },
  battlePos: { x: 224, y: 60 },

  // Its attacks live in src/battle/attacks/cullet.js.
  patterns: [
    { name: 'culMend', weight: 3 },
    { name: 'culRoll', weight: 3 },
    { name: 'culGlint', weight: 3 },
    { name: 'culCrawl', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Hand it a piece', calm: 40 },
    { name: 'Say it all fits', calm: 35 },
    { name: 'Tiptoe round it', calm: 30 },
  ],

  // EXP no higher than the ember lands' (9.8k-11.5k): chapter 6 already levels fast.
  rewards: { exp: 10800, coins: 33 },

  // Toffee poured thin and broken up, every piece a shard (src/data/items.js).
  drops: [{ item: 'glass_toffee', chance: 0.4 }],
};
