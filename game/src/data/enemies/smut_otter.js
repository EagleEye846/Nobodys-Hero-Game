import { SMUT_OTTER_PALETTE, SMUT_OTTER_SPRITE, SMUT_OTTER_ANIM } from '../art/smut_otter.js';

// (draft, 24 Nov 2026) The SOOTY OTTERS' numbers: two black otters, sleek with soot, never one without the other.
// They play all day on the river's banks with hot pebbles out of the old fire, and anybody coming along is part
// of the game whether they like it or not. One fight is the pair of them. Their words are in
// text/enemies/smut_otter.txt.
export const SMUT_OTTER = {
  name: 'SOOTY OTTERS',
  // How it gets about in a room (GAITS in src/overworld/npc.js): a quick bounding run.
  gait: 'bound',
  textFile: 'enemies/smut_otter.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'ashroad',
  sprite: { rows: SMUT_OTTER_SPRITE, palette: SMUT_OTTER_PALETTE },
  anim: SMUT_OTTER_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): soot knocked off them, embers off the pebble.
  feel: { hit: 'ash', idle: 'embers', windup: 'glint', at: [0.6, 0.12], color: '#2c2622', defeat: 'ashfall' },
  // "What the Fire Left" (ashBattleRiffTheme.js): the grey stretch's fight song (draft).
  music: 'ashBattleRiff',
  // (draft) The pair: a touch more HP than the pike.
  // (28 Nov 2026, draft) More bite: 112 to 126, near the top of chapter 6's 106-128 (two of them, after all).
  maxHp: 13200,
  damage: 126,

  difficulty: { density: 2.2, speed: 1.9 },
  encore: { at: 0.72, seconds: 5.4, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.5, delay: 1.5 },
  battlePos: { x: 206, y: 64 },

  // Their attacks live in src/battle/attacks/smut_otter.js.
  // (28 Nov 2026, draft) Piggy in the middle (otterPass) and tag (otterTag) are new.
  patterns: [
    { name: 'otterJuggle', weight: 2 },
    { name: 'otterPass', weight: 3 },
    { name: 'otterTag', weight: 3 },
    { name: 'otterSlide', weight: 3 },
    { name: 'otterBubbles', weight: 2 },
    { name: 'otterSkim', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Catch the pebble', calm: 40 },
    { name: 'Skim a stone', calm: 35 },
    { name: 'Clap', calm: 30 },
  ],

  // (draft, 24 Nov 2026) Two-thirds of the plan's 5,400 (about 6 fights a level).
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 3550 / 21): fewer monsters in the busiest rooms, the same levels.
  // (28 Nov 2026, draft) x1.08 (was 3730): they hit harder and their attacks are harder to dodge now.
  rewards: { exp: 4030, coins: 22 },

  // A flat stone, perfect for skimming (src/data/items.js).
  drops: [{ item: 'otters_skimming_stone', chance: 0.4 }],
};
