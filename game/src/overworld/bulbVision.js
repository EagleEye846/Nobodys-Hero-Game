import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { makeSprite } from '../engine/sprite.js';
import { kite, HIGHFLYER_PALETTE } from '../data/art/highflyer.js';

// THROUGH THE CLEAR PANE (the quiet bulb, chapter 6): what you see when you put your face to the glass
// (the scene the_quiet_bulb). Whole-screen, like the compass memories (visions.js lists it): the round
// pane fills the view, the green of the bulb's wall round it, and out there in the warm sky over the
// ash, close now, the kite with its painted face riding the hot wind. (draft, 2 Dec 2026)
//   bulb_kite  'calm'  the sky, the ash going by, the kite bobbing and swinging on the updraft
//              'fog'   Bramble breathes on the glass: a patch of fog blooms low on the left, and a
//                      finger draws a face in it (two dots and a big smile), next to the kite

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const clamp = (v) => Math.max(0, Math.min(1, v));

// The pane: a circle near the middle of the screen.
const CX = 160;
const CY = 112;
const R = 100;

// The kite's swing on the updraft, made once (the drawings need a page to exist).
const SWING = [[0, 0], [-1, 0.05], [-2, 0.08], [-1, 0.04], [0, -0.02], [1, -0.06], [1, -0.03], [0, 0.02]];
let kiteFrames = null;
function kiteFrame(i) {
  kiteFrames ??= SWING.map(([bob, tilt], n) => makeSprite(kite({ bob, tilt: tilt * 1.6, phase: n * 0.8, tail: n * 0.8, mood: 'grin', glow: 1 }), HIGHFLYER_PALETTE));
  return kiteFrames[i % kiteFrames.length];
}

// The sky over the ash, warm at the bottom from the fires far off, smoke lying along the horizon.
function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, CY - R, 0, CY + R);
  g.addColorStop(0, '#1e1a2a');
  g.addColorStop(0.45, '#4a3040');
  g.addColorStop(0.78, '#a05a3a');
  g.addColorStop(1, '#d8904a');
  ctx.fillStyle = g;
  ctx.fillRect(CX - R, CY - R, R * 2, R * 2);
  // Long bands of smoke drifting, slowly.
  for (let i = 0; i < 6; i++) {
    const y = CY - 60 + i * 22 + Math.sin(t * 0.2 + i) * 3;
    const x = ((t * (3 + i) + hash(i) * 300) % 360) - 100;
    ctx.fillStyle = `rgba(40, 28, 34, ${(0.18 + 0.08 * (i % 3)).toFixed(3)})`;
    ctx.fillRect(Math.round(CX - R + x), Math.round(y), 120 + i * 14, 3 + (i % 2) * 2);
  }
  // Far away the ash plain, and smoke going up from it in two places.
  const ground = CY + 70;
  ctx.fillStyle = '#2a1e22';
  for (let x = CX - R; x < CX + R; x++) {
    const h = 4 + Math.sin(x * 0.05) * 3 + Math.sin(x * 0.13 + 2) * 2;
    ctx.fillRect(x, Math.round(ground - h), 1, CY + R - ground + h);
  }
  for (const [sx, k] of [[CX - 58, 0], [CX + 46, 5]]) {
    for (let j = 0; j < 14; j++) {
      const rise = ((t * 6 + j * 7 + k * 3) % 98);
      const a = 0.32 * (1 - rise / 98);
      ctx.fillStyle = `rgba(70, 52, 56, ${a.toFixed(3)})`;
      const w = 4 + rise * 0.16;
      ctx.fillRect(Math.round(sx - w / 2 + Math.sin(rise * 0.08 + t * 0.5) * 3 + rise * 0.25), Math.round(ground - 4 - rise), Math.round(w), 4);
    }
  }
  // Ash going by on the wind, and embers climbing.
  for (let i = 0; i < 46; i++) {
    const fx = (hash(i) * 240 + t * (10 + hash(i + 5) * 14)) % 240;
    const fy = (hash(i + 40) * 220 + t * (4 + hash(i + 9) * 5)) % 220;
    px(ctx, i % 4 ? 'rgba(180, 172, 168, 0.55)' : 'rgba(220, 214, 208, 0.7)', CX - 120 + fx, CY - 110 + fy + Math.sin(t * 1.5 + i) * 2);
  }
  for (let i = 0; i < 14; i++) {
    const ey = CY + R - ((t * (14 + hash(i + 80) * 10) + hash(i + 70) * 200) % 200);
    const ex = CX - R + hash(i + 60) * R * 2 + Math.sin(t * 2 + i) * 4;
    const a = 0.5 + 0.4 * Math.sin(t * 6 + i);
    px(ctx, `rgba(255, ${150 + (i % 3) * 30}, 60, ${a.toFixed(3)})`, ex, ey);
  }
}

// The kite, riding the hot wind: drifting a little, bobbing, the tail always going; its star glinting.
function drawKite(ctx, t) {
  const img = kiteFrame(Math.floor(t * 6));
  const x = CX + 18 + Math.sin(t * 0.45) * 14;
  const y = CY - 64 + Math.sin(t * 0.7 + 1) * 6;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y));
  ctx.restore();
  return { x, y };
}

