// (In a fight it's drawn by its stage, src/battle/wyrmStage.js, from the pictures in
// src/data/art/cinderwyrmBattle.js, too big for the screen in every phase. This small sprite is only
// what the journal and the Studio list it by.)
import { CINDERWYRM_PALETTE, CINDERWYRM_SPRITE } from '../art/cinderwyrm.js';

// THE CINDERWYRM: chapter 6's main boss, the black dragon at its cave mouth at the end of the ember
// lands, and the thing that burned the land a hundred years ago. Why it burned it is never said. Very
// old, very tired and still on fire: burnt black, its ribs burnt open with the fire still going inside
// them, its wings bare bone. It speaks a word or two at a time and never explains; it calls the hero
// "small one" and looks at the light he carries.
// (Rebuilt 5 Dec 2026 in the design chosen that day: notes/stills/dragon-chosen-2026-12-05/. The
// concept: notes/docs/ch6-dragon-draft-2026-11-23.md.)
//
// Started by the cave mouth's scene (ferris_taken, after Ferris):
//   { do: 'battle', enemy: 'cinderwyrm', who: 'wyrm', noRun: true, defeated: 'dragon_beaten' }
// It can't be spared (decided: no mercy), so it only ends beaten.
//
// Four `phases` (see bossPhase in src/battle/battleScene.js), each with its own look (the stage) and
// its own part of its song ("What Burned", cinderwyrmTheme.js):
//   1. WATCHING (`coiled`, to 74%): reared up beside the box, its head hanging over the box's top left
//      corner, its wings still. Cinderbreath, Shed Scales, Smoke Rings, the Tail.
//   2. WINGS OPEN (`risen`, to 50%): it throws its wings up and roars. Wingbeat, Claw Rake, Cinder
//      Fall; Cinderbreath (with a sweep back) and Shed Scales, harder.
//   3. THE OLD FIRE (`old`, to 27%): it splits all over and the fire shows through. The Fire Inside,
//      What Burned; Cinderbreath, Claw Rake and Wingbeat.
//   4. IN ITS WINGS (`mega`): it takes off, and comes down far back with its wings round both sides
//      of the box, its head over the top, the box inside its rib cage. Wingbeat, Shed Skin, From
//      Above, the Grip (src/battle/attacks/cinderwyrmMega.js). Under 10%, once: its ultimate, I AM
//      WHAT BURNED (wyrmMegaFinale), the box torn out wide in its wings.
// Every change of phase is a scene of its own, and a new sky (the stage and the backdrop:
// src/battle/wyrmStage.js, wyrmBackdrop.js): it rears and roars and the sky burns red, an ash storm
// blowing; it comes down on its claws, the ground splits, the sky goes blood-orange and its chest
// flares; it takes off, and the sky goes black.
// Its ultimate ends in THE CLIMB (your shadow HEAVY, a ROPE on SHIFT, up its body to its breastbone),
// and then THE LAST BLOW, which ends the fight: hold Z to wrench its ribs apart, go in, mash Z, Nova.
// Each phase has a `floor`, so a big hit can't skip one.
//
// No mercy at all, like Corrie: no MERCY bar, and any kindness (a TALK with `calm`, Pacify, a friend's
// kind word) is answered by the fire, not by it ([no_mercy] in text/enemies/cinderwyrm.txt).
//
// Strength: the chapter's main boss and its hardest fight. The numbers below were set with the battle
// bot (tools/battleSim.html?bot=cinderwyrm) on 5 Dec 2026: about 30 rounds, a little over one hit a turn.

// How long each phase's change plays before anyone speaks (the stage's scenes: wyrmStage.js).
const CHANGE_SECONDS = 3.2;

// Its attacks live in src/battle/attacks/cinderwyrm.js.
const COILED_ATTACKS = [
  { name: 'wyrmBreath', weight: 3 },
  { name: 'wyrmScales', weight: 3 },
  { name: 'wyrmRings', weight: 3 },
  { name: 'wyrmTail', weight: 3 },
];
const RISEN_ATTACKS = [
  { name: 'wyrmWings', weight: 3 },
  { name: 'wyrmClaws', weight: 3 },
  { name: 'wyrmRoof', weight: 3 },
  { name: 'wyrmBreath', weight: 2 },
  { name: 'wyrmScales', weight: 2 },
];
const OLD_ATTACKS = [
  { name: 'wyrmHeart', weight: 3 },
  { name: 'wyrmBurned', weight: 3 },
  { name: 'wyrmBreath', weight: 2 },
  { name: 'wyrmClaws', weight: 2 },
  { name: 'wyrmWings', weight: 2 },
];
// In its wings: every one comes from where that part of it is.
const MEGA_ATTACKS = [
  { name: 'wyrmMegaWings', weight: 3 },
  { name: 'wyrmMegaShed', weight: 3 },
  { name: 'wyrmMegaBreath', weight: 3 },
  { name: 'wyrmMegaGrip', weight: 3 },
];
// Its ultimate, once, near the very end (the last phase's `finale`).
const FINALE = 'wyrmMegaFinale';

