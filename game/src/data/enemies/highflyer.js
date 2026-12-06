import {
  HIGHFLYER_PALETTE, HIGHFLYER_SPRITE, HIGHFLYER_ANIM,
  HIGHFLYER_WIND_SPRITE, HIGHFLYER_WIND_ANIM,
  HIGHFLYER_PANIC_SPRITE, HIGHFLYER_PANIC_ANIM, HIGHFLYER_DEATH_LAST,
} from '../art/highflyer.js';

// HIGHFLYER, THE KITE THAT NEVER CAME DOWN: the secret star guardian of chapter 6, at the top of the glass
// spire over the glass hollow (gh_spire_lip, the star detour). (draft, 23 November 2026)
// A child's kite, patched linen with a face painted on it by a little girl, Linnet. A hundred years ago the
// star came down out of the sky right through it and stuck fast where its sticks cross; the same afternoon
// the fire came over the fields, and Linnet ran, shouting up to it: "Stay up there! I'll come back for you!"
// On the shard it wished: let me stay up till she comes back. The star granted it to the letter, and the
// glass the star made below keeps a hot wind going up for it to ride. A giddy, cheeky show-off, loyal to the
// bone, terrified of the ground (the last time it saw the ground, the ground was on fire), and very lonely.
// Not mad, not possessed: a wish. Sparing it lets the wish go (it comes down, and home to Midge, Linnet's
// great-granddaughter); beating it breaks it. Every line is in text/enemies/highflyer.txt (draft).
//
// Started by a cutscene step (the lip's `highflyer_meets`):
//   { do: 'battle', enemy: 'highflyer', who: 'kite', spared: 'highflyer_spared', defeated: 'highflyer_beaten' }
// It can be beaten, and it can be talked down (a strange TALK, as with Jevil: it wants watching, and the way
// down is to watch, to say her name, to show it its bows, to hold the string, and to bring it down).
//
// Three `phases` (see bossPhase in src/battle/battleScene.js), each its own look (src/battle/kiteStage.js)
// and its own TRICKS (src/battle/attacks/highflyer.js); each trick has one rule, and the rule is the dodge:
//   1. LOOK AT ME (to 70%): tail whip, loop the loop, swoop, lost property.
//   2. THE HIGH WIND (to 40%): crosswind, knots, starlight on the sticks, the picture, lost property.
//   3. DON'T TAKE ME DOWN (to the end): two tricks at once (hfPanic), the picture in smoke (hfSmoke).
//   And once, under 12% (held over 6% till it has played): HIGHER THAN EVER (hfHigher,
//   attacks/highflyerFinale.js), the ultimate, over the whole screen, your shadow on the end of its string.
// Each phase has a `floor` so a big hit can't skip the next.
//
// Strength: above the Cinderwyrm (chapter 6's main boss, 150,000 HP, hits 148 / 156 / 164), the guardian
// rule: 240,000 HP (400,000 24 Nov-3 Dec, 165,000 before) with the guardians' hide (FIGHTs do 75%, spells 90%), hits 240 / 250 / 260 (raised 24 Nov
// 2026, with a second trick layered on every turn), the finale
// 320. Aimed at about 0.8 / 1.2 / 1.45 hits a turn by phase for a careful dodger (to be measured with
// tools/dodgeCheck.html and cheeseCheck).

const FINALE = 'hfHigher';
const LOOK_ATTACKS = [
  { name: 'hfTail', weight: 3 },
  { name: 'hfLoop', weight: 3 },
  { name: 'hfSwoop', weight: 3 },
  { name: 'hfLost', weight: 2 },
];
const WIND_ATTACKS = [
  { name: 'hfCrosswind', weight: 3 },
  { name: 'hfKnots', weight: 3 },
  { name: 'hfStarlight', weight: 3 },
  { name: 'hfPicture', weight: 2 },
  { name: 'hfLoop', weight: 2 }, // 3 Dec 2026: the loops come back in the wind
  { name: 'hfLost', weight: 2 },
];
const PANIC_ATTACKS = [
  { name: 'hfPanic', weight: 6, layer: false },
  { name: 'hfSmoke', weight: 1 },
  { name: 'hfStarlight', weight: 2 },
  { name: 'hfKnots', weight: 2 },
];

