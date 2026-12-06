// Props for Chapter 6's CINDERFORD (area 7, rooms `fd_*`): the land's old market town, standing,
// black and roofless, empty. The water gate's portcullis and its winch; the market cross with its
// clock stopped at ten to four; iron stall frames; the post office's pigeonholes, counter and Mr
// Penny, the old pigeon who still sorts the post; the dyers' vats (the only colour in town) and the
// cloths on their rails; the great bell fallen and split; the guild's long table and its painting;
// a washing line of clothes gone to ash; alley barricades and a cellar grating still smouldering;
// the schoolroom's desks and slates and board; the wharf's crane; the engine house's crew board and
// hose reel; hoses laid across the fire square; the mayor's black topiary and dry fountain; the
// town's sign; and the strongroom's pay packets. Drawn like ashProps.js (its painter and palette:
// 16 pixels to a tile, standing on the bottom edge and centred over the footprint). Every id starts
// `fd_`. (draft, 25 November 2026)

import { AR_PALETTE, Grid, roll, CHAR, STONE, WOOD } from './ashProps.js';
import { CINDERFORD_ENGINE_OW_FIRST, CINDERFORD_ENGINE_PALETTE } from './cinderford_engine.js';

export const FD_PALETTE = AR_PALETTE;

const IRON = ['#141212', '#262222', '#3a3434', '#56504c', '#746c66'];
const BLACK = ['#1c1918', '#2a2624', '#3a3533', '#4a4440', '#5c5652'];
const ASHC = ['#74706b', '#8b8782', '#a6a29b', '#c9c5bd'];
const BRASS = ['#5a4218', '#8a6a2a', '#c8a040', '#e8c860'];
const PAPER = ['#8a8070', '#b0a690', '#d0c8b4', '#ece4d0'];
const BLUE = ['#1e3048', '#2e4a6e', '#46689a', '#6a8cbc'];
const MADDER = ['#4a1a18', '#7a2a24', '#a8403a', '#c86a5a'];
const WELD = ['#5a4a18', '#8a7428', '#b89a3a', '#d8c060'];
const PIGEON = ['#3a3c44', '#565a66', '#7a7e8a', '#a0a4ae', '#c8ccd4'];
const NECK = ['#3a5a4a', '#5a7a6a', '#6a5a7a'];
const SLATE = ['#1e2226', '#2e3438', '#454c52'];
const CHALK = ['#c8c4bc', '#e8e4dc'];
const HOT = ['#5a1a0a', '#8a2a0c', '#c84a14', '#e0601a', '#ffa040'];
const OUT = '#121010';

// A soft shadow on the ground under a thing.
function shadow(g, x0, x1, y) {
  g.rect(x0, y, x1 - x0 + 1, 1, 'rgba(0, 0, 0, 0.32)');
}

// Ash settled on the upper edges of a thing: the highest pixel of every other column.
function ashTop(g, c = ASHC[1], every = 2) {
  for (let x = 0; x < g.w; x += every) {
    for (let y = 0; y < g.h; y++) if (g.get(x, y) && !String(g.get(x, y)).startsWith('rgba')) { g.set(x, y, c); break; }
  }
}

// --- The water gate's portcullis: iron bars, stuck low; and wound up out of the way. ---
function portcullis(up) {
  const g = new Grid(16, 30);
  const bottom = up ? 8 : 29;
  for (let x = 1; x < 16; x += 3) {
    g.rect(x, 0, 2, bottom, IRON[1]);
    g.rect(x, 0, 1, bottom, IRON[3]);
    g.set(x, bottom, IRON[3]);
    g.set(x + 1, bottom, IRON[2]);
  }
  for (let y = 2; y < bottom - 2; y += 6) { g.rect(0, y, 16, 2, IRON[2]); g.rect(0, y, 16, 1, IRON[4]); }
  if (!up) { for (let x = 0; x < 16; x += 2) g.set(x, 28, ASHC[0]); shadow(g, 0, 15, 29); }
  return g.rows();
}

// --- The winch: a drum of chain on a frame, a crank. Turned, the chain's wound on. ---
function winch(on) {
  const g = new Grid(18, 22);
  g.rect(2, 8, 2, 13, WOOD[1]);
  g.rect(14, 8, 2, 13, WOOD[1]);
  g.rect(2, 8, 1, 13, WOOD[2]);
  g.oval(9, 12, 5, 4, IRON[1]);
  for (let i = 0; i < (on ? 6 : 3); i++) g.rect(5, 9 + i, 9, 1, i % 2 ? IRON[3] : IRON[2]);
  g.line(9, 12, on ? 15 : 3, on ? 6 : 6, IRON[3]);
  g.rect(on ? 14 : 2, on ? 4 : 4, 3, 3, WOOD[2]);
  g.line(9, 8, 9, 0, IRON[2]);
  ashTop(g);
  shadow(g, 1, 16, 21);
  return g.rows();
}

