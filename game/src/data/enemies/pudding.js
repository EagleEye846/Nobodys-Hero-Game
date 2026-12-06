import {
  PUDDING_PALETTE, PUDDING_SPRITE, PUDDING_ANIM,
  PUDDING_WAKE_SPRITE, PUDDING_WAKE_ANIM, PUDDING_CHAOS_SPRITE, PUDDING_CHAOS_ANIM, PUDDING_BEATEN_SPRITE,
} from '../art/pudding.js';

// THE PALE OLM: the secret superboss of Chapter 4, guardian of the Deep Star
// Shard at the bottom of Seam Nine's glassy shaft. (Its code id is still
// `pudding`, from its first draft name.) The miners' cave olm (a blind pale
// thing they kept in a tin dish by the kettle, like a mine canary, and called
// "Pale") touched the fallen star's shard in the pool at the foot of the shaft
// and grew: now huge and translucent like wet glass, with blood-red gills,
// a spine you can see, the star burning in its belly. When the miners didn't
// come back, it made one wish on the star: that they would come back after
// lunch. The star took it too literally and gave it their voices and their
// left-behind things (hat, boot, mug, watch, turning inside it) instead of
// them. It keeps far too still, its mouth opens much too wide, seven eyes
// open down its side when the star wakes, and it talks only in the miners'
// voices. It isn't mad or possessed: it is a sad thing stuck inside a wish.
// Sparing it lets the wish go; beating it breaks it.
// Everything it says is in text/enemies/pudding.txt (all drafts).
//
// Started by a cutscene step in the lair (draft: the parent's `pudding_wakes`):
//   { do: 'battle', enemy: 'pudding', who: 'pudding', still: true,
//     spared: 'pudding_spared', defeated: 'pudding_beaten' }
//
// Three phases (`phases`, see bossPhase in battleScene.js), each with its own GAMES from the
// miners' day (src/battle/attacks/pudding.js). Each game has one rule you learn, and the rule is
// the dodge; the first time each comes up, the panel says its rule (`deck_hint:` in its text,
// said by its stage, src/battle/olmStage.js).
//   1. THE OLM: still and huge, keeping the tea break. Tea's up, blind, the seam.
//   2. THE STAR WAKES (below 62%): the glass cracks, seven eyes open down its
//      side and the star in its belly blazes, and the mine comes back to life
//      round it. Lamps out, cart rails, the shift whistle (and the old games now and then).
//   3. CHAOS (below 30%): it has stopped choosing. The glass breaks into
//      other colours, its name scrambles. Headcount, lunch pails, and two games
//      at once (back after lunch). At low HP, once, the last shift: the whole
//      day in four parts: the last shift, the last cart (you ride it), after lunch, and the
//      star coming up out of it as it pours itself out.
// TALK is the way to spare it, all through: the tea break, the old whistle,
// the seven mugs. Nothing about it is quite fair to hit your way through.
//
// 21 November 2026 (the star guardians should be the most unique fights in the game):
// every attack rebuilt as one of the miners' games, like Madam Fairweather's party games. Its
// `difficulty` was density 1.3-1.6, speed 1.2-1.38, which piled the old attacks up; it's 1 and 1
// now, and how hard a turn is lives in the games themselves. Its last-stand `secondWind` (a second
// attack laid over the first) is gone: chaos already plays two at once.
//
// Strength: between Quire (about 1.0-1.3 hits a turn) and Madam Fairweather (about 1.2-1.4 in her
// hardest phase). Measured 21 November with tools/dodgeCheck.html (8 trials an attack, weighted by
// the lists below): about 0.79 / 0.72 / 1.15 hits a turn by phase. Again 26 November 2026 (draft),
// after the two-at-once game was lightened: about 0.79 / 0.70 / 0.71 (tea 0.4-0.6, blind 1.1-1.25,
// the seam 0.5-0.6; lamps 0.75, rails 0.5-0.9, the whistle 0.4; headcount 0.13, pails 0.9, two at
// once 1.13), so chaos now reads a little under the tea break. cheeseCheck passes on every phase
// (the best lazy way takes 3 hits a turn). A whole bot fight at LV 35 with Ves
// (tools/battleSim.html?bot=pudding&level=35) at 40000 HP: won in 29 rounds, 19 hits, 3 meals
// eaten (61 rounds with plain FIGHTs and no spells); King Peptup the same way at LV 36 is 23 rounds
// and 15 hits. Later the same day (draft): 48000 HP and headcount's eggs quicker from halfway
// (0.13 -> 0.75 for the dodging bot): two whole bot fights, 35 and 36 rounds, 28 and 31 hits, 5
// meals each, both won; by phase about 0.54 / 1.31 / 0.63.
// 27 November 2026 (draft): the last phase pushed over the middle (its list, the pails, the two at
// once: see CHAOS_ATTACKS and src/battle/attacks/pudding.js). Three whole bot fights: about 0.65 /
// 1.16 / 1.48 hits a turn by phase, 36-38 rounds, 33-47 hits, 5-8 meals, all won. Dodging bot, last
// phase: headcount 0.83, pails 1.42, two at once 1.33, the whistle 0.17.
//
// Its attacks live in src/battle/attacks/pudding.js.

