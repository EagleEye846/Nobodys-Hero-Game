import { CINDER_ADDER_PALETTE, CINDER_ADDER_SPRITE, CINDER_ADDER_ANIM } from '../art/cinder_adder.js';

// (draft) The CINDER ADDER's numbers: a heath adder lying coiled on the warm
// ash, the zigzag down its back made of embers. It is not a bad snake. It is
// cold-blooded in a land that went cold, and the burnt ground is the only warm
// thing left, so it lies on it and bites whatever casts a shadow on it. All it
// wants is to bask. Its words are in text/enemies/cinder_adder.txt.
export const CINDER_ADDER = {
  name: 'CINDER ADDER',
  // How it gets about in a room (GAITS in src/overworld/npc.js): a slow slide.
  gait: 'ooze',
  textFile: 'enemies/cinder_adder.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'ashroad',
  sprite: { rows: CINDER_ADDER_SPRITE, palette: CINDER_ADDER_PALETTE },
  anim: CINDER_ADDER_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): ash knocked off it, embers
  // lifting off its back, a charge at its head before it strikes; beaten, it
  // falls to ash.
  feel: { hit: 'ash', idle: 'embers', windup: 'charge', at: [0.22, 0.3], color: '#ff8c1a', defeat: 'ashfall' },
  music: 'ashBattle',
  maxHp: 11500,
  damage: 110,

  difficulty: { density: 1.95, speed: 1.75 },
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top below 70% of its HP (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 0.7, density: 0.3, delay: 1.6 },
  battlePos: { x: 206, y: 64 },

  // Its attacks live in src/battle/attacks/cinder_adder.js.
  patterns: [
    { name: 'addrSlither', weight: 3 },
    { name: 'addrStrike', weight: 3 },
    { name: 'addrShed', weight: 2 },
    { name: 'addrBask', weight: 3 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Move out of its sun', calm: 40 },
    { name: 'Warm a stone', calm: 35 },
    { name: 'Lie down too', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 2450 / 19): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 2570, coins: 20 },

  // A strip of liquorice with its zigzag on it (src/data/items.js).
  drops: [{ item: 'zigzag_liquorice', chance: 0.4 }],
};
