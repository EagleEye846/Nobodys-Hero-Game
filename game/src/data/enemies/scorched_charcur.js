import { CHARCUR } from './charcur.js';
import { heatPalette } from '../../battle/scorch.js';

// (draft, 25 Nov 2026) The SCORCHED CHARCUR: the ember lands' own copy of the charcur
// from the Ash Road, hotter-coloured and tougher, so the area is still worth fighting at LV 71 to 80.
// (29 Nov 2026) Two attacks of its own now (src/battle/attacks/scorched.js) beside two of the ordinary one's. The ordinary one is unchanged.
// Its words are in text/enemies/scorched_charcur.txt.
export const SCORCHED_CHARCUR = {
  ...CHARCUR,
  name: 'SCORCHED CHARCUR',
  textFile: 'enemies/scorched_charcur.txt',
  area: 'embers',
  sprite: { rows: CHARCUR.sprite.rows, palette: heatPalette(CHARCUR.sprite.palette) },
  maxHp: 55600, // (draft, 29 Nov 2026) Patrick, the ember lands: 'emberlands enemys need buff health attack and attack patterns': x1.1, was 50500. Earlier: // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 37400. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 26700.
  damage: 187, // (draft, 29 Nov 2026) the ember lands buff: x1.05, was 178. Earlier: // 29 Nov 2026 (Flint Pits too weak): x1.22, was 146. Earlier: // 29 Nov 2026 (second step): was 138.
  difficulty: { density: 1.9, speed: 1.46 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.72.
  // (draft, 29 Nov 2026) Its own two attacks (src/battle/attacks/scorched.js) and two of the ordinary one's.
  // (Its EXP stays as it was: chapter 6 already ends well past LV 80 on a full clear, tools/ch6Count.html.)
  patterns: [
    { name: 'scCharRun', weight: 3 },
    { name: 'scCharBoneSpin', weight: 3 },
    { name: 'charHowl', weight: 2 },
    { name: 'charDig', weight: 2 },
  ],
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4860 / 32): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 10620, coins: 33 },
  drops: [{ item: 'cinder_tag_collar', chance: 0.4 }],
};
