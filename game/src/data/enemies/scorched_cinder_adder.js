import { CINDER_ADDER } from './cinder_adder.js';
import { heatPalette } from '../../battle/scorch.js';

// (draft, 25 Nov 2026) The SCORCHED CINDER ADDER: the ember lands' own copy of the cinder adder
// from the Ash Road, hotter-coloured and tougher, so the area is still worth fighting at LV 71 to 80.
// (29 Nov 2026) Two attacks of its own now (src/battle/attacks/scorched.js) beside two of the ordinary one's. The ordinary one is unchanged.
// Its words are in text/enemies/scorched_cinder_adder.txt.
export const SCORCHED_CINDER_ADDER = {
  ...CINDER_ADDER,
  name: 'SCORCHED CINDER ADDER',
  textFile: 'enemies/scorched_cinder_adder.txt',
  area: 'embers',
  sprite: { rows: CINDER_ADDER.sprite.rows, palette: heatPalette(CINDER_ADDER.sprite.palette) },
  maxHp: 53500, // (draft, 29 Nov 2026) Patrick, the ember lands: 'emberlands enemys need buff health attack and attack patterns': x1.1, was 48600. Earlier: // 29 Nov 2026 (Patrick, the Flint Pits: 'super super weak'): x1.35, was 36000. Earlier: // 29 Nov 2026 (Patrick: spells three-shot them, then 'a bit too much'): x1.4, was 25700.
  damage: 183, // (draft, 29 Nov 2026) the ember lands buff: x1.05, was 174. Earlier: // 29 Nov 2026 (Flint Pits too weak): x1.22, was 143. Earlier: // 29 Nov 2026 (second step): was 135.
  difficulty: { density: 2.2, speed: 1.61 }, // 29 Nov 2026 (Patrick: attacks too fast from the Downs on): speed x0.85, was 1.9.
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.5, delay: 1.4 },
  // (draft, 29 Nov 2026) Its own two attacks (src/battle/attacks/scorched.js) and two of the ordinary one's.
  // (Its EXP stays as it was: chapter 6 already ends well past LV 80 on a full clear, tools/ch6Count.html.)
  patterns: [
    { name: 'scAdderCoil', weight: 3 },
    { name: 'scAdderScissor', weight: 3 },
    { name: 'addrSlither', weight: 2 },
    { name: 'addrBask', weight: 2 },
  ],
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4860 / 32): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 10620, coins: 33 },
  drops: [{ item: 'glowing_liquorice', chance: 0.4 }],
};
