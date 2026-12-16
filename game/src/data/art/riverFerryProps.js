// Props for Chapter 7's RIVER AND FERRY (area 4): the weir boards (a little wooden board in a stone slot on an
// island's bank, lifted or dropped to turn a current), the ferry (the flat old raft-boat everyone stands on) and
// a stand-in for the ferryman until his own sprite is drawn. Drawn with ashProps.js's painter (its palette, so
// the same characters), 16 pixels to a tile, standing on the bottom edge and centred over the footprint. Every
// id starts `rfy_`. (draft, 6 Dec 2026)
//
// THE WEIR BOARD (`rfy_weir`, 1 tile, solid): two granite cheeks with a groove cut down each, a stone sill
// between them, and an oak board bound with iron sitting in the grooves, a rope loop on top to lift it by.
//   rfy_weir         DROPPED: the board seated on the sill, the water held back behind it (a dark wet line,
//                    nothing coming through). A lever prop: `{ sprite: 'rfy_weir', lever: 'name' }`.
//   rfy_weir_on      LIFTED: the board hauled up the grooves and pinned there with a wooden peg, white water
//                    pouring through the slot underneath.
//   animations       'rfy_weir_running' (lifted, the water moving: riverFerry.js plays it while it's up),
//                    'rfy_weir_lift' (down to up, 4 frames) and 'rfy_weir_drop' (up to down).
// Put it on the island's edge, by the water whose current it turns.
//
// THE FERRY (`rfy_ferry`, 48 x 38): riverFerry.js draws it (it moves), but it can stand as a prop too where it's
// only tied up in a scene. Planks running its length, a low rail along the back and short rails at each end,
// a coil of mooring rope and a cleat at the bow (west), the worn stern board at the east end where the ferryman
// stands with his pole. `RFY_FERRY_SHAPE` says where the deck is in the picture.
//
// THE FERRYMAN STAND-IN (`rfy_ferryman_stub`, 16 x 30): a plain figure in a straw hat leaning on a pole, used
// only until the river folk's otter ferryman exists.

import { AR_PALETTE, Grid, roll } from './ashProps.js';

export const RFY_PALETTE = AR_PALETTE;

const OUT = '#2a1e22';
const STONE = ['#5e5852', '#7a746c', '#98928a', '#b6b0a6', '#d2ccc2'];
const MOSS = ['#4e7a3c', '#6c9a4e'];
const OAK = ['#3a2618', '#56391f', '#714c2b', '#8e6339', '#a87a4a'];
const IRON = ['#2c2a2e', '#4a474e', '#6a6670'];
const ROPE = ['#7e5e34', '#a8844e', '#cfae76'];
const WATER = ['#2f5e74', '#3f7f99', '#5aa0b8', '#8cc8d8', '#d8f0f6', '#ffffff'];
const PETAL = ['#f9a9c6', '#ffc6da'];
const DECK = ['#5a3e26', '#6e4c2e', '#80593a', '#946a44', '#a87c52', '#bc9064'];
const STRAW = ['#9a7a3a', '#c4a056', '#e2c47c'];
const CLOTH = ['#3e4a5a', '#56647a', '#6e7e94'];

