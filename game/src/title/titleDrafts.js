import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H, UI_WIDTH } from '../config.js';
import { inUiSpace } from '../engine/screen.js';
import { drawText, textWidth } from '../ui/text.js';
import { heroFrame } from '../characters/hero.js';
import { lookSprite } from '../overworld/scenePlayer.js';

// TITLE SCREEN DRAFTS (draft, 29 Nov 2026). Patrick: "new better detailed title screens, draw up some but don't
// replace yet". Three pictures to choose between; none of them is used by the game yet (titleScene.js is
// untouched). See them with tools/preview.html?titledraft=1 (or 2, 3) &t=<seconds>.
//   1  THE LONG STAIR   dawn over the valley; the old stair climbing to a broken gate with the light behind it;
//                       the three of you at the foot, small, looking up at it.
//   2  THE FALLING STAR night on a hill; the star coming down across the sky; the three of you watching.
//   3  THE LANTERN HALL the Ruins' hall of lanterns (the opening's), deeper: chains to the beams, one lantern
//                       out, light pooled on the flags; the hero alone in the middle.
// Every picture is drawn at the game's 320x240 and the title in the UI's own lettering over it.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

// A sky (or any band) drawn row by row through a list of colours, dithered between steps so it stays pixel art.
function dithered(ctx, stops, y0, y1, x0 = 0, x1 = W) {
  const cols = stops.map(hex);
  for (let y = y0; y < y1; y++) {
    const t = ((y - y0) / Math.max(1, y1 - y0 - 1)) * (cols.length - 1);
    const i = Math.min(cols.length - 2, Math.floor(t));
    const f = t - i;
    for (let x = x0; x < x1; x++) {
      const on = f * 16 > BAYER[(y % 4) * 4 + (x % 4)];
      px(ctx, rgb(on ? cols[i + 1] : cols[i]), x, y);
    }
  }
}

// A range of hills or mountains: a ridge line from a few sines, filled below; a lit edge on top.
function ridge(ctx, { base, amp, seed, color, edge = null, rough = 1, sharp = 0 }) {
  for (let x = 0; x < W; x++) {
    let h = 0;
    h += Math.sin(x * 0.011 * rough + seed) * amp;
    h += Math.sin(x * 0.027 * rough + seed * 2.1) * amp * 0.45;
    h += Math.sin(x * 0.071 * rough + seed * 3.3) * amp * 0.18;
    if (sharp) h += Math.abs(Math.sin(x * 0.045 + seed)) * sharp;
    const top = Math.round(base - h);
    px(ctx, color, x, top, 1, H - top);
    if (edge && hash(x * 3 + seed) < 0.7) px(ctx, edge, x, top, 1, 1);
  }
}

function sprites() {
  const ves = lookSprite('prop:vesper_stand');
  const bramble = lookSprite('prop:bramble_stand');
  return { hero: heroFrame('up', false, false, 0), ves: ves?.back ?? ves?.right, bramble: bramble?.back ?? bramble?.right };
}

// The three of you, from behind, feet on the line y.
function party(ctx, x, y, scale = 1) {
  const s = sprites();
  const put = (img, cx) => { if (img) ctx.drawImage(img, Math.round(cx - (img.width * scale) / 2), Math.round(y - img.height * scale), img.width * scale, img.height * scale); };
  put(s.ves, x - 14 * scale);
  put(s.hero, x);
  put(s.bramble, x + 13 * scale);
}

// The title, in the UI's lettering: a dark outline, a shadow, and the colour laid in two bands for a little metal.
function title(ctx, { y = 74, top = '#ffe6a0', bottom = '#e0a040', shadow = '#3a2208', size = 72, sub = null, subColor = '#d8c8a8', glow = null }) {
  inUiSpace(ctx, () => {
    const text = "NOBODY'S HERO";
    const w = textWidth(ctx, text, size);
    const x = UI_WIDTH / 2 - w / 2;
    if (glow) {
      const g = ctx.createRadialGradient(UI_WIDTH / 2, y - size * 0.3, 10, UI_WIDTH / 2, y - size * 0.3, w * 0.6);
      g.addColorStop(0, glow);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y - size * 1.4, UI_WIDTH, size * 2);
    }
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) drawText(ctx, text, x + dx, y + dy, { size, color: '#120a06' });
    drawText(ctx, text, x + 4, y + 5, { size, color: shadow });
    drawText(ctx, text, x, y, { size, color: bottom });
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y - size * 0.95, UI_WIDTH, size * 0.42);
    ctx.clip();
    drawText(ctx, text, x, y, { size, color: top });
    ctx.restore();
    if (sub) drawText(ctx, sub, UI_WIDTH / 2, y + 30, { size: 22, color: subColor, align: 'center', shadow: '#000' });
    drawText(ctx, 'Press Z to begin', UI_WIDTH / 2, 448, { size: 26, color: '#fff', align: 'center', shadow: '#000' });
  });
}

