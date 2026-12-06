import { PROP_PALETTE, PROP_SPRITES } from '../art/props.js';
import { TAPER_ANIM } from '../art/taperBattle.js';

// MOTHER TAPER, when she blocks the way out of the Ruins. The Ruins' boss: no
// running away, and a real fight. She's `gentle` (her attacks thin out as her
// MERCY rises, and when you're low on HP), and below a third of her HP she
// adds a light second attack (`secondWind`). She makes an entrance first
// (`introCard`). Everything she says is in text/enemies/taper.txt.
export const TAPER_BOSS = {
  name: 'TAPER',
  textFile: 'enemies/taper.txt',
  sprite: { rows: PROP_SPRITES.taper, palette: PROP_PALETTE },
  // Beaten, she doesn't fade away: she sinks to one knee, and stays there.
  beatenSprite: { rows: PROP_SPRITES.taper_kneel, palette: PROP_PALETTE },
  // (draft) How she goes down, guttering to one knee, or lets you go (taperBattle.js).
  anim: TAPER_ANIM,
  boss: true,
  gentle: true,
  music: 'taperBattle',
  // Her own battle background: the door out, and her candles (src/battle/backdrops.js).
  backdrop: 'taper_stand',
  // HP since 13 November 2026: about 20 rounds of good FIGHTs from the party
  // you have when you meet this boss (every boss's rule; regulars take 4-5).
  // (draft, 30 Nov 2026) Was 1500: the 13 November rule (4-5 FIGHTs a regular, ~20 rounds a boss) had made
  // chapters 1-2 about three times longer than before. Early chapters ramp up instead, so you can feel yourself
  // growing: chapter 1 regulars ~2.5-3 FIGHTs, Taper ~9 rounds; chapter 2 regulars ~3.5, its bosses ~13-14.
  maxHp: 700,
  damage: 8,

  difficulty: { density: 1, speed: 1 },

  // Below a third of her HP she adds a second attack on top of the first,
  // two seconds later, at a third of the density.
  secondWind: { below: 0.34, density: 0.35, delay: 2 },
  // She rises up out of the wax and the dark (see stageBits.js).
  entrance: 'rise',
  // Her entrance: a title card before the fight (her lines are [boss_intro]).
  introCard: { title: 'MOTHER TAPER', subtitle: 'Keeper of the Small Flames' },

  // Her attacks live in src/battle/attacks/taper.js.
  patterns: [
    { name: 'taperWaxRain', weight: 3 },
    { name: 'taperFlameWall', weight: 3 },
    { name: 'taperWicks', weight: 2 },
    { name: 'taperSeeds', weight: 2 },
    { name: 'taperTears', weight: 2 },
  ],

  // TALK options. Sparing her takes patience: keep talking, and when her
  // MERCY is full, cast Pacify. (About ten turns of talking, on purpose.)
  talk: [
    { name: 'Check' },
    { name: 'Ask about the garden', calm: 8 },
    { name: 'Stand your ground', calm: 10 },
    { name: 'Take her hand', calm: 12 },
    // (draft, 23 November 2026) More ways to reach her: some kind, some that
    // backfire (a negative `calm` costs MERCY), some that just show who she is.
    { name: 'Show her your scraped knees', calm: 8, once: true },
    { name: 'Hum the lullaby', calm: 14, once: true, after: 'Ask about the garden' },
    { name: 'Sit by a candle', calm: 12, once: true },
    { name: 'Look at the empty places', once: true },
    { name: 'Take a step toward the door', calm: -8, once: true },
    { name: 'Snuff a small flame', calm: -14, once: true },
  ],
  // The Lull spell only soothes her a little: she won't be hushed that easily.
  lullCalm: 10,

  rewards: { exp: 200, coins: 0 },
};
