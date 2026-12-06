import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';

// THEN AND NOW (Hearth, Chapter 6): the old pictures of the town as it was, shown whole-screen
// like the dreams in visions.js (which lists them), from a scene's `vision` step. (draft, 22 Nov 2026)
//
//   hearth_square_then  The old square, painted from the south side the summer before the fire,
//                       from where the easel stands now: the clock tower at the back, left of the
//                       middle; the stone hare on its plinth at the left; the linden on the right
//                       with a bench under it; market stalls in front; and at the linden's foot, on
//                       the side toward the clock, two children kneeling, burying a small tin box.
//                       Framed in gilt on a dark wall, a little worn, the paint cracked in places.

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
function oval(ctx, color, cx, cy, rx, ry) {
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.25))));
    px(ctx, color, cx - w, cy + y, w * 2 + 1, 1);
  }
}

const FX = 40;
const FY = 30;
const FW = 240;
const FH = 156;

function drawSquareThen(ctx, t) {
  // The dark wall the picture hangs on.
  px(ctx, '#1a1412', 0, 0, W, H);
  for (let i = 0; i < 60; i++) px(ctx, '#241c18', hash(i) * W, hash(i + 70) * H, 6, 1);
  // The frame: gilt, chipped.
  px(ctx, '#6a4a1a', FX - 8, FY - 8, FW + 16, FH + 16);
  px(ctx, '#c8a040', FX - 7, FY - 7, FW + 14, FH + 14);
  px(ctx, '#8a6a2a', FX - 4, FY - 4, FW + 8, FH + 8);
  px(ctx, '#e8c860', FX - 6, FY - 6, FW + 12, 1);
  for (let i = 0; i < 12; i++) px(ctx, '#6a4a1a', FX - 7 + hash(i + 3) * (FW + 12), FY - 7 + (i % 2 ? FH + 12 : 0), 3, 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(FX, FY, FW, FH);
  ctx.clip();
  // Summer sky, warm at the bottom.
  const sky = ctx.createLinearGradient(0, FY, 0, FY + 80);
  sky.addColorStop(0, '#8ab8d8');
  sky.addColorStop(1, '#e8e0c0');
  ctx.fillStyle = sky;
  ctx.fillRect(FX, FY, FW, 80);
  // Soft clouds, painted.
  for (const [cx, cy, r] of [[80, 46, 14], [96, 42, 10], [210, 52, 16], [226, 48, 11], [150, 38, 8]]) { oval(ctx, '#f4f0e4', cx, cy, r, Math.round(r * 0.45)); oval(ctx, '#ffffff', cx - 2, cy - 2, Math.round(r * 0.6), Math.round(r * 0.25)); }
  // Green hills far off, and the fields: the town lies in green.
  px(ctx, '#7aa060', FX, FY + 70, FW, 14);
  oval(ctx, '#6a9454', 90, FY + 72, 60, 8);
  oval(ctx, '#86ac68', 230, FY + 74, 70, 9);
  // A kite on the hill, far away and small (a hook for the star guardian, if it's the kite: not decided).
  px(ctx, '#e0c040', 246, FY + 50, 3, 3); px(ctx, '#5a9a48', 247, FY + 51, 1, 1);
  for (let i = 0; i < 9; i++) px(ctx, '#5a5a5a', 247 - i * 0.6, FY + 53 + i * 2, 1, 1);
  // The rooftops behind the square, red and slate, chimneys smoking a little.
  for (let i = 0; i < 9; i++) {
    const x = FX + 4 + i * 27;
    const top = FY + 66 - Math.round(hash(i + 1) * 10);
    ctx.fillStyle = i % 3 === 0 ? '#9a4a34' : i % 3 === 1 ? '#5a5a6a' : '#a85a3a';
    ctx.beginPath();
    ctx.moveTo(x, FY + 84); ctx.lineTo(x + 4, top); ctx.lineTo(x + 22, top); ctx.lineTo(x + 26, FY + 84);
    ctx.fill();
    px(ctx, '#d8ccb4', x + 2, FY + 80, 22, 10);
    px(ctx, '#6a4a2a', x + 8, FY + 83, 3, 5);
    px(ctx, '#e8b060', x + 15, FY + 82, 4, 3);
    px(ctx, '#7a4a3a', x + 16, top - 6, 3, 6);
  }
  // The clock tower: back, left of the middle. Its clock at ten past four, going.
  px(ctx, '#b8ac98', 118, FY + 28, 22, 62);
  px(ctx, '#cfc4b0', 118, FY + 28, 4, 62);
  ctx.fillStyle = '#4a4a58';
  ctx.beginPath(); ctx.moveTo(114, FY + 30); ctx.lineTo(129, FY + 8); ctx.lineTo(144, FY + 30); ctx.fill();
  px(ctx, '#3a3a40', 128, FY + 2, 2, 7);
  oval(ctx, '#f4ecd8', 129, FY + 42, 7, 7);
  px(ctx, '#2a2420', 129, FY + 41, 1, 1);
  ctx.strokeStyle = '#2a2420';
  ctx.beginPath(); ctx.moveTo(129.5, FY + 42.5); ctx.lineTo(133, FY + 40); ctx.moveTo(129.5, FY + 42.5); ctx.lineTo(131, FY + 37); ctx.stroke();
  // The square's cobbles, warm in the sun.
  px(ctx, '#c8b898', FX, FY + 90, FW, FH - 90);
  for (let y = FY + 92; y < FY + FH; y += 4) for (let x = FX + ((y / 4) % 2 ? 0 : 3); x < FX + FW; x += 7) px(ctx, '#b4a484', x, y, 5, 1);
  // Bunting between two posts (each on its post), across the back of the square.
  px(ctx, '#6a4a2a', 92, FY + 70, 2, 26); px(ctx, '#6a4a2a', 216, FY + 72, 2, 24);
  for (let i = 0; i < 20; i++) {
    const x = 94 + i * 6.1;
    const y = FY + 71 + Math.round(Math.sin((i / 19) * Math.PI) * 6);
    px(ctx, ['#c83a3a', '#e0c040', '#4a8ac0', '#6aa048'][i % 4], x, y, 3, 3);
  }
  // The linden, right: a great round green crown, a bench under it.
  px(ctx, '#5a4030', 236, FY + 62, 8, 44);
  oval(ctx, '#3e6e34', 240, FY + 46, 40, 30);
  oval(ctx, '#5a8c44', 230, FY + 38, 26, 18);
  oval(ctx, '#78a858', 222, FY + 32, 12, 8);
  for (let i = 0; i < 30; i++) px(ctx, hash(i + 9) > 0.5 ? '#88b860' : '#2e5a28', 204 + hash(i) * 72, FY + 22 + hash(i + 40) * 46, 2, 2);
  // The bench under it (on the clock side of the trunk).
  px(ctx, '#7a5a3a', 246, FY + 100, 26, 3); px(ctx, '#7a5a3a', 248, FY + 103, 2, 6); px(ctx, '#7a5a3a', 268, FY + 103, 2, 6);
  // Two children kneeling at the linden's foot, toward the clock, and between them a small tin box
  // going into a little hole in the turf, a trowel.
  oval(ctx, '#5a8c44', 224, FY + 108, 14, 4);
  px(ctx, '#3a2a1a', 220, FY + 107, 8, 3);
  px(ctx, '#7a8a9a', 221, FY + 105, 6, 3); px(ctx, '#a8b8c8', 221, FY + 105, 6, 1);
  // The girl (a red dress, long ears) and the boy (green coat, round ears).
  px(ctx, '#c83a3a', 210, FY + 102, 7, 8); oval(ctx, '#d8ccb8', 213, FY + 99, 3, 3); px(ctx, '#d8ccb8', 211, FY + 92, 2, 6); px(ctx, '#d8ccb8', 214, FY + 93, 2, 5);
  px(ctx, '#4a7a3a', 230, FY + 102, 7, 8); oval(ctx, '#8a7a64', 233, FY + 99, 3, 3); px(ctx, '#8a7a64', 230, FY + 95, 2, 2); px(ctx, '#8a7a64', 235, FY + 95, 2, 2);
  px(ctx, '#8a8a90', 227, FY + 103, 3, 1);
  // The stone hare on his plinth, left: sitting up, ears high, a garland round his neck.
  px(ctx, '#9a9488', 60, FY + 106, 22, 14); px(ctx, '#b4aea0', 60, FY + 106, 22, 2);
  oval(ctx, '#a8a296', 71, FY + 96, 7, 9); oval(ctx, '#a8a296', 71, FY + 84, 5, 5);
  px(ctx, '#a8a296', 67, FY + 70, 3, 12); px(ctx, '#a8a296', 73, FY + 72, 3, 10);
  for (let i = 0; i < 7; i++) px(ctx, ['#e8c040', '#c83a3a', '#ffffff'][i % 3], 65 + i * 2, FY + 89, 2, 2);
  // Market stalls in front, left: striped awnings on their poles, fruit, a cloth.
  for (const [x, c] of [[86, '#c83a3a'], [140, '#4a7ac0']]) {
    px(ctx, '#6a4a2a', x, FY + 116, 2, 30); px(ctx, '#6a4a2a', x + 40, FY + 116, 2, 30);
    for (let i = 0; i < 7; i++) px(ctx, i % 2 ? '#f0ece0' : c, x + i * 6, FY + 112, 6, 7);
    px(ctx, '#8a6a4a', x, FY + 132, 42, 8);
    for (let i = 0; i < 8; i++) oval(ctx, ['#c83a3a', '#e0a040', '#6aa048'][i % 3], x + 4 + i * 5, FY + 130, 2, 2);
  }
  // A few folk about the square, small: someone with a basket, a dog.
  px(ctx, '#5a6a8a', 176, FY + 96, 5, 10); oval(ctx, '#c8b8a4', 178, FY + 93, 3, 3);
  px(ctx, '#8a5a3a', 190, FY + 104, 8, 3); oval(ctx, '#8a5a3a', 197, FY + 102, 2, 2);
  // The paint: cracks of age, and a soft sheen, and the light moving a little on it.
  for (let i = 0; i < 40; i++) px(ctx, 'rgba(60, 40, 20, 0.22)', FX + hash(i + 200) * FW, FY + hash(i + 300) * FH, 1 + Math.round(hash(i + 400) * 6), 1);
  const sheen = ctx.createLinearGradient(FX, FY, FX + FW, FY + FH);
  const k = 0.5 + 0.5 * Math.sin(t * 0.6);
  sheen.addColorStop(0, 'rgba(255, 240, 200, 0)');
  sheen.addColorStop(0.3 + k * 0.4, 'rgba(255, 240, 200, 0.08)');
  sheen.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(FX, FY, FW, FH);
  // Varnish gone yellow.
  ctx.fillStyle = 'rgba(200, 160, 60, 0.12)';
  ctx.fillRect(FX, FY, FW, FH);
  ctx.restore();
  // A brass plate under the frame.
  px(ctx, '#8a6a2a', 136, FY + FH + 10, 48, 7); px(ctx, '#c8a040', 137, FY + FH + 11, 46, 5);
  for (let i = 0; i < 8; i++) px(ctx, '#6a4a1a', 141 + i * 5, FY + FH + 13, 3, 1);
}

export const HEARTH_VISIONS = {
  hearth_square_then: drawSquareThen,
};