// --- The market cross: a stone shaft on steps, a clock head on top, stopped at ten to four. ---
function marketCross() {
  const g = new Grid(32, 58);
  // The steps.
  g.rect(2, 50, 28, 7, BLACK[2]); g.rect(2, 50, 28, 1, BLACK[4]);
  g.rect(5, 44, 22, 6, BLACK[2]); g.rect(5, 44, 22, 1, BLACK[4]);
  g.rect(8, 39, 16, 5, BLACK[2]); g.rect(8, 39, 16, 1, BLACK[4]);
  // The shaft.
  g.rect(13, 16, 6, 23, BLACK[1]); g.rect(13, 16, 2, 23, BLACK[3]);
  // The clock head, four faces (one shown), a little roof.
  g.rect(9, 4, 14, 13, BLACK[2]);
  g.rect(9, 4, 14, 1, BLACK[4]);
  g.poly([[8, 4], [16, -1], [24, 4]], BLACK[1]);
  g.oval(16, 10, 5, 5, PAPER[1]);
  g.oval(16, 10, 4, 4, PAPER[2]);
  for (let a = 0; a < 12; a++) g.set(Math.round(16 + Math.cos((a / 12) * 6.283) * 4), Math.round(10 + Math.sin((a / 12) * 6.283) * 4), CHAR[1]);
  // Ten to four: the hour hand short, nearly at four; the minute hand long, at ten.
  g.line(16, 10, 18, 11, CHAR[0]);
  g.line(16, 10, 13, 8, CHAR[0]);
  g.set(16, 10, BRASS[2]);
  // Soot up the shaft, ash on every ledge.
  for (let y = 18; y < 38; y += 3) g.set(17, y, CHAR[1]);
  ashTop(g, ASHC[2], 1);
  g.outline(OUT);
  shadow(g, 1, 31, 57);
  return g.rows();
}

// --- An iron market stall frame, two bays, a rag of its awning left. ---
function stall(rag) {
  const g = new Grid(32, 26);
  for (const x of [2, 15, 28]) { g.rect(x, 4, 2, 21, IRON[1]); g.rect(x, 4, 1, 21, IRON[3]); }
  g.rect(2, 4, 28, 2, IRON[2]); g.rect(2, 4, 28, 1, IRON[4]);
  g.rect(2, 14, 28, 2, WOOD[0]); g.rect(2, 14, 28, 1, WOOD[1]);
  if (rag) { g.poly([[5, 6], [13, 6], [10, 11], [7, 9]], MADDER[0]); g.line(5, 6, 13, 6, MADDER[1]); }
  else { g.rect(19, 12, 4, 2, IRON[2]); g.rect(24, 11, 3, 3, CHAR[2]); }
  ashTop(g);
  shadow(g, 1, 30, 25);
  return g.rows();
}

// --- The post office: a wall of pigeonholes with letters still in them; the counter. ---
function pigeonholes() {
  const g = new Grid(48, 34);
  g.rect(1, 2, 46, 31, WOOD[1]);
  g.rect(1, 2, 46, 1, WOOD[3]);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 9; c++) {
      const x = 3 + c * 5;
      const y = 5 + r * 5;
      g.rect(x, y, 4, 4, CHAR[1]);
      if (roll(r * 9 + c) < 0.7) { g.rect(x, y + 1, 4, 3, PAPER[roll(r * 3 + c * 7) < 0.5 ? 1 : 2]); g.set(x + 1, y + 2, CHAR[2]); }
    }
  }
  g.rect(1, 30, 46, 3, WOOD[0]);
  g.outline(OUT);
  return g.rows();
}

function counter() {
  const g = new Grid(48, 22);
  g.rect(0, 6, 48, 15, WOOD[1]);
  g.rect(0, 6, 48, 3, WOOD[3]);
  g.rect(0, 8, 48, 1, WOOD[0]);
  for (let x = 4; x < 48; x += 11) g.rect(x, 11, 8, 7, WOOD[2]);
  // A brass scale and a stack of letters, tied with string.
  g.rect(8, 2, 6, 4, BRASS[1]); g.rect(7, 2, 8, 1, BRASS[3]);
  g.rect(30, 3, 7, 3, PAPER[2]); g.rect(30, 3, 7, 1, PAPER[3]); g.line(33, 3, 33, 5, MADDER[1]);
  g.outline(OUT);
  shadow(g, 0, 47, 21);
  return g.rows();
}

