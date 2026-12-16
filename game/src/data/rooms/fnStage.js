// THE STAGE, ROUNDS ONE TO FOUR (fn_19 to fn_22), chapter 7, area 12 (Whitewall's festival night, batch F): one new map,
// 34 x 20, dressed four ways (a set change a round). The plank stage across the top two-thirds, seen from the benches:
// a painted backdrop against the castle's wall, streamer poles, the big drum to one side, the three judges' table at
// stage left with their score cards, the cup on its plinth at stage right (watching, then meddling). The crowd is a row
// of heads and masks along the bottom that leans, claps and holds up small signs.
// Each room is a round: you arrive through the curtain from backstage (fn_18) with its scene playing (`fn19_round` ...:
// the round's lines before, 2.41 to 2.44), then the round itself (a minigame, src/minigames/ricePound.js and the rest),
// then its lines after (`fn19_after` ...), which take you back to backstage. Nobody walks about on the stage.
//   fn_19 round one, rice-cake pounding (Bramble): the blossom backdrop, the mortar.
//   fn_20 round two, the umbrella twirl (Ves): the moon backdrop, the Duchess's bowl on a stool.
//   fn_21 round three, the quiet round (the hero): the still-pond backdrop, the tea table across the stage.
//   fn_22 round four, the three-legged race (all three): the race backdrop, the finish posts.
// The song: "Scores on the Boards" a notch faster each round (src/data/contestSongs.js: 132, 144, 156, 168).
// The cleared stage (the final, fn_23) and the prize-giving (fn_24) are batch G: they can reuse STAGE_TILES and
// stageProps() from here. Doors: the curtain (west wing), back to fn_18. Every line is (draft), 15 December 2026.
//
// Tile key (moatTiles.js, `tileLook: 'moat'`): H the castle's great wall behind the stage, = the stage's planks,
// . the forecourt's flagstones where the benches are.

import { DECOR, FLAT, STREAMERS } from './fnKit.js';
import { roundSong } from '../contestSongs.js';

export const STAGE_TILES = [
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH', // 0
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH', // 1
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH', // 2
  '==================================', // 3
  '==================================', // 4
  '==================================', // 5
  '==================================', // 6
  '==================================', // 7
  '==================================', // 8
  '==================================', // 9
  '==================================', // 10
  '==================================', // 11
  '==================================', // 12
  '==================================', // 13
  '..................................', // 14
  '..................................', // 15
  '..................................', // 16
  '..................................', // 17
  '..................................', // 18
  '..................................', // 19
];

// Footlights along the stage's front: floor lamps (not festival lanterns), warm pools on the boards.
const FOOTLIGHT = (x) => ({ sprite: 'pfi_floor_lamp', x, y: 13, ...DECOR, glow: [{ dy: -14, bloom: 9, strength: 0.5, flicker: 0.5, color: '255, 196, 110' }, { dy: -30, pool: 70, strength: 0.42, flicker: 0.4, color: '255, 190, 100' }] });

