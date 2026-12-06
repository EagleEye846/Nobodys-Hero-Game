import { USURPER_PALETTE, USURPER_SPRITE, USURPER_LAUGH_PADDED, usurperBeatenAnim } from '../art/usurper.js';

// THE USURPER, the shade on the summit of Mount Vigil who thinks he's the
// Hero: Chapter 2's last boss, and the hardest fight in the game so far.
// He stole the village's blade from Tilda's forge, killed Ves's mother (the
// lamplighter) and pinched out her lantern, and tossed it in the snow when
// you reached the top (summit_arrival, which starts this fight). Beat him
// and usurper_falls plays. Everything he says is in text/enemies/usurper.txt.
//
// His fight comes in three `phases` (see the battle's bossPhase in
// src/battle/battleScene.js), each with its own attacks and lines:
//   1. SMOKE: he's made of shadow. FIGHT passes straight through him, and
//      spells barely touch him (`smoke`). After his first attack, Ves sees
//      her mother's lantern in the snow and breaks away to it.
//   2. FLAME: Ves spends her turns relighting it (`allyTurn`), and its small
//      flame sits in the box during his attacks (`flame`). His attacks send
//      snuffers at it: catch them with your shadow. Each of his turns the
//      flame survives it grows a stage; let it be snuffed and it shrinks
//      back one. Four stages and it blazes.
//   3. LIT: the light makes him solid. It burns him as it catches (`burn`),
//      everything lands now, he drops the blade, and Ves takes it up: her
//      FIGHT is the Hero's blade (`allyFight`), with a team attack
//      (`allyCommands`). His attacks get desperate (`difficulty`).
// He can't be spared, at all: there's no MERCY to fill (`noMercy`, `meter:
// false`), and any try at it he mocks himself ([mercy_mock]).

// In the light he's solid: his see-through colours made (nearly) opaque.
function solid(palette) {
  return Object.fromEntries(Object.entries(palette).map(([key, colour]) => {
    if (colour.length !== 9) return [key, colour];
    const alpha = Math.min(255, Math.round(parseInt(colour.slice(7), 16) * 1.6 + 60));
    return [key, colour.slice(0, 7) + alpha.toString(16).padStart(2, '0')];
  }));
}
const SOLID_PALETTE = solid(USURPER_PALETTE);

// And without the blade (it's in Ves's hands by then): the steel, gold and
// ribbon right of his hip, gone.
const UNARMED = USURPER_SPRITE.map((row, y) => (y < 26 ? row
  : [...row].map((c, x) => (x >= 31 && 'ga@=!s'.includes(c) ? '.' : c)).join('')));

// His attacks live in src/battle/attacks/usurper.js.
const SMOKE_ATTACKS = [
  { name: 'usurperBlade', weight: 3 },
  { name: 'usurperCrown', weight: 2 },
  { name: 'usurperBladeBack', weight: 2 },
  { name: 'usurperStare', weight: 2 },
  { name: 'usurperHands', weight: 2 },
  { name: 'usurperPretenders', weight: 2 },
];
// Each of these sends snuffers after the flame.
const FLAME_ATTACKS = [
  { name: 'usurperWhiteout', weight: 3 },
  { name: 'usurperShadowBlades', weight: 3 },
  { name: 'usurperGrasp', weight: 3 },
  { name: 'usurperColdCrown', weight: 2 },
];
// His finale, once, low in the LIT phase (that phase's `finale`).
const FINALE = 'usurperFinale';
// No blade now; and his last stand, everything at once.
const LIT_ATTACKS = [
  { name: 'usurperCrown', weight: 2 },
  { name: 'usurperBladeBack', weight: 2 },
  { name: 'usurperStare', weight: 2 },
  { name: 'usurperHands', weight: 2 },
  { name: 'usurperPretenders', weight: 2 },
  { name: 'usurperLastStand', weight: 3 },
];