// --- Mr Penny: a very old pigeon in a postmaster's cap and half-moon spectacles, sorting. ---
function penny(frame) {
  const g = new Grid(22, 26);
  const bob = frame === 1 ? 1 : 0;
  // Body, grey; the green and purple sheen on his neck.
  g.oval(11, 17, 7, 7, PIGEON[2]);
  g.oval(11, 18, 6, 5, PIGEON[3]);
  g.oval(11, 11 + bob, 4, 4, PIGEON[2]);
  g.rect(8, 13 + bob, 7, 2, NECK[0]);
  g.set(9, 13 + bob, NECK[2]); g.set(12, 14 + bob, NECK[1]);
  // His head, the cap, the spectacles low on his beak.
  g.oval(11, 7 + bob, 4, 4, PIGEON[3]);
  g.rect(6, 2 + bob, 10, 3, BLUE[0]); g.rect(6, 4 + bob, 12, 1, CHAR[1]); g.rect(9, 2 + bob, 2, 1, BRASS[2]);
  g.rect(5, 8 + bob, 3, 2, '#c09060'); g.set(4, 9 + bob, '#a07040');
  g.set(9, 7 + bob, CHAR[0]); g.set(8, 8 + bob, BRASS[3]); g.set(10, 8 + bob, BRASS[3]); g.set(9, 8 + bob, BRASS[2]);
  // A wing out with a letter in it, lifting on the third frame.
  const ly = frame === 2 ? 11 : 15;
  g.oval(16, 18, 3, 5, PIGEON[1]);
  g.rect(15, ly, 6, 4, PAPER[3]); g.rect(15, ly, 6, 1, PAPER[2]); g.set(17, ly + 2, MADDER[1]);
  // Feet on the stool.
  g.rect(8, 24, 2, 1, '#c07060'); g.rect(13, 24, 2, 1, '#c07060');
  g.outline(OUT);
  return g.rows();
}

// --- The letters for Hearth, tied in a bundle; and a pillar box. ---
function letters() {
  const g = new Grid(14, 9);
  g.rect(1, 2, 12, 6, PAPER[2]); g.rect(1, 2, 12, 1, PAPER[3]);
  g.rect(2, 1, 10, 1, PAPER[1]);
  g.line(7, 1, 7, 7, MADDER[1]); g.line(1, 5, 12, 5, MADDER[1]);
  g.outline(OUT);
  return g.rows();
}

function pillarBox() {
  const g = new Grid(14, 26);
  g.rect(2, 6, 10, 19, MADDER[1]);
  g.rect(2, 6, 3, 19, MADDER[2]);
  g.oval(7, 6, 5, 3, MADDER[1]); g.oval(7, 5, 5, 2, MADDER[2]);
  g.rect(4, 11, 7, 1, CHAR[0]);
  g.rect(2, 23, 10, 2, MADDER[0]);
  for (let y = 9; y < 24; y += 4) g.set(10, y, CHAR[2]);
  ashTop(g, ASHC[1], 1);
  g.outline(OUT);
  shadow(g, 1, 12, 25);
  return g.rows();
}

// --- The dyers' vats, crusted in the colour they held; a cloth rail on posts; the torn strip. ---
function vat(col) {
  const g = new Grid(26, 20);
  g.oval(13, 9, 12, 5, STONE[1]);
  g.rect(1, 9, 24, 9, STONE[1]);
  g.rect(1, 9, 4, 9, STONE[2]);
  g.oval(13, 9, 10, 4, col[1]);
  g.oval(13, 9, 8, 3, col[2]);
  for (let i = 0; i < 5; i++) g.set(6 + Math.floor(roll(i + col[0].length) * 14), 8 + (i % 3), col[3]);
  g.rect(1, 17, 24, 2, STONE[0]);
  // The colour run down the outside.
  g.line(20, 12, 20, 17, col[1]); g.line(8, 13, 8, 16, col[1]);
  g.outline(OUT);
  shadow(g, 0, 25, 19);
  return g.rows();
}

function clothRail(cols) {
  const g = new Grid(32, 30);
  g.rect(1, 2, 2, 27, WOOD[1]); g.rect(29, 2, 2, 27, WOOD[1]);
  g.rect(1, 2, 30, 2, WOOD[2]);
  cols.forEach((col, i) => {
    const x = 4 + i * 8;
    g.rect(x, 4, 7, 16 + (i % 2) * 3, col[1]);
    g.rect(x, 4, 2, 16 + (i % 2) * 3, col[2]);
    g.rect(x, 4, 7, 1, ASHC[1]);
    for (let y = 8; y < 18; y += 4) g.set(x + 4, y, col[0]);
  });
  ashTop(g);
  g.outline(OUT);
  shadow(g, 0, 31, 29);
  return g.rows();
}

// The strip torn from the blue cloth, years ago, on a nail in a post.
function blueStrip() {
  const g = new Grid(12, 26);
  g.rect(5, 2, 3, 23, WOOD[1]); g.rect(5, 2, 1, 23, WOOD[2]);
  g.set(7, 8, IRON[4]);
  g.poly([[7, 8], [10, 9], [9, 16], [8, 13]], BLUE[1]);
  g.set(8, 9, BLUE[2]);
  g.outline(OUT);
  shadow(g, 3, 9, 25);
  return g.rows();
}

