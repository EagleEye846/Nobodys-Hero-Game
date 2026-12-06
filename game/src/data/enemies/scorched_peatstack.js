import { PEATSTACK } from './peatstack.js';
import { heatPalette } from '../../battle/scorch.js';

// (draft, 25 Nov 2026) The SCORCHED PEATSTACK: the ember lands' own copy of the peatstack
// from the Ash Road, hotter-coloured and tougher, so the area is still worth fighting at LV 71 to 80.
// (29 Nov 2026) Two attacks of its own now (src/battle/attacks/scorched.js) beside two of the ordinary one's. The ordinary one is unchanged.
// Its words are in text/enemies/scorched_peatstack.txt.
export const SCORCHED_PEATSTACK = {
  ...PEATSTACK,
  name: 'SCORCHED PEATSTACK',
  textFile: 'enemies/scorched_peatstack.txt',
  area: 'embers',
  sprite: { rows: PEATSTACK.sprite.rows, palette: heatPalette(PEATSTACK.sprite.palette) },
  maxHp: 57800, // (draft, 29 Nov 2026) Patrick, the ember lands: 'emberlands enemys need buff health attack and attack patterns': x1.1, was 52500. Earlier: // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 38900. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 27800.
  damage: 190, // (draft, 29 Nov 2026) the ember lands buff: x1.05, was 181. Earlier: // 29 Nov 2026 (Flint Pits too weak): x1.22, was 148. Earlier: // 29 Nov 2026 (second step): was 140.
  difficulty: { density: 2.0, speed: 1.51 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.78.
  // (draft, 29 Nov 2026) Its own two attacks (src/battle/attacks/scorched.js) and two of the ordinary one's.
  // (Its EXP stays as it was: chapter 6 already ends well past LV 80 on a full clear, tools/ch6Count.html.)
  patterns: [
    { name: 'scPeatTopple', weight: 3 },
    { name: 'scPeatBellows', weight: 3 },
    { name: 'peatTurfs', weight: 2 },
    { name: 'peatSparks', weight: 2 },
  ],
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4680 / 34): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 10240, coins: 35 },
  drops: [{ item: 'ember_baked_bannock', chance: 0.4 }],
};