const OLM_ATTACKS = [
  { name: 'olmTea', weight: 3 },
  { name: 'olmBlind', weight: 3 },
  { name: 'olmSeam', weight: 3 },
];
const WAKE_ATTACKS = [
  { name: 'olmLamps', weight: 3 },
  { name: 'olmRails', weight: 3 },
  { name: 'olmWhistle', weight: 3 },
  { name: 'olmTea', weight: 1 },
  { name: 'olmBlind', weight: 1 },
];
// (draft, 27 November 2026) The finish has to top the middle: more of the pails and the two at
// once, headcount only now and then, and the sharpest game of the star's waking (the whistle) in
// place of the two mildest (cart rails, the seam). It was headcount 3, pails 3, two at once 4,
// rails 1, the seam 1.
const CHAOS_ATTACKS = [
  { name: 'olmHeadcount', weight: 1 },
  { name: 'olmPails', weight: 5 },
  { name: 'olmMix', weight: 5, layer: false },
  { name: 'olmWhistle', weight: 3 },
];
const FINALE = 'olmLastShift';

export const PUDDING = {
  name: 'PALE OLM',
  textFile: 'enemies/pudding.txt',
  area: 'diggings',
  // It floats and swims, so it doesn't lunge at the start.
  gait: 'float',
  swims: true,
  sprite: { rows: PUDDING_SPRITE, palette: PUDDING_PALETTE },
  anim: PUDDING_ANIM,
  // Beaten, the glass lies in pieces on the pool, and the star goes dull.
  beatenSprite: { rows: PUDDING_BEATEN_SPRITE, palette: PUDDING_PALETTE },
  feel: { hit: 'shell', idle: 'drip', color: '#bfeee8', defeat: 'splash', at: [0.3, 0.5] },
  // At the right of the box (64x50, drawn 2x, at 190,48), above the pool, tail in the stone.
  battlePos: { x: 190, y: 48 },
  backdrop: 'glass_pool',
  still: true,
  boss: true,
  // It rises up out of the rock it was swimming in.
  entrance: 'rise',
  // "Seven Mugs" (puddingBattleTheme.js): a glass-harmonica waltz on the
  // miners' end-of-shift whistle. Each phase cuts to its own part of it
  // (`musicFrom`), and the last gauntlet to the shatter.
  music: 'puddingBattle',

  // 1.5x King Peptup's 16,800: the hardest fight of the chapter by a long way.
  // (draft) 26 November 2026: 25200 was over in 19 rounds for a whole bot fight at LV 35
  // (tools/battleSim.html?bot=pudding), fewer than King Peptup's 23 and half of Quire's 38 a
  // chapter earlier. 40000: about 30 rounds with a spell every turn, nearer 38 with plain
  // FIGHTs (star guardians: 35-40 rounds). Its hits and its games are as they were.
  // (draft) 26 November 2026, later: 48000, for the full 35 rounds.
  maxHp: 48000,
  damage: 64,
  difficulty: { density: 1, speed: 1 },
  // (Its games each run a whole turn, 10 seconds or a little more.)
  turnSeconds: 10,
  // (No second wind: chaos already plays two games at once, and a third couldn't be read.)
  secondWind: null,
  lowHp: 0.62,

  introCard: { title: 'THE PALE OLM', subtitle: 'Back After Lunch' },
  phases: [
    {
      id: 'olm',
      stage: 'olm',
      until: { below: 0.62, turns: 16, now: true },
      floor: 0.58,
      lowHp: 0.7,
      patterns: OLM_ATTACKS,
      damage: 60,
      difficulty: { density: 1, speed: 1 },
    },
    {
      id: 'wake',
      stage: 'olm',
      sprite: { rows: PUDDING_WAKE_SPRITE, palette: PUDDING_PALETTE },
      anim: PUDDING_WAKE_ANIM,
      patterns: WAKE_ATTACKS,
      // (draft, 23 November 2026) TALK in this phase: the tea break's, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Offer the half pasty', calm: 20, once: true },
        { name: 'Tap the tin dish', calm: 15, once: true },
        { name: 'Whistle the end of shift', calm: 20, once: true },
        { name: 'Blow the shift whistle', calm: 25, once: true, gear: 'shift_whistle', after: 'Whistle the end of shift' },
        { name: 'Count the mugs', calm: 15, once: true, after: 'Tap the tin dish' },
        { name: 'Pour it a cup of tea', calm: 25, once: true, after: ['Offer the half pasty', 'Tap the tin dish'] },
        { name: 'Say back after lunch', calm: 30, once: true, atCalm: 50 },
        { name: 'Take your boots off', calm: 12, once: true },
        { name: 'Hang up your coat', calm: 10, once: true },
        { name: 'Read the tally board', once: true },
        { name: 'Pick up the hat', calm: -10, once: true },
        { name: 'Look at the seven eyes', once: true },
        { name: 'Read a name off a mug', calm: 14, once: true },
        { name: 'Shut your eyes', calm: 10, once: true },
        { name: 'Knock on the seam', calm: -12, once: true },
      ],
      until: { below: 0.3, now: true },
      floor: 0.26,
      damage: 64,
      difficulty: { density: 1, speed: 1 },
      introSfx: 'crumble',
      flash: true,
      burst: '#9fe8ff',
      lowHp: 0.4,
      music: 'puddingBattle',
      musicFrom: 'wake', // the waltz tightens into 6/8
      beat: [{ say: 'phase: wake' }, { who: 'vesper', say: 'phase: wake vesper' }, { who: 'foe', say: 'phase: wake foe' }],
    },
    {
      id: 'chaos',
      stage: 'olm',
      sprite: { rows: PUDDING_CHAOS_SPRITE, palette: PUDDING_PALETTE },
      anim: PUDDING_CHAOS_ANIM,
      patterns: CHAOS_ATTACKS,
      // (draft, 23 November 2026) TALK in this phase: the tea break's, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Offer the half pasty', calm: 20, once: true },
        { name: 'Tap the tin dish', calm: 15, once: true },
        { name: 'Whistle the end of shift', calm: 20, once: true },
        { name: 'Blow the shift whistle', calm: 25, once: true, gear: 'shift_whistle', after: 'Whistle the end of shift' },
        { name: 'Count the mugs', calm: 15, once: true, after: 'Tap the tin dish' },
        { name: 'Pour it a cup of tea', calm: 25, once: true, after: ['Offer the half pasty', 'Tap the tin dish'] },
        { name: 'Say back after lunch', calm: 30, once: true, atCalm: 50 },
        { name: 'Take your boots off', calm: 12, once: true },
        { name: 'Hang up your coat', calm: 10, once: true },
        { name: 'Read the tally board', once: true },
        { name: 'Pick up the hat', calm: -10, once: true },
        { name: 'Look at the star', once: true },
        { name: 'Sit on the cart', calm: 16, once: true },
        { name: 'Hold a lamp steady', calm: 14, once: true },
        { name: 'Cover the star', calm: -15, once: true },
      ],
      damage: 66,
      difficulty: { density: 1, speed: 1 },
      introSfx: 'crumble',
      flash: true,
      burst: '#ffffff',
      lowHp: 0.2,
      music: 'puddingBattle',
      musicFrom: 'chaos', // the bars and the key stop holding still
      // Its name scrambles, and settles, and scrambles.
      anagram: ['PALE OLM', 'PLAE OML', 'ELAP MOL', 'OLM PALE', 'LAPE LOM', 'MOL ELAP', 'PALE OLM'],
      nameSwap: 0.3,
      nameJitter: true,
      // One last stand, once, when it is nearly done: its whole last day, in four parts (the last
      // shift; the last cart, which you ride; after lunch; the star coming up, and it pours itself
      // out), most of it on the whole stage, the box torn open (olmLastShift, pudding.js).
      // (22 November 2026, draft: the music cuts straight into the chaos, its loudest part, and
      // the chaos runs 38 seconds, so its shatter lands as the olm pours itself out at the end.)
      // (22 November 2026, draft: 0.15 and 0.1 when it was one act; a little higher now the
      // last stand is about 45 seconds, so it comes before the fight is all but over.)
      // (Draft, 23 Nov 2026: the finale now runs the music itself, a breath of silence for its
      // stinger and then the chaos, so no `music` here: from the taunt, it came in early.)
      finale: { below: 0.18, hold: 0.12, pattern: FINALE, difficulty: { density: 1, speed: 1 } },
      beat: [{ say: 'phase: chaos' }, { anagram: true }, { who: 'vesper', say: 'phase: chaos vesper' }, { who: 'foe', say: 'phase: chaos foe' }],
    },
  ],

  // Every attack it has, across all three phases (the battle checks there are enough).
  patterns: [...OLM_ATTACKS, ...WAKE_ATTACKS, ...CHAOS_ATTACKS, { name: FINALE, weight: 0 }],

  // TALK: the way to spare it, and it takes the whole tea break. Each thing
  // once, in an order that makes sense (the dish before the tea, the
  // end of the shift last).
  talk: [
    { name: 'Inspect' },
    { name: 'Offer the half pasty', calm: 20, once: true },
    { name: 'Tap the tin dish', calm: 15, once: true },
    { name: 'Whistle the end of shift', calm: 20, once: true },
    // Only with the whole whistle (the quest from Seam Nine's roster): the real thing, not a hummed copy.
    { name: 'Blow the shift whistle', calm: 25, once: true, gear: 'shift_whistle', after: 'Whistle the end of shift' },
    { name: 'Count the mugs', calm: 15, once: true, after: 'Tap the tin dish' },
    { name: 'Pour it a cup of tea', calm: 25, once: true, after: ['Offer the half pasty', 'Tap the tin dish'] },
    { name: 'Say back after lunch', calm: 30, once: true, atCalm: 50 },
    // (draft, 23 November 2026) Always there: a few more of the miners' habits.
    { name: 'Take your boots off', calm: 12, once: true },
    { name: 'Hang up your coat', calm: 10, once: true },
    { name: 'Read the tally board', once: true },
    { name: 'Pick up the hat', calm: -10, once: true },
  ],
  lullCalm: 12,

  // Chapter 4's biggest purse of experience by far (King Peptup's whole show is 8,390).
  rewards: { exp: 12000, coins: 60 },
};
