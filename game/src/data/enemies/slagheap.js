import { SLAGHEAP_PALETTE, SLAGHEAP_SPRITE, SLAGHEAP_ANIM } from '../art/slagheap.js';

// (draft, 24 Nov 2026) The SLAGHEAP's numbers: a heap of slag tipped out of the old smelter a hundred years
// ago that one day sat up, and has been offended ever since: by the smelter, by the rivers, by you. A big
// grumpy heap with a face, arms folded, waiting for an apology. (Not chapter 4's Slagling, the little lump
// that oozes about the Diggings' vents wanting company.) Its words are in text/enemies/slagheap.txt; its
// attacks in src/battle/attacks/slagheap.js.
export const SLAGHEAP = {
  name: 'SLAGHEAP',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it rolls (it curls up into a ball to go).
  gait: 'roll',
  textFile: 'enemies/slagheap.txt',
  area: 'ashroad',
  sprite: { rows: SLAGHEAP_SPRITE, palette: SLAGHEAP_PALETTE },
  anim: SLAGHEAP_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): grit off it when hit, embers lifting off its seams, a
  // stamp before it goes; beaten, it slumps down in a cloud of dust.
  feel: { hit: 'sand', idle: 'embers', windup: 'stamp', at: [0.5, 0.3], color: '#ff7a1a', defeat: 'ashfall' },
  // (draft) "Nothing Left to Burn" (emberBattleTheme.js), as the Clinker Toad.
  music: 'emberBattle',
  // (The Slag Rivers: see clinker_toad.js.)
  maxHp: 52900, // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 39200. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 28000.
  damage: 181, // 29 Nov 2026 (Flint Pits too weak): x1.22, was 148. Earlier: // 29 Nov 2026 (second step): was 141.

  difficulty: { density: 2.2, speed: 1.63 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.92.
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  secondWind: { below: 0.4, density: 0.3, delay: 1.6 },
  battlePos: { x: 212, y: 50 },

  patterns: [
    { name: 'heapSlide', weight: 3 },
    { name: 'heapDrips', weight: 3 },
    { name: 'heapRoll', weight: 2 },
    { name: 'heapBalls', weight: 3 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Apologise', calm: 40 },
    { name: 'Call it a hill', calm: 35 },
    { name: 'Agree with it', calm: 30 },
  ],

  // (Two-thirds of the plan's 7,800: the 24 Nov answers.)
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 5020 / 25): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 11220, coins: 26 },

  // A marble of dark slag glass, blue-grey with a red thread in it (src/data/items.js).
  drops: [{ item: 'slag_glass_marble', chance: 0.4 }],
};
