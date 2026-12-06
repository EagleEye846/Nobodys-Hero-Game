// Props for chapter 6's ASHWATER (area 6, rooms `rv_*`): the grey river valley under the camps. A signpost
// with every arm burnt blank but one, a drowned rowing boat full of ash, the knight's wading poles, Mother
// Lugg's house on stilts and Lugg herself, haul posts for her ferries, the towpath's mooring stones, the
// drowned chapel and its leaning tower, the great dead willow and its foot, the lock-keeper's cottage, its
// culvert and its broken gates, his painted sign, the viaduct's piers, the town's skyline across the
// meadows, its water gate, dead reeds and pollards, and in the eel house the keeper's oilskins on a peg.
// Drawn like ashProps.js (its painter and its palette). Every id starts `rv_`. (draft, 24 November 2026)

import { AR_PALETTE, Grid, roll, OUT, ASH, CHAR, STONE, RAG, WOOD, HOT } from './ashProps.js';

export const RV_PALETTE = AR_PALETTE;

const SLURRY = ['#423e39', '#55514b', '#6c675f', '#8a857d'];
const IRON = ['#141212', '#262222', '#3a3434', '#56504c', '#746c66'];
const PLANK = ['#2a221c', '#47392d', '#4e4033', '#6a5844', '#8c7656'];
const ROPE = ['#5a4a36', '#8c7656', '#b09670'];
const CLOTH = ['#6e6252', '#9a8e78', '#b0a48c'];
const BLUE = ['#2a3a4a', '#4a5a6a', '#6a7a8a'];
const VOLE = ['#2e241c', '#4a3a2a', '#6a5440', '#8a7056', '#a88e70'];
const PAINT = ['#8a3a2a', '#c06a3a', '#d8b060', '#5a7a4a', '#4a6a8a'];
const OIL = ['#5a5a1e', '#7a7a2a', '#9a9a3a'];
const REED = ['#3a342c', '#4e463a', '#6a6050'];
const BARK = ['#1e1816', '#2e2622', '#3d322b', '#4e4038'];

// Ash settled on the upper edges of a thing: the highest pixel of every other column.
function ashTop(g, c = ASH[2], every = 2) {
  for (let x = 0; x < g.w; x += every) {
    for (let y = 0; y < g.h; y++) if (g.get(x, y)) { g.set(x, y, c); break; }
  }
}

// A wet dark line where a thing goes into the slurry, and a lip of thick grey round it.
function waterline(g, x0, x1, y) {
  for (let x = x0; x <= x1; x++) {
    g.set(x, y, SLURRY[0]);
    if (roll(x * 3 + y) < 0.6) g.set(x, y + 1, SLURRY[2]);
  }
}

// --- The signpost at the top of the falling road: four arms, three burnt blank, one still says FORD. ---
function signpost() {
  const g = new Grid(30, 40);
  g.rect(14, 6, 3, 34, WOOD[1]);
  g.rect(14, 6, 1, 34, WOOD[2]);
  // Burnt arms: black stubs, charred to the grain.
  g.poly([[17, 9], [27, 8], [28, 11], [17, 12]], CHAR[2]);
  g.poly([[13, 14], [3, 13], [2, 16], [13, 17]], CHAR[1]);
  g.poly([[13, 24], [6, 24], [5, 27], [13, 27]], CHAR[2]);
  for (const [x, y] of [[22, 10], [8, 15], [9, 25]]) g.set(x, y, CHAR[3]);
  // The one arm left, pointing down the slope: FORD, in old white paint.
  g.poly([[17, 19], [26, 19], [29, 21], [26, 23], [17, 23]], WOOD[2]);
  g.rect(17, 19, 9, 1, WOOD[3]);
  const F = [[18, 20], [18, 21], [18, 22], [19, 20], [19, 21]];
  const O = [[21, 20], [22, 20], [21, 21], [22, 22], [21, 22], [22, 21]];
  const R = [[24, 20], [24, 21], [24, 22], [25, 20], [25, 21]];
  for (const [x, y] of [...F, ...O, ...R]) g.set(x, y, '#d8d4cc');
  g.outline(OUT);
  ashTop(g);
  return g.rows();
}

// --- The drowned rowing boat: sunk to its gunwales, full of ash, one oar standing up out of it. ---
function rowboat() {
  const g = new Grid(40, 30);
  g.poly([[2, 18], [38, 16], [34, 27], [6, 28]], PLANK[1]);
  g.poly([[4, 18], [36, 17], [33, 20], [6, 21]], ASH[2]);
  for (let x = 6; x < 34; x += 3) g.set(x, 19 + (x % 2), ASH[3]);
  g.line(2, 18, 38, 16, PLANK[3]);
  g.line(6, 28, 34, 27, PLANK[0]);
  for (const x of [12, 20, 28]) g.line(x, 21, x - 1, 27, PLANK[0]);
  // The oar, straight up, its blade cracked.
  g.rect(24, 1, 2, 18, WOOD[2]);
  g.rect(24, 1, 1, 18, WOOD[3]);
  g.rect(23, 0, 4, 5, WOOD[1]);
  g.set(25, 2, CHAR[2]);
  g.outline(OUT);
  waterline(g, 0, 39, 28);
  return g.rows();
}

// --- A wading pole: tall, grey with age, older than anything else in the valley, lichen in rings. ---
function wadingPole(seed = 0) {
  const g = new Grid(10, 54);
  const lean = seed % 2 ? 1 : 0;
  for (let y = 2; y < 50; y++) {
    const x = 4 + Math.round(lean * (50 - y) / 50);
    g.rect(x, y, 3, 1, roll(y + seed) < 0.15 ? '#5a6050' : STONE[2]);
    g.set(x, y, STONE[3]);
  }
  g.rect(4, 0, 3, 3, STONE[1]);
  // Rings of pale lichen and old notches cut a long stride apart.
  for (const y of [12, 24, 36]) { g.rect(3, y, 5, 1, '#8a9070'); g.set(4, y + 1, '#6a7058'); }
  g.outline(OUT);
  waterline(g, 0, 9, 50);
  return g.rows();
}

