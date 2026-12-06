import { SHELLBACK_PALETTE, SHELLBACK_SPRITE, SHELLBACK_ANIM, SHELLBACK_CLAWS_SPRITE, SHELLBACK_CLAWS_ANIM, SHELLBACK_BEATEN_LAST } from '../art/shellback.js';

// SHELLBACK (draft, 24 November 2026): the Slag Rivers' optional midboss, in the hermit's pool
// (sr_hermits_pool). A huge old hermit crab that lives in a shed scale for a shell, black and glossy and as
// big as a door, sitting in a round pool of slag. It's the only thing out here that uses what was left
// behind, and it is very, very rude about visitors. Grumpy, house-proud, a bit vain about the scale.
// (Cousins, in a way, of the Old Drains' Clinker in its mug and the Wrack Shore's Dowager Crab in her
// bathtub; this one is ruder than both.)
//
// Two `phases` (see bossPhase in src/battle/battleScene.js):
//   1. HOUSE PROUD: clinker claws from both sides, the scale spinning, bubbling slag, the pincer trap,
//      and NOT IN (it pulls in and the scale comes down on the box).
//   2. ALL CLAWS (at half its HP): right out of its scale, both claws up, the pool boiling over; everything
//      harder. Under 30%, once: its finale, NO VISITORS (shbNoVisitors): the box tears out to the whole
//      pool, and for a while you're standing on its spinning scale.
// It CAN be won round (`gentle`): compliment the shell. Admire it, ask where it got it, notice the shine
// (never knock on it). Spared, it settles back into its scale and grudgingly gives you a claw tip it
// moulted (shellback_spared); beaten, it pulls in and sulks, and the claw tip is left on the rock
// (shellback_beaten). Both give the keepsake (`shellback_claw`) and mark shellback_done.
// Words: text/enemies/shellback.txt; attacks: src/battle/attacks/shellback.js; finale stage:
// src/battle/shellStage.js.
//
// Strength (notes/docs/ch6-boss-climb-2026-11-24.md, "the band for tonight's midbosses"): over the Long Mare
// (122,000), under the Cinderwyrm (150,000; its first phase hits 148, so this stays at 146).
const PROUD_ATTACKS = [
  { name: 'shbClaws', weight: 3 },
  { name: 'shbSpin', weight: 3 },
  { name: 'shbBubbles', weight: 3 },
  { name: 'shbPincer', weight: 2 },
  { name: 'shbTuck', weight: 3 },
];
const CLAWS_ATTACKS = [
  { name: 'shbBoil', weight: 4 },
  { name: 'shbClaws', weight: 3 },
  { name: 'shbSpin', weight: 2 },
  { name: 'shbBubbles', weight: 2 },
  { name: 'shbPincer', weight: 3 },
  { name: 'shbTuck', weight: 2 },
];
const TALK = [
  { name: 'Inspect' },
  { name: 'Admire the shell', calm: 16, atCalm: 0 },
  { name: 'Ask where it got it', calm: 18, once: true },
  { name: 'Notice the shine', calm: 16, once: true, after: 'Admire the shell' },
  { name: 'Wipe your feet', calm: 12, once: true },
  { name: 'Say it suits it', calm: 15, once: true, atCalm: 25 },
  { name: 'Knock on it', calm: -12, once: true },
  { name: 'Ask if anyone else lives here', calm: -10, once: true },
];

