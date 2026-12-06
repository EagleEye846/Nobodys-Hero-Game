import { BELL_MOTH_PALETTE, BELL_MOTH_SPRITE, BELL_MOTH_ANIM } from '../art/bell_moth.js';

// (draft) The BELL MOTH's numbers: a big moth from Cinderford's bell tower,
// its wings shaped like bells, old bronze under a dusting of soot. It has
// lived in the belfry since the bells stopped at ten to four, and it rings
// without a sound: every beat of its wings is a chime nobody hears. It is
// drawn to anyone who stands still and listens. Its words are in
// text/enemies/bell_moth.txt.
export const BELL_MOTH = {
  name: 'BELL MOTH',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it flies.
  gait: 'fly',
  textFile: 'enemies/bell_moth.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'ashroad',
  sprite: { rows: BELL_MOTH_SPRITE, palette: BELL_MOTH_PALETTE },
  anim: BELL_MOTH_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): soot and scales knocked
  // off it, soot sifting down off its wings, a silent toll as it winds up;
  // beaten, it goes down in a fall of soot.
  feel: { hit: 'feather', idle: 'feather', windup: 'toll', defeat: 'ashfall', at: [0.5, 0.5], color: '#a9a49c' },
  // "What the Fire Left" (ashBattleRiffTheme.js): the grey stretch's fight song (draft).
  music: 'ashBattleRiff',
  maxHp: 14300,
  damage: 115,

  difficulty: { density: 1.9, speed: 1.7 },
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  secondWind: { below: 0.4, density: 0.3, delay: 1.6 },
  battlePos: { x: 200, y: 30 },

  // Its attacks live in src/battle/attacks/bell_moth.js.
  patterns: [
    { name: 'bmothScales', weight: 3 },
    { name: 'bmothChime', weight: 3 },
    { name: 'bmothSpiral', weight: 3 },
    { name: 'bmothCurtain', weight: 3 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Listen', calm: 40 },
    { name: 'Hum a note', calm: 35 },
    { name: 'Hold up your light', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 3980 / 22): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 4180, coins: 23 },

  // Soot off the bells of the tower, worth something to the right buyer (src/data/items.js).
  drops: [{ item: 'belfry_dust', chance: 0.4 }],
};
