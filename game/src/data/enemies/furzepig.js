import { FURZEPIG_PALETTE, FURZEPIG_SPRITE, FURZEPIG_ANIM } from '../art/furzepig.js';

// (draft) The FURZEPIG's numbers: a hedgehog of the burnt heath, its spines
// stems of burnt gorse with a flower or two still on them. Shy, nosy and
// prickly: it snuffles about under the ash for beetles, and when anything
// comes near it puts its head down and bristles, and if that doesn't work it
// rolls itself up and rolls at you. Its words are in text/enemies/furzepig.txt.
export const FURZEPIG = {
  name: 'FURZEPIG',
  // How it gets about in a room (GAITS in src/overworld/npc.js): a busy little
  // trundle, stopping to snuffle.
  gait: 'waddle',
  textFile: 'enemies/furzepig.txt',
  // Where it belongs until it's placed in a room (the Studio lists it under this area's heading).
  area: 'ashroad',
  sprite: { rows: FURZEPIG_SPRITE, palette: FURZEPIG_PALETTE },
  anim: FURZEPIG_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): thorns knocked off it when
  // hit, embers lifting off its flowers, a glint at its nose before it goes;
  // beaten, its thorns fly.
  feel: { hit: 'spines', idle: 'embers', windup: 'glint', at: [0.08, 0.72], color: '#ffc83a', defeat: 'spines' },
  music: 'ashBattle',
  // (In line with the Ash Road's four: 10,500 to 12,000 HP, 106 to 112 damage.)
  maxHp: 11200,
  damage: 108,

  // (A touch above the others: its thorns read easily, so it throws them a little thicker and faster.)
  difficulty: { density: 2.1, speed: 1.82 },
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  secondWind: { below: 0.4, density: 0.3, delay: 1.6 },
  battlePos: { x: 214, y: 58 },

  // Its attacks live in src/battle/attacks/furzepig.js.
  patterns: [
    { name: 'furzQuills', weight: 3 },
    { name: 'furzRoll', weight: 3 },
    { name: 'furzPods', weight: 3 },
    { name: 'furzBeetles', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Turn over a stone', calm: 40 },
    { name: 'Sniff back', calm: 35 },
    { name: 'Stay very small', calm: 30 },
  ],

  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 2370 / 18): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 2490, coins: 19 },

  // A square of coconut ice that smells of gorse in flower (src/data/items.js).
  drops: [{ item: 'gorse_coconut_ice', chance: 0.4 }],
};
