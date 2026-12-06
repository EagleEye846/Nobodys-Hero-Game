import { PEATSTACK_PALETTE, PEATSTACK_SPRITE, PEATSTACK_ANIM } from '../art/peatstack.js';

// (draft) The PEATSTACK's numbers: a stack of cut peat turfs, built by a
// cottage door long ago, that caught when the heath burned and has never gone
// out since (peat can smoulder for years). The cottage is gone. The stack
// walked off to look for it and keeps itself going out of stubbornness, house
// proud, grumbling, keeping a fire in for somebody. Its words are in
// text/enemies/peatstack.txt.
export const PEATSTACK = {
  name: 'PEATSTACK',
  // How it gets about in a room (GAITS in src/overworld/npc.js): heavy steps.
  gait: 'stomp',
  textFile: 'enemies/peatstack.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'ashroad',
  sprite: { rows: PEATSTACK_SPRITE, palette: PEATSTACK_PALETTE },
  anim: PEATSTACK_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): ash knocked off it, embers
  // lifting off its top, a charge at its lid before it throws; beaten, its
  // turfs clatter down.
  feel: { hit: 'ash', idle: 'embers', windup: 'charge', at: [0.5, 0.3], color: '#ff8c1a', defeat: 'clatter' },
  music: 'ashBattle',
  // (The heath's sturdiest: a touch over the Milestone, 12,000.)
  maxHp: 12400,
  damage: 112,

  difficulty: { density: 2.05, speed: 1.8 },
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  secondWind: { below: 0.4, density: 0.3, delay: 1.6 },
  battlePos: { x: 220, y: 40 },

  // Its attacks live in src/battle/attacks/peatstack.js.
  patterns: [
    { name: 'peatTurfs', weight: 3 },
    { name: 'peatRings', weight: 3 },
    { name: 'peatCracks', weight: 2 },
    { name: 'peatSparks', weight: 3 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Admire the stacking', calm: 40 },
    { name: 'Ask for a light', calm: 35 },
    { name: 'Warm your hands', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 2620 / 22): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 2750, coins: 23 },

  // A bannock baked on its fire (src/data/items.js).
  drops: [{ item: 'turf_bannock', chance: 0.4 }],
};
