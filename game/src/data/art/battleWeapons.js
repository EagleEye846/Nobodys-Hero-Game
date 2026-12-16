// (draft, 13 Dec 2026) What the hero holds in battle, one drawing per weapon
// FAMILY (src/ui/gearFamilies.js): a sword for BLADES, a spear, a hammer, an
// axe, a bow, a staff and a shield. Every weapon in a family uses its family's
// drawing, recoloured from its name (src/battle/weaponLook.js: a "Bamboo Pike"
// gets a green shaft, a "Sarsen Maul" a stone head). The Fallen Star keeps its
// own drawing (partyBattle.js).
//
// Drawn the same pixel size as the party's sprites, like partyBattle.js: each
// one points straight up and `grip` is the pixel it's held by (it turns about
// that point; its tip is `grip.y` above it).
//
// The letters are what a recolour changes:
//   k outline          g glint (always near white)
//   m M n  the head: light, middle, shadow (the blade, the hammer's head, the shield's face)
//   w W    the wood: light and dark (handles, shafts, the bow, the staff)
//   a A    a trim: light and dark (a guard, a binding, a shield's rim, the staff's stone)
//   s      the bowstring (drawn by weaponLook.js, so it can be pulled back)

const K = '#120c1c';

export const FAMILY_ART = {
  // BLADES: the sword the hero has always held in battle.
  blade: {
    grip: { x: 3, y: 9.5 },
    palette: { k: K, m: '#eef3fa', M: '#b8c0d0', n: '#8a92a6', g: '#ffffff', a: '#c9a04a', A: '#8a6a2a', w: '#6b3f2a', W: '#4a2a1a' },
    rows: [
      '..kk..',
      '.kmMk.',
      '.kmMk.',
      '.kmMk.',
      '.kmMk.',
      '.kmMk.',
      '.kmMk.',
      '.kmMk.',
      'kaaaAk',
      '.kwWk.',
      '.kwWk.',
      '..kk..',
    ],
  },
  // SPEARS: a leaf-shaped head on a long shaft, bound under the head. Held two
  // thirds of the way down, so it reaches well out in front.
  spear: {
    grip: { x: 2, y: 14 },
    palette: { k: K, m: '#eef3fa', M: '#b8c0d0', n: '#7a8296', g: '#ffffff', a: '#d84a4a', A: '#8a2a2a', w: '#a8784a', W: '#6b4a2a' },
    rows: [
      '..k..',
      '.kgk.',
      '.kmk.',
      'kmmMk',
      'kmmMk',
      'kmMnk',
      '.kMk.',
      '.kak.',
      '.kAk.',
      '.kak.',
      '.kwk.',
      '.kwk.',
      '.kWk.',
      '.kwk.',
      '.kwk.',
      '.kwk.',
      '.kWk.',
      '.kwk.',
      '.kwk.',
      '..k..',
    ],
  },
  // HAMMERS: a heavy block head with iron bands round its ends, on a stout
  // handle with a leather wrap where it's held.
  hammer: {
    grip: { x: 4, y: 12 },
    palette: { k: K, m: '#c8c4bc', M: '#9a968e', n: '#5e5a58', g: '#f4f0e8', a: '#7a8296', A: '#4a4e60', w: '#8a5a32', W: '#5a3a1e' },
    rows: [
      '.kkkkkkk.',
      'kagmmmMAk',
      'kammmmMAk',
      'kammmMMAk',
      'kaMMMMnAk',
      '.kkkwkkk.',
      '...kwk...',
      '...kWk...',
      '...kwk...',
      '...kwk...',
      '...kWk...',
      '...kAk...',
      '...kak...',
      '...kAk...',
      '....k....',
    ],
  },
  // AXES: a hatchet, its blade facing forward (Bramble's shape, in steel).
  axe: {
    grip: { x: 1, y: 10.5 },
    palette: { k: K, m: '#e6ecf4', M: '#8a8296', n: '#5a5468', g: '#ffffff', a: '#8a8296', A: '#5a5468', w: '#8a5a32', W: '#5a3a1e' },
    rows: [
      'kkkkkk..',
      'knkMMmk.',
      'knkMMmmk',
      'knkMMmmk',
      'kkkMMmk.',
      'kwkkkk..',
      'kwk.....',
      'kwk.....',
      'kWk.....',
      'kwk.....',
      'kwk.....',
      'kWk.....',
      'kkk.....',
    ],
  },
  // BOWS: the stave seen side on, its belly towards the enemy and its tips
  // back towards the hero, a binding where it's held. The string goes from tip
  // to tip on the hero's side (weaponLook.js draws it, pulled back or not).
  bow: {
    grip: { x: 4, y: 6.5 },
    string: { top: { x: 1, y: 1 }, bottom: { x: 1, y: 12 } },
    palette: { k: K, m: '#eef3fa', M: '#b8c0d0', n: '#7a8296', g: '#ffffff', a: '#d8c8a0', A: '#8a7a5a', w: '#b07a44', W: '#6b4a2a', s: '#d8d0c0' },
    rows: [
      '.kk...',
      'kwWk..',
      '.kwk..',
      '..kwk.',
      '...kwk',
      '...kWk',
      '...kak',
      '...kAk',
      '...kWk',
      '...kwk',
      '..kwk.',
      '.kwk..',
      'kwWk..',
      '.kk...',
    ],
  },
  // STAFFS: a long staff with a stone set in its crook at the top and a cap on
  // its foot. Held near the middle, so it twirls about the hand.
  staff: {
    grip: { x: 2, y: 13 },
    palette: { k: K, m: '#eef3fa', M: '#b8c0d0', n: '#7a8296', g: '#ffffff', a: '#7fd0ff', A: '#3f8fd0', w: '#9a6a3a', W: '#5a3a1e' },
    rows: [
      '.kkk.',
      'kgaak',
      'kaaAk',
      'kWAWk',
      '.kWk.',
      '.kwk.',
      '.kwk.',
      '.kWk.',
      '.kwk.',
      '.kwk.',
      '.kMk.',
      '.kwk.',
      '.kwk.',
      '.kWk.',
      '.kwk.',
      '.kwk.',
      '.kWk.',
      '.kwk.',
      '.kMk.',
      '..k..',
    ],
  },
  // SHIELDS: a heater shield face on, a rim round it and a boss in the middle.
  // Held by its middle, so it stays in front of him.
  shield: {
    grip: { x: 3.5, y: 5.5 },
    over: true,
    palette: { k: K, m: '#b07a44', M: '#8a5a32', n: '#5a3a1e', g: '#eef3fa', a: '#b8c0d0', A: '#7a8296', w: '#8a5a32', W: '#5a3a1e' },
    rows: [
      'kkkkkkk.',
      'kaaaaAk.',
      'kammMAk.',
      'kamgMAk.',
      'kammMAk.',
      'kamMnAk.',
      'kaMMnAk.',
      '.kaMAk..',
      '.kaMAk..',
      '..kAk...',
      '...k....',
    ],
  },
  // (13 Dec 2026, round two) FISTS: a gauntlet on his hand, knuckles at the top,
  // the cuff at the bottom. Drawn over the hand, turned the way the arm points.
  fists: {
    grip: { x: 2, y: 4 },
    over: true,
    palette: { k: K, m: '#d8dee8', M: '#9aa2b4', n: '#5a6274', g: '#ffffff', a: '#8a5a32', A: '#5a3a1e', w: '#8a5a32', W: '#5a3a1e' },
    rows: [
      '.kkk.',
      'kgmgk',
      'kmmMk',
      'kmmMk',
      'kMMnk',
      'kaaAk',
      'kaaAk',
      '.kkk.',
    ],
  },
  // STAFFS, lanterns: a short pole with an iron cap; the lantern itself
  // (LANTERN_HANG below) hangs from its tip and swings on its own.
  lantern: {
    grip: { x: 1, y: 9 },
    hang: true,
    palette: { k: K, m: '#eef3fa', M: '#b8c0d0', n: '#7a8296', g: '#ffffff', a: '#5a5e6e', A: '#34364a', w: '#8a5a32', W: '#5a3a1e', y: '#ffd25e', Y: '#fff2a0' },
    rows: [
      '.k.',
      'kak',
      'kAk',
      'kwk',
      'kwk',
      'kWk',
      'kwk',
      'kwk',
      'kWk',
      'kwk',
      'kwk',
      'kWk',
      '.k.',
    ],
  },
  // STAFFS, bells: a hand bell, the handle in his fist, the mouth at the far
  // end with the clapper showing.
  bell: {
    grip: { x: 3, y: 8 },
    palette: { k: K, m: '#f4cc80', M: '#c08a3a', n: '#7a5226', g: '#fff4d0', a: '#7a5226', A: '#4a3018', w: '#6b3f2a', W: '#4a2a1a' },
    rows: [
      'kkkkkkk',
      'kmgmmMk',
      'kmmmMnk',
      '.kmmMk.',
      '.kmmMk.',
      '..kMk..',
      '..kak..',
      '..kwk..',
      '..kwk..',
      '..kWk..',
      '...k...',
    ],
  },
  // STAFFS, tomes: a thick old book shut, held by its bottom edge (pages on the right).
  tome: {
    grip: { x: 3, y: 6.5 },
    palette: { k: K, m: '#8a3a3a', M: '#5a2424', n: '#3a1616', g: '#f0c050', a: '#f0c050', A: '#a87a20', w: '#6b3f2a', W: '#4a2a1a', p: '#f4ecd8', s: '#a89a80' },
    rows: [
      'kkkkkk.',
      'kammmpk',
      'kammmpk',
      'kamgmpk',
      'kammmpk',
      'kammmpk',
      'kaMMMpk',
      'kkkkkkk',
    ],
  },
  // ...and flung open, shown to the enemy.
  tomeOpen: {
    grip: { x: 5.5, y: 6 },
    palette: { k: K, m: '#8a3a3a', M: '#5a2424', n: '#3a1616', g: '#f0c050', a: '#f0c050', A: '#a87a20', w: '#6b3f2a', W: '#4a2a1a', p: '#f4ecd8', s: '#a89a80' },
    rows: [
      '.kkkk.kkkk.',
      'kppppkppppk',
      'kpsspkpsspk',
      'kppppkppppk',
      'kpsspkpsspk',
      'kppppkppppk',
      'kmmmmkmmmmk',
      '.kkkkkkkkk.',
    ],
  },
  // STAFFS, trumpets: the bell of it at the far end, the valves in the middle,
  // the mouthpiece in his hand.
  trumpet: {
    grip: { x: 2, y: 8 },
    palette: { k: K, m: '#fff0a0', M: '#e0b040', n: '#a07820', g: '#ffffff', a: '#c8c4bc', A: '#8e8a84', w: '#e0b040', W: '#a07820' },
    rows: [
      'kkkkkk',
      'kmgmMk',
      '.kmMk.',
      '..kmk.',
      '..kmk.',
      '.kkmkk',
      '.kaaak',
      '.kkmkk',
      '..kmk.',
      '..kMk.',
      '...k..',
    ],
  },
  // Bramble's oars: a broad blade on a long shaft, a painted band under the blade.
  oar: {
    grip: { x: 2, y: 15 },
    palette: { k: K, m: '#c8a878', M: '#a8844e', n: '#6b4a2a', g: '#e8d0a8', a: '#d84a4a', A: '#8a2a2a', w: '#a8784a', W: '#6b4a2a' },
    rows: [
      '.kkk.',
      'kgmMk',
      'kmmMk',
      'kmmMk',
      'kmmMk',
      'kmmnk',
      '.kak.',
      '.kAk.',
      '.kwk.',
      '.kwk.',
      '.kWk.',
      '.kwk.',
      '.kwk.',
      '.kWk.',
      '.kwk.',
      '.kwk.',
      '.kWk.',
      '.kwk.',
      '..k..',
    ],
  },
};

// The lantern hanging from the lantern pole's tip (drawn upright, swinging
// on its ring): its cap, the glass (y) and the flame (Y).
export const LANTERN_HANG = {
  ring: { x: 2, y: 0 },
  rows: [
    '..k..',
    '.kak.',
    'kkkkk',
    'kyYyk',
    'kYgYk',
    'kyYyk',
    'kkkkk',
    '.kAk.',
    '..k..',
  ],
};

// The arrow the bow looses, flat (pointing right): its head, shaft and
// feathers. Drawn on the string while it's pulled, then flying.
export const ARROW = {
  palette: { k: K, m: '#eef3fa', M: '#8a92a6', w: '#c8a070', f: '#f4ecd8', F: '#d84a4a' },
  rows: [
    'fF.......kk.',
    '.fwwwwwwwmMk',
    'fF.......kk.',
  ],
};
