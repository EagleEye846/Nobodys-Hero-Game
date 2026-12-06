import { SOOT_GULL } from './soot_gull.js';
import { heatPalette } from '../../battle/scorch.js';

// (draft, 25 Nov 2026) The SCORCHED SOOT GULL: the ember lands' own copy of the soot gull
// from the Ash Road, hotter-coloured and tougher, so the area is still worth fighting at LV 71 to 80.
// (29 Nov 2026) Two attacks of its own now (src/battle/attacks/scorched.js) beside two of the ordinary one's. The ordinary one is unchanged.
// Its words are in text/enemies/scorched_soot_gull.txt.
export const SCORCHED_SOOT_GULL = {
  ...SOOT_GULL,
  name: 'SCORCHED SOOT GULL',
  textFile: 'enemies/scorched_soot_gull.txt',
  area: 'embers',
  sprite: { rows: SOOT_GULL.sprite.rows, palette: heatPalette(SOOT_GULL.sprite.palette) },
  maxHp: 52100, // (draft, 29 Nov 2026) Patrick, the ember lands: 'emberlands enemys need buff health attack and attack patterns': x1.1, was 47400. Earlier: // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 35100. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 25100.
  damage: 183, // (draft, 29 Nov 2026) the ember lands buff: x1.05, was 174. Earlier: // 29 Nov 2026 (Flint Pits too weak): x1.22, was 143. Earlier: // 29 Nov 2026 (second step): was 135.
  difficulty: { density: 2.3, speed: 1.66 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.95.
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.4, delay: 1.4 },
  // (draft, 29 Nov 2026) Its own two attacks (src/battle/attacks/scorched.js) and two of the ordinary one's.
  // (Its EXP stays as it was: chapter 6 already ends well past LV 80 on a full clear, tools/ch6Count.html.)
  patterns: [
    { name: 'scGullMob', weight: 3 },
    { name: 'scGullCircle', weight: 3 },
    { name: 'sootEmbers', weight: 2 },
    { name: 'sootShake', weight: 2 },
  ],
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4490 / 30): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 9810, coins: 31 },
  drops: [{ item: 'smouldering_quill', chance: 0.4 }],
};
