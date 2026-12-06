import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';

// THE BARROW TORTOISE's stage (draft, 22 November 2026; src/data/enemies/barrow_tortoise.js:
// its flower phase has `stage: 'tortoise'`). It does nothing until its finale,
// STILL GROWING (btLastSpring in src/battle/attacks/barrow_tortoise.js), which
// leaves what it wants shown on the box as `box.tear.tortoise` (the battle
// clears it when the turn ends). Then:
//   - the farmyard goes dusky, and its garden grows up the whole sky behind
//     everything: great dark stalks and leaves, bean flowers, blossom;
//   - while your shadow is a seed, a warm light at the top of the stage,
//     the way up;
//   - it looms, a green-gold light round it, shaking as the stage tears;
//     while its shell slides about the box it's gone from its spot (it's in there);
//   - its line (`finale foe` in text/enemies/barrow_tortoise.txt) in a bubble;
//   - the box bursts out to the whole stage, its border a runner bean vine;
//   - at the end it's spent: its whole garden goes to seed and the seeds drift
//     off up the sky; the last apple comes off its little tree and falls,
//     slowly; and it pulls its head in (its beaten clip), the garden standing.

const tortoise = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.tortoise ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const px = (ctx, color, x, y, w = 1, h = 1) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};

// The great stalks of its garden up the sky: x, how tall (share of the stage), lean, what's on top.
const STALKS = Array.from({ length: 11 }, (_, i) => ({
  x: 8 + i * 30 + (hash(i + 3) - 0.5) * 16,
  tall: 0.55 + hash(i + 9) * 0.4,
  lean: (hash(i + 17) - 0.5) * 18,
  top: ['bean', 'sun', 'leaf', 'blossom'][Math.floor(hash(i + 23) * 4)],
}));

