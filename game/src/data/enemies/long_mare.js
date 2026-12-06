import { LONG_MARE_PALETTE, LONG_MARE_SPRITE, LONG_MARE_ANIM, LONG_MARE_STORM_SPRITE, LONG_MARE_STORM_ANIM, LONG_MARE_SPARED_LAST } from '../art/long_mare.js';

// THE LONG MARE (draft, 24 November 2026): the High Downs' midboss, on the horse hill (dn_horse_hill).
// The great white horse cut into the turf of the hillside facing the Watch, long before the town, and
// kept clean by the folk every few years ("scouring" her) so she could be seen for miles. The ash buried
// her and nobody came to scour her. When Ves's gusts uncover her, she gets up out of the hill: only her
// lines, white chalk on green turf. Proud, lonely, angry at being forgotten, and furious that you
// uncovered her only to look.
//
// Two `phases` (see bossPhase in src/battle/battleScene.js):
//   1. SCOURED: chalk lines drawn across the box, the gallop (hoof-strikes on the beat, side to side),
//      flint struck from her hooves, turf peeling up in strips.
//   2. THE WHOLE HILL (at half her HP): the ash she lay under streams off her in bands, everything harder.
//      Under 30%, once: her finale, THE WHOLE HILL (mareWholeHill): the song cuts and slams back in, the box
//      tears out to the hillside, she gallops round its rim, your shadow has to gallop with her, and last
//      all of her comes up out of the hill, line by line (remade 27 Nov 2026, draft).
// It CAN be won round (`gentle`): SCOUR her (Ves's gust takes the ash off her lines, a little each turn),
// look at her properly, and don't treat her as a view. Spared, she lies back down into the hill, white,
// to be seen from the Watch again (long_mare_spared); beaten, the same, slower (long_mare_beaten). Both
// give her keepsake (a lump of her chalk) and mark long_mare_done.
// Words: text/enemies/long_mare.txt; attacks: src/battle/attacks/long_mare.js.
//
// Strength (notes/docs/ch6-boss-climb-2026-11-24.md): over the Heath Hart (85,000), the Barrow Tortoise and
// the Cinderford Engine; under the Cinderwyrm (150,000; its first phase hits 148, so hers stays at 145).
const SCOURED_ATTACKS = [
  { name: 'mareLines', weight: 3 },
  { name: 'mareGallop', weight: 3 },
  { name: 'mareFlint', weight: 3 },
  { name: 'mareTurf', weight: 3 },
];
const HILL_ATTACKS = [
  { name: 'mareStream', weight: 4 },
  { name: 'mareLines', weight: 3 },
  { name: 'mareGallop', weight: 3 },
  { name: 'mareFlint', weight: 2 },
  { name: 'mareTurf', weight: 2 },
];
const TALK = [
  { name: 'Inspect' },
  { name: 'Scour her lines', calm: 12, atCalm: 0 },
  { name: 'Look at her properly', calm: 20, once: true },
  { name: 'Say her name', calm: 18, once: true, after: 'Look at her properly' },
  { name: 'Pull the weeds from her eye', calm: 15, once: true, atCalm: 25 },
  { name: 'Stand where the folk stood', calm: 14, once: true },
  { name: 'Admire the view', calm: -12, once: true },
  { name: 'Step on her line', calm: -10, once: true },
];

export const LONG_MARE = {
  name: 'THE LONG MARE',
  textFile: 'enemies/long_mare.txt',
  gait: 'stomp',
  area: 'ashroad',
  sprite: { rows: LONG_MARE_SPRITE, palette: LONG_MARE_PALETTE },
  anim: LONG_MARE_ANIM,
  feel: { hit: 'ash', idle: 'motes', color: '#e8e4d8' },
  // Beaten, she doesn't fade: she lies back down into the hill.
  beatenSprite: { rows: LONG_MARE_SPARED_LAST, palette: LONG_MARE_PALETTE },
  boss: true,
  // (29 Nov 2026) Big (82x47, so 164x94 on the stage): her own place, right edge in and feet on the ground.
  battlePos: { x: 134, y: 54 },
  gentle: true,
  // (draft) "Every Seven Years" (longMareTheme.js): the downs' own tune turned into a gallop in 12/8, D minor.
  music: 'longMare',
  backdrop: 'ashroad_flats',
  maxHp: 122000,
  damage: 145,
  difficulty: { density: 2.45, speed: 1.95 },
  secondWind: { below: 0.3, density: 0.25, delay: 2.4 },
  encore: { at: 0.85, seconds: 5, density: 0.65 },
  entrance: 'charge',
  introCard: { title: 'THE LONG MARE', subtitle: 'Nobody Came to Scour Her' },

  phases: [
    {
      id: 'scoured',
      until: { below: 0.5 },
      floor: 0.44,
      lowHp: 0.55,
      // A second attack on top of every turn, from the start (the boss climb, 24 Nov).
      secondWind: { below: 1.01, density: 0.65, delay: 1.5 },
      patterns: SCOURED_ATTACKS,
      talk: TALK,
    },
    {
      id: 'whole_hill',
      sprite: { rows: LONG_MARE_STORM_SPRITE, palette: LONG_MARE_PALETTE },
      anim: LONG_MARE_STORM_ANIM,
      patterns: HILL_ATTACKS,
      damage: 151,
      difficulty: { density: 2.65, speed: 2.05 },
      secondWind: { below: 1.01, density: 0.8, delay: 1.2 },
      introSfx: 'thud',
      lowHp: 0.25,
      talk: [...TALK, { name: 'Hold on to the turf', calm: 10, once: true }],
      // Low on HP, once: THE WHOLE HILL (mareWholeHill), her finale. She can't be brought below `hold` until
      // it has played. It runs the music itself (a breath of silence for her line, then the song's drop).
      finale: { below: 0.3, hold: 0.22, pattern: 'mareWholeHill', difficulty: { density: 1, speed: 1 } },
      // Her stage (src/battle/mareStage.js): nothing till the finale, then the dusk, the hill and her figure on it.
      stage: 'mare',
      beat: [{ say: 'phase: whole_hill' }, { who: 'vesper', say: 'phase: whole_hill vesper' }, { who: 'foe', say: 'phase: whole_hill foe' }],
    },
  ],

  patterns: [
    { name: 'mareLines', weight: 3 },
    { name: 'mareGallop', weight: 3 },
    { name: 'mareFlint', weight: 3 },
    { name: 'mareTurf', weight: 3 },
    { name: 'mareStream', weight: 2 },
    // Her finale (the second phase's `finale`): never picked at random.
    { name: 'mareWholeHill', weight: 0, layer: false },
  ],

  talk: TALK,
  lullCalm: 10,

  // About a level of EXP where she's met (about LV 68), and a modest purse.
  rewards: { exp: 30000, coins: 90 },
};
