import { FERRIS_SPRITE, FERRIS_ANIM, FERRIS_BATTLE_PALETTE } from '../art/ferrisBattle.js';

// FERRIS, "the Seventh Hero" (draft, 4 Dec 2026): the young fox in six heroes' worth of other people's
// armour, who has raced you up the whole of chapter 6 and taken the credit for most of it. At the mouth
// of the dragon's cave (el_cave_mouth, scene dragon_wakes) he challenges you "for the right to go in".
// He has decided this is the last fight of the story and that he's the one winning it, so it's dressed
// as one: a title card, his own song ("Behold, the Seventh!", ferrisBattleTheme.js), a grand entrance,
// a finishing move.
//
// IT CANNOT BE WON, LOST TO HIM IN ANY WAY THAT MATTERS, OR FINISHED. Half way (his HP at half, or his
// MERCY half way up, whichever comes first) he starts his finishing move, THE SEVENTH FLOURISH, and in
// the middle of it the dragon takes him: the song cracks, the dark behind him goes green, and jaws
// bigger than the stage shut on him (src/battle/ferrisStage.js; the attack is ferrisSeventh in
// src/battle/attacks/ferris.js). The fight just stops, with no EXP and no gold, and the room's scene
// carries on (ferris_taken, in src/data/scenes/dragonWakes.js): his shield, his hat, the head, and the
// Cinderwyrm's fight straight after.
//   - Fought down: he announces the finishing move and counts six real strokes before the seventh.
//   - Talked round (decided 15 November: sparing him starts to work, then the dragon takes him anyway):
//     his sword comes down, he nearly comes away from the cave, and asks for "one small flourish, so
//     it counts". He's taken in the middle of that instead.
//
// DRAMATIC, NOT DANGEROUS (Patrick, 4 Dec 2026: "real boss but nothing that will make us on the brink
// of death for dragon"). His hits are about a third of what anything else out here does (60, where the
// ember lands' monsters hit up to 187 and the Cinderwyrm 198), one thing in the box at a time, and no
// second attack layered on. The party should walk into the dragon nearly whole.
// HP: 60,000, of which only the top half is ever fought (30,000: five or six rounds of good FIGHTs at
// this point, where the chapter's midbosses have 120,000 to 135,000 for twenty-odd).
// MERCY is small, as for every boss: TALK alone gives 3 to 5, and the one 10 takes all three of you.
//
// Words: text/enemies/ferris.txt. Attacks: src/battle/attacks/ferris.js. Art: src/data/art/ferrisBattle.js
// (the same fox as on the road, drawn by the same function, at the same size).

const ATTACKS = [
  { name: 'ferrisShield', weight: 3 },
  { name: 'ferrisFinders', weight: 3 },
  { name: 'ferrisFlourish', weight: 3 },
];
const FINISHER = 'ferrisSeventh';

// The hero never speaks: these are things you do. The first few are what he wants (a witness); the
// later ones are what he needs. "Yawn" is unkind, and he minds.
const TALK = [
  { name: 'Check' },
  { name: 'Watch him properly', calm: 4 },
  { name: 'Clap', calm: 3, once: true },
  { name: 'Lower your sword', calm: 5, once: true },
  { name: 'Point at the cave behind him', calm: 3, once: true },
  { name: 'Hold out a hand', calm: 5, atCalm: 20 },
  { name: 'Step back and make room', calm: 10, needs: ['vesper', 'bramble'], atCalm: 10 },
  { name: 'Yawn', calm: -6, once: true },
];

export const FERRIS = {
  name: 'FERRIS',
  textFile: 'enemies/ferris.txt',
  area: 'ashroad',
  sprite: { rows: FERRIS_SPRITE, palette: FERRIS_BATTLE_PALETTE },
  anim: FERRIS_ANIM,
  // 34 x 27, drawn at twice its size: right of the box, his feet level with the party's.
  battlePos: { x: 226, y: 66 },
  boss: true,
  // "Behold, the Seventh!" (ferrisBattleTheme.js). The snatch starts it from its coda, 'crack'.
  music: 'ferrisBattle',
  backdrop: 'ashroad_cinders',
  maxHp: 60000,
  damage: 60,
  difficulty: { density: 1, speed: 1 },
  // One attack is the whole turn: nothing layered, no encore.
  encore: null,
  secondWind: null,
  turnSeconds: 8,
  // He drops in from above and lands it (stageBits.js): he has practised.
  entrance: 'slam',
  introCard: { title: 'FERRIS', subtitle: 'The Seventh Hero' },

  phases: [
    {
      id: 'duel',
      // Half his HP, or half his MERCY: then, the moment your side's turn is done, his last phase.
      until: { below: 0.5, calm: 50, now: true },
      // (He can't be brought lower than this: the rest of him is never fought.)
      floor: 0.46,
      patterns: ATTACKS,
      talk: TALK,
    },
    {
      id: 'seventh',
      floor: 0.4,
      stage: 'ferris',
      patterns: [{ name: FINISHER, weight: 1 }],
      // His finishing move, at once: it is the whole phase, and it ends the fight (the stage does).
      finale: { below: 2, pattern: FINISHER, difficulty: { density: 1, speed: 1 } },
      talk: TALK,
      // Which of these plays is picked by the stage as the phase starts (ferrisStage.js).
      beats: {
        fought: [{ say: 'phase: seventh' }, { who: 'foe', say: 'phase: seventh foe' }, { who: 'bramble', say: 'phase: seventh bramble' }],
        talked: [{ say: 'phase: talked' }, { who: 'foe', say: 'phase: talked foe' }, { who: 'bramble', say: 'phase: talked bramble' }, { who: 'foe', say: 'phase: talked foe again' }],
      },
      beat: [{ say: 'phase: seventh' }, { who: 'foe', say: 'phase: seventh foe' }, { who: 'bramble', say: 'phase: seventh bramble' }],
    },
  ],

  // Every attack he has (the battle checks there are enough).
  patterns: [...ATTACKS, { name: FINISHER, weight: 0, layer: false }],

  talk: TALK,

  // Never paid: the fight doesn't end in a win.
  rewards: { exp: 0, coins: 0 },
};
