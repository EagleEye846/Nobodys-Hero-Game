import { CRAGHORN_PALETTE, CRAGHORN_SPRITE } from '../art/craghorn.js';

// The CRAGHORN's numbers: a mountain goat who meant to show the Hero the way
// up, and has run up and down the Long Stair every day since, just in case.
// Everything it says is in text/enemies/craghorn.txt.
export const CRAGHORN = {
  name: 'CRAGHORN',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it leaps, like a goat.
  gait: 'bound',
  textFile: 'enemies/craghorn.txt',
  sprite: { rows: CRAGHORN_SPRITE, palette: CRAGHORN_PALETTE },
  // (draft, 30 Nov 2026) Was 600: the 13 November rule (4-5 FIGHTs a regular, ~20 rounds a boss) had made
  // chapters 1-2 about three times longer than before. Early chapters ramp up instead, so you can feel yourself
  // growing: chapter 1 regulars ~2.5-3 FIGHTs, Taper ~9 rounds; chapter 2 regulars ~3.5, its bosses ~13-14.
  maxHp: 470,
  damage: 13,

  // A Chapter 2 enemy: busier and quicker than anything in the Ruins.
  difficulty: { density: 1.15, speed: 1.15 },

  // Its attacks live in src/battle/attacks/craghorn.js.
  patterns: [
    { name: 'cragCharge', weight: 3 },
    { name: 'cragRace', weight: 2 },
    { name: 'cragRicochet', weight: 3 },
    { name: 'cragGraze', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Race', calm: 35 },
    { name: 'Bleat', calm: 30 },
    { name: 'Offer grass', calm: 40 },
  ],

  rewards: { exp: 85, coins: 65 },

  // Snacks it sometimes leaves behind (src/data/items.js), with the chance of each.
  drops: [{ item: 'crag_cheese', chance: 0.4 }],
};
