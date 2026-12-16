import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../../config.js';
import { drawKingdomVista } from '../../overworld/kingdomVista.js';
import { WORLD_STATE } from '../../state/saveGame.js';
import { ease, clamp01, hash, stagePicture, drawVignette, drawLetters, drawLine, titleGlow, fitSize, TITLE, blackout } from '../chapterOpenings.js';

// Chapter 4, The First (draft, 6 Dec 2026). Sunshine at last: a Sunnyside field from above, buttercups
// in the grass. Then a crack runs out across the middle, the ground shudders, and the whole field
// falls away into a hole. Down through the dark, past the earth rushing up, and out into the great
// cavern underground: the Sunstone hanging far off, crystals in the roof, the lights of a town far
// below as the view comes down (the Glimmering's own view, kingdomVista.js). CHAPTER FOUR drops in
// from above; the name falls after it and lands with a thump and a puff of dust.
// (Not the puppet string that was suggested: that would give away the king.)

const FIELD = {
  id: 'opening_first',
  area: 'sunnyside',
  tiles: [
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,T,,,,,,',
    ',,T,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,T,,,',
    ',,,T,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
  ],
};

const CRACK_AT = 2.2;
const DROP_AT = 2.85;
const BLACK_AT = 3.35;
const BELOW_AT = 4.0;
const NUMBER_AT = 4.7;
const NAME_AT = 5.45;
const LAND_AT = 5.75;

// The crack: a few jagged lines out from the middle, each grown over time (fixed shapes from hash).
const CRACKS = Array.from({ length: 7 }, (_, i) => {
  const angle = (i / 7) * Math.PI * 2 + hash(i + 3) * 0.6;
  const pts = [[0, 0]];
  let x = 0;
  let y = 0;
  for (let s = 0; s < 9; s++) {
    const a = angle + (hash(i * 20 + s) - 0.5) * 0.9;
    x += Math.cos(a) * 9;
    y += Math.sin(a) * 6;
    pts.push([x, y]);
  }
  return pts;
});
const MIDDLE = { x: W / 2, y: H / 2 + 10 };

// A bit of field (one tile, from the picture) falling into the hole, shrinking and darkening.
function drawChunk(ctx, picture, i, k) {
  const angle = hash(i + 50) * Math.PI * 2;
  const dist = 14 + hash(i + 60) * 60;
  const sx = MIDDLE.x + Math.cos(angle) * dist;
  const sy = MIDDLE.y + Math.sin(angle) * dist * 0.7;
  const pull = ease(k);
  const x = sx + (MIDDLE.x - sx) * pull * 0.8;
  const y = sy + (MIDDLE.y - sy) * pull * 0.8 + pull * 10;
  const size = Math.max(1, (4 + hash(i + 90) * 4) * (1 - pull));
  ctx.save();
  ctx.globalAlpha = 1 - pull * 0.6;
  ctx.drawImage(picture.canvas, Math.floor(hash(i + 70) * 18) * 16, Math.floor(hash(i + 80) * 14) * 16, 16, 16, Math.round(x - size / 2), Math.round(y - size / 2), Math.round(size), Math.round(size));
  ctx.fillStyle = `rgba(20, 10, 6, ${(pull * 0.7).toFixed(2)})`;
  ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), Math.round(size), Math.round(size));
  ctx.restore();
}

