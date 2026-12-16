import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { flashScale } from '../state/settings.js';
import { drawBall } from './attacks/gate_twins.js';

// (draft, 6 Dec 2026) THE GATE TWINS' stage (src/data/enemies/gate_twin_loud.js: its AS ONE phase has
// `stage: 'twins'`). It does nothing until their ultimate, THE GATE SHUTS (twinOneGate in
// src/battle/attacks/gateTwinsFinale.js), which leaves what it wants shown on the box as `box.tear.twins`.
// Then:
//   - the light goes low and warm, the blossom still falling behind;
//   - the two become one great stone shape across the gate: a mane of carved curls all round the stage, the
//     loud one's eye open and glaring on the left, the quiet one's shut on the right, with moss and its
//     sparrow's nest; the red lintel of the gate across the top; their two stone balls under the chin;
//   - their line (`finale foe` in text/enemies/gate_twin_loud.txt) in a bubble as the song stops;
//   - the box bursts out to be its mouth: dark inside, stone lips and teeth top and bottom;
//   - at the end it holds its breath too long and comes apart: stone dust and a white flash, and the two are
//     back on the steps.

const tw = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.twins ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const W = 320;
const ARENA = { x: 26, y: 28, w: 268, h: 110 };
const C = { k: '#17171d', 1: '#33343d', 2: '#555864', 3: '#7b7f8a', 4: '#a3a7ae', 5: '#cdcfcf', e: '#f2ecda', R: '#c0392b', r: '#7a1c18', M: '#6a963c', n: '#a6c45c' };

