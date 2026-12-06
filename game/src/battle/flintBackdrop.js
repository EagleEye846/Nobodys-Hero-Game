import { SCREEN_WIDTH as W } from '../config.js';

// (draft, 24 Nov 2026) Chapter 6's Flint Pits: the fights down in the old flint mines (rooms with
// `battleArea: 'flint_gallery'`). A gallery cut through white chalk running away into the dark, black flint
// in bands along both walls like rows of eyes, the timber sets holding the roof, a floor of flakes; one old
// prop at the side still smouldering in its heart, breathing red light up the chalk; smoke lying along the
// roof, drifting; chalk dust sifting down. The middle, where the box opens, is kept dark. Painted once a
// pixel at a time; each frame moves only the glow, the smoke and the dust.

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rect = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

const CHALK = ['#5a5750', '#6e6a62', '#827d74', '#9a958a', '#b2ada1'];
const FLINT = ['#0e0e12', '#1c1c22', '#2c2c34'];
const TIMBER = ['#1e160e', '#2e2218', '#3e2e20', '#4e3a28'];

const cache = new Map();
function paint(height) {
  if (cache.has(height)) return cache.get(height);
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height });
  const ctx = canvas.getContext('2d');
  const vx = W / 2;
  const vy = Math.round(height * 0.42);
  // The dark far off down the gallery.
  ctx.fillStyle = '#060507';
  ctx.fillRect(0, 0, W, height);
  // Walls, roof and floor, in perspective: each pixel's depth from how far it is from the vanishing point.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - vx) / (W / 2);
      const dy = (y - vy) / (height * 0.6);
      const side = Math.abs(dx) > Math.abs(dy) * 1.3;
      const near = side ? Math.abs(dx) : Math.abs(dy);
      if (near < 0.16) continue;
      const shade = Math.min(1, (near - 0.16) * 1.35);
      if (side) {
        // A wall of chalk in beds; flint bands at the same heights along it.
        const depth = 1 / Math.max(0.05, Math.abs(dx));
        const v = (y - vy) * (1 / Math.max(0.2, Math.abs(dx)));
        const band = Math.abs(((v + 400) % 22) - 11) < 1.6;
        const bed = Math.abs(((v + 400) % 7) - 3.5) < 0.4;
        const k = Math.floor(shade * 4 - (bed ? 1 : 0) + hash(x * 3 + y * 7) * 0.6);
        let c = CHALK[Math.max(0, Math.min(3, k))];
        if (band && hash(Math.floor(depth * 6) + Math.floor(v / 22) * 13) < 0.75) c = FLINT[(x + y) % 2];
        rect(ctx, c, x, y);
      } else if (y > vy) {
        // The floor: trodden chalk littered with black flakes.
        const k = Math.floor(shade * 3 + hash(x * 5 + y * 11) * 0.8);
        rect(ctx, hash(x * 13 + y * 17) < 0.06 * shade ? FLINT[1] : CHALK[Math.max(0, Math.min(2, k))], x, y);
      } else {
        // The roof, sooted dark.
        const k = Math.floor(shade * 2 + hash(x * 7 + y * 3) * 0.7);
        rect(ctx, ['#1a1816', '#242120', '#2e2a28'][Math.max(0, Math.min(2, k))], x, y);
      }
    }
  }
  // The timber sets: posts and caps, getting smaller down the gallery.
  for (let i = 0; i < 4; i++) {
    const s = 1 - i * 0.24;
    const half = (W / 2) * s * 0.96;
    const top = vy - height * 0.6 * s * 0.66;
    const bottom = vy + height * 0.6 * s * 0.86;
    const post = Math.max(2, Math.round(9 * s));
    for (const sx of [vx - half, vx + half - post]) {
      ctx.fillStyle = TIMBER[Math.min(3, 1 + Math.round(s * 2))];
      ctx.fillRect(Math.round(sx), Math.round(top), post, Math.round(bottom - top));
      ctx.fillStyle = TIMBER[0];
      ctx.fillRect(Math.round(sx + post - 1), Math.round(top), 1, Math.round(bottom - top));
    }
    ctx.fillStyle = TIMBER[Math.min(3, 1 + Math.round(s * 2))];
    ctx.fillRect(Math.round(vx - half), Math.round(top - post * 0.6), Math.round(half * 2), Math.max(2, Math.round(post * 0.7)));
  }
  // Keep the middle dark for the box.
  const g = ctx.createRadialGradient(vx, vy + 10, 10, vx, vy + 10, W * 0.42);
  g.addColorStop(0, 'rgba(4, 3, 5, 0.85)');
  g.addColorStop(1, 'rgba(4, 3, 5, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, height);
  const parts = { canvas, vx, vy };
  cache.set(height, parts);
  return parts;
}

function drawGallery(ctx, time, height) {
  const p = paint(height);
  ctx.drawImage(p.canvas, 0, 0);
  // The smouldering prop at the left, breathing red light up the chalk.
  const breath = 0.55 + 0.25 * Math.sin(time * 1.3) + 0.08 * Math.sin(time * 5.1);
  const gx = 22;
  const gy = height * 0.62;
  const glow = ctx.createRadialGradient(gx, gy, 2, gx, gy, 90);
  glow.addColorStop(0, `rgba(255, 110, 40, ${0.42 * breath})`);
  glow.addColorStop(1, 'rgba(255, 80, 20, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 130, height);
  ctx.restore();
  for (let y = 0; y < 28; y++) {
    const on = Math.sin(time * 3 + y * 0.7) * 0.5 + 0.5;
    rect(ctx, on > 0.7 ? '#ffb050' : on > 0.35 ? '#e0601a' : '#8a2a0c', gx + Math.round(Math.sin(y * 0.6)), gy - 14 + y);
  }
  // Smoke lying along the roof, drifting.
  for (let i = 0; i < 14; i++) {
    const x = ((hash(i + 40) * (W + 120) + time * (5 + hash(i + 50) * 5)) % (W + 120)) - 60;
    const y = 6 + hash(i + 60) * height * 0.22;
    const r = 18 + hash(i + 70) * 22;
    const s = ctx.createRadialGradient(x, y, 2, x, y, r);
    s.addColorStop(0, 'rgba(70, 64, 60, 0.32)');
    s.addColorStop(1, 'rgba(70, 64, 60, 0)');
    ctx.fillStyle = s;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Chalk dust sifting down.
  for (let i = 0; i < 26; i++) {
    const x = hash(i + 100) * W + Math.sin(time * 0.7 + i) * 3;
    const y = (hash(i + 110) * height + time * (6 + hash(i + 120) * 6)) % height;
    rect(ctx, hash(i + 130) < 0.5 ? '#b2ada1' : '#827d74', x, y);
  }
}

export const FLINT_BACKDROPS = {
  // The Flint Pits' galleries (rooms say `battleArea: 'flint_gallery'`).
  flint_gallery: drawGallery,
};