// --- Mother Lugg's house on stilts: a small black-boarded house up on legs over the landing. ---
function stiltHouse() {
  const g = new Grid(56, 64);
  // The legs, into the slurry.
  for (const x of [8, 22, 34, 48]) { g.rect(x, 36, 3, 26, WOOD[1]); g.set(x, 36, WOOD[2]); }
  g.line(9, 40, 48, 56, WOOD[0]);
  g.line(48, 40, 9, 56, WOOD[0]);
  // The house: tarred boards, a door, a window with a light in it.
  g.rect(5, 16, 47, 22, '#2a2420');
  for (let y = 18; y < 38; y += 3) g.rect(5, y, 47, 1, '#1a1614');
  g.rect(30, 22, 9, 15, PLANK[1]);
  g.rect(31, 23, 7, 13, PLANK[2]);
  g.set(36, 30, IRON[4]);
  g.rect(12, 22, 10, 8, '#6a5a3a');
  g.rect(13, 23, 8, 6, '#d8a050');
  g.rect(16, 23, 1, 6, '#6a5a3a');
  g.rect(13, 25, 8, 1, '#6a5a3a');
  // A roof of old sailcloth tarred over, patched, with a pipe.
  g.poly([[2, 17], [28, 3], [55, 17]], '#3a342e');
  g.poly([[8, 15], [28, 5], [48, 15]], '#4a443c');
  g.rect(18, 10, 6, 4, BLUE[1]);
  g.rect(34, 11, 5, 3, RAG[1]);
  g.rect(42, 4, 3, 9, IRON[2]);
  g.rect(41, 3, 5, 2, IRON[3]);
  // The ladder down to the landing, and a net drying on the rail.
  g.rect(27, 38, 1, 24, WOOD[2]);
  g.rect(31, 38, 1, 24, WOOD[2]);
  for (let y = 41; y < 62; y += 4) g.rect(27, y, 5, 1, WOOD[3]);
  for (let x = 5; x < 26; x += 2) for (let y = 36; y < 42; y += 2) g.set(x + (y % 4 ? 1 : 0), y, ROPE[0]);
  g.outline(OUT);
  ashTop(g);
  waterline(g, 4, 52, 62);
  return g.rows();
}

// --- Mother Lugg: an old water vole in a waxed coat and a man's flat cap, a pipe she doesn't light. ---
function lugg(frame = 0) {
  const g = new Grid(18, 22);
  // Coat.
  g.oval(9, 15, 6, 6, OIL[0]);
  g.rect(4, 14, 11, 8, OIL[0]);
  g.rect(5, 14, 1, 7, OIL[1]);
  g.line(9, 14, 9, 21, OIL[2]);
  // Paws on a punt pole.
  g.rect(15, 2, 1, 20, WOOD[2]);
  g.rect(13, 13, 3, 2, VOLE[2]);
  // Head: round, furry, small ears, whiskers, a cap.
  g.oval(9, 8, 5, 4, VOLE[2]);
  g.oval(8, 9, 3, 2, VOLE[3]);
  g.rect(4, 4, 10, 2, '#3a3a34');
  g.rect(3, 6, 12, 1, '#2a2a24');
  g.set(4, 7, VOLE[1]);
  g.set(14, 7, VOLE[1]);
  g.set(6, 8, frame === 2 ? VOLE[1] : CHAR[0]);
  g.set(10, 8, frame === 2 ? VOLE[1] : CHAR[0]);
  g.set(8, 10, CHAR[1]);
  g.line(3, 10, 6, 10, VOLE[4]);
  g.line(11, 10, 14, 10, VOLE[4]);
  // The pipe, cold.
  g.line(9, 11, 12, 12, WOOD[1]);
  g.rect(12, 10 + (frame === 1 ? 1 : 0), 2, 2, WOOD[0]);
  g.outline(OUT);
  return g.rows();
}

// --- A haul post: a stout post with a winch drum and the ferry's line wound on it. ---
function haulPost() {
  const g = new Grid(16, 28);
  g.rect(6, 4, 5, 24, WOOD[1]);
  g.rect(6, 4, 1, 24, WOOD[2]);
  g.rect(5, 2, 7, 3, WOOD[2]);
  g.oval(8, 14, 6, 3, WOOD[0]);
  for (let x = 3; x <= 13; x += 2) g.line(x, 12, x, 16, ROPE[x % 4 ? 1 : 2]);
  g.rect(13, 13, 3, 1, IRON[3]);
  g.rect(15, 10, 1, 4, IRON[3]);
  g.outline(OUT);
  ashTop(g);
  return g.rows();
}

// --- A mooring stone on the towpath: a squat block with an iron ring through it. ---
function mooringStone() {
  const g = new Grid(14, 12);
  g.rect(2, 3, 10, 8, STONE[2]);
  g.rect(2, 3, 10, 1, STONE[3]);
  g.rect(2, 10, 10, 1, STONE[1]);
  g.oval(7, 7, 3, 3, IRON[3]);
  g.oval(7, 7, 2, 2, STONE[2]);
  g.set(7, 4, IRON[4]);
  g.outline(OUT);
  ashTop(g);
  return g.rows();
}

// --- The drowned chapel: half sunk in slurry to its window sills, its tower leaning hard away from the nave. ---
// (redrawn 28 November 2026) One stone building with depth: the nave's long wall and its west end catching
// the light, a slate roof with its ridge and slates gone, round-headed windows (one still glazed), a
// buttress; the tower leaning off the east end with its quoins and string courses, the belfry open right
// through with the bell hanging crooked off a slipped headstock, a slated cap and a bent fish weathervane,
// the door at its foot. Below the flood's old line the stone is dark and wet; slurry is banked up the walls.
const KIRK = ['#29241f', '#3d3630', '#534a42', '#6b6158', '#867b70'];
const WET = ['#231f1b', '#322c27', '#433b35', '#4f463f'];
const SLATE = ['#24232a', '#2f2e36', '#393842', '#45444e', '#57566a'];
const BELL = ['#26332e', '#41574b', '#5f7a69', '#86a08a'];
const GLASS = ['#161a1e', '#262e34', '#3a4850'];

// Coursed stone over every pixel of `base` in the box: a mortar line every `step` rows, staggered
// joints, the odd block lighter or darker.
function courses(g, x0, x1, y0, y1, base, seed, joint = 6, tones = KIRK, step = 4) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (g.get(x, y) !== base) continue;
      const row = Math.floor((y - y0) / step);
      if ((y - y0) % step === step - 1) g.set(x, y, tones[1]);
      else if ((x - x0 + (row % 2) * Math.floor(joint / 2) + Math.round(roll(row + seed) * 2)) % joint === 0) g.set(x, y, tones[1]);
      else {
        const r = roll(Math.floor((x - x0) / joint) * 7 + row * 13 + seed);
        if (r < 0.18) g.set(x, y, (y - y0) % step === 0 ? tones[3] : base);
        else if (r > 0.86) g.set(x, y, (y - y0) % step ? tones[1] : base);
      }
    }
  }
}

