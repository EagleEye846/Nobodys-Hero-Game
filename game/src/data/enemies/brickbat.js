import { BRICKBAT_PALETTE, BRICKBAT_SPRITE, BRICKBAT_ANIM } from '../art/brickbat.js';

// (draft, 24 Nov 2026) The BRICKBAT's numbers: a living brick off the Kilnworks' drying stacks, with
// stubby clay wings, very proud. It flaps hard to stay up (it is a brick). Its words are in
// text/enemies/brickbat.txt.
export const BRICKBAT = {
  name: 'BRICKBAT',
  // How it gets about in a room (GAITS in src/overworld/npc.js): a heavy flutter.
  gait: 'fly',
  textFile: 'enemies/brickbat.txt',
  area: 'ashroad',
  sprite: { rows: BRICKBAT_SPRITE, palette: BRICKBAT_PALETTE },
  anim: BRICKBAT_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): brick dust off it when hit, a stamp before it
  // goes, and beaten, it clatters down in pieces.
  feel: { hit: 'sand', idle: 'motes', windup: 'stamp', at: [0.25, 0.4], color: '#c4644a', defeat: 'clatter' },
  // "What the Fire Left" (ashBattleRiffTheme.js): the grey stretch's fight song (draft).
  music: 'ashBattleRiff',
  // (The Kilnworks, chapter 6's area 8: 13,000 to 13,500 HP, 114 to 116 damage; plan of 23 Nov.)
  maxHp: 18700, // 29 Nov 2026 (Patrick: later chapter 6 enemies harder, past Old No. 2): was 14400.
  damage: 120, // 29 Nov 2026 (Patrick: later chapter 6 enemies harder, past Old No. 2): was 114.

  difficulty: { density: 1.3, speed: 1.15 },
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  secondWind: { below: 0.4, density: 0.3, delay: 1.6 },
  battlePos: { x: 212, y: 52 },

  // Its attacks live in src/battle/attacks/brickbat.js.
  patterns: [
    { name: 'brkWall', weight: 3 },
    { name: 'brkMortar', weight: 3 },
    { name: 'brkChimney', weight: 3 },
    { name: 'brkHod', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Admire its frog', calm: 40 },
    { name: 'Ask about bonds', calm: 35 },
    { name: 'Tap it, listen', calm: 30 },
  ],

  // (Two-thirds of the plan's 6,200: about 6 fights a level, Patrick 24 Nov.)
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4270 / 22): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 5150, coins: 23 },

  // A slab of toffee, brick-red and hard as one (src/data/items.js).
  drops: [{ item: 'kiln_brick_toffee', chance: 0.4 }],
};
