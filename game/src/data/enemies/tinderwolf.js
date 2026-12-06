import { TINDERWOLF_PALETTE, TINDERWOLF_SPRITE, TINDERWOLF_ANIM } from '../art/tinderwolf.js';

// (draft, 24 Nov 2026) The TINDERWOLF's numbers: a lean wolf of packed ash with ember eyes, out on the
// Breathing Hills in packs. Rooms place them two and three together. Its words are in text/enemies/tinderwolf.txt.
export const TINDERWOLF = {
  name: 'TINDERWOLF',
  // How it gets about in a room (GAITS in src/overworld/npc.js): a low lope.
  gait: 'walk',
  textFile: 'enemies/tinderwolf.txt',
  area: 'ashroad',
  sprite: { rows: TINDERWOLF_SPRITE, palette: TINDERWOLF_PALETTE },
  anim: TINDERWOLF_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): ash bursting off it, embers off its hide, a crouch
  // before it goes, and beaten, it falls apart into ash.
  feel: { hit: 'ash', idle: 'embers', windup: 'charge', at: [0.15, 0.4], color: '#f07a2a', defeat: 'ashfall' },
  music: 'ashBattle',
  // (The Breathing Hills, chapter 6's area 12: 15,500 to 16,500 HP, 126 to 130 damage; plan of 23 Nov.)
  maxHp: 55900, // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 41400. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 29600.
  damage: 187, // 29 Nov 2026 (Flint Pits too weak): x1.22, was 153. Earlier: // 29 Nov 2026 (second step): was 147.

  difficulty: { density: 2.4, speed: 1.7 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 2.0.
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.55, delay: 1.4 },
  battlePos: { x: 206, y: 60 },

  // Its attacks live in src/battle/attacks/tinderwolf.js.
  patterns: [
    { name: 'twfLunge', weight: 3 },
    { name: 'twfHowl', weight: 2 },
    { name: 'twfEmbers', weight: 3 },
    { name: 'twfCircle', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Stand your ground', calm: 40 },
    { name: 'Show your hands', calm: 35 },
    { name: 'Howl', calm: 30 },
  ],

  // (Two-thirds of the plan's 8,400: about 6 fights a level, Patrick 24 Nov.)
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 5270 / 27): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 12010, coins: 28 },

  // A fang of fired ash, still warm (src/data/items.js).
  drops: [{ item: 'tinder_fang', chance: 0.4 }],
};
