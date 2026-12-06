import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { makeSprite } from '../engine/sprite.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { PROP_PALETTE } from '../data/art/props.js';
import { VES_FRAMES } from '../data/art/vesper.js';
import { BRAMBLE_FRAMES } from '../data/art/bramble.js';

// (draft, 29 Nov 2026, Patrick: "an actual animation of them pulling the basket down and lowering down, like
// chapter 4 going down to the Glimmering and chapter 3 jumping into the well") Down the Flint Pits' shaft in
// the miners' basket (down_the_shaft, downTheShaft.js): a whole-screen picture like the fall into the
// Glimmering (shaftVision.js). Moods, one after the other:
//   'lower'  inside the shaft, the three of you in the basket on its rope: Ves hauls the rope a turn at a
//            time, so the white chalk walls go up past you in jerks (a pull, a sway, a pull); bands of black
//            flint in the chalk; the circle of sky overhead getting smaller till it's the size of a coin;
//            chalk dust drifting down; old miners' lamps in niches going by, deeper down
//   'land'   the walls slowing, warm lamplight coming up from below, the knapping floor's glow; the basket
//            bumps down, a puff of chalk, and the dark
// Every frame is drawn from the time alone, so it can be stilled anywhere (preview).

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

let art = null;
function basketArt() {
  art ??= {
    hero: HERO_ANIMATIONS.down[0],
    ves: makeSprite(VES_FRAMES.downIdle, PROP_PALETTE),
    vesPull: makeSprite(VES_FRAMES.upIdle, PROP_PALETTE),
    bramble: makeSprite(BRAMBLE_FRAMES.downIdle, PROP_PALETTE),
  };
  return art;
}

const WALL = 74; // each wall's width, in pixels
const ROW = 9;
// How far the basket has gone down at `t` seconds: a pull every PULL seconds, quick then easing, so it drops
// in jerks the way a windlass lets a rope out a turn at a time.
const PULL = 0.9;
function depthAt(t, perPull) {
  const n = Math.floor(t / PULL);
  const u = (t % PULL) / PULL;
  const step = u < 0.55 ? 1 - (1 - u / 0.55) ** 2 : 1;
  return (n + step) * perPull;
}

// The chalk walls, `scroll` pixels down: white blocks, a band of black flint nodules every so often, and
// deeper (`deep` 0..1) the chalk greyer and the light from above gone.
function walls(ctx, scroll, deep) {
  ctx.fillStyle = '#07060a';
  ctx.fillRect(0, 0, W, H);
  const first = Math.floor(scroll / ROW);
  for (let r = first; r <= first + Math.ceil(H / ROW) + 1; r++) {
    const y = Math.round(r * ROW - scroll);
    const flintBand = r % 11 === 0 || r % 11 === 1;
    for (const side of [0, 1]) {
      const x0 = side ? W - WALL : 0;
      for (let c = -1; c < WALL / 12 + 1; c++) {
        const x = x0 + c * 12 + (r % 2) * 6;
        if (x + 11 < x0 || x > x0 + WALL) continue;
        const n = hash(r * 31 + c * 7 + side * 1000);
        // Lit from the shaft's middle: the face nearest the middle brightest.
        const near = side ? 1 - (x - x0) / WALL : (x - x0) / WALL;
        const light = (0.28 + 0.72 * near) * (1 - deep * 0.55);
        let base = n < 0.12 ? [196, 190, 176] : n < 0.24 ? [214, 210, 198] : [232, 228, 216];
        if (flintBand && n < 0.55) base = [40, 38, 44];
        const col = base.map((v) => Math.round(v * light));
        ctx.fillStyle = `rgb(${col.join(',')})`;
        ctx.fillRect(Math.max(x, x0), y, Math.min(11, x0 + WALL - x), ROW - 1);
        // A glint on a flint nodule.
        if (flintBand && n < 0.2 && near > 0.6) px(ctx, '#8c8aa0', x + 3, y + 2, 2, 1);
        // Pick marks in the chalk.
        if (!flintBand && n > 0.93) px(ctx, `rgb(${Math.round(150 * light)},${Math.round(146 * light)},${Math.round(136 * light)})`, x + 4, y + 2, 1, 4);
      }
    }
  }
  // The walls' edges, dark.
  px(ctx, 'rgba(0, 0, 0, 0.55)', WALL - 2, 0, 2, H);
  px(ctx, 'rgba(0, 0, 0, 0.55)', W - WALL, 0, 2, H);
}