function chapel() {
  const W = 80;
  const H = 96;
  const g = new Grid(W, H);
  const WATER = 87; // the slurry's face along the front
  const MARK = 77; // the high-water line the flood left on the walls
  const TX = 47; // the tower's foot, at the left of its front face
  const lean = (y) => Math.round((95 - y) * 0.13);

  // ======= The nave =======
  const EAVE = 64;
  const RIDGE = 44;
  // The long front wall, and the west end catching the light.
  g.rect(9, EAVE + 1, 44, H - EAVE - 1, KIRK[2]);
  g.poly([[0, 60], [5, RIDGE], [10, EAVE + 1], [10, 96], [0, 96]], KIRK[3]);
  courses(g, 9, 52, EAVE + 1, 95, KIRK[2], 3);
  for (let y = EAVE + 1; y < 96; y++) if ((y - EAVE - 1) % 4 === 3) g.rect(0, y, 10, 1, KIRK[2]);
  for (let y = 52; y < 96; y += 4) {
    for (let x = 0; x < 9; x++) {
      if (g.get(x, y) === KIRK[3] && (x + Math.floor(y / 4)) % 5 === 0) { g.set(x, y + 1, KIRK[2]); g.set(x, y + 2, KIRK[2]); }
    }
  }
  // Big pale quoins up the west corner.
  for (let i = 0, y = EAVE + 2; y < 90; i++, y += 5) {
    const w = i % 2 ? 3 : 2;
    g.rect(9, y, w, 4, i % 2 ? KIRK[4] : KIRK[3]);
    g.rect(9, y + 3, w, 1, KIRK[1]);
  }
  // A buttress between the windows: a lit face, a shadowed side, a sloped weathering on top.
  const bx = 29;
  g.rect(bx, 72, 5, 24, KIRK[3]);
  g.rect(bx + 4, 72, 2, 24, KIRK[1]);
  g.rect(bx, 72, 1, 24, KIRK[4]);
  g.poly([[bx, 72], [bx + 2, 68], [bx + 6, 68], [bx + 6, 72]], KIRK[2]);
  g.line(bx, 72, bx + 2, 68, KIRK[4]);
  for (let y = 75; y < 96; y += 4) g.rect(bx, y, 4, 1, KIRK[2]);
  // Two round-headed windows sunk to their sills: one still glazed, the other a black hole.
  for (const [cx, broken] of [[19, false], [43, true]]) {
    g.oval(cx, 74, 5, 5, KIRK[4]);
    g.rect(cx - 5, 74, 11, 22, KIRK[4]);
    g.oval(cx, 74, 4, 4, KIRK[1]);
    g.rect(cx - 4, 74, 9, 22, KIRK[1]);
    g.oval(cx, 75, 3, 3, GLASS[1]);
    g.rect(cx - 3, 75, 7, 21, GLASS[1]);
    // The joints of the arch.
    for (const [dx, y] of [[-4, 71], [-2, 69], [2, 69], [4, 71]]) g.set(cx + dx, y, KIRK[2]);
    g.set(cx, 69, KIRK[4]);
    if (!broken) {
      g.rect(cx, 73, 1, 23, GLASS[0]);
      for (let y = 76; y < 96; y += 4) g.rect(cx - 3, y, 7, 1, GLASS[0]);
      g.set(cx - 2, 74, GLASS[2]);
      g.set(cx - 2, 75, GLASS[2]);
      g.set(cx + 2, 78, GLASS[2]);
    } else {
      g.rect(cx - 3, 75, 7, 21, CHAR[0]);
      g.oval(cx, 75, 3, 3, CHAR[0]);
      // What's left of the glass: shards in the corners of the frame.
      for (const [x, y] of [[cx - 3, 76], [cx - 3, 77], [cx - 2, 76], [cx + 3, 79], [cx + 3, 80], [cx + 2, 80]]) g.set(x, y, GLASS[2]);
      g.rect(cx, 73, 1, 3, GLASS[0]);
    }
  }

  // The roof: slates in courses, holes where they've slid off, a coping up the gable, a ridge of tiles.
  const lx = (y) => 5 + ((y - RIDGE) * 5) / (EAVE + 1 - RIDGE);
  g.poly([[5, RIDGE], [54, RIDGE], [55, EAVE + 1], [10, EAVE + 1]], SLATE[2]);
  for (let row = 0, y = RIDGE + 1; y < EAVE + 1; row++, y += 3) {
    for (let x = Math.round(lx(y)) - (row % 2) * 3; x < 55; x += 6) {
      const a = Math.max(x, Math.round(lx(y + 2)) + 1);
      const b = Math.min(x + 4, 54);
      if (b >= a) {
        g.rect(a, y, b - a + 1, 2, SLATE[1 + Math.floor(roll(x * 3 + y) * 3)]);
        g.rect(a, y, b - a + 1, 1, SLATE[Math.min(4, 2 + Math.floor(roll(x * 3 + y) * 3))]);
        g.rect(a, y + 2, b - a + 1, 1, SLATE[0]);
      }
      g.set(x + 5, y, SLATE[0]);
      g.set(x + 5, y + 1, SLATE[0]);
    }
  }
  for (const [hx, hy, hw, hh] of [[33, 50, 8, 7], [17, 56, 4, 4], [46, 47, 4, 3]]) {
    g.rect(hx, hy, hw, hh, CHAR[0]);
    for (let y = hy + 1; y < hy + hh; y += 3) g.rect(hx, y, hw, 1, WOOD[1]);
    g.rect(hx + Math.floor(hw / 2), hy, 1, hh, WOOD[0]);
  }
  // One slate hanging askew below the big hole, another lying loose on the courses.
  g.line(34, 58, 38, 60, SLATE[4]);
  g.line(34, 59, 38, 61, SLATE[1]);
  g.rect(24, 61, 3, 1, SLATE[4]);
  // Ash along the courses, and drifted into the angle by the tower.
  for (let i = 0; i < 18; i++) {
    const y = RIDGE + 3 + Math.floor(roll(i * 13 + 7) * 18);
    const x = Math.round(lx(y)) + 3 + Math.floor(roll(i * 17 + 3) * 40);
    if (g.get(x, y) && g.get(x, y) !== CHAR[0]) g.rect(x, y, 2 + Math.floor(roll(i + 21) * 5), 1, i % 3 ? ASH[2] : ASH[3]);
  }
  g.poly([[46, EAVE + 1], [53, 52], [55, EAVE + 1]], ASH[2]);
  g.line(47, EAVE, 53, 53, ASH[3]);
  // The coping up the west gable, and its kneeler at the eaves.
  g.line(5, RIDGE - 1, 10, EAVE, KIRK[4]);
  g.line(4, RIDGE, 9, EAVE + 1, KIRK[3]);
  g.line(3, RIDGE + 1, 8, EAVE + 1, KIRK[1]);
  g.rect(7, EAVE, 4, 3, KIRK[3]);
  g.rect(7, EAVE, 4, 1, KIRK[4]);
  // The ridge tiles, with a cap of ash along them.
  g.rect(5, RIDGE - 2, 50, 3, SLATE[3]);
  for (let x = 7; x < 55; x += 5) { g.set(x, RIDGE - 1, SLATE[1]); g.set(x, RIDGE, SLATE[1]); }
  for (let x = 5; x < 55; x++) {
    const top = RIDGE - 3 - (roll(x * 5 + 2) < 0.35 ? 1 : 0);
    g.rect(x, top, 1, RIDGE - 1 - top, roll(x + 9) < 0.7 ? ASH[3] : ASH[4]);
  }
  g.rect(5, RIDGE + 1, 50, 1, SLATE[0]);
  // The eaves: a drip edge, and the shadow it throws on the wall.
  g.rect(9, EAVE + 1, 46, 1, '#1e1c22');
  for (let x = 11; x < 53; x++) {
    if (g.get(x, EAVE + 2) === KIRK[2] || g.get(x, EAVE + 2) === KIRK[3]) g.set(x, EAVE + 2, KIRK[1]);
    if (g.get(x, EAVE + 3) === KIRK[3]) g.set(x, EAVE + 3, KIRK[2]);
  }

  // ======= The tower, drawn upright and then leaned =======
  const t = new Grid(24, H);
  const F1 = 14; // the right edge of its front face
  const S1 = 19; // the east side, in shade
  const CAP = 23; // the eaves of its cap
  const BELF = 26; // the top of the belfry stage
  const MID = 44; // the first string course
  const LOW = 68; // the second
  t.rect(0, CAP, F1 + 1, H - CAP, KIRK[2]);
  t.rect(F1 + 1, CAP, S1 - F1, H - CAP, KIRK[1]);
  courses(t, 0, F1, CAP, 95, KIRK[2], 11, 5);
  courses(t, F1 + 1, S1, CAP, 95, KIRK[1], 17, 5, [KIRK[0], KIRK[0], KIRK[1], KIRK[2]]);
  // Quoins up both corners of the front.
  for (let i = 0, y = CAP + 2; y < 96; i++, y += 4) {
    const w = i % 2 ? 3 : 2;
    t.rect(0, y, w, 3, i % 2 ? KIRK[4] : KIRK[3]);
    t.rect(F1 - w + 1, y, w, 3, KIRK[3]);
    t.rect(0, y + 3, w, 1, KIRK[1]);
  }
  t.rect(0, CAP, 1, H - CAP, KIRK[4]);
  // The string courses: a lit lip, the shadow under it, ash along the top.
  for (const y of [MID, LOW]) {
    t.rect(0, y, S1 + 1, 2, KIRK[3]);
    t.rect(0, y, F1 + 1, 1, KIRK[4]);
    t.rect(F1 + 1, y, S1 - F1, 2, KIRK[2]);
    t.rect(0, y + 2, S1 + 1, 1, KIRK[0]);
    for (let x = 0; x <= S1; x++) if (roll(x * 3 + y) < 0.5) t.set(x, y, ASH[3]);
  }
  // The belfry: a round-headed opening right through the tower, grey sky behind, the bell hanging crooked.
  t.oval(7, BELF + 6, 6, 6, KIRK[4]);
  t.rect(1, BELF + 6, 13, MID - BELF - 6, KIRK[4]);
  t.oval(7, BELF + 6, 5, 5, CHAR[1]);
  t.rect(2, BELF + 6, 11, MID - BELF - 6, CHAR[1]);
  t.oval(7, BELF + 7, 3, 4, ASH[1]);
  t.rect(4, BELF + 7, 7, MID - BELF - 8, ASH[1]);
  t.rect(4, MID - 3, 7, 1, ASH[0]);
  for (const [dx, dy] of [[-5, 4], [-3, 1], [3, 1], [5, 4]]) t.set(7 + dx, BELF + dy, KIRK[2]);
  t.set(7, BELF, KIRK[4]);
  // The headstock, slipped at one end off its bearing.
  t.line(2, BELF + 7, 12, BELF + 10, WOOD[2]);
  t.line(2, BELF + 8, 12, BELF + 11, WOOD[0]);
  // The bell, hung from the middle of it and tipped over to one side.
  const tip = 0.42;
  const rot = ([px, py]) => [7.5 + px * Math.cos(tip) - py * Math.sin(tip), BELF + 9.5 + px * Math.sin(tip) + py * Math.cos(tip)];
  const bell = [[0, 0], [1.6, 0.6], [2, 3], [2.4, 5], [4, 7.2], [4, 8.2], [-4, 8.2], [-4, 7.2], [-2.4, 5], [-2, 3], [-1.6, 0.6]];
  t.poly(bell.map(rot), BELL[1]);
  t.poly([[-1.4, 1], [-0.4, 1], [-0.6, 6], [-2.6, 7]].map(rot), BELL[2]);
  const [l0, l1] = [rot([-3.6, 7.6]).map(Math.round), rot([3.6, 7.6]).map(Math.round)];
  t.line(l0[0], l0[1], l1[0], l1[1], BELL[0]);
  t.set(...rot([-1.2, 2]), BELL[3]);
  t.set(...rot([0, -0.6]), IRON[3]);
  // Its clapper hangs straight down out of the tipped mouth.
  const [kx, ky] = rot([0, 7]).map(Math.round);
  t.rect(kx, ky, 1, 3, IRON[2]);
  t.set(kx, ky + 3, IRON[4]);
  // The side face's own opening, a black slit.
  t.rect(16, BELF + 4, 2, MID - BELF - 6, CHAR[0]);
  // A lancet in the middle stage, and a crack running down from its sill.
  t.poly([[5, 51], [7, 47], [9, 51], [9, 61], [5, 61]], KIRK[4]);
  t.poly([[6, 51], [7, 49], [8, 51], [8, 60], [6, 60]], CHAR[0]);
  t.rect(5, 61, 5, 1, KIRK[4]);
  t.rect(5, 62, 5, 1, ASH[3]);
  for (const [x, y] of [[9, 61], [10, 62], [10, 63], [11, 64], [12, 65], [12, 66], [13, 67]]) t.set(x, y, CHAR[0]);
  // The door at its foot: a round arch, an old plank door hanging open a crack, the slurry over the step.
  t.oval(7, 79, 6, 6, KIRK[4]);
  t.rect(1, 79, 13, 17, KIRK[4]);
  t.oval(7, 79, 5, 5, CHAR[0]);
  t.rect(2, 79, 11, 17, CHAR[0]);
  t.oval(7, 80, 4, 4, WOOD[1]);
  t.rect(3, 80, 9, 16, WOOD[1]);
  for (const x of [5, 8, 11]) t.rect(x, 77, 1, 19, WOOD[0]);
  t.rect(3, 80, 1, 16, WOOD[2]);
  t.rect(3, 82, 9, 1, IRON[2]);
  t.rect(3, 87, 9, 1, IRON[2]);
  t.rect(10, 78, 2, 18, CHAR[0]);
  for (const [dx, dy] of [[-6, 79], [-4, 74], [4, 74], [6, 79]]) t.set(7 + dx, dy, KIRK[2]);
  t.rect(6, 72, 3, 2, KIRK[3]);
  // Dead creeper up the east corner.
  for (let y = 48; y < 92; y++) {
    const x = 15 + Math.round(Math.sin(y * 0.5) * 1.2);
    if (roll(y * 7) < 0.7) t.set(x, y, CHAR[2]);
    if (y % 6 === 0) t.set(x + 1, y - 1, CHAR[3]);
  }
  // The cap: a slated pyramid on a corbelled eave, its east face in shade, ash lodged up the hips.
  t.rect(-1, CAP - 1, S1 + 3, 2, KIRK[3]);
  t.rect(-1, CAP - 1, S1 + 3, 1, KIRK[4]);
  for (let x = 0; x < S1 + 2; x += 3) { t.set(x, CAP + 1, KIRK[3]); t.set(x, CAP + 2, KIRK[1]); }
  const [AX, AY] = [10, 5];
  t.poly([[-1, CAP - 1], [AX, AY], [F1 + 2, CAP - 1]], SLATE[2]);
  t.poly([[F1 + 2, CAP - 1], [AX, AY], [S1 + 2, CAP - 2]], SLATE[0]);
  for (let y = AY + 3; y < CAP - 1; y += 3) {
    for (let x = -1; x < S1 + 3; x++) {
      if (t.get(x, y) === SLATE[2]) t.set(x, y, SLATE[1]);
      else if (t.get(x, y) === SLATE[0]) t.set(x, y, '#1c1b20');
    }
  }
  for (let x = 0; x < F1 + 2; x++) for (let y = AY; y < CAP - 1; y++) if (t.get(x, y) === SLATE[2] && roll(x * 11 + y * 3) < 0.12) t.set(x, y, SLATE[3]);
  t.rect(3, 15, 3, 2, CHAR[0]);
  t.set(4, 15, WOOD[1]);
  t.rect(9, 19, 2, 2, CHAR[0]);
  t.line(-1, CAP - 2, AX, AY, ASH[3]);
  t.line(0, CAP - 2, AX, AY + 1, ASH[2]);
  t.line(F1 + 2, CAP - 2, AX + 1, AY + 1, ASH[2]);
  // The weathervane: an iron rod and a fish, bent over and stuck pointing at nothing.
  t.rect(AX, 1, 1, AY, IRON[3]);
  t.set(AX, AY - 1, IRON[4]);
  t.line(AX - 4, 1, AX + 4, 3, IRON[3]);
  t.line(AX - 3, 2, AX + 3, 4, IRON[2]);
  t.set(AX + 5, 4, IRON[3]);
  t.set(AX + 5, 2, IRON[3]);
  t.set(AX - 3, 1, IRON[4]);

  // Lean it: each row shifted right by how high it stands, with a dark joint where it stands against
  // the nave (the gap opening as it leans away).
  for (let y = 0; y < H; y++) {
    const off = lean(y);
    for (let x = 0; x < t.w; x++) { const c = t.get(x, y); if (c) g.set(TX + x + off - 1, y, c); }
    const left = TX + off - 2;
    if (y >= RIDGE - 3 && g.get(left, y)) {
      g.set(left, y, OUT);
      if (off >= 3 && y < EAVE) g.set(left - 1, y, CHAR[0]);
    }
  }

  g.outline(OUT);

  // ======= The flood =======
  // Below the high-water line the stone is darker and wet; the line itself is a pale crust, streaked.
  const wet = new Map([[KIRK[0], WET[0]], [KIRK[1], WET[0]], [KIRK[2], WET[1]], [KIRK[3], WET[2]], [KIRK[4], WET[3]], [WOOD[1], WOOD[0]], [WOOD[2], WOOD[1]]]);
  for (let x = 0; x < W; x++) {
    const mark = MARK + Math.round(Math.sin(x * 0.4) * 0.6);
    for (let y = mark + 1; y < H; y++) { const c = g.get(x, y); if (wet.has(c)) g.set(x, y, wet.get(c)); }
    if ([KIRK[1], KIRK[2], KIRK[3], KIRK[4]].includes(g.get(x, mark))) g.set(x, mark, roll(x * 3) < 0.7 ? SLURRY[3] : ASH[2]);
    if (roll(x * 7 + 3) < 0.15 && WET.includes(g.get(x, mark + 1))) g.rect(x, mark + 1, 1, 2 + Math.floor(roll(x) * 4), WET[0]);
  }
  // The slurry, banked up against the walls (highest at the corners and the tower's foot), a skin of ash on it.
  for (let x = 0; x < W; x++) {
    let bank = 0;
    for (const [bx0, h, r] of [[0, 5, 7], [10, 3, 6], [TX - 1, 6, 6], [TX + 18, 5, 7], [79, 3, 5]]) {
      const d = Math.abs(x - bx0) / r;
      if (d < 1) bank = Math.max(bank, h * (1 - d * d));
    }
    const top = WATER - Math.round(bank + roll(x * 3 + 1) * 1.2);
    g.rect(x, top, 1, H - top, SLURRY[1]);
    g.set(x, top, roll(x + 40) < 0.6 ? SLURRY[3] : ASH[3]);
    g.set(x, top + 1, SLURRY[2]);
    if (g.get(x, top - 1) && g.get(x, top - 1) !== OUT) g.set(x, top - 1, SLURRY[0]);
  }
  // Long swells across it.
  for (let y = WATER + 3; y < H; y += 3) {
    for (let x = 0; x < W; x++) {
      if (Math.sin(x * 0.23 + y * 1.3) > 0.8) g.set(x, y, SLURRY[2]);
      else if (Math.sin(x * 0.17 - y) > 0.93) g.set(x, y, SLURRY[0]);
    }
  }
  return g.rows();
}

