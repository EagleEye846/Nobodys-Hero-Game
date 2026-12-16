import { GRIN_MASK_PALETTE, GRIN_MASK_SPRITE, GRIN_MASK_ANIM } from '../art/ch7TownMonsters.js';

// (draft, 15 Dec 2026) The GRIN MASK's numbers: an old festival mask on its stick, in a little festival coat, from a
// stall that never sold it. It has been worn all night and would like a turn at wearing somebody. It thinks it is the
// funniest thing at the festival. The shake's monsters (fn_29, Festival Night's last room), carrying on into the
// castle walls. Its words are in text/enemies/grin_mask.txt; its attacks in src/battle/attacks/festivalShake.js; its
// picture in src/data/art/ch7TownMonsters.js.
export const GRIN_MASK = {
  name: 'GRIN MASK',
  // How it gets about in a room (GAITS in src/overworld/npc.js).
  gait: 'hop',
  textFile: 'enemies/grin_mask.txt',
  area: 'festival',
  sprite: { rows: GRIN_MASK_SPRITE, palette: GRIN_MASK_PALETTE },
  anim: GRIN_MASK_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): painted wood, a glint off the paint as it flips its face.
  feel: { hit: 'shell', idle: 'motes', windup: 'glint', at: [0.5, 0.25], color: '#f2826a', defeat: 'pop' },
  // The festival's fight song, "Stall Brawl", and the wrecked fairground behind (src/battle/festivalBackdrop.js).
  music: 'festivalBattle',
  backdrop: 'festival',
  // A notch over the Moat's top (79,200 / 226).
  maxHp: 80400,
  damage: 228,
  difficulty: { density: 2.0, speed: 1 },
  secondWind: { below: 0.5, density: 0.45, delay: 1.6 },
  // (Stood a little further right than most, out of the way of the face on the right of the box.)
  battlePos: { x: 222, y: 50 },

  patterns: [
    { name: 'maskFaces', weight: 3, kind: 'zone' },
    { name: 'maskRibbons', weight: 3, kind: 'aimed' },
    { name: 'maskLaugh', weight: 3, kind: 'zone' },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Laugh at its joke', calm: 35 },
    { name: 'Pull a face back', calm: 30, once: true },
    // (Backfires: it has been trying to be scary all night.)
    { name: 'Say it looks friendly', calm: -15, once: true },
  ],

  rewards: { exp: 8400, coins: 31 },
  // A length of its painted cord (src/data/items.js).
  drops: [{ item: 'painted_cord', chance: 0.4 }],
};