export const SHELLBACK = {
  name: 'SHELLBACK',
  textFile: 'enemies/shellback.txt',
  gait: 'stomp',
  area: 'ashroad',
  sprite: { rows: SHELLBACK_SPRITE, palette: SHELLBACK_PALETTE },
  anim: SHELLBACK_ANIM,
  feel: { hit: 'shell', idle: 'embers', color: '#ff7a1a' },
  // Beaten, it doesn't fade: it has pulled right into its scale, eyes peeping.
  beatenSprite: { rows: SHELLBACK_BEATEN_LAST, palette: SHELLBACK_PALETTE },
  boss: true,
  gentle: true,
  // "Whatever It Is, No" (draft, 4 Dec 2026; shellbackBattleTheme.js): its own song, a grumbling stomp on
  // bassoon and trombone over hand drums and the area's tick. Its finale starts it at section 'G' (the
  // temper). Until now it borrowed the Dowager Crab's minuet (crabBattle).
  music: 'shellbackBattle',
  // Black cinder ground, the seams smouldering (src/battle/ashBackdrops.js).
  backdrop: 'ashroad_cinders',
  battlePos: { x: 198, y: 28 },
  maxHp: 135000,
  damage: 192, // 29 Nov 2026 (over the raised late enemies, up to 187): was 156. Before that: 29 Nov 2026: was 146 (the enemies before it now hit up to 148).
  // (26 Nov 2026) 2.5 to 2.3 (and 2.7 to 2.5 in its claws): its claws and drops hit the bot 3.2-3.6 times a turn,
  // more than anything else in the chapter. It still out-hits the Long Mare.
  difficulty: { density: 2.3, speed: 2.0 },
  secondWind: { below: 0.3, density: 0.25, delay: 2.4 },
  encore: { at: 0.85, seconds: 5, density: 0.65 },
  // It bursts up out of its pool, too high, and drops back in with a slop (see stageBits.js).
  entrance: 'surge',
  introCard: { title: 'SHELLBACK', subtitle: 'No Visitors' },

  phases: [
    {
      id: 'house_proud',
      until: { below: 0.5 },
      floor: 0.44,
      lowHp: 0.55,
      // A second attack on top of every turn, from the start (the boss climb, 24 Nov).
      // (26 Nov 2026) The layered attack lighter (0.65 to 0.45, 0.8 to 0.55): the bot was hit 3.3-3.6 times a turn.
      secondWind: { below: 1.01, density: 0.45, delay: 1.5 },
      patterns: PROUD_ATTACKS,
      talk: TALK,
    },
    {
      id: 'all_claws',
      sprite: { rows: SHELLBACK_CLAWS_SPRITE, palette: SHELLBACK_PALETTE },
      anim: SHELLBACK_CLAWS_ANIM,
      patterns: CLAWS_ATTACKS,
      damage: 198, // 29 Nov 2026 (over the raised late enemies, up to 187): was 162. Before that: 29 Nov 2026: was 152.
      difficulty: { density: 2.5, speed: 2.1 },
      secondWind: { below: 1.01, density: 0.55, delay: 1.2 },
      introSfx: 'thud',
      lowHp: 0.25,
      talk: [...TALK, { name: 'Back away slowly', calm: 10, once: true }],
      // Low on HP, once: NO VISITORS (shbNoVisitors), its finale. It can't be brought below `hold` until
      // it has played. The song cuts, it says its line, and it slams back in at its temper (G); the attack
      // plays the song itself. Its hits are harder than the phase's (about 1.2 times). `stage: 'shell'`
      // (shellStage.js) draws the pool glowing, it looming and its scale turning, only during it.
      stage: 'shell',
      finale: { below: 0.3, hold: 0.22, pattern: 'shbNoVisitors', difficulty: { density: 1, speed: 1 } },
      beat: [{ say: 'phase: all_claws' }, { who: 'vesper', say: 'phase: all_claws vesper' }, { who: 'foe', say: 'phase: all_claws foe' }],
    },
  ],

  // Every attack it has, across both phases (the battle checks there are enough).
  patterns: [
    { name: 'shbClaws', weight: 3 },
    { name: 'shbSpin', weight: 3 },
    { name: 'shbBubbles', weight: 3 },
    { name: 'shbPincer', weight: 2 },
    { name: 'shbTuck', weight: 3 },
    { name: 'shbBoil', weight: 2 },
    // Its finale (the second phase's `finale`): never picked at random.
    { name: 'shbNoVisitors', weight: 0, layer: false },
  ],

  talk: TALK,
  lullCalm: 10,

  // About a level of EXP where it's met (about LV 76), and a modest purse.
  rewards: { exp: 31000, coins: 100 },
};
