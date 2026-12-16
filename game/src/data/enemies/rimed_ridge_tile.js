import { RIMED_RIDGE_TILE_PALETTE, RIMED_RIDGE_TILE_SPRITE, RIMED_RIDGE_TILE_ANIM } from '../art/ch7WallsMonsters.js';


// (draft, 15 Dec 2026) The RIMED RIDGE TILE's numbers: the River Road's scowling roof tile, met again on the castle's
// walls after the rite, with frost in its eyebrows and an icicle off its chin. Put on the roof to glare bad luck away;
// bad luck has arrived anyway and it is taking that personally. Chapter 7, area 13 (the castle walls): cw_3 first,
// the keep's forecourt later; a sliding hazard (not a fight) on the inner wall and the second roof run.
// Its words are in text/enemies/rimed_ridge_tile.txt; its own three attacks in src/battle/attacks/castleWallsMonsters.js.
export const RIMED_RIDGE_TILE = {
  name: 'RIMED RIDGE TILE',
  textFile: 'enemies/rimed_ridge_tile.txt',
  area: 'castlewalls',
  sprite: { rows: RIMED_RIDGE_TILE_SPRITE, palette: RIMED_RIDGE_TILE_PALETTE },
  anim: RIMED_RIDGE_TILE_ANIM,
  feel: { .feel, color: '#a6b2c0' },
  // (draft) The walls' fight song "Cold Feet" (`castleWallsBattle`). The walls have no fight background of their own
  // yet, so it keeps the shake's wrecked-fair one (provisional) until one is drawn.
  music: 'castleWallsBattle',
  backdrop: 'festival',
  // The walls' table (notes/docs/chapter-7-area13-castle-walls.md): one step over the Spinning Top (82,800 / 232).
  maxHp: 84000,
  damage: 233,
  difficulty: { density: 2.0, speed: 1 },
  secondWind: { below: 0.5, density: 0.45, delay: 1.6 },

  patterns: [
    { name: 'rimeTileSlide', weight: 3, kind: 'gaps' },
    { name: 'rimeTileWall', weight: 3, kind: 'gaps' },
    { name: 'rimeTileSleet', weight: 3, kind: 'aimed' },
  ],

  talk: [
    { name: 'Inspect' },
    { name: 'Scowl back', calm: 30 },
    { name: 'Agree about the weather', calm: 35 },
    { name: 'Knock the icicle off', calm: 35, once: true },
    // (Backfires.)
    { name: 'Say the frost suits it', calm: -15, once: true },
  ],

  rewards: { exp: 8700, coins: 32 },
  // A sliver of the frost off its brow (src/data/items.js).
  drops: [{ item: 'rime_shard', chance: 0.4 }],
};
