import { SCREEN_WIDTH as W } from '../../config.js';
import { ease, clamp01, hash, stagePicture, drawDarkness, drawGlow, drawVignette, drawLetters, drawLine, titleGlow, fitSize, TITLE } from '../chapterOpenings.js';

// Chapter 1, Candlehollow (draft, 6 Dec 2026). Black. A spark drifts down and a single candle on the
// floor of a Ruins hall catches: the flame stands up, wavers, and its light spreads over the old purple
// flagstones. Then the hall's candelabras catch in pairs, one pair after another, away up the hall to
// the far wall, and the place is there, warm and quiet. CHAPTER ONE comes up out of the dark, and the
// name catches a letter at a time, like wicks, left to right.
// The hall is built from the Ruins' own tiles (tileset.js: floor, rug, wall, candelabras).

const HALL = {
  id: 'opening_candlehollow',
  area: 'ruins',
  tiles: [
    '####################',
    '#WWWWWWWWWWWWWWWWWW#',
    '#WWWWWWWWWWWWWWWWWW#',
    '#..................#',
    '#..C...........C...#',
    '#..................#',
    '#......rrrrrr......#',
    '#..C...rrrrrr..C...#',
    '#......rrrrrr......#',
    '#......rrrrrr......#',
    '#..C...rrrrrr..C...#',
    '#......rrrrrr......#',
    '#..................#',
    '#..................#',
    '#..................#',
  ],
};

// The candle on the floor, and when things happen.
const CANDLE = { x: 160, y: 206 };
const SPARK_FROM = 0.6;
const CATCH = 1.7;
// The candelabras' three flames (world pixels from the tile's top-left), and when each pair catches.
const PAIRS = [
  { at: 3.0, row: 10 },
  { at: 3.55, row: 7 },
  { at: 4.1, row: 4 },
];
const FLAMES = [[2, -18], [7, -21], [12, -18]];
const NUMBER_AT = 4.7;
const NAME_AT = 5.7;
const LETTER_GAP = 0.09;

function flicker(t, seed) {
  return 0.85 + 0.1 * Math.sin(t * 9.3 + seed) + 0.05 * Math.sin(t * 23.1 + seed * 2.7);
}

// The candle: a stub of wax in a little iron dish, its flame `grow` (0 to 1) of full height.
function drawCandle(ctx, t, grow) {
  const { x, y } = CANDLE;
  ctx.fillStyle = '#120c1c';
  ctx.fillRect(x - 6, y + 1, 12, 3);
  ctx.fillStyle = '#3a2a5e';
  ctx.fillRect(x - 5, y + 1, 10, 1);
  ctx.fillStyle = '#120c1c';
  ctx.fillRect(x - 3, y - 13, 6, 14);
  ctx.fillStyle = '#e8d8b8';
  ctx.fillRect(x - 2, y - 12, 4, 13);
  ctx.fillStyle = '#c8b898';
  ctx.fillRect(x + 1, y - 12, 1, 13);
  // A drip down the side.
  ctx.fillStyle = '#f4ead4';
  ctx.fillRect(x - 2, y - 12, 1, 5);
  // The wick.
  ctx.fillStyle = '#120c1c';
  ctx.fillRect(x, y - 15, 1, 3);
  if (grow <= 0) return;
  // The flame: a tall teardrop that leans and wavers, smooth over many frames.
  const h = Math.round((3 + 7 * grow) * flicker(t, 1));
  const lean = Math.round(Math.sin(t * 2.3) * 1.2 * grow);
  for (let i = 0; i < h; i++) {
    const k = i / h;
    const w = k < 0.3 ? 1 : k < 0.75 ? 2 : 3;
    const color = k < 0.25 ? '#fff6d8' : k < 0.6 ? '#ffe08a' : '#ffb347';
    ctx.fillStyle = color;
    const sway = Math.round(lean * (1 - k));
    ctx.fillRect(x - Math.floor(w / 2) + sway, y - 15 - h + i + 1, w, 1);
  }
  ctx.fillStyle = '#7fb8ff';
  ctx.fillRect(x, y - 15, 1, 1);
}

