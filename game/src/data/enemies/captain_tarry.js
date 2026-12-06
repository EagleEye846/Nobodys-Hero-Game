import {
  CAPTAIN_TARRY_PALETTE, CAPTAIN_TARRY_SPRITE, CAPTAIN_TARRY_ANIM,
  CAPTAIN_TARRY_MUTINY_SPRITE, CAPTAIN_TARRY_MUTINY_ANIM,
  CAPTAIN_TARRY_HEAVE_SPRITE, CAPTAIN_TARRY_HEAVE_ANIM, CAPTAIN_TARRY_DEATH_LAST,
} from '../art/captain_tarry.js';

// CAPTAIN TARRY, the midboss of the ghost ship: master of the brig Fair Return,
// which went down on the Wreck Yard's bar about a hundred years ago. He has not
// admitted it. He still gives the orders he gave that night, still trims her for
// the morning tide, still writes "Day 41. Port tomorrow." in the log. His crew
// answer "Aye, Captain" in a flat voice, because they cannot do anything else.
// He is not cruel: he promised their families he would bring them home. The
// hero never speaks, so every TALK is something the hero does, told in the
// panel. Every line is a DRAFT for the designer (text/enemies/captain_tarry.txt).
//
// Three `phases` (see bossPhase in src/battle/battleScene.js):
//   1. ORDERS (to 66% of his HP): upright, the speaking-trumpet to his mouth.
//      He draws the cutlass he doesn't want to use, runs out the guns, shouts
//      "Hard a-port!" in arcs of sound, and throws the last of his rum.
//   2. MUTINY (to 30%): his crew has stopped answering and he can't see why.
//      Coat torn, cutlass drawn and shaking. He adds boarders (his own crew,
//      walking over the rail with letters held out) and grappling lines.
//   3. HEAVE TO (the rest): the hat comes off. The deck lists, everything loose
//      rolls downhill (the box itself leans), and the ship's bell tolls "Make
//      port". The saddest and gentlest of the three, and the one where TALK
//      matters.
// He CAN be talked down (`gentle`: his attacks thin out as MERCY rises): tell
// him the date, read him a letter, show him the last page of the log, hold up
// the compass that points the wrong way, ask who is left to give orders to.
// Then, once MERCY is high, say it plainly. Pacify, and he gives one last
// order: "Make port." Beaten, he slumps ("Not yet... one more tide."). The
// ending scenes (`captain_spared`, `captain_beaten`) are the room's.
//
// Strength: between Old Gulper (39,500) and Corrie (76,000). About 14 rounds of
// good play at the level of the ship (see tools/ttkCheck.html).

// His attacks live in src/battle/attacks/captain_tarry.js.
// Dodge bot, a careful dodger, hits a turn (whole turn with its encore, 12 trials, chapter 5),
// 21 November (draft): before / after. Orders 0.53 / 0.73, Mutiny 0.25 / 0.67, Heave 0.45 / 0.57.
// Cannon 0.38 / 0.58, Orders (trumpet) 0.38 / 0.83, Board 0.25 / 0.83, Rope 0.00 / 0.50, Port 0.25 / 0.25
// (the gentle one, kept easy), Cutlass and Rum unchanged. cheeseCheck ok in all three phases.
const ORDERS_ATTACKS = [
  { name: 'tarryCutlass', weight: 3 },
  { name: 'tarryCannon', weight: 3 },
  { name: 'tarryOrders', weight: 3 },
  { name: 'tarryRum', weight: 2 },
];
const MUTINY_ATTACKS = [
  { name: 'tarryBoard', weight: 4 },
  { name: 'tarryRope', weight: 3 },
  { name: 'tarryCutlass', weight: 2 },
  { name: 'tarryCannon', weight: 2 },
  { name: 'tarryRum', weight: 2 },
  { name: 'tarryOrders', weight: 1 },
];
const HEAVE_ATTACKS = [
  { name: 'tarryList', weight: 4 },
  { name: 'tarryPort', weight: 3 },
  { name: 'tarryOrders', weight: 2 },
  { name: 'tarryRum', weight: 2 },
  { name: 'tarryCannon', weight: 2 },
];

