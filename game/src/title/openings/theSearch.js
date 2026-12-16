import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../../config.js';
import { HERO_ANIMATIONS } from '../../characters/hero.js';
import { ease, clamp01, hash, stagePicture, drawDarkness, drawGlow, drawVignette, drawLetters, drawLine, titleGlow, fitSize, TITLE, blackout } from '../chapterOpenings.js';

// Chapter 3, The Search (draft, 6 Dec 2026). The scarlet Pinefall at dusk, nearly dark. A small light
// comes along the leaf path from the left: the hero, alone, a lantern held out at his side, walking
// between the red trees while leaves come down through its light. The camera drifts along with him;
// trees in front pass over him. CHAPTER THREE comes up quietly; the name is found by a warm sweep of
// lantern light, left to right, and stays lit.
// The wood is the Pinefall's own tiles (tileset.js: leaf litter, the pale leaf path, scarlet trees).

const WOOD = {
  id: 'opening_search',
  area: 'pinefall',
  leafy: true,
  tiles: [
    'LLdLLdLLLdLLdLLLLdLLdLLLdLLdLLLdLLdLLLdL',
    'dLddLddLdLddLdLddLddLdLddLdLdLddLdLddLdd',
    'ddLdddLdddLdddddLdddddLddddLdddLdddLdddL',
    'dddddLdddddddLdddddLdddddddddLdddddddLdd',
    'dLdddddddLddddddddddddLddLdddddddLdddddd',
    'dddLdddddddddddLddddddddddddLddddddddLdd',
    'ddddddLdddddLdddddddLdddddddddddLddddddd',
    'dLddddddddddddddddddddddLdddddddddddLddd',
    'ddddLddddLddddddLddddddddddddLdddddddddd',
    'dddddddddddddddddddddddddddddddddddddddd',
    'yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy',
    'dddddddddddddddddddddddddddddddddddddddd',
    'ddLddddddLdddddddLdddddddLddddddLddddddL',
    'dddddLdddddddLdddddddLdddddLdddddddLdddd',
    'dLddddddLddddddLdddddddLdddddddLdddddLdd',
  ],
};
// The path's row, and the walk.
const PATH_Y = 10 * 16 + 12;
const START_X = 40;
const SPEED = 30;
const NUMBER_AT = 4.7;
const NAME_AT = 5.6;

const walkerX = (t) => START_X + SPEED * t;
const cameraX = (t) => Math.round(Math.max(0, walkerX(t) - 100 - 40 * ease(t / 9)));

function flicker(t) {
  return 0.9 + 0.06 * Math.sin(t * 8.7) + 0.04 * Math.sin(t * 21.3);
}

// The hero walking right, with a lantern held out on his right side: its bail in his hand, so it
// hangs from him, swinging a little with his steps.
function drawWalker(ctx, x, y, t) {
  const frames = HERO_ANIMATIONS.right;
  const frame = frames[Math.floor(t / 0.15) % frames.length];
  const bob = Math.floor(t / 0.15) % 2 ? 1 : 0;
  ctx.drawImage(frame, Math.round(x - 6), Math.round(y - 18 + bob));
  // The lantern: handle up to the hand, a little iron box with a glowing pane.
  const swing = Math.sin(t * Math.PI / 0.3) * 1;
  const hx = Math.round(x + 5);
  const hy = Math.round(y - 8 + bob);
  const lx = Math.round(hx + 1 + swing);
  ctx.fillStyle = '#120c1c';
  ctx.fillRect(hx, hy, 1, 2);
  ctx.fillRect(lx - 1, hy + 2, 4, 1);
  ctx.fillRect(lx - 1, hy + 3, 4, 5);
  ctx.fillStyle = '#ffcc66';
  ctx.fillRect(lx, hy + 4, 2, 3);
  ctx.fillStyle = '#fff2c0';
  ctx.fillRect(lx, hy + 5, 1, 1);
  return { x: lx + 1, y: hy + 5 };
}

export const THE_SEARCH = {
  chapter: 3,
  song: 'openingSearch',
  length: 9.6,
  shortFrom: 4.5,

  draw(ctx, t) {
    const back = stagePicture(WOOD, { layer: 'back', from: 11 });
    const front = stagePicture(WOOD, { layer: 'front', from: 11 });
    const camX = cameraX(t);
    const camY = 0;
    ctx.drawImage(back.canvas, -camX, -camY);
    const wx = walkerX(t) - camX;
    const wy = PATH_Y - camY;
    // He comes in out of the dark at the left.
    const lamp = drawWalker(ctx, wx, wy, t);
    ctx.drawImage(front.canvas, -camX, -camY);
    // Leaves coming down.
    for (let i = 0; i < 40; i++) {
      const fall = 12 + hash(i + 3) * 10;
      const life = (t * fall / 260 + hash(i)) % 1;
      const x = ((hash(i + 7) * 420 - camX * 0.9 + Math.sin(t * 1.1 + i) * 10) % 400 + 400) % 400 - 40;
      const y = life * 260 - 10;
      const spin = Math.sin(t * 3 + i * 1.7);
      ctx.fillStyle = ['#c0283a', '#e0483e', '#ff7a4a', '#8a1a2e', '#f0a040'][i % 5];
      ctx.fillRect(Math.round(x), Math.round(y), spin > 0.3 ? 2 : 1, spin < -0.3 ? 2 : 1);
    }
    // Dusk in the wood: only the lantern's light shows much.
    const r = 58 * flicker(t);
    drawDarkness(ctx, [{ x: lamp.x, y: lamp.y - 4, r, a: 0.95 }, { x: lamp.x, y: lamp.y - 10, r: r * 1.9, a: 0.35 }], 0.8, '14, 4, 12');
    drawGlow(ctx, lamp.x, lamp.y, 40, '255, 170, 80', 0.28 * flicker(t));
    // A faint red of the sky through the treetops at the top.
    const sky = ctx.createLinearGradient(0, 0, 0, 60);
    sky.addColorStop(0, 'rgba(160, 40, 50, 0.18)');
    sky.addColorStop(1, 'rgba(160, 40, 50, 0)');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 60);
    drawVignette(ctx, 0.75, 70, 200);
    blackout(ctx, 1 - ease((t - 0.1) / 1.6));
    void H;
  },

  drawTitle(ctx, t, words) {
    const cx = TITLE.cx;
    const nk = ease((t - NUMBER_AT) / 1.0);
    drawLine(ctx, words.number, cx, 136, TITLE.numberSize, { alpha: nk * 0.9, color: '#e8b8a0', shadow: '#2a0c14' });
    const size = fitSize(ctx, words.name, TITLE.nameSize);
    const age = t - NAME_AT;
    if (age <= 0) return;
    // The sweep of light: a soft edge going left to right across the name.
    const sweep = 60 + age * 520;
    titleGlow(ctx, Math.min(sweep, cx + 120), 204, 160, '255, 150, 80', 0.5 * clamp01(1.4 - age * 0.4));
    titleGlow(ctx, cx, 204, 300, '255, 120, 70', 0.45 * ease((age - 0.6) / 1.2));
    drawLetters(ctx, words.name, cx, 172, size, (i, n, c, x) => {
      const lit = ease((sweep - x) / 90);
      const hot = clamp01(1 - (sweep - x) / 140);
      return { alpha: lit, color: hot > 0.4 ? '#ffe0a0' : '#f4c290', shadow: '#3a0c18' };
    });
  },
};