export const TORTOISE_STAGE = {
  start() {
    return {};
  },

  skip() {},

  ownsStage(battle) {
    return Boolean(tortoise(battle)) && hud.BOX.w >= 160;
  },

  update() {},

  // Dusk, its garden grown up the sky, the light at the top, seeds going up.
  drawBack(ctx, battle) {
    const st = tortoise(battle);
    if (!st) return;
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    ctx.save();
    ctx.fillStyle = `rgba(16, 14, 12, ${(0.5 * st.glow).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // The way up: warm light at the top while you're a seed.
    if (st.sun > 0.01) {
      const g = ctx.createLinearGradient(0, 0, 0, H * 0.7);
      g.addColorStop(0, `rgba(255, 226, 150, ${(0.55 * st.sun).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 226, 150, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    // Its garden, up the whole sky, swaying, dark against the dusk.
    const grow = st.grow;
    if (grow > 0.01) {
      STALKS.forEach((s, i) => {
        const height = H * s.tall * grow;
        const sway = Math.sin(st.t * 0.9 + i) * 3;
        const n = Math.max(1, Math.round(height / 3));
        let lx = s.x;
        let ly = H;
        for (let k = 1; k <= n; k++) {
          const u = k / n;
          const x = s.x + (s.lean + sway) * u * u;
          const y = H - height * u;
          ctx.fillStyle = 'rgba(30, 48, 22, 0.85)';
          ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, Math.max(1, Math.round(ly - y)));
          // Leaves either side by turns.
          if (k % 5 === 2) {
            const side = k % 10 === 2 ? 1 : -1;
            ctx.fillStyle = 'rgba(46, 72, 30, 0.85)';
            ctx.fillRect(Math.round(x + side * 2 - (side < 0 ? 5 : 0)), Math.round(y) - 1, 6, 3);
          }
          lx = x;
          ly = y;
        }
        // What's on top of it.
        const x = Math.round(lx);
        const y = Math.round(ly);
        const bloom = Math.min(1, grow * 1.4) * (1 - st.spent);
        if (s.top === 'sun') {
          ctx.fillStyle = `rgba(242, 194, 48, ${(0.8 * bloom).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(58, 42, 30, ${(0.9 * bloom).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x - 1, y, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (s.top === 'bean') {
          for (let j = 0; j < 4; j++) px(ctx, `rgba(226, 69, 42, ${(0.85 * bloom).toFixed(3)})`, x - 3 + j * 2, y + j * 3, 2, 2);
        } else if (s.top === 'blossom') {
          for (let j = 0; j < 6; j++) px(ctx, `rgba(246, 233, 192, ${(0.8 * bloom).toFixed(3)})`, x + Math.cos(j) * 4, y + Math.sin(j * 1.7) * 3, 2, 2);
        } else {
          ctx.fillStyle = 'rgba(46, 72, 30, 0.85)';
          ctx.fillRect(x - 4, y - 2, 8, 4);
        }
      });
    }
    // Ash coming down, and, spent, its seeds going up the sky.
    for (let i = 0; i < 30; i++) {
      const k = (st.t * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1;
      const x = (i * 47 + Math.sin(st.t + i) * 8) % W;
      ctx.fillStyle = 'rgba(200, 194, 182, 0.45)';
      ctx.fillRect(Math.round(x), Math.round(k * H), 1, 1);
    }
    if (st.spent > 0.01) {
      for (let i = 0; i < 60; i++) {
        const k = ((st.t - st.spentAt) * (0.08 + hash(i) * 0.08) + hash(i + 40) * 0.3) % 1.2;
        if (k < 0) continue;
        const x = 180 + (hash(i + 7) - 0.5) * 140 + Math.sin(st.t * 1.3 + i) * 6 - k * 60 * hash(i + 2);
        const y = 70 - k * 110 + hash(i + 11) * 30;
        ctx.globalAlpha = Math.max(0, Math.min(1, st.spent * 1.5) * (1 - k / 1.2));
        px(ctx, '#f2ece0', x, y, 2, 1);
        px(ctx, '#b9b4ac', x + 1, y + 1);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  },

  // It, looming, a green-gold light round it; spent, it pulls in, and the last apple falls.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const st = tortoise(battle);
    if (!st) return false;
    const death = foe.anim?.death?.sprites;
    let frame = battle.animFrame(foe) ?? foe.sprite;
    // (Its beaten clip, slowly, as it's spent: the head comes in, it lies down.)
    if (st.spent > 0.02 && death) frame = death[Math.min(death.length - 1, Math.floor(st.spent * (death.length - 1)))];
    const s = 1 + 0.18 * st.loom;
    const shake = Math.sin(st.t * 43) * 1.2 * st.quake * (1 - st.spent);
    ctx.save();
    // (Gone from its spot while its shell slides about the box: the shell is it.)
    if (st.away > 0.01) ctx.globalAlpha *= 1 - st.away;
    ctx.translate(Math.round(x + w / 2 + shake), Math.round(y + h));
    ctx.scale(s, s);
    if (st.glow > 0.02) {
      ctx.shadowColor = `rgba(190, 230, 110, ${(0.8 * st.glow * (1 - st.spent) * (0.75 + 0.25 * Math.sin(st.t * 3))).toFixed(3)})`;
      ctx.shadowBlur = 9 * st.glow;
    }
    ctx.drawImage(frame, -w / 2, -h, w, h);
    ctx.shadowBlur = 0;
    // The last apple, off its little tree, falling slowly to the ground.
    const fall = (st.t - st.spentAt - 1.0) / 1.6;
    if (fall > 0) {
      const k = Math.min(1, fall);
      const ax = -w / 2 + 52 * (w / 69) + Math.sin(k * 3) * 2;
      const ay = -h + 26 * (h / 52) + (h - 26 * (h / 52) - 3) * k * k;
      px(ctx, '#0e0a0a', ax - 2, ay - 2, 5, 5);
      px(ctx, '#b8321f', ax - 1, ay - 1, 3, 3);
      px(ctx, '#ec6a4c', ax - 1, ay - 1);
    }
    ctx.restore();
    return true;
  },

  drawBoxBack(ctx, battle, open) {
    const st = tortoise(battle);
    if (!st || hud.BOX.w < 160) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = `rgba(8, 10, 6, ${(0.32 * st.torn).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // Its border, once it fills the stage: a runner bean vine, leaves, scarlet flowers.
  drawBoxBorder(ctx, battle, open) {
    const st = tortoise(battle);
    const b = hud.BOX;
    if (!st || b.w < 160 || open < 1) return false;
    const r = hud.boxRect(open);
    ctx.strokeStyle = '#141a0e';
    ctx.lineWidth = 8;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = '#2c461d';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    const n = 80;
    const per = 2 * (r.w + r.h);
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per;
      let px0;
      let py0;
      if (d < r.w) { px0 = r.x + d; py0 = r.y - 2; } else if ((d -= r.w) < r.h) { px0 = r.x + r.w + 2; py0 = r.y + d; } else if ((d -= r.h) < r.w) { px0 = r.x + r.w - d; py0 = r.y + r.h + 2; } else { d -= r.w; px0 = r.x - 2; py0 = r.y + r.h - d; }
      const kind = i % 5;
      const sway = Math.round(Math.sin(st.t * 2 + i) * 1);
      if (kind === 0) {
        ctx.fillStyle = '#e2452a';
        ctx.fillRect(Math.round(px0) - 2 + sway, Math.round(py0) - 2, 4, 4);
        ctx.fillStyle = '#ec6a4c';
        ctx.fillRect(Math.round(px0) - 1 + sway, Math.round(py0) - 1, 2, 2);
      } else if (kind === 2 || kind === 3) {
        ctx.fillStyle = kind === 2 ? '#4e7a2e' : '#7eab40';
        ctx.fillRect(Math.round(px0) - 3 + sway, Math.round(py0) - 2, 6, 4);
      }
    }
    return true;
  },

  // Its line, as the music cuts.
  drawUi(ctx, battle) {
    const st = tortoise(battle);
    const foe = battle.phased;
    if (!st?.say || !foe) return;
    const line = textFile(foe.data.textFile)['finale foe']?.[0];
    if (!line) return;
    // (Slowly: it speaks slowly.)
    const shown = line.slice(0, Math.ceil(ease((st.t - 0.05) / 1.1) * line.length));
    hud.drawSpeech(ctx, shown, foe.pos.x * S + 10, (foe.pos.y + 6) * S, battle.foeStatusTop(foe));
  },
};