export const CAPTAIN_TARRY = {
  name: 'CAPTAIN TARRY',
  textFile: 'enemies/captain_tarry.txt',
  gait: 'float',
  swims: true,
  // Where he belongs until he's placed in a room (the Studio lists him under
  // this area's heading). The game itself doesn't use it.
  area: 'ghostship',
  sprite: { rows: CAPTAIN_TARRY_SPRITE, palette: CAPTAIN_TARRY_PALETTE },
  anim: CAPTAIN_TARRY_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): wisps frayed off him when he's hit and a few
  // drifting off him (his defeat is the boss finale).
  feel: { hit: 'ghost', idle: 'wisps', at: [0.5, 0.55] },
  // Beaten (or spared), he doesn't vanish: he is still there, bare-headed, eyes shut, the hat held
  // to his chest, fading. The room's scene takes it from there.
  beatenSprite: { rows: CAPTAIN_TARRY_DEATH_LAST, palette: CAPTAIN_TARRY_PALETTE },
  boss: true,
  gentle: true,
  // "One More Tide" (src/data/music/ghostCaptainBattleTheme.js): his bugle-call march, the crew's shanty, and a hymn.
  music: 'ghostCaptainBattle',
  // The captain's cabin: the stern windows, the chart table, a deck that creaks (coastBackdrops.js).
  backdrop: 'ghostship_cabin',
  battlePos: { x: 196, y: 16 },
  maxHp: 42000,
  damage: 112,
  difficulty: { density: 1.85, speed: 1.6 },

  // Below 30% of his HP he adds a light second attack on top.
  secondWind: { below: 0.3, density: 0.25, delay: 2.4 },
  // Its turns run long: as one attack winds down, another follows (encore,
  // see startAttack in battleScene.js).
  encore: { at: 0.85, seconds: 5, density: 0.65 },
  // He rises out of the fog on the cabin floor, still giving the order he was in the middle of.
  entrance: 'rise',
  introCard: { title: 'CAPTAIN TARRY', subtitle: 'One More Tide' },

  phases: [
    {
      id: 'orders',
      // On to the next phase at two thirds of his HP; he can't be knocked below that
      // (floor) until then, so the second phase is never skipped.
      until: { below: 0.66 },
      floor: 0.6,
      lowHp: 0.7,
      patterns: ORDERS_ATTACKS,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Ask the day', calm: 20, once: true },
        { name: 'Read him a letter', calm: 25, once: true },
        { name: 'Show him the log', calm: 25, once: true },
        { name: 'Hold up the compass', calm: 20, once: true },
        { name: 'Ask who is left', calm: 25, once: true, after: 'Ask the day' },
        { name: 'Say it plainly', calm: 30, once: true, after: 'Show him the log', atCalm: 55 },
        { name: 'Salute', calm: 12, once: true },
        { name: 'Ask leave to come aboard', calm: 14, once: true },
        { name: 'Look at the chart', once: true },
        { name: 'Turn your back on him', calm: -10, once: true },
        { name: 'Slam the log shut', calm: -10, once: true },
      ],

    },
    {
      id: 'mutiny',
      sprite: { rows: CAPTAIN_TARRY_MUTINY_SPRITE, palette: CAPTAIN_TARRY_PALETTE },
      anim: CAPTAIN_TARRY_MUTINY_ANIM,
      until: { below: 0.3 },
      floor: 0.26,
      patterns: MUTINY_ATTACKS,
      damage: 118,
      difficulty: { density: 1.95, speed: 1.68 },
      introSfx: 'bell',
      music: 'ghostCaptainBattle',
      musicFrom: 'M',
      lowHp: 0.35,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Ask the day', calm: 20, once: true },
        { name: 'Read him a letter', calm: 25, once: true },
        { name: 'Show him the log', calm: 25, once: true },
        { name: 'Hold up the compass', calm: 20, once: true },
        { name: 'Ask who is left', calm: 25, once: true, after: 'Ask the day' },
        { name: 'Say it plainly', calm: 30, once: true, after: 'Show him the log', atCalm: 55 },
        { name: 'Salute', calm: 12, once: true },
        { name: 'Take a letter from a boarder', calm: 15, once: true },
        { name: 'Look at the empty hammocks', once: true },
        { name: 'Mend his torn coat', calm: 12, once: true },
        { name: 'Draw on a boarder', calm: -14, once: true },
        { name: 'Slam the log shut', calm: -10, once: true },
      ],

      beat: [{ say: 'phase: mutiny' }, { who: 'vesper', say: 'phase: mutiny vesper' }, { who: 'foe', say: 'phase: mutiny foe' }],
    },
    {
      id: 'heave',
      sprite: { rows: CAPTAIN_TARRY_HEAVE_SPRITE, palette: CAPTAIN_TARRY_PALETTE },
      anim: CAPTAIN_TARRY_HEAVE_ANIM,
      patterns: HEAVE_ATTACKS,
      damage: 122,
      difficulty: { density: 1.9, speed: 1.62 },
      introSfx: 'boom',
      music: 'ghostCaptainBattle',
      musicFrom: 'H',
      lowHp: 0.2,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Ask the day', calm: 20, once: true },
        { name: 'Read him a letter', calm: 25, once: true },
        { name: 'Show him the log', calm: 25, once: true },
        { name: 'Hold up the compass', calm: 20, once: true },
        { name: 'Ask who is left', calm: 25, once: true, after: 'Ask the day' },
        { name: 'Say it plainly', calm: 30, once: true, after: 'Show him the log', atCalm: 55 },
        { name: 'Steady the wheel', calm: 14, once: true },
        { name: 'Pick up his hat', calm: 16, once: true },
        { name: 'Sit down on the listing deck', calm: 12, once: true },
        { name: 'Ring the bell once', calm: 12, once: true },
        { name: 'Point at the morning', once: true },
        { name: 'Throw the wheel hard over', calm: -12, once: true },
      ],

      // His finale, THE LAST ORDERS (draft, 22 November 2026): once, under
      // 15% of his HP (half way through this last phase, which starts at 30%),
      // the night she went down all over again (tarryLastOrders in the attacks
      // file): the broadside down the chalked lanes, all hands throwing, the
      // bar (your SHADOW turns HEAVY, jumps the barrels and swings on the
      // rigging over the hole the mast leaves), and his face over
      // the box bellowing MAKE PORT; the box tears out to the whole stage for
      // it, and the stage becomes the storm. About 37 s; it can't be skipped past
      // (`hold`: he can't drop under 10% until it's played), and it hits at
      // least as hard as his usual (124). It runs the music itself (a breath of silence,
      // then MAKE PORT, round again, then ONE MORE TIDE timed so its gong is the
      // last order).
      // `stage: 'tarry'` (src/battle/tarryStage.js) does nothing until the
      // finale plays; then the cabin tears open on the storm.
      stage: 'tarry',
      finale: { below: 0.15, hold: 0.1, pattern: 'tarryLastOrders', difficulty: { density: 1, speed: 1 } },
      beat: [{ say: 'phase: heave' }, { who: 'vesper', say: 'phase: heave vesper' }, { who: 'foe', say: 'phase: heave foe' }],
    },
  ],

  // Every attack he has, across all three (the battle checks there are enough).
  patterns: [
    { name: 'tarryCutlass', weight: 3 },
    { name: 'tarryCannon', weight: 3 },
    { name: 'tarryOrders', weight: 3 },
    { name: 'tarryRum', weight: 2 },
    { name: 'tarryBoard', weight: 3 },
    { name: 'tarryRope', weight: 3 },
    { name: 'tarryList', weight: 3 },
    { name: 'tarryPort', weight: 2 },
    // The finale: only ever played as the finale.
    { name: 'tarryLastOrders', weight: 0, layer: false },
  ],

  // TALK options: everything the hero does is told in the panel. Quiet kindness and the plain
  // truth bring him round (MERCY goes up). None of them is forced, but "Say it plainly" only comes
  // once the log has been shown and he has begun to listen (MERCY 55), and "Ask who is left" is
  // only there once you have asked the day.
  talk: [
    { name: 'Inspect' },
    { name: 'Ask the day', calm: 20, once: true },
    { name: 'Read him a letter', calm: 25, once: true },
    { name: 'Show him the log', calm: 25, once: true },
    { name: 'Hold up the compass', calm: 20, once: true },
    { name: 'Ask who is left', calm: 25, once: true, after: 'Ask the day' },
    { name: 'Say it plainly', calm: 30, once: true, after: 'Show him the log', atCalm: 55 },
    // (draft, 23 November 2026) More for every phase; "Turn your back on him" and
    // "Slam the log shut" backfire (a negative `calm` costs MERCY).
    { name: 'Salute', calm: 12, once: true },
    { name: 'Look at the chart', once: true },
    { name: 'Turn your back on him', calm: -10, once: true },
    { name: 'Slam the log shut', calm: -10, once: true },
  ],
  lullCalm: 12,

  // About one level when you meet him (a level there costs about 14,000-17,000 since the
  // 12 November curve): the chapter's second midboss, the longer, sadder fight.
  rewards: { exp: 15500, coins: 80 },
};
