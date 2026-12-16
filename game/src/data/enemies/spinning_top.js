import { SPINNING_TOP_PALETTE, SPINNING_TOP_SPRITE, SPINNING_TOP_ANIM } from '../art/ch7TownMonsters.js';

// (draft, 15 Dec 2026) The SPINNING TOP's numbers: a painted wooden top with its string, set going a hundred years
// ago by somebody who went in for supper. It cannot stop and it is very dizzy, and it apologises as it goes into
// things. The shake's monsters (fn_29, Festival Night's last room), carrying on into the castle walls. Its words are
// in text/enemies/spinning_top.txt; its attacks in src/battle/attacks/festivalShake.js; its picture in
// src/data/art/ch7TownMonsters.js.
export const SPINNING_TOP = {
  name: 'SPINNING TOP',
  // How it gets about in a room (GAITS in src/overworld/npc.js).
  gait: 'dash',
  textFile: 'enemies/spinning_top.txt',
  area: 'festival',
  sprite: { rows: SPINNING_TOP_SPRITE, palette: SPINNING_TOP_PALETTE },
  anim: SPINNING_TOP_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): hard painted wood: a clack, dust off the floor, a stamp as it
  // winds its string, a clatter as it topples.
  feel: { hit: 'shell', idle: 'motes', windup: 'stamp', at: [0.5, 0.5], color: '#d8452f', defeat: 'clatter' },
  // The festival's fight song, "Stall Brawl", and the wrecked fairground behind (src/battle/festivalBackdrop.js).
  music: 'festivalBattle',
  backdrop: 'festival',
  // The shake's toughest.
  maxHp: 82800,
  damage: 232,
  difficulty: { density: 2.0, speed: 1 },
  secondWind: { below: 0.5, density: 0.45, delay: 1.6 },
  battlePos: { x: 214, y: 54 },

  patterns: [
    { name: 'topBounce', weight: 3, kind: 'cross' },
    { name: 'topString', weight: 3, kind: 'pull' },
    { name: 'topDance', weight: 3, kind: 'gaps' },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Hold it still', calm: 35, once: true },
    { name: 'Spin round with it', calm: 30 },
    // (Backfires: it was nearly asleep.)
    { name: 'Wind it up', calm: -15, once: true },
  ],

  rewards: { exp: 8600, coins: 32 },
  // Its string (src/data/items.js).
  drops: [{ item: 'top_string', chance: 0.4 }],
};
