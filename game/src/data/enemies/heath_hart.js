import { HEATH_HART_PALETTE, HEATH_HART_SPRITE, HEATH_HART_ANIM, HEATH_HART_KINDLED_SPRITE, HEATH_HART_KINDLED_ANIM, HEATH_HART_DEATH_LAST } from '../art/heath_hart.js';

// THE HEATH HART (draft, 22 November 2026), the Ash Road's mini-boss, in place
// of the Lum: the old stag of the heath above Hearth. Before the fire his herd
// grazed the heather between the road and the town, and Hearth said that while
// the Hart stood on the heath the town was safe. The fire took the herd; he
// came out of it alone, his antlers burnt black with the embers still in their
// tips, and he has lain across the road at the town gate ever since, under the
// ash, letting the stubborn folk be and turning every stranger back. The last
// stranger up the road carried a light, and then the heath burned; the hero
// carries a light. Proud, very old, few words. Not wicked.
//
// Two `phases` (see bossPhase in src/battle/battleScene.js):
//   1. STANDING: he charges down rows (hoofprints show the lane), sheds
//      burnt tines that stake the floor, stamps the ash up in jets, and rakes
//      his antlers through the box (slip between the tines).
//   2. KINDLED (at half his HP): his antlers catch and burn like a crown. He
//      adds the heath fire (heather grows over the floor; embers off his
//      antlers light it and it spreads plant to plant) and his burning tines
//      thrown like boomerangs; everything hotter and faster.
//   Under 30%, once: his finale, THE HEATH BURNS (hartLastStand in
//   src/battle/attacks/heath_hart.js), with the stage torn out to the whole
//   screen (src/battle/hartStage.js).
// It CAN be won round (`gentle`): stand still and let him look, cover your
// light, keep to the road, bow your head, brush the ash off his neck. The scene
// after the fight gives his tine (a keepsake, `hart_tine`), beaten or spared:
//   { do: 'battle', enemy: 'heath_hart', who: 'hart', spared: 'hart_spared', defeated: 'hart_beaten' }
// Words are in text/enemies/heath_hart.txt; attacks in src/battle/attacks/heath_hart.js.
//
// Strength: above every chapter 5 midboss (Tarry 42,000 HP, 112-122; Gulper
// 39,500, 110-119; Dowager 30,500, 106-114), well under a chapter's main boss.

const STANDING_ATTACKS = [
  { name: 'hartCharge', weight: 3 },
  { name: 'hartTines', weight: 3 },
  { name: 'hartStamp', weight: 3 },
  { name: 'hartRake', weight: 3 },
];
const KINDLED_ATTACKS = [
  { name: 'hartHeath', weight: 4, layer: false },
  { name: 'hartCrown', weight: 3 },
  { name: 'hartCharge', weight: 2 },
  { name: 'hartTines', weight: 2 },
  { name: 'hartStamp', weight: 2 },
  { name: 'hartRake', weight: 2 },
];