export const CANDLEHOLLOW = {
  chapter: 1,
  song: 'openingCandle',
  length: 9.6,
  // The short one (loading a save) starts as the last candelabras catch.
  shortFrom: 4.0,

  draw(ctx, t) {
    const hall = stagePicture(HALL);
    // The camera eases up the hall a little as the lights go away up it.
    const camY = Math.round(-6 * ease((t - 2.8) / 3.5));
    ctx.drawImage(hall.canvas, 0, camY);
    const grow = ease((t - CATCH) / 0.9);
    const lights = [];
    // The candle's light: a flare as it catches, then breathing.
    if (t > CATCH) {
      const r = (34 + 62 * ease((t - CATCH) / 1.6)) * flicker(t, 3);
      lights.push({ x: CANDLE.x, y: CANDLE.y - 14, r, a: 0.95 });
    }
    const caught = [];
    for (const pair of PAIRS) {
      const k = ease((t - pair.at) / 0.6);
      if (k <= 0) continue;
      for (const tx of [3, 15]) {
        const x = tx * 16 + 8;
        const y = pair.row * 16 + camY - 22;
        lights.push({ x, y, r: (16 + 50 * k) * flicker(t, tx + pair.row), a: 0.9 * k });
        caught.push({ tx, row: pair.row, k });
      }
    }
    // Late on, the whole hall comes up a little, as eyes get used to it.
    const settle = 0.25 * ease((t - 4.4) / 2);
    drawDarkness(ctx, lights, 1 - settle, '4, 2, 10');
    // Warm light over the top of everything lit.
    if (t > CATCH) drawGlow(ctx, CANDLE.x, CANDLE.y - 14, 70, '255, 170, 80', 0.22 * grow * flicker(t, 5));
    for (const { tx, row, k } of caught) {
      const x = tx * 16;
      const y = row * 16 + camY;
      drawGlow(ctx, x + 8, y - 22, 34, '255, 170, 80', 0.2 * k * flicker(t, tx));
      // Fresh flames over the candelabra's, each one standing up as it catches.
      FLAMES.forEach(([fx, fy], i) => {
        const fk = ease((k - i * 0.15) / 0.6);
        if (fk <= 0) return;
        const fh = Math.max(1, Math.round((2 + 2 * fk) * flicker(t, tx * 3 + i)));
        ctx.fillStyle = '#ffcc66';
        ctx.fillRect(x + fx, y + fy - fh, 2, fh);
        ctx.fillStyle = '#fff2c0';
        ctx.fillRect(x + fx, y + fy - 1, 2, 1);
      });
    }
    // Before it catches, the candle is only just there, in the spark's light as it comes down.
    if (t < CATCH) {
      drawCandle(ctx, t, 0);
      drawDarkness(ctx, [{ x: CANDLE.x, y: CANDLE.y - 8, r: 30 * clamp01((t - 1.0) / 0.7), a: 0.6 }], 1, '0, 0, 0');
    }
    // The spark, drifting down to the wick and swinging as it falls.
    if (t > SPARK_FROM && t < CATCH + 0.05) {
      const k = clamp01((t - SPARK_FROM) / (CATCH - SPARK_FROM));
      const sx = CANDLE.x + Math.sin(k * 5.5) * 10 * (1 - k);
      const sy = 40 + (CANDLE.y - 16 - 40) * (1 - (1 - k) * (1 - k) * 0.4 - 0.6 * (1 - k)) ;
      drawGlow(ctx, sx, sy, 7, '255, 200, 120', 0.6);
      ctx.fillStyle = '#fff2c0';
      ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
      // A faint trail.
      for (let i = 1; i < 5; i++) {
        const kk = Math.max(0, k - i * 0.025);
        const tx = CANDLE.x + Math.sin(kk * 5.5) * 10 * (1 - kk);
        const ty = 40 + (CANDLE.y - 16 - 40) * (1 - (1 - kk) * (1 - kk) * 0.4 - 0.6 * (1 - kk));
        ctx.fillStyle = `rgba(255, 190, 110, ${(0.5 - i * 0.1).toFixed(2)})`;
        ctx.fillRect(Math.round(tx), Math.round(ty), 1, 1);
      }
    }
    drawCandle(ctx, t, grow);
    // A few motes of dust turning in the candle's warmth.
    for (let i = 0; i < 14; i++) {
      const life = (t * 0.18 + hash(i)) % 1;
      const mx = CANDLE.x - 40 + hash(i + 20) * 80 + Math.sin(t * 0.7 + i) * 6;
      const my = CANDLE.y - 10 - life * 90;
      const a = grow * Math.sin(life * Math.PI) * 0.5;
      if (a <= 0.02) continue;
      ctx.fillStyle = `rgba(255, 214, 150, ${a.toFixed(2)})`;
      ctx.fillRect(Math.round(mx), Math.round(my), 1, 1);
    }
    drawVignette(ctx, 0.85, 60, 190);
    void W;
  },

  drawTitle(ctx, t, words) {
    const cx = TITLE.cx;
    const numberY = 150;
    const nameY = 186;
    const na = ease((t - NUMBER_AT) / 0.8);
    drawLine(ctx, words.number, cx, numberY + (1 - na) * 8, TITLE.numberSize, { alpha: na, color: '#e8d8b8', shadow: '#1c1410' });
    const size = fitSize(ctx, words.name, TITLE.nameSize);
    const lit = clamp01((t - NAME_AT) / 0.3);
    titleGlow(ctx, cx, nameY + size / 2, 300, '255, 170, 80', ease((t - NAME_AT - 0.4) / 1.2));
    if (lit <= 0) return;
    // Each letter catches like a wick: a bright flare, then settling to the warm gold of the Ruins' lamps.
    drawLetters(ctx, words.name, cx, nameY, size, (i) => {
      const age = t - NAME_AT - i * LETTER_GAP;
      if (age <= 0) return { alpha: 0 };
      const flare = Math.max(0, 1 - age / 0.5);
      const settle = ease(age / 0.6);
      const color = flare > 0.5 ? '#fff6d8' : flare > 0.1 ? '#ffe08a' : '#ffcc66';
      return { alpha: settle, dy: Math.round((1 - settle) * -6), color, shadow: '#5a3a10' };
    });
  },
};