// --- The great dead willow: a huge black trunk leaning out over the water, its crown a mess of bare whips. ---
// (`whips: false`: the same tree with its hanging whips left off. The felling, ashwater.js, tells them apart by it,
// so the whips can hang and swing on their own while the trunk goes over.)
function willow(whips = true) {
  const g = new Grid(72, 72);
  // Trunk from the foot (bottom left) leaning out right.
  for (let i = 0; i < 46; i++) {
    const x = 10 + i * 0.9;
    const y = 68 - i * 1.05;
    g.rect(Math.round(x) - 5, Math.round(y), 11, 2, BARK[i % 9 === 0 ? 2 : 1]);
    g.set(Math.round(x) - 5, Math.round(y), BARK[3]);
  }
  // Pollard head and whips hanging down.
  g.oval(52, 20, 10, 7, BARK[1]);
  for (let k = 0; k < 14 && whips; k++) {
    const sx = 40 + k * 2;
    const len = 12 + Math.floor(roll(k) * 26);
    for (let j = 0; j < len; j++) g.set(sx + Math.round(Math.sin(j * 0.25 + k) * 1.5), 16 + j, j % 3 ? BARK[2] : BARK[1]);
  }
  for (let k = 0; k < 6; k++) g.line(52, 16, 40 + k * 6, 2 + (k % 3) * 2, BARK[2]);
  g.outline(OUT);
  ashTop(g, ASH[3], 3);
  return g.rows();
}