// The fog of a breath on the glass, low on the left, and a face drawn in it with a finger: drawn on a
// page of its own so the finger's lines can be wiped back out of the fog.
let fogPage = null;
function drawFog(ctx, s) {
  if (s <= 0) return;
  if (!fogPage) {
    fogPage = document.createElement('canvas');
    fogPage.width = W;
    fogPage.height = H;
  }
  const f = fogPage.getContext('2d');
  f.clearRect(0, 0, W, H);
  const bloom = clamp(s / 0.8);
  const fx = CX - 44;
  const fy = CY + 34;
  const rx = 40 * (0.4 + 0.6 * bloom);
  const ry = 30 * (0.4 + 0.6 * bloom);
  f.save();
  f.translate(fx, fy);
  f.scale(1, ry / rx);
  const g = f.createRadialGradient(0, 0, 2, 0, 0, rx);
  g.addColorStop(0, `rgba(214, 228, 224, ${(0.62 * bloom).toFixed(3)})`);
  g.addColorStop(0.7, `rgba(200, 218, 214, ${(0.48 * bloom).toFixed(3)})`);
  g.addColorStop(1, 'rgba(200, 218, 214, 0)');
  f.fillStyle = g;
  f.beginPath();
  f.arc(0, 0, rx, 0, Math.PI * 2);
  f.fill();
  f.restore();
  // The finger: left eye, right eye, then the big smile, one after another (from 1 s in).
  const d = s - 1;
  if (d > 0) {
    f.save();
    f.globalCompositeOperation = 'destination-out';
    f.fillStyle = '#000';
    f.strokeStyle = '#000';
    f.lineWidth = 3;
    f.lineCap = 'round';
    if (d > 0) f.fillRect(fx - 12, fy - 12, 4, 5);
    if (d > 0.35) f.fillRect(fx + 8, fy - 12, 4, 5);
    if (d > 0.7) {
      const p = clamp((d - 0.7) / 0.9);
      f.beginPath();
      f.arc(fx, fy - 2, 16, Math.PI * 0.15, Math.PI * (0.15 + 0.7 * p));
      f.stroke();
    }
    f.restore();
  }
  ctx.drawImage(fogPage, 0, 0);
}

// The bulb's wall round the pane: thick green glass, lit from below, and the rim of the pane itself.
function wall(ctx, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.arc(CX, CY, R, 0, Math.PI * 2, true);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a1814');
  g.addColorStop(0.6, '#12261f');
  g.addColorStop(1, '#1c3a2e');
  ctx.fillStyle = g;
  ctx.fill('evenodd');
  ctx.clip('evenodd');
  // Runs and streaks in the fused glass.
  for (let i = 0; i < 40; i++) {
    const x = hash(i + 100) * W;
    px(ctx, i % 3 ? 'rgba(60, 120, 100, 0.25)' : 'rgba(150, 220, 200, 0.18)', x, hash(i + 140) * H, 1, 8 + hash(i + 180) * 30);
  }
  ctx.restore();
  // The rim: a thick ring, darker outside, a lit edge inside, a bright catch top left.
  ctx.save();
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#1e4236';
  ctx.beginPath();
  ctx.arc(CX, CY, R + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#4c8a72';
  ctx.beginPath();
  ctx.arc(CX, CY, R + 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#05100c';
  ctx.beginPath();
  ctx.arc(CX, CY, R + 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(200, 255, 236, 0.7)';
  ctx.beginPath();
  ctx.arc(CX, CY, R + 3, Math.PI * 1.08, Math.PI * 1.38);
  ctx.stroke();
  ctx.restore();
}

// The glass itself: a faint green in it, a ripple or two, and the room's light reflected in a streak.
function pane(ctx, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(70, 150, 120, 0.1)';
  ctx.fillRect(CX - R, CY - R, R * 2, R * 2);
  ctx.strokeStyle = 'rgba(200, 255, 236, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(CX - 10 + i * 6, CY + 6, R - 14 - i * 22, Math.PI * (1.1 + i * 0.05), Math.PI * (1.35 + i * 0.05));
    ctx.stroke();
  }
  const shine = 0.12 + 0.03 * Math.sin(t * 0.8);
  ctx.strokeStyle = `rgba(230, 255, 245, ${shine.toFixed(3)})`;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(CX + 30, CY - R + 14);
  ctx.lineTo(CX + 76, CY - 40);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CX + 50, CY - R + 26);
  ctx.lineTo(CX + 84, CY - 22);
  ctx.stroke();
  ctx.restore();
}

function drawBulbKite(ctx, t, mood, s) {
  px(ctx, '#000', 0, 0, W, H);
  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.clip();
  sky(ctx, t);
  drawKite(ctx, t);
  pane(ctx, t);
  if (mood === 'fog') drawFog(ctx, s);
  ctx.restore();
  wall(ctx, t);
}

export const BULB_VISIONS = {
  bulb_kite: drawBulbKite,
};
