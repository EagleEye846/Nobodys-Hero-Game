import {
  BARROW_TORTOISE_PALETTE, BARROW_TORTOISE_SPRITE, BARROW_TORTOISE_ANIM, BARROW_TORTOISE_BLOOM_SPRITE, BARROW_TORTOISE_BLOOM_ANIM, BARROW_TORTOISE_DEATH_LAST,
} from '../art/barrow_tortoise.js';

// THE BARROW TORTOISE (draft, 22 November 2026), chapter 6's midboss in the
// buried woods and fields (area `ashwoods`), fought in the farmyard of the
// farmhouse buried to its roof (room aw_roof_farm). A very old tortoise that
// belonged to the farm. A hundred years ago the farm children kept it and
// planted a kitchen garden on its back: cress, runner beans up three canes,
// a little apple tree, a sunflower. When the fire came it pulled its head in
// and the ash buried it, and it never came out. The garden kept growing in
// the warm ash, the only green for miles: from the yard it looks like a
// garden mound. It is waiting for the children to come back. Their name for
// it is painted on its water dish: PARSNIP. Slow, very few words, not wicked;
// frightened of fire and of strangers, and strangers on the farm, to it,
// mean fire again.
//
// Two `phases` (see bossPhase in src/battle/battleScene.js):
//   1. UNDER THE ASH: grey with ash, its garden shut. It sows seeds down
//      furrows that come up in thorns, grows runner beans up canes it stakes
//      into the box, drops windfall apples that bounce and split, shakes
//      waves of ash off its shell, and pulls into its shell and slides about
//      the box like a curling stone.
//   2. IN FLOWER (at half its HP): it shakes the ash off for good and the
//      garden opens. It adds sunflowers that turn their faces to your light
//      and spit seeds, and dandelion clocks it breathes apart into drifting
//      seed. Everything a little faster and thicker.
//   Under 30%, once: its finale, STILL GROWING (btLastSpring in
//   src/battle/attacks/barrow_tortoise.js), with the stage torn out to the
//   whole screen (src/battle/tortoiseStage.js). Its soul rule: your shadow is
//   a SEED and can only grow UP.
// It CAN be won round (`gentle`): stand still, water its garden, pick the ash
// off its shell, sit with it; and if you read its name on its water dish in
// the yard (the scene read_parsnip_dish), say its name. Its last words, beaten
// or spared, are in the area's scenes, not here:
//   { do: 'battle', enemy: 'barrow_tortoise', who: 'tortoise', spared: 'tortoise_spared', defeated: 'tortoise_beaten' }
// Words are in text/enemies/barrow_tortoise.txt.
//
// Strength: slow but tanky. Above every chapter 5 midboss (Tarry 42,000,
// Gulper 39,500, Dowager 30,500) and above the Heath Hart (85,000, 138/144):
// 90,000 HP and a thick shell (`guard`: FIGHTs do 85%, spells 95%, so about
// 106,000 to FIGHTs), so the fight is long and patient; every attack bites
// (141, then 147; its finale's hits 176), and from the start a second attack
// grows on top of every turn. (24 November 2026: raised so chapter 6's bosses
// climb; the ladder is in notes/docs/ch6-boss-climb-2026-11-24.md.)

// (26 Nov 2026) Sow, Beans, the Ash Shake and the Shell fill the box with things that stand or slide to the end of the turn:
// never layered on another attack (`layer: false`), or the bot was hit 4 times a turn, twice the Heath Hart's.
const BURIED_ATTACKS = [
  { name: 'btSow', weight: 3, layer: false },
  { name: 'btBeans', weight: 3, layer: false },
  { name: 'btWindfall', weight: 3 },
  { name: 'btAshShake', weight: 3, layer: false },
  { name: 'btShell', weight: 2, layer: false },
];
const FLOWER_ATTACKS = [
  { name: 'btSunflowers', weight: 4 },
  { name: 'btClocks', weight: 3, layer: false },
  { name: 'btSow', weight: 2, layer: false },
  { name: 'btBeans', weight: 2, layer: false },
  { name: 'btWindfall', weight: 2 },
  { name: 'btAshShake', weight: 2, layer: false },
  { name: 'btShell', weight: 2, layer: false },
];
const FINALE = 'btLastSpring';