// --- The willow's foot: the burnt-hollow base of it, dry as tinder, a split in it. ---
function willowFoot() {
  const g = new Grid(22, 18);
  g.poly([[1, 17], [3, 6], [10, 2], [19, 5], [21, 17]], BARK[1]);
  g.poly([[8, 17], [9, 8], [13, 7], [14, 17]], CHAR[0]);
  for (const x of [4, 16, 19]) g.line(x, 8, x - 1, 16, BARK[2]);
  for (let x = 2; x < 20; x += 3) g.set(x, 17, BARK[3]);
  g.outline(OUT);
  ashTop(g, ASH[3]);
  return g.rows();
}

// --- What's left of the foot once the willow's down: a low black stump, burnt hollow, a few coals still in it. ---
// (draft, 28 Nov 2026) Lies flat (it's the `scorch` look of the foot, embers.js).
function willowStump() {
  const g = new Grid(22, 12);
  g.poly([[1, 11], [3, 5], [7, 3], [10, 5], [13, 2], [17, 4], [21, 11]], CHAR[1]);
  g.poly([[7, 11], [8, 6], [14, 6], [15, 11]], CHAR[0]);
  for (const x of [4, 17]) g.line(x, 6, x - 1, 10, CHAR[2]);
  g.set(9, 9, HOT[0]);
  g.set(12, 8, HOT[1]);
  g.set(11, 10, HOT[0]);
  for (let x = 2; x < 20; x += 3) g.set(x, 11, BARK[3]);
  g.outline(OUT);
  ashTop(g, ASH[2], 3);
  return g.rows();
}