function curl(ctx, x, y, r, turn) {
  ctx.fillStyle = C.k;
  ctx.beginPath(); ctx.arc(x, y, r + 1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C[3];
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C[4];
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C[2];
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(x, y, r * 0.55, turn, turn + Math.PI * 1.5); ctx.stroke();
}

function eye(ctx, x, y, open, glare, t) {
  // The carved socket, the brow over it, and the eye: open and glaring, or shut.
  ctx.fillStyle = C[2];
  ctx.beginPath(); ctx.ellipse(x, y, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.k;
  ctx.beginPath(); ctx.ellipse(x, y + 1, 13, 6 * Math.max(0.15, open), 0, 0, Math.PI * 2); ctx.fill();
  if (open > 0.3) {
    ctx.fillStyle = C.e;
    ctx.beginPath(); ctx.ellipse(x, y + 1, 12, 5 * open, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.k;
    const look = Math.sin(t * 0.9) * 3;
    ctx.fillRect(Math.round(x - 2 + look), Math.round(y - 2), 5, 5);
  }
  // The brow: down and cross on the loud one.
  ctx.fillStyle = C[4];
  ctx.save();
  ctx.translate(x, y - 9);
  ctx.rotate(glare);
  ctx.fillRect(-16, -2, 32, 4);
  ctx.restore();
}

export const TWINS_STAGE = {
  start() { return {}; },
  skip() {},

  ownsStage(battle) {
    const st = tw(battle);
    return Boolean(st) && hud.BOX.w >= 160;
  },

  update(battle) {
    const st = tw(battle);
    if (st && st.flashedAt === undefined && st.t >= st.flashAt) st.flashedAt = st.t;
    if (st?.shake) { battle.shake = Math.max(battle.shake ?? 0, st.shake); st.shake = 0; }
  },

  drawBack(ctx, battle) {
    const st = tw(battle);
    if (!st) return;
    ctx.save();
    ctx.fillStyle = `rgba(30, 12, 18, ${(0.55 * st.loom).toFixed(3)})`;
    ctx.fillRect(0, 0, W, hud.STAGE_HEIGHT);
    ctx.restore();
  },

  // While it's one great shape, the twins aren't drawn on their own.
  drawFoe(ctx, battle) {
    const st = tw(battle);
    return Boolean(st) && st.torn > 0.4 && st.spent < 0.6;
  },

  // The great shape, over the stage and under the box.
  drawOver(ctx, battle) {
    const st = tw(battle);
    if (!st) return;
    const H = hud.STAGE_HEIGHT;
    const a = Math.min(st.torn, 1 - st.spent);
    if (a > 0.01) {
      ctx.save();
      ctx.globalAlpha = a;
      // Stone all round the mouth.
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#6a6e78');
      g.addColorStop(1, '#45474f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, ARENA.y);
      ctx.fillRect(0, ARENA.y + ARENA.h, W, H - ARENA.y - ARENA.h);
      ctx.fillRect(0, ARENA.y, ARENA.x, ARENA.h);
      ctx.fillRect(ARENA.x + ARENA.w, ARENA.y, W - ARENA.x - ARENA.w, ARENA.h);
      // The gate's red lintel across the very top.
      ctx.fillStyle = C.r;
      ctx.fillRect(0, 0, W, 5);
      ctx.fillStyle = C.R;
      ctx.fillRect(0, 0, W, 3);
      // The mane: curls down both sides and along the top, the loud one's clean, the quiet one's mossy.
      const breathe = st.shut * 1.5;
      for (let y = 10; y < H; y += 11) {
        curl(ctx, 9, y + Math.sin(st.t * 2 + y) * 0.6, 6, y * 0.3);
        curl(ctx, W - 9, y + Math.sin(st.t * 2 - y) * 0.6, 6, -y * 0.3);
        if (y % 22 === 10) {
          ctx.fillStyle = C.M;
          ctx.fillRect(W - 14, y - 2, 6, 3);
          ctx.fillStyle = C.n;
          ctx.fillRect(W - 13, y - 2, 3, 1);
        }
      }
      for (let x = 24; x < W - 20; x += 13) {
        if (Math.abs(x - 92) < 26 || Math.abs(x - 228) < 26) continue;
        curl(ctx, x, 12 - breathe, 5, x * 0.2);
      }
      // The two eyes: the loud one's open and cross, the quiet one's shut (it opens, once, as they meet).
      eye(ctx, 92, 15 - breathe, 1, 0.18, st.t);
      const quietOpen = st.t < 1.6 ? 0.1 + 0.6 * Math.sin(Math.min(1, st.t / 1.6) * Math.PI) : 0.1;
      eye(ctx, 228, 15 - breathe, quietOpen, -0.05, st.t);
      // The nest on the quiet one's side, and its sparrow, looking about.
      ctx.fillStyle = '#5c3e22';
      ctx.fillRect(278, 4, 16, 5);
      ctx.fillStyle = '#8c6638';
      ctx.fillRect(279, 3, 14, 2);
      const hop = Math.floor(st.t * 1.3) % 3 === 0 ? 1 : 0;
      ctx.fillStyle = '#c48a4c';
      ctx.fillRect(283, 0 - hop, 6, 4);
      ctx.fillStyle = '#6e4426';
      ctx.fillRect(Math.floor(st.t) % 2 ? 288 : 282, -1 - hop, 3, 3);
      // Under the chin: the two balls, one each side.
      drawBall(ctx, 40, H - 12, 8, st.t * 0.5);
      drawBall(ctx, W - 40, H - 12, 8, -st.t * 0.5);
      ctx.restore();
    }
    // The last snap: a white flash.
    if (st.flashedAt !== undefined) {
      const k = 1 - (st.t - st.flashedAt) / 1.0;
      if (k > 0) {
        ctx.fillStyle = `rgba(255, 250, 240, ${(k * k * flashScale()).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
  },

  // The mouth: dark inside.
  drawBoxBack(ctx, battle, open) {
    const st = tw(battle);
    if (!st || hud.BOX.w < 160) return false;
    const r = hud.boxRect(open);
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, 'rgba(26, 8, 12, 0.96)');
    g.addColorStop(0.5, 'rgba(48, 14, 20, 0.96)');
    g.addColorStop(1, 'rgba(26, 8, 12, 0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // Its lips: carved stone, a row of square teeth along the top and the bottom.
  drawBoxBorder(ctx, battle, open) {
    const st = tw(battle);
    if (!st || hud.BOX.w < 160 || open < 1) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = C.k;
    ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, 6);
    ctx.fillRect(r.x - 6, r.y + r.h, r.w + 12, 6);
    ctx.fillRect(r.x - 6, r.y, 6, r.h);
    ctx.fillRect(r.x + r.w, r.y, 6, r.h);
    ctx.fillStyle = C[4];
    ctx.fillRect(r.x - 4, r.y - 4, r.w + 8, 2);
    ctx.fillRect(r.x - 4, r.y + r.h + 2, r.w + 8, 2);
    ctx.fillStyle = C[5];
    const tooth = 4 * S;
    for (let x = r.x + 4; x < r.x + r.w - tooth; x += tooth * 2.2) {
      ctx.fillRect(Math.round(x), r.y, Math.round(tooth), Math.round(tooth * 0.9));
      ctx.fillRect(Math.round(x + tooth * 1.1), r.y + r.h - Math.round(tooth * 0.9), Math.round(tooth), Math.round(tooth * 0.9));
    }
    return true;
  },

  // Their line, from both of them, as the song stops.
  drawUi(ctx, battle) {
    const st = tw(battle);
    const foe = battle.phased;
    if (!st?.say || !foe) return;
    const line = textFile(foe.data.textFile)['finale foe']?.[0];
    if (!line) return;
    const shown = line.slice(0, Math.ceil(ease((st.t - 0.05) / 0.6) * line.length));
    hud.drawSpeech(ctx, shown, 200 * S, 40 * S, battle.foeStatusTop(foe));
  },
};