// An old miner's lamp in a niche cut in the wall, still burning low.
function lamp(ctx, x, y, side, t, i) {
  px(ctx, '#140f0c', x - (side > 0 ? 0 : 10), y - 8, 10, 12);
  const flick = 0.75 + 0.25 * Math.sin(t * 11 + i * 3) * Math.sin(t * 7 + i);
  const cx = x + side * 5 - (side > 0 ? 0 : 0);
  const g = ctx.createRadialGradient(cx, y - 2, 1, cx, y - 2, 26);
  g.addColorStop(0, `rgba(255, 196, 110, ${(0.55 * flick).toFixed(3)})`);
  g.addColorStop(1, 'rgba(255, 140, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - 26, y - 28, 52, 52);
  px(ctx, '#3a2a1c', cx - 2, y - 1, 4, 4);
  px(ctx, '#ffd890', cx - 1, y - 4, 2, 3);
}

// The rope, from the top of the screen down to the basket's hoop, shaking with each pull.
function rope(ctx, x, top, bottom, shake) {
  ctx.strokeStyle = '#a88a5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.quadraticCurveTo(x + shake * 3, (top + bottom) / 2, x, bottom);
  ctx.stroke();
  ctx.strokeStyle = '#6a5434';
  ctx.lineWidth = 1;
  for (let y = top; y < bottom; y += 5) px(ctx, '#6a5434', x + Math.sin(y) * 0.5, y, 1, 2);
}

// The basket and the three in it: the hero in the middle, Ves on the right with both hands on the rope
// (hauling: she dips with every pull), Bramble on the left peering down over the rim.
function basket(ctx, cx, cy, t, pullU, peek) {
  const a = basketArt();
  const BW = 92;
  const BH = 34;
  // The hoop and the three ropes to it from the main one.
  ctx.strokeStyle = '#8a6e44';
  ctx.lineWidth = 1;
  for (const dx of [-BW / 2 + 4, 0, BW / 2 - 4]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 62);
    ctx.lineTo(cx + dx, cy - 6);
    ctx.stroke();
  }
  // The three, drawn first (the basket's front goes over their legs).
  const dip = pullU < 0.55 ? Math.sin((pullU / 0.55) * Math.PI) * 3 : 0;
  const draw = (img, x, y) => {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(2, 2);
    ctx.drawImage(img, -img.width / 2, -img.height);
    ctx.restore();
  };
  draw(a.bramble, cx - 28, cy + 10 + peek * 4);
  draw(a.hero, cx + 2, cy + 8);
  draw(dip > 0.5 ? a.vesPull : a.ves, cx + 30, cy + 9 + dip);
  // Ves's hands on the rope, hauling it through.
  px(ctx, '#f1c49a', cx + 22, cy - 22 + dip * 2, 3, 3);
  px(ctx, '#f1c49a', cx + 22, cy - 14 - dip, 3, 3);
  // The basket: woven withies, a round rim, wider at the top.
  ctx.fillStyle = '#6a4a26';
  ctx.beginPath();
  ctx.moveTo(cx - BW / 2, cy);
  ctx.lineTo(cx + BW / 2, cy);
  ctx.lineTo(cx + BW / 2 - 8, cy + BH);
  ctx.lineTo(cx - BW / 2 + 8, cy + BH);
  ctx.closePath();
  ctx.fill();
  for (let row = 0; row < BH; row += 4) {
    const inset = (row / BH) * 8;
    for (let x = cx - BW / 2 + inset; x < cx + BW / 2 - inset; x += 6) {
      px(ctx, (row / 4 + Math.floor(x / 6)) % 2 ? '#8a6436' : '#a87c46', x, cy + row, 5, 3);
    }
  }
  px(ctx, '#c49a5a', cx - BW / 2 - 1, cy - 2, BW + 2, 3);
  px(ctx, '#4a3018', cx - BW / 2 - 1, cy + 1, BW + 2, 1);
  px(ctx, '#3a2412', cx - BW / 2 + 8, cy + BH, BW - 16, 2);
}

