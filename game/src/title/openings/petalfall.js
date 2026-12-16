import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../../config.js';
import { drawTsukiVista } from '../../overworld/tsukiVista.js';
import { ease, clamp01, hash, drawVignette, drawLetters, drawLine, titleGlow, fitSize, TITLE, blackout } from '../chapterOpenings.js';

// Chapter 7, Petalfall (draft, 6 Dec 2026). One petal comes turning down through the dark, and as it
// falls the valley opens up behind it: a sea of pink blossom, the river glinting through, and Mount
// Tsuki standing white over all of it (the valley's own view, tsukiVista.js). Petals drift across.
// CHAPTER SEVEN comes up softly; then a gust comes through from the left, the petals stream with it,
// and it carries the name in, each letter riding the wind on its own curve, tumbling and landing in
// its place, while the gust blows on past.

const PETAL_COLORS = ['#ffd6e6', '#f8a8c8', '#ffe8f2', '#f490b8'];
const OPEN_AT = 0.9;
const NUMBER_AT = 4.7;
const GUST_AT = 5.0;
const NAME_AT = 5.15;

// How hard the wind blows at t: a breeze, the gust, and back to a breeze.
function wind(t) {
  const g = t - GUST_AT;
  return 0.3 + (g > 0 ? 2.6 * Math.min(1, g / 0.35) * Math.exp(-Math.max(0, g - 0.5) * 1.3) : 0);
}
// How far the wind has carried things by t (its integral, sampled).
const CARRY = [];
for (let i = 0, sum = 0; i <= 1200; i++) {
  CARRY.push(sum);
  sum += wind(i / 100) / 100;
}
const carried = (t) => CARRY[Math.max(0, Math.min(1200, Math.round(t * 100)))];

// A petal: a little two-tone fleck that turns over as it goes (wide, then edge-on).
function drawPetal(ctx, x, y, turn, color, scale = 1) {
  const wide = Math.abs(Math.cos(turn)) > 0.4;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), (wide ? 2 : 1) * scale, scale);
  if (wide) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(x), Math.round(y), scale, scale);
  }
}

export const PETALFALL = {
  chapter: 7,
  song: 'openingPetal',
  length: 9.6,
  shortFrom: 4.5,

  draw(ctx, t) {
    const open = ease((t - OPEN_AT) / 1.6);
    if (open > 0) {
      drawTsukiVista(ctx, { kind: 'tsuki', rise: 80 * (1 - ease(t / 7)), driftX: 30 * t, big: 0.35 + 0.15 * ease(t / 8) }, t);
      drawVignette(ctx, 0.4, 100, 220);
      blackout(ctx, 1 - open);
    }
    // The first petal, turning down through the dark into the view.
    if (t < 3.2) {
      const k = clamp01(t / 3.2);
      const x = W / 2 - 30 + Math.sin(t * 2.1) * 16 + k * 40;
      const y = 20 + k * 150;
      drawPetal(ctx, x, y, t * 4, '#ffd6e6', 2);
    }
    // Petals on the wind: drifting, then streaming with the gust.
    const go = carried(t);
    for (let i = 0; i < 90; i++) {
      const depth = 0.5 + hash(i + 40) * 0.8;
      const x = ((hash(i) * (W + 60) + go * 70 * depth + Math.sin(t * 1.5 + i) * 6) % (W + 60)) - 30;
      const y = ((hash(i + 10) * H + t * 10 * depth + Math.sin(go * 2 + i) * 8 * depth) % (H + 10)) - 5;
      const a = clamp01(open * 1.2 - hash(i + 20) * 0.2);
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      drawPetal(ctx, x, y, t * (3 + hash(i + 30) * 4) + i, PETAL_COLORS[i % 4], depth > 1.1 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
  },

  drawTitle(ctx, t, words) {
    const cx = TITLE.cx;
    const nk = ease((t - NUMBER_AT) / 0.9);
    drawLine(ctx, words.number, cx, 136, TITLE.numberSize, { alpha: nk, color: '#ffffff', shadow: '#5a1a3a' });
    const size = fitSize(ctx, words.name, TITLE.nameSize);
    const age = t - NAME_AT;
    const y = 172;
    // A soft shade behind the words, so white letters read against the white mountain.
    titleGlow(ctx, cx, 190, 320, '60, 20, 50', 0.9 * Math.max(nk, ease(age / 0.6)));
    titleGlow(ctx, cx, y + 36, 300, '255, 200, 225', 0.35 * ease((age - 0.8) / 1.2));
    if (age > 0) {
      drawLetters(ctx, words.name, cx, y, size, (i, n, c, x) => {
        // Each letter rides in from off the left on its own curve, a little after the one before it.
        const a = age - i * 0.07;
        const p = clamp01(a / 1.0);
        const e = ease(p);
        const from = -80 - x;
        const dx = from * (1 - e);
        const dy = Math.sin(p * Math.PI * (1.2 + hash(i) * 0.6)) * (24 + hash(i + 3) * 30) * (1 - e) * (hash(i + 5) < 0.5 ? -1 : 1);
        const rot = (1 - e) * (2.5 + hash(i + 7) * 2) * (hash(i + 9) < 0.5 ? -1 : 1);
        return { alpha: clamp01(a / 0.25), dx, dy, rot, color: '#ffffff', shadow: '#7a2050' };
      });
    }
    // Bigger petals streaming across in front during the gust.
    const go = carried(t);
    const strength = clamp01((wind(t) - 0.3) / 1.5);
    if (strength > 0.02) {
      for (let i = 0; i < 40; i++) {
        const x = ((hash(i + 100) * 760 + go * 380 * (0.7 + hash(i + 101) * 0.6)) % 760) - 60;
        const yy = 60 + hash(i + 102) * 360 + Math.sin(go * 3 + i) * 20;
        ctx.globalAlpha = strength * (0.6 + 0.4 * hash(i + 103));
        drawPetal(ctx, x, yy, t * 6 + i, PETAL_COLORS[i % 4], 4);
      }
      ctx.globalAlpha = 1;
    }
  },
};