export const USURPER_BOSS = {
  name: 'USURPER',
  textFile: 'enemies/usurper.txt',
  area: 'vigil',
  sprite: { rows: USURPER_SPRITE, palette: USURPER_PALETTE },
  // Beaten, he doesn't fade: he doubles over laughing, solid in the light,
  // the way usurper_falls finds him.
  beatenSprite: { rows: USURPER_LAUGH_PADDED.f1, palette: SOLID_PALETTE },
  // He's tall (50x58), so he stands at the top of the stage, right of the box.
  battlePos: { x: 206, y: -2 },
  boss: true,
  // "Who Would Be Hero" (usurperHeroTheme.js), a real orchestra. The older
  // themes are still in the music list: 'usurperBattle' (the synth
  // original), 'usurperBattleMix' (that with an orchestra layered under it).
  music: 'usurperHero',
  // The summit, the cold beacon behind (src/battle/backdrops.js).
  backdrop: 'summit',
  // Clearly above the Roost Mother (900 HP, 11 damage, density 1.2), but
  // only phase 3 can hurt him, and the lantern catching burns off a quarter,
  // so it's about 1050 HP of real fighting, with Ves's blade and the team
  // attack to do it with (see notes/docs/mountain-enemies.md for the sums).
  // HP since 13 November 2026: about 20 rounds of good FIGHTs from the party
  // you have when you meet this boss (every boss's rule; regulars take 4-5).
  // The numbers in the older notes above are from before.
  // (draft, 30 Nov 2026) Was 5500: the 13 November rule (4-5 FIGHTs a regular, ~20 rounds a boss) had made
  // chapters 1-2 about three times longer than before. Early chapters ramp up instead, so you can feel yourself
  // growing: chapter 1 regulars ~2.5-3 FIGHTs, Taper ~9 rounds; chapter 2 regulars ~3.5, its bosses ~13-14.
  maxHp: 3750,
  damage: 21,
  difficulty: { density: 1.35, speed: 1.18 },

  // In his last stand, below a third of his HP, he layers a lighter second
  // attack on top of the first.
  secondWind: { below: 0.34, density: 0.3, delay: 2.5 },
  // He rises out of the smoke (see stageBits.js).
  entrance: 'rise',
  // His entrance: a title card before the fight (his lines are [boss_intro]).
  introCard: { title: 'THE USURPER', subtitle: 'Who Would Be Hero' },

  phases: [
    {
      id: 'smoke',
      // FIGHT does nothing to smoke; spells do this share of their damage.
      smoke: { fight: 0, spell: 0.04 },
      // On to the next phase after this many of his turns.
      until: { turns: 1 },
      patterns: SMOKE_ATTACKS,
      // (draft, 23 November 2026) TALK in the smoke: none of it calms him.
      talk: [
        { name: 'Check' },
        { name: 'Stare him down', provoke: true },
        { name: 'Guard the lantern', flameGuard: 2 },
        { name: 'Look for his shadow' },
        { name: 'Say nothing' },
        { name: 'Look at the blade' },
        { name: 'Put your hand on your own blade', hurt: 8 },
      ],
    },
    {
      id: 'flame',
      smoke: { fight: 0, spell: 0.04 },
      // Her lantern's flame, in the box: four stages to light it, and each
      // turn it shrugs off `guard` snuffers before it's snuffed back a stage
      // (one more each time that happens, up to `maxHelp`: Ves shields it).
      flame: { stages: 4, guard: 3, maxHelp: 3 },
      until: { flame: true },
      // Ves isn't fighting: she's at the lantern (her turn is [relight]).
      allyTurn: { vesper: 'relight' },
      // (draft, 23 November 2026) The lantern's TALKs: guarding it (the
      // costly way too: turning your back on him), and the ones that rile him.
      talk: [
        { name: 'Check' },
        { name: 'Stare him down', provoke: true },
        { name: 'Guard the lantern', flameGuard: 2 },
        { name: 'Cup your hands round the flame', flameGuard: 1 },
        { name: 'Turn your back on him', flameGuard: 3, hurt: 12 },
        { name: 'Look at the crack in the pane' },
        { name: 'Nod at the lantern' },
      ],
      patterns: FLAME_ATTACKS,
      difficulty: { density: 1.3, speed: 1.15 },
      // What happens as it starts: narration in the panel, then Ves (in
      // her box, with her portrait), then him (in a speech bubble).
      beat: [{ say: 'phase: flame' }, { who: 'vesper', say: 'phase: flame vesper' }, { who: 'foe', say: 'phase: flame foe' }],
    },
    {
      id: 'lit',
      // The light burns this share of his max HP as it catches.
      burn: 0.25,
      // (draft, 23 November 2026) TALK in the light: he's solid now, and afraid.
      // "Offer him a hand" is a kindness, so he mocks it (noMercy, below).
      talk: [
        { name: 'Check' },
        { name: 'Stare him down' },
        { name: 'Guard the lantern' },
        { name: 'Point at his shadow' },
        { name: 'Step into the light beside him' },
        { name: 'Look at his crown' },
        { name: 'Offer him a hand', calm: 10 },
      ],
      sprite: { rows: UNARMED, palette: SOLID_PALETTE },
      // (draft) Beaten, he folds over and laughs (usurperBeatenAnim, src/data/art/usurper.js).
      anim: usurperBeatenAnim(UNARMED),
      patterns: LIT_ATTACKS,
      difficulty: { density: 1.45, speed: 1.3 },
      // His finale (22 November 2026 (draft)): once, when he drops under 30%,
      // the light eating him, he throws everything he pretended to be (the
      // ranks of shadow heroes, his fingers pinching at her flame, his crown
      // shrinking shut and shattering, then he's spent; usurperFinale.js). Until it's played
      // he can't drop under 22%. Its own pace (density and speed 1: it keeps
      // real time). It runs the music itself: half a breath of quiet, then
      // the song slams in at its climax, her motif over his.
      finale: { below: 0.3, hold: 0.22, pattern: FINALE, difficulty: { density: 1, speed: 1 } },
      // What the finale does to the whole stage (src/battle/usurperStage.js):
      // nothing in his ordinary turns.
      stage: 'usurper',
      // Ves fights with the Hero's blade: her FIGHT at this power (instead
      // of her umbrella's), slashing in gold.
      allyFight: { vesper: { power: 1.4, color: '#fbc954' } },
      // Her SPELLS: these of hers, and the blade's.
      allyCommands: {
        vesper: {
          keep: ['SHELTER', 'ZEPHYR'],
          add: [
            { label: 'BLADE', cost: 20, strikeOne: 1.25, text: 'Ves grips the Hero\'s blade in both hands and brings it down!' },
            // Both of you at once: your best FIGHT and hers, together.
            { label: 'TOGETHER', cost: 50, team: 0.9, text: 'Ves meets your eye. You go in together, one from each side!' },
          ],
        },
      },
      beat: [{ say: 'phase: lit' }, { who: 'vesper', say: 'phase: lit vesper' }, { who: 'foe', say: 'phase: lit foe' }, { say: 'phase: lit spells' }],
    },
  ],

  // Every attack he has, across his phases (the battle checks there are enough).
  patterns: [...SMOKE_ATTACKS, ...FLAME_ATTACKS, ...LIT_ATTACKS.filter(({ name }) => name === 'usurperLastStand'), { name: FINALE, weight: 0 }],

  // No mercy, ever: no MERCY meter, and every try at it (a calming TALK or
  // spell, Pacify, a sweet candle, Ves's kind word) he mocks himself, in
  // speech bubbles ([mercy_mock], then [mercy_mock_again]).
  noMercy: { who: 'foe', meter: false },

  // TALK options. None calm him (nothing does). Two help with the lantern:
  // staring him down makes him come at you instead of the flame for a turn
  // (`provoke`: its snuffers turn on you), and guarding it lets it shrug off
  // more this turn (`flameGuard`).
  talk: [
    { name: 'Check' },
    { name: 'Stare him down', provoke: true },
    { name: 'Guard the lantern', flameGuard: 2 },
  ],

  // About one level at the summit (a level there costs about 1,050-1,200).
  rewards: { exp: 1150, coins: 160 },

  // A candle lit from her mother's lantern.
  drops: [{ item: 'lamplight_candle', chance: 1 }],
  materials: [{ id: 'shadow_ash', chance: 1, amount: 3 }],
};