function frame(ctx, t, mood, moodTime) {
  const land = mood === 'land';
  // How far down: the 'lower' mood a pull at a time; the 'land' mood slowing to a stop.
  const lowerT = land ? 6.4 : moodTime;
  let scroll = depthAt(lowerT, 46);
  if (land) scroll += 46 * Math.min(1, 1 - (1 - Math.min(1, moodTime / 1.4)) ** 2);
  const deep = Math.min(1, scroll / 340);
  const pullU = land ? 1 : (lowerT % PULL) / PULL;
  // Each pull sets the basket swinging a little.
  const sway = land ? Math.sin(moodTime * 4) * 2 * Math.max(0, 1 - moodTime) : Math.sin(lowerT * (Math.PI * 2 / PULL) - 0.6) * 3;

  walls(ctx, scroll, deep);
  // The circle of sky overhead, smaller the deeper, till it's a coin.
  const skyR = Math.max(3, 64 - scroll * 0.18);
  const sky = ctx.createRadialGradient(W / 2, -skyR * 0.4, 1, W / 2, -skyR * 0.4, skyR * 1.6);
  sky.addColorStop(0, `rgba(240, 244, 255, ${Math.min(0.95, 0.35 + skyR / 70).toFixed(3)})`);
  sky.addColorStop(0.5, `rgba(170, 196, 230, ${Math.min(0.5, skyR / 120).toFixed(3)})`);
  sky.addColorStop(1, 'rgba(120, 150, 200, 0)');
  ctx.fillStyle = sky;
  ctx.fillRect(WALL, 0, W - WALL * 2, H);
  // Old lamps in niches, going up past you, deeper down.
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const at = 160 + i * 70;
    const y = at - scroll + H * 0.6;
    if (y < -30 || y > H + 30) continue;
    lamp(ctx, side < 0 ? WALL - 2 : W - WALL + 2, y, -side, t, i);
  }
  // Chalk dust drifting down past you.
  for (let i = 0; i < 30; i++) {
    const fx = WALL + 4 + hash(i + 300) * (W - WALL * 2 - 8) + Math.sin(t * 1.5 + i) * 3;
    const fy = ((hash(i + 310) * (H + 20) + t * (14 + hash(i + 320) * 18) - scroll * 0.4) % (H + 20) + H + 20) % (H + 20) - 10;
    px(ctx, `rgba(240, 236, 226, ${(0.25 + hash(i + 330) * 0.4).toFixed(3)})`, fx, fy, 1, 1);
  }
  // The basket on its rope, in the middle of the shaft.
  const bx = W / 2 + sway;
  const by = H * 0.62;
  const shake = land ? 0 : (pullU < 0.55 ? Math.sin(pullU * 30) * (1 - pullU / 0.55) : 0);
  rope(ctx, W / 2, 0, by - 62, shake);
  // Bramble leans over the rim to look down, more the deeper it gets.
  const peek = Math.min(1, deep * 1.4) * (0.6 + 0.4 * Math.sin(t * 1.3));
  basket(ctx, bx, by, t, pullU, peek);
  // The dark coming down with depth, everywhere but the basket's own light from below.
  ctx.fillStyle = `rgba(0, 0, 0, ${(Math.min(0.45, deep * 0.45)).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);
  // Lamplight from the knapping floor, coming up from below.
  const warm = land ? 1 : Math.max(0, (deep - 0.55) / 0.45);
  if (warm > 0) {
    const g = ctx.createLinearGradient(0, H, 0, H * 0.35);
    g.addColorStop(0, `rgba(255, 170, 90, ${(0.5 * warm).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255, 170, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  if (land) {
    // The floor coming up under the basket, and the bump: a puff of chalk either side.
    const k = Math.min(1, moodTime / 1.4);
    const floorTop = H + 10 + (by + 36 - (H + 10)) * (1 - (1 - k) ** 2);
    ctx.fillStyle = '#2a1e16';
    ctx.fillRect(WALL - 4, floorTop, W - WALL * 2 + 8, H);
    px(ctx, '#5a4030', WALL - 4, floorTop, W - WALL * 2 + 8, 2);
    const puff = moodTime - 1.4;
    if (puff > 0 && puff < 1.2) {
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? 1 : -1;
        const r = puff * (20 + hash(i + 500) * 26);
        px(ctx, `rgba(236, 232, 220, ${(0.7 * (1 - puff / 1.2)).toFixed(3)})`, W / 2 + side * (46 + r), by + 30 - hash(i + 510) * 10 - puff * 8, 3, 2);
      }
    }
    // And the dark.
    if (moodTime > 2.2) {
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, (moodTime - 2.2) / 0.8).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

export const BASKET_VISIONS = { basket: frame };
