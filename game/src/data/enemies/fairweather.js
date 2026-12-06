import {
  FAIRWEATHER_PALETTE, FAIRWEATHER_SPRITE, FAIRWEATHER_ANIM,
  FAIRWEATHER_SHOWER_SPRITE, FAIRWEATHER_SHOWER_ANIM,
  FAIRWEATHER_CAROUSEL_SPRITE, FAIRWEATHER_CAROUSEL_ANIM,
  FAIRWEATHER_CHAOS_SPRITE, FAIRWEATHER_CHAOS_ANIM, FAIRWEATHER_DEATH_LAST,
} from '../art/fairweather.js';

// MADAM FAIRWEATHER, THE FIGUREHEAD: the secret superboss of Chapter 5, at the end of the ghost
// ship's deep part (the figurehead's perch, past the orlop, the sail locker and the flooded bow).
// The carved wooden woman on the brig Fair Return's prow. A piece of the Fallen Star came down
// on the ship a hundred years ago and landed in her hair, and it woke her: it sits in her
// STAR-TIARA (22 November 2026, draft; it used to be lodged in her breast). On the ship's last good
// night she made one wish on it: that the night would never end. The star granted it to the letter,
// so it is a party nobody can leave, and she can't stop laughing: a laughing, spinning, beautiful
// creature, glad to see anyone at all, stuck inside a wish (not mad, not possessed). Sparing her lets
// the wish go; beating her breaks it. Possibly the real reason the ship never made port. Every line she has is in text/enemies/fairweather.txt (draft). The hero never speaks.
//
// Started by a cutscene step (the perch's `figurehead_wakes`):
//   { do: 'battle', enemy: 'fairweather', who: 'figurehead', noRun: true, spared: 'figurehead_spared', defeated: 'figurehead_beaten' }
// She can be beaten, and she can be talked down (a strange TALK, as with Jevil: she is playing, and
// the way out is to play, and then to say goodbye); either ends it and the matching scene plays.
//
// Four `phases` (see bossPhase in src/battle/battleScene.js), each at a quarter of her HP, each its
// own look in the box (src/battle/fairweatherStage.js), and each its own PARTY GAMES:
//   1. THE LAUGH (to 75%): heads or tails, blind man's buff, pass the parcel.
//   2. STAR SHOWER (to 50%): catch a falling star, hide and seek, find the lady.
//   3. THE CAROUSEL (to 25%): musical chairs, the conga, ring-a-roses.
//   4. CHAOS: midnight (the clock she keeps winding back), and two of the games at once.
// Each game has one rule you learn, and the rule is the dodge (src/battle/attacks/fairweather.js).
// Each phase has a `floor` so a big hit can't skip the next (no `atLeast` turn minimum since 23 Nov 2026).
//
// 17 November 2026 (Patrick: her attacks were spam, undodgeable and not unique): every attack
// rebuilt as a party game, and her two rules for the box (the listing deck and the waltz) dropped.
// fairweatherDeck.js stays, for her song's BEAT: the games still land on the beat.
// Her `speed` was 2.0-2.15, which made it all too quick to read; it's back near 1, and how hard a
// turn is lives in the games themselves now. `density` only matters when she's calmed (MERCY makes
// her warnings longer).
//
// Strength: harder than Corrie, the hardest of the three guardians, but fair (the ladder: Quire
// 0.99 hits a turn, the Pale Olm 1.14). Hers, measured with tools/dodgeCheck.html (8 trials an
// attack, 3 runs, at her jig's BEAT of 5/12; the bot's numbers swing a lot from run to run, a
// 16-trial run of the conga alone went 0.3 to 1.6): the 17 November pass read about 1.04 / 1.03 /
// 1.43 / 1.25 by phase, with the carousel above chaos, which was the wrong way round.
// 21 November 2026 (draft) fix, weighted by the lists below: about 0.65 / 0.75 / 1.25 / 1.3 hits a turn
// by phase (the first two read lower than the old numbers in the same bot; they were not touched).
// By game now: coin 0.4-0.9, buff 0.9, parcel 0.65, catch 0.25, seek 0.6-1.0, shell 0.1 with the
// longer pour (the bot stands under the star easily now; the shuffle is the real test, so chaos
// plays it only rarely), chairs 1.1-1.5, conga 0.8-1.9 (was 1.25-2.0), roses 1.0, midnight 0.5-1.0,
// chaos 1.0-2.0 (1.5 on average). To get chaos on top: its list leans on the two-games-at-once
// attack (weight 10 of 13) and the mix list gained two tougher pairs (chairs+buff, conga+parcel).
// The carousel eased by the conga fix: its leader turns gently and stays off the walls, so the
// line stays a line. cheeseCheck passes on every phase (best lazy way takes 2.5+ hits a turn).

