import { WOBBLEPOT_PALETTE, WOBBLEPOT_SPRITE, WOBBLEPOT_ANIM } from '../art/wobblepot.js';

// (draft, 24 Nov 2026) The WOBBLEPOT's numbers: a glazed pot from the Kilnworks' last firing, crazed all
// over, the fire still glowing inside it. No feet: it wobbles about like a pot left spinning on the
// wheel. (It was called Crackpot in the plan; Patrick renamed it, 23-24 Nov.) Its words are in
// text/enemies/wobblepot.txt.
export const WOBBLEPOT = {
  name: 'WOBBLEPOT',
  gait: 'waddle',
  textFile: 'enemies/wobblepot.txt',
  area: 'ashroad',
  sprite: { rows: WOBBLEPOT_SPRITE, palette: WOBBLEPOT_PALETTE },
  anim: WOBBLEPOT_ANIM,
  // Hit, green china chips; idle, embers lift out of its cracks; a glint before it goes; beaten, it shatters.
  feel: { hit: 'china', idle: 'embers', windup: 'glint', at: [0.5, 0.3], color: '#ff8a2a', defeat: 'shards' },
  // "What the Fire Left" (ashBattleRiffTheme.js): the grey stretch's fight song (draft).
  music: 'ashBattleRiff',
  maxHp: 19000, // 29 Nov 2026 (Patrick: later chapter 6 enemies harder, past Old No. 2): was 14600.
  damage: 122, // 29 Nov 2026 (Patrick: later chapter 6 enemies harder, past Old No. 2): was 116.

  difficulty: { density: 2.3, speed: 1.95 },
  encore: { at: 0.72, seconds: 5.3, density: 0.8 },
  // 27 Nov 2026 (draft): a second of its own attacks layered on top from the start (chapter 6's monsters climb: they
  // had grown easier to dodge than the Ash Road's).
  secondWind: { below: 1.01, density: 0.45, delay: 1.5 },
  battlePos: { x: 214, y: 50 },

  patterns: [
    { name: 'wobShards', weight: 3 },
    { name: 'wobGlaze', weight: 3 },
    { name: 'wobWheel', weight: 3 },
    { name: 'wobLid', weight: 2 },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Steady it', calm: 40 },
    { name: 'Praise the glaze', calm: 35 },
    { name: 'Hum a work song', calm: 30 },
  ],

  // (Two-thirds of the plan's 6,200.)
  // (28 Nov 2026, draft) EXP x1.05 and a coin more (was 4180 / 22): fewer monsters in the busiest rooms, the same levels.
  rewards: { exp: 5050, coins: 23 },

  // A shard of its own glaze, sea-green and warm (src/data/items.js).
  drops: [{ item: 'lucky_shard', chance: 0.4 }],
};
