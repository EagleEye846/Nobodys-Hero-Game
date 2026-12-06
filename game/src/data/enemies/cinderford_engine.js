import {
  CINDERFORD_ENGINE_PALETTE, CINDERFORD_ENGINE_SPRITE, CINDERFORD_ENGINE_ANIM, CINDERFORD_ENGINE_FIRED_SPRITE, CINDERFORD_ENGINE_FIRED_ANIM, CINDERFORD_ENGINE_DEATH_LAST,
} from '../art/cinderford_engine.js';

// OLD NO. 2, THE CINDERFORD ENGINE (draft, 24 November 2026), the midboss in
// Cinderford's fire square: the town's horse-drawn fire engine, a brass pump
// wagon with ladders and a bell. It went out at 3.52 with all hands and came
// back alone, and it has been trying to put the fire out for a hundred years,
// in a town where the fire went out of the streets long ago. No horses now; it
// moves by itself. Brave, loud, dutiful, a little deaf. It won't stop, because
// stopping would mean it was too late. Not wicked.
//
// Two `phases` (see bossPhase in src/battle/battleScene.js):
//   1. ON CALL: the hose that chases you, the bell's rings, the ladder swung
//      and then laid over the box, the charge (its wheels, then the engine
//      itself down a lane), the bucket chain and bowled buckets.
//   2. ALL HOSES (at half its HP): it fires its own boiler. Harder cuts of
//      all of those, plus the steam valves and whistle and every hose open
//      at once. (Attacks reworked 28 Nov 2026, draft: see the notes at the
//      top of the attacks file.)
//   Under 30%, once: its finale, ALL HANDS (engAllHands in
//   src/battle/attacks/cinderford_engine.js), with the stage torn out to the
//   whole screen (src/battle/engineStage.js).
// It CAN be won round (`gentle`): have Ves and Bramble CHECK THE STREETS, one
// after another (the streets, the wharf, the terraces), and then STAND DOWN
// spares it. Other TALK helps or backfires (pointing at the stopped clock,
// shouting FIRE). The scene after the fight gives its brass nozzle (a
// keepsake, `brass_nozzle`), beaten or spared:
//   { do: 'battle', enemy: 'cinderford_engine', who: 'engine', spared: <scene>, defeated: <scene> }
// Words are in text/enemies/cinderford_engine.txt; attacks in
// src/battle/attacks/cinderford_engine.js.
//
// Strength: above the Heath Hart (85,000 HP, 138-144) and the Barrow
// Tortoise (90,000), under the Cinderwyrm (150,000, 148-164): 140,000 (raised from 110,000 for Patrick, 28 Nov, draft)
// HP, 142 a hit (148 fired, about 178 in its finale).

// The spare route, the same in both phases: each street checked opens the
// next, and STAND DOWN only once all three are clear.
const CHECKS = [
  // (Each is done with a friend, `needs`: they go and look, and it takes their turn.)
  { name: 'Check the streets', calm: 15, once: true, needs: ['vesper'] },
  { name: 'Check the wharf', calm: 15, once: true, after: 'Check the streets', needs: ['bramble'] },
  { name: 'Check the terraces', calm: 15, once: true, after: 'Check the wharf', needs: ['vesper'] },
  { name: 'Stand down', spare: true, once: true, after: 'Check the terraces', atCalm: 40 },
];

const ON_CALL_ATTACKS = [
  { name: 'engHose', weight: 3 },
  { name: 'engBell', weight: 3 },
  { name: 'engLadder', weight: 3 },
  { name: 'engWheels', weight: 3 },
  { name: 'engBuckets', weight: 3 },
];
// (draft, 28 Nov 2026) Fired, it plays the harder cut of each of its drills
// (the `...Fired` names: more of everything, and a last act the first phase
// hasn't got), plus the boiler and every hose at once.
const ALL_HOSES_ATTACKS = [
  { name: 'engAllHoses', weight: 3, layer: false },
  // (Never layered on another: its valves blow whole columns, and under the
  // laid ladder you couldn't get out of one.)
  { name: 'engSteam', weight: 3, layer: false },
  { name: 'engHoseFired', weight: 2 },
  { name: 'engBellFired', weight: 2 },
  { name: 'engLadderFired', weight: 2 },
  { name: 'engWheelsFired', weight: 2 },
  { name: 'engBucketsFired', weight: 2 },
];

