import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H, UI_SCALE } from '../../config.js';
import { drawVista } from '../../overworld/vista.js';
import { drawSnow } from '../../overworld/weather.js';
import { ease, clamp01, hash, drawVignette, drawLetters, drawLine, titleGlow, fitSize, TITLE, blackout } from '../chapterOpenings.js';

// Chapter 2, Mount Vigil (draft, 6 Dec 2026). Out of the dark, the view off the mountain at the end of
// the day: far peaks, gold low in the sky. The camera climbs, the snowy pines along the mountain's
// shoulders sliding away below, the far ranges sinking and the sky deepening as you go up (the same
// view the spire rooms show, vista.js). Snow drifts across on the wind the whole time. CHAPTER TWO
// rises up with the climb, and the name comes up after it and settles, with snow blowing past in
// front of the letters. (The slopes below are drawn here, flat like the view's own ranges.)

// The slopes below: two ridges of snowy pines, dark against the view, that sink as you climb.
// Drawn flat, like the far ranges in the view itself.
const RIDGES = [
  { base: 168, drop: 34, color: '#2a3656', snow: '#c8d4ec', step: 13, seed: 1, tall: 16 },
  { base: 196, drop: 22, color: '#161c34', snow: '#e8eef8', step: 17, seed: 7, tall: 24 },
];
function drawRidge(ctx, ridge, k, t) {
  const top = ridge.base + ridge.drop * k;
  if (top > H + 10) return;
  ctx.fillStyle = ridge.color;
  const shape = (x) => top + Math.sin(x * 0.02 + ridge.seed) * 8 + Math.sin(x * 0.051 + ridge.seed * 2) * 4;
  for (let x = 0; x < W; x++) ctx.fillRect(x, Math.round(shape(x)), 1, H);
  // Pines along it, each a stack of widening tiers with snow on the tips.
  for (let i = -1; i < W / ridge.step + 1; i++) {
    const x = Math.round(i * ridge.step + hash(i * 3 + ridge.seed) * 6);
    const tall = Math.round(ridge.tall * (0.7 + 0.5 * hash(i * 5 + ridge.seed)));
    const foot = Math.round(shape(x)) + 3;
    for (let r = 0; r < tall; r++) {
      // Tiers: each widens as it goes down, then steps back in a little for the next.
      const tier = r % 6;
      const w = Math.max(0, Math.round(r * 0.36 - (tier === 0 && r > 0 ? 2 : 0)));
      ctx.fillStyle = ridge.color;
      ctx.fillRect(x - w, foot - tall + r, w * 2 + 1, 1);
      // Snow lying on the top of each tier, on the side the light comes from.
      if (tier === 1 && r > 2) {
        ctx.fillStyle = ridge.snow;
        ctx.fillRect(x - w, foot - tall + r, Math.max(1, w), 1);
      }
    }
    ctx.fillStyle = ridge.snow;
    ctx.fillRect(x, foot - tall, 1, 1);
  }
  // Snow lying along the crest.
  ctx.fillStyle = ridge.snow;
  for (let x = 0; x < W; x += 1) if (hash(x + ridge.seed * 100) < 0.5) ctx.fillRect(x, Math.round(shape(x)), 1, 1);
  void t;
}

const CLIMB = 7.2;
const NUMBER_AT = 4.7;
const NAME_AT = 5.55;

// How far up the climb is, 0 to 1, eased at both ends.
const climbAt = (t) => ease(t / CLIMB);

export const MOUNT_VIGIL = {
  chapter: 2,
  song: 'openingVigil',
  length: 9.6,
  shortFrom: 4.5,

  draw(ctx, t) {
    const k = climbAt(t);
    const view = { altitude: 0.08 + 0.42 * k, yaw: 0.05 + 0.05 * k, rise: 0, dusk: 0.9 - 0.3 * k, night: 0.1 + 0.25 * k };
    drawVista(ctx, view, t);
    for (const ridge of RIDGES) drawRidge(ctx, ridge, k, t);
    // Snow on the wind, behind the title.
    drawSnow(ctx, 'snow', t, 1.4);
    drawVignette(ctx, 0.55, 90, 210);
    // Out of the dark.
    blackout(ctx, 1 - ease((t - 0.2) / 1.4));
  },

  drawTitle(ctx, t, words) {
    const cx = TITLE.cx;
    const k = climbAt(t);
    // Both lines come up from below with the climb and settle.
    const nk = ease((t - NUMBER_AT) / 1.1);
    const numberY = 150 + (1 - nk) * 70;
    drawLine(ctx, words.number, cx, numberY, TITLE.numberSize, { alpha: nk, color: '#dfe8f8', shadow: '#1a2238' });
    const size = fitSize(ctx, words.name, TITLE.nameSize);
    const age = t - NAME_AT;
    titleGlow(ctx, cx, 220, 300, '200, 220, 255', 0.6 * ease((age - 0.2) / 1.2));
    if (age > 0) {
      drawLetters(ctx, words.name, cx, 186, size, (i, n) => {
        // Each letter a touch behind the one before, rising and settling with a little overshoot.
        const a = age - i * 0.045;
        const p = clamp01(a / 0.9);
        const rise = p < 1 ? (1 - ease(p)) * 60 - Math.sin(p * Math.PI) * 4 : 0;
        return { alpha: ease(a / 0.5), dy: rise, color: '#ffffff', shadow: '#2a3458' };
      });
    }
    // A few big flakes blowing past in front of the words.
    for (let i = 0; i < 16; i++) {
      const speed = 70 + hash(i + 40) * 60;
      const x = ((hash(i) * 760 + t * speed) % 760) - 60;
      const y = (hash(i + 10) * 480 + t * (16 + hash(i + 20) * 14) + Math.sin(t * 1.3 + i) * 10) % 480;
      const s = hash(i + 30) < 0.4 ? 3 : 2;
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.55 + 0.35 * hash(i + 50)).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), s * UI_SCALE / 2, s * UI_SCALE / 2);
    }
    void k;
  },
};
