import { ASHLING } from './ashling.js';
import { heatPalette } from '../../battle/scorch.js';

// (draft, 25 Nov 2026) The SCORCHED ASHLING: the ember lands' own copy of the ashling
// from the Ash Road, hotter-coloured and tougher, so the area is still worth fighting at LV 71 to 80.
// (29 Nov 2026) Two attacks of its own now (src/battle/attacks/scorched.js) beside two of the ordinary one's. The ordinary one is unchanged.
// Its words are in text/enemies/scorched_ashling.txt.
export const SCORCHED_ASHLING = {
  ...ASHLING,
  name: 'SCORCHED ASHLING',
  textFile: 'enemies/scorched_ashling.txt',
  area: 'embers',
  sprite: { rows: ASHLING.sprite.rows, palette: heatPalette(ASHLING.sprite.palette) },
  maxHp: 51500, // (draft, 29 Nov 2026) Patrick, the ember lands: 'emberlands enemys need buff health attack and attack patterns': x1.1, was 46800. Earlier: // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 34700. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 24800.
  damage: 181, // (draft, 29 Nov 2026) the ember lands buff: x1.05, was 172. Earlier: // 29 Nov 2026 (Flint Pits too weak): x1.22, was 141. Earlier: // 29 Nov 2026 (second step): was 133.
  difficulty: { density: 2.2, speed: 1.6 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.88.
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.45, delay: 1.4 },
  // (draft, 29 Nov 2026) Its own two attacks (src/battle/attacks/scorched.js) and two of the ordinary one's.
  // (Its EXP stays as it was: chapter 6 already ends well past LV 80 on a full clear, tools/ch6Count.html.)
  patterns: [
    { name: 'scAshHop', weight: 3 },
    { name: 'scAshGale', weight: 3 },
    { name: 'ashlEyes', weight: 2 },
    { name: 'ashlCrumble', weight: 2 },
  ],
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4490 / 30): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 9810, coins: 31 },
  drops: [{ item: 'cinder_button', chance: 0.4 }],
};
