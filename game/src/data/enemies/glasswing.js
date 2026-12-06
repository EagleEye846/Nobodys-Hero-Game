import { GLASSWING_PALETTE, GLASSWING_SPRITE, GLASSWING_ANIM } from '../art/glasswing.js';

// (draft, 29 Nov 2026) The GLASSWING's numbers: a slender moth of the Glass Hollow with wings as clear as window
// glass. It is shy, and being see-through suits it, but every time the fire catches its wings it gives itself
// away, and the light goes everywhere. It would very much rather you hadn't noticed it. Not the Bell Moth (heavy
// bronze bells) nor the Prismoth (coloured panes): this one is all but invisible. Its words are in
// text/enemies/glasswing.txt.
export const GLASSWING = {
  name: 'GLASSWING',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it flies.
  gait: 'fly',
  textFile: 'enemies/glasswing.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'embers',
  sprite: { rows: GLASSWING_SPRITE, palette: GLASSWING_PALETTE },
  anim: GLASSWING_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): wing-scales knocked off it, glinting as they drift down;
  // its wings catch the light before it strikes; beaten, the scales fall like dust.
  feel: { hit: 'feather', idle: 'motes', windup: 'glint', at: [0.5, 0.42], color: '#e0a050', defeat: 'feathers' },
  music: 'ashBattle',
  // (Met in the Glass Hollow, an optional detour off the ember lands: as strong as the ember lands' own.)
  maxHp: 53200,
  damage: 184,
  difficulty: { density: 2, speed: 1.4 },
  // A second of its own attacks layered on top from the start, as the ember lands' scorched ones do.
  secondWind: { below: 1.01, density: 0.5, delay: 1.4 },
  // It hangs in the air to the right of the box.
  battlePos: { x: 204, y: 30 },

  // Its attacks live in src/battle/attacks/glassfoes.js.
  patterns: [
    { name: 'gwBeams', weight: 3 },
    { name: 'gwScales', weight: 3 },
    { name: 'gwDazzle', weight: 3 },
    { name: 'gwFlock', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Pretend not to see it', calm: 40 },
    { name: 'Shade it from the fire', calm: 35 },
    { name: 'Look away politely', calm: 30 },
  ],

  // (EXP no higher than the ember lands': chapter 6 already levels fast.)
  rewards: { exp: 9960, coins: 31 },
  // A scale off its wing, clear as a window, to hold up in front of you (src/data/items.js).
  drops: [{ item: 'windowpane_scale', chance: 0.4 }],
};
