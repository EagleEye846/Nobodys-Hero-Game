// A fish jumping out of the water (draft, 7 Dec 2026; Patrick: the carp at the ferry "sailed through the air like a
// Canva animation"; he wanted a smaller fish and the movement of a real jumping fish).
//
// A scene step `{ do: 'leap', from: { x, y }, to: { x, y }, height: 22, seconds: 0.85, wait: false }` (tiles; the
// water surface at each end). The fish is drawn here, small, and it moves the way a jumping fish does: it bursts out
// nose first with a kick of the tail and a spray, its body follows the arc (nose up going out, level over the top,
// nose down coming in), the tail beats fast leaving the water and curls at the top, and it goes in head first with a
// bigger splash and rings spreading on the water after.

import { TILE_SIZE as T } from '../config.js';

const BODY = '#f08a3c';
const BELLY = '#fbe3c8';
const PATCH = '#fff6ec';
const DARK = '#6b2e14';
const FIN = '#f6b27a';
const SPRAY = 'rgba(232, 244, 255, ';

const RING_SECONDS = 1.4;
const DROP_SECONDS = 0.6;

// The koi, side on, nose to the right, `bend` (-1..1) curling the tail. 15 x 7 pixels round its middle.
function drawKoi(ctx, bend) {
  const px = (c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  // The body: a fat spindle.
  px(BODY, -4, -2, 9, 4);
  px(BODY, -5, -1, 11, 2);
  px(BODY, 5, -1, 2, 2);
  px(BELLY, -3, 1, 8, 1);
  // Koi patches.
  px(PATCH, 0, -2, 3, 1);
  px(PATCH, -3, -1, 2, 1);
  // The head: an eye, a mouth.
  px(DARK, 5, -1, 1, 1);
  px(DARK, 7, 0, 1, 1);
  // The fins: one on the back, one under.
  px(FIN, -1, -3, 3, 1);
  px(FIN, 1, 2, 2, 1);
  // The tail, flicking with `bend`: the wrist moves a little, the fan more.
  const w = Math.round(bend * 1.5);
  const f = Math.round(bend * 3);
  px(BODY, -7, -1 + w, 2, 2);
  px(FIN, -9, -3 + f, 2, 3);
  px(FIN, -9, 0 + f, 2, 3);
  px(FIN, -10, -2 + f, 1, 4);
}

function splash(ctx, x, y, age, big) {
  // Drops thrown up and out, falling back.
  const n = big ? 9 : 6;
  if (age < DROP_SECONDS) {
    const k = age / DROP_SECONDS;
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const spread = (0.4 + (i / n) * 0.9) * (big ? 9 : 6);
      const up = (big ? 16 : 11) * (0.6 + ((i * 7) % 5) / 10);
      const dx = side * spread * k;
      const dy = -up * k + 34 * k * k;
      ctx.fillStyle = `${SPRAY}${(0.95 * (1 - k)).toFixed(2)})`;
      ctx.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1);
    }
    // The crown of white at the surface.
    const h = Math.round((big ? 5 : 3) * Math.sin(Math.min(1, k * 2) * Math.PI));
    if (h > 0) {
      ctx.fillStyle = `${SPRAY}${(0.85 * (1 - k)).toFixed(2)})`;
      ctx.fillRect(Math.round(x) - 3, Math.round(y) - h, 1, h);
      ctx.fillRect(Math.round(x) + 2, Math.round(y) - h, 1, h);
      ctx.fillRect(Math.round(x) - 1, Math.round(y) - h - 1, 3, h + 1);
    }
  }
  // Rings spreading on the water, flattened (we see the water from above, at a slant).
  for (let r = 0; r < (big ? 3 : 2); r++) {
    const k = (age - r * 0.22) / RING_SECONDS;
    if (k <= 0 || k >= 1) continue;
    const rx = 3 + k * (big ? 16 : 11);
    ctx.strokeStyle = `${SPRAY}${(0.55 * (1 - k)).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(Math.round(x) + 0.5, Math.round(y) + 0.5, rx, rx * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export class FishLeap {
  constructor(step) {
    this.from = { x: (step.from.x + 0.5) * T, y: (step.from.y + 0.6) * T };
    this.to = { x: (step.to.x + 0.5) * T, y: (step.to.y + 0.6) * T };
    this.height = step.height ?? 22;
    this.seconds = step.seconds ?? 0.85;
    this.t = 0;
  }

  get flying() {
    return this.t < this.seconds;
  }

  get done() {
    return this.t > this.seconds + RING_SECONDS + 0.3;
  }

  update(dt) {
    this.t += dt;
  }

  draw(ctx, camera) {
    const { from, to, height, seconds } = this;
    const ox = -camera.x;
    const oy = -camera.y;
    // Splashes: going out, then coming in.
    splash(ctx, from.x + ox, from.y + oy, this.t, false);
    if (this.t >= seconds) splash(ctx, to.x + ox, to.y + oy, this.t - seconds, true);
    if (!this.flying) return;
    // A real jump: quick off the water, hanging a moment over the top, quick back in (sine timing on a parabola).
    const k = this.t / seconds;
    const s = 0.5 - 0.5 * Math.cos(k * Math.PI);
    const ease = 0.35 * k + 0.65 * s;
    const x = from.x + (to.x - from.x) * ease;
    const y = from.y + (to.y - from.y) * ease - height * 4 * ease * (1 - ease);
    // Along the arc: the slope of the flight, nose up going out, nose down coming in.
    const e2 = Math.min(1, ease + 0.02);
    const x2 = from.x + (to.x - from.x) * e2;
    const y2 = from.y + (to.y - from.y) * e2 - height * 4 * e2 * (1 - e2);
    const goingLeft = to.x < from.x;
    let angle = Math.atan2(y2 - y, (x2 - x) || 0.001);
    // The tail: beating hard as it leaves the water, curled up over the top, straightening to go in.
    const beat = Math.sin(this.t * 38) * Math.max(0, 1 - k * 2.4);
    const curl = Math.sin(k * Math.PI) * 0.7;
    const bend = Math.max(-1, Math.min(1, beat + curl * (goingLeft ? -1 : 1)));
    // Half in the water at either end: only what's above the surface shows.
    const surface = from.y + (to.y - from.y) * ease;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + ox - 20, y + oy - 30, 40, surface - y + 30 + 1);
    ctx.clip();
    ctx.translate(Math.round(x + ox), Math.round(y + oy));
    if (goingLeft) {
      ctx.scale(-1, 1);
      angle = Math.PI - angle;
    }
    ctx.rotate(angle);
    drawKoi(ctx, bend);
    ctx.restore();
    // Its shadow on the water, small and pale, under it.
    const sh = Math.max(0, 1 - (surface - y) / (height + 1));
    ctx.fillStyle = `rgba(20, 40, 70, ${(0.18 + 0.18 * sh).toFixed(2)})`;
    ctx.fillRect(Math.round(x + ox) - 4, Math.round(surface + oy) + 1, 8, 1);
  }
}
