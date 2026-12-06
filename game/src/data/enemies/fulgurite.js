import { FULGURITE_PALETTE, FULGURITE_SPRITE, FULGURITE_ANIM } from '../art/fulgurite.js';

// (draft, 29 Nov 2026) The FULGURITE's numbers: lightning, caught. When the star came down on the Glass Hollow
// a hundred years ago it threw a bolt into the sand, and the bolt ran to glass in the shape it was in: a forking
// tangle of hollow green tubes that stands on the tips of its own forks. It has never got over the fright. It is
// highly strung, all of it, and anything at all sets it ringing. Its words are in text/enemies/fulgurite.txt.
export const FULGURITE = {
  name: 'FULGURITE',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it barely does. It shuffles on its forks.
  gait: 'stomp',
  textFile: 'enemies/fulgurite.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'embers',
  sprite: { rows: FULGURITE_SPRITE, palette: FULGURITE_PALETTE },
  anim: FULGURITE_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): struck, it rings (a ring of sound going out); a glint at
  // its knot before it goes; motes of warm light coming off it; beaten, a clatter of glass.
  feel: { hit: 'bell', idle: 'motes', windup: 'glint', at: [0.5, 0.22], color: '#c4ecdc', defeat: 'clatter' },
  music: 'ashBattle',
  // (Met in the Glass Hollow, an optional detour off the ember lands: as strong as the ember lands' own.)
  maxHp: 56400,
  damage: 187,
  difficulty: { density: 2, speed: 1.4 },
  // A second of its own attacks layered on top from the start, as the ember lands' scorched ones do.
  secondWind: { below: 1.01, density: 0.4, delay: 1.4 },
  battlePos: { x: 212, y: 28 },

  // Its attacks live in src/battle/attacks/glassfoes.js.
  patterns: [
    { name: 'fulgCrack', weight: 3 },
    { name: 'fulgShards', weight: 3 },
    { name: 'fulgRing', weight: 3 },
    { name: 'fulgStrike', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Hum a low note', calm: 40 },
    { name: 'Hold it still', calm: 35 },
    { name: 'Show it the clear sky', calm: 30 },
  ],

  // (EXP no higher than the ember lands': chapter 6 already levels fast.)
  rewards: { exp: 10480, coins: 32 },
  // A length of its tube, which still hums (src/data/items.js).
  drops: [{ item: 'singing_tube', chance: 0.4 }],
};
