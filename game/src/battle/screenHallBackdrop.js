import { SCREEN_WIDTH as W } from '../config.js';

// (draft, 11 Dec 2026) Chapter 7's painted hall: the Screen Tiger's fight (`backdrop: 'screenhall'`, rooms with
// `area: 'screenhall'`). A long dim hall of dark polished boards. Right across the back stands the temple's old
// gold folding screen, six panels, painted in ink with bamboo, a pine, rocks and cloud, and in the middle of it a
// tiger-shaped gap of bare gold where the tiger was. Two paper lanterns on stands, one each side. Painted once;
// each frame only the lantern glow moves. The band where everyone stands is kept calm and dark.
// The screen's panels (BACK_SCREEN, BACK_PANEL) are where it shows as an old painting while it hides in the paint
// (tigerStage.js).

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rect = (ctx, color, x, y, w = 1, h = 1) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
function blob(ctx, color, cx, cy, rx, ry) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.25))));
    ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
  }
}
const CACHED = new Map();
function cached(key, height, draw) {
  const id = `${key}:${height}`;
  if (!CACHED.has(id)) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = height;
    draw(canvas.getContext('2d'));
    CACHED.set(id, canvas);
  }
  return CACHED.get(id);
}

const INKK = '#15110d';
const WASH = '#4a4540';
const GOLD = ['#c9a544', '#c29c3c', '#d0ad4e', '#bb9436'];
export const BACK_SCREEN = { x: 16, y: 16, w: 288, h: 84 };
export const BACK_PANEL = BACK_SCREEN.w / 6;
// The middle of each panel, about where a tiger's eyes would be.
export const BACK_PANELS = Array.from({ length: 6 }, (_, i) => ({ x: BACK_SCREEN.x + BACK_PANEL * (i + 0.5), y: BACK_SCREEN.y + 34 }));

function bamboo(ctx, x, foot, height, lean) {
  for (let i = 0; i < height; i++) {
    const bx = x + (lean * i) / height;
    rect(ctx, i % 13 === 12 ? '#8d877c' : INKK, bx, foot - i, 2, 1);
  }
  for (const [u, s] of [[0.45, 1], [0.62, -1], [0.8, 1], [0.92, -1]]) {
    const y = foot - height * u;
    const bx = x + lean * u;
    for (let k = 0; k < 7; k++) rect(ctx, INKK, bx + s * (2 + k), y - k * 0.5, 1, k < 5 ? 2 : 1);
  }
}

