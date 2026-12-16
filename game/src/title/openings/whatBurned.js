import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../../config.js';
import { ease, clamp01, hash, stagePicture, drawGlow, drawVignette, drawLetters, drawLine, fitSize, TITLE, blackout, titleGlow } from '../chapterOpenings.js';

// Chapter 6, What Burned (draft, 6 Dec 2026). Grey ash country under a dark sky, burnt trees standing in
// it and the old road running through, from the Ash Road's own tiles (ashTiles.js). Ash comes down
// like snow. The cracks in the ground glow, and the land breathes: twice the glow swells and the
// ground heaves a little, lub-dub, and the embers come up out of the cracks in a rush. CHAPTER SIX
// in ash-grey; the name comes out of the dark as cold charcoal and heats up like a coal being blown
// on, dark red to orange to nearly yellow, then settles to a glow that breathes with the land, with
// sparks lifting off it.

const ASH = {
  id: 'opening_ash',
  area: 'ashroad',
  tiles: [
    '...T......,,.....T....',
    '.......*.....:.....J..',
    '.J.....*....::........',
    '......**...::....T....',
    '..T...*...::..........',
    '......*..::...*.......',
    '.........:.....**.....',
    '........::.......*....',
    '..*....::........*....',
    '...*..::....T.........',
    '...**.:...............',
    '.....::......J...T....',
    '.T..::....**..........',
    '...::.......**........',
    '..::..........*.......',
    '......................',
  ],
};
// Where the hot cracks are, for their glow.
const CRACKS = [];
ASH.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '*') CRACKS.push({ x: tx * 16 + 8, y: ty * 16 + 8 }); }));

// The land's breaths (lub-dub), and the title's times.
const BREATHS = [1.0, 1.25, 3.0, 3.25, 6.75];
const NUMBER_AT = 4.7;
const NAME_AT = 5.6;

function breath(t) {
  let k = 0;
  for (const at of BREATHS) {
    const d = t - at;
    if (d > 0) k = Math.max(k, Math.min(1, d / 0.12) * Math.exp(-d * 2.4));
  }
  return k;
}

// Charcoal to coal: a colour for heat 0 to 1.
function heatColor(h) {
  const stops = [[0, [42, 34, 32]], [0.35, [120, 26, 16]], [0.6, [220, 80, 24]], [0.85, [255, 160, 50]], [1, [255, 226, 140]]];
  for (let i = 1; i < stops.length; i++) {
    if (h <= stops[i][0]) {
      const [a, ca] = stops[i - 1];
      const [b, cb] = stops[i];
      const k = (h - a) / (b - a);
      const c = ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
      return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
    }
  }
  return 'rgb(255, 226, 140)';
}

export const WHAT_BURNED = {
  chapter: 6,
  song: 'openingAsh',
  length: 9.6,
  shortFrom: 4.5,

  draw(ctx, t) {
    const land = stagePicture(ASH);
    const b = breath(t);
    // The ground heaves a pixel or two on each breath, and the view drifts slowly across.
    const drift = Math.round(t * 2.5);
    ctx.drawImage(land.canvas, -drift, Math.round(-b * 2));
    // A dark, smoky dusk over it.
    ctx.fillStyle = 'rgba(18, 12, 16, 0.55)';
    ctx.fillRect(0, 0, W, H);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, 'rgba(30, 14, 12, 0.55)');
    sky.addColorStop(1, 'rgba(60, 20, 10, 0.1)');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    // The cracks glow, swelling with each breath.
    for (const [i, c] of CRACKS.entries()) {
      const pulse = 0.25 + 0.1 * Math.sin(t * 1.7 + i) + 0.55 * b;
      drawGlow(ctx, c.x - drift, c.y - b * 2, 26, '255, 110, 30', pulse * 0.6);
    }
    // Embers going up: a steady few, and a rush after each breath.
    for (let i = 0; i < 70; i++) {
      const from = CRACKS[i % CRACKS.length];
      const speed = 18 + hash(i + 2) * 26;
      const life = (t * speed / 200 + hash(i)) % 1;
      const rush = i >= 40 ? b : 1;
      const x = from.x - drift + Math.sin(t * 1.3 + i * 2.1) * (6 + life * 14) + (hash(i + 4) - 0.5) * 20;
      const y = from.y - life * 200;
      const a = Math.sin(life * Math.PI) * rush * (0.5 + 0.5 * hash(i + 6));
      if (a < 0.04) continue;
      ctx.fillStyle = `rgba(255, ${Math.round(140 + 90 * hash(i + 8))}, 60, ${a.toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    // Ash coming down, grey, slow, swaying.
    for (let i = 0; i < 80; i++) {
      const fall = 8 + hash(i + 300) * 10;
      const y = (hash(i + 301) * H + t * fall) % H;
      const x = (hash(i + 302) * W + Math.sin(t * 0.8 + i) * 8 + t * 4) % W;
      ctx.fillStyle = `rgba(200, 194, 186, ${(0.35 + 0.35 * hash(i + 303)).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), hash(i + 304) < 0.25 ? 2 : 1, 1);
    }
    drawVignette(ctx, 0.8, 70, 200);
    blackout(ctx, 1 - ease((t - 0.1) / 1.3));
  },

  drawTitle(ctx, t, words) {
    const cx = TITLE.cx;
    const nk = ease((t - NUMBER_AT) / 0.9);
    drawLine(ctx, words.number, cx, 140, TITLE.numberSize, { alpha: nk, color: '#bdb7ae', shadow: '#1a1210' });
    const size = fitSize(ctx, words.name, TITLE.nameSize);
    const age = t - NAME_AT;
    if (age <= 0) return;
    const y = 176;
    // Heat: up as it's blown on, a peak, then a glow that breathes with the land.
    const blow = ease(age / 1.2);
    const peak = Math.exp(-Math.max(0, age - 1.0) * 1.6) * clamp01(age / 1.0);
    const heat = Math.min(1, 0.15 + 0.55 * blow + 0.3 * peak + 0.2 * breath(t));
    titleGlow(ctx, cx, y + 34, 320, '255, 110, 30', 0.9 * heat * blow);
    drawLetters(ctx, words.name, cx, y, size, (i, n) => {
      // The heat runs through it from the middle out.
      const fromMiddle = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
      const h = clamp01(heat - fromMiddle * 0.25 * (1 - blow) + 0.06 * Math.sin(t * 5 + i * 1.3) * blow);
      return { alpha: ease(age / 0.6), color: heatColor(h), shadow: '#140808' };
    });
    // Sparks lifting off the hot letters.
    for (let i = 0; i < 26; i++) {
      const life = ((age - 0.6) * (0.35 + hash(i + 2) * 0.3) + hash(i)) % 1;
      if (age < 0.6 + hash(i) * 0.5) continue;
      const x = cx - 230 + hash(i + 5) * 460 + Math.sin(t * 2 + i) * 6;
      const sy = y + 20 - life * 120;
      const a = Math.sin(life * Math.PI) * heat;
      ctx.fillStyle = `rgba(255, ${Math.round(150 + 80 * hash(i + 6))}, 70, ${a.toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(sy), 2, 2);
    }
  },
};
