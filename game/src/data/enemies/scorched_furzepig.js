import { FURZEPIG } from './furzepig.js';
import { heatPalette } from '../../battle/scorch.js';

// (draft, 25 Nov 2026) The SCORCHED FURZEPIG: the ember lands' own copy of the furzepig
// from the Ash Road, hotter-coloured and tougher, so the area is still worth fighting at LV 71 to 80.
// (29 Nov 2026) Two attacks of its own now (src/battle/attacks/scorched.js) beside two of the ordinary one's. The ordinary one is unchanged.
// Its words are in text/enemies/scorched_furzepig.txt.
export const SCORCHED_FURZEPIG = {
  ...FURZEPIG,
  name: 'SCORCHED FURZEPIG',
  textFile: 'enemies/scorched_furzepig.txt',
  area: 'embers',
  sprite: { rows: FURZEPIG.sprite.rows, palette: heatPalette(FURZEPIG.sprite.palette) },
  maxHp: 55000, // (draft, 29 Nov 2026) Patrick, the ember lands: 'emberlands enemys need buff health attack and attack patterns': x1.1, was 50000. Earlier: // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 37000. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 26400.
  damage: 187, // (draft, 29 Nov 2026) the ember lands buff: x1.05, was 178. Earlier: // 29 Nov 2026 (Flint Pits too weak): x1.22, was 146. Earlier: // 29 Nov 2026 (second step): was 138.
  difficulty: { density: 2.3, speed: 1.63 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.92.
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.4, delay: 1.4 },
  // (draft, 29 Nov 2026) Its own two attacks (src/battle/attacks/scorched.js) and two of the ordinary one's.
  // (Its EXP stays as it was: chapter 6 already ends well past LV 80 on a full clear, tools/ch6Count.html.)
  patterns: [
    { name: 'scFurzRicochet', weight: 3 },
    { name: 'scFurzBristle', weight: 3 },
    { name: 'furzPods', weight: 2 },
    { name: 'furzBeetles', weight: 2 },
  ],
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 5240 / 32): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 11450, coins: 33 },
  drops: [{ item: 'singed_toffee_apple', chance: 0.4 }],
};
