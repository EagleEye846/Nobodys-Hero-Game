// Monsters of THE CASTLE WALLS (chapter 7, area 13, rooms cw_*). (draft, 15 Dec 2026)
//
// RIMED RIDGE TILE: the River Road's scowling ridge tile (ch7TownMonsters.js), the same picture with the night's frost
// on it: the clay a colder grey, rime along every top edge (its horns, its brow shelf, the top of its face), frost in
// its eyebrows, and an icicle hanging off its chin. Built from the road one's frames, so every pose matches.
// (Old Bullseye, Rain Chain, Cloud Pine, the Parade Cat and the Stand-In come later, in this file.)

import { RIDGE_TILE_PALETTE, RIDGE_TILE_SPRITE, RIDGE_TILE_ANIM } from './ch7TownMonsters.js';

// Its own colours: the clay cooled, and two whites for the rime (letters the road tile doesn't use).
export const RIMED_RIDGE_TILE_PALETTE = {
  ...RIDGE_TILE_PALETTE,
  t: '#7c8796',
  T: '#a6b2c0',
  S: '#4d5664',
  m: '#6f8e6a',
  M: '#9ab8a0',
  I: '#e6f2fa',
  J: '#ffffff',
  j: '#9cc4e0',
};

const roll = (n) => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };

// Rime on one frame: every clay pixel with open air (or its outline) straight above gets a white; the brow shelves'
// light line goes white; and an icicle hangs from the middle of the face plate's lower edge.
function rime(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const g = rows.map((row) => [...row]);
  const clay = (c) => c === 't' || c === 'T' || c === 'S' || c === 'm' || c === 'M';
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) {
    if (!clay(rows[y][x])) continue;
    const above = rows[y - 1][x];
    const open = (yy) => yy < 0 || rows[yy][x] === '.';
    if (above === '.' || (above === 'k' && open(y - 2))) {
      // Not on the run of ridge tiles it sits on (the bottom rows): only on the creature.
      if (y > h - 8) continue;
      g[y][x] = roll(x * 7.1 + y * 3.3) < 0.3 ? 'J' : 'I';
      if (y + 1 < h && clay(rows[y + 1][x]) && roll(x * 2.9 + y) < 0.35) g[y + 1][x] = 'I';
    } else if (rows[y][x] === 'T' && above === 'S' && roll(x + y * 5) < 0.5) g[y][x] = 'I';
  }
  // The icicle off its chin: find the face plate's lowest outline pixel near the middle.
  const mid = Math.floor(w / 2);
  for (let y = h - 9; y > h / 2; y--) {
    if (rows[y][mid] === 'k' && clay(rows[y - 1][mid])) {
      const len = 4;
      for (let k = 0; k < len; k++) {
        if (y + 1 + k >= h) break;
        g[y + 1 + k][mid] = k === len - 1 ? 'J' : 'I';
        if (k < 2) g[y + 1 + k][mid + 1] = 'j';
      }
      break;
    }
  }
  return g.map((row) => row.join(''));
}

// Every frame list in an animation table, rimed (colour lists like `chips` stay as they are).
function rimeAll(v) {
  if (Array.isArray(v)) {
    if (v.length && typeof v[0] === 'string') return v[0].startsWith('#') ? v : rime(v);
    return v.map(rimeAll);
  }
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'fps' ? x : rimeAll(x)]));
  return v;
}

export const RIMED_RIDGE_TILE_SPRITE = rime(RIDGE_TILE_SPRITE);
export const RIMED_RIDGE_TILE_ANIM = { ...rimeAll(RIDGE_TILE_ANIM), chips: ['#7c8796', '#e6f2fa', '#a6b2c0'] };
