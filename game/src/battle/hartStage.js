import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import * as hud from './hud.js';
import { flashScale } from '../state/settings.js';

// THE HEATH HART's stage (draft, 22 November 2026; src/data/enemies/heath_hart.js:
// his kindled phase has `stage: 'hart'`). It does nothing until his finale,
// THE HEATH BURNS (hartLastStand in src/battle/attacks/heath_hart.js), which
// leaves what it wants shown on the box as `box.tear.hart` (the battle clears
// it when the turn ends). Then:
//   - the sky goes dark, the heath burns along the horizon behind everything,
//     brighter once the firebreak starts, and ash and embers drift up;
//   - he looms bigger and burns brighter, shaking as the stage tears; while
//     the herd runs, faint grey shapes of them stand on the far ridge;
//   - his line (`finale foe` in text/enemies/heath_hart.txt) in a bubble;
//   - the box bursts out to the whole stage: nothing behind it blacked out (a
//     dark veil), and its border is charred heather with embers in it;
//   - at the end a white flash, and he's down on his knees (his beaten clip),
//     the fire gone out of his antlers in threads of smoke.

const hart = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.hart ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

export const HART_STAGE = {
  start() {
    return {};
  },

  skip() {},

  ownsStage(battle) {
    return Boolean(hart(battle)) && hud.BOX.w >= 160;
  },

  update(battle) {
    const st = hart(battle);
    if (st && !st.flashedStage && st.t >= st.flashAt) {
      st.flashedStage = true;
      // (22 Nov 2026, draft: the white flash is drawn in drawOver, under the box, not over everything,
      // so it never hides the herd or anything else that can still hurt.)
      st.flashedAt = st.t;
    }
  },

  // The white flash of the last charge, over the stage and under the box.
  drawOver(ctx, battle) {
    const st = hart(battle);
    if (!st || st.flashedAt === undefined) return;
    const k = 1 - (st.t - st.flashedAt) / 1.0;
    if (k <= 0) return;
    ctx.fillStyle = `rgba(255, 255, 250, ${(k * k * flashScale()).toFixed(3)})`;
    ctx.fillRect(0, 0, ctx.canvas.width / S, hud.STAGE_HEIGHT);
  },

  // The dark, the heath burning on the skyline, ash and sparks going up.
  drawBack(ctx, battle) {
    const st = hart(battle);
    if (!st) return;
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    ctx.save();
    ctx.fillStyle = `rgba(14, 8, 8, ${(0.55 * st.glow).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, H * 0.35, 0, H);
    g.addColorStop(0, 'rgba(160, 50, 20, 0)');
    g.addColorStop(1, `rgba(200, 70, 20, ${(0.5 * st.burn).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // The heath on fire along the far ridge.
    const ridge = H * 0.62;
    for (let x = 0; x < W; x += 2) {
      const h = (4 + 6 * st.burn) * (0.6 + 0.4 * Math.sin(x * 0.21 + st.t * 9) + 0.3 * Math.sin(x * 0.07 - st.t * 4));
      ctx.fillStyle = '#a8401a';
      ctx.fillRect(x, Math.round(ridge - h), 2, Math.round(h) + 2);
      ctx.fillStyle = '#ff8c1a';
      ctx.fillRect(x, Math.round(ridge - h * 0.6), 2, Math.round(h * 0.6) + 1);
    }
    ctx.fillStyle = '#120c0c';
    ctx.fillRect(0, Math.round(ridge) + 2, W, 3);
    // The herd, on the ridge, while they run: grey shapes, heads up.
    if (st.herd) {
      ctx.fillStyle = 'rgba(185, 180, 172, 0.35)';
      for (let i = 0; i < 9; i++) {
        const x = 20 + i * 33 + Math.sin(i * 2.3) * 8;
        ctx.fillRect(Math.round(x), Math.round(ridge - 9), 10, 4);
        ctx.fillRect(Math.round(x), Math.round(ridge - 13), 2, 5);
        ctx.fillRect(Math.round(x) + 1, Math.round(ridge - 5), 1, 4);
        ctx.fillRect(Math.round(x) + 8, Math.round(ridge - 5), 1, 4);
      }
    }
    // Ash and sparks drifting up.
    for (let i = 0; i < 26; i++) {
      const k = (st.t * (0.12 + (i % 5) * 0.02) + i * 0.137) % 1;
      const x = (i * 47 + Math.sin(st.t + i) * 10) % W;
      const y = H - k * H;
      ctx.fillStyle = i % 3 ? 'rgba(185, 180, 172, 0.5)' : 'rgba(255, 140, 26, 0.8)';
      ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 1, 1);
    }
    ctx.restore();
  },

  // Him, looming and ablaze; at the end, down on his knees, smoking.
  drawFoe(ctx, battle, foe, x, y, w, h) {
    const st = hart(battle);
    if (!st) return false;
    const death = foe.anim?.death?.sprites;
    let frame = battle.animFrame(foe) ?? foe.sprite;
    if (st.spent > 0.02 && death) frame = death[Math.min(death.length - 1, Math.floor(st.spent * (death.length - 1)))];
    const s = 1 + 0.22 * st.loom;
    const shake = Math.sin(st.t * 51) * 1.2 * st.quake * (1 - st.spent);
    ctx.save();
    ctx.translate(Math.round(x + w / 2 + shake), Math.round(y + h));
    ctx.scale(s, s);
    if (st.glow > 0.02) {
      ctx.shadowColor = `rgba(255, 120, 30, ${(0.85 * st.glow * (1 - st.spent) * (0.75 + 0.25 * Math.sin(st.t * 8))).toFixed(3)})`;
      ctx.shadowBlur = 10 * st.glow;
    }
    ctx.drawImage(frame, -w / 2, -h, w, h);
    ctx.shadowBlur = 0;
    // Spent: smoke going up off his antlers.
    if (st.spent > 0.05) {
      ctx.fillStyle = 'rgba(160, 156, 150, 0.6)';
      for (let i = 0; i < 6; i++) {
        const k = (st.t * 0.7 + i / 6) % 1;
        ctx.globalAlpha = (1 - k) * 0.7 * st.spent;
        ctx.beginPath();
        ctx.arc(-w * 0.2 + i * 5 + Math.sin(i * 1.7 + st.t) * 4, -h * 0.75 - k * 26, 1.5 + k * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    return true;
  },

  drawBoxBack(ctx, battle, open) {
    const st = hart(battle);
    if (!st || hud.BOX.w < 160) return false;
    const r = hud.boxRect(open);
    ctx.fillStyle = `rgba(10, 6, 6, ${(0.3 * st.torn).toFixed(3)})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    return true;
  },

  // Its border, once it fills the stage: charred heather, embers in it.
  drawBoxBorder(ctx, battle, open) {
    const st = hart(battle);
    const b = hud.BOX;
    if (!st || b.w < 160 || open < 1) return false;
    const r = hud.boxRect(open);
    ctx.strokeStyle = '#120c0c';
    ctx.lineWidth = 8;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    ctx.strokeStyle = '#3e322b';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    const n = 70;
    for (let i = 0; i < n; i++) {
      const k = i / n;
      const per = 2 * (r.w + r.h);
      let d = k * per;
      let px;
      let py;
      if (d < r.w) { px = r.x + d; py = r.y - 2; } else if ((d -= r.w) < r.h) { px = r.x + r.w + 2; py = r.y + d; } else if ((d -= r.h) < r.w) { px = r.x + r.w - d; py = r.y + r.h + 2; } else { d -= r.w; px = r.x - 2; py = r.y + r.h - d; }
      const lit = Math.sin(i * 1.9 + st.t * 6) > 0.55;
      ctx.fillStyle = lit ? '#ff8c1a' : i % 2 ? '#7a3e82' : '#2e4422';
      ctx.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4);
      if (lit) { ctx.fillStyle = '#ffd25e'; ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); }
    }
    return true;
  },

  // His line, as the music cuts.
  drawUi(ctx, battle) {
    const st = hart(battle);
    const foe = battle.phased;
    if (!st?.say || !foe) return;
    const line = textFile(foe.data.textFile)['finale foe']?.[0];
    if (!line) return;
    const shown = line.slice(0, Math.ceil(ease((st.t - 0.05) / 0.5) * line.length));
    hud.drawSpeech(ctx, shown, foe.pos.x * S - 4, (foe.pos.y + 14) * S, battle.foeStatusTop(foe));
  },
};