// --- The great bell, fallen from the top of the tower and split. ---
function bellFallen() {
  const g = new Grid(44, 30);
  g.poly([[6, 28], [10, 10], [16, 4], [26, 4], [32, 10], [38, 28]], BRASS[0]);
  g.poly([[9, 27], [12, 11], [17, 6], [22, 6], [20, 27]], BRASS[1]);
  g.poly([[12, 26], [14, 12], [17, 8], [19, 8], [17, 26]], BRASS[2]);
  g.rect(4, 26, 36, 3, BRASS[0]);
  g.rect(4, 26, 36, 1, BRASS[2]);
  // The split, black, from the lip up.
  g.line(25, 28, 27, 18, CHAR[0]); g.line(27, 18, 25, 11, CHAR[0]); g.line(26, 28, 28, 18, CHAR[1]);
  // Soot and ash on its shoulders.
  g.rect(16, 4, 10, 2, CHAR[2]);
  ashTop(g, ASHC[1], 1);
  g.outline(OUT);
  shadow(g, 2, 42, 29);
  return g.rows();
}

// --- The guild's long table, still laid for the feast; and its painting. ---
function feastTable() {
  const g = new Grid(64, 22);
  g.rect(0, 6, 64, 6, WOOD[2]); g.rect(0, 6, 64, 1, WOOD[3]);
  g.rect(0, 12, 64, 2, WOOD[0]);
  for (const x of [2, 30, 60]) g.rect(x, 14, 2, 7, WOOD[0]);
  for (let i = 0; i < 9; i++) {
    const x = 3 + i * 7;
    g.oval(x, 8, 2, 1, PAPER[1]);
    if (roll(i + 4) < 0.6) g.rect(x - 1, 4, 2, 3, BRASS[1]);
    g.set(x + 2, 8, CHAR[1]);
  }
  // A great pie dish, black inside; candlesticks long since out.
  g.oval(32, 7, 4, 2, CHAR[1]); g.oval(32, 6, 3, 1, CHAR[0]);
  ashTop(g, ASHC[1], 1);
  g.outline(OUT);
  shadow(g, 0, 63, 21);
  return g.rows();
}

function guildPainting() {
  const g = new Grid(40, 30);
  g.rect(0, 0, 40, 26, BRASS[1]); g.rect(0, 0, 40, 1, BRASS[3]);
  g.rect(2, 2, 36, 22, '#6a5a42');
  // The hall as it was: a roof of beams, a long table, the dais and its stair at the right.
  g.rect(2, 2, 36, 6, '#4a3424');
  for (let x = 4; x < 38; x += 6) g.line(x, 2, x + 3, 7, '#2a1e16');
  g.rect(5, 15, 22, 3, '#8a5a34');
  g.rect(28, 12, 10, 6, '#7a6a52');
  g.rect(28, 12, 10, 1, '#a89878');
  // The stair to the dais: a little bright line, where the drift is now.
  g.rect(26, 16, 2, 2, '#d8c8a0'); g.set(27, 15, '#d8c8a0');
  for (let i = 0; i < 6; i++) g.set(7 + i * 4, 13, '#c8a060');
  // Cracks in the paint, soot across the top.
  g.line(10, 3, 14, 9, '#2a2018'); g.rect(2, 2, 36, 2, CHAR[1]);
  // The nail it hangs from.
  g.rect(19, 0, 2, 1, IRON[4]);
  g.outline(OUT);
  return g.rows();
}

// The scholar's measurement chalked on the dais: long faded. Flat.
function chalkMeasure() {
  const g = new Grid(28, 10);
  g.line(1, 6, 26, 6, CHALK[0]);
  g.line(1, 4, 1, 8, CHALK[0]); g.line(26, 4, 26, 8, CHALK[0]);
  for (let x = 4; x < 26; x += 3) g.set(x, 5, CHALK[0]);
  g.rect(10, 1, 7, 1, CHALK[0]);
  return g.rows();
}

// --- The backstreets: a washing line of clothes gone to ash, holding their shape. ---
function washingLine() {
  const g = new Grid(48, 32);
  g.rect(1, 2, 2, 29, WOOD[1]); g.rect(45, 2, 2, 29, WOOD[1]);
  g.rect(1, 2, 2, 1, WOOD[3]); g.rect(45, 2, 2, 1, WOOD[3]);
  for (let x = 3; x < 45; x++) g.set(x, 4 + Math.round(Math.sin(((x - 3) / 42) * Math.PI) * 3), CHAR[2]);
  // A shirt, a dress, two socks, a sheet: grey, holding their shape.
  const sag = (x) => 4 + Math.round(Math.sin(((x - 3) / 42) * Math.PI) * 3);
  g.poly([[6, sag(6)], [14, sag(14)], [15, sag(14) + 4], [13, sag(14) + 4], [13, sag(14) + 12], [7, sag(6) + 12], [7, sag(6) + 4], [5, sag(6) + 4]], ASHC[1]);
  g.poly([[18, sag(18)], [25, sag(25)], [27, sag(25) + 16], [16, sag(18) + 16]], ASHC[2]);
  g.rect(29, sag(29), 3, 7, ASHC[1]); g.rect(29, sag(29) + 6, 5, 2, ASHC[1]);
  g.rect(35, sag(35), 8, 14, ASHC[2]); g.rect(35, sag(35), 2, 14, ASHC[3]);
  // Flakes coming off the hem.
  for (let i = 0; i < 6; i++) g.set(8 + i * 6, 22 + (i % 3), ASHC[3]);
  g.outline(OUT);
  shadow(g, 0, 47, 31);
  return g.rows();
}