function paint(ctx, height) {
  const floorY = 100;
  // The wall behind: dark timber, posts, a beam.
  rect(ctx, '#1d1612', 0, 0, W, floorY);
  for (let x = 0; x < W; x += 4) rect(ctx, hash(x) < 0.5 ? '#211914' : '#1a1410', x, 0, 4, floorY);
  rect(ctx, '#2c2019', 0, 6, W, 4);
  rect(ctx, '#3a2a20', 0, 6, W, 1);
  for (const x of [4, W - 10]) { rect(ctx, '#2c2019', x, 0, 6, floorY); rect(ctx, '#3a2a20', x, 0, 1, floorY); }
  // The floor: dark polished boards running away from you, the screen's gold lying in them.
  for (let y = floorY; y < height; y++) {
    const k = (y - floorY) / (height - floorY);
    rect(ctx, k < 0.12 ? '#2a1d14' : y % 9 === 0 ? '#1c130d' : '#24180f', 0, y, W, 1);
  }
  for (let i = 0; i < 9; i++) {
    const x0 = W / 2 + (i - 4) * 30;
    for (let y = floorY; y < height; y++) rect(ctx, '#1a120c', W / 2 + (x0 - W / 2) * (1 + ((y - floorY) / (height - floorY)) * 1.4), y, 1, 1);
  }
  for (let y = floorY + 1; y < floorY + 22; y++) {
    const fade = 1 - (y - floorY) / 22;
    ctx.fillStyle = `rgba(201, 165, 68, ${(0.2 * fade).toFixed(3)})`;
    if (y % 2) ctx.fillRect(BACK_SCREEN.x + 4, y, BACK_SCREEN.w - 8, 1);
  }
  // The screen: six panels of gold leaf in a black lacquer frame, standing in a shallow zigzag.
  const S = BACK_SCREEN;
  for (let p = 0; p < 6; p++) {
    const x = S.x + p * BACK_PANEL;
    const dy = p % 2 ? 2 : 0;
    rect(ctx, '#0e0a08', x, S.y + dy - 2, BACK_PANEL, S.h + 3);
    rect(ctx, GOLD[p % 2], x + 2, S.y + dy, BACK_PANEL - 3, S.h - 1);
    // Squares of leaf, a little different each.
    for (let gy = 0; gy < S.h - 1; gy += 14) {
      for (let gx = 0; gx < BACK_PANEL - 4; gx += 15) {
        const c = GOLD[Math.floor(hash(p * 50 + gx * 3 + gy) * 4)];
        rect(ctx, c, x + 2 + gx, S.y + dy + gy, Math.min(14, BACK_PANEL - 3 - gx), Math.min(13, S.h - 1 - gy));
      }
    }
    // The fold: light on one edge, shade on the other.
    rect(ctx, p % 2 ? '#8a6a1e' : '#e2c468', x + 2, S.y + dy, 1, S.h - 1);
    rect(ctx, '#5c4514', x + BACK_PANEL - 2, S.y + dy, 1, S.h - 1);
    // Brass feet.
    rect(ctx, '#0e0a08', x + 4, S.y + S.h + dy, 5, 3);
    rect(ctx, '#0e0a08', x + BACK_PANEL - 10, S.y + S.h + dy, 5, 3);
  }
  // Painted cloud bands: paler gold, with a brushed edge.
  for (const [cx, cy, rx] of [[70, 28, 34], [150, 22, 26], [250, 30, 38], [40, 62, 22], [282, 70, 18]]) {
    blob(ctx, '#dcbc62', cx, cy, rx, 4);
    blob(ctx, '#e6ca78', cx - 4, cy - 1, rx * 0.6, 2);
    rect(ctx, '#8a6a1e', cx - rx * 0.7, cy + 4, rx * 1.3, 1);
  }
  // Bamboo on the first panel, quick strokes.
  bamboo(ctx, S.x + 12, S.y + S.h - 2, 70, 5);
  bamboo(ctx, S.x + 24, S.y + S.h - 2, 56, -3);
  bamboo(ctx, S.x + 35, S.y + S.h - 2, 40, 4);
  // A pine leaning in over the second and third.
  for (let i = 0; i < 46; i++) rect(ctx, INKK, S.x + 60 + i * 1.5, S.y + 12 + Math.sin(i / 7) * 4 + i * 0.12, 3, 3);
  for (const [px, py] of [[78, 20], [92, 28], [108, 24], [122, 34], [100, 38]]) {
    blob(ctx, WASH, S.x + px, S.y + py, 9, 3);
    blob(ctx, INKK, S.x + px - 1, S.y + py - 1, 7, 2);
    for (let k = -3; k <= 3; k++) rect(ctx, INKK, S.x + px + k * 2, S.y + py - 4, 1, 3);
  }
  // Rocks at the foot of the fourth panel (12 Dec 2026: low and flat, and moved from the third, where they sat behind
  // the tiger's nose like two ink pots; the pair on the last panel is gone: it sat on the tiger's back).
  for (const [rx, rw, rh] of [[160, 20, 9], [174, 10, 6]]) {
    blob(ctx, INKK, S.x + rx, S.y + S.h - rh / 2, rw / 2 + 1, rh / 2 + 1);
    blob(ctx, WASH, S.x + rx - 1, S.y + S.h - rh / 2 - 1, rw / 2 - 1, rh / 2 - 1);
    rect(ctx, '#8d877c', S.x + rx - rw / 4, S.y + S.h - rh + 3, rw / 3, 1);
  }
  // The gap where the tiger was (panels four and five): bare, brighter gold in the shape of a long cat, with
  // a dry ink edge here and there and a few drips under it.
  const gx = S.x + BACK_PANEL * 4 - 4;
  const gy = S.y + 54;
  const bare = '#e8cf7c';
  blob(ctx, bare, gx, gy, 30, 11);
  blob(ctx, bare, gx - 32, gy - 8, 11, 10);
  rect(ctx, bare, gx - 42, gy - 20, 4, 5);
  rect(ctx, bare, gx - 28, gy - 20, 4, 5);
  for (const lx of [-22, -12, 12, 22]) rect(ctx, bare, gx + lx, gy + 8, 7, 14);
  for (let i = 0; i < 16; i++) rect(ctx, bare, gx + 28 + i, gy - 4 - Math.sin(i / 5) * 9 - i * 0.6, 4, 4);
  for (let i = 0; i < 14; i++) rect(ctx, '#8a6a1e', gx - 30 + hash(i + 40) * 60, gy + (hash(i + 60) < 0.5 ? -11 : 11), 2 + hash(i) * 3, 1);
  for (const [dx, len] of [[-20, 7], [-9, 4], [14, 9], [24, 5]]) rect(ctx, INKK, gx + dx + 3, gy + 23, 1, len);
  // The painter's seal, low on the last panel.
  rect(ctx, '#8a2018', S.x + S.w - 14, S.y + S.h - 16, 7, 7);
  rect(ctx, '#c0392b', S.x + S.w - 13, S.y + S.h - 15, 5, 5);
  // A lantern on a stand each side: the stand, the paper, the top.
  for (const lx of [10, W - 16]) {
    rect(ctx, '#0e0a08', lx + 2, 70, 2, 34);
    rect(ctx, '#0e0a08', lx - 2, 103, 10, 2);
    rect(ctx, '#0e0a08', lx - 2, 52, 10, 2);
    rect(ctx, '#f2dca0', lx - 1, 54, 8, 16);
    rect(ctx, '#e0b860', lx - 1, 66, 8, 4);
    rect(ctx, '#0e0a08', lx - 2, 70, 10, 1);
    rect(ctx, '#0e0a08', lx + 2, 54, 1, 16);
  }
}

export function drawScreenHall(ctx, time, height) {
  ctx.drawImage(cached('screenhall', height, (c) => paint(c, height)), 0, 0);
  // The lanterns breathe, and their light lies on the gold.
  const k = 0.5 + 0.5 * Math.sin(time * 1.3) * Math.sin(time * 0.7 + 1);
  for (const lx of [13, W - 13]) {
    const g = ctx.createRadialGradient(lx, 62, 2, lx, 62, 46);
    g.addColorStop(0, `rgba(255, 220, 140, ${(0.2 + 0.07 * k).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 46, 16, 92, 92);
  }
}
