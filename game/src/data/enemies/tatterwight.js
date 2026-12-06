import { TATTERWIGHT_PALETTE, TATTERWIGHT_SPRITE, TATTERWIGHT_ANIM } from '../art/tatterwight.js';

// THE TATTERWIGHT, Chapter 3's midboss, in the Torn Clearing
// (pinefall_tatters): the wind of the night Ves fell, still going round the
// clearing with everything it picked up, leaves and twigs and three scraps of
// her coat, in the rough shape of the thing that tore the trees. Not the beast
// (that's the Hush, at the Hero's Gate): the clearing, remembering it. You
// fight it alone (no Ves yet, no Bramble yet). It can be spared: take the
// scraps of her coat back out of the whirl, and with nothing left to hold on
// to it lets go (tatterwight_spared); beat it and it scatters
// (tatterwight_scattered). Started by the_tatterwight. Its music is "Tooth and
// Tatter" (pinefallBeastTheme.js). Everything it says is in
// text/enemies/tatterwight.txt.
export const TATTERWIGHT_BOSS = {
  name: 'TATTERWIGHT',
  textFile: 'enemies/tatterwight.txt',
  area: 'pinefall',
  sprite: { rows: TATTERWIGHT_SPRITE, palette: TATTERWIGHT_PALETTE },
  // (draft) Its last moments: torn apart and pulling itself together, or slowing to a stop (tatterwight.js).
  // It stays there either way (its last frame held), for the scene after to pick up.
  anim: TATTERWIGHT_ANIM,
  beatenSprite: { rows: TATTERWIGHT_SPRITE, palette: TATTERWIGHT_PALETTE },
  boss: true,
  music: 'pinefallBeast',
  // The red wood (src/battle/backdrops.js).
  backdrop: 'pinefall',
  // Each chapter's bosses climb: past the Roost Mother (900 HP, 15 damage)
  // and well past the Pinefall's regulars (280-380 HP, 15-16 damage), but
  // well short of the Warden at the end of the chapter (2400).
  // HP since 13 November 2026: about 20 rounds of good FIGHTs from the party
  // you have when you meet this boss (every boss's rule; regulars take 4-5).
  // The numbers in the older notes above are from before.
  maxHp: 4700,
  // 23 November 2026: 21 -> 34, over chapter 3's hardest-hitting regular (32), under the Hush (46).
  damage: 34,

  difficulty: { density: 1.15, speed: 1.08 },

  // Below a third of its HP, a second, lighter attack blows in on top.
  secondWind: { below: 0.34, density: 0.35, delay: 2 },

  // It spins in out of the air, gathering itself (see stageBits.js).
  entrance: 'whirl',
  introCard: { title: 'THE TATTERWIGHT', subtitle: 'What the Clearing Remembers' },

  // Its attacks live in src/battle/attacks/tatterwight.js.
  patterns: [
    { name: 'tatterLeafStorm', weight: 3 },
    { name: 'tatterClaws', weight: 3 },
    { name: 'tatterThreads', weight: 2 },
    { name: 'tatterTwigs', weight: 2 },
    { name: 'tatterWhirl', weight: 2 },
  ],

  // TALK options. Taking the scraps back is what spares it.
  talk: [
    { name: 'Check' },
    { name: 'Take a scrap', calm: 22 },
    { name: 'Stand in the wind', calm: 14 },
    { name: 'Hold out a hand', calm: 18 },
    // (draft, 23 November 2026) More TALK options: kind ones, loud ones that
    // backfire (a negative `calm` costs MERCY), and one that only shows what it is.
    { name: 'Sweep the leaves into a pile', calm: 14, once: true },
    { name: 'Trace a claw mark', calm: 12, once: true },
    { name: 'Show it the scrap', calm: 16, once: true, after: 'Take a scrap' },
    { name: 'Listen to the wind', once: true },
    { name: 'Clap your hands', calm: -12, once: true },
    { name: 'Snatch at a scrap', calm: -10, once: true },
  ],

  rewards: { exp: 2780, coins: 130 },

  // A leaf that's never stopped turning.
  drops: [{ item: 'turning_leaf', chance: 1 }],
};