// (2 Dec 2026, Patrick: boss MERCY comes slowly: 3-5 a TALK, the big payoff 8 at most. '10 is still a lot.' A 10 takes the whole party's turns: `needs`.)
// TALK, for every phase: it wants watching, and it wants Linnet. "Tug the string" and "Look away"
// backfire (a negative `calm` costs MERCY). "Bring it down" comes only once it trusts you (MERCY 70).
const TALK = [
  { name: 'Inspect' },
  { name: 'Watch', calm: 3 },
  { name: 'Clap', calm: 4, once: true },
  { name: 'Ask whose it is', calm: 3, once: true },
  { name: 'Say her name', calm: 6, once: true, after: 'Ask whose it is' },
  { name: 'Show a bow', calm: 10, once: true, gear: 'kite_bow_ribbon', needs: ['vesper', 'bramble'] }, // the whole party: takes Ves's and Bramble's turns
  { name: 'Look at the patches', calm: 3, once: true },
  { name: 'Look at the star', once: true },
  { name: 'Hold the string', calm: 5, once: true, atCalm: 50 },
  { name: 'Bring it down', calm: 10, once: true, atCalm: 70, after: 'Hold the string', needs: ['vesper', 'bramble'] }, // the whole party
  { name: 'Tug the string', calm: -12, once: true },
  { name: 'Look away', calm: -10, once: true },
];