// --- The lock-keeper's cottage: low, brick under the ash, a porch, and under it a culvert to the cut. ---
function lockCottage() {
  const g = new Grid(56, 52);
  g.rect(4, 18, 48, 30, '#5a3a2e');
  for (let y = 20; y < 48; y += 3) for (let x = 4 + ((y / 3) % 2) * 3; x < 52; x += 6) g.rect(x, y, 5, 2, '#6a4636');
  g.poly([[0, 20], [28, 4], [56, 20]], '#2e2a26');
  g.poly([[6, 18], [28, 7], [50, 18]], '#3e3a34');
  g.rect(38, 6, 4, 8, '#5a3a2e');
  g.rect(10, 26, 10, 8, CHAR[1]);
  g.rect(11, 27, 8, 6, '#3a4a54');
  g.rect(15, 27, 1, 6, CHAR[1]);
  g.rect(30, 30, 10, 18, PLANK[1]);
  g.rect(31, 31, 8, 17, PLANK[2]);
  g.set(37, 40, IRON[4]);
  g.outline(OUT);
  ashTop(g, ASH[3]);
  return g.rows();
}

// --- The culvert: a low brick arch at the water's edge, black inside, the slurry going in. ---
function culvert() {
  const g = new Grid(32, 22);
  g.rect(0, 0, 32, 22, '#5a3a2e');
  for (let y = 1; y < 22; y += 3) for (let x = (y % 2) * 3; x < 32; x += 6) g.rect(x, y, 5, 2, '#6a4636');
  g.oval(16, 16, 11, 11, '#8a5a40');
  g.oval(16, 17, 9, 10, CHAR[0]);
  g.rect(7, 18, 18, 4, CHAR[0]);
  for (let x = 8; x < 25; x += 3) g.set(x, 20, SLURRY[1]);
  g.outline(OUT);
  ashTop(g, ASH[3]);
  return g.rows();
}

// --- A broken lock gate: two great oak leaves jammed half open, their balance beams sticking out on the bank. ---
function lockGate() {
  const g = new Grid(48, 40);
  // Balance beam, out over the bank.
  g.rect(0, 6, 30, 4, WOOD[1]);
  g.rect(0, 6, 30, 1, WOOD[2]);
  g.rect(2, 10, 2, 4, IRON[2]);
  // The leaf, jammed at an angle, slurry against it.
  g.poly([[26, 4], [34, 2], [46, 22], [38, 26]], PLANK[1]);
  for (let i = 0; i < 5; i++) g.line(28 + i * 2, 4 + i * 0, 40 + i * 1, 24, PLANK[2]);
  g.line(26, 4, 34, 2, PLANK[4]);
  g.rect(30, 12, 8, 2, IRON[3]);
  g.outline(OUT);
  ashTop(g, ASH[3]);
  waterline(g, 30, 47, 30);
  return g.rows();
}

