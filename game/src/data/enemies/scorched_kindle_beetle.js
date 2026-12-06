import { KINDLE_BEETLE } from './kindle_beetle.js';
import { heatPalette } from '../../battle/scorch.js';

// (draft, 25 Nov 2026) The SCORCHED KINDLE BEETLE: the ember lands' own copy of the kindle beetle
// from the Ash Road, hotter-coloured and tougher, so the area is still worth fighting at LV 71 to 80.
// (29 Nov 2026) Two attacks of its own now (src/battle/attacks/scorched.js) beside two of the ordinary one's. The ordinary one is unchanged.
// Its words are in text/enemies/scorched_kindle_beetle.txt.
export const SCORCHED_KINDLE_BEETLE = {
  ...KINDLE_BEETLE,
  name: 'SCORCHED KINDLE BEETLE',
  textFile: 'enemies/scorched_kindle_beetle.txt',
  area: 'embers',
  sprite: { rows: KINDLE_BEETLE.sprite.rows, palette: heatPalette(KINDLE_BEETLE.sprite.palette) },
  maxHp: 52900, // (draft, 29 Nov 2026) Patrick, the ember lands: 'emberlands enemys need buff health attack and attack patterns': x1.1, was 48100. Earlier: // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 35600. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 25400.
  damage: 182, // (draft, 29 Nov 2026) the ember lands buff: x1.05, was 173. Earlier: // 29 Nov 2026 (Flint Pits too weak): x1.22, was 142. Earlier: // 29 Nov 2026 (second step): was 134.
  difficulty: { density: 2.3, speed: 1.66 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.95.
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.5, delay: 1.4 },
  // (draft, 29 Nov 2026) Its own two attacks (src/battle/attacks/scorched.js) and two of the ordinary one's.
  // (Its EXP stays as it was: chapter 6 already ends well past LV 80 on a full clear, tools/ch6Count.html.)
  patterns: [
    { name: 'scKndlSwarm', weight: 3 },
    { name: 'scKndlSplit', weight: 3 },
    { name: 'kndlRoll', weight: 2 },
    { name: 'kndlBurrow', weight: 2 },
  ],
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4580 / 31): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 10020, coins: 32 },
  drops: [{ item: 'forge_gobstopper', chance: 0.4 }],
};
