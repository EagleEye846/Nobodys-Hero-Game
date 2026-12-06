import { TALLY_PALETTE, TALLY_SPRITE, TALLY_FEES_SPRITE, TALLY_CHAOS_SPRITE, TALLY_ANIM, TALLY_FEES_ANIM, TALLY_CHAOS_ANIM } from '../art/tally.js';

// QUIRE, the Welcome Register: Chapter 3's secret superboss, the star-touched
// guardian of the Fallen Star's shard. In the old city, the clerks kept one great
// ledger of everyone who had promised to be present on the day the Hero came,
// and counted it every night. When the star went over the Old Street low enough
// to chip its steps, a splinter of it went into the binding, and the book made
// one wish on it: that the count would come out right. The star granted it to
// the letter. Now it counts, by itself, and it will not stop, and it will add
// you to make the figures fit. Everyone on its list is present. Everyone but
// the Hero. It isn't mad or possessed: it is stuck inside a wish that came true
// the wrong way. Sparing it lets the wish go; beating it breaks it.
//
// Every attack is one of its CLERK'S GAMES, with one rule you learn, and the rule is the dodge
// (src/battle/attacks/tally.js):
//   1. ROLL CALL (to 66%): roll call, the count, spot the error.
//   2. LATE FEES (to 33%): late fees, sign here, page turn.
//   3. THE MARGINS: the margins, alphabetical, and two of the games at once.
//      Nearly done (12%), once: THE FINAL TALLY, its finale (qFinalTally): its last stand, the
//      count, the turning pages, the register read out, the last count. (draft, 22 November 2026)
// The first time each game comes up, the panel says its rule (`deck_hint: <attack>` in its
// text, said by tallyStage.js). It can be spared, by a strange TALK: let it count you. (The
// hero never speaks: it's all what you do. It's all drafts, in text/enemies/tally.txt.)
//
// 21 November 2026 (draft; the star guardians should be the most unique fights): its
// old attacks (tally strokes, ink, pages, stamps, quill, abacus, bookcase...) were a lot of
// things at once; all rebuilt as clerk's games, backed up in notes/attack-backup-2026-11-21/.
// Its `density` was 1.85-1.97 and `speed` 1.28-1.34, which made it a matter of spam; both are 1
// now, and how hard a turn is lives in the games themselves. `density` only matters when it's
// calmed (MERCY makes its warnings longer). No second wind: a second game layered on in the last
// quarter couldn't be read (the margins' two-at-once is the most it does).
//
// Strength: the gentlest of the three guardians (Madam Fairweather about 1.2 hits a turn, the
// Pale Olm about 1.1). Measured 26 November 2026 (draft): tools/dodgeCheck.html, 8 trials an attack,
// weighted by the lists below: about 0.75 / 0.72 / 1.03 hits a turn by phase (roll call 0.75,
// the count 0.13-0.38, spot the error 1.38; late fees 1.0, sign here 0.5, page turn 0.75-1.0; the
// margins 1.0, alphabetical 0.5, two at once 1.88). The Final Tally: 2 to 9 hits over its 47
// seconds (the bot can't read the count, so it learns each skipped lane the hard way). cheeseCheck
// passes on every phase (the best lazy way takes 2.25 hits a turn). A whole bot fight at LV 26, the
// hero and Ves on her crutch (tools/battleSim.html?bot=tally&level=26): won in 38 rounds, 27 hits,
// 5 meals eaten; the Hush the same way at LV 27 is 14 rounds and 5 hits.
// Later the same day (draft): the first two phases lifted so the Margins are less of a jump (the
// count quicker and closer from its second five, late fees staying longer, the blotter more often,
// and spot the error back in the late fees list). Three whole bot fights after: about 0.5 / 0.63 /
// 1.04 hits a turn by phase (it was 0.2 / 0.3 / 1.2), 39-41 rounds, 28-33 hits, all won.
//
// Started by the cutscene `tally_wakes` (battle step: spared: 'tally_spared',
// defeated: 'tally_beaten'); both ways out give you the shard.
//
// Its song is "Present and Correct" (src/data/music/tallyBattleTheme.js): each
// phase starts its own section of it (`musicFrom`), and sparing it plays the
// song's coda, 'present' (from tallySpared.js).