export const BARROW_TORTOISE = {
  name: 'THE BARROW TORTOISE',
  textFile: 'enemies/barrow_tortoise.txt',
  gait: 'stomp',
  // Where it belongs until it's placed in a room (the Studio lists it under this area).
  area: 'ashwoods',
  sprite: { rows: BARROW_TORTOISE_SPRITE, palette: BARROW_TORTOISE_PALETTE },
  anim: BARROW_TORTOISE_ANIM,
  // Ash flies off it when it's hit; flecks of ash lift off its shell as it breathes.
  feel: { hit: 'ash', idle: 'motes', color: '#c8c2b6' },
  // Beaten, it doesn't fade: it has pulled in its head and legs and lies down, its garden still standing.
  beatenSprite: { rows: BARROW_TORTOISE_DEATH_LAST, palette: BARROW_TORTOISE_PALETTE },
  boss: true,
  gentle: true,
  // (draft) Its own song, "A Hundred Springs" (barrowTortoiseTheme.js).
  music: 'barrowTortoise',
  // The farmyard of the buried farmhouse (src/battle/ashwoodsBackdrops.js).
  backdrop: 'ashwoods_farm',
  battlePos: { x: 182, y: 44 },
  maxHp: 90000,
  damage: 141,
  difficulty: { density: 2.35, speed: 1.87 },
  // Its shell: FIGHTs land for 85%, spells for 95% (a hard hide, as Madam Fairweather's).
  guard: { fight: 0.85, spell: 0.95 },

  secondWind: { below: 0.3, density: 0.25, delay: 2.4 },
  encore: { at: 0.85, seconds: 5, density: 0.65 },
  // It heaves up out of the ash where it lay, and the ash pours off it (see stageBits.js).
  entrance: 'heave',
  introCard: { title: 'THE BARROW TORTOISE', subtitle: 'Still Growing' },

  phases: [
    {
      id: 'buried',
      until: { below: 0.5 },
      floor: 0.44,
      lowHp: 0.55,
      // 24 Nov 2026: a second attack on top of every turn, from the start (as the Heath Hart).
      // (26 Nov 2026) The second attack on top comes later and lighter (1.4 s to 3 s; in flower 1.1 s to 2.6 s, 0.75 to
      // 0.45), and only the windfall or (in flower) the sunflowers: its garden stands round you, so a
      // layered attack hit the bot 3.5-4 times a turn, twice the Heath Hart's.
      secondWind: { below: 1.01, density: 0.35, delay: 3 },
      patterns: BURIED_ATTACKS,
    },
    {
      id: 'flower',
      sprite: { rows: BARROW_TORTOISE_BLOOM_SPRITE, palette: BARROW_TORTOISE_PALETTE },
      anim: BARROW_TORTOISE_BLOOM_ANIM,
      patterns: FLOWER_ATTACKS,
      damage: 147,
      difficulty: { density: 2.55, speed: 1.97 },
      secondWind: { below: 1.01, density: 0.45, delay: 2.6 },
      introSfx: 'shake',
      // In flower, the song jumps to its drop (D). (A Hundred Springs.)
      music: 'barrowTortoise',
      musicFrom: 'D',
      lowHp: 0.25,
      // Low on HP, once: STILL GROWING (btLastSpring), its finale. It can't be
      // brought below `hold` until it has played. The song cuts, it says its
      // line, and the song comes back in at the drop (D), then the climb (G)
      // for the last part (the attack plays the song itself). Its hits are
      // about 1.2 times the phase's. `stage: 'tortoise'` (tortoiseStage.js)
      // draws its garden over the whole sky and it looming, only during it.
      stage: 'tortoise',
      finale: { below: 0.3, hold: 0.22, pattern: FINALE, difficulty: { density: 1, speed: 1 } },
      beat: [
        { say: 'phase: flower' },
        { who: 'bramble', say: 'phase: flower bramble' },
        { who: 'vesper', say: 'phase: flower vesper' },
        { who: 'foe', say: 'phase: flower foe' },
      ],
    },
  ],

  // Every attack it has, across both phases (the battle checks there are enough).
  patterns: [
    { name: 'btSow', weight: 3, layer: false },
    { name: 'btBeans', weight: 3, layer: false },
    { name: 'btWindfall', weight: 3 },
    { name: 'btAshShake', weight: 3, layer: false },
    { name: 'btShell', weight: 2, layer: false },
    { name: 'btSunflowers', weight: 2 },
    { name: 'btClocks', weight: 2, layer: false },
    // Its finale (the flower phase's `finale`): never picked at random.
    { name: FINALE, weight: 0, layer: false },
  ],

  // TALK options: everything the hero does is told in the panel. Being still
  // and gentle wins it round; it only lets you near its shell once you've
  // shown you'll stand still, and only sits easy once its MERCY is well up.
  // `seen` (draft): only there once that scene has been seen, here the
  // farmyard's water dish with its name painted on the rim.
  talk: [
    { name: 'Inspect' },
    { name: 'Stand still', calm: 20, once: true },
    { name: 'Water the garden', calm: 30, once: true },
    { name: 'Pick off the ash', calm: 25, once: true, after: 'Stand still' },
    { name: 'Sit with it', calm: 25, once: true, atCalm: 40 },
    { name: 'Say its name', calm: 50, once: true, seen: 'read_parsnip_dish' },
  ],
  lullCalm: 12,

  // About a level and a half of EXP where it's met (LV 54-56), more than the Heath Hart; a modest purse.
  rewards: { exp: 28000, coins: 90 },
};
