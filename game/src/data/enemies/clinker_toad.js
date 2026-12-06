import { CLINKER_TOAD_PALETTE, CLINKER_TOAD_SPRITE, CLINKER_TOAD_ANIM } from '../art/clinker_toad.js';

// (draft, 24 Nov 2026) The CLINKER TOAD's numbers: a big squat toad of the Slag Rivers that sits in the slag
// like a hot bath. Its back has gone hard in the heat, a crust of clinker that cracks red, and it itches as
// it cools. It catches sparks out of the air the way other toads catch flies. (Not the Bog Toad of the
// Lantern Marsh, who only wants to sleep: this one is itchy, hungry and always on the move.) Its words are
// in text/enemies/clinker_toad.txt; its attacks in src/battle/attacks/clinker_toad.js.
export const CLINKER_TOAD = {
  name: 'CLINKER TOAD',
  // How it gets about in a room (GAITS in src/overworld/npc.js): it hops.
  gait: 'hop',
  textFile: 'enemies/clinker_toad.txt',
  area: 'ashroad',
  sprite: { rows: CLINKER_TOAD_SPRITE, palette: CLINKER_TOAD_PALETTE },
  anim: CLINKER_TOAD_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): grit off its crust when hit, embers lifting off its
  // cracks, a stamp before it goes; beaten, its crust clatters down.
  feel: { hit: 'shell', idle: 'embers', windup: 'stamp', at: [0.3, 0.6], color: '#ff7a1a', defeat: 'clatter' },
  // (draft) "Nothing Left to Burn" (emberBattleTheme.js): the ember lands' fights, written for "toads with
  // clinker for skin, heaps of slag that get up".
  music: 'emberBattle',
  // (The Slag Rivers, after the Flint Pits and the ember lands' front rooms: 15,000 to 15,500 HP, 122 to 126
  // damage; plan of 23 Nov.)
  maxHp: 52100, // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 38600. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 27600.
  damage: 178, // 29 Nov 2026 (Flint Pits too weak): x1.22, was 146. Earlier: // 29 Nov 2026 (second step): was 139.

  difficulty: { density: 2.5, speed: 1.74 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 2.05.
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.55, delay: 1.4 },
  battlePos: { x: 214, y: 62 },

  patterns: [
    { name: 'ctoadLash', weight: 3 },
    { name: 'ctoadHop', weight: 3 },
    { name: 'ctoadPops', weight: 3 },
    { name: 'ctoadBubble', weight: 2 },
  ],

  // TALK options. Each name needs a [talk: Name] section in the text file.
  talk: [
    { name: 'Inspect' },
    { name: 'Scratch its back', calm: 40 },
    { name: 'Catch it a spark', calm: 35 },
    { name: 'Hop about', calm: 30 },
  ],

  // (Two-thirds of the plan's 7,800: the 24 Nov answers.)
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 5120 / 25): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 11450, coins: 26 },

  // A shard of toffee the colour of its crust, red in the cracks (src/data/items.js).
  drops: [{ item: 'clinker_rock_candy', chance: 0.4 }],
};