export const HEATH_HART = {
  name: 'THE HEATH HART',
  textFile: 'enemies/heath_hart.txt',
  gait: 'stomp',
  // Where it belongs until it's placed in a room (the Studio lists it under this area).
  area: 'ashroad',
  sprite: { rows: HEATH_HART_SPRITE, palette: HEATH_HART_PALETTE },
  anim: HEATH_HART_ANIM,
  // Ash and a spark when hit; embers going up off his antlers while he stands.
  feel: { hit: 'ash', idle: 'embers', color: '#ff8c1a' },
  // Beaten, he doesn't fade: he's down on his knees, his tips gone to a red glow.
  beatenSprite: { rows: HEATH_HART_DEATH_LAST, palette: HEATH_HART_PALETTE },
  boss: true,
  gentle: true,
  // "Last of the Herd" (heathHartTheme.js), his own song (draft): his horn
  // call, his tune on the chapter's ember cell, a gallop in 6/8.
  music: 'heathHart',
  // The ash road at the town gate (src/battle/ashBackdrops.js).
  backdrop: 'ashroad_gate',
  battlePos: { x: 180, y: 12 },
  maxHp: 85000,
  damage: 138,
  difficulty: { density: 2.3, speed: 1.85 },

  secondWind: { below: 0.3, density: 0.25, delay: 2.4 },
  encore: { at: 0.85, seconds: 5, density: 0.65 },
  // He thunders in from the right and skids to a stop (see stageBits.js).
  entrance: 'charge',
  introCard: { title: 'THE HEATH HART', subtitle: 'Last of the Herd' },

  phases: [
    {
      id: 'standing',
      until: { below: 0.5 },
      floor: 0.44,
      lowHp: 0.55,
      // 24 Nov 2026 (Patrick: too weak): a second attack on top of every turn, from the start.
      secondWind: { below: 1.01, density: 0.55, delay: 1.5 },
      patterns: STANDING_ATTACKS,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Stand still', calm: 25, once: true },
        { name: 'Cover your light', calm: 25, once: true },
        { name: 'Keep to the road', calm: 20, once: true },
        { name: 'Bow your head', calm: 20, once: true, after: 'Stand still' },
        { name: 'Brush off the ash', calm: 25, once: true, atCalm: 35 },
        { name: 'Offer water', calm: 15, once: true },
        { name: 'Look at the burnt tines', once: true },
        { name: 'Step onto the heather', calm: -10, once: true },
        { name: 'Raise your light high', calm: -14, once: true },
        { name: 'Let him smell your hand', calm: 12, once: true, after: 'Stand still' },
        { name: 'Sit down on the road', calm: 14, once: true },
      ],

    },
    {
      id: 'kindled',
      sprite: { rows: HEATH_HART_KINDLED_SPRITE, palette: HEATH_HART_PALETTE },
      anim: HEATH_HART_KINDLED_ANIM,
      patterns: KINDLED_ATTACKS,
      damage: 144,
      difficulty: { density: 2.5, speed: 1.95 },
      secondWind: { below: 1.01, density: 0.7, delay: 1.2 },
      introSfx: 'flare',
      // Kindled, the song jumps to its drop (D: the gong, the braam, his tune on every seat).
      music: 'heathHart',
      musicFrom: 'D',
      lowHp: 0.25,
      // (draft, 23 November 2026) TALK in this phase: the usual ones, and its own.
      talk: [
        { name: 'Inspect' },
        { name: 'Stand still', calm: 25, once: true },
        { name: 'Cover your light', calm: 25, once: true },
        { name: 'Keep to the road', calm: 20, once: true },
        { name: 'Bow your head', calm: 20, once: true, after: 'Stand still' },
        { name: 'Brush off the ash', calm: 25, once: true, atCalm: 35 },
        { name: 'Offer water', calm: 15, once: true },
        { name: 'Look at the burnt tines', once: true },
        { name: 'Step onto the heather', calm: -10, once: true },
        { name: 'Raise your light high', calm: -14, once: true },
        { name: 'Pour water on his antlers', calm: 18, once: true },
        { name: 'Wait out the fire', calm: 12, once: true },
        { name: 'Stamp out an ember', calm: 8, once: true },
        { name: 'Look at the heather he trampled', once: true },
      ],
      // Low on HP, once: THE HEATH BURNS (hartLastStand), his finale. He can't
      // be brought below `hold` until it has played. The song cuts, he says
      // his line, and it slams back in at the drop (D), then the climb (G)
      // for his last stand (the attack plays the song itself). Its hits are harder
      // than the phase's (about 1.2 times). `stage: 'hart'` (hartStage.js)
      // draws the burning heath and him looming, only during it.
      stage: 'hart',
      finale: { below: 0.3, hold: 0.22, pattern: 'hartLastStand', difficulty: { density: 1, speed: 1 } },
      beat: [{ say: 'phase: kindled' }, { who: 'vesper', say: 'phase: kindled vesper' }, { who: 'foe', say: 'phase: kindled foe' }],
    },
  ],

  // Every attack he has, across both phases (the battle checks there are enough).
  patterns: [
    { name: 'hartCharge', weight: 3 },
    { name: 'hartTines', weight: 3 },
    { name: 'hartStamp', weight: 3 },
    { name: 'hartRake', weight: 3 },
    { name: 'hartHeath', weight: 2, layer: false },
    { name: 'hartCrown', weight: 2 },
    // His finale (the kindled phase's `finale`): never picked at random.
    { name: 'hartLastStand', weight: 0, layer: false },
  ],

  // TALK options: everything the hero does is told in the panel. Showing him
  // you're not the last one wins him round: be still, hide the light, keep off
  // his heather. He only lets you near his neck once he has started to trust you.
  talk: [
    { name: 'Inspect' },
    { name: 'Stand still', calm: 25, once: true },
    { name: 'Cover your light', calm: 25, once: true },
    { name: 'Keep to the road', calm: 20, once: true },
    { name: 'Bow your head', calm: 20, once: true, after: 'Stand still' },
    { name: 'Brush off the ash', calm: 25, once: true, atCalm: 35 },
    // (draft, 23 November 2026) More for every phase; "Step onto the heather" and
    // "Raise your light high" backfire (a negative `calm` costs MERCY).
    { name: 'Offer water', calm: 15, once: true },
    { name: 'Look at the burnt tines', once: true },
    { name: 'Step onto the heather', calm: -10, once: true },
    { name: 'Raise your light high', calm: -14, once: true },
  ],
  lullCalm: 12,

  // About three and a half Ash Road regulars of EXP (more than any ch5 midboss), and a modest purse.
  rewards: { exp: 26000, coins: 80 },
};