// Kindnesses (`calm`) are answered by the fire (see noMercy): they're here so
// there's something to try. The rest are things you do and look at; the last
// of each phase's (`hurt`) costs you HP.
const TALK = [
  { name: 'Check' },
  { name: 'Lower your light', calm: 10 },
  { name: 'Hold out an empty hand', calm: 10 },
];
const COILED_TALK = [
  { name: 'Look at its eye' },
  { name: 'Look at the scales on the floor' },
  { name: 'Look at its ribs' },
  { name: 'Walk up to its head', hurt: 90 },
];
const RISEN_TALK = [
  { name: 'Look up at its wings' },
  { name: 'Keep low' },
  { name: 'Look back at the cave mouth' },
  { name: 'Stand in front of Bramble' },
  { name: 'Touch a fallen scale', hurt: 60 },
];
const OLD_TALK = [
  { name: 'Look at the cracks' },
  { name: 'Listen to its heart' },
  { name: "Look at Ferris's shield" },
  { name: 'Hold the light up', hurt: 120 },
];

const MEGA_TALK = [
  { name: 'Look up' },
  { name: 'Look at the walls' },
  { name: "Look at Ferris's shield" },
  { name: 'Hold the light up', hurt: 120 },
];

export const CINDERWYRM = {
  name: 'THE CINDERWYRM',
  textFile: 'enemies/cinderwyrm.txt',
  gait: 'stomp',
  // Where it belongs (the Studio lists it under this area; area 5's cave room places it).
  area: 'ashroad',
  sprite: { rows: CINDERWYRM_SPRITE, palette: CINDERWYRM_PALETTE },
  // Flakes of scale when hit; embers going up off it.
  feel: { hit: 'ash', idle: 'embers', color: '#de5a16' },
  // Beaten, it doesn't fade: its stage puts the fire out in its ribs and brings it down.
  // (The stage moves where blows land to its ribs or its head in each phase.)
  battlePos: { x: 152, y: 6 },
  boss: true,
  // "What Burned" (cinderwyrmTheme.js), its own song; each phase cuts to its part.
  music: 'cinderwyrm',
  // The ash outside its cave mouth at dusk (src/battle/wyrmBackdrop.js).
  backdrop: 'wyrm_dusk',
  // 240,000 (5 Dec 2026, with the battle bot: about 30 rounds, the top of the 20-30 a boss should take.
  // It was 260,000; with its attacks made harder the bot took 31-33 rounds over that, and 31-32 over 250,000.)
  // It must stay over Old No. 2 (200,000).
  maxHp: 330000, // 5 Dec 2026: was 240000. The battle bot now lets Ves and Bramble cast their spells, as a player does; at 240000 it fell in 21 rounds.
  damage: 198, // 29 Nov 2026 (over the raised late enemies, up to 187): was 160. Before that: 29 Nov 2026: was 148 (the late ordinary enemies now hit up to 153).
  // (26 November 2026: harder.) Its fire was thinner and slower (1.9-2.1, 1.45-1.6) than the Heath Hart's
  // and the Barrow Tortoise's (2.3-2.55, 1.85-1.97). Now the top of the chapter's ladder on both, each phase
  // above the Tortoise: 2.6, 2.05 / 2.75, 2.12 / 2.9, 2.2. What the density does to each attack (waves
  // closer together, the same warnings) is in src/battle/attacks/cinderwyrm.js; the numbers there (RISEN,
  // OLD) sit between these, so change them together. The old numbers: notes/backup-2026-11-26/job8/cinderwyrm/.
  difficulty: { density: 2.64, speed: 2.12 },
  // Grazing gives a quarter of the usual SP (as Corrie and Fairweather): its fire is thick.
  grazeSp: 0.25,
  // One attack is the whole turn, about 11 s: no encore on top.
  encore: null,
  turnSeconds: 11,
  // Its eye is shut as the dark lifts; it comes open (the stage does it).
  entrance: 'heave',
  introCard: { title: 'THE CINDERWYRM', subtitle: 'What Burned' },
  lowHp: 0.4,

  phases: [
    {
      id: 'coiled',
      // Every phase is drawn by the stage, too big to fit: src/battle/wyrmStage.js.
      stage: 'wyrm',
      until: { below: 0.74 },
      floor: 0.7,
      talk: [...TALK, ...COILED_TALK],
      patterns: COILED_ATTACKS,
      gameOver: 'game_over: coiled',
    },
    {
      id: 'risen',
      stage: 'wyrm',
      // Its wings open into the song's build (C), which drops at D.
      music: 'cinderwyrm',
      musicFrom: 'C',
      patterns: RISEN_ATTACKS,
      damage: 206, // 29 Nov 2026 (over the raised late enemies, up to 187): was 168. Before that: 29 Nov 2026: was 156.
      difficulty: { density: 2.8, speed: 2.2 },
      until: { below: 0.5 },
      floor: 0.46,
      talk: [...TALK, ...RISEN_TALK],
      gameOver: 'game_over: risen',
      beat: [{ pause: CHANGE_SECONDS }, { say: 'phase: risen' }, { who: 'foe', say: 'phase: risen foe' }, { who: 'bramble', say: 'phase: risen bramble' }, { who: 'vesper', say: 'phase: risen vesper' }],
    },
    {
      id: 'old',
      stage: 'wyrm',
      // The song's quiet turn (E) as it splits: "Tired. Of fire." Then it climbs.
      music: 'cinderwyrm',
      musicFrom: 'E',
      patterns: OLD_ATTACKS,
      damage: 214, // 29 Nov 2026 (over the raised late enemies, up to 187): was 176. Before that: 29 Nov 2026: was 164.
      difficulty: { density: 2.96, speed: 2.28 },
      // (No second wind: its attacks already have the whole box.)
      secondWind: null,
      until: { below: 0.3 },
      floor: 0.265,
      talk: [...TALK, ...OLD_TALK],
      gameOver: 'game_over: old',
      beat: [{ pause: CHANGE_SECONDS }, { say: 'phase: old' }, { who: 'foe', say: 'phase: old foe' }, { who: 'vesper', say: 'phase: old vesper' }, { who: 'bramble', say: 'phase: old bramble' }],
    },
    {
      // IN ITS WINGS: far back, its wings round the box, its head over it.
      id: 'mega',
      stage: 'wyrm',
      // The song getting up again (F: G minor, the drums coming back), on into its climb.
      music: 'cinderwyrm',
      musicFrom: 'F',
      patterns: MEGA_ATTACKS,
      damage: 222,
      difficulty: { density: 3, speed: 2.4 },
      // (Nothing layered on top: each of these already has the whole box.)
      secondWind: null,
      lowHp: 0.1,
      talk: [...TALK, ...MEGA_TALK],
      // Low on HP, once: I AM WHAT BURNED (wyrmMegaFinale), about 46 s. It can't
      // be brought below `hold` until it has played. It runs the music itself
      // (cut, its line, the drop, the climb).
      finale: { below: 0.1, hold: 0.05, pattern: FINALE, difficulty: { density: 1, speed: 1 } },
      gameOver: 'game_over: mega',
      // (The pause is the take-off: up off the stage, down again far back, the wings shutting round the box.)
      beat: [{ pause: 3.7 }, { say: 'phase: mega' }, { who: 'foe', say: 'phase: mega foe' }, { who: 'bramble', say: 'phase: mega bramble' }, { who: 'vesper', say: 'phase: mega vesper' }],
      leaveBeat: { defeated: [{ who: 'foe', say: 'beaten: old foe' }] },
    },
  ],

  // Every attack it has, across all four (the battle checks there are enough).
  patterns: [
    { name: 'wyrmBreath', weight: 3 },
    { name: 'wyrmScales', weight: 3 },
    { name: 'wyrmRings', weight: 3 },
    { name: 'wyrmTail', weight: 3 },
    { name: 'wyrmWings', weight: 3 },
    { name: 'wyrmClaws', weight: 3 },
    { name: 'wyrmRoof', weight: 3 },
    { name: 'wyrmHeart', weight: 3 },
    { name: 'wyrmBurned', weight: 3 },
    { name: 'wyrmMegaWings', weight: 3 },
    { name: 'wyrmMegaShed', weight: 3 },
    { name: 'wyrmMegaBreath', weight: 3 },
    { name: 'wyrmMegaGrip', weight: 3 },
    { name: FINALE, weight: 0, layer: false },
  ],

  // No mercy: no bar, and the fire answers ([no_mercy], [no_mercy_again]), in the panel's box.
  noMercy: { who: 'fire', meter: false },

  talk: TALK,

  // About two levels at the cave (the ch6 balance check projects LV 59 to 60 by
  // the chapter's end) and 320 coins (x 5.25 = about 1,700 gold, as the gold
  // count projected). Beaten once, in a story fight: no farming it.
  rewards: { exp: 50000, coins: 320 }, // 29 Nov 2026: was 42000, raised with the health.
};