// 22 November 2026 (draft): tougher than Corrie, the chapter's main boss (76,000 HP, no hide):
// 92,000 HP with her hide kept (FIGHTs 75%, spells 90%), and each phase hits 4 harder. And her
// ULTIMATE, THE LAST DANCE (fwLastDance, src/battle/attacks/fairweatherFinale.js): once, in
// chaos, under 12% of her HP (`finale`; she can't be taken under 6% till it has played).

// Her attacks live in src/battle/attacks/fairweather.js.
const FINALE = 'fwLastDance';
const LAUGH_ATTACKS = [
  { name: 'fwCoin', weight: 3 },
  { name: 'fwBuff', weight: 3 },
  { name: 'fwParcel', weight: 3 },
];
const SHOWER_ATTACKS = [
  { name: 'fwCatch', weight: 2 },
  { name: 'fwSeek', weight: 3 },
  { name: 'fwShell', weight: 3 },
  { name: 'fwCoin', weight: 1 },
];
const CAROUSEL_ATTACKS = [
  { name: 'fwChairs', weight: 3 },
  { name: 'fwConga', weight: 3 },
  { name: 'fwRoses', weight: 3 },
  { name: 'fwSeek', weight: 1 },
];
const CHAOS_ATTACKS = [
  { name: 'fwMidnight', weight: 1 },
  { name: 'fwChaos', weight: 10, layer: false },
  { name: 'fwRoses', weight: 1 },
  { name: 'fwShell', weight: 1 },
];