export const CINDERFORD_ENGINE = {
  name: 'OLD NO. 2',
  textFile: 'enemies/cinderford_engine.txt',
  gait: 'roll',
  // Where it belongs until it's placed in a room (the Studio lists it under this area).
  area: 'ashroad',
  sprite: { rows: CINDERFORD_ENGINE_SPRITE, palette: CINDERFORD_ENGINE_PALETTE },
  anim: CINDERFORD_ENGINE_ANIM,
  // Its brass rings when it's hit; its bell tolls as it winds up; steam off it while it stands.
  feel: { hit: 'brass', windup: 'toll', idle: 'wisps', at: [0.12, 0.25], color: '#e2dfd8' },
  // Beaten, it doesn't fade: it stands there spent, its nozzle on the cobbles.
  beatenSprite: { rows: CINDERFORD_ENGINE_DEATH_LAST, palette: CINDERFORD_ENGINE_PALETTE },
  boss: true,
  gentle: true,
  // "Answering the Bell" (oldNo2Theme.js), its own song (draft).
  music: 'oldNo2',
  // Cinderford's fire square at ten to four (src/battle/cinderfordBackdrops.js).
  backdrop: 'cinderford_square',
  battlePos: { x: 176, y: 40 },
  maxHp: 200000, // 29 Nov 2026 (Patrick: buff its health): was 140000 (110000 before that).
  damage: 142,
  // (26 Nov 2026) A touch faster (1.9 to 2.0, 2.0 to 2.1 in phase 2) and its layered attack sooner (1.5 s to 0.8 s,
  // 1.2 s to 0.6 s): the bot was hit only 1.5 times a turn, less than at the Heath Hart (1.9-2.3) before it. Its
  // attacks keep their own clock, so density alone barely changed them.
  difficulty: { density: 2.4, speed: 2.0 },

  // A second attack layered on every turn from the start (the phases say the same).
  secondWind: { below: 1.01, density: 0.55, delay: 1.5 },
  encore: { at: 0.85, seconds: 5, density: 0.65 },
  // It rolls in from the right ringing its bell, and skids to a stop (see stageBits.js).
  entrance: 'roll',
  introCard: { title: 'OLD NO. 2', subtitle: 'The Cinderford Engine' },

  phases: [
    {
      id: 'on_call',
      until: { below: 0.5 },
      floor: 0.44,
      lowHp: 0.55,
      // A second attack on top of every turn, from the start (like the Heath Hart).
      secondWind: { below: 1.01, density: 0.55, delay: 0.8 },
      patterns: ON_CALL_ATTACKS,
      talk: [
        { name: 'Inspect' },
        ...CHECKS,
        { name: 'Speak up', calm: 12, once: true },
        { name: 'Wipe its lamp', calm: 14, once: true, atCalm: 20 },
        { name: 'Pump with it', calm: 12, once: true },
        { name: 'Read its brass plate', once: true },
        { name: 'Point at the clock', calm: -12, once: true },
        { name: 'Shout FIRE', calm: -15, once: true },
      ],
    },
    {
      id: 'all_hoses',
      sprite: { rows: CINDERFORD_ENGINE_FIRED_SPRITE, palette: CINDERFORD_ENGINE_PALETTE },
      anim: CINDERFORD_ENGINE_FIRED_ANIM,
      patterns: ALL_HOSES_ATTACKS,
      damage: 148,
      difficulty: { density: 2.6, speed: 2.1 },
      // (28 Nov 2026, draft) Its fired attacks are full now: the layered one
      // starts 2 s in (was 0.6) and there's no encore on top in this phase.
      secondWind: { below: 1.01, density: 0.7, delay: 2.0 },
      encore: null,
      introSfx: 'flare',
      // Fired, the song jumps to its drop (D).
      music: 'oldNo2',
      musicFrom: 'D',
      lowHp: 0.25,
      talk: [
        { name: 'Inspect' },
        ...CHECKS,
        { name: 'Speak up', calm: 12, once: true },
        { name: 'Wipe its lamp', calm: 14, once: true, atCalm: 20 },
        { name: 'Turn off a hose', calm: 15, once: true },
        { name: 'Bank its boiler', calm: 14, once: true, atCalm: 25 },
        { name: 'Stand in the spray', calm: 12, once: true, hurt: 40 },
        { name: 'Look at the empty seat', once: true },
        { name: 'Point at the clock', calm: -12, once: true },
        { name: 'Shout FIRE', calm: -15, once: true },
      ],
      // Low on HP, once: ALL HANDS (engAllHands), its finale. It can't be
      // brought below `hold` until it has played. The song cuts, it says its
      // line, it slams back in at the drop (D), then the climb (G) for the
      // last call (the attack plays the song itself). Its hits are harder than
      // the phase's (about 1.2 times). `stage: 'engine'` (engineStage.js)
      // draws the square, the crew and the spray, only during it.
      stage: 'engine',
      finale: { below: 0.3, hold: 0.22, pattern: 'engAllHands', difficulty: { density: 1, speed: 1 } },
      beat: [{ say: 'phase: all_hoses' }, { who: 'vesper', say: 'phase: all_hoses vesper' }, { who: 'foe', say: 'phase: all_hoses foe' }],
    },
  ],

  // Every attack it has, across both phases (the battle checks there are enough).
  patterns: [
    { name: 'engHose', weight: 3 },
    { name: 'engBell', weight: 3 },
    { name: 'engLadder', weight: 3 },
    { name: 'engWheels', weight: 3 },
    { name: 'engBuckets', weight: 3 },
    { name: 'engHoseFired', weight: 2 },
    { name: 'engBellFired', weight: 2 },
    { name: 'engLadderFired', weight: 2 },
    { name: 'engWheelsFired', weight: 2 },
    { name: 'engBucketsFired', weight: 2 },
    { name: 'engSteam', weight: 2, layer: false },
    { name: 'engAllHoses', weight: 2, layer: false },
    // Its finale (the ALL HOSES phase's `finale`): never picked at random.
    { name: 'engAllHands', weight: 0, layer: false },
  ],

  // TALK options (the phases have their own lists; these are the fallback).
  talk: [
    { name: 'Inspect' },
    ...CHECKS,
    { name: 'Speak up', calm: 12, once: true },
    { name: 'Point at the clock', calm: -12, once: true },
  ],
  lullCalm: 12,

  // (A midboss's purse of EXP, above the Heath Hart's 26,000.)
  rewards: { exp: 42000, coins: 100 }, // 29 Nov 2026: was 34000, raised with the health.
};
