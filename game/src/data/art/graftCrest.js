// The graft crest and the team-ups' props (draft, 6 Dec 2026; chunk A of notes/docs/skills-ch7-wave2.md).
//
// The crest: two short branch-ends angled together, bound by three turns of gold twine (grafting tape) on one
// stock, inside a rounded diamond. Each branch-end is tipped in that member's colour; a trio crest has a third
// branch-end coming down from the top. Lit in halves on the skill tree (src/ui/graftStars.js): a tip lights
// when its member has learnt their half, the twine when all of them have.
//
// Letters: k outline, f the diamond's dark inside, w / W the wood (light / shadow), g / G / h the twine
// (gold / glint / shade), a / b / c the tips (the members, in the order the team-up lists them).

import { makeSprite } from '../../engine/sprite.js';

export const CREST_PAIR = [
  '....kkk....',
  '...kfffk...',
  '..kafffbk..',
  '.kfawfwbfk.',
  'kfffwwwfffk',
  'kffhgGghffk',
  'kfffWwWfffk',
  '.kfhgGghfk.',
  '..kfWwWfk..',
  '...khGhk...',
  '....kkk....',
];

export const CREST_TRIO = [
  '....kkk....',
  '...kfcfk...',
  '..kafcfbk..',
  '.kfawwwbfk.',
  'kfffwwwfffk',
  'kffhgGghffk',
  'kfffWwWfffk',
  '.kfhgGghfk.',
  '..kfWwWfk..',
  '...khGhk...',
  '....kkk....',
];

// The tips' colours: hero orange, Ves violet, Bramble rust (the plan's).
export const TIP_COLORS = { hero: '#ff8c1a', vesper: '#9a7ad8', bramble: '#e0662c' };
export const GRAFT_GOLD = '#e8c35a';

const LIT = { k: '#b8862e', f: '#24163a', w: '#a8743e', W: '#6a4422', g: GRAFT_GOLD, G: '#fff2b0', h: '#9a7428' };
const DARK = { k: '#4a3f6a', f: '#0b0718', w: '#3b335e', W: '#2a2348', g: '#5a5070', G: '#6a6088', h: '#3b335e' };
const TIP_DARK = '#3b335e';

const cache = new Map();
// The crest for `members` (ids, as a team-up lists them). `lit` says which tips are lit (a set or array of ids;
// leave it out for all), `twine` whether the twine and outline are lit (all learnt). `dim`: the whole crest
// greyed (a team-up that can't be used right now).
export function crestSprite(members, { lit = null, twine = true, dim = false } = {}) {
  const on = lit ? new Set(lit) : new Set(members);
  const key = `${members.join('+')}|${[...on].sort().join(',')}|${twine}|${dim}`;
  if (!cache.has(key)) {
    const base = dim ? DARK : twine ? LIT : { ...DARK, f: '#140b2a' };
    const palette = { ...base };
    ['a', 'b', 'c'].forEach((letter, i) => {
      const id = members[i];
      if (!id) return;
      palette[letter] = !dim && on.has(id) ? TIP_COLORS[id] : TIP_DARK;
    });
    cache.set(key, makeSprite(members.length > 2 ? CREST_TRIO : CREST_PAIR, palette));
  }
  return cache.get(key);
}

// The crest as a 9x9 one-colour command icon (src/data/art/icons.js style), for the TEAM button.
export const CREST_ICON = [
  '....#....',
  '...#.#...',
  '..#.#.#..',
  '.#..#..#.',
  '#..###..#',
  '.#.#.#.#.',
  '..#####..',
  '...#.#...',
  '....#....',
];

// ---- props the team-ups use (drawn at the sprites' own pixel size, scaled 2 like them) ----

// The bird from SHAKE THE TREE, back and furious: two flaps of its wings, and a dive. Palette below.
export const BIRD_PALETTE = { k: '#1a1020', b: '#7a5a3a', B: '#5a3e24', w: '#e8dcc0', o: '#ff9a2a', r: '#d83a3a', e: '#ffffff' };
export const BIRD_FRAMES = {
  up: [
    '.k.....k..',
    'kbk...kBk.',
    'kbbk.kBBk.',
    '.kbbkbBk..',
    '..kbbbbkk.',
    '.kbbbebkok',
    'kBbbwwbkk.',
    '.kkbwwk...',
    '...kkk....',
  ],
  down: [
    '..........',
    '...kkkk...',
    '..kbbbbkk.',
    '.kbbbbebok',
    'kBbbwwbkk.',
    'kbbkwwk...',
    'kbk.kk....',
    '.k........',
    '..........',
  ],
  dive: [
    '...kk.....',
    '..kbbk....',
    '..kbbbk...',
    '.kbbbbBk..',
    '.kbwbbBk..',
    '..kwwbbk..',
    '..kkbebk..',
    '...kkok...',
    '....kk....',
  ],
};

// A brown-paper parcel tied with string.
export const PARCEL_PALETTE = { k: '#2a1a10', p: '#c89a5e', P: '#9a6e3a', s: '#f4ecdc' };
export const PARCEL = [
  '...ss...',
  '..s..s..',
  'kkkkkkkk',
  'kppsppPk',
  'kssssssk',
  'kppsppPk',
  'kPPsPPPk',
  'kkkkkkkk',
];

// An acorn, cup and all.
export const ACORN_PALETTE = { k: '#2a1a10', c: '#7a5a32', C: '#5a3e1e', n: '#c08a4e', N: '#8a5a2a' };
export const ACORN = [
  '.kk.',
  'kcCk',
  'kCck',
  'knNk',
  'knNk',
  '.kk.',
];

const props = new Map();
// One of the props above as a sprite (cached): propSprite(BIRD_FRAMES.up, BIRD_PALETTE).
export function propSprite(rows, palette) {
  if (!props.has(rows)) props.set(rows, makeSprite(rows, palette));
  return props.get(rows);
}