export const FAIRWEATHER = {
  name: 'MADAM FAIRWEATHER',
  textFile: 'enemies/fairweather.txt',
  gait: 'float',
  area: 'ghostship',
  sprite: { rows: FAIRWEATHER_SPRITE, palette: FAIRWEATHER_PALETTE },
  anim: FAIRWEATHER_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): splinters off her when she's hit, star-light
  // drifting off her all the while.
  feel: { hit: 'ghost', idle: 'wisps', at: [0.5, 0.45] },
  // Beaten or spared she doesn't vanish: a figurehead again, eyes shut, the star out.
  beatenSprite: { rows: FAIRWEATHER_DEATH_LAST, palette: FAIRWEATHER_PALETTE },
  boss: true,
  gentle: true,
  // "The Night Is Young" (a slip jig, src/data/music/figureheadBattleTheme.js); each phase cuts to its own section:
  // shower to 'spin' (the star's own section), carousel to 'masquerade' (the masked dance), chaos to 'chaos'.
  music: 'figureheadBattle',
  // The bowsprit's end: open sea, a sky of stars, the gilt rail (coastBackdrops.js).
  backdrop: 'ghostship_perch',
  battlePos: { x: 192, y: 2 },
  // 13 November 2026: star guardians take about 35-40 rounds of good FIGHTs
  // from the party you meet them with (85,000 was about 52).
  // 17 November 2026 (Patrick: buff her): 75,000 HP and a hard hide (`guard`): FIGHTs do 75%, spells 90%.
  // Together about 1.6x as long as the 62,000 fight with plain FIGHTs.
  // 22 November 2026 (draft): 92,000 (Corrie, the main boss, has 76,000 and no hide).
  // 23 November 2026: 92,000 -> 140,000, to stay over Corrie (now 120,000).
  maxHp: 140000,
  guard: { fight: 0.75, spell: 0.9 },
  damage: 146,
  difficulty: { density: 1, speed: 1 },
  // Her bullets are thick and gleaming: grazing past her gives a share of the usual SP.
  grazeSp: 0.3,
  // Her turns run long, one long game each (no encore on top: each game lasts the whole turn).
  encore: null,
  turnSeconds: 11.5,
  // She rises out of the fog, laughing.
  entrance: 'whirl',
  introCard: { title: 'MADAM FAIRWEATHER', subtitle: 'The Night That Never Ended' },
  lowHp: 0.3,

  phases: [
    {
      id: 'laugh',
      stage: 'fairweather',
      hitCalm: -2,
      until: { below: 0.75 },
      floor: 0.7,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Laugh along', calm: 10 },
        { name: 'Dance with her', calm: 14, once: true },
        { name: 'Catch a star', calm: 14, once: true },
        { name: 'Hold out a hand', calm: 16, once: true },
        { name: 'Ask her name', calm: 12, once: true },
        { name: 'Name the ship', calm: 22, once: true, after: 'Ask her name' },
        { name: 'Say goodbye', calm: 30, once: true, atCalm: 70 },
        { name: 'Curtsey', calm: 12, once: true },
        { name: 'Take a party hat', calm: 10, once: true },
        { name: 'Look at the tiara', once: true },
        { name: 'Yawn', calm: -10, once: true },
        { name: 'Check the time', calm: -10, once: true },
        { name: 'Bow to the guest of honour', calm: 12, once: true },
      ],

      patterns: LAUGH_ATTACKS,
      gameOver: 'game_over: laugh',
    },
    {
      id: 'shower',
      stage: 'fairweather',
      hitCalm: -2,
      sprite: { rows: FAIRWEATHER_SHOWER_SPRITE, palette: FAIRWEATHER_PALETTE },
      anim: FAIRWEATHER_SHOWER_ANIM,
      introSfx: 'shimmer',
      flash: true,
      burst: '#ff9ae0',
      music: 'figureheadBattle',
      musicFrom: 'spin',
      patterns: SHOWER_ATTACKS,
      damage: 150,
      difficulty: { density: 1, speed: 1 },
      until: { below: 0.5 },
      floor: 0.45,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Laugh along', calm: 10 },
        { name: 'Dance with her', calm: 14, once: true },
        { name: 'Catch a star', calm: 14, once: true },
        { name: 'Hold out a hand', calm: 16, once: true },
        { name: 'Ask her name', calm: 12, once: true },
        { name: 'Name the ship', calm: 22, once: true, after: 'Ask her name' },
        { name: 'Say goodbye', calm: 30, once: true, atCalm: 70 },
        { name: 'Curtsey', calm: 12, once: true },
        { name: 'Take a party hat', calm: 10, once: true },
        { name: 'Look at the tiara', once: true },
        { name: 'Yawn', calm: -10, once: true },
        { name: 'Wish on a star', calm: 14, once: true },
        { name: 'Pocket a star', once: true },
        { name: 'Grab at the tiara', calm: -16, once: true },
        { name: 'Check the time', calm: -10, once: true },
      ],

      gameOver: 'game_over: shower',
      // She curtsies (a hostess's manners), and the next games start.
      beat: [{ say: 'phase: shower' }, { who: 'foe', say: 'phase: shower foe' }, { cue: 'curtsy' }, { who: 'foe', say: 'phase: shower curtsy foe' }, { who: 'vesper', say: 'phase: shower vesper' }],
    },
    {
      id: 'carousel',
      stage: 'fairweather',
      hitCalm: -2,
      sprite: { rows: FAIRWEATHER_CAROUSEL_SPRITE, palette: FAIRWEATHER_PALETTE },
      anim: FAIRWEATHER_CAROUSEL_ANIM,
      introSfx: 'boom',
      flash: true,
      burst: '#e8c060',
      music: 'figureheadBattle',
      musicFrom: 'masquerade',
      patterns: CAROUSEL_ATTACKS,
      damage: 154,
      difficulty: { density: 1, speed: 1 },
      until: { below: 0.25 },
      floor: 0.2,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Laugh along', calm: 10 },
        { name: 'Dance with her', calm: 14, once: true },
        { name: 'Catch a star', calm: 14, once: true },
        { name: 'Hold out a hand', calm: 16, once: true },
        { name: 'Ask her name', calm: 12, once: true },
        { name: 'Name the ship', calm: 22, once: true, after: 'Ask her name' },
        { name: 'Say goodbye', calm: 30, once: true, atCalm: 70 },
        { name: 'Curtsey', calm: 12, once: true },
        { name: 'Take a party hat', calm: 10, once: true },
        { name: 'Look at the tiara', once: true },
        { name: 'Yawn', calm: -10, once: true },
        { name: 'Take the empty chair', calm: 12, once: true },
        { name: 'Join the conga', calm: 10, once: true },
        { name: 'Offer her your arm', calm: 12, once: true },
        { name: 'Cover the music box', calm: -14, once: true },
      ],

      gameOver: 'game_over: carousel',
      beat: [{ say: 'phase: carousel' }, { who: 'foe', say: 'phase: carousel foe' }, { who: 'bramble', say: 'phase: carousel bramble' }],
    },
    {
      id: 'chaos',
      stage: 'fairweather',
      hitCalm: -2,
      sprite: { rows: FAIRWEATHER_CHAOS_SPRITE, palette: FAIRWEATHER_PALETTE },
      anim: FAIRWEATHER_CHAOS_ANIM,
      introSfx: 'flare',
      flash: true,
      burst: '#bff4ff',
      music: 'figureheadBattle',
      musicFrom: 'chaos',
      patterns: CHAOS_ATTACKS,
      damage: 158,
      difficulty: { density: 1, speed: 1 },
      // (No second wind: chaos already plays two games at once, and a third couldn't be read.)
      secondWind: null,
      lowHp: 0.12,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Laugh along', calm: 10 },
        { name: 'Dance with her', calm: 14, once: true },
        { name: 'Catch a star', calm: 14, once: true },
        { name: 'Hold out a hand', calm: 16, once: true },
        { name: 'Ask her name', calm: 12, once: true },
        { name: 'Name the ship', calm: 22, once: true, after: 'Ask her name' },
        { name: 'Say goodbye', calm: 30, once: true, atCalm: 70 },
        { name: 'Curtsey', calm: 12, once: true },
        { name: 'Take a party hat', calm: 10, once: true },
        { name: 'Look at the tiara', once: true },
        { name: 'Yawn', calm: -10, once: true },
        { name: 'Look at the clock', once: true },
        { name: 'Sit in the middle', calm: 14, once: true },
        { name: 'Hum the last waltz', calm: 14, once: true },
        { name: 'Stop the clock', calm: -18, once: true },
        { name: 'Hold her hands still', calm: 16, once: true, after: 'Hold out a hand' },
      ],
      // Low on HP, once: THE LAST DANCE (fwLastDance, fairweatherFinale.js), about a minute over the
      // whole stage. She pulls her own arm off at the shoulder peg to conduct with; the music stops
      // for a breath and slams back in at 'chaos'; then the carousel and her arm beating time, the
      // waltz (your SHADOW steps on her beat), the crown thrown like a discus and midnight's twelve
      // bells, and one more song (the whole party in a conga line) ending on the arm slamming down.
      // (The finale runs the music itself, so no `music` here. Draft, 22 November 2026.)
      finale: { below: 0.12, hold: 0.06, pattern: FINALE, difficulty: { density: 1, speed: 1 } },
      gameOver: 'game_over: chaos',
      beat: [{ say: 'phase: chaos' }, { who: 'foe', say: 'phase: chaos foe' }, { who: 'vesper', say: 'phase: chaos vesper' }],
    },
  ],

  // Every attack she has, across all four (the battle checks there are enough).
  patterns: [
    { name: 'fwCoin', weight: 3 },
    { name: 'fwBuff', weight: 3 },
    { name: 'fwParcel', weight: 3 },
    { name: 'fwCatch', weight: 3 },
    { name: 'fwSeek', weight: 3 },
    { name: 'fwShell', weight: 3 },
    { name: 'fwChairs', weight: 3 },
    { name: 'fwConga', weight: 3 },
    { name: 'fwRoses', weight: 3 },
    { name: 'fwMidnight', weight: 3 },
    { name: 'fwChaos', weight: 3 },
    // (The finale at weight 0: it is only ever played as the finale.)
    { name: FINALE, weight: 0 },
  ],

  // TALK: she is playing, so the way to her is to play. None of it is forced, and she is not
  // easy to calm: it takes most of them (MERCY is the sum), and a hit costs a little (`hitCalm`).
  // "Say goodbye" only comes once she is listening (MERCY 70), and it ends it.
  talk: [
    { name: 'Inspect' },
    { name: 'Laugh along', calm: 10 },
    { name: 'Dance with her', calm: 14, once: true },
    { name: 'Catch a star', calm: 14, once: true },
    { name: 'Hold out a hand', calm: 16, once: true },
    { name: 'Ask her name', calm: 12, once: true },
    { name: 'Name the ship', calm: 22, once: true, after: 'Ask her name' },
    { name: 'Say goodbye', calm: 30, once: true, atCalm: 70 },
    // (draft, 23 November 2026) More for every phase; "Yawn" and "Check the time"
    // backfire (a negative `calm` costs MERCY).
    { name: 'Curtsey', calm: 12, once: true },
    { name: 'Take a party hat', calm: 10, once: true },
    { name: 'Look at the tiara', once: true },
    { name: 'Yawn', calm: -10, once: true },
  ],
  lullCalm: 8,

  // The chapter's secret: well over Corrie's EXP (30,000) and gold. A fight that costs more than
  // anything in the game so far, once only.
  rewards: { exp: 40000, coins: 500 },
  drops: [{ item: 'starfall_cordial', chance: 1 }],
};