// --- An alley barricade: chairs, a door, a table, piled up; it burns. And what's left. ---
function barricade() {
  const g = new Grid(16, 24);
  g.rect(1, 8, 14, 15, WOOD[0]);
  g.poly([[0, 22], [3, 6], [8, 3], [14, 7], [16, 22]], WOOD[1]);
  g.line(2, 18, 14, 9, WOOD[2]); g.line(3, 9, 13, 20, WOOD[2]);
  g.rect(5, 10, 6, 4, WOOD[0]); g.rect(5, 10, 6, 1, WOOD[3]);
  g.line(9, 3, 12, -1, WOOD[1]); g.line(4, 5, 2, 0, WOOD[1]);
  ashTop(g, ASHC[1], 1);
  g.outline(OUT);
  shadow(g, 0, 15, 23);
  return g.rows();
}

function barricadeScorch() {
  const g = new Grid(16, 8);
  g.oval(8, 4, 7, 3, CHAR[1]);
  for (let i = 0; i < 6; i++) g.set(3 + i * 2, 3 + (i % 2), CHAR[3]);
  g.set(6, 4, HOT[1]);
  return g.rows();
}

// A cellar grating in the street with a red glow under it: something down there never went out.
function cellarGlow(frame) {
  const g = new Grid(16, 12);
  g.rect(1, 2, 14, 9, HOT[frame % 2 ? 2 : 1]);
  g.rect(3, 4, 10, 5, HOT[frame % 2 ? 3 : 2]);
  if (frame === 2) g.rect(6, 5, 4, 2, HOT[4]);
  for (let x = 1; x < 15; x += 3) g.rect(x, 1, 1, 10, IRON[2]);
  g.rect(0, 1, 16, 1, IRON[3]); g.rect(0, 10, 16, 1, IRON[1]);
  return g.rows();
}

// --- The schoolroom: desks with slates; the board with the last lesson. ---
function desk() {
  const g = new Grid(16, 16);
  g.rect(1, 4, 14, 4, WOOD[2]); g.rect(1, 4, 14, 1, WOOD[3]);
  g.rect(2, 8, 2, 7, WOOD[0]); g.rect(12, 8, 2, 7, WOOD[0]);
  g.rect(4, 2, 8, 5, SLATE[1]); g.rect(4, 2, 8, 1, WOOD[1]);
  g.line(5, 4, 10, 4, CHALK[0]); g.line(5, 5, 8, 5, CHALK[0]);
  ashTop(g, ASHC[2], 3);
  g.outline(OUT);
  shadow(g, 1, 14, 15);
  return g.rows();
}

function blackboard() {
  const g = new Grid(48, 30);
  g.rect(2, 2, 44, 20, SLATE[0]);
  g.rect(1, 1, 46, 1, WOOD[2]); g.rect(1, 22, 46, 2, WOOD[2]);
  g.rect(1, 1, 1, 23, WOOD[1]); g.rect(46, 1, 1, 23, WOOD[1]);
  // The last lesson: a sum, and a line of joined-up writing half rubbed out.
  g.line(5, 6, 20, 6, CHALK[1]);
  g.line(5, 10, 14, 10, CHALK[0]); g.line(17, 10, 22, 10, CHALK[0]);
  g.line(26, 6, 42, 6, CHALK[0]); g.line(26, 10, 36, 10, CHALK[0]);
  g.line(5, 15, 30, 15, CHALK[0]);
  for (let x = 31; x < 42; x += 2) g.set(x, 15, SLATE[2]);
  // Its legs (an easel board), the chalk ledge.
  g.rect(6, 24, 2, 5, WOOD[0]); g.rect(40, 24, 2, 5, WOOD[0]);
  g.outline(OUT);
  shadow(g, 3, 44, 29);
  return g.rows();
}

// --- The wharf's crane: a timber jib on a post, a cargo net of apples turned to coal. ---
function crane() {
  const g = new Grid(32, 60);
  g.rect(4, 10, 4, 49, WOOD[1]); g.rect(4, 10, 1, 49, WOOD[2]);
  g.line(6, 12, 28, 4, WOOD[1]); g.line(6, 13, 28, 5, WOOD[0]);
  g.line(6, 30, 20, 9, WOOD[0]);
  g.rect(27, 4, 2, 2, IRON[3]);
  g.line(28, 6, 28, 30, IRON[2]);
  // The net and its coal apples.
  g.oval(27, 35, 5, 5, CHAR[1]);
  for (let i = 0; i < 8; i++) g.oval(24 + (i % 3) * 3, 32 + Math.floor(i / 3) * 3, 1, 1, CHAR[i % 2 ? 2 : 3]);
  for (let y = 31; y < 40; y += 2) g.line(22, y, 32, y, IRON[1]);
  g.rect(1, 54, 10, 5, STONE[1]); g.rect(1, 54, 10, 1, STONE[3]);
  ashTop(g, ASHC[1], 2);
  g.outline(OUT);
  shadow(g, 0, 31, 59);
  return g.rows();
}

