import { KINDLE_BEETLE_PALETTE, KINDLE_BEETLE_SPRITE, KINDLE_BEETLE_ANIM } from '../art/kindle_beetle.js';

// (draft) The KINDLE BEETLE's numbers: a dor beetle of the heath with a ball
// of cinders bigger than itself, rolled up out of what the fire left. It is
// hard-working, single-minded and enormously proud of its ball, and it does
// not like anybody near it. At night it climbs on top of the ball to look at
// the stars and find its way (dor beetles do). Its words are in
// text/enemies/kindle_beetle.txt.
export const KINDLE_BEETLE = {
  name: 'KINDLE BEETLE',
  // How it gets about in a room (GAITS in src/overworld/npc.js): a busy
  // bustle, stopping and starting.
  gait: 'dash',
  textFile: 'enemies/kindle_beetle.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'ashroad',
  sprite: { rows: KINDLE_BEETLE_SPRITE, palette: KINDLE_BEETLE_PALETTE },
  anim: KINDLE_BEETLE_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): a clack off its wing cases,
  // embers lifting off its ball, a glint at its feelers before it goes;
  // beaten, a clatter.
  feel: { hit: 'shell', idle: 'embers', windup: 'glint', at: [0.4, 0.2], color: '#ff8c1a', defeat: 'clatter' },
  music: 'ashBattle',
  maxHp: 11000,
  damage: 107,

  difficulty: { density: 2.15, speed: 1.95 },
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.55, delay: 1.4 },
  battlePos: { x: 210, y: 60 },

  // Its attacks live in src/battle/attacks/kindle_beetle.js.
  patterns: [
    { name: 'kndlRoll', weight: 3 },
    { name: 'kndlShove', weight: 3 },
    { name: 'kndlFlight', weight: 3 },
    { name: 'kndlBurrow', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Admire the ball', calm: 40 },
    { name: 'Help it push', calm: 35 },
    { name: 'Point at the stars', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 2330 / 17): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 2450, coins: 18 },

  // A gobstopper rolled up layer on layer, as it rolls its ball (src/data/items.js).
  drops: [{ item: 'rolled_gobstopper', chance: 0.4 }],
};