export const THE_FIRST = {
  chapter: 4,
  song: 'openingFirst',
  length: 9.6,
  shortFrom: 4.5,

  draw(ctx, t) {
    if (t < BLACK_AT + 0.1) this.drawField(ctx, t);
    if (t > BLACK_AT - 0.1 && t < BELOW_AT + 0.6) this.drawFall(ctx, t);
    if (t > BELOW_AT) this.drawBelow(ctx, t);
  },

  drawField(ctx, t) {
    const field = stagePicture(FIELD);
    // A shudder as it goes.
    const shake = t > CRACK_AT && t < DROP_AT + 0.3 ? Math.round(Math.sin(t * 70) * 1.5 * clamp01((t - CRACK_AT) / 0.3)) : 0;
    // Falling in: the view zooms into the hole.
    const zoom = 1 + 0.9 * ease((t - DROP_AT) / (BLACK_AT - DROP_AT)) ** 2;
    ctx.save();
    ctx.translate(MIDDLE.x + shake, MIDDLE.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-MIDDLE.x, -MIDDLE.y);
    ctx.drawImage(field.canvas, 0, -8);
    // Buttercups nodding in the grass, then the cracks.
    for (let i = 0; i < 26; i++) {
      const x = Math.round(hash(i + 100) * W);
      const y = Math.round(hash(i + 120) * H);
      const nod = Math.round(Math.sin(t * 2 + i) * 0.6);
      ctx.fillStyle = '#3a7a3a';
      ctx.fillRect(x, y, 1, 2);
      ctx.fillStyle = i % 4 ? '#ffe14d' : '#f2e6c8';
      ctx.fillRect(x - 1 + nod, y - 1, 3, 1);
      ctx.fillRect(x + nod, y - 2, 1, 3);
    }
    const grow = ease((t - CRACK_AT) / 0.6);
    if (grow > 0) {
      for (const pts of CRACKS) {
        const n = Math.max(1, Math.round(grow * (pts.length - 1)));
        for (let s = 0; s < n; s++) {
          const [x0, y0] = pts[s];
          const [x1, y1] = pts[s + 1];
          const steps = 9;
          for (let j = 0; j <= steps; j++) {
            const px = Math.round(MIDDLE.x + x0 + (x1 - x0) * (j / steps));
            const py = Math.round(MIDDLE.y + y0 + (y1 - y0) * (j / steps));
            ctx.fillStyle = '#2a1a10';
            ctx.fillRect(px, py, 2, 1);
            ctx.fillStyle = '#7a5a34';
            ctx.fillRect(px, py + 1, 2, 1);
          }
        }
      }
    }
    // The hole: dark earth opening from the middle, its rim ragged.
    const open = ease((t - DROP_AT) / 0.5);
    if (open > 0) {
      const r = 6 + open * 70;
      const edge = (a) => r * (0.88 + 0.22 * hash(Math.round(a * 40) + 200));
      // The torn earth round the edge: a ragged band of soil, darker going in.
      for (let i = 0; i < 420; i++) {
        const a = (i / 420) * Math.PI * 2;
        const e = edge(a / (Math.PI * 2));
        for (const [k, color] of [[1.14, '#7a5a34'], [1.1, '#6a4a28'], [1.05, '#5a3a1e'], [1.0, '#3a2414']]) {
          ctx.fillStyle = color;
          ctx.fillRect(Math.round(MIDDLE.x + Math.cos(a) * e * k), Math.round(MIDDLE.y + Math.sin(a) * e * k * 0.7), 3, 2);
        }
      }
      ctx.fillStyle = '#0a0604';
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const e = edge(a / (Math.PI * 2)) * 0.97;
        const px = MIDDLE.x + Math.cos(a) * e;
        const py = MIDDLE.y + Math.sin(a) * e * 0.7;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.fill();
      for (let i = 0; i < 18; i++) drawChunk(ctx, field, i, clamp01((t - DROP_AT - hash(i + 9) * 0.25) / 0.6));
    }
    ctx.restore();
    blackout(ctx, ease((t - BLACK_AT + 0.25) / 0.3));
    blackout(ctx, 1 - ease(t / 0.8));
  },

  // Down through the dark: earth streaming up at the sides, motes rushing past.
  drawFall(ctx, t) {
    ctx.fillStyle = '#050303';
    ctx.fillRect(0, 0, W, H);
    const k = clamp01((t - BLACK_AT) / (BELOW_AT - BLACK_AT));
    for (let i = 0; i < 26; i++) {
      const speed = 380 + hash(i) * 260;
      const y = H - ((t * speed + hash(i + 5) * 400) % (H + 80));
      const side = i % 2 ? hash(i + 9) * 50 : W - hash(i + 9) * 50;
      const len = 10 + hash(i + 12) * 20;
      ctx.fillStyle = i % 3 ? 'rgba(90, 58, 30, 0.7)' : 'rgba(140, 100, 60, 0.55)';
      ctx.fillRect(Math.round(side), Math.round(y), 2, Math.round(len));
    }
    for (let i = 0; i < 14; i++) {
      const speed = 220 + hash(i + 30) * 200;
      const y = H - ((t * speed + hash(i + 31) * 300) % (H + 40));
      const x = 60 + hash(i + 32) * (W - 120);
      ctx.fillStyle = 'rgba(190, 160, 120, 0.5)';
      ctx.fillRect(Math.round(x), Math.round(y), 1, 3);
    }
    // Light from below, as the cavern comes up.
    const glow = ctx.createLinearGradient(0, H, 0, H * 0.3);
    glow.addColorStop(0, `rgba(120, 90, 200, ${(0.5 * k).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(120, 90, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  },

  // The cavern, the view coming down from the roof to the town's lights.
  drawBelow(ctx, t) {
    const k = ease((t - BELOW_AT) / 4.2);
    const seen = WORLD_STATE.seenScenes;
    // Always as it is when you first see it (the Sunstone dim), whatever the save has seen.
    WORLD_STATE.seenScenes = [];
    try {
      drawKingdomVista(ctx, { kind: 'kingdom', rise: 230 * (1 - k), driftX: 40 * k }, t);
    } finally {
      WORLD_STATE.seenScenes = seen;
    }
    // The thump when the name lands: a little jolt of the whole view.
    drawVignette(ctx, 0.6, 80, 210);
    blackout(ctx, 1 - ease((t - BELOW_AT) / 0.6));
  },

  drawTitle(ctx, t, words) {
    const cx = TITLE.cx;
    // CHAPTER FOUR drops in from the top and settles.
    const nk = ease((t - NUMBER_AT) / 0.7);
    drawLine(ctx, words.number, cx, 140 - (1 - nk) * 90, TITLE.numberSize, { alpha: nk, color: '#e0d8ff', shadow: '#1a1038' });
    const size = fitSize(ctx, words.name, TITLE.nameSize);
    if (t < NAME_AT) return;
    // The name falls, lands with a squash, a bounce, and dust.
    const y0 = 176;
    let dy;
    if (t < LAND_AT) {
      const p = (t - NAME_AT) / (LAND_AT - NAME_AT);
      dy = -260 * (1 - p * p);
    } else {
      const b = t - LAND_AT;
      dy = -Math.abs(Math.sin(b * 9)) * 14 * Math.exp(-b * 6);
    }
    const shake = t > LAND_AT && t < LAND_AT + 0.25 ? Math.round(Math.sin(t * 90) * 3 * (1 - (t - LAND_AT) / 0.25)) : 0;
    titleGlow(ctx, cx, y0 + 36, 300, '255, 232, 170', 0.5 * ease((t - LAND_AT) / 1));
    drawLetters(ctx, words.name, cx + shake, y0, size, () => ({ dy, color: '#ffe9a8', shadow: '#3a2058' }));
    // Dust puffing out from under it.
    const d = t - LAND_AT;
    if (d > 0 && d < 1.4) {
      for (let i = 0; i < 22; i++) {
        const dir = i % 2 ? 1 : -1;
        const x = cx + dir * (60 + hash(i) * 200) + dir * d * (40 + hash(i + 5) * 60);
        const y = y0 + size - 6 - d * (10 + hash(i + 9) * 20) + d * d * 12;
        ctx.fillStyle = `rgba(200, 180, 150, ${(0.5 * (1 - d / 1.4)).toFixed(2)})`;
        const s = 4 + Math.round(hash(i + 3) * 4);
        ctx.fillRect(Math.round(x), Math.round(y), s, s);
      }
    }
  },
};