export const HIGHFLYER = {
  name: 'HIGHFLYER',
  textFile: 'enemies/highflyer.txt',
  gait: 'float',
  area: 'ashroad',
  sprite: { rows: HIGHFLYER_SPRITE, palette: HIGHFLYER_PALETTE },
  anim: HIGHFLYER_ANIM,
  // How it feels to fight (src/battle/foeFeel.js): scraps of linen off it when it's hit, star-light off it.
  feel: { hit: 'ghost', idle: 'wisps', at: [0.47, 0.3] },
  // Beaten or spared it doesn't vanish: a kite, still, its star out.
  beatenSprite: { rows: HIGHFLYER_DEATH_LAST, palette: HIGHFLYER_PALETTE },
  boss: true,
  gentle: true,
  // "I'm Winning" (src/data/music/kiteBattleTheme.js): each phase cuts to its own section: the wind to
  // 'highwind', the panic to 'dontletgo'; the finale slams into 'higher'.
  music: 'kiteBattle',
  // The sky over the ash, from the top of the glass spire (src/battle/kiteBackdrop.js).
  backdrop: 'kite_sky',
  battlePos: { x: 196, y: 4 },
  // 23 November 2026 (draft): above the Cinderwyrm's 150,000, with the guardians' hide.
  // 3 Dec 2026 (Patrick: 'so much health it isn't fun anymore'): was 400000 (47 rounds for the fight bot, 11 min
  // of dodging, against the Cinderwyrm's 31). Now about 24 rounds. (24 Nov 2026: 165000 -> 400000.)
  maxHp: 240000, // 3 Dec 2026 (Patrick, after the cut to 200000: 'increase health'). Still under the Cinderwyrm's 260000.
  guard: { fight: 0.75, spell: 0.9 },
  // 24 Nov 2026 (Patrick: 'a cake walk, Taper is harder'): hits a third of an LV 70-80 hero's HP.
  damage: 200, // 3 Dec 2026 (Patrick: harder than the Cinderwyrm, 198/206/214): was 190. 2 Dec 2026 (Patrick: 'very quick and does 110 damage, not ok'): was 240.
  difficulty: { density: 1.55, speed: 1.3 }, // 3 Dec 2026: was { density: 0.85, speed: 0.8 }. Over 1 = quicker tricks, shorter warnings (harder than the Cinderwyrm, Patrick).
  grazeSp: 0.3,
  encore: null,
  turnSeconds: 11.5,
  entrance: 'whirl',
  introCard: { title: 'HIGHFLYER', subtitle: 'The Kite That Never Came Down' },
  lowHp: 0.3,

  phases: [
    {
      id: 'look',
      stage: 'kite',
      hitCalm: -2,
      until: { below: 0.7 },
      floor: 0.65,
      // (3 Dec 2026, Patrick: 'they fill up the entire box and are unavoidable'): no second trick layered
      // on top in any phase any more (it was on every turn since 24 Nov). Its tricks were redone to match.
      secondWind: null,
      talk: TALK,
      patterns: LOOK_ATTACKS,
      gameOver: 'game_over: look',
    },
    {
      id: 'wind',
      stage: 'kite',
      hitCalm: -2,
      sprite: { rows: HIGHFLYER_WIND_SPRITE, palette: HIGHFLYER_PALETTE },
      anim: HIGHFLYER_WIND_ANIM,
      introSfx: 'whoosh',
      flash: true,
      burst: '#bff4ff',
      music: 'kiteBattle',
      musicFrom: 'highwind',
      patterns: WIND_ATTACKS,
      damage: 210, // 3 Dec 2026: was 200. 2 Dec 2026: was 250.
      secondWind: null,
      difficulty: { density: 1.6, speed: 1.35 },
      until: { below: 0.4 },
      floor: 0.35,
      talk: TALK,
      gameOver: 'game_over: wind',
      beat: [{ say: 'phase: wind' }, { who: 'foe', say: 'phase: wind foe' }, { who: 'bramble', say: 'phase: wind bramble' }],
    },
    {
      id: 'panic',
      stage: 'kite',
      hitCalm: -2,
      sprite: { rows: HIGHFLYER_PANIC_SPRITE, palette: HIGHFLYER_PALETTE },
      anim: HIGHFLYER_PANIC_ANIM,
      introSfx: 'flare',
      flash: true,
      burst: '#ff8a2a',
      music: 'kiteBattle',
      musicFrom: 'dontletgo',
      patterns: PANIC_ATTACKS,
      damage: 220, // 3 Dec 2026: was 210. 2 Dec 2026: was 260.
      difficulty: { density: 1.75, speed: 1.45 },
      secondWind: null, // (its own hfPanic is already two tricks)
      lowHp: 0.12,
      talk: TALK,
      // Low on HP, once: HIGHER THAN EVER (hfHigher, highflyerFinale.js), about fifty seconds over the
      // whole screen. (The finale runs the music itself.)
      finale: { below: 0.12, hold: 0.06, pattern: FINALE, difficulty: { density: 0.85, speed: 0.8 } },
      gameOver: 'game_over: panic',
      beat: [{ say: 'phase: panic' }, { who: 'foe', say: 'phase: panic foe' }, { who: 'vesper', say: 'phase: panic vesper' }],
    },
  ],

  // Every attack it has, across all three (the battle checks there are enough).
  patterns: [
    { name: 'hfTail', weight: 3 },
    { name: 'hfLoop', weight: 3 },
    { name: 'hfSwoop', weight: 3 },
    { name: 'hfLost', weight: 3 },
    { name: 'hfCrosswind', weight: 3 },
    { name: 'hfKnots', weight: 3 },
    { name: 'hfStarlight', weight: 3 },
    { name: 'hfPicture', weight: 3 },
    { name: 'hfPanic', weight: 3 },
    { name: 'hfSmoke', weight: 3 },
    // (The finale at weight 0: it is only ever played as the finale.)
    { name: FINALE, weight: 0 },
  ],

  talk: TALK,
  lullCalm: 8,

  // The chapter's secret: over the Cinderwyrm's 42,000 EXP (draft; check against the chapter 6 curve). A
  // little gold (the gold rule). Its rewards (Linnet's Ribbon, the Kite-Stick Notch Charm, the Kite Star
  // Shard) come from the scene after, beaten or spared.
  rewards: { exp: 70000, coins: 400 },
  drops: [],
};