// --- The engine house: the crew's board, and a hose reel. ---
function crewBoard() {
  const g = new Grid(26, 30);
  g.rect(2, 12, 2, 17, WOOD[1]); g.rect(22, 12, 2, 17, WOOD[1]);
  g.rect(0, 2, 26, 14, SLATE[0]); g.rect(0, 2, 26, 1, WOOD[2]); g.rect(0, 15, 26, 1, WOOD[2]);
  // CALLED OUT 3.52. ALL HANDS: two lines of chalk, then the names, each with its tick.
  g.line(2, 5, 18, 5, CHALK[1]); g.line(20, 5, 23, 5, CHALK[1]);
  g.line(2, 8, 14, 8, CHALK[1]);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { g.line(2 + c * 8, 11 + r * 2, 6 + c * 8, 11 + r * 2, CHALK[0]); }
  g.outline(OUT);
  shadow(g, 1, 24, 29);
  return g.rows();
}

function hoseReel() {
  const g = new Grid(20, 22);
  g.rect(2, 8, 2, 13, IRON[2]); g.rect(16, 8, 2, 13, IRON[2]);
  g.oval(10, 11, 7, 7, MADDER[0]);
  for (let r = 6; r > 1; r -= 2) g.oval(10, 11, r, r, r % 4 ? MADDER[1] : MADDER[0]);
  g.oval(10, 11, 1, 1, BRASS[2]);
  ashTop(g);
  g.outline(OUT);
  shadow(g, 1, 18, 21);
  return g.rows();
}

// A length of hose laid out across the cobbles, flat. Two bends.
function hose(variant) {
  const g = new Grid(32, 10);
  for (let x = 0; x < 32; x++) {
    const y = 4 + Math.round(Math.sin((x / 31) * Math.PI * (variant ? 2 : 1)) * 3);
    g.rect(x, y, 1, 2, MADDER[1]);
    g.set(x, y, MADDER[2]);
  }
  if (variant) { g.rect(29, 3, 3, 3, BRASS[1]); g.set(31, 4, BRASS[3]); }
  return g.rows();
}

// --- The mayor's garden: black topiary peacocks, and the dry fountain. ---
function topiary(flip) {
  const g = new Grid(20, 30);
  g.rect(6, 24, 8, 5, STONE[1]); g.rect(6, 24, 8, 1, STONE[3]);
  g.oval(10, 18, 5, 5, CHAR[1]);
  g.oval(flip ? 14 : 6, 11, 2, 4, CHAR[1]);
  g.oval(flip ? 15 : 5, 7, 2, 2, CHAR[2]);
  g.set(flip ? 17 : 3, 7, CHAR[3]);
  // The tail: a fan of burnt twigs.
  for (let i = 0; i < 5; i++) g.line(10, 16, (flip ? 2 : 18) + (flip ? 1 : -1) * i * 0, 6 + i * 3, CHAR[2]);
  for (let i = 0; i < 7; i++) g.set(4 + Math.floor(roll(i + (flip ? 9 : 0)) * 12), 12 + Math.floor(roll(i + 30) * 10), CHAR[3]);
  ashTop(g, ASHC[1], 2);
  g.outline(OUT);
  shadow(g, 4, 16, 29);
  return g.rows();
}

function fountain() {
  const g = new Grid(32, 34);
  g.oval(16, 25, 15, 6, STONE[2]);
  g.oval(16, 24, 13, 5, CHAR[1]);
  g.oval(16, 25, 11, 3, ASHC[0]);
  g.rect(13, 8, 6, 17, STONE[2]); g.rect(13, 8, 2, 17, STONE[3]);
  g.oval(16, 8, 6, 2, STONE[3]); g.oval(16, 7, 4, 1, STONE[2]);
  // A stone fish on top, its mouth dry for a hundred years.
  g.oval(16, 4, 3, 2, STONE[3]); g.set(19, 4, CHAR[0]); g.poly([[13, 4], [10, 1], [11, 6]], STONE[2]);
  ashTop(g, ASHC[2], 2);
  g.outline(OUT);
  shadow(g, 1, 31, 33);
  return g.rows();
}

// --- The town's sign by the east gate, on two posts, its name worn half off. ---
function townSign() {
  const g = new Grid(48, 34);
  g.rect(4, 10, 3, 23, WOOD[1]); g.rect(41, 10, 3, 23, WOOD[1]);
  g.rect(4, 10, 1, 23, WOOD[2]); g.rect(41, 10, 1, 23, WOOD[2]);
  g.rect(1, 4, 46, 12, WOOD[2]); g.rect(1, 4, 46, 1, WOOD[3]); g.rect(1, 15, 46, 1, WOOD[0]);
  // CINDER... and then nothing: the paint gone where the wind hit it.
  const letters = [[4, 0], [9, 0], [14, 0], [19, 0], [24, 0], [29, 0]];
  for (const [x] of letters) { g.rect(x, 7, 3, 5, PAPER[2]); g.rect(x + 1, 8, 1, 3, WOOD[2]); }
  for (let x = 34; x < 44; x += 3) g.set(x, 9, WOOD[1]);
  ashTop(g, ASHC[1], 1);
  g.outline(OUT);
  shadow(g, 2, 46, 33);
  return g.rows();
}

