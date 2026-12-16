import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../../config.js';
import { drawSeaVista } from '../../overworld/seaVista.js';
import { drawRainLayer, lightningLevel, paintFlash } from '../../overworld/atmosphere.js';
import { ease, clamp01, hash, drawVignette, drawLetters, drawLine, titleGlow, fitSize, TITLE, blackout } from '../chapterOpenings.js';

// Chapter 5, The Tide Held (draft, 6 Dec 2026). The first sight of the sea, off the cliffs above
// Gullrest, in summer sun (seaVista.js): the bands of blue, and far out on the horizon the low green
// smudge with the black spiked tower standing in it. The view comes down toward the water. Then the
// green weather comes over: the light goes sick green, rain slants in, lightning. A big green wave
// heaves up from below and breaks across the middle of the screen; as its foam drains away the name
// is there under it, and the next flash lights it up.

const STORM_AT = 2.2;
const BOLTS = [2.75, 6.15];
const RISE_AT = 4.6;
const BREAK_AT = 5.75;
const NUMBER_AT = 4.7;

// The wave's top edge (world pixels from the top) at x, t seconds in.
function crest(x, t) {
  const up = ease((t - RISE_AT) / (BREAK_AT - RISE_AT));
  const down = ease((t - BREAK_AT - 0.2) / 1.6);
  const level = H + 10 - up * (H - 64) + down * (H - 120);
  const roll = Math.sin(x * 0.045 + t * 2.2) * 6 + Math.sin(x * 0.11 - t * 3.1) * 3;
  // As it breaks, the lip runs along it from left to right and the top collapses.
  const lip = t > BREAK_AT - 0.35 ? clamp01((x / W) * 1.2 - (t - BREAK_AT + 0.35) * 2.4 + 0.2) : 1;
  return level + roll + (1 - lip) * 18 * (1 - down);
}

function drawWave(ctx, t) {
  if (t < RISE_AT - 0.1 || t > BREAK_AT + 2.4) return;
  // The body, deep storm green, banded.
  for (let x = 0; x < W; x += 2) {
    const top = Math.round(crest(x, t));
    if (top >= H) continue;
    const grad = ['#123a30', '#174a3c', '#1e5a48', '#246654'];
    for (let band = 0; band < 4; band++) {
      const y0 = top + band * 10 + Math.round(Math.sin(x * 0.07 + band + t * 2) * 2);
      ctx.fillStyle = grad[3 - band];
      ctx.fillRect(x, y0, 2, H - y0);
    }
    // Light through the thin top of it.
    ctx.fillStyle = 'rgba(120, 220, 170, 0.35)';
    ctx.fillRect(x, top + 3, 2, 3);
    // Foam on the lip.
    const foam = 3 + Math.round(2 * Math.sin(x * 0.3 + t * 9));
    ctx.fillStyle = '#e8fff4';
    ctx.fillRect(x, top - 1, 2, foam);
    ctx.fillStyle = '#9ad8c0';
    ctx.fillRect(x, top + foam - 1, 2, 1);
  }
  // Spray thrown up as it breaks.
  const s = t - BREAK_AT + 0.3;
  if (s > 0 && s < 1.6) {
    for (let i = 0; i < 70; i++) {
      const x0 = hash(i) * W;
      const base = crest(x0, BREAK_AT - 0.3);
      const vy = 70 + hash(i + 3) * 80;
      const vx = 20 + hash(i + 5) * 40;
      const x = x0 + vx * s;
      const y = base - vy * s + 120 * s * s;
      if (y > H) continue;
      ctx.fillStyle = `rgba(230, 255, 244, ${(0.85 * (1 - s / 1.6)).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), hash(i + 7) < 0.3 ? 2 : 1, 1);
    }
  }
}

export const TIDE_HELD = {
  chapter: 5,
  song: 'openingTide',
  length: 9.6,
  shortFrom: 4.5,

  draw(ctx, t) {
    // The view comes down toward the sea.
    drawSeaVista(ctx, { kind: 'sea', rise: 120 * (1 - ease(t / 5)), driftX: 20 * t }, t);
    // The green weather, coming over from the left.
    const storm = ease((t - STORM_AT) / 1.8);
    if (storm > 0) {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      const edge = clamp01(storm * 1.6);
      g.addColorStop(0, `rgba(28, 64, 44, ${(0.72 * storm).toFixed(3)})`);
      g.addColorStop(Math.min(0.99, edge), `rgba(36, 80, 52, ${(0.6 * storm).toFixed(3)})`);
      g.addColorStop(1, `rgba(36, 80, 52, ${(0.15 * storm).toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // A sickly green bloom in the sky.
      const sky = ctx.createLinearGradient(0, 0, 0, 110);
      sky.addColorStop(0, `rgba(90, 170, 110, ${(0.35 * storm).toFixed(3)})`);
      sky.addColorStop(1, 'rgba(90, 170, 110, 0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 110);
      drawRainLayer(ctx, t, 0.9 * storm);
    }
    drawWave(ctx, t);
    drawVignette(ctx, 0.35 + 0.35 * storm, 90, 210);
    for (const at of BOLTS) if (t > at) paintFlash(ctx, lightningLevel(t - at) * 1.4);
    blackout(ctx, 1 - ease((t - 0.1) / 1.2));
  },

  drawTitle(ctx, t, words) {
    const cx = TITLE.cx;
    const nk = ease((t - NUMBER_AT) / 0.6) * (1 - 0.7 * ease((t - BREAK_AT + 0.4) / 0.3)) + 0.7 * ease((t - BREAK_AT - 0.4) / 0.8);
    drawLine(ctx, words.number, cx, 204, TITLE.numberSize, { alpha: Math.min(1, nk), color: '#d8fff0', shadow: '#0a2a22' });
    const size = fitSize(ctx, words.name, TITLE.nameSize);
    const age = t - BREAK_AT;
    if (age <= 0) return;
    const y = 240;
    // Lit by the second flash, then a steady pale green glow.
    const flash = t > BOLTS[1] ? lightningLevel(t - BOLTS[1]) : 0;
    titleGlow(ctx, cx, y + 34, 300, '170, 255, 210', 0.4 * ease(age / 1) + 0.6 * flash);
    drawLetters(ctx, words.name, cx, y, size, (i) => ({
      alpha: ease((age - 0.1) / 0.5),
      dy: Math.round(Math.sin(t * 2 + i * 0.6) * 1.5 * Math.exp(-age)),
      color: flash > 0.3 ? '#ffffff' : '#e6fff4',
      shadow: '#0c3328',
    }));
    // The foam draining off the words, top first.
    const drain = ease(age / 1.3);
    if (drain < 1) {
      for (let x = 70; x < 570; x += 4) {
        const top = y - 10 + drain * 110 + Math.sin(x * 0.09 + t * 6) * 6;
        const h = (1 - drain) * (40 + hash(x) * 30);
        ctx.fillStyle = `rgba(236, 255, 246, ${(0.85 * (1 - drain)).toFixed(3)})`;
        ctx.fillRect(x, Math.round(top), 4, Math.round(h));
      }
    }
  },
};
