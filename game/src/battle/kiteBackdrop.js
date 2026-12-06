import { SCREEN_WIDTH as W } from '../config.js';

// (draft, 23 November 2026) HIGHFLYER's sky (`backdrop: 'kite_sky'`, src/data/enemies/highflyer.js): the
// top of the glass spire over the glass hollow. Above, for the first time in chapter 6, a strip of clear
// evening sky with a few stars in it (the ash has hidden them all chapter); below it the smoke layer, lit
// orange from beneath by the cracks of the burnt land; and at the bottom the green lip of the spire's
// glass. The hot wind comes up past it all the time: ash and cinders rising, the smoke rolling. The middle
// (where the box opens) is kept plain so bullets read. Scenery that never moves is drawn once.

let still = null;
let stillH = 0;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function paint(height) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = height;
  const ctx = c.getContext('2d');
  const rect = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // The sky: clear and dark blue at the top, going to a dusty violet, then the smoke.
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, '#0c1428');
  g.addColorStop(0.28, '#24203a');
  g.addColorStop(0.45, '#3a2a30');
  g.addColorStop(0.62, '#4a3028');
  g.addColorStop(1, '#2a1a16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, height);
  // A few stars in the clear strip.
  for (let i = 0; i < 40; i++) {
    const x = hash(i) * W;
    const y = hash(i + 50) * height * 0.32;
    rect(hash(i + 9) > 0.8 ? '#fff8e0' : '#8a90b0', x, y, 1, 1);
  }
  // The top of the smoke layer: a long rolling bank, lit orange from under.
  for (let x = 0; x < W; x += 2) {
    const top = height * 0.5 + 6 * Math.sin(x * 0.03) + 4 * Math.sin(x * 0.11 + 1) + 3 * hash(x);
    rect('#5a3a2e', x, top, 2, height - top);
    rect('#7a4a32', x, top, 2, 2);
  }
  for (let x = 0; x < W; x += 2) {
    const top = height * 0.62 + 5 * Math.sin(x * 0.05 + 2) + 3 * hash(x + 300);
    rect('#3e2620', x, top, 2, height - top);
    if (hash(x + 600) > 0.9) rect('#ff8a2a', x, top + 2, 1, 1);
  }
  // The lip of the spire at the very bottom: green glass, a shine along it.
  for (let x = 0; x < W; x++) {
    const top = height - 10 - 2 * Math.sin(x * 0.2) - hash(x + 900) * 2;
    rect('#1e3634', x, top, 1, height - top);
    rect(x % 9 === 0 ? '#c4ecdc' : '#467a72', x, top, 1, 1);
  }
  return c;
}

function drawKiteSky(ctx, time, height) {
  if (!still || stillH !== height) {
    still = paint(height);
    stillH = height;
  }
  ctx.drawImage(still, 0, 0);
  // The smoke rolling, slowly.
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const x = ((time * (4 + i) + i * 70) % (W + 120)) - 60;
    const y = height * (0.48 + (i % 3) * 0.06);
    const g = ctx.createRadialGradient(x, y, 2, x, y, 40);
    g.addColorStop(0, 'rgba(90, 60, 50, 0.25)');
    g.addColorStop(1, 'rgba(90, 60, 50, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 40, y - 40, 80, 80);
  }
  // Ash and cinders going up on the hot wind.
  for (let i = 0; i < 26; i++) {
    const speed = 18 + hash(i) * 30;
    const x = (hash(i + 20) * W + Math.sin(time * 0.8 + i) * 6) % W;
    const y = height - ((time * speed + hash(i + 40) * height) % height);
    ctx.fillStyle = i % 4 ? 'rgba(200, 196, 186, 0.5)' : 'rgba(255, 140, 50, 0.8)';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  ctx.restore();
}

export const KITE_BACKDROPS = {
  kite_sky: drawKiteSky,
};