// --- 1. THE LONG STAIR, at dawn ---
function longStair(ctx, t) {
  dithered(ctx, ['#1c1a3a', '#3a2a52', '#7a4060', '#c8604a', '#f0a050', '#ffd890'], 0, 150);
  // The sun, just up behind the gate, and its rays.
  const sx = 160; const sy = 104;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.21 + Math.sin(t * 0.2 + i) * 0.01;
    ctx.fillStyle = `rgba(255, 200, 120, ${0.05 + 0.03 * hash(i)})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(a - 0.05) * 260, sy + Math.sin(a - 0.05) * 260);
    ctx.lineTo(sx + Math.cos(a + 0.05) * 260, sy + Math.sin(a + 0.05) * 260);
    ctx.fill();
  }
  const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 70);
  g.addColorStop(0, 'rgba(255, 240, 190, 0.9)');
  g.addColorStop(0.3, 'rgba(255, 190, 110, 0.35)');
  g.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  // A few long clouds, lit from below.
  for (let i = 0; i < 6; i++) {
    const cy = 30 + i * 13 + hash(i) * 6;
    const cx = ((hash(i + 9) * W + t * (2 + i)) % (W + 120)) - 60;
    const len = 40 + hash(i + 3) * 60;
    px(ctx, i < 3 ? '#5a3a5e' : '#a8586a', cx, cy, len, 2);
    px(ctx, i < 3 ? '#8a5068' : '#f0a070', cx + 6, cy + 2, len - 14, 1);
  }
  // Mountains going back into the haze, four ranges.
  ridge(ctx, { base: 120, amp: 14, seed: 1.3, color: '#9a6a7a', edge: '#c88a88', sharp: 10 });
  ridge(ctx, { base: 134, amp: 12, seed: 4.1, color: '#6a4a64', edge: '#a06a74', rough: 1.4 });
  ridge(ctx, { base: 150, amp: 10, seed: 2.7, color: '#45324e', edge: '#74506a', rough: 1.8 });
  // The hill the stair climbs, in the middle.
  ctx.fillStyle = '#2e2236';
  ctx.beginPath();
  ctx.moveTo(60, H);
  ctx.quadraticCurveTo(120, 128, 160, 118);
  ctx.quadraticCurveTo(200, 128, 270, H);
  ctx.fill();
  // The gate at the top: two broken pillars and half an arch, the sun showing through.
  const gx = 160; const gy = 118;
  px(ctx, '#1a1420', gx - 15, gy - 30, 6, 30);
  px(ctx, '#1a1420', gx + 9, gy - 22, 6, 22);
  px(ctx, '#3a2c3e', gx - 15, gy - 30, 1, 30);
  px(ctx, '#3a2c3e', gx + 9, gy - 22, 1, 22);
  for (let i = 0; i < 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI * 0.62;
    px(ctx, '#1a1420', gx + Math.cos(a) * 13 - 1, gy - 30 + Math.sin(a) * 10, 4, 3);
  }
  px(ctx, '#1a1420', gx + 8, gy - 26, 4, 2);
  px(ctx, '#1a1420', gx + 12, gy - 24, 2, 2);
  // The stair: steps coming down the hill towards you, wider and lighter as they come.
  for (let i = 0; i < 26; i++) {
    const k = i / 25;
    const y = gy + 2 + Math.pow(k, 1.35) * 104;
    const half = 6 + k * 34;
    const tread = 1 + Math.round(k * 3);
    const lit = mix(hex('#4a3a48'), hex('#9a7a6a'), k);
    const riser = mix(hex('#241a26'), hex('#4a3836'), k);
    px(ctx, rgb(lit), 160 - half, y, half * 2, tread);
    px(ctx, rgb(riser), 160 - half, y + tread, half * 2, 1 + Math.round(k * 2));
    // broken edges, a missing corner now and then, moss
    if (hash(i * 7) < 0.4) px(ctx, '#2e2236', 160 - half, y, 2 + Math.round(hash(i) * 4), tread + 1);
    if (hash(i * 11) < 0.35) px(ctx, '#2e2236', 160 + half - 4, y, 4, tread + 1);
    if (hash(i * 13) < 0.5) px(ctx, '#4a6a3a', 160 - half + hash(i * 5) * half * 2, y, 2 + Math.round(k * 3), 1);
  }
  // The near meadow, grass blades moving.
  dithered(ctx, ['#2a2a30', '#1e2a24', '#16201a'], 196, H, 0, 124);
  dithered(ctx, ['#2a2a30', '#1e2a24', '#16201a'], 196, H, 196, W);
  for (let i = 0; i < 160; i++) {
    const x = hash(i) * W;
    if (x > 118 && x < 202) continue;
    const y = 200 + hash(i + 50) * 40;
    const lean = Math.sin(t * 1.4 + x * 0.05) * 1.5;
    const h = 3 + hash(i + 70) * 5;
    ctx.strokeStyle = hash(i + 90) < 0.3 ? '#5a7a46' : '#2e4a30';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y - h);
    ctx.stroke();
  }
  // Petals on the wind (chapter 7 is coming), and motes in the light.
  for (let i = 0; i < 24; i++) {
    const x = (hash(i) * W + t * (14 + hash(i + 4) * 10)) % W;
    const y = (hash(i + 8) * 200 + Math.sin(t + i) * 6 + t * 4) % 200;
    px(ctx, i % 3 ? '#f0b8c0' : '#ffe0a0', x, y, 1, 1);
  }
  // The three of you, at the foot of the stair, looking up.
  party(ctx, 160, 212);
  title(ctx, { y: 78, sub: null, glow: 'rgba(255, 200, 120, 0.18)' });
}

// --- 2. THE FALLING STAR, at night ---
function fallingStar(ctx, t) {
  dithered(ctx, ['#04060e', '#080c1e', '#101a34', '#1e2a4a', '#2e3a58'], 0, 170);
  // The milky band, across the sky.
  for (let i = 0; i < 900; i++) {
    const u = hash(i) * 1.4 - 0.2;
    const x = u * W;
    const y = 150 - u * 120 + (hash(i + 3) - 0.5) * 50 * (1 - Math.abs(hash(i + 7) - 0.5));
    const b = hash(i + 11);
    px(ctx, b < 0.92 ? 'rgba(150,170,220,0.35)' : 'rgba(230,236,255,0.8)', x, y);
  }
  // Stars, twinkling.
  for (let i = 0; i < 140; i++) {
    const x = hash(i + 200) * W;
    const y = hash(i + 400) * 160;
    const tw = 0.5 + 0.5 * Math.sin(t * (1 + hash(i) * 2) + i);
    const big = hash(i + 600) < 0.08;
    px(ctx, `rgba(${big ? '255,244,214' : '200,214,255'},${(0.35 + 0.65 * tw).toFixed(2)})`, x, y);
    if (big && tw > 0.6) { px(ctx, 'rgba(255,244,214,0.4)', x - 1, y); px(ctx, 'rgba(255,244,214,0.4)', x + 1, y); px(ctx, 'rgba(255,244,214,0.4)', x, y - 1); px(ctx, 'rgba(255,244,214,0.4)', x, y + 1); }
  }
  // The falling star: a bright head and a long tail, coming down to the left of the hills.
  const p = (t * 0.06) % 1;
  const hx = 250 - p * 40;
  const hy = 34 + p * 22;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) {
    const k = i / 90;
    const x = hx + k * 150;
    const y = hy - k * 82;
    const a = (1 - k) * 0.5;
    px(ctx, `rgba(140, 220, 255, ${a.toFixed(3)})`, x, y, 2, 1);
    px(ctx, `rgba(255, 250, 220, ${(a * 0.8).toFixed(3)})`, x, y + 1, 1, 1);
    if (hash(i + p * 100) < 0.12) px(ctx, `rgba(255, 230, 160, ${a.toFixed(3)})`, x + (hash(i) - 0.5) * 6, y + (hash(i + 1) - 0.5) * 6);
  }
  const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 18);
  g.addColorStop(0, 'rgba(255, 255, 240, 1)');
  g.addColorStop(0.25, 'rgba(180, 240, 255, 0.6)');
  g.addColorStop(1, 'rgba(120, 200, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(hx - 18, hy - 18, 36, 36);
  px(ctx, '#fff', hx - 1, hy - 1, 3, 3);
  ctx.restore();
  // Far hills, the sea's line, a village's lights far off.
  ridge(ctx, { base: 168, amp: 6, seed: 5.2, color: '#141a2e', edge: '#2a3452', rough: 0.8 });
  for (let i = 0; i < 9; i++) {
    const x = 40 + hash(i + 30) * 70;
    const y = 166 + hash(i + 40) * 5;
    const on = Math.sin(t * 0.7 + i * 3) > -0.6;
    if (on) { px(ctx, '#ffc070', x, y); px(ctx, 'rgba(255,180,90,0.3)', x - 1, y, 3, 1); }
  }
  ridge(ctx, { base: 186, amp: 8, seed: 1.9, color: '#0c1020', edge: '#1c2438', rough: 1.2 });
  // The near hill, with a lone tree on it (posts and roots: nothing floats).
  ctx.fillStyle = '#05070e';
  ctx.beginPath();
  ctx.moveTo(0, 214);
  ctx.quadraticCurveTo(120, 192, 200, 198);
  ctx.quadraticCurveTo(270, 202, W, 222);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();
  const tx = 236; const ty = 199;
  ctx.strokeStyle = '#05070e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(tx, ty + 2); ctx.lineTo(tx + 2, ty - 26); ctx.stroke();
  ctx.lineWidth = 2;
  for (const [ax, ay, bx, by] of [[tx + 2, ty - 16, tx + 14, ty - 26], [tx + 2, ty - 20, tx - 10, ty - 32], [tx + 2, ty - 26, tx + 6, ty - 40], [tx + 10, ty - 23, tx + 18, ty - 34]]) {
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const a = hash(i + 70) * Math.PI * 2;
    const r = 6 + hash(i + 80) * 10;
    px(ctx, '#05070e', tx + 4 + Math.cos(a) * r * 1.4, ty - 34 + Math.sin(a) * r * 0.7, 3, 2);
  }
  // Fireflies in the grass.
  for (let i = 0; i < 14; i++) {
    const x = hash(i + 500) * W;
    const y = 200 + hash(i + 520) * 30 + Math.sin(t * 1.3 + i) * 3;
    const a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2 + i * 1.7));
    px(ctx, `rgba(220, 255, 140, ${a.toFixed(2)})`, x + Math.sin(t * 0.8 + i) * 4, y);
  }
  // The three of you on the brow of the hill, watching it come down, lit a little blue by it.
  party(ctx, 128, 199);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rim = ctx.createRadialGradient(128, 180, 2, 128, 180, 30);
  rim.addColorStop(0, 'rgba(120, 180, 255, 0.12)');
  rim.addColorStop(1, 'rgba(120, 180, 255, 0)');
  ctx.fillStyle = rim;
  ctx.fillRect(98, 150, 60, 60);
  ctx.restore();
  title(ctx, { y: 92, top: '#ffffff', bottom: '#a8c8ff', shadow: '#0a1430', glow: 'rgba(140, 190, 255, 0.12)' });
}

// --- 3. THE LANTERN HALL ---
// (30 Nov 2026) The real title screen now uses this picture (titleScene.js), with no hero and no title of
// its own: `drawLanternHall(ctx, t, { hero: false, showTitle: false })`.
export function drawLanternHall(ctx, t, opts = {}) { lanternHall(ctx, t, opts); }

function lanternHall(ctx, t, { hero = true, showTitle = true } = {}) {
  dithered(ctx, ['#0a0808', '#140f0c', '#1c1612'], 0, H);
  const vx = 160; const vy = 112;
  // The far end of the hall: a tall doorway with grey light in it.
  dithered(ctx, ['#4a4440', '#2a2624'], 70, 128, 148, 172);
  px(ctx, '#0a0808', 146, 66, 28, 4);
  // The floor: flags in perspective, lines running to the far door.
  for (let y = 128; y < H; y++) {
    const k = (y - 128) / (H - 128);
    const c = mix(hex('#1e1814'), hex('#3a2e26'), k);
    px(ctx, rgb(c), 0, y, W, 1);
  }
  ctx.strokeStyle = 'rgba(10, 8, 6, 0.8)';
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath(); ctx.moveTo(vx + i * 2.5, 128); ctx.lineTo(vx + i * 34, H); ctx.stroke();
  }
  for (let r = 0; r < 9; r++) {
    const y = 128 + Math.pow(r / 8, 1.7) * (H - 128);
    px(ctx, 'rgba(10, 8, 6, 0.8)', 0, y, W, 1);
  }
  // Pillars down both sides, and the beam over each pair with a lantern hanging from it on a chain.
  for (let i = 5; i >= 0; i--) {
    const k = Math.pow(0.72, i);
    const dx = 150 * k;
    const top = vy - 110 * k;
    const bot = vy + 128 * k;
    const pw = Math.max(3, 26 * k);
    const shade = mix(hex('#1a1410'), hex('#5a4636'), k);
    const lit = mix(hex('#2a2018'), hex('#8a6a4e'), k);
    for (const side of [-1, 1]) {
      const x = vx + side * dx - pw / 2;
      px(ctx, rgb(shade), x, top, pw, bot - top);
      px(ctx, rgb(lit), side < 0 ? x + pw - Math.max(1, pw * 0.25) : x, top, Math.max(1, pw * 0.25), bot - top);
      px(ctx, rgb(shade), x - pw * 0.15, top, pw * 1.3, Math.max(2, 6 * k));
      // stones in the pillar
      for (let s = 0; s < 8; s++) px(ctx, 'rgba(0,0,0,0.25)', x, top + ((bot - top) * (s + 1)) / 9, pw, 1);
    }
    // the beam across
    px(ctx, rgb(shade), vx - dx, top - Math.max(2, 5 * k), dx * 2, Math.max(2, 5 * k));
    // the lanterns: one on a chain from the beam's middle on each side; the third pair's left one is out
    for (const side of [-1, 1]) {
      const lx = vx + side * dx * 0.55;
      const chain = 30 * k;
      for (let c = 0; c < chain; c += Math.max(1, 2 * k)) px(ctx, '#3a3028', lx, top + c, 1, Math.max(1, k));
      const ly = top + chain;
      const s = Math.max(2, 10 * k);
      const out = i === 2 && side < 0;
      const flick = out ? 0 : 0.85 + 0.15 * Math.sin(t * 7 + i * 2 + side) + 0.05 * Math.sin(t * 17 + i);
      if (!out) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gl = ctx.createRadialGradient(lx, ly + s / 2, 1, lx, ly + s / 2, 60 * k + 10);
        gl.addColorStop(0, `rgba(255, 180, 90, ${(0.4 * flick).toFixed(3)})`);
        gl.addColorStop(1, 'rgba(255, 140, 60, 0)');
        ctx.fillStyle = gl;
        ctx.fillRect(lx - 80, ly - 80, 160, 160);
        // its pool of light on the floor below
        const fy = vy + 128 * k - 2;
        const pool = ctx.createRadialGradient(lx, fy, 1, lx, fy, 34 * k + 4);
        pool.addColorStop(0, `rgba(255, 170, 80, ${(0.22 * flick).toFixed(3)})`);
        pool.addColorStop(1, 'rgba(255, 170, 80, 0)');
        ctx.fillStyle = pool;
        ctx.save(); ctx.translate(lx, fy); ctx.scale(1, 0.35); ctx.translate(-lx, -fy);
        ctx.fillRect(lx - 60, fy - 60, 120, 120);
        ctx.restore();
        ctx.restore();
      }
      px(ctx, '#1a120c', lx - s / 2, ly, s, s * 1.2);
      px(ctx, out ? '#2a2420' : `rgb(255, ${Math.round(200 * flick)}, ${Math.round(110 * flick)})`, lx - s / 2 + Math.max(1, s * 0.2), ly + Math.max(1, s * 0.25), s - 2 * Math.max(1, s * 0.2), s * 0.7);
      px(ctx, '#1a120c', lx - s * 0.6, ly - Math.max(1, s * 0.15), s * 1.2, Math.max(1, s * 0.15));
    }
  }
  // Dust in the lantern light.
  for (let i = 0; i < 50; i++) {
    const x = (hash(i) * W + Math.sin(t * 0.3 + i) * 8) % W;
    const y = (hash(i + 30) * 200 + t * (2 + hash(i) * 3)) % 220;
    px(ctx, `rgba(255, 220, 170, ${(0.2 + 0.4 * hash(i + 60)).toFixed(2)})`, x, y);
  }
  // The hero, alone, halfway down the hall, a long shadow forward.
  const s = hero ? sprites() : {};
  if (s.hero) {
    const hx = 160; const hy = 196;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(hx, hy, 6, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.drawImage(s.hero, Math.round(hx - s.hero.width / 2), hy - s.hero.height);
  }
  // Dark round the edges.
  const v = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 220);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  if (showTitle) title(ctx, { y: 84, glow: 'rgba(255, 170, 80, 0.14)' });
}

export const TITLE_DRAFTS = { 1: longStair, 2: fallingStar, 3: lanternHall };
export const TITLE_DRAFT_NAMES = { 1: 'The Long Stair', 2: 'The Falling Star', 3: 'The Lantern Hall' };

// Draws draft n at time t (game pixels; the caller has the 2x transform set, as for any scene).
export function drawTitleDraft(ctx, n, t) {
  ctx.imageSmoothingEnabled = false;
  TITLE_DRAFTS[n](ctx, t);
}
