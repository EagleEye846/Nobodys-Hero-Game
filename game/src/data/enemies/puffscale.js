import { PUFFSCALE_PALETTE, PUFFSCALE_SPRITE, PUFFSCALE_ANIM } from '../art/puffscale.js';

// (draft, 24 Nov 2026) The PUFFSCALE's numbers: a squat black lizard of the Breathing Hills with a throat-sac
// it works like a bellows. It puffs itself up at anything new. Its words are in text/enemies/puffscale.txt.
export const PUFFSCALE = {
  name: 'PUFFSCALE',
  // How it gets about in a room (GAITS in src/overworld/npc.js): a low waddle.
  gait: 'waddle',
  textFile: 'enemies/puffscale.txt',
  area: 'ashroad',
  sprite: { rows: PUFFSCALE_SPRITE, palette: PUFFSCALE_PALETTE },
  anim: PUFFSCALE_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): ash knocked off it, warm motes, a gulp of a windup,
  // and beaten, it goes down in a fall of ash.
  feel: { hit: 'ash', idle: 'embers', windup: 'charge', at: [0.2, 0.55], color: '#e8803a', defeat: 'ashfall' },
  music: 'ashBattle',
  // (The Breathing Hills, chapter 6's area 12: 15,500 to 16,500 HP, 126 to 130 damage; plan of 23 Nov.)
  maxHp: 55200, // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 40900. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 29200.
  damage: 184, // 29 Nov 2026 (Flint Pits too weak): x1.22, was 151. Earlier: // 29 Nov 2026 (second step): was 145.

  difficulty: { density: 2.5, speed: 1.74 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 2.05.
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.55, delay: 1.4 },
  battlePos: { x: 210, y: 58 },

  // Its attacks live in src/battle/attacks/puffscale.js.
  patterns: [
    { name: 'pfsRings', weight: 3 },
    { name: 'pfsScales', weight: 3 },
    { name: 'pfsRoll', weight: 2 },
    { name: 'pfsInhale', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Puff back', calm: 40 },
    { name: 'Breathe slowly', calm: 35 },
    { name: 'Scratch its chin', calm: 30 },
  ],

  // (Two-thirds of the plan's 8,400: about 6 fights a level, Patrick 24 Nov.)
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 5230 / 26): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 11920, coins: 27 },

  // A dried pepper it keeps in its sac (src/data/items.js).
  drops: [{ item: 'puffscale_pepper', chance: 0.4 }],
};