// --- The strongroom: the pay packets on their shelves, labelled; a strongbox. ---
function payPackets() {
  const g = new Grid(48, 34);
  g.rect(1, 2, 46, 31, WOOD[1]); g.rect(1, 2, 46, 1, WOOD[3]);
  for (let r = 0; r < 3; r++) {
    g.rect(1, 12 + r * 10, 46, 2, WOOD[0]);
    for (let c = 0; c < 10; c++) {
      const x = 3 + c * 4 + (r % 2);
      g.rect(x, 5 + r * 10, 3, 7, PAPER[roll(r * 10 + c) < 0.5 ? 1 : 2]);
      g.set(x + 1, 7 + r * 10, CHAR[2]);
    }
  }
  g.outline(OUT);
  return g.rows();
}

function strongbox() {
  const g = new Grid(20, 16);
  g.rect(1, 3, 18, 12, IRON[2]); g.rect(1, 3, 18, 2, IRON[4]);
  g.rect(1, 9, 18, 1, IRON[1]);
  g.rect(8, 7, 4, 4, BRASS[1]); g.set(10, 9, CHAR[0]);
  g.outline(OUT);
  shadow(g, 1, 18, 15);
  return g.rows();
}

// The skylight in the bank's roof: a frame of iron, its glass long gone, the dark below. Flat.
function skylight() {
  const g = new Grid(16, 16);
  g.rect(1, 1, 14, 14, IRON[2]);
  g.rect(3, 3, 10, 10, '#060505');
  g.line(8, 1, 8, 14, IRON[3]); g.line(1, 8, 14, 8, IRON[3]);
  g.set(4, 4, '#a0b0b0'); g.set(11, 11, '#a0b0b0');
  return g.rows();
}

// A sign bracket on a wall: the iron arm, its scrolled hook, and the sign gone. (Set dressing; the
// climbing rings beside them are the real thing.)
function signBracket() {
  const g = new Grid(14, 14);
  g.rect(1, 2, 2, 8, IRON[2]);
  g.line(2, 3, 12, 3, IRON[3]);
  g.line(3, 8, 10, 3, IRON[2]);
  g.set(12, 4, IRON[4]); g.set(12, 5, IRON[3]); g.set(11, 6, IRON[3]);
  g.outline(OUT);
  return g.rows();
}

// (draft, 28 Nov 2026) The post office's sign, so its door can't be missed: an iron bracket out of the
// house front, a red board with POST in brass hanging off it on two chains, and a lit lamp on a hook
// under the bracket's end (the one lamp still kept in town: Mr Penny trims it). `frame` flickers the flame.
const POST_FONT = {
  P: ['111', '101', '111', '100', '100'],
  O: ['111', '101', '101', '101', '111'],
  S: ['111', '100', '111', '001', '111'],
  T: ['111', '010', '010', '010', '010'],
};
function postSign(frame) {
  const g = new Grid(24, 26);
  // The bracket, bolted to the wall at the left.
  g.rect(0, 1, 2, 8, IRON[2]); g.set(0, 2, IRON[4]); g.set(0, 7, IRON[4]);
  g.rect(2, 2, 21, 1, IRON[3]); g.line(2, 7, 12, 3, IRON[2]);
  g.rect(21, 3, 1, 1, IRON[3]);
  // Two chains down to the board.
  for (let y = 3; y < 6; y++) { g.set(4, y, y % 2 ? IRON[4] : IRON[2]); g.set(17, y, y % 2 ? IRON[4] : IRON[2]); }
  // The board: red, brass edge, POST in brass.
  g.rect(2, 6, 18, 9, MADDER[1]);
  g.rect(2, 6, 18, 1, BRASS[2]); g.rect(2, 14, 18, 1, BRASS[1]);
  g.rect(2, 6, 1, 9, BRASS[2]); g.rect(19, 6, 1, 9, BRASS[1]);
  g.rect(3, 7, 16, 1, MADDER[2]);
  let x = 4;
  for (const ch of 'POST') {
    POST_FONT[ch].forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') g.set(x + i, 8 + j, BRASS[3]); }));
    x += 4;
  }
  // The lamp on its hook under the bracket's end.
  g.rect(21, 3, 1, 3, IRON[3]);
  g.rect(19, 6, 5, 1, IRON[3]);
  g.rect(19, 7, 5, 6, IRON[1]);
  const flame = frame === 1 ? HOT[4] : frame === 2 ? WELD[3] : '#ffd070';
  g.rect(20, 8, 3, 4, frame === 2 ? HOT[3] : HOT[4]);
  g.rect(21, 9, 1, 2, flame);
  g.rect(19, 13, 5, 1, IRON[3]);
  ashTop(g, ASHC[1], 3);
  g.outline(OUT);
  return g.rows();
}