// --- The weir board ---
// `lift` 0 (seated) to 10 (pinned up); `water` 0 none, 1..3 the water through the slot (which frame).
function weir(lift, water) {
  const g = new Grid(16, 28);
  // The water behind (to the back), a strip of it showing over the sill between the cheeks.
  g.rect(3, 9, 10, 4, WATER[1]);
  g.rect(3, 9, 10, 1, WATER[0]);
  // The sill: a slab of granite across the bottom of the slot.
  g.rect(2, 23, 12, 4, STONE[2]);
  g.rect(2, 23, 12, 1, STONE[3]);
  g.rect(2, 26, 12, 1, STONE[1]);
  // The water through the slot when the board is up: a white tongue over the sill, spray at its foot.
  if (water) {
    g.rect(4, 13, 8, 11, WATER[2]);
    for (let y = 13; y < 24; y++) {
      for (let x = 4; x < 12; x++) {
        const k = (y * 3 + x * 5 + water * 4) % 7;
        if (k === 0) g.set(x, y, WATER[4]);
        else if (k === 3) g.set(x, y, WATER[3]);
      }
    }
    // The tongue going over the sill's lip, and the spray below it.
    g.rect(4, 23, 8, 1, WATER[4]);
    for (let i = 0; i < 6; i++) g.set(3 + Math.round(roll(i + water * 11) * 10), 24 + (i + water) % 3, i % 2 ? WATER[5] : WATER[4]);
    g.set(5 + (water % 3) * 2, 15 + water, PETAL[0]);
  } else {
    // Held back: a dark wet line along the sill and a bead or two of seep.
    g.rect(4, 22, 8, 1, WATER[0]);
    g.set(6, 23, WATER[2]);
    g.set(10, 23, WATER[2]);
  }
  // The board: oak planks with an iron band, sitting in the grooves.
  const top = 14 - lift;
  g.rect(4, top, 8, 9, OAK[2]);
  for (let y = top; y < top + 9; y += 3) g.rect(4, y, 8, 1, OAK[1]);
  g.rect(4, top, 8, 1, OAK[3]);
  g.rect(4, top + 4, 8, 1, IRON[1]);
  g.set(5, top + 4, IRON[2]);
  g.set(10, top + 4, IRON[2]);
  g.set(7, top + 2, OAK[4]);
  g.set(9, top + 7, OAK[0]);
  // The rope loop on top to lift it by.
  g.set(6, top - 1, ROPE[1]);
  g.set(9, top - 1, ROPE[1]);
  g.rect(6, top - 3, 4, 1, ROPE[2]);
  g.set(6, top - 2, ROPE[1]);
  g.set(9, top - 2, ROPE[1]);
  // The granite cheeks either side, with the groove down their inner faces.
  for (const x of [0, 12]) {
    g.rect(x, 4, 4, 23, STONE[1]);
    g.rect(x, 4, 4, 1, STONE[3]);
    g.rect(x + 1, 5, 2, 20, STONE[2]);
    g.rect(x === 0 ? 3 : 12, 6, 1, 18, STONE[0]);
    g.set(x + 1, 8 + (x ? 5 : 0), STONE[3]);
    g.set(x + 2, 17 - (x ? 4 : 0), STONE[0]);
    // Capped, with a bit of moss on the cap and at the foot.
    g.rect(x, 3, 4, 1, STONE[4]);
    g.set(x + (x ? 0 : 3), 4, MOSS[1]);
    g.set(x + 1, 25, MOSS[0]);
    g.set(x + 2, 26, MOSS[1]);
  }
  // Pinned up: a wooden peg through both cheeks under the board.
  if (lift >= 8) {
    g.rect(0, top + 9, 16, 1, OAK[3]);
    g.set(0, top + 9, OAK[1]);
    g.set(15, top + 9, OAK[1]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- The ferry ---
export const RFY_FERRY_SHAPE = { width: 48, height: 38, deckTop: 8, deckBottom: 30, sternX: 36 };
function ferry() {
  const g = new Grid(48, 38);
  // The hull's side, seen from the front, and its shadow on the water.
  g.rect(1, 30, 46, 5, DECK[0]);
  g.rect(1, 30, 46, 1, DECK[2]);
  g.rect(2, 35, 44, 1, '#1e3442');
  for (let x = 4; x < 46; x += 9) g.set(x, 32, DECK[1]);
  // The deck: planks running its length, seams, nails, the middle worn pale by feet.
  g.rect(1, 8, 46, 22, DECK[2]);
  for (let row = 0; row < 7; row++) {
    const y = 8 + row * 3 + (row > 3 ? 1 : 0);
    g.rect(1, y, 46, 1, DECK[1]);
    const shift = Math.floor(roll(row) * 20);
    g.set(1 + ((shift + 17) % 44), y + 1, DECK[0]);
    g.set(1 + ((shift + 39) % 44), y + 2, DECK[0]);
    for (let x = 3; x < 46; x += 11) g.set(x + (row % 2), y + 1, IRON[2]);
  }
  for (let y = 12; y < 28; y++) for (let x = 12; x < 34; x++) if (roll(x * 7 + y * 13) > 0.72) g.set(x, y, DECK[4]);
  g.rect(14, 18, 16, 1, DECK[5]);
  // The ends: squared off, a little upturned at the bow (west).
  g.rect(0, 9, 1, 21, DECK[1]);
  g.rect(47, 9, 1, 21, DECK[1]);
  g.rect(1, 7, 3, 2, DECK[3]);
  // The stern board where the ferryman stands: a raised, darker board worn into a dip.
  g.rect(36, 10, 10, 18, DECK[1]);
  g.rect(36, 10, 10, 1, DECK[3]);
  g.oval(41, 21, 3, 2, DECK[0]);
  g.set(40, 20, DECK[3]);
  // A low rail along the back (north) edge, on posts, and short rails at each end.
  for (const x of [2, 13, 24, 35, 45]) g.rect(x, 2, 2, 7, OAK[1]);
  g.rect(1, 2, 46, 2, OAK[3]);
  g.rect(1, 2, 46, 1, OAK[4]);
  for (const x of [1, 45]) {
    g.rect(x, 22, 2, 8, OAK[1]);
    g.rect(x, 16, 2, 7, OAK[2]);
  }
  g.rect(0, 15, 3, 1, OAK[4]);
  g.rect(45, 15, 3, 1, OAK[4]);
  // The bow's cleat and a coil of mooring rope.
  g.rect(4, 11, 4, 2, IRON[1]);
  g.oval(9, 24, 4, 2, ROPE[1]);
  g.oval(9, 24, 2, 1, ROPE[0]);
  g.set(7, 23, ROPE[2]);
  g.set(11, 25, ROPE[2]);
  g.line(6, 12, 6, 22, ROPE[1]);
  // Petals blown into the corners.
  for (let i = 0; i < 9; i++) g.set(2 + Math.floor(roll(i * 5 + 1) * 44), 9 + Math.floor(roll(i * 9 + 2) * 20), PETAL[i % 2]);
  g.outline(OUT);
  return g.rows();
}

// --- The ferryman's stand-in: a figure in a straw hat on a pole ---
function ferrymanStub(f) {
  const g = new Grid(16, 30);
  // The pole, leaning, and his hands on it.
  g.line(13, 0, 10, 29, OAK[2]);
  g.line(14, 0, 11, 29, OAK[1]);
  // Body: a plain grey-blue coat, short legs.
  g.rect(4, 15, 7, 10, CLOTH[1]);
  g.rect(4, 15, 2, 10, CLOTH[0]);
  g.rect(5, 25, 2, 4, CLOTH[0]);
  g.rect(8, 25, 2, 4, CLOTH[0]);
  g.rect(9, 18, 3, 2, CLOTH[2]);
  // Head under a wide straw hat.
  g.oval(7, 12, 3, 3, '#8a6a4e');
  g.rect(1, 8 + f, 13, 2, STRAW[1]);
  g.rect(4, 5 + f, 7, 3, STRAW[2]);
  g.rect(1, 9 + f, 13, 1, STRAW[0]);
  g.outline(OUT);
  return g.rows();
}

const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));

export const RFY_PROP_SPRITES = {
  rfy_weir: weir(0, 0),
  rfy_weir_on: weir(10, 1),
  rfy_ferry: ferry(),
  rfy_ferryman_stub: ferrymanStub(0),
};

// --- Animations (named after the export: RFY_WEIR_RUNNING_SPRITES is 'rfy_weir_running') ---
export const RFY_WEIR_RUNNING_SPRITES = frames([1, 2, 3].map((w) => weir(10, w)));
export const RFY_WEIR_LIFT_SPRITES = frames([weir(0, 0), weir(3, 0), weir(7, 1), weir(10, 2)]);
export const RFY_WEIR_DROP_SPRITES = frames([weir(10, 1), weir(7, 1), weir(3, 0), weir(0, 0)]);
export const RFY_FERRYMAN_STUB_SPRITES = frames([ferrymanStub(0), ferrymanStub(0), ferrymanStub(1), ferrymanStub(1)]);

export const RFY_FOOTPRINTS = { rfy_ferry: 3 };