// What every set has: the backdrop's frame, the judges, the cup, the drum, streamers, footlights, the crowd.
export function stageProps(backdrop) {
  return [
    // (end-to-end pass, 15 Dec) Wide props are drawn centred on their tile: the backdrop centred behind the middle of
    // the boards, the apron (512 px) centred on the stage's 34 tiles (at x 1 it stopped half way across).
    { sprite: backdrop, x: 17, y: 4, ...DECOR, text: 'fn_stage_backdrop' },
    { sprite: 'fns_judges', x: 26, y: 6, animation: 'fns_judges', speed: 0.3, text: 'fn_stage_judges' },
    { sprite: 'fns_cup', x: 5, y: 7, animation: 'fns_cup', speed: 0.35, text: 'fn_stage_cup' },
    { sprite: 'fnp_drum', x: 31, y: 10, text: 'fn_stage_drum' },
    STREAMERS(2, 4, 0.3, { after: undefined }),
    STREAMERS(28, 4, 0.33, { after: undefined }),
    FOOTLIGHT(3), FOOTLIGHT(11), FOOTLIGHT(22), FOOTLIGHT(30),
    { sprite: 'fns_apron', x: 16, y: 14, ...FLAT },
    // The benches' crowd, two rows of heads.
    { sprite: 'fns_crowd_b', x: 3, y: 18, animation: 'fns_crowd_b', speed: 0.32, ...DECOR, text: 'fn_stage_crowd' },
    { sprite: 'fns_crowd', x: 13, y: 18, animation: 'fns_crowd', speed: 0.29, ...DECOR, text: 'fn_stage_crowd' },
    { sprite: 'fns_crowd_b', x: 22, y: 18, animation: 'fns_crowd_b', speed: 0.35, ...DECOR, text: 'fn_stage_crowd' },
    { sprite: 'fns_crowd', x: 0, y: 19, animation: 'fns_crowd', speed: 0.31, ...DECOR, text: 'fn_stage_crowd' },
    { sprite: 'fns_crowd_b', x: 8, y: 19, animation: 'fns_crowd_b', speed: 0.27, ...DECOR, text: 'fn_stage_crowd' },
    { sprite: 'fns_crowd', x: 17, y: 19, animation: 'fns_crowd', speed: 0.33, ...DECOR, text: 'fn_stage_crowd' },
    { sprite: 'fns_crowd_b', x: 26, y: 19, animation: 'fns_crowd_b', speed: 0.3, ...DECOR, text: 'fn_stage_crowd' },
  ];
}

const SET = {
  fn_19: { n: 1, name: 'THE STAGE: ROUND ONE', backdrop: 'fns_backdrop_blossom', props: [
    { sprite: 'fns_mortar', x: 16, y: 9, text: 'fn_stage_mortar' },
    { sprite: 'fns_mallet', x: 13, y: 10, ...FLAT },
  ] },
  fn_20: { n: 2, name: 'THE STAGE: ROUND TWO', backdrop: 'fns_backdrop_moon', props: [
    { sprite: 'fns_fish_bowl', x: 20, y: 9, text: 'fn_stage_bowl' },
    { sprite: 'fns_tea_table', x: 14, y: 9, text: 'fn_stage_twirl_table' },
  ] },
  fn_21: { n: 3, name: 'THE STAGE: ROUND THREE', backdrop: 'fns_backdrop_pond', props: [
    { sprite: 'fns_tea_table', x: 24, y: 10, text: 'fn_stage_tea' },
  ] },
  fn_22: { n: 4, name: 'THE STAGE: ROUND FOUR', backdrop: 'fns_backdrop_race', props: [
    { sprite: 'fns_finish', x: 22, y: 10, text: 'fn_stage_finish' },
  ] },
};

const ROUND_WASH = [
  { dy: 40, pool: 140, strength: 0.36, flicker: 0.1, color: '255, 214, 150' },
  { dy: 150, pool: 150, strength: 0.22, flicker: 0.1, color: '255, 200, 130' },
];

function stageRoom(id) {
  const set = SET[id];
  return {
    id,
    name: set.name,
    area: 'whitewall',
    tileLook: 'moat',
    moatLook: { water: 'canal', rime: 0.4 },
    music: roundSong(set.n),
    ambience: 'belowtown_crowd',
    textFile: 'interactions/festival_f.txt',
    // (end-to-end pass, 15 Dec) The rounds were very dark: the night held back further, and the stage lamps wash the
    // boards and the front benches (warm), not as bright as the final's every-lamp-lit.
    lamplight: { night: 0.58 },
    dayNight: 0.72,
    tiles: STAGE_TILES,
    playerStart: { x: 2, y: 7 },
    doors: [
      // The curtain in the west wing, back to backstage.
      { x: 0, y: 6, w: 1, h: 2, to: 'fn_18', spawn: { x: 20, y: 5 } },
    ],
    cutscenes: [],
    props: [...stageProps(set.backdrop).map((p) => (p.sprite === set.backdrop ? { ...p, glow: ROUND_WASH } : p)), ...set.props],
    looks: [],
    tileTexts: { H: 'fn_stage_wall', '=': 'fn_stage_boards' },
    npcs: [],
  };
}

export const FN_STAGE_ONE = stageRoom('fn_19');
export const FN_STAGE_TWO = stageRoom('fn_20');
export const FN_STAGE_THREE = stageRoom('fn_21');
export const FN_STAGE_FOUR = stageRoom('fn_22');