// --- The lock-keeper's painted sign: barges heaped with apples coming through the lock, green banks, blue water. ---
function paintedSign() {
  const g = new Grid(36, 30);
  g.rect(4, 14, 2, 16, WOOD[1]);
  g.rect(30, 14, 2, 16, WOOD[1]);
  g.rect(1, 1, 34, 17, WOOD[2]);
  g.rect(2, 2, 32, 15, '#6a8a9a');
  g.rect(2, 2, 32, 4, '#a8c0c8');
  g.rect(2, 10, 32, 2, PAINT[3]);
  g.rect(2, 12, 32, 5, PAINT[4]);
  // The barge, and the apples heaped red in it.
  g.poly([[6, 12], [22, 12], [20, 15], [8, 15]], PLANK[1]);
  for (let x = 8; x < 21; x += 2) g.oval(x, 11, 1, 1, PAINT[x % 4 ? 0 : 1]);
  // The lock gates as they were, and by them, small, a box going into the water with an X on it.
  g.rect(26, 7, 2, 7, PLANK[2]);
  g.rect(29, 7, 2, 7, PLANK[2]);
  g.rect(24, 14, 3, 2, IRON[3]);
  g.set(25, 14, PAINT[2]);
  // Ash across the lower half, the paint flaking.
  for (let x = 2; x < 34; x++) if (roll(x) < 0.4) g.set(x, 16, ASH[2]);
  for (let i = 0; i < 10; i++) g.set(2 + Math.floor(roll(i * 3) * 32), 2 + Math.floor(roll(i * 5) * 14), ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- A viaduct pier stub: a block of the old parapet, chest high, to shelter behind. ---
function parapet(w = 16) {
  const g = new Grid(w, 22);
  g.rect(0, 4, w, 18, STONE[2]);
  g.rect(0, 4, w, 2, STONE[3]);
  for (let x = 0; x < w; x += 8) g.rect(x, 6, 1, 16, STONE[1]);
  g.rect(0, 13, w, 1, STONE[1]);
  for (let x = 1; x < w - 1; x += 3) if (roll(x + w) < 0.4) g.set(x, 4, STONE[0]);
  g.outline(OUT);
  ashTop(g, ASH[3], 1);
  return g.rows();
}

// --- Cinderford's skyline across the meadows: spires and gables with no roofs, black against grey. ---
function skyline() {
  const g = new Grid(120, 48);
  const tops = [[4, 30], [14, 24], [22, 34], [30, 10], [38, 26], [48, 18], [58, 30], [66, 4], [74, 22], [84, 28], [94, 14], [104, 26], [114, 32]];
  for (const [x, top] of tops) {
    g.rect(x, top, 8, 48 - top, '#2e2a28');
    if (top < 20) { g.poly([[x, top], [x + 4, top - 8], [x + 8, top]], '#2e2a28'); g.rect(x + 3, top - 8, 2, 4, null); }
    for (let y = top + 3; y < 44; y += 6) g.rect(x + 2, y, 2, 3, '#4a4644');
  }
  g.rect(0, 40, 120, 8, '#3a3634');
  return g.rows();
}

// --- The town's water gate across the ford: a squat stone gatehouse with its arch and portcullis half down. ---
function waterGate() {
  const g = new Grid(64, 56);
  g.rect(4, 10, 56, 46, STONE[2]);
  for (let y = 12; y < 56; y += 4) for (let x = 4 + ((y / 4) % 2) * 4; x < 60; x += 8) g.rect(x, y, 7, 3, STONE[3]);
  for (let x = 4; x < 60; x += 6) g.rect(x, 4, 4, 6, STONE[2]);
  g.oval(32, 40, 12, 14, CHAR[0]);
  g.rect(20, 40, 25, 16, CHAR[0]);
  for (let x = 22; x < 44; x += 3) g.rect(x, 28, 1, 14, IRON[2]);
  g.rect(21, 34, 23, 1, IRON[2]);
  g.rect(21, 41, 23, 1, IRON[2]);
  g.outline(OUT);
  ashTop(g, ASH[3]);
  return g.rows();
}

// --- Dead reeds in a clump at the water's edge, grey stalks and black heads. ---
function reeds(seed = 0) {
  const g = new Grid(16, 22);
  for (let k = 0; k < 7; k++) {
    const x = 2 + Math.floor(roll(k + seed * 7) * 12);
    const h = 10 + Math.floor(roll(k * 3 + seed) * 10);
    g.line(x, 21, x + (k % 3 === 0 ? 1 : 0), 21 - h, REED[k % 3]);
    if (k % 2 === 0) g.rect(x, 21 - h, 1, 3, CHAR[2]);
  }
  return g.rows();
}

// --- A small pollard willow, dead: a fat stump of a trunk and a crown of stubs. ---
function pollard() {
  const g = new Grid(26, 36);
  g.rect(9, 14, 8, 22, BARK[1]);
  g.rect(9, 14, 2, 22, BARK[2]);
  g.oval(13, 12, 8, 4, BARK[1]);
  for (let k = 0; k < 6; k++) g.line(7 + k * 2, 10, 4 + k * 3, 1 + (k % 2) * 3, BARK[2]);
  g.outline(OUT);
  ashTop(g, ASH[3]);
  return g.rows();
}

// --- In the eel house: the keeper's oilskins on a peg, sou'wester on top, a card pinned to them. ---
function oilskins() {
  const g = new Grid(20, 34);
  g.rect(9, 1, 2, 3, WOOD[2]);
  g.poly([[4, 6], [16, 6], [18, 30], [2, 30]], OIL[1]);
  g.rect(9, 6, 2, 24, OIL[0]);
  g.poly([[3, 3], [17, 3], [15, 7], [5, 7]], OIL[2]);
  g.rect(12, 12, 5, 4, '#e8e4dc');
  g.rect(13, 13, 3, 1, '#6a6560');
  g.outline(OUT);
  return g.rows();
}

// --- Wicker eel traps stacked by the wall. ---
function eelTraps() {
  const g = new Grid(28, 20);
  for (const [cx, cy] of [[8, 13], [20, 14], [14, 7]]) {
    g.oval(cx, cy, 6, 5, ROPE[0]);
    for (let a = -5; a <= 5; a += 2) g.line(cx + a, cy - 4, cx + a, cy + 4, ROPE[1]);
    g.oval(cx - 4, cy, 1, 2, CHAR[1]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- A ladder up to a trapdoor (the eel house's way out into the cottage). ---
function ladder() {
  const g = new Grid(16, 40);
  g.rect(3, 0, 2, 40, WOOD[2]);
  g.rect(11, 0, 2, 40, WOOD[2]);
  for (let y = 4; y < 40; y += 5) g.rect(3, y, 10, 1, WOOD[3]);
  g.rect(1, 0, 14, 3, CHAR[0]);
  g.outline(OUT);
  return g.rows();
}

// --- Pike bones on the shingle, picked clean, the long jaw full of teeth. ---
function pikeBones() {
  const g = new Grid(26, 8);
  g.line(2, 4, 22, 4, '#c8c4bc');
  for (let x = 6; x < 20; x += 2) { g.set(x, 2, '#a6a29b'); g.set(x, 6, '#a6a29b'); }
  g.poly([[20, 2], [25, 4], [20, 6]], '#d8d4cc');
  for (let x = 21; x < 25; x += 1) g.set(x, 4, '#6a6560');
  g.line(0, 2, 2, 4, '#a6a29b');
  g.line(0, 6, 2, 4, '#a6a29b');
  return g.rows();
}

// --- A ferry bell on a post at a landing (nobody rings it now). ---
function ferryBell() {
  const g = new Grid(16, 32);
  g.rect(7, 6, 3, 26, WOOD[1]);
  g.rect(3, 5, 11, 2, WOOD[2]);
  g.rect(4, 7, 1, 2, IRON[2]);
  g.oval(4, 12, 3, 3, '#7a6a3a');
  g.rect(1, 12, 7, 3, '#7a6a3a');
  g.set(3, 11, '#a89050');
  g.set(4, 15, IRON[3]);
  g.outline(OUT);
  ashTop(g);
  return g.rows();
}

// --- (draft, 29 Nov 2026, P2) The wrack: drift-timber the river threw up on the weir's bank, jammed waist-high
// across it, bleached grey and dry as kindling. Burns (embers.js); `rv_wrack_scorch` is what's left. ---
function wrack(seed = 0) {
  const g = new Grid(16, 22);
  // Two heavy baulks crossed, a spar wedged through, brushwood packed in the gaps.
  g.thick(1, 19 - seed, 14, 9 + seed, 3, BARK[2]);
  g.thick(2, 8, 14, 20, 3, BARK[1]);
  g.thick(4, 4 + seed, 9, 21, 2, BARK[3]);
  g.line(1, 19 - seed, 14, 9 + seed, '#7a7068');
  g.line(2, 8, 14, 20, '#625a52');
  for (const [x0, y0, x1, y1] of [[0, 14, 6, 12], [9, 15, 15, 16], [3, 18, 8, 21], [10, 6, 13, 3], [6, 11, 11, 10]]) g.line(x0, y0, x1, y1, BARK[2]);
  for (const [x, y] of [[5, 15], [11, 12], [8, 18], [3, 10]]) g.set(x, y, CHAR[1]);
  g.rect(1, 20, 14, 2, CHAR[2]);
  g.outline(OUT);
  ashTop(g, ASH[3]);
  return g.rows();
}

function wrackScorch() {
  const g = new Grid(16, 10);
  g.poly([[0, 9], [3, 5], [8, 4], [13, 5], [15, 9]], CHAR[1]);
  g.line(2, 8, 13, 6, CHAR[2]);
  g.line(4, 6, 11, 9, CHAR[0]);
  g.set(6, 7, HOT[0]);
  g.set(10, 6, HOT[1]);
  for (let x = 1; x < 15; x += 3) g.set(x, 9, ASH[2]);
  g.outline(OUT);
  return g.rows();
}

// (draft, 29 Nov 2026, P2) A river pebble, for Bramble to throw in a scene.
function pebble() {
  const g = new Grid(6, 5);
  g.oval(3, 2, 2, 2, STONE[2]);
  g.set(2, 1, STONE[3]);
  g.outline(OUT);
  return g.rows();
}

export const RV_PROP_SPRITES = {
  rv_signpost: signpost(),
  rv_rowboat: rowboat(),
  rv_wading_pole: wadingPole(0),
  rv_wading_pole_b: wadingPole(1),
  rv_stilt_house: stiltHouse(),
  rv_lugg: lugg(0),
  rv_haul_post: haulPost(),
  rv_mooring_stone: mooringStone(),
  rv_chapel: chapel(),
  rv_willow: willow(),
  rv_willow_foot: willowFoot(),
  rv_willow_stump: willowStump(),
  rv_lock_cottage: lockCottage(),
  rv_culvert: culvert(),
  rv_lock_gate: lockGate(),
  rv_painted_sign: paintedSign(),
  rv_parapet: parapet(16),
  rv_parapet_wide: parapet(32),
  rv_skyline: skyline(),
  rv_water_gate: waterGate(),
  rv_reeds: reeds(0),
  rv_reeds_b: reeds(3),
  rv_pollard: pollard(),
  rv_oilskins: oilskins(),
  rv_eel_traps: eelTraps(),
  rv_ladder: ladder(),
  rv_pike_bones: pikeBones(),
  rv_ferry_bell: ferryBell(),
  rv_wrack: wrack(0),
  rv_wrack_b: wrack(2),
  rv_wrack_scorch: wrackScorch(),
  rv_pebble: pebble(),
};

// The willow with no whips (not a prop: the felling in ashwater.js reads it).
export const RV_WILLOW_BARE = willow(false);

// Things that move: Mother Lugg (a blink, and her pipe going up and down as she chews it).
export const RV_LUGG_SPRITES = { f1: lugg(0), f2: lugg(0), f3: lugg(1), f4: lugg(0), f5: lugg(2), f6: lugg(0) };

// How many tiles wide each one stands (the rest are one).
export const RV_FOOTPRINTS = {
  rv_signpost: 1, rv_rowboat: 2, rv_stilt_house: 3, rv_chapel: 5, rv_willow: 2, rv_willow_foot: 1,
  rv_lock_cottage: 3, rv_culvert: 2, rv_lock_gate: 3, rv_painted_sign: 2, rv_parapet_wide: 2,
  rv_skyline: 7, rv_water_gate: 4, rv_eel_traps: 2,
};