// (draft, 28 Nov 2026) A single letter dropped on the cobbles: a little trail of them leads to the post office.
function strayLetter(turn) {
  const g = new Grid(9, 7);
  if (turn) { g.rect(1, 1, 6, 5, PAPER[2]); g.rect(1, 1, 6, 1, PAPER[3]); g.line(1, 1, 4, 3, PAPER[1]); g.line(6, 1, 4, 3, PAPER[1]); g.set(5, 4, MADDER[2]); }
  else { g.rect(1, 2, 7, 4, PAPER[2]); g.rect(1, 2, 7, 1, PAPER[3]); g.line(1, 2, 4, 4, PAPER[1]); g.line(7, 2, 4, 4, PAPER[1]); g.set(2, 4, MADDER[2]); }
  g.outline(OUT);
  return g.rows();
}

// The engine standing in the fire square, from its own art (src/data/art/cinderford_engine.js).
const char = (() => {
  const probe = new Grid(1, 1);
  return (hex) => { probe.set(0, 0, hex); return probe.rows()[0]; };
})();
const engineProp = CINDERFORD_ENGINE_OW_FIRST.map((row) => [...row].map((ch) => (ch === '.' ? '.' : char(CINDERFORD_ENGINE_PALETTE[ch]))).join(''));

export const FD_PROP_SPRITES = {
  fd_portcullis: portcullis(false),
  fd_portcullis_up: portcullis(true),
  fd_winch: winch(false),
  fd_winch_on: winch(true),
  fd_market_cross: marketCross(),
  fd_stall: stall(false),
  fd_stall_rag: stall(true),
  fd_pigeonholes: pigeonholes(),
  fd_counter: counter(),
  fd_penny: penny(0),
  fd_letters: letters(),
  fd_pillar_box: pillarBox(),
  fd_vat_blue: vat(BLUE),
  fd_vat_red: vat(MADDER),
  fd_vat_yellow: vat(WELD),
  fd_cloth_rail: clothRail([BLUE, MADDER, WELD]),
  fd_cloth_rail_b: clothRail([WELD, BLUE, BLUE]),
  fd_blue_strip: blueStrip(),
  fd_bell_fallen: bellFallen(),
  fd_feast_table: feastTable(),
  fd_guild_painting: guildPainting(),
  fd_chalk_measure: chalkMeasure(),
  fd_washing_line: washingLine(),
  fd_barricade: barricade(),
  fd_barricade_scorch: barricadeScorch(),
  fd_cellar_glow: cellarGlow(0),
  fd_desk: desk(),
  fd_blackboard: blackboard(),
  fd_crane: crane(),
  fd_crew_board: crewBoard(),
  fd_hose_reel: hoseReel(),
  fd_hose: hose(0),
  fd_hose_b: hose(1),
  fd_topiary: topiary(false),
  fd_topiary_b: topiary(true),
  fd_fountain: fountain(),
  fd_town_sign: townSign(),
  fd_pay_packets: payPackets(),
  fd_strongbox: strongbox(),
  fd_skylight: skylight(),
  fd_sign_bracket: signBracket(),
  fd_post_sign: postSign(0),
  fd_stray_letter: strayLetter(false),
  fd_stray_letter_b: strayLetter(true),
  fd_engine: engineProp,
};

// Things that move: Mr Penny sorting, the glow under the grating.
export const FD_PENNY_SPRITES = { f1: penny(0), f2: penny(0), f3: penny(1), f4: penny(0), f5: penny(2), f6: penny(2) };
// (draft, 28 Nov 2026) The post office lamp's flame.
export const FD_POST_SIGN_SPRITES = { f1: postSign(0), f2: postSign(1), f3: postSign(0), f4: postSign(2) };
export const FD_CELLAR_GLOW_SPRITES = { f1: cellarGlow(0), f2: cellarGlow(1), f3: cellarGlow(2), f4: cellarGlow(1) };

export const FD_FOOTPRINTS = {
  fd_market_cross: 2, fd_stall: 2, fd_stall_rag: 2, fd_pigeonholes: 3, fd_counter: 3, fd_vat_blue: 2, fd_vat_red: 2,
  fd_vat_yellow: 2, fd_cloth_rail: 2, fd_cloth_rail_b: 2, fd_bell_fallen: 3, fd_feast_table: 4, fd_guild_painting: 3,
  fd_chalk_measure: 2, fd_washing_line: 3, fd_blackboard: 3, fd_crane: 2, fd_crew_board: 2, fd_hose: 2, fd_hose_b: 2,
  fd_fountain: 2, fd_town_sign: 3, fd_pay_packets: 3, fd_engine: 4, fd_winch: 1,
};