// Its attacks live in src/battle/attacks/tally.js.
const ROLL_CALL_ATTACKS = [
  { name: 'qRollCall', weight: 3 },
  { name: 'qCount', weight: 3 },
  { name: 'qError', weight: 3 },
];
const LATE_FEES_ATTACKS = [
  { name: 'qLateFees', weight: 3 },
  { name: 'qSign', weight: 3 },
  { name: 'qPageTurn', weight: 3 },
  { name: 'qCount', weight: 1 },
  // (draft, 26 November 2026) Spot the error comes back here now and then: the phase was the
  // gentlest of the three, and this is the roll call's sharpest game, already learnt.
  { name: 'qError', weight: 2 },
];
const MARGINS_ATTACKS = [
  { name: 'qMargins', weight: 3 },
  { name: 'qAlpha', weight: 3 },
  { name: 'qEveryone', weight: 6, layer: false },
  { name: 'qPageTurn', weight: 2 },
];

export const TALLY_BOSS = {
  name: 'QUIRE',
  textFile: 'enemies/tally.txt',
  area: 'valley',
  sprite: { rows: TALLY_SPRITE, palette: TALLY_PALETTE },
  // Its pages flutter, its star pulses, the quill and the stamp lift before an attack,
  // it flinches, comes apart when beaten, and bows when spared (src/data/art/tally.js).
  anim: TALLY_ANIM,
  // (draft) Beaten or spared it stays where it is, its last frame held, for the scene after (it still has things to say).
  beatenSprite: { rows: TALLY_SPRITE, palette: TALLY_PALETTE },
  feel: { hit: 'feather', color: '#eadfbb', windup: 'stamp', at: [0.2, 0.6], defeat: 'feathers' },
  battlePos: { x: 196, y: 12 },
  boss: true,
  entrance: 'rise',
  // "Present and Correct": the count in fives (src/data/music/tallyBattleTheme.js).
  music: 'tallyBattle',
  backdrop: 'valley',
  // Chapter 3's secret superboss: harder than the Hush (10500 HP, damage 46, then
  // 57 enraged), and it never stops hitting. It can be spared, so the HP is for
  // those who would rather fight. 13 November 2026: star guardians take about
  // 35-40 rounds of good FIGHTs from the party you meet them with (it was 50).
  // (draft) 22 November 2026: 13200 went down far too fast in play; raised to 21000 (twice the
  // Hush, still under the Pale Olm's 48000 a chapter later).
  maxHp: 21000,
  damage: 52,
  difficulty: { density: 1, speed: 1 },
  gentle: true,
  // Its turns run long, one game each (no encore on top: each game lasts the whole turn).
  encore: null,
  turnSeconds: 11,
  introCard: { title: 'QUIRE', subtitle: 'Everyone Present' },

  phases: [
    {
      id: 'roll_call',
      stage: 'tally',
      until: { below: 0.66 },
      floor: 0.5,
      patterns: ROLL_CALL_ATTACKS,
    },
    {
      id: 'late_fees',
      // (draft, 26 November 2026) Its own look for this phase: stern over its spectacles, the stamp
      // held ready, its figures gone to red ink (src/data/art/tally.js).
      sprite: { rows: TALLY_FEES_SPRITE, palette: TALLY_PALETTE },
      anim: TALLY_FEES_ANIM,
      until: { below: 0.33 },
      floor: 0.2,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Check' },
        { name: 'Stand in line', calm: 14 },
        { name: 'Raise a hand', calm: 18 },
        { name: 'Keep very quiet', calm: 14 },
        { name: 'Sign the book', calm: 28 },
        { name: 'Straighten a stroke', calm: 12, once: true },
        { name: 'Hand it a clean page', calm: 14, once: true },
        { name: 'Look for your name', once: true },
        { name: 'Step out of the line', calm: -10, once: true },
        { name: 'Pay a fee', calm: 14, once: true },
        { name: 'Check a sum with it', calm: 16, once: true },
        { name: 'Show an empty pocket', once: true },
        { name: 'Blot the page', calm: -14, once: true },
      ],
      stage: 'tally',
      damage: 58,
      difficulty: { density: 1, speed: 1 },
      patterns: LATE_FEES_ATTACKS,
      flash: true,
      burst: '#eadfbb', // the book snaps open: parchment and star-light fly
      music: 'tallyBattle',
      musicFrom: 'lateFees', // the bars drift as the sums go wrong
      beat: [{ say: 'phase: late_fees' }, { who: 'vesper', say: 'phase: late_fees vesper' }, { who: 'foe', say: 'phase: late_fees foe' }],
    },
    {
      id: 'margins',
      sprite: { rows: TALLY_CHAOS_SPRITE, palette: TALLY_PALETTE },
      anim: TALLY_CHAOS_ANIM,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Check' },
        { name: 'Stand in line', calm: 14 },
        { name: 'Raise a hand', calm: 18 },
        { name: 'Keep very quiet', calm: 14 },
        { name: 'Sign the book', calm: 28 },
        { name: 'Straighten a stroke', calm: 12, once: true },
        { name: 'Hand it a clean page', calm: 14, once: true },
        { name: 'Look for your name', once: true },
        { name: 'Step out of the line', calm: -10, once: true },
        { name: 'Read a margin note', once: true },
        { name: 'Rule a line under the list', calm: 20, once: true, after: 'Sign the book' },
        { name: 'Hold up five fingers', calm: 12, once: true },
        { name: 'Tear out a page', calm: -18, once: true },
      ],
      flash: true,
      burst: '#e04a5a', // the red ink breaks out of the margins
      stage: 'tally',
      damage: 64,
      difficulty: { density: 1, speed: 1 },
      patterns: MARGINS_ATTACKS,
      music: 'tallyBattle',
      musicFrom: 'margins', // the count at two speeds at once
      // Nearly done, once: THE FINAL TALLY (qFinalTally in src/battle/attacks/tally.js), its last
      // stand: the box torn open into its ledger, the count, the turning pages, the whole register
      // read out, and the last count, where the fifth is you. It can't be brought below `hold` till
      // it has played. The song slams back into the Margins, the count at full tilt, whose gong
      // lands about with its last stroke. (draft, 22 November 2026)
      // (Draft, 23 Nov 2026: the finale now runs the music itself, a breath of silence for its
      // stinger and then the Margins, so no `music` here: from the taunt, it came in early.)
      finale: { below: 0.12, hold: 0.08, pattern: 'qFinalTally', difficulty: { density: 1, speed: 1 } },
      beat: [{ say: 'phase: margins' }, { who: 'vesper', say: 'phase: margins vesper' }, { who: 'foe', say: 'phase: margins foe' }],
    },
  ],

  // Every attack it has, across its phases (the battle checks there are enough).
  patterns: [
    { name: 'qRollCall', weight: 3 },
    { name: 'qCount', weight: 3 },
    { name: 'qError', weight: 3 },
    { name: 'qLateFees', weight: 3 },
    { name: 'qSign', weight: 3 },
    { name: 'qPageTurn', weight: 3 },
    { name: 'qMargins', weight: 3 },
    { name: 'qAlpha', weight: 3 },
    { name: 'qEveryone', weight: 3, layer: false },
    { name: 'qFinalTally', weight: 0, layer: false },
  ],

  // TALK options. Nothing here says a word (the hero never does): it's all what
  // you do. It wants a head count: stand up and be counted. Signing the book is
  // the big one (and, it turns out, the right one).
  talk: [
    { name: 'Check' },
    { name: 'Stand in line', calm: 14 },
    { name: 'Raise a hand', calm: 18 },
    { name: 'Keep very quiet', calm: 14 },
    { name: 'Sign the book', calm: 28 },
    // (draft, 23 November 2026) More TALK options, for every phase: tidy ones
    // that help it, and ones that backfire (a negative `calm` costs MERCY).
    { name: 'Straighten a stroke', calm: 12, once: true },
    { name: 'Hand it a clean page', calm: 14, once: true },
    { name: 'Look for your name', once: true },
    { name: 'Step out of the line', calm: -10, once: true },
  ],

  // The Hush gave 3470; this is more than a level's worth on top of it.
  rewards: { exp: 5400, coins: 480 },

  // Spared or beaten: a vial of the ink it ran on, still shining.
  drops: [{ item: 'star_ink', chance: 1 }],
};
